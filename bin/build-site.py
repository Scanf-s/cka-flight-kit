#!/usr/bin/env python3
import os, re, json, collections
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[1])
def read(p):
    return Path(p).read_text(encoding="utf-8")
catalog=json.loads(read("sources/catalog.json"))
examples={x["path"].split("/examples/")[-1]:read(x["local"]) for x in catalog if x["group"]=="examples"}
inserted=set()
def shortcode(m):
    s=m[1].strip()
    def attr(k):
        v=re.search(r'\b'+k+r'="([^"]*)"',s)
        return v[1] if v else ''
    t=s.split()[0]
    if t=="code_sample":
        f=attr("file").lstrip("/")
        if f not in examples: print("omitted",f); return "\n> 별도 예제 미수록 · "+f+"\n"
        inserted.add(f)
        return "\n\n`"+f+"`\n\n```"+("yaml" if f.endswith("yaml") else "text")+"\n"+examples[f].rstrip()+"\n```\n\n"
    if t=="glossary_tooltip":return attr("text") or attr("term_id")
    if t=="glossary_definition":return attr("term_id")
    if t=="heading":return s.split('"')[1].replace("whatsnext","What's next").replace("prerequisites","Before you begin")
    if t=="skew":
        d=re.search(r'-\d+',s)
        return '1'+('-' if '"-"' in s else '.')+str(37+(int(d[0]) if d else 0))
    if t=="param":return "v1.37"
    if t in ["note","warning","caution"]:return "**"+t.title()+"**  \n"
    if t in ["details","tab"]:return "\n**"+(attr('title') or attr('name'))+"**\n"
    if t=="feature-state":return "*"+attr("for_k8s_version")+" "+attr("state")+"*"
    if t in ["readfile","include","codenew"]:return "\n\n> 외부 조각 미수록 · `"+(attr("file") or s)+"`\n\n"
    if t=="version-check":return "`kubectl version`"
    return ""
def clean(body):
    body=re.sub('<!--.*?-->','',body,flags=re.S)
    body=re.sub(r'\{\{[<%]\s*(.*?)[>%]\}\}',shortcode,body,flags=re.S)
    return re.sub(r'(?m)^(#{1,6} .+?)\s*\{#[^}]+\}\s*$',r'\1\n',body).strip()
docs=[]
for i,x in enumerate(catalog):
    if x["group"]=="licenses":continue
    path=x["path"]
    raw=read(x["local"])
    title=x["display_title"]
    if x["group"]=="examples":
        body=raw
    else:
        front=re.match(r'^---\n(.*?)\n---\s*\n',raw,re.S)
        h=re.search(r'(?m)^title:\s*(.+)$',front[1]) if front else None
        if h:title=h[1].strip().strip("'\"")
        body=clean(raw[front.end():] if front else raw)
    docs.append(dict(id='d'+str(i),group=x["group"],title=title,path=path,local=x["local"],repo=x["repo"],ref=x.get("ref","snapshot"),text=body))
print(len(docs),"entries,",len(inserted),"different samples embedded")
assert len(docs)==201 and len(examples)==105
for x in sorted(Path('labs').rglob('*')):
    if x.is_file():docs.append(dict(id='kit'+str(len(docs)),group='kit',title=str(x).replace("labs/",""),path=str(x),local=str(x),repo="Flight Kit",ref="실습",text=read(x)))
en_guides=['study/en/README.md','study/en/cheatsheet.md','TUTOR.en.md']
en_guide_titles=['Pre-Flight Guide & 30-Hour Plan','Command Cheatsheet','AI Tutor Usage & Cleanup']
for i,p in enumerate(['study/README.md','study/cheatsheet.md','TUTOR.md']):
    docs.append(dict(
        id='guide'+str(i),group="notes",
        title=["탑승 전 가이드 · 30시간 계획","명령어 치트시트","AI 튜터 사용법과 종료"][i],
        local=p,path=p,repo="Flight Kit",ref="개인 학습용",text=read(p),
        en=dict(title=en_guide_titles[i],local=en_guides[i],path=en_guides[i],ref="Personal Study",text=read(en_guides[i]))
    ))
