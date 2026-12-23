"""Read-only lesson context for a separate local tutor. Never serve the kit directory."""
import json, re, secrets, subprocess, sys, threading
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from try9 import ROOT, SYSTEM, SYSTEM_EN, CHECK07, RULE07, RULE07_EN, engine, chat
data=json.loads((ROOT/'site/data.js').read_text('utf-8').strip().split('=',1)[1].rstrip(';'))
labs={x['id']:x for x in data['labs']}
docs={d['id']:d for d in data['docs'] if d['repo']!='Flight Kit' and d['group']!='examples'}
modes={'hint':'정답이나 완성 YAML을 공개하지 말고 다음 한 단계만 힌트로 주세요.',
       'explain':'비전공자도 이해할 수 있게 짧은 예를 들어 개념과 이유를 설명하세요.',
       'debug':'증상, 가능한 원인, 읽기 전용 확인 방법 순서로 설명하세요. 근거가 없으면 추가 출력을 요청하세요.'}
modes_en={'hint':'Do not reveal the full answer or complete YAML. Give only the next single step as a hint.',
          'explain':'Explain the concept and reason with one short example in plain language.',
          'debug':'Cover the symptom, likely cause, and one read-only check. Ask for more output if evidence is missing.'}
focus="""namespace namespaced scope
kubelet scheduler api server controller
explain dry-run schema
replicas replicaset deployment
rollout rollback revision
jobs completions
readiness liveness traffic
secret envFrom environment
requests limits resources
nodeselector labels
taints tolerations noschedule
targetport port selector
dns namespace service
selector endpointslice
targetport port
ingress podselector policytypes
parentrefs backendrefs
referencegrant namespace
claim binding persistentvolume
persistent volumes lifetime
waitforfirstconsumer binding
rolebinding role namespace
rollback upgrade history
overlay bases kustomization
customresourcedefinition schema
crashloopbackoff logs restart
nodeselector scheduling
cordon drain unschedulable
coredns nslookup
kubeadm init join
upgrade drain
crictl logs
snapshot restore backup""".splitlines()
checks={
'L01':'kubectl -n lab01 get pod web -o wide',
'L02':"kubectl get --raw='/readyz?verbose'",
'L03':'kubectl explain deployment.spec.template.spec.containers.resources',
'L04':'kubectl -n lab04 get deploy,rs,pod',
'L05':'kubectl -n lab04 describe pods -l app=web',
'L06':'kubectl -n lab06 get jobs,cronjobs',
'L07':CHECK07,
'L08':'kubectl -n lab08 describe pod env',
'L09':"kubectl -n lab04 get deployment web -o jsonpath='{.spec.template.spec.containers[0].resources}'",
'L10':'kubectl -n lab10 get pod selected -o wide',
'L11':'kubectl -n lab10 get pod tolerated -o wide',
'L12':'kubectl -n lab04 get svc web -o yaml',
'L13':'kubectl -n lab04 get svc web',
'L14':'kubectl -n lab04 get endpointslices -l kubernetes.io/service-name=web',
'L15':'kubectl -n lab04 get svc web -o yaml',
'L16':'kubectl -n lab04 get networkpolicy web-ingress -o yaml',
'L17':'kubectl -n lab04 get gateway,httproute',
'L18':'kubectl explain referencegrant.spec',
'L19':'kubectl -n lab19 get pvc data',
'L20':'kubectl -n lab19 describe pod vol',
'L21':'kubectl -n lab19 describe pvc bad',
'L22':'kubectl auth can-i list pods -n lab22 --as=system:serviceaccount:lab22:viewer',
'L23':'helm history flight -n lab23',
'L24':'kubectl -n lab24 get deployment flight-web',
'L25':'kubectl -n lab25 get flightnotes',
'L26':'kubectl -n lab26 logs crash --previous',
'L27':'kubectl -n lab27 describe pod pending',
'L28':'kubectl get nodes',
'L29':'kubectl -n kube-system get pods -l k8s-app=kube-dns'
}
def clean(s):
    s=re.sub(r'(?im)^.*(?:client-key-data|certificate-authority-data|client-certificate-data|authorization:|password:|token:|BEGIN .*PRIVATE KEY).*$', '[가림]',s)
    return re.sub(r'[A-Za-z0-9+/=_-]{90,}', '[가림]',s)
def excerpt(doc,q):
    # Only the selected lesson's reference. Prefer explanatory prose over raw commands.
    terms=set(re.findall(r'[a-zA-Z0-9가-힣]{3,}',q.lower()))
    terms-={'what','why','how','and','for','the','are','with','when','this','but','was','from','not','pod','can','does'}
    if 'readiness' in terms or 'readinessprobe' in terms:terms.update(['readiness','liveness','restart','traffic'])
    if '재시작' in q:terms.add('restart')
    pieces=[]
    for p in re.split(r'\n\s*\n',re.sub(r'```.*?```','',doc['text'],flags=re.S)):
        p=re.sub(r'\[([^\]]+)\]\([^)]+\)',r'\1',p.strip())
        if len(p)<45 or '미수록' in p or p.startswith(('This page','For more information','* Learn more')):continue
        for i in range(0,len(p),550):
            sample=p[i:i+550]
            score=sum(1 for w in terms if w in sample.lower())+min(len(sample),320)/900
            pieces.append((score,sample))
    return '\n'.join(p for _,p in sorted(pieces,key=lambda a:-a[0])[:2])[:900] or doc['text'][:650]
