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
 const lang=()=>typeof S!=='undefined'&&S.lang==='en'?'en':'ko';
 const C={
  ko:{
   title:'AI 튜터',clear:'대화 지우기',closeAria:'채팅창 닫기',closeTitle:'채팅창 닫기 (Esc)',
   labelText:'질문할 실습',placeholder:'이 단계에서 궁금한 점을 적어 보세요.',
   privacy:'Mac에서만 처리 · 대화는 탭 메모리에만 유지됩니다. 토큰이나 인증 정보는 입력하지 마세요.',
   modes:{hint:'힌트',debug:'오류 진단',explain:'개념 설명'},
   stop:'튜터 종료',reconnect:'다시 연결',sending:'답변 중…',send:'보내기　⌘ ↵',
   checking:'연결 확인 중…',connected:'로컬 연결됨 · 9B',
   notConnected:'연결 안 됨 · ./start.command 실행 후 다시 연결',
   stopped:'종료 요청됨 · Terminal에서 종료 확인',
   disconnected:'연결 끊김 · Terminal에서 종료 확인',
   lost:'서버 연결 종료 · ./start.command로 재시작',
   checkNeeded:'연결 확인 필요',expired:'튜터 연결이 만료됐습니다.',
   stages:['개념','예측','검증'],
   stepPrefix:'현재 단계 · ',followLab:'현재 실습을 따라갑니다.',resumeChat:'이 실습의 최근 대화를 이어갑니다.',
   checkCmd:'키트 확인 명령',docRef:'관련 공식 문서 발췌',
   suggestions:[['hint','정답 없이 다음 단계만 알려줘.'],['explain','이 개념을 간단한 예로 설명해 줘.'],['debug','예상과 다를 때 어디부터 확인할까?']],
   welcomeHint:'관련 문서와 같은 실습의 최근 대화 최대 3회분을 참고합니다. 명령은 자동 실행되지 않습니다.',
   generating:'Mac에서 답변을 생성하고 있습니다. 첫 질문은 모델을 불러오는 시간이 더 걸립니다.',
   generatingOther:' 답변을 생성 중입니다.',
   lockedTitle:'모의시험 중에는 사용할 수 없습니다.',openTitle:'실습별 대화 열기',
   aborted:'요청이 중단됐습니다.',connErr:'튜터에 연결할 수 없습니다. 전용 셸을 확인하세요.',
   confirmClear:' 대화를 지울까요?',
   confirmStop:'이 키트의 9B 서버와 모델을 종료할까요? 실습 셸과 클러스터는 유지됩니다.'
  },
  en:{
   title:'AI Tutor',clear:'Clear chat',closeAria:'Close chat',closeTitle:'Close chat (Esc)',
   labelText:'Lab context',placeholder:'Ask a question about this step.',
   privacy:'Runs locally on your Mac · Chat stays in tab memory only. Do not enter tokens or credentials.',
   modes:{hint:'Hint',debug:'Debug',explain:'Explain'},
   stop:'Stop tutor',reconnect:'Reconnect',sending:'Replying…',send:'Send　⌘ ↵',
   checking:'Checking connection…',connected:'Connected locally · 9B',
   notConnected:'Disconnected · Run ./start.command then reconnect',
   stopped:'Stop requested · Check Terminal',
   disconnected:'Disconnected · Check Terminal',
   lost:'Server stopped · Restart with ./start.command',
   checkNeeded:'Check connection',expired:'Tutor session expired.',
   stages:['Concept','Predict','Verify'],
   stepPrefix:'Current step · ',followLab:'Follows the active lab.',resumeChat:'Continues the chat for this lab.',
   checkCmd:'Kit check command',docRef:'Official doc excerpt',
   suggestions:[['hint','Give me only the next step without the answer.'],['explain','Explain this concept with a simple example.'],['debug','Where should I check first when output differs?']],
   welcomeHint:'Uses linked docs and up to 3 recent turns from this lab. Commands are never executed automatically.',
   generating:'Generating on your Mac. The first reply takes longer while the model loads.',
   generatingOther:' reply is generating.',
   lockedTitle:'Disabled during the mock exam.',openTitle:'Open lab chat',
   aborted:'Request canceled.',connErr:'Cannot reach the tutor. Check the dedicated lab shell.',
   confirmClear:' chat will be cleared. Continue?',
   confirmStop:'Stop the 9B server and model for this kit? Your shell and cluster remain running.'
  }
 };
 const t=()=>C[lang()];
 const labLesson=l=>lang()==='en'&&l.en?.lesson?l.en.lesson:l.lesson;
 for(const l of labs)picker.add(new Option(l.id+' · '+l.title,l.id));
 function applyChrome(){
   const v=t();
   if(by('aiTitle'))by('aiTitle').textContent=v.title;
   if(by('aiClear'))by('aiClear').textContent=v.clear;
   if(by('aiClose')){by('aiClose').setAttribute('aria-label',v.closeAria);by('aiClose').title=v.closeTitle}
   if(by('aiLabelText'))by('aiLabelText').textContent=v.labelText;
   if(by('aiPrivacy'))by('aiPrivacy').textContent=v.privacy;
   if(input)input.placeholder=v.placeholder;
   for(const b of by('aiModes').children)b.textContent=v.modes[b.dataset.mode];
 }
 function state(label){
   by('aiState').textContent=label;
   by('aiState').dataset.ready=session?'yes':'no';
   by('aiPower').textContent=session?t().stop:t().reconnect;
   controls()
 }
 function controls(){
   const here=pending?.id===current,v=t();
   by('aiSend').disabled=!!pending||!session||!input.value.trim()||!!active();
   by('aiSend').textContent=pending?v.sending:v.send;
   by('aiMeter').textContent=input.value.length+' / 1200';
   by('aiClear').disabled=here;
   for(const b of by('aiModes').children)b.setAttribute('aria-pressed',String(b.dataset.mode===room().mode))
 }
 async function post(s,path,payload,signal){
   const r=await fetch(`http://127.0.0.1:${s.port}/${path}`,{method:'POST',headers:{'Content-Type':'application/json','X-CKA':s.key},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify(payload),signal});
   const v=await r.json();
   if(!r.ok){const err=Error(v.error||t().expired);err.status=r.status;throw err}
   return v
 }
 async function connect(){
   if(checking)return checking;
   closed=false;
   by('aiPower').disabled=true;
   state(t().checking);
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
       session=s;state(t().connected);
     }catch{
       session=null;state(t().notConnected)
     }finally{
       clearTimeout(timer);delete window.ckaSession;tag.remove();by('aiPower').disabled=false;checking=null
     }
   })();
   return checking
 }
 function stepInfo(){
   const l=labs.find(x=>x.id===current),guided=tab==='labs'&&part===current&&S.mode==='learn';
   const step=guided?(S.steps[current]||0):null;
   const st=t().stages;
   const stage=guided?[st[0],st[1],...labLesson(l).steps.map(s=>s.title),st[2]][step]:null;
   return {l,step,stage}
 }
 function add(parent,tag,cls,value){
   const node=document.createElement(tag);node.className=cls;node.textContent=value;parent.append(node);return node
 }
 function replyCard(v){
   const tr=t();
   const box=add(log,'div','ai-reply','');
   add(box,'div','eyebrow','9B · '+tr.modes[v.mode]);
   add(box,'div','answerText',v.reply);
   if(v.ref.check){
     const block=add(box,'div','','');block.innerHTML=code(v.ref.check,tr.checkCmd)
   }
   const ref=add(box,'details','','');add(ref,'summary','',tr.docRef);
   const link=add(ref,'a','link',v.ref.title);link.href='#docs/'+labs.find(l=>l.id===current).doc;
   link.onclick=()=>{if(innerWidth<1060)show(false)};
   add(ref,'blockquote','',v.ref.quote);
   add(box,'small','',v.stats)
 }
 function draw(){
   const v=t(),r=room(),{l,stage}=stepInfo();
   picker.value=current;picker.disabled=tab==='labs'&&valid(part);
   by('aiStep').textContent=stage?v.stepPrefix+stage:tab==='labs'?v.followLab:v.resumeChat;
   if(input.value!==r.draft)input.value=r.draft;
   log.replaceChildren();
   if(!r.turns.length&&pending?.id!==current){
     add(log,'div','ai-welcome',labLesson(l).title);
     for(const [mode,text] of v.suggestions){
       const b=add(log,'button','suggest',text);
       b.onclick=()=>{r.mode=mode;if(!input.value.trim()){input.value=text;r.draft=text}input.focus();controls()}
     }
     add(log,'p','caption',v.welcomeHint)
   }
   for(const turn of r.turns){
     add(log,'div','ai-question',turn.q);replyCard(turn)
   }
   if(pending?.id===current){
     add(log,'div','ai-question',pending.q);
     add(log,'div','ai-pending',v.generating)
   }else if(pending)add(log,'small','',pending.id+v.generatingOther);
   if(r.error)add(log,'div','warn',r.error);
   controls();log.scrollTop=log.scrollHeight
 }
 function show(yes){
   if(yes&&active())return;
   pane.hidden=!yes;document.body.classList.toggle('with-coach',yes);openButton.setAttribute('aria-expanded',String(yes));
   if(yes){applyChrome();draw();if(!session&&!closed)connect();input.focus()}
   else if(pane.contains(document.activeElement))openButton.focus()
 }
 function release(){
   if(!loaded||!session)return;
   loaded=false;
   try{navigator.sendBeacon(`http://127.0.0.1:${session.port}/leave`,session.key)}catch{}
 }
 window.syncCoachLang=()=>{
   applyChrome();
   state(session?t().connected:closed?t().stopped:t().notConnected);
   openButton.title=active()?t().lockedTitle:t().openTitle;
   if(!pane.hidden)draw();
 };
 window.syncCoach=()=>{
   openButton.disabled=!!active();openButton.title=active()?t().lockedTitle:t().openTitle;
   if(active()){
     if(!pane.hidden)show(false);
     pending?.controller.abort();release();return
   }
   if(tab==='labs'&&valid(part))current=part;
   if(!pane.hidden)draw()
 };
 async function send(){
   if(by('aiSend').disabled||active()||!session)return;
   const r=room(),q=input.value.trim(),mode=r.mode,id=current,step=stepInfo().step,curLang=lang();
   const history=r.turns.slice(-3).map(turn=>[turn.q,turn.reply]);
   const controller=new AbortController(),limit=setTimeout(()=>controller.abort(),190000);
   pending={id,q,controller};loaded=true;r.draft='';r.error='';draw();
   try{
     const answer=await post(session,'talk',{lab:id,q,mode,step,history,lang:curLang},controller.signal);
     r.turns.push({q,mode,...answer});
     if(r.turns.length>30)r.turns.shift()
   }catch(e){
     if(!r.draft)r.draft=q;
     r.error=e.name==='AbortError'?t().aborted:e.status?e.message:t().connErr;
     if(!e.status||e.status===403){session=null;state(t().checkNeeded)}
   }finally{clearTimeout(limit);pending=null;if(!pane.hidden)draw()}
 }
 openButton.onclick=()=>show(pane.hidden);
 by('aiClose').onclick=()=>show(false);
 by('aiClear').onclick=()=>{if(!room().turns.length||confirm(current+t().confirmClear)){rooms.delete(current);draw()}};
 by('aiPower').onclick=async()=>{
   if(!session){await connect();if(session){room().error='';draw()}return}
   if(!confirm(t().confirmStop))return;
   const s=session;by('aiPower').disabled=true;closed=true;pending?.controller.abort();
   try{
     await post(s,'shutdown',{});loaded=false;session=null;
     state(t().stopped);
   }catch{session=null;state(t().disconnected)}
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
   catch{if(s===session&&!closed){session=null;state(t().lost)}}
 },12000);
 applyChrome();
 window.syncCoach()
})();
