const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
let db={},listeners={},nodes={},ctx={assert,console,marked:require(process.cwd()+'/site/marked.js'),matchMedia:()=>({matches:false}),window:{addEventListener(){},scrollTo(){}},setInterval(){},setTimeout(){},clearTimeout(){},location:{hash:''},localStorage:{setItem(k,v){db[k]=v},getItem(k){return db[k]}},document:{addEventListener(k,f){listeners[k]=f},documentElement:{classList:{toggle(){}}},querySelector(s){if(['#timer','#examClock','.rail','.rail .on','.article'].includes(s))return null;return nodes[s]??={}}}};
function load(){vm.createContext(ctx);vm.runInContext(['site/data.js','site/app.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n'),ctx)}
load()
vm.runInContext(`
assert(home().includes("30시간"));assert.equal(labs.length,33);
for(let d of docs){
 let html=markdown(d);
 assert(!/<(img|script|iframe|object|embed)[ >]/i.test(html),d.id);assert(!/href="(https?:|javascript:|data:)/i.test(html),d.id);
 if(d.title.includes('.md')||d.title.length>76)console.log(d.id,d.title.slice(0,80))
}
console.log("rendered",docs.length);
for(let x of labs){part=x.id;assert(practice().includes(esc(x.q)),x.id);assert(lookup[x.doc])}
for(let term0 of ['readinessProbe','kubectl rollout','referencegrant','노드','waitforfirstconsumer','nginx-deployment.yaml','podSelector','etcdutl']){term=term0;console.log(term,hits().length);assert(hits().length>0);assert(browserBody().includes('article'))}
term='';category='examples';assert.equal(hits().length,105);
category='';record('L01','bad');S.notes.L01='<>test';assert(review().includes('&lt;&gt;test'));record('L01','ok');assert.equal(count(labs),1);
S.timer={id:'L02',until:Date.now()-1};clock();assert.equal(S.timer.left,0);
S.test={until:Date.now()+7200000,marks:{},flag:[],i:0};
for(let x of exam){part=x.id;assert(mock().includes(esc(x.q)));assert(!mock().includes('정답 예시'));S.test.marks[x.id]='ok'}
assert.equal(score(),100);
delete S.test.marks.M01;S.test.until=Date.now()-1;clock();assert(!active());assert.equal(S.history[0].score,92);assert.equal(S.results.M01,'bad');assert(mock().includes('정답 예시'));
assert.equal(JSON.parse(localStorage.getItem(K)).history[0].score,92);console.log('PASS')
`,ctx)
vm.runInContext(`
S.mode='learn';let tested=0;
for(let x of labs){
 part=x.id;let l=x.lesson;
 for(let i=0;i<=l.steps.length+2;i++){
  S.steps[x.id]=i;
  if(i===1){
   S.picks[x.id]=1-l.correct;assert(practice().includes('다시 생각해 보세요'));S.picks[x.id]=l.correct;assert(practice().includes('정답입니다'));
  }
  let html=practice();assert(html.includes('단계별 학습'));
  if(i===0)assert(html.includes(esc(l.title)));
  else if(i>1&&i<l.steps.length+2){assert(html.includes(esc(l.steps[i-2].title)));tested++}
  else if(i>1)assert(html.includes(esc(l.goal)));
 }
 S.mode='solo';assert(practice().includes('정답 예시'));S.mode='learn'
}
assert.equal(tested,110);S.steps.L01=3;S.last='L01';S.results.L01=null;save();console.log('all 33 lessons + predictions, 110 steps, solo mode passed')
`,ctx)
ctx.location.hash='#labs/L01';ctx.document.querySelector('.modes').scrollIntoView=()=>{};
ctx=Object.assign({},ctx);load()
assert(nodes['#main'].innerHTML.includes('작업 공간 만들기'));
(async()=>{for(const action of ['advance','solo','learn','restart','advance','choice0']){
await listeners.click({target:{closest:()=>({dataset:{a:action,id:'L01'}})},preventDefault(){}})
}
assert(nodes['#main'].innerHTML.includes('결과를')||nodes['#main'].innerHTML.includes('다시 생각해')||nodes['#main'].innerHTML.includes('정답입니다'))
console.log('reload + learning step clicks OK')
vm.runInContext(`
S.lang='en';applyChrome();
assert(home().includes('30-Hour CKA Study Plan'));
for(const gid of ['guide0','guide1','guide2']){
 const d=lookup[gid];assert(d.en&&d.en.text.length>200,gid);
 assert(markdown(d).length>200,gid);
 assert(docV(d,'title')===d.en.title);
}
S.mode='learn';let enSteps=0;
for(const x of labs){
 part=x.id;const l=labV(x,'lesson');
 assert.equal(l,x.en.lesson);
 for(let i=0;i<=l.steps.length+2;i++){
  S.steps[x.id]=i;
  if(i===1){S.picks[x.id]=1-l.correct;assert(practice().includes('Try again'));S.picks[x.id]=l.correct;assert(practice().includes('Correct'))}
  const html=practice();assert(html.includes('Guided'));
  if(i>1&&i<l.steps.length+2)enSteps++;
 }
 S.mode='solo';assert(practice().includes('Example answer'));S.mode='learn';
}
assert.equal(enSteps,110);
S.test={until:Date.now()+7200000,marks:{},flag:[],i:0};
part='M01';assert(mock().includes('Self-grading check command'));assert(!mock().includes('Example answer'));
S.test.end=Date.now();assert(mock().includes('Example answer'));
S.lang='ko';delete S.test;applyChrome();
console.log('English mode: home, guides, 33 lessons (110 steps), mock exam OK');
`,ctx)})()
