"""Loopback-only chat for the file-based workbook. No static files or kubeconfig."""
import contextlib, fcntl, json, os, secrets, signal, sys, tempfile, threading
from http.server import ThreadingHTTPServer
from try9 import ROOT, engine, chat, MODEL, api
from tutor9 import Handler, prepare, labs, clean

RUNTIME=ROOT/'runtime'
SESSION=RUNTIME/'tutor-session.js'

def conversation(body):
    prompt,system,ref=prepare(body)
    lang=body.get('lang','ko')
    lab=labs[body['lab']]
    lesson=lab['en']['lesson'] if lang=='en' and 'en' in lab else lab['lesson']
    step=body.get('step')
    if step is not None:
        if not isinstance(step,int) or not 0<=step<=len(lesson['steps'])+2:
            raise ValueError()
        if lang=='en':
            stage=(['Concept','Predict']+[s['title'] for s in lesson['steps']]+['Verify'])[step]
            prompt='Current step: '+stage+'\n'+prompt
        else:
            stage=(['개념','예측']+[s['title'] for s in lesson['steps']]+['검증'])[step]
            prompt='현재 단계: '+stage+'\n'+prompt
    history=body.get('history',[])
    if not isinstance(history,list) or len(history)>3:raise ValueError()
    # Bound history to leave room for the reference and answer in 4096 tokens.
    budget=1300
    messages=[]
    for pair in reversed(history):
        if not isinstance(pair,list) or len(pair)!=2 or not all(isinstance(t,str) for t in pair):
            raise ValueError()
        q=clean(pair[0])[:320];a=clean(pair[1])[:440]
        if len(q)+len(a)>budget:break
        budget-=len(q)+len(a)
        messages[0:0]=[dict(role='user',content=q),dict(role='assistant',content=a)]
    followup='\nUse the prior turns from this same lab to answer follow-ups. Previous answers may also contain errors.' if lang=='en' else '\n같은 실습의 직전 대화를 참고해 후속 질문에 답하세요. 이전 답변도 오류가 있을 수 있습니다.'
    return prompt,system+followup,ref,messages

class Bridge(Handler):
    def allowed(self):
        return (self.local() and self.path in ('/check','/talk','/shutdown') and
                self.headers.get('Origin')=='null' and
                secrets.compare_digest(self.headers.get('X-CKA','').encode(),self.server.token.encode()))
    def end_headers(self):
        if self.local() and self.headers.get('Origin')=='null' and self.path in ('/check','/talk','/shutdown'):
            self.send_header('Access-Control-Allow-Origin','null')
            self.send_header('Vary','Origin')
        super().end_headers()
    def do_OPTIONS(self):
        if not self.local() or self.path not in ('/check','/talk','/shutdown') or self.headers.get('Origin')!='null':
            return self.reply(403,{})
        self.send_response(204)
        self.send_header('Access-Control-Allow-Methods','POST')
        self.send_header('Access-Control-Allow-Headers','Content-Type, X-CKA')
        self.send_header('Access-Control-Allow-Private-Network','true')
        self.end_headers()
    def do_GET(self):
        self.reply(404,{})
    def do_POST(self):
        if self.local() and self.path=='/leave' and self.headers.get('Origin')=='null':
            # Beacon on a normal page close. Never use the session key in a URL.
            if self.headers.get('Content-Length')!=str(len(self.server.token)) or not secrets.compare_digest(self.rfile.read(len(self.server.token)),self.server.token.encode()):
                return self.reply(403,{})
            self.reply(200,{})
            with self.server.busy:
                with contextlib.suppress(Exception):
                    if api(self.server.model_port,'ps',timeout=3).get('models'):
                        api(self.server.model_port,'generate',{'model':MODEL,'keep_alive':0,'stream':False},timeout=10)
            return
        if not self.allowed():return self.reply(403,{})
        if self.path=='/shutdown':
            self.reply(200,{'closing':True})
            self.server.closing.set()
            return
        if self.path=='/check':return self.reply(200,{'online':True})
        try:
            n=int(self.headers.get('Content-Length',0))
            if not 0<n<=24576:raise ValueError()
            prompt,system,ref,history=conversation(json.loads(self.rfile.read(n)))
        except (ValueError,TypeError):
            return self.reply(400,{'error':'실습 번호와 질문 길이를 확인하세요.'})
        if not self.server.busy.acquire(False):
            return self.reply(409,{'error':'다른 질문에 답변 중입니다. 잠시 후 다시 보내세요.'})
        try:
            answer,stats=chat(self.server.model_port,prompt,system,history)
        except Exception:
            return self.reply(503,{'error':'9B 응답 실패. 질문을 줄이거나 ./try-9b.command로 모델을 확인하세요.'})
        finally:self.server.busy.release()
        self.reply(200,{'reply':answer,'stats':stats,'ref':ref})

@contextlib.contextmanager
def publish(host,token):
    config='window.ckaSession='+json.dumps(dict(port=int(host.split(':')[1]),key=token))+';\n'
    with tempfile.NamedTemporaryFile(mode='w',dir=RUNTIME,delete=False) as tmp:
        tmp.write(config)
    os.replace(tmp.name,SESSION)
    try:yield
    finally:
        with contextlib.suppress(FileNotFoundError):
            if SESSION.read_text()==config:SESSION.unlink()

def launch(marker,parent):
    with open(__file__,'rb') as lock:
        try:fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        except BlockingIOError:
            print('Using the tutor from the lab shell that is already open. Keep the first shell running.',flush=True)
            with open(marker,'w') as flag:flag.write('shared')
            return
        with engine() as port, ThreadingHTTPServer(('127.0.0.1',0),Bridge) as srv:
            srv.host='127.0.0.1:%d'%srv.server_port
            srv.model_port=port
            srv.token=secrets.token_urlsafe(32)
            srv.busy=threading.Lock()
            srv.timeout=.3
            srv.closing=closing
            with publish(srv.host,srv.token):
                with open(marker,'w') as flag:flag.write('ready')
                print('CKA: local 9B tutor ready. The model loads on your first question.',flush=True)
                while not closing.is_set() and os.getppid()==parent:srv.handle_request()
        print('CKA: dedicated tutor server and Ollama stopped.',flush=True)

closing=threading.Event()
def stop(*_):closing.set()
if __name__=='__main__':
    signal.signal(signal.SIGTERM,stop)
    signal.signal(signal.SIGHUP,stop)
    try:launch(sys.argv[1],int(sys.argv[2]))
    except Exception as ex:print('Tutor error:',ex,file=sys.stderr)
    finally:
        if os.getppid()!=int(sys.argv[2]):
            with contextlib.suppress(FileNotFoundError):os.unlink(sys.argv[1])
