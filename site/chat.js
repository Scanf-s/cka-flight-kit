'use strict';
(()=>{
 const by=id=>document.getElementById(id);
 const pane=by('coach'),openButton=by('coachButton'),input=by('aiInput'),picker=by('aiLab'),log=by('aiLog');
 const valid=id=>labs.some(x=>x.id===id);
 let current=valid(S.last)?S.last:'L01',session=null,checking=null,pending=null,loaded=false,closed=false;
 const rooms=new Map();
 function room(id=current){
   if(!rooms.has(id))rooms.set(id,{turns:[],draft:'',mode:'hint',error:''});
   return rooms.get(id)
 }
 const labels={hint:'힌트',debug:'오류 진단',explain:'개념 설명'};
 for(const l of labs)picker.add(new Option(l.id+' · '+l.title,l.id));
 function state(label){
   by('aiState').textContent=label;
   by('aiState').dataset.ready=session?'yes':'no';
   by('aiPower').textContent=session?'튜터 종료':'다시 연결';
   controls()
 }
 function controls(){
   const here=pending?.id===current;
   by('aiSend').disabled=!!pending||!session||!input.value.trim()||!!active();
   by('aiSend').textContent=pending?'답변 중…':'보내기　⌘ ↵';
   by('aiMeter').textContent=input.value.length+' / 1200';
   by('aiClear').disabled=here;
   for(const b of by('aiModes').children)b.setAttribute('aria-pressed',String(b.dataset.mode===room().mode))
 }
 async function post(s,path,payload,signal){
   const r=await fetch(`http://127.0.0.1:${s.port}/${path}`,{method:'POST',headers:{'Content-Type':'application/json','X-CKA':s.key},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify(payload),signal});
   const v=await r.json();
   if(!r.ok){const err=Error(v.error||'튜터 연결이 만료됐습니다.');err.status=r.status;throw err}
   return v
 }
 async function connect(){
   if(checking)return checking;
   closed=false;
   by('aiPower').disabled=true;
   state('연결 확인 중…');
   checking=(async()=>{
     const tag=document.createElement('script');
     const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),4000);
     try{
       delete window.ckaSession;
       await new Promise((ok,fail)=>{
         tag.onload=ok;tag.onerror=fail;
         tag.src='runtime/tutor-session.js?t='+Date.now();
         document.head.append(tag)
       });
       const s=window.ckaSession;
       if(!s||!Number.isInteger(s.port)||s.port<1024||s.port>65535||!/^[a-zA-Z0-9_-]{43}$/.test(s.key))throw Error();
       if(!(await post(s,'check',{},ctrl.signal)).online)throw Error();
       session=s;state('로컬 연결됨 · 9B');
     }catch{
       session=null;state('연결 안 됨 · ./start.command 실행 후 다시 연결')
     }finally{
       clearTimeout(timer);delete window.ckaSession;tag.remove();by('aiPower').disabled=false;checking=null
     }
   })();
   return checking
 }
 function stepInfo(){
   const l=labs.find(x=>x.id===current),guided=tab==='labs'&&part===current&&S.mode==='learn';
   const step=guided?(S.steps[current]||0):null;
   const stage=guided?['개념','예측',...l.lesson.steps.map(s=>s.title),'검증'][step]:null;
   return {l,step,stage}
 }
 function add(parent,tag,cls,value){
   const node=document.createElement(tag);node.className=cls;node.textContent=value;parent.append(node);return node
 }
 function replyCard(v){
   const box=add(log,'div','ai-reply','');
   add(box,'div','eyebrow','9B · '+labels[v.mode]);
   add(box,'div','answerText',v.reply);
   if(v.ref.check){
     const block=add(box,'div','','');block.innerHTML=code(v.ref.check,'키트 확인 명령')
   }
   const ref=add(box,'details','','');add(ref,'summary','','관련 공식 문서 발췌');
   const link=add(ref,'a','link',v.ref.title);link.href='#docs/'+labs.find(l=>l.id===current).doc;
   link.onclick=()=>{if(innerWidth<1060)show(false)};
   add(ref,'blockquote','',v.ref.quote);
   add(box,'small','',v.stats)
 }
 function draw(){
   const r=room(),{l,stage}=stepInfo();
   picker.value=current;picker.disabled=tab==='labs'&&valid(part);
   by('aiStep').textContent=stage?'현재 단계 · '+stage:tab==='labs'?'현재 실습을 따라갑니다.':'이 실습의 최근 대화를 이어갑니다.';
   if(input.value!==r.draft)input.value=r.draft;
   log.replaceChildren();
   if(!r.turns.length&&pending?.id!==current){
     add(log,'div','ai-welcome',l.lesson.title);
     for(const [mode,text] of [['hint','정답 없이 다음 단계만 알려줘.'],['explain','이 개념을 간단한 예로 설명해 줘.'],['debug','예상과 다를 때 어디부터 확인할까?']]){
       const b=add(log,'button','suggest',text);
       b.onclick=()=>{r.mode=mode;if(!input.value.trim()){input.value=text;r.draft=text}input.focus();controls()}
     }
     add(log,'p','caption','관련 문서와 같은 실습의 최근 대화 최대 3회분을 참고합니다. 명령은 자동 실행되지 않습니다.')
   }
   for(const v of r.turns){
     add(log,'div','ai-question',v.q);replyCard(v)
   }
   if(pending?.id===current){
     add(log,'div','ai-question',pending.q);
     add(log,'div','ai-pending','Mac에서 답변을 생성하고 있습니다. 첫 질문은 모델을 불러오는 시간이 더 걸립니다.')
   }else if(pending)add(log,'small','',pending.id+' 답변을 생성 중입니다.');
   if(r.error)add(log,'div','warn',r.error);
   controls();log.scrollTop=log.scrollHeight
 }
 function show(yes){
   if(yes&&active())return;
   pane.hidden=!yes;document.body.classList.toggle('with-coach',yes);openButton.setAttribute('aria-expanded',String(yes));
   if(yes){draw();if(!session&&!closed)connect();input.focus()}
   else if(pane.contains(document.activeElement))openButton.focus()
 }
 function release(){
   if(!loaded||!session)return;
   loaded=false;
   try{navigator.sendBeacon(`http://127.0.0.1:${session.port}/leave`,session.key)}catch{}
 }
 window.syncCoach=()=>{
   openButton.disabled=!!active();openButton.title=active()?'모의시험 중에는 사용할 수 없습니다.':'실습별 대화 열기';
   if(active()){
     if(!pane.hidden)show(false);
     pending?.controller.abort();release();return
   }
   if(tab==='labs'&&valid(part))current=part;
   if(!pane.hidden)draw()
 };
 async function send(){
   if(by('aiSend').disabled||active()||!session)return;
   const r=room(),q=input.value.trim(),mode=r.mode,id=current,step=stepInfo().step;
   const history=r.turns.slice(-3).map(t=>[t.q,t.reply]);
   const controller=new AbortController(),limit=setTimeout(()=>controller.abort(),190000);
   pending={id,q,controller};loaded=true;r.draft='';r.error='';draw();
   try{
     const answer=await post(session,'talk',{lab:id,q,mode,step,history},controller.signal);
     r.turns.push({q,mode,...answer});
     if(r.turns.length>30)r.turns.shift()
   }catch(e){
     if(!r.draft)r.draft=q;
     r.error=e.name==='AbortError'?'요청이 중단됐습니다.':e.status?e.message:'튜터에 연결할 수 없습니다. 전용 셸을 확인하세요.';
     if(!e.status||e.status===403){session=null;state('연결 확인 필요')}
   }finally{clearTimeout(limit);pending=null;if(!pane.hidden)draw()}
 }
 openButton.onclick=()=>show(pane.hidden);
 by('aiClose').onclick=()=>show(false);
 by('aiClear').onclick=()=>{if(!room().turns.length||confirm(current+' 대화를 지울까요?')){rooms.delete(current);draw()}};
 by('aiPower').onclick=async()=>{
   if(!session){await connect();if(session){room().error='';draw()}return}
   if(!confirm('이 키트의 9B 서버와 모델을 종료할까요? 실습 셸과 클러스터는 유지됩니다.'))return;
   const s=session;by('aiPower').disabled=true;closed=true;pending?.controller.abort();
   try{
     await post(s,'shutdown',{});loaded=false;session=null;
     state('종료 요청됨 · Terminal에서 종료 확인');
   }catch{session=null;state('연결 끊김 · Terminal에서 종료 확인')}
   finally{by('aiPower').disabled=false}
 };
 for(const b of by('aiModes').children)b.onclick=()=>{room().mode=b.dataset.mode;controls()};
 picker.onchange=()=>{if(valid(picker.value)){current=picker.value;draw()}};
 input.oninput=()=>{room().draft=input.value;controls()};
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&(e.metaKey||e.ctrlKey)){e.preventDefault();send()}};
 by('aiSend').onclick=send;
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pane.hidden)show(false)});
 window.addEventListener('pagehide',release);
 window.addEventListener('pageshow',e=>{if(e.persisted&&!pane.hidden)connect()});
 setInterval(async()=>{
   if(!session||pane.hidden||document.hidden||checking||pending||closed)return;
   const s=session;
   try{await post(s,'check',{},AbortSignal.timeout(4000))}
   catch{if(s===session&&!closed){session=null;state('서버 연결 종료 · ./start.command로 재시작')}}
 },12000);
 window.syncCoach()
})();
