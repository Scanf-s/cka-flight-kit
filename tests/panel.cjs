const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
class El {
 constructor(id){this.id=id;this.children=[];this.dataset={};this.value='';this.classList={toggle(){}}}
 setAttribute(k,v){this[k]=v} append(e){this.children.push(e)}
 focus(){doc.activeElement=this}
 contains(e){return this===e||this.children.includes(e)}
 add(e){this.append(e)}
 replaceChildren(){this.children=[]}
 remove(){}
}
const elements={};
for(const [,id] of fs.readFileSync('index.html','utf8').matchAll(/id="([^"]+)"/g))elements[id]=new El(id);
elements.coach.hidden=true;
for(const mode of ['hint','explain','debug']){const el=new El('');el.dataset.mode=mode;elements.aiModes.append(el)}
const doc={getElementById:id=>elements[id],createElement:name=>new El(name),body:new El('body'),head:{append:el=>{context.window.ckaSession={port:50000,key:'x'.repeat(43)};el.onload()}}}
const handlers={},requests=[];
let locked=false,released=false;
const context=vm.createContext({window:{addEventListener(k,l){handlers[k]=l}},document:doc,Option:El,console,setInterval(){},AbortController,setTimeout,clearTimeout,confirm:()=>true,S:{last:'L07',mode:'learn',steps:{L07:3}},part:'L07',tab:'labs',active:()=>locked,code:s=>s,navigator:{sendBeacon:()=>released=true},fetch:async (url,opt)=>{
 const body=JSON.parse(opt.body);requests.push({url,body});return {ok:true,json:async()=>url.endsWith('/check')?{online:true}:{reply:'응답',ref:{check:'k',title:'doc',quote:'quote'}}}
}});
vm.runInContext(fs.readFileSync('site/data.js','utf8')+'\nconst labs=KIT.labs;\n'+fs.readFileSync('site/chat.js','utf8'),context);
const e=elements;
async function ask(q){
 e.aiInput.value=q;e.aiInput.oninput();assert(!e.aiSend.disabled);await e.aiSend.onclick()
}
(async()=>{
 e.coachButton.onclick();await new Promise(r=>setImmediate(r));assert.equal(e.aiState.dataset.ready,'yes');
 assert.equal(e.aiLab.value,'L07');await ask('why readiness?');await ask('what about 500?');
 assert.equal(requests.at(-1).body.step,3);assert.equal(requests.at(-1).body.history.length,1)
 context.part='L09';context.window.syncCoach();await ask('cpu?');assert.equal(requests.at(-1).body.history.length,0)
 context.part='L07';context.window.syncCoach();assert.equal(e.aiLog.children.length,4);
 e.aiClear.onclick();await ask('new question');assert.equal(requests.at(-1).body.history.length,0);
 locked=true;context.window.syncCoach();assert(e.coach.hidden&&e.coachButton.disabled&&released);
 locked=false;context.window.syncCoach();e.coachButton.onclick();await e.aiPower.onclick();
 assert(requests.at(-1).url.endsWith('/shutdown'));assert(e.aiSend.disabled)
 console.log('Chat panel: connection, follow-up history, current step, room isolation, clearing, exam lock, unload, shutdown OK')
})().catch(e=>{console.error(e);process.exitCode=1})