titles='Namespaces|Control plane|API schema|Deployment|Failed rollout|Job & CronJob|Readiness probe|ConfigMap & Secret|Resource limits|Node selector|Taints & tolerations|ClusterIP|DNS & HTTP|Service selector|Target port|NetworkPolicy|Gateway & HTTPRoute|ReferenceGrant|Persistent volume|Pod replacement|Pending claim|RBAC|Helm rollback|Kustomize|Custom resources|CrashLoopBackOff|Pending Pod|Cordon|CoreDNS|Bootstrap|Upgrade|Static Pod|etcd & certificates'.split('|')
def parse_lessons(path,items):
    chunks=re.split(r'(?m)(?=^L\d\d\|)',read(path).strip())[1:]
    assert len(chunks)==len(items)
    result=[]
    for x,chunk in zip(items,chunks):
        lines=chunk.strip().splitlines()
        i,name,concept=lines[0].split('|')
        assert i==x['id'] and lines[-1].startswith('=')
        ask,yes,no,why=lines[1].split('|')
        commands=re.split(r'; (?=kubectl|helm|cat|sed|sleep)', '; '.join(x['answer'].split('`')[1::2]))
        used=[]
        steps=[]
        for line in lines[2:-1]:
            refs,title,observe=line.split('|')
            if refs.startswith('@'): cmd=refs[1:]
            elif refs=='-':cmd=''
            else:
                nums=list(map(int,refs.split(',')))
                used.extend(nums)
                cmd='\n'.join(commands[n-1] for n in nums)
            steps.append(dict(title=title,cmd=cmd,observe=observe))
        if commands!=['']:assert sorted(used)==list(range(1,len(commands)+1)),i
        correct=int(i[1:])%2 ^ (int(i[1:])//3%2)
        result.append(dict(title=name,concept=concept,ask=ask,choices=[no,yes] if correct else [yes,no],correct=correct,why=why,steps=steps,goal=lines[-1][1:]))
    return result
labs=[]
for line,title in zip(read('study/labs.tsv').splitlines(),titles):
    id,group,mins,q,hint,answer,check,ref=line.split('|')
    doc=next((d for d in docs if ref+'.md' in d['path']),None)
    assert doc,ref
    labs.append(dict(id=id,title=title,group=group,mins=int(mins),q=q,hint=hint,answer=answer,check=check,doc=doc['id']))
for x,lesson in zip(labs,parse_lessons('study/lessons.txt',labs)):
    x['lesson']=lesson
en_labs=[]
for line,base in zip(read('study/en/labs.tsv').splitlines(),labs):
    id,group,mins,q,hint,answer,check,ref=line.split('|')
    assert (id,group,int(mins),q)==(base['id'],base['group'],base['mins'],base['q']),id
    en_labs.append(dict(id=id,hint=hint,answer=answer,check=check))
for base,en_item,lesson in zip(labs,en_labs,parse_lessons('study/en/lessons.txt',en_labs)):
    assert len(lesson['steps'])==len(base['lesson']['steps']),base['id']
    base['en']=dict(hint=en_item['hint'],answer=en_item['answer'],check=en_item['check'],lesson=lesson)
print('Lesson steps:',sum(len(x['lesson']['steps']) for x in labs))
exam=[]
for i,block in enumerate(read('study/mock.txt').strip().split('\n---\n')):
    g,pt,mins,t,q,h,a,c,r=block.split('|',8)
    exam.append(dict(id='M%02d'%(i+1),group=g,pt=int(pt),mins=int(mins),title=t,q=q,hint=h,answer=a,check=c,result=r))
en_blocks=read('study/en/mock.txt').strip().split('\n---\n')
assert len(en_blocks)==len(exam)
for base,block in zip(exam,en_blocks):
    g,pt,mins,t,q,h,a,c,r=block.split('|',8)
    assert (g,int(pt),int(mins),t,q,a,c)==(base['group'],base['pt'],base['mins'],base['title'],base['q'],base['answer'],base['check']),base['id']
    base['en']=dict(hint=h,result=r)
assert len(labs)==33 and len(exam)==16 and sum(e['mins'] for e in exam)==120
points=collections.Counter()
for e in exam:points[e["group"]]+=e["pt"]
assert points==dict(troubleshooting=30,cluster=25,network=20,workloads=15,storage=10)
print(points)
Path('site/data.js').write_text('const KIT='+json.dumps(dict(docs=docs,labs=labs,exam=exam),ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
