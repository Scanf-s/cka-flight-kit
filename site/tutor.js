'use strict';
const el=id=>document.getElementById(id);
const toggle=()=>document.documentElement.classList.toggle('dark');
if(matchMedia('(prefers-color-scheme: dark)').matches)toggle();
el('theme').onclick=toggle;
let data,pending=false;
const update=()=>{el('length').textContent=el('q').value.length+' / 1200';el('ask').disabled=pending||!data||!el('q').value.trim()};
const showTask=()=>{el('task').textContent=data.labs.find(x=>x.id===el('lab').value).q};
function clearReply(){
 el('checkPanel').hidden=true;el('check').textContent='';el('answer').replaceChildren();el('status').textContent='질문을 입력해 주세요.';el('ref').hidden=true;el('ref').open=false;
 for(const id of ['title','path','quote'])el(id).textContent=''
}
function clearAll(){clearReply();el('q').value='';update()}
async function init(){
 const r=await fetch('/labs');data=await r.json();
 for(const l of data.labs)el('lab').add(new Option(l.id+' · '+l.title,l.id));
 el('lab').value='L07';showTask();update();
 el('lab').onchange=()=>{showTask();clearAll()};
 el('example').onclick=()=>{
   if(el('q').value.trim()&&!confirm('현재 질문을 예시로 바꿀까요?'))return;
   el('lab').value='L07';showTask();clearReply();el('mode').value='debug';
   el('q').value='lab07의 Pod broken이 Running, Ready 0/1, Restarts 0입니다. Readiness probe failed: HTTP probe failed with statuscode: 404. 왜 재시작되지 않나요? 확인할 명령 하나만 알려주세요.';update()
 };
}
async function ask(){
 if(el('ask').disabled)return;
 clearReply();pending=true;update();for(const k of ['lab','q','mode','example','clear'])el(k).disabled=true;
 el('status').textContent='Mac에서 답변 생성 중… 첫 질문은 모델을 불러오는 시간이 걸립니다.';
 try{
  const r=await fetch('/ask',{method:'POST',headers:{'Content-Type':'application/json','X-CKA':data.token},body:JSON.stringify({lab:el('lab').value,q:el('q').value,mode:el('mode').value})});
  const a=await r.json();if(!r.ok){el('status').textContent=a.error||'튜터 페이지를 다시 열어 주세요.';return}
  el('status').textContent=el('lab').value+' · '+a.stats;
  el('checkPanel').hidden=!a.ref.check;el('check').textContent=a.ref.check;
  for(const line of a.reply.split('\n')){const div=document.createElement('div');div.textContent=line||'\u00a0';el('answer').append(div)}
  for(const k of ['title','path','quote'])el(k).textContent=a.ref[k];
  el('ref').hidden=false;
 }catch{el('status').textContent='연결이 끊겼습니다. ./tutor-9b.command를 실행한 Terminal을 확인하세요.'}
 finally{for(const k of ['lab','q','mode','example','clear'])el(k).disabled=false;pending=false;update()}
}
el('clear').onclick=clearAll;el('q').oninput=update;el('ask').onclick=ask;
el('q').onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&!e.isComposing){e.preventDefault();ask()}};
init().catch(()=>el('status').textContent='로컬 실습 목록을 읽을 수 없습니다. 튜터를 다시 실행하세요.');
