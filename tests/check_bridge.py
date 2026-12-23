import os,sys,json,tempfile,subprocess,threading,time,signal,types,io,unittest.mock as mock,contextlib
from pathlib import Path
from http.client import HTTPResponse
sys.path.insert(0,'bin')
import bridge as b,try9 as m
class Conn:
 def __init__(self,raw):self.raw=raw;self.out=io.BytesIO()
 def makefile(self,*args):return io.BytesIO(self.raw)
 def sendall(self,chunk):self.out.write(chunk)
server=types.SimpleNamespace(host='127.0.0.1:32345',busy=threading.Lock(),closing=threading.Event(),token='test-key',model_port=0)
def call(url,expected,method='POST',body={},origin='null',token=server.token,host=server.host):
 raw=body if isinstance(body,bytes) else json.dumps(body).encode()
 head=f'{method} {url} HTTP/1.1\r\nHost: {host}\r\nOrigin: {origin}\r\nContent-Length: {len(raw)}\r\nX-CKA: {token}\r\n\r\n'
 c=Conn(head.encode()+raw);b.Bridge(c,('127.0.0.1',0),server)
 r=HTTPResponse(Conn(c.out.getvalue()));r.begin();d=r.read()
 assert r.status==expected,(url,expected,r.status,d)
 if url in ('/check','/talk','/shutdown') and host==server.host:
  assert r.headers.get('Access-Control-Allow-Origin')==('null' if origin=='null' else None)
 return d
for u in ('/check','/talk','/shutdown'):
 call(u,204,'OPTIONS');call(u,403,token='no');call(u,403,origin='https://evil.example');call(u,403,host='localhost')
for u in ('/labs','/','/runtime/kubeconfig.yaml','/../runtime/tutor-session.js'):call(u,404,'GET')
call('/check',200)
q={'lab':'L07','q':'그럼 500일 때는?','step':4,'mode':'debug','history':[['404','readiness']]}
with mock.patch.object(m,'api',return_value={'message':{'content':'테스트'}}) as api:
 r=json.loads(call('/talk',200,body=q))
 msg=api.call_args.args[2]['messages']
 assert [x['role'] for x in msg]==['system','user','assistant','user']
 assert '현재 단계' in msg[-1]['content'] and msg[1]['content']=='404' and '500' in msg[-1]['content']
 assert r['ref']['check']==m.CHECK07
 call('/talk',400,body=dict(q,history=[['system','bad']]*4))
 call('/talk',400,body=dict(q,lab='M03'))
 call('/talk',400,body=dict(q,step=-1))
 call('/talk',400,body=dict(q,lang='fr'))
 r_en=json.loads(call('/talk',200,body=dict(q,lang='en',q='What about 500?')))
 msg_en=api.call_args.args[2]['messages']
 assert 'Current step:' in msg_en[-1]['content'] and 'in English' in msg_en[0]['content']
 assert r_en['ref']['check']==m.CHECK07
with mock.patch.object(b,'api',return_value={'models':['model']}) as api:
 call('/leave',403,body=b'invalid!')
 call('/leave',200,body=b'test-key')
 assert api.call_args.args[2]['keep_alive']==0
call('/shutdown',200)
assert server.closing.is_set()
print('Auth, CORS, multi-turn, exam, release and shutdown requests OK')
with tempfile.TemporaryDirectory() as d:
 b.RUNTIME=Path(d);b.SESSION=b.RUNTIME/'tutor-session.js'
 try:
  with b.publish('127.0.0.1:2222','abc'):
   assert b.SESSION.stat().st_mode & 0o077 == 0
   raise RuntimeError()
 except RuntimeError:pass
 assert not list(b.RUNTIME.iterdir())
 print('Session cleanup after exception OK')
def sleeper(custom=''):
 return subprocess.Popen([sys.executable,'-c','import time,signal,subprocess,sys;'+custom+'print("ok",flush=True);time.sleep(16)'],start_new_session=True,stdout=subprocess.PIPE)
other=sleeper();other.stdout.readline()
try:
 for extra in ('','signal.signal(signal.SIGTERM,signal.SIG_IGN);','child=subprocess.Popen([sys.executable,"-c","import time;time.sleep(15)"]);'):
  child=sleeper(extra); child.stdout.readline()
  m.stop_engine(child);assert child.poll() is not None and other.poll() is None
  print('Process group shutdown verified',child.returncode)
finally:
 if other.poll() is None:other.terminate();other.wait()
