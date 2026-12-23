from pathlib import Path
import sys,io,json,threading,types,unittest.mock as mock
sys.path.insert(0,'bin')
import tutor9 as t,try9 as m
from http.client import HTTPResponse
for k in t.labs:
 for mode in t.modes:
  a,b,c=t.prepare(dict(lab=k,q='token: fake-key\nreadiness 404',mode=mode))
  assert 'fake-key' not in a
  assert len(c['quote'])<=900 and c['quote'] and k in a
  assert '정답 YAML' not in a
  if k>='L30':assert 'Linux VM' in b
  ae,be,ce=t.prepare(dict(lab=k,q='token: fake-key\nreadiness 404',mode=mode,lang='en'))
  assert 'fake-key' not in ae and 'Lab '+k in ae and 'Answer in English' in be
print('All 99 Korean + 99 English question variants OK')
class Fake:
 def __init__(self,data):self.data=data;self.out=io.BytesIO()
 def makefile(self,*args):return io.BytesIO(self.data)
 def sendall(self,b):self.out.write(b)
server=types.SimpleNamespace(host='127.0.0.1:35001',busy=threading.Lock(),model_port=0,token='dummy')
def call(path,status=200,req=None,token='dummy',host=server.host,origin='http://'+server.host):
 data=json.dumps(req).encode() if req else b''
 verb='POST' if data else 'GET'
 raw=(verb+' '+path+' HTTP/1.1\r\nHost: '+host+'\r\nOrigin: '+origin+'\r\nX-CKA: '+token+'\r\nContent-Length: '+str(len(data))+'\r\n\r\n').encode()+data
 conn=Fake(raw)
 t.Handler(conn,('127.0.0.1',0),server)
 r=HTTPResponse(Fake(conn.out.getvalue()));r.begin()
 assert r.status==status,(r.status,status,path)
 return r.read()
for u in ['/','/style.css','/tutor.js','/labs']:assert call(u)
assert len(json.loads(call('/labs'))['labs'])==33
for u in ['/runtime/kubeconfig.yaml','/../bin/try9.py','/site/data.js','/favicon.ico']:call(u,404)
call('/',403,host='x')
q=dict(q='readiness 404',lab='L07',mode='hint')
call('/ask',403,q,token='bogus');call('/ask',403,q,origin='null')
call('/ask',400,dict(q,lab='M01'))
call('/ask',400,dict(q,q='x'*1201))
with mock.patch.object(m,'api',return_value={'message':{'content':'오프라인 응답'},'eval_count':25,'eval_duration':10**9}) as api:
 resp=json.loads(call('/ask',req=q));assert resp['reply']=='오프라인 응답'
 args=api.call_args.args[2]
 assert args['model']=='qwen3.5:9b-q4_K_M' and args['think']==False and args['options']['num_ctx']==4096
 assert 'readiness' in resp['ref']['quote']
 print('Simulated model request & isolated HTTP routes OK')
with mock.patch.object(m,'api',side_effect=TimeoutError):call('/ask',503,q)
assert not server.busy.locked()
print('Timeout recovery OK')
