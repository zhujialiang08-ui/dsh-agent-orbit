import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';
const read = name => readFileSync(new URL(name,import.meta.url),'utf8');
const pkg = JSON.parse(read('package.json'));
const team = {enabled:true,tasks:[
  {id:'a',subject:'Prepare lens',status:'completed',ownerId:'s1',blockedBy:[],ready:false},
  {id:'b',subject:'Plan route',status:'in_progress',ownerId:'s2',blockedBy:[],ready:false},
  {id:'c',subject:'Take pictures',status:'pending',blockedBy:['a','b'],ready:false}
]};
const catalog = [{id:'s1',name:'Mira',mode:'continuable'},{id:'s2',name:'Kai',mode:'external'}];
// Expose the actual pure functions in a private VM, without rendering or touching DSH.
let mod,dict,registration;
const source = read('client.js').replace('const button =','inspect({treeGroups,partition,monitorWait,monitorIssues,monitorReport,summarize,lifecycle,taskState,graph,diagnose,observe,requestText,copyRequest,receiptFor,memberCounts,filtersFor,changeLabel,blockers}); const button =');
let api;
runInNewContext(source,{window:{__ModuleLoader__:{load:x=>mod=x}},inspect:x=>api=x});
mod.factory(id=>{assert.equal(id,'react');return {};}).apply({
  locale:{register:(_,d)=>{dict=d;return ()=>{};},bind:()=>k=>dict.en[k]},
  effect:fn=>assert.equal(typeof fn(),'function'),
  slots:{inject:(name,f)=>f(),register:o=>registration=o}
});
const {summarize,lifecycle,taskState}=api;
test('first-seen batch boundaries survive deleted tasks and isolate reports',()=>{
  const order=['a','deleted','b','c','d'];
  const cuts=new Set(['deleted','d']);
  const {ids}=api.partition(order,cuts,'deleted');
  assert.deepEqual([...ids],['deleted','b','c']);
  assert.deepEqual([...api.partition(order,cuts,'a').ids],['a']);
  assert.deepEqual([...api.partition(order,cuts,'').ids],order);
  const scoped=team.tasks.filter(r=>ids.has(r.id));
  const {index}=summarize(team,catalog);
  assert.equal(api.monitorIssues(scoped,index,new Map(),0).length,0);
  const report=api.monitorReport(scoped,index,k=>dict.zh[k],'第二轮',false,[]);
  assert.match(report,/第二轮/);assert.match(report,/0\/2/);assert.match(report,/快照/);
  assert.doesNotMatch(report,/Prepare lens/);assert.match(report,/Plan route/);
});
test('timers reset on disconnect, ignore ready tasks and trigger at ten minutes',()=>{
  const {index,tasks}=summarize(team,catalog);
  const start=api.monitorWait(tasks,null,100,true);
  assert.equal(start.size,1);assert.equal(start.get('c'),100);
  assert.equal(api.monitorIssues(tasks,index,start,600099).length,0);
  assert.equal(api.monitorIssues(tasks,index,start,600100)[0].kind,'long');
  assert.equal(api.monitorWait(tasks,start,600100,false).size,0);
  assert.equal(api.monitorWait([{...tasks[2],ready:true}],start,600100,true).size,0);
});
test('only explicit failure, missing dependencies and cycle impact are reported in scope',()=>{
  const tasks=team.tasks.map((r,i)=>({...r,status:['failed','pending','pending'][i],blockedBy:[['missing'],['c'],['b']][i]}));
  const {index,totals}=summarize({...team,tasks},catalog);
  assert.equal(totals.failureState,1);
  const issues=api.monitorIssues(tasks.slice(0,2),index,new Map(),0);
  assert.equal(api.diagnose([tasks[1]],[tasks[1]],index).cycle,true);
  assert.equal(api.diagnose([tasks[0]],[tasks[0]],index).cycle,false);
  assert.deepEqual(Array.from(issues,i=>i.kind),['failed','missing','cycle']);
  assert.equal(taskState({...tasks[0],status:'unavailable'}),'unknown');
  assert.match(api.monitorReport(tasks,index,k=>dict.en[k],'B',true,issues),/Failed/);
});
test('bundle whitelist, slot, metadata and bilingual dictionary',()=>{
  assert.equal(mod.id,pkg.name);
  assert.equal(registration.name,'conversation.session.header.actions');
  assert.deepEqual(pkg.files.slice().sort(),['LICENSE','README.md','client.js','cordis.patch.yml','icon.svg','index.js','locale/en.json','locale/zh.json']);
  for(const f of pkg.files)assert.ok(read(f));
  assert.deepEqual(Object.keys(dict.en).sort(),Object.keys(dict.zh).sort());
  assert.equal(JSON.parse(read('locale/zh.json')).meta.title,'智能体协作中心');
});
test('member, prerequisite direction, filtering and global progress',()=>{
  const {index,shown,complete,tasks,members}=summarize(team,catalog,{filter:'blocked'});
  assert.equal(members.length,2);assert.equal(tasks.length,3);assert.equal(complete,1);
  assert.equal(shown.length,1);assert.equal(shown[0].id,'c');
  assert.deepEqual(shown[0].blockedBy.map(id=>index.get(id).subject),['Prepare lens','Plan route']);
  for(const condition of [{owner:'s2'},{query:'ROUTE'},{focus:'b'}]){
    const result=summarize(team,catalog,condition);assert.equal(result.complete,1);
    assert.deepEqual(result.shown,[team.tasks[1]]);
  }
});
test('unfinished respects search and owner while totals exclude deleted records',()=>{
  const data={...team,tasks:[...team.tasks,{...team.tasks[1],id:'gone',status:'deleted'}]};
  const result=summarize(data,catalog,{filter:'unfinished',owner:'s2',query:'route'});
  assert.equal(result.totals.unfinished,2);
  assert.deepEqual(result.shown.map(r=>r.id),['b']);
  assert.deepEqual(summarize(data,catalog,{filter:'unfinished'}).shown.map(r=>r.id),['b','c']);
});
test('session switch, removal, disconnect and recovery',()=>{
  const session={sessionId:'r',openState:'open'};
  assert.equal(lifecycle(session,'r',true),null);
  assert.equal(lifecycle(session,'other',true),'unavailable');
  assert.equal(lifecycle({...session,removed:true},'r',true),'unavailable');
  assert.equal(lifecycle(session,'r',undefined),'offline');
  assert.equal(lifecycle({...session,openState:'loading'},'r',true),'loading');
  assert.equal(lifecycle(session,'r',true),null);
});
test('unavailable, malformed, disabled and empty are distinct',()=>{
  assert.equal(summarize(undefined,null).members,null);
  for(const projection of [{...team,failure:'bad'},{...team,tasks:[null]}]){
    const result=summarize(projection,catalog);assert.equal(result.bad,true);assert.equal(result.tasks.length,0);
  }
  assert.equal(summarize({...team,enabled:false},catalog).tasks.length,3);
  assert.equal(summarize({enabled:true,tasks:[]},catalog).tasks.length,0);
});
test('deleted tasks excluded, unknown state not counted as completed',()=>{
  const tasks=team.tasks.map((task,i)=>({...task,status:i===0?'deleted':'unrecognized'}));
  const result=summarize({enabled:true,tasks},catalog);
  assert.equal(result.tasks.length,2);assert.equal(result.complete,0);
  assert.equal(taskState(result.tasks[0]),'unknown');
});
test('layout, upstream/downstream, cycles and missing references',()=>{
  const {nodes,unresolved}=api.graph(team.tasks);
  assert.equal(unresolved,false);
  assert.ok(nodes.get('a').x<nodes.get('c').x);
  assert.notEqual(nodes.get('a').y,nodes.get('b').y);
  assert.deepEqual([...nodes.get('c').parents],['a','b']);
  assert.deepEqual([...nodes.get('a').children],['c']);
  assert.ok(api.graph([{id:'a',blockedBy:['a']}]).unresolved);
  assert.ok(api.graph([{id:'b',blockedBy:['missing']}]).unresolved);
});
test('task counts do not infer member presence',()=>{
  const counts=api.memberCounts(team.tasks);
  assert.equal(counts.get('s1').done,1);assert.equal(counts.get('s2').active,1);
  assert.equal(counts.size,2);
});
test('observations: baseline, duplicate, update, removal, gap and fresh session',()=>{
  const initial=api.observe(null,team.tasks,100);
  assert.equal(initial.events.length,0);
  assert.equal(api.observe(initial.current,team.tasks.map(r=>({...r})),101).events.length,0);
  const next=[team.tasks[0],{...team.tasks[1],status:'completed'},{...team.tasks[2],id:'d'}];
  const records=api.observe(initial.current,next,102).events;
  assert.deepEqual(Array.from(records,r=>r.kind),['changed','added','gone']);
  assert.ok(records.every(r=>r.time===102));
  assert.equal(api.observe(null,next,200).events.length,0);
  assert.equal(api.observe(null,[],300).events.length,0);
});
test('four localized plans, blank goal, successful and denied clipboard',async()=>{
  for(const lang of ['zh','en']){
    const t=k=>dict[lang][k];
    const plans=['research','ship','editor','audit'].map(k=>api.requestText(t,k,' TEST '));
    assert.equal(new Set(plans).size,4);assert.ok(plans.every(p=>p.includes('TEST')&&!p.includes('undefined')));
    assert.equal(api.requestText(t,'ship','  '),'');
    let copied='';
    assert.equal(await api.copyRequest('',{writeText(){throw Error();}}),'');
    assert.equal(await api.copyRequest(plans[0],{writeText:s=>copied=s}),'copied');
    assert.equal(copied,plans[0]);
    assert.equal(await api.copyRequest(plans[1],{writeText:async()=>{throw Error('denied');}}),'manual');
  }
});
test('filtered prerequisites are not missing, genuine cycles and missing IDs can coexist',()=>{
  const shown=team.tasks.slice(-1);
  const filtered=api.diagnose(team.tasks,shown);
  assert.deepEqual([...filtered.hidden],['a','b']);
  assert.equal(filtered.absent.size,0);assert.equal(filtered.cycle,false);
  const mixed=api.diagnose([...team.tasks,{id:'x',blockedBy:['x','lost']}],shown);
  assert.equal(mixed.cycle,true);assert.deepEqual([...mixed.absent],['lost']);
  assert.equal(api.diagnose(team.tasks,team.tasks).hidden.size,0);
  assert.equal(api.diagnose(shown,shown).cycle,false);
});
test('quick filters reset conflicting criteria, counts remain global, ready is not an ownership claim',()=>{
  const projection={...team,tasks:[...team.tasks,{id:'d',subject:'Proof',ownerId:'s1',ready:true,status:'pending',blockedBy:[]}]};
  const initial=summarize(projection,catalog,{owner:'s1',focus:'a',query:'lens'});
  assert.equal(initial.totals.blocked,1);assert.equal(initial.totals.ready,1);assert.equal(initial.totals.in_progress,1);
  for(const key of ['blocked','ready','in_progress']){
    const quick=summarize(projection,catalog,api.filtersFor(key));
    assert.equal(quick.shown.length,1);assert.equal(taskState(quick.shown[0]),key);
    assert.equal(quick.totals.all,4);
  }
  assert.equal(summarize(projection,catalog,api.filtersFor()).shown.length,4);
  assert.equal(dict.zh.ready,'已就绪');
});
test('timeline ignores revision-only and reordered prerequisites, shows precise field changes',()=>{
  const base=team.tasks[2];
  const previous=api.observe(null,[base],100).current;
  const again={...base,revision:9,blockedBy:['b','a']};
  assert.equal(api.observe(previous,[again],200).events.length,0);
  const changed={...again,subject:'New',ready:true,ownerId:'s1',blockedBy:['a']};
  const [event]=api.observe(previous,[changed],300).events;
  assert.deepEqual([...event.fields],['subject','state','owner','dependencies']);
  assert.equal(api.changeLabel(k=>dict.zh[k],'dependencies',event.old.dependencies),'a, b');
  assert.equal(api.changeLabel(k=>dict.zh[k],'state',event.value.state),'已就绪');
  assert.equal(api.changeLabel(k=>dict.en[k],'owner',event.old.owner),'Unassigned');
});
test('stale copy feedback never matches a changed preview or a new request',()=>{
  const receipt={preview:'A',token:4,status:'copied'};
  assert.equal(api.receiptFor(receipt,'A',4),'copied');
  assert.equal(api.receiptFor(receipt,'B',4),'');
  assert.equal(api.receiptFor(receipt,'A',5),'');
  assert.equal(api.receiptFor(null,'A',0),'');
});
const make=(id,blockedBy=[],status='pending')=>({id,subject:`Task ${id}`,blockedBy,ready:!blockedBy.length,status});
test('tree groups by owner identity, not display name; unassigned remains visible',()=>{
  const input=[{...team.tasks[0],ownerName:'Kai'},{...team.tasks[1],ownerName:'Kai'},team.tasks[2],{...make('d'),ownerId:'s1'}];
  const groups=api.treeGroups(input);
  assert.equal(groups.length,3);
  assert.equal(new Set(groups.map(g=>g.key)).size,3);
  const pair=groups.find(g=>g.tasks.length===2);
  assert.deepEqual(Array.from(pair.tasks,r=>r.id).sort(),['a','d']);
  assert.equal(pair.done,1);
  assert.equal(groups.find(g=>!g.name).tasks[0].id,'c');
});
test('tree recomputes after reassignment and honors batch and status filters',()=>{
  const input=team.tasks.map(r=>({...r,ownerId:'s1'}));
  const groups=api.treeGroups(input);
  assert.equal(groups.length,1);assert.equal(groups[0].done,1);
  const ids=api.partition(['a','b','c'],new Set(['b']),'b').ids;
  const {shown}=summarize({...team,tasks:input.filter(r=>ids.has(r.id))},catalog,{filter:'blocked'});
  assert.deepEqual(Array.from(api.treeGroups(shown)[0].tasks,r=>r.id),['c']);
  assert.equal(api.treeGroups([]).length,0);
});
test('filtered diamond keeps both branches and one shared root without changing filters',()=>{
  const tasks=[make('A'),make('B',['A']),make('C',['A']),make('D',[],'completed'),make('E',['B','C','D'])];
  const filters=Object.freeze({...api.filtersFor('blocked'),query:'Task E'});
  const {shown,index}=summarize({enabled:true,tasks},[],filters);
  assert.equal(shown.length,1);
  const trace=api.blockers(index,shown[0].id);
  assert.deepEqual(Array.from(trace.roots,r=>r.id),['A']);
  assert.deepEqual(Array.from(trace.edges,e=>`${e.from}→${e.to}`),['B→E','A→B','C→E','A→C']);
  assert.ok(trace.edges.every(e=>!e.issue));
  assert.equal(filters.query,'Task E');
  index.set('A',make('A',[],'completed'));
  assert.deepEqual(Array.from(api.blockers(index,'E').roots,r=>r.id),['B','C']);
});
test('cycle, missing and deleted branches stop locally, unaffected source retained',()=>{
  const tasks=[make('X',['Y','A','lost','old']),make('Y',['X']),make('A',[],'in_progress'),make('old',[],'deleted')];
  const trace=api.blockers(new Map(tasks.map(r=>[r.id,r])),'X');
  assert.deepEqual(Array.from(trace.roots,r=>r.id),['A']);
  assert.deepEqual(Array.from(trace.edges.filter(e=>e.issue),e=>`${e.issue}:${e.from}`),['loop:X','lost:lost','lost:old']);
});
test('a deep chain uses no recursive call stack',()=>{
  const index=new Map();
  for(let i=0;i<20000;i++)index.set(String(i),make(String(i),i?[String(i-1)]:[]));
  const result=api.blockers(index,'19999');
  assert.equal(result.edges.length,19999);assert.equal(result.roots[0].id,'0');
});
