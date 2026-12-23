'use strict';
const {docs,labs,exam}=KIT, $=s=>document.querySelector(s), main=$('#main');
const icons={
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 labs:'M3 4h18v16H3z M7 9l3 3-3 3m6 0h4',
 docs:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 exam:'M9 2h6M12 5v2m6 1 2-2M12 13l4-3M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
 review:'M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-5-7 5zM9 8h6',
 moon:'M21 14a9 9 0 1 1-11-11A9 9 0 0 0 21 14Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 next:'M9 6l6 6-6 6',arrow:'M4 12h16m-6-6 6 6-6 6',check:'M4 12l5 5L20 6'
};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const K='cka-flight-v2', sections={home:'학습 홈',labs:'실습',docs:'문서',exam:'모의시험',review:'오답 노트'};
const names={troubleshooting:'문제 해결',cluster:'클러스터 구성',network:'서비스와 네트워크',workloads:'워크로드와 스케줄링',storage:'스토리지'};
const weights=[30,25,20,15,10], cats={'00-reference':'기본 명령어','01-cluster':names.cluster,'02-workloads':names.workloads,'03-network':names.network,'04-storage':names.storage,'05-troubleshooting':names.troubleshooting,'06-korean':'한국어 문서',examples:'공식 예제',kit:'실습 파일',notes:'개인 학습 자료'};
const blocks=[[1,3,'클러스터 구조와 kubectl'],[4,7,'워크로드와 롤아웃'],[8,11,'환경 설정과 스케줄링'],[12,15,'Service와 DNS 진단'],[16,18,'NetworkPolicy와 Gateway API'],[19,21,'영구 스토리지와 PVC'],[22,25,'RBAC, Helm, Kustomize, CRD'],[26,29,'로그와 이벤트로 장애 복구'],[30,33,'kubeadm과 etcd · 별도 Linux VM'],[0,0,'실전 모의시험과 오답 복습']];
const idN=(n,p='L')=>p+String(n).padStart(2,'0');
let S={steps:{},picks:{},mode:"learn",results:{},notes:{},errors:{},history:[],dark:matchMedia('(prefers-color-scheme: dark)').matches};
try{Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'))}catch{$('#notice').hidden=false}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch{$('#notice').hidden=false}}
save();
function theme(){document.documentElement.classList.toggle('dark',S.dark);$('#theme').innerHTML=icon(S.dark?'sun':'moon')}
theme();$('#theme').onclick=()=>{S.dark=!S.dark;theme();save()};
S.steps ||= {}; S.picks ||= {}; S.mode ||= 'learn';
let tab,part,filter='all',term='',category='',delay,toastId;
const go=x=>location.hash==='#'+x?render():location.hash=x;
const link=(path,label,cl='btn')=>`<a class="${cl}" href="#${path}">${label}</a>`;
const btn=(a,label,cl='',id='')=>`<button class="${cl}" data-a="${a}" data-id="${id}">${label}</button>`;
const bar=(n,total)=>`<div class="track"><span style="width:${100*n/total}%"></span></div>`;
const count=list=>list.filter(x=>S.results[x.id]==='ok').length;
const status=x=>({ok:'<b class="good">✓</b>',bad:'<b class="warn">↻</b>'}[S.results[x.id]]||'');
const active=()=>S.test&&!S.test.end;
const title=(label,extra='')=>`<div class="between top"><h1>${label}</h1>${extra}</div>`;
const more=(label,content)=>`<details><summary>${label}</summary>${content}</details>`;
const code=(s,lang='Shell')=>{
 let html=esc(s);
 if(/yaml/i.test(lang))html=html.replace(/^(\s*(?:- )?)([\w./-]+)(:)/gm,'$1<span class="key">$2</span>$3');
 return `<div class="code"><div class="between"><span>${esc(lang)}</span>${btn('copy','복사')}</div><pre><code>${html}</code></pre></div>`;
};
function toast(s){let t=$('#toast');t.hidden=false;t.textContent=s;clearTimeout(toastId);toastId=setTimeout(()=>t.hidden=true,2300)}
function home(){
 const n=count(labs),next=labs.find(x=>x.id===S.last&&S.results[x.id]!=='ok')||labs.find(x=>S.results[x.id]!=='ok'),pct=Math.round(100*n/33);
 return `<section class="hero"><div class="eyebrow">CKA &nbsp; / &nbsp; KUBERNETES v1.37</div>
 <h1>${n===33?'실전 모의시험에 도전하세요':'30시간 CKA 학습 플랜'}</h1>
 <p>${next?'다음 실습 &nbsp; · &nbsp; '+next.id+' &nbsp; '+next.title+' &nbsp; · &nbsp; '+next.mins+'분':'33개 실습 완료 &nbsp; · &nbsp; 모의시험 120분'}</p>
 <div class="flex">${link(next?'labs/'+next.id:'exam',(next?((n||S.last)?'학습 이어하기':'단계별 학습 시작'):'모의시험 열기')+icon('arrow'),'btn primary')}${link('docs/guide0','사용 가이드')}</div></section>
 <div class="cols"><section class="card"><div class="between head"><h2>학습 순서</h2><small>10개 블록 &nbsp;·&nbsp; 각 3시간</small></div>
 ${blocks.map(([a,b,t],i)=>{
 let group=a?labs.slice(a-1,b):exam,done=a?count(group)===group.length:S.history.length>0;
 let url=a?'labs/'+(group.find(x=>S.results[x.id]!=='ok')||group[0]).id:'exam';
 return link(url,`<span class="n">${done?icon('check'):String(i+1).padStart(2,'0')}</span><div class="grow"><b>${t}</b><small>${3*i+1}–${3*i+3}시간 &nbsp;·&nbsp; ${a?idN(a)+' – '+idN(b):'M01 – M16'}</small></div>${a&&next&&group.includes(next)?'<span class="tag">다음 학습</span>':a?`<small>${count(group)} / ${group.length}</small>`:''}${icon('next')}`,'row '+(done?'done':''))}).join('')}</section>
 <aside class="stack"><section class="card pad"><div class="between"><h2>실습 진도</h2><span class="tag">${pct}%</span></div><div class="metric"><span class="stat">${n}</span> <span class="muted">/ 33문제 완료</span>${bar(n,33)}</div><div class="split"></div>
 <div class="between"><h3 style="margin:0">영역별 진도</h3><small>시험 비중</small></div>
 ${Object.keys(names).map((g,i)=>{const list=labs.filter(x=>x.group===g);return `<div class="metric"><div class="between"><span class="grow">${names[g]} <small>${count(list)}/${list.length}</small></span><b>${weights[i]}%</b></div>${bar(count(list),list.length)}</div>`}).join('')}</section>
 <section class="card"><div class="head"><h2>빠른 참조</h2></div>${[['docs/guide1','명령어 치트시트'],['docs','공식 문서 96개'],['docs/examples','공식 예제 105개'],['review','오답 노트']].map(([u,t])=>link(u,`<span class="grow">${t}</span>${icon('next')}`,'row')).join('')}</section></aside></div>`
}
const options=(o,val)=>Object.entries(o).map(([k,v])=>`<option value="${k}" ${val===k?'selected':''}>${v}</option>`).join('');
const note=x=>`<label><b>풀이 메모</b><textarea rows="3" data-note="${x.id}" placeholder="증상, 원인, 다음에 확인할 명령어를 적어 두세요.">${esc(S.notes[x.id])}</textarea></label><div class="caption">이 브라우저에 자동 저장됩니다. 비밀번호와 토큰은 적지 마세요.</div>`;
function answers(x){
 let sol=x.answer,check=x.check;
 if(!x.pt){
  sol=sol.split('`').map((s,i)=>i%2?code(s.replace(/; (?=(?:kubectl|helm|sed|cat) )/g,'\n')):esc(s)).join('');
  check=check.split('; ').map(s=>/^(kubectl |cat |helm )/.test(s)?code(s):esc(s)).join('');
 }else{sol=code(sol);check=code(check)+esc(x.result)}
 return more('힌트',esc(x.hint))+more('정답 예시',sol)+more('검증 명령과 판정 기준',check);
}
const grading=x=>`<div class="between"><div class="flex">${btn('ok','✓ 정답',S.results[x.id]==='ok'?'primary':'',x.id)}${btn('bad','↻ 오답',S.results[x.id]==='bad'?'on warn':'',x.id)}${btn('clear','미채점','flat',x.id)}</div><small>${S.results[x.id]==='ok'?'정답으로 기록됨':S.results[x.id]==='bad'?'복습 필요':'직접 채점'}</small></div>`;

function guided(x){
 const l=x.lesson,steps=l.steps,n=steps.length,p=Math.min(S.steps[x.id]||0,n+2),choice=S.picks[x.id],j=p-2;
 let phase=p<=1?p:p<=n+1?2:3,content='',forward='다음 단계 →';
 const ref=link('docs/'+x.doc,icon('docs')+' '+esc(lookup[x.doc].title),'link');
 let flow=['개념','예측','실습','검증'].map((label,i)=>btn('jump',(i+1)+' '+label,i===phase?'on':'flat',[0,1,2,n+2][i])).join('');
 if(p===0){
   content=`<h2>${esc(l.title)}</h2><p class="teach">${esc(l.concept)}</p>
   <div class="task"><div class="eyebrow">YOUR TASK</div><div lang="en">${esc(x.q)}</div></div>${ref}`;
   forward='결과 예측하기 →'
 }else if(p===1){
   content=`<h2>${esc(l.ask)}</h2><p class="sub">명령을 실행하기 전에 하나를 골라 보세요. 연습 점수에는 포함되지 않습니다.</p>
   <div class="stack">${l.choices.map((c,i)=>btn('choice'+i,(i?'B　':'A　')+esc(c),'choice '+(choice===i?'on':''),x.id)).join('')}</div>
   ${choice===undefined?'':`<div class="locked"><b class="${choice===l.correct?'good':'warn'}">${choice===l.correct?'정답입니다':'다시 생각해 보세요'}</b><br>${esc(l.why)}</div>`}`;
   forward=choice===l.correct?'실습 시작 →':''
 }else if(p<=n+1){
   const z=steps[j];
   content=`<div class="eyebrow">STEP ${j+1} / ${n}</div><h2>${esc(z.title)}</h2><p class="teach">${esc(z.observe)}</p>
   ${z.cmd?code(z.cmd):ref}
   <p class="caption">${z.cmd?'전용 셸에서 직접 실행한 뒤 예상 결과와 비교하세요.':'관련 문서를 읽고 아래에 답을 적으세요.'} 다음으로 넘어가면 위치가 저장됩니다.</p>
   ${more('실습 순서 보기',steps.map((y,k)=>btn('jump',(k+1)+'. '+esc(y.title),'choice wide '+(j===k?'on':'flat'),k+2)).join(''))}
   ${z.cmd?ref:''}`;
   forward=j===n-1?'검증으로 →':'확인했어요 →'
 }else{
   const check=x.check.split('; ').map(s=>/^(kubectl |cat |helm )/.test(s)?code(s):esc(s)).join('');
   content=`<h2>직접 확인하기</h2>${check}<div class="locked">${esc(l.goal)}</div>
   <p class="sub">예상 결과를 확인하고 이유를 설명할 수 있으면 정답을 선택하세요. 헷갈리면 오답으로 남겨 다시 풀어 보세요.</p>
   ${grading(x)}<div class="split"></div>${btn('solo','영어 문제만 보고 다시 풀기','primary',x.id)}
   <p class="caption">화면만 바뀝니다. 만든 리소스는 유지되므로 재실습 시 기존 상태를 먼저 확인하세요.</p>`;
   forward=''
 }
 return `<div class="between"><div class="flex phases">${flow}</div><small>${p+1} / ${n+3}</small></div>${bar(p+1,n+3)}
 ${Number(x.id.slice(1))>=30?'<div class="locked">Linux VM 전용 주제입니다. 이 Mac에서는 문서로만 진행합니다.</div>':''}
 <div class="lessonbody">${content}</div><div class="between"><div class="flex">${p?btn('backstep','← 이전 단계','',x.id):''}${p?btn('restart','처음부터','flat',x.id):''}</div>${forward?btn('advance',forward,'primary',x.id):''}</div>`
}
function practice(){
 let set=labs.filter(x=>filter==='all'||filter===x.group||filter==='bad'&&S.results[x.id]==='bad'||filter==='todo'&&S.results[x.id]!=='ok');
 let x=labs.find(x=>x.id===part)||set[0],i=labs.indexOf(x),tm=x&&S.timer?.id===x.id?S.timer:null;
 if(x){part=x.id;if(S.last!==part){S.last=part;save()}}
 return title('실습',`<small>${count(labs)} / 33 완료 &nbsp; · &nbsp; Terminal에서 <code>./flight-shell.command</code></small>`)+`<div class="desk"><aside class="rail card"><div class="head"><select aria-label="실습 필터" id="filter">${options({all:'모든 실습',todo:'미완료',bad:'오답',...names},filter)}</select></div>
 ${set.map(y=>link('labs/'+y.id,`<span class="mono">${y.id}</span><span class="grow">${y.title}</span>${status(y)}`,'row '+(x===y?'on':''))).join('')||'<div class="empty">해당하는 실습이 없습니다.</div>'}</aside>
 ${x?`<section class="card lesson">
 <div class="between"><span class="tag">${x.id} &nbsp;·&nbsp; ${names[x.group]}</span><div class="flex"><time class="timer" id="timer">${fmt(x.mins*60000)}</time>${btn('timer',tm?.until?'일시정지':tm?.left?'계속':'시작','',x.id)}${btn('reset','초기화','flat',x.id)}</div></div>
 <div class="modes">${btn('learn','단계별 학습',S.mode==='learn'?'on':'flat',x.id)}${btn('solo','영어 문제만',S.mode==='solo'?'on':'flat',x.id)}</div>
 ${S.mode==='learn'?guided(x):`<h2 style="margin-top:25px">${x.title}</h2>${i>=29?'<div class="locked">별도 Linux VM 실습입니다. Mac의 K3s에서는 문서로만 학습하세요.</div>':''}
 <p lang="en" class="question">${esc(x.q)}</p>
 ${link('docs/'+x.doc,icon('docs')+' '+esc(docs.find(d=>d.id===x.doc).title),'link')}
 <div class="split"></div>${answers(x)}<div class="split"></div>${grading(x)}`}<div class="split"></div>${note(x)}
 <div class="between" style="margin-top:24px">${i?link('labs/'+labs[i-1].id,'← 이전'):'<span></span>'}${i===32?link('exam','모의시험 →','btn primary'):link('labs/'+labs[i+1].id,'다음 실습 →','btn primary')}</div></section>`:''}</div>`
}


const fmt=ms=>{let s=Math.ceil(Math.max(0,ms)/1000);return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].slice(s>=3600?0:1).map(x=>String(x).padStart(2,'0')).join(':')};
const score=()=>exam.reduce((sum,x)=>sum+(S.test.marks[x.id]==='ok'?x.pt:0),0);
function finish(){
 S.test.end=Date.now();
 for(const x of exam)record(x.id,S.test.marks[x.id]==='ok'?'ok':'bad');
 S.history.unshift({at:S.test.end,score:score(),missed:exam.filter(x=>S.results[x.id]==='bad').map(x=>x.id)});
 save();render()
}
function mock(){
 let t=S.test;
 let intro=`<div class="card pad"><div class="eyebrow">PRACTICE EXAM &nbsp; / &nbsp; 01</div><h2>120분 · 16문제 · 100점</h2>
 <p>영어 실기 문제를 풀고 검증 명령의 결과를 직접 채점합니다. 연습 통과선은 66점입니다. 미채점은 0점이며 부분 점수는 없습니다.</p>
 <p>키트 폴더의 Terminal에서 새 시험 환경을 만든 뒤 아래 시작 버튼을 누르세요. 매회 별도 네임스페이스와 장애 상황을 생성합니다.</p>
 ${code('./mock.command')}
 <p><code>m</code>은 시험 네임스페이스를 지정한 kubectl입니다. Helm에는 <code>-n "$M"</code>을 추가하세요. 셸을 닫았다면 <code>./mock.command resume</code>으로 다시 엽니다.</p>
 <p>시작하면 정답과 힌트는 제출까지 숨겨집니다. 검증 명령은 자가 채점용입니다. 새로고침과 잠자기 중에도 시간은 흐릅니다. 공식 문서 탭을 활용하세요.</p>
 ${btn('start',t?'새 시험 시작':'120분 시작하기','primary')}</div>`;
 if(!t)return title('모의시험')+intro;
 let x=exam.find(y=>y.id===part)||exam[t.i||0],i=exam.indexOf(x),answered=Object.keys(t.marks).length;
 t.i=i;save();
 let after=t.end?`<div class="card pad top"><div class="between"><div><div class="eyebrow">SELF ASSESSMENT</div><span class="score">${score()}점</span> &nbsp; ${score()>=66?'연습 통과':'복습 필요'} · 자가 채점</div>${link('review','오답 노트 열기')}</div><div class="flex">${Object.keys(names).map((g,j)=>`<span class="tag">${names[g]} ${exam.filter(y=>y.group===g&&t.marks[y.id]==='ok').reduce((a,y)=>a+y.pt,0)}/${weights[j]}</span>`).join('')}</div>${more('새 회차 준비',intro)}</div>`:'';
 return title('모의시험',t.end?'검토 모드':`<div class="flex"><time class="timer" id="examClock">${fmt(t.until-Date.now())}</time>${btn('finish','제출하기','primary')}</div>`)+after+`<div class="desk">
 <aside class="rail card"><div class="head"><b>${answered} / 16 채점</b> · <small>${t.flag.length} 표시</small>${bar(answered,16)}</div>
 ${exam.map(y=>link('exam/'+y.id,`<span class="mono">${y.id}</span><span class="grow">${y.title}</span>${t.flag.includes(y.id)?'★':''}${t.marks[y.id]==='ok'?'<span class="good">✓</span>':t.marks[y.id]||t.end?'<span class="warn">↻</span>':''}`,'row '+(x===y?'on':''))).join('')}</aside>
 <section class="card lesson"><div class="between"><span class="tag">${x.id} · ${names[x.group]}</span><b>${x.pt}점 &nbsp; / &nbsp; ${x.mins}분</b></div>
 <h2 style="margin-top:24px">${x.title}</h2><p class="question" lang="en">${esc(x.q)}</p>
 <p class="sub">Scope &nbsp; <code>$M</code> &nbsp; · &nbsp; <code>m</code> = <code>kubectl -n "$M"</code></p>
 ${t.end?answers(x):more('자가 채점용 검증 명령',code(x.check)+esc(x.result))}<div class="split"></div>
 ${t.end?`<p>제출 시 판정 &nbsp; <b>${t.marks[x.id]==='ok'?'정답':t.marks[x.id]?'오답':'미채점'}</b></p>`:`<div class="flex">${btn('pass','검증 성공',t.marks[x.id]==='ok'?'primary':'',x.id)}${btn('fail','미해결',t.marks[x.id]==='bad'?'on warn':'',x.id)}${btn('flag',t.flag.includes(x.id)?'★ 표시 해제':'☆ 다시 보기','flat',x.id)}</div>`}
 <div class="split"></div>${note(x)}<div class="between" style="margin-top:24px">${i?link('exam/'+exam[i-1].id,'← 이전'):'<span></span>'}${i<15?link('exam/'+exam[i+1].id,'다음 문제 →','btn primary'):t.end?link('review','오답 노트'):btn('finish','제출하기','primary')}</div></section></div>`
}
function review(){
 let list=[...labs,...exam].filter(x=>(!active()||!x.pt)&&(S.errors[x.id]||S.notes[x.id]||S.results[x.id]==='bad')).sort((a,b)=>Number(S.results[b.id]==='bad')-Number(S.results[a.id]==='bad'));
 return title('오답 노트',`<small>복습 필요 ${list.filter(x=>S.results[x.id]==='bad').length}개 &nbsp; · &nbsp; 오답 이력과 메모</small>`)+`<div class="cols"><div class="stack">${list.map(x=>`<section class="card pad"><div class="between"><h3>${x.id} &nbsp; ${x.title}</h3><span class="tag">${S.results[x.id]==='bad'?'복습 필요':S.results[x.id]==='ok'?'완료':'메모'} · 오답 ${S.errors[x.id]||0}회</span></div><p style="white-space:pre-wrap">${esc(S.notes[x.id])}</p>${link((x.pt?'exam/':'labs/')+x.id,'다시 풀기 →','link')}${x.pt?grading(x):''}</section>`).join('')||'<div class="card empty">오답 또는 메모를 남기면 여기에 표시됩니다.</div>'}</div><aside class="card pad"><h2>모의시험 기록</h2>${S.history.map(h=>`<div class="split"></div><b>${h.score}점</b> · ${new Date(h.at).toLocaleString('ko-KR')}<p class="sub">${h.missed.join(' · ')||'모두 정답'}</p>`).join('')||'<p class="sub">아직 제출한 시험이 없습니다.</p>'}${link('exam','모의시험 열기','link')}</aside></div>`
}
const lookup=Object.fromEntries(docs.map(d=>[d.id,d]));
const index=docs.map(d=>({d,body:(d.title+'\n'+d.path+'\n'+d.text).toLowerCase()}));
function hits(){
 const terms=term.toLowerCase().trim().split(/\s+/).filter(Boolean);
 return index.filter(({d,body})=>(!category||category===d.group)&&(!active()||!['kit','notes'].includes(d.group))&&terms.every(w=>body.includes(w)))
 .map(({d})=>{let rank=terms.filter(w=>d.title.toLowerCase().includes(w)).length;
 let i=terms.length?d.text.toLowerCase().indexOf(terms[0]):-1;
 return {d,rank,snip:i<0?'':d.text.slice(Math.max(0,i-32),i+64)}}).sort((a,b)=>b.rank-a.rank)
}
function markdown(d){
 const r=new marked.Renderer(),toc=[];
 r.html=({text})=>esc(text);
 r.image=({text})=>`<small>〔그림 생략 · ${esc(text)}〕</small>`;
 r.code=({text,lang})=>code(text,lang||'text');
 r.heading=function({tokens,depth}){
   let body=this.parser.parseInline(tokens),slug=body.replace(/<[^>]*>/g,'').toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu,'').replace(/\s+/g,'-'),id='sec-'+slug;
   if(depth<4)toc.push([id,body.replace(/<[^>]*>/g,'')]);
   return `<h${depth} id="${id}">${body}</h${depth}>`
 };
 r.link=function({tokens,href}){
   let body=this.parser.parseInline(tokens);
   if(href.startsWith('#'))return `<a href="#docs/${d.id}" data-a="section" data-id="sec-${esc(href.slice(1))}">${body}</a>`;
   const loc=href.replace(/^https?:\/\/kubernetes.io/,'').split('#')[0].replace(/\/$/,'').replace(/\.(mdx?|ya?ml)$/,'');
   let target=loc&&docs.find(y=>y.repo===d.repo&&y.path.replace(/\/_index.md$/,'').replace(/\.(mdx?|ya?ml)$/,'').endsWith(loc));
   return target?link('docs/'+target.id,body,'link'):`<span title="미수록 · ${esc(href)}">${body}</span>`;
 };
 let html=marked.parse(d.text,{renderer:r});
 return (toc.length>3?more('목차 · '+toc.length,`<div class="toc">${toc.map(([id,t])=>`<a href="#docs/${d.id}" data-a="section" data-id="${id}">${t}</a>`).join('')}</div>`):'')+html
}
function browse(){
 if(part==='examples'){category='examples';term=''}
 if(active()&&['kit','notes'].includes(category))category='';
 if(!Object.hasOwn(lookup,part))part='';
 if(lookup[part]&&(!active()||!['kit','notes'].includes(lookup[part].group))&&!hits().some(v=>v.d.id===part)){term='';category=''}
 let filters=Object.fromEntries(Object.entries(cats).filter(([k])=>!active()||!['kit','notes'].includes(k)));
 return title('문서 검색',`<small>공식 문서 96 &nbsp; · &nbsp; 공식 예제 105 &nbsp; · &nbsp; 오프라인</small>`)+`<div class="flex searchbar"><input id="query" type="search" class="grow" aria-label="전체 문서 검색" value="${esc(term)}" placeholder="제목, 본문, YAML 검색   /   예: readinessProbe"><select aria-label="자료 분류" id="category">${options({'':'전체 카테고리',...filters},category)}</select></div><div class="desk" id="browser">${browserBody(part)}</div>`
}
function browserBody(id){
 let found=hits(),d=(found.find(v=>v.d.id===id)||found[0])?.d;
 if(!d)return '<div class="card empty">검색 결과가 없습니다. 다른 키워드나 카테고리를 선택하세요.</div>';
 return `<aside class="card rail"><div class="head"><b>검색 결과 ${found.length}건</b></div>${found.map(({d:y,snip})=>link('docs/'+y.id,`<div class="grow"><b>${esc(y.title)}</b><small>${cats[y.group]} · ${esc(y.repo.split('/')[0])}</small>${snip?`<div class="snippet">…${esc(snip)}…</div>`:''}</div>`,'row '+(d===y?'on':''))).join('')}</aside>
 <section class="card lesson"><span class="eyebrow">${esc(d.repo)} &nbsp; / &nbsp; ${esc(d.ref)}</span><h2 style="margin-top:12px">${esc(d.title)}</h2><div class="sub">${esc(d.local)}</div>${term.trim()?btn("match","본문 일치 위치로 ↓","flat blue"):""}<div class="split"></div>
 <article class="article">${['kit','examples'].includes(d.group)?code(d.text,d.title.endsWith('yaml')?'YAML':'text'):markdown(d)}</article>
 <div class="foot">원문과 라이선스는 sources 폴더에 있습니다. 외부 링크와 일부 삽입 자료는 생략했습니다.</div></section>`
}