def prepare(req):
    if not isinstance(req,dict):raise ValueError()
    key,mode,q=req.get('lab'),req.get('mode'),req.get('q')
    lang=req.get('lang','ko')
    if lang not in ('ko','en'):raise ValueError()
    if not all(isinstance(v,str) for v in [key,mode,q]) or key not in labs or mode not in modes or not q.strip() or len(q)>1200:raise ValueError()
    x=labs[key];d=docs[x['doc']];q=clean(q.strip())
    quote=excerpt(d,q+' '+focus[int(key[1:])-1])
    if lang=='en':
        system=SYSTEM_EN+'\n'+modes_en[mode]+'\nIf the reference excerpt is insufficient, state that limit clearly. Answer in English in at most 3 sentences.'
        if key=='L07':system+='\nVerified rule: '+RULE07_EN
        if int(key[1:])>=30:system+='\nThis topic is a planning guide for a separate Linux VM. Do not give commands to run on local K3s.'
        concept=x.get('en',{}).get('lesson',{}).get('concept',x['lesson']['concept'])
        prompt=f"Lab {key} - {x['q']}\nConcept: {concept}\nDoc excerpt ({d['title']}):\n{quote}\nLearner question:\n{q}"
    else:
        system=SYSTEM+'\n'+modes[mode]+'\n참고 자료가 충분하지 않으면 그 한계를 명시하세요. 한국어 3문장 이내로 답변하세요.'
        if key=='L07':system+='\n검증된 기준: '+RULE07
        if int(key[1:])>=30:system+='\n이 주제는 별도 Linux VM 계획형입니다. 로컬 K3s에서 수행할 명령은 주지 마세요.'
        prompt=f"실습 {key} · {x['q']}\n개념: {x['lesson']['concept']}\n관련 문서 발췌 ({d['title']}):\n{quote}\n학습자 질문:\n{q}"
    check=checks.get(key,'')
    return prompt,system,dict(check=check,title=d['title'],path=d['path'],quote=quote)
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def reply(self,status,body,kind='application/json'):
        if isinstance(body,dict):body=json.dumps(body,ensure_ascii=False)
        payload=body.encode('utf-8')
        self.send_response(status)
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Type',kind+'; charset=utf-8')
        self.send_header('Content-Length',str(len(payload)))
        self.send_header('Content-Security-Policy',"default-src 'none'; connect-src 'self'; script-src 'self'; style-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'")
        self.send_header('X-Content-Type-Options','nosniff')
        self.end_headers()
        self.wfile.write(payload)
    def local(self):
        return self.headers.get('Host')==self.server.host
    def do_GET(self):
        if not self.local():return self.reply(403,{})
        if self.path=='/labs':
            return self.reply(200,{'token':self.server.token,'labs':[{k:x[k] for k in ('id','title','q')} for x in labs.values()]})
        if self.path not in ('/','/tutor.js','/style.css'):return self.reply(404,{})
        path,kind={'/':('tutor.html','text/html'),'/style.css':('style.css','text/css'),'/tutor.js':('tutor.js','text/javascript')}[self.path]
        self.reply(200,(ROOT/'site'/path).read_text('utf-8'),kind)
    def do_POST(self):
        if not self.local() or self.path!='/ask' or self.headers.get('Origin')!='http://'+self.server.host or self.headers.get('X-CKA')!=self.server.token:
            return self.reply(403,{})
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<=12000:raise ValueError()
            prompt,system,ref=prepare(json.loads(self.rfile.read(n)))
        except (ValueError,TypeError):return self.reply(400,{'error':'문제와 질문을 확인하세요. 질문은 최대 1,200자입니다.'})
        if not self.server.busy.acquire(False):return self.reply(409,{'error':'이전 답변이 끝난 후 다시 시도하세요.'})
        try:
            reply,stats=chat(self.server.model_port,prompt,system)
        except Exception:
            return self.reply(503,{'error':'로컬 모델 응답 실패. 질문을 줄이거나 Terminal에서 ./try-9b.command로 확인하세요.'})
        finally:self.server.busy.release()
        self.reply(200,{'reply':reply,'stats':stats,'ref':ref})
def main():
    with engine() as port, ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
        server.host='127.0.0.1:%d'%server.server_port
        server.model_port=port
        server.token=secrets.token_urlsafe(32)
        server.busy=threading.Lock()
        url='http://'+server.host+'/'
        print('9B 튜터 ·',url,'· 이 창에서 Ctrl+C로 종료합니다.',flush=True)
        if sys.platform=='darwin':subprocess.run(['open',url],check=False)
        server.serve_forever()
if __name__=='__main__':
    try:main()
    except KeyboardInterrupt:print('\n종료했습니다.')
    except Exception as e:sys.exit('튜터 시작 실패: '+str(e))
