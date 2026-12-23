'use strict';
const el=id=>document.getElementById(id);
const toggle=()=>document.documentElement.classList.toggle('dark');
if(matchMedia('(prefers-color-scheme: dark)').matches)toggle();
el('theme').onclick=toggle;
let lang=(new URLSearchParams(location.search||'').get('lang')==='en')?'en':'ko';
const I={
 ko:{
  brandSub:'9B 튜터',offlineBadge:'Mac에서 실행 중',theme:'테마 전환',langBtn:'EN',
  heading:'어디에서 막혔나요?',intro:'선택한 실습과 관련 문서 발췌, 이번 질문만 모델에 전달합니다.',
  labLabel:'실습',modes:{hint:'다음 힌트만',explain:'개념 쉽게 설명',debug:'오류 진단'},
  example:'L07 예시 넣기',qLabel:'질문 또는 오류 메시지',
  placeholder:'예) Running인데 READY가 0/1이에요. 어떤 필드부터 확인할까요?',
  ask:'질문하기　⌘ ↵',privacy:'토큰이나 kubeconfig는 붙여넣지 마세요. 명령은 자동 실행되지 않습니다.',
  replyTitle:'튜터 답변',clear:'지우기',idle:'질문을 입력해 주세요.',
  checkLabel:'키트 제공 · 읽기 전용 확인 명령',refTitle:'참고한 공식 문서',
  disclaimer:'생성된 답변은 틀릴 수 있습니다. 공식 문서와 실습 결과를 대조하세요. 이전 대화는 저장하지 않습니다.',
  footer:'개인 연습용 · 시험 중 사용 금지 · 종료하려면 튜터 Terminal에서 Ctrl+C',
  confirmEx:'현재 질문을 예시로 바꿀까요?',
  exQ:'lab07의 Pod broken이 Running, Ready 0/1, Restarts 0입니다. Readiness probe failed: HTTP probe failed with statuscode: 404. 왜 재시작되지 않나요? 확인할 명령 하나만 알려주세요.',
  generating:'Mac에서 답변 생성 중… 첫 질문은 모델을 불러오는 시간이 걸립니다.',
  errPage:'튜터 페이지를 다시 열어 주세요.',
  errConn:'연결이 끊겼습니다. ./tutor-9b.command를 실행한 Terminal을 확인하세요.',
  errLoad:'로컬 실습 목록을 읽을 수 없습니다. 튜터를 다시 실행하세요.',
  title:'9B 튜터 · CKA Flight Kit'
 },
 en:{
  brandSub:'9B Tutor',offlineBadge:'Running on Mac',theme:'Toggle theme',langBtn:'한국어',
  heading:'Where are you stuck?',intro:'Only the selected lab, a doc excerpt, and this question are sent to the model.',
  labLabel:'Lab',modes:{hint:'Next hint only',explain:'Simple explanation',debug:'Debug error'},
  example:'Load L07 example',qLabel:'Question or error message',
  placeholder:'Example: Pod is Running but READY 0/1. Which field should I inspect first?',
  ask:'Ask　⌘ ↵',privacy:'Do not paste tokens or kubeconfig. Commands are never executed automatically.',
  replyTitle:'Tutor Reply',clear:'Clear',idle:'Enter a question.',
  checkLabel:'Kit-provided read-only check command',refTitle:'Referenced official doc',
  disclaimer:'Generated answers may be wrong. Verify against official docs and live output. Prior turns are not saved.',
  footer:'Personal practice only · Not allowed in exams · Press Ctrl+C in the tutor Terminal to stop',
  confirmEx:'Replace your current question with the example?',
  exQ:'In lab07, Pod broken is Running, Ready 0/1, Restarts 0. Readiness probe failed: HTTP probe failed with statuscode: 404. Why is it not restarting? Give me one command to check.',
  generating:'Generating on your Mac… The first question takes longer to load the model.',
  errPage:'Please reopen the tutor page.',
  errConn:'Connection lost. Check the Terminal running ./tutor-9b.command.',
  errLoad:'Cannot load the local lab list. Restart the tutor.',
  title:'9B Tutor · CKA Flight Kit'
 }
};
const t=()=>I[lang];
let data,pending=false;
function applyLang(){
 const v=t();
 document.documentElement.lang=lang;
 document.title=v.title;
 for(const id of ['brandSub','offlineBadge','theme','heading','intro','labLabel','example','qLabel','ask','privacy','replyTitle','clear','checkLabel','refTitle','disclaimer','footer'])el(id).textContent=v[id];
 el('lang').textContent=v.langBtn;
 el('q').placeholder=v.placeholder;
 for(const opt of el('mode').options)opt.textContent=v.modes[opt.value];
 if(!pending&&!el('answer').children.length)el('status').textContent=v.idle;
}
el('lang').onclick=()=>{lang=lang==='en'?'ko':'en';applyLang()};
const update=()=>{el('length').textContent=el('q').value.length+' / 1200';el('ask').disabled=pending||!data||!el('q').value.trim()};
const showTask=()=>{el('task').textContent=data.labs.find(x=>x.id===el('lab').value).q};
function clearReply(){
 el('checkPanel').hidden=true;el('check').textContent='';el('answer').replaceChildren();el('status').textContent=t().idle;el('ref').hidden=true;el('ref').open=false;
 for(const id of ['title','path','quote'])el(id).textContent=''
}
function clearAll(){clearReply();el('q').value='';update()}
async function init(){
 const r=await fetch('/labs');data=await r.json();
 for(const l of data.labs)el('lab').add(new Option(l.id+' · '+l.title,l.id));
 el('lab').value='L07';showTask();update();applyLang();
 el('lab').onchange=()=>{showTask();clearAll()};
 el('example').onclick=()=>{
   if(el('q').value.trim()&&!confirm(t().confirmEx))return;
   el('lab').value='L07';showTask();clearReply();el('mode').value='debug';
   el('q').value=t().exQ;update()
 };
}
async function ask(){
 if(el('ask').disabled)return;
 clearReply();pending=true;update();for(const k of ['lab','q','mode','example','clear'])el(k).disabled=true;
 el('status').textContent=t().generating;
 try{
  const r=await fetch('/ask',{method:'POST',headers:{'Content-Type':'application/json','X-CKA':data.token},body:JSON.stringify({lab:el('lab').value,q:el('q').value,mode:el('mode').value,lang})});
  const a=await r.json();if(!r.ok){el('status').textContent=a.error||t().errPage;return}
  el('status').textContent=el('lab').value+' · '+a.stats;
  el('checkPanel').hidden=!a.ref.check;el('check').textContent=a.ref.check;
  for(const line of a.reply.split('\n')){const div=document.createElement('div');div.textContent=line||'\u00a0';el('answer').append(div)}
  for(const k of ['title','path','quote'])el(k).textContent=a.ref[k];
  el('ref').hidden=false;
 }catch{el('status').textContent=t().errConn}
 finally{for(const k of ['lab','q','mode','example','clear'])el(k).disabled=false;pending=false;update()}
}
applyLang();
el('clear').onclick=clearAll;el('q').oninput=update;el('ask').onclick=ask;
el('q').onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&!e.isComposing){e.preventDefault();ask()}};
init().catch(()=>el('status').textContent=t().errLoad);
