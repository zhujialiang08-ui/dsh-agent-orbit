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
const source = read('client.js').replace('const button =','inspect({summarize,lifecycle,taskState,graph,observe,requestText,copyRequest,memberCounts}); const button =');
let api;
runInNewContext(source,{window:{__ModuleLoader__:{load:x=>mod=x}},inspect:x=>api=x});
mod.factory(id=>{assert.equal(id,'react');return {};}).apply({
  locale:{register:(_,d)=>dict=d,bind:()=>k=>dict.en[k]},
  slots:{inject:(name,f)=>f(),register:o=>registration=o}
});
const {summarize,lifecycle,taskState}=api;
test('bundle whitelist, slot, metadata and bilingual dictionary',()=>{
  assert.equal(mod.id,pkg.name);
  assert.equal(registration.name,'conversation.composer.dock');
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