function record(id,val){
 if(val==='bad'&&(id.startsWith('M')||S.results[id]!=='bad'))S.errors[id]=(S.errors[id]||0)+1;
 S.results[id]=val;
 if(S.timer?.id===id)delete S.timer;
}
function clock(){
 const now=Date.now(),t=S.timer,e=S.test,badge=$('#clock');
 if(active()&&e.until<=now){finish();toast('120분 종료 · 자동 제출했습니다.');return}
 if(t?.until&&t.until<=now){t.left=0;delete t.until;save();render(true);toast(t.id+' 권장 시간 종료');return}
 if($('#timer')&&t&&t.id===part){$('#timer').textContent=fmt(t.until?t.until-now:t.left);$('#timer').classList.toggle('expired',!t.until&&!t.left)}
 if($('#examClock'))$('#examClock').textContent=fmt(e.until-now);
 badge.hidden=!(active()||t?.until);
 if(!badge.hidden){badge.href=active()?'#exam':'#labs/'+t.id;badge.textContent=(active()?'':t.id+' ')+fmt((active()?e.until:t.until)-now)}
}
function highlight(){
 if(tab!=='docs'||!term.trim()||!$('.article'))return;
 let word=term.trim().split(/\s+/)[0].toLowerCase(),walk=document.createTreeWalker($('.article'),NodeFilter.SHOW_TEXT),node,changes=[];
 while((node=walk.nextNode())&&changes.length<240){
   let i=node.data.toLowerCase().indexOf(word);if(i>=0&&!node.parentElement.closest('button'))changes.push([node,i])
 }
 changes.forEach(([n,i])=>{let m=document.createElement('mark');m.textContent=n.data.slice(i,i+word.length);n.replaceWith(n.data.slice(0,i),m,n.data.slice(i+word.length))})
}
function focusRow(){
 let r=$('.rail .on'),box=$('.rail');
 if(r&&box)box.scrollTop=Math.max(0,r.offsetTop-box.clientHeight/2)
}
function render(keep=false){
 clearTimeout(delay);
 let [route,item]=location.hash.slice(1).split('/');
 tab=Object.hasOwn(sections,route)?route:'home';part=item||'';
 if(tab==='labs'&&!labs.some(x=>x.id===part)&&filter==='all')part=(labs.find(x=>x.id===S.last&&S.results[x.id]!=='ok')||labs.find(x=>S.results[x.id]!=='ok')||labs[0]).id;
 if(tab==='labs'&&active()){tab='exam';part='';toast('시험 중에는 실습 해설이 잠깁니다.')}
 $('nav').innerHTML=Object.entries(sections).map(([k,v])=>link(k,icon(k)+v,k===tab?'on':'')).join('');
 document.title=sections[tab]+' · CKA Flight Kit';
 main.innerHTML=({home,labs:practice,docs:browse,exam:mock,review})[tab]()+`<footer class="foot">CKA Flight Kit &nbsp; · &nbsp; 개인 학습 전용 &nbsp; · &nbsp; 실제 시험에서는 허용된 자료만 사용하세요.</footer>`;
 highlight();focusRow();clock();window.syncCoach?.();
 if(!keep)window.scrollTo(0,0)
}
document.addEventListener('input',e=>{
 let el=e.target;
 if(el.dataset.note){S.notes[el.dataset.note]=el.value;save()}
 if(el.id==='query'){term=el.value;clearTimeout(delay);delay=setTimeout(()=>{if(tab==='docs'){$('#browser').innerHTML=browserBody();highlight()}},160)}
});
document.addEventListener('change',e=>{
 if(e.target.id==='filter'){filter=e.target.value;go('labs')}
 if(e.target.id==='category'){category=e.target.value;$('#browser').innerHTML=browserBody();highlight()}
});
document.addEventListener('click',async e=>{
 let b=e.target.closest('[data-a]');
 if(!b){
  const a=e.target.closest('a');
  if(a?.getAttribute('href')==='#docs'){term='';category='';if(location.hash==='#docs')render()}
  if(a?.getAttribute('href')?.startsWith('#labs/')){if(tab==='home'){S.mode='learn';save()}const target=labs.find(y=>y.id===a.getAttribute('href').split('/')[1]);if(target&&filter!=='all'&&filter!==target.group&&!(filter==='bad'&&S.results[target.id]==='bad')&&!(filter==='todo'&&S.results[target.id]!=='ok'))filter='all'}
  if(a?.getAttribute('href')==='#labs'){filter='all';if(location.hash==='#labs')render()}
  if(a?.getAttribute('href')===location.hash&&tab==='docs'&&part)render();
  return
 }
 e.preventDefault();const {a,id}=b.dataset;
 if(a==='match'){let list=[...document.querySelectorAll('.article mark')];if(!list.length){toast('본문에서 찾지 못했습니다. 제목 또는 경로를 확인하세요.');return}let i=(Number(b.dataset.index||0))%list.length;list[i].scrollIntoView({block:'center'});b.dataset.index=i+1;b.textContent='다음 일치 '+(i+1)+' / '+list.length;return}
 if(['learn','solo','advance','backstep','restart','choice0','choice1','jump'].includes(a)){
    let x=labs.find(y=>y.id===part);if(!x)return;
    let k=x.id,n=S.steps[k]||0;
    if(a==='learn'||a==='solo')S.mode=a;
    if(a==='choice0'||a==='choice1')S.picks[k]=Number(a.slice(-1));
    if(a==='jump')S.steps[k]=Number(id);
    if(a==='advance')S.steps[k]=Math.min(n+1,x.lesson.steps.length+2);
    if(a==='backstep')S.steps[k]=Math.max(n-1,0);
    if(a==='restart'){S.steps[k]=0;delete S.picks[k];S.mode='learn'}
    save();render(true);
    if(!a.startsWith('choice'))$('.modes')?.scrollIntoView({block:'start'});
    return
 }
 if(a==='section'){document.getElementById(id)?.scrollIntoView();return}
 if(a==='copy'){
   let pre=b.closest('.code').querySelector('pre');
   try{await navigator.clipboard.writeText(pre.textContent);toast('복사했습니다.')}
   catch{let range=document.createRange();range.selectNodeContents(pre);getSelection().removeAllRanges();getSelection().addRange(range);toast('선택한 내용을 ⌘C로 복사하세요.')}return
 }
 if(active()&&Date.now()>=S.test.until){finish();return}
 if(a==='start'){
   if(S.test&&!confirm('새 환경을 준비하셨나요? 이전 점수와 메모는 보존됩니다.'))return;
   delete S.timer;S.test={until:Date.now()+7200000,marks:{},flag:[],i:0};save();go('exam/M01');return
 }
 if(a==='finish'){if(active()&&confirm('제출 후에는 점수를 변경할 수 없습니다. 미채점 문제는 0점입니다. 제출할까요?'))finish();return}
 if(a==='pass'||a==='fail')S.test.marks[id]=a==='pass'?'ok':'bad';
 if(a==='flag'){let f=S.test.flag;S.test.flag=f.includes(id)?f.filter(v=>v!==id):f.concat(id)}
 if(a==='timer'){
   if(S.timer?.until&&S.timer.id!==id&&!confirm('기존 실습 타이머를 종료하고 이 문제를 시작할까요?'))return;
   let t=S.timer?.id===id?S.timer:{id},ms=labs.find(x=>x.id===id).mins*60000;
   if(t.until){t.left=t.until-Date.now();delete t.until}
   else{t.until=Date.now()+(t.left||ms)}
   S.timer=t
 }
 if(a==='reset'&&S.timer?.id===id)delete S.timer;
 if(['ok','bad','clear'].includes(a))record(id,a==='clear'?null:a);
 save();render(true)
});
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){
  e.preventDefault();if(tab!=='docs'){location.hash='docs';setTimeout(()=>$('#query')?.focus(),60)}else $('#query')?.focus()
 }
});
window.addEventListener('hashchange',()=>render());
window.addEventListener('pageshow',()=>clock());
window.addEventListener('storage',e=>{if(e.key===K&&e.newValue){S=JSON.parse(e.newValue);theme();render(true)}});
render();setInterval(clock,1000);

