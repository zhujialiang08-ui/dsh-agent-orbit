import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';

// Test the shipped factory's data path, not a reimplementation of the UI.
// Navigation wiring is checked separately; no browser or live session is used.
const source = readFileSync(new URL('./client.js', import.meta.url), 'utf8');
function studio(lang = 'zh') {
  let plugin, api, dictionary, registration;
  const calls = [];
  function forbidden(name) {
    return function () { calls.push(name); throw Error(`Unexpected external call: ${name}`); };
  }
  const browser = {
    fetch: forbidden('fetch'), WebSocket: forbidden('WebSocket'),
    XMLHttpRequest: forbidden('XMLHttpRequest'), open: forbidden('open'),
    navigator: {sendBeacon: forbidden('sendBeacon'), clipboard: {writeText: forbidden('clipboard')}}
  };
  const code = source.replace(/return\s*\{\s*inject:/, `inspect({
    summarize, treeGroups, blockers, filtersFor, partition, navGroups,
    defaultDraft, studioText, copyRequest, receiptFor, simulateDraft, inspectDraft,
    Workspace, Simulation, studioViews, simLabels, Panel
  }); $&`);
  runInNewContext(code, {
    ...browser, window: {...browser, __ModuleLoader__: {load: value => plugin = value}},
    inspect: value => api = value
  });
  plugin.factory(id => { assert.equal(id, 'react'); return {}; }).apply({
    locale: {register: (_, copy) => { dictionary = copy; return () => {}; }, bind: () => t},
    effect: fn => fn(), get: forbidden('service'),
    slots: {inject: (_, fn) => fn(), register: entry => registration = entry}
  });
  function t(key) {
    const label = dictionary[lang][key];
    assert.ok(label, `Missing ${lang} translation: ${key}`);
    return label;
  }
  assert.equal(registration.name, 'conversation.session.header.actions');
  return {api, t, calls};
}

const ids = members => Array.from(members, m => m.id);

test('navigation contains the original tools plus the three studio views exactly once', () => {
  for (const lang of ['zh', 'en']) {
    const {api, t} = studio(lang);
    const views = [];
    for (const [heading, keys] of api.navGroups) {
      t(heading);
      for (const key of keys) { t(key); views.push(key); }
    }
    assert.deepEqual(views.sort(), ['health','list','map','monitor','report','simulate','templates','timeline','tree']);
    const workspace = api.Workspace.toString();
    assert.match(workspace, /\[view,\s*switchView\]\s*=\s*useState\('tree'\)/);
    assert.match(workspace, /navGroups\.map[\s\S]*?\(\)=>go\(k\)[\s\S]*?'aria-pressed':view===k/);
    assert.match(workspace, /className:'ao-layout'\},navigation,h\('section'/);
    assert.match(source, /\.ao-layout\{[^}]*grid-template-columns:[^;]+ minmax\(0,1fr\)/);
  }
});

test('view switch preserves the workspace goal, template-specific drafts and tree filters', () => {
  const {api} = studio();
  const workspace = api.Workspace.toString();
  assert.deepEqual(Object.values(api.studioViews).map(fn => fn.name), ['Template','Simulation','Health']);
  assert.match(workspace, /const StudioView=studioViews\[view\]/);
  assert.match(workspace, /drafts\[kind\]\?\?defaultDraft\(t,kind\)/);
  assert.match(workspace, /setDrafts\(prev=>\(\{\.\.\.prev,\[kind\]:value\}\)\)/);
  assert.match(workspace, /h\(StudioView,\{t,kind,setKind,goal,setGoal,draft,setDraft,go,drafts\}\)/);
  const handler = workspace.match(/function go\(next\)\{[\s\S]*?\n\s*\}/)[0];
  const visited = [];
  const go = runInNewContext(`(${handler})`, {heading:{current:null}, switchView: key => visited.push(key)});
  const path = ['templates','simulate','health','templates','tree'];
  for (const view of path) go(view);
  assert.deepEqual(visited, path);
});

// Exercise the real editor closures independently of React and DOM rendering.
function actions(api, draft) {
  const body = api.studioViews.templates.toString();
  const handlers = body.slice(body.indexOf('const {members}=draft;'), body.indexOf("return h('section'"));
  let next;
  const ops = runInNewContext(`${handlers}\n({add, edit, remove})`, {
    draft, clear() {}, setDraft: value => next = value
  });
  return (name, ...args) => { ops[name](...args); return next; };
}

test('close, Escape and reset guard drafts; duplicate and empty names keep editor numbering', () => {
  const {api,t} = studio();
  const panel = api.Panel.toString();
  assert.match(panel, /onCancel:e=>\{if\(!canClose\(\)\)e.preventDefault\(\)/);
  assert.match(panel, /if\(canClose\(\)\)dialog.current.close\(\)/);
  assert.match(api.studioViews.templates.toString(), /window.confirm\(t\('discardTeam'\)\)/);
  const labels=api.simLabels(t,[{id:'m2',name:'A'},{id:'m5',name:'A'},{id:'m6',name:''}]);
  assert.equal(labels(['m2','m5','m6']), '1. A · 2. A · 3. '+t('roleUnknown'));
});

test('member removal cleans dependent references; adding a replacement keeps IDs unique', () => {
  const {api, t} = studio();
  const initial = api.defaultDraft(t, 'research');
  const reduced = actions(api, initial)('remove', 'm2');
  assert.deepEqual(ids(reduced.members), ['m1','m3']);
  assert.deepEqual([...reduced.members[1].dependsOn], ['m1']);
  const expanded = actions(api, reduced)('add');
  assert.deepEqual(ids(expanded.members), ['m1','m3','m4']);
  const edited = actions(api, expanded)('edit', 'm4', {name:'Pilot',role:'Review',dependsOn:['m3']});
  assert.deepEqual(Array.from(api.simulateDraft(edited).waves, ids), [['m1'],['m3'],['m4']]);
  assert.match(api.studioText(t, edited, 'Launch'), /Pilot/);
  assert.deepEqual(ids(initial.members), ['m1','m2','m3']);
});

test('tree filter keeps the full prerequisite chain across a batch boundary', () => {
  const {api} = studio();
  const order = ['a','b','c'];
  const tasks = order.map((id, i) => ({
    id, subject: `task ${id}`, ownerId: `agent-${id}`, ready: false,
    status: i ? 'pending' : 'in_progress', blockedBy: i ? [order[i - 1]] : []
  }));
  const {index} = api.summarize({enabled:true, tasks}, []);
  const batch = api.partition(ids(tasks), new Set(['b']), 'b');
  const scoped = tasks.filter(task => batch.ids.has(task.id));
  const filters = Object.freeze({...api.filtersFor('blocked'), query: 'task c'});
  const {shown} = api.summarize({enabled:true, tasks:scoped}, [], filters);
  const [group] = api.treeGroups(shown);
  assert.deepEqual(ids(group.tasks), ['c']);
  assert.deepEqual(ids(api.blockers(index, group.tasks[0].id).roots), ['a']);
});

for (const lang of ['zh','en']) {
  test(`${lang}: edit team, members and goal, copy only current preview`, async () => {
    const {api, t, calls} = studio(lang);
    const draft = api.defaultDraft(t, 'research');
    const original = structuredClone(draft);
    const goal = 'Check release 37';
    draft.name = 'Team Nova';
    draft.members[0].name = 'Lumen';
    draft.members[0].role = 'Check telemetry';
    draft.members.push({id:'m4', name:'Orion', role:'Sign off', dependsOn:['m3']});
    const preview = api.studioText(t, draft, goal);
    for (const token of [draft.name,'Lumen','Check telemetry','Orion','Sign off',goal]) {
      assert.ok(preview.includes(token), `Missing ${token}`);
    }
    assert.doesNotMatch(preview, /undefined|\[object Object\]/);
    assert.deepEqual(structuredClone(api.defaultDraft(t, 'research')), original);
    const writes = [];
    const clipboard = {writeText: text => writes.push(text)};
    const empty = api.studioText(t, draft, '  ');
    assert.equal(empty, '');
    assert.equal(await api.copyRequest(empty, clipboard), '');
    assert.equal(await api.copyRequest(preview, clipboard), 'copied');
    assert.deepEqual(writes, [preview]);
    draft.members.pop();
    const edited = api.studioText(t, draft, 'New goal');
    assert.doesNotMatch(edited, /Orion|Check release 37/);
    assert.equal(api.receiptFor({preview, token:1, status:'copied'}, edited, 1), '');
    assert.deepEqual(calls, []);
  });
}

test('simulation and health share an unchanged draft and never call external APIs', () => {
  const {api, t, calls} = studio();
  const draft = api.defaultDraft(t, 'research');
  const before = structuredClone(draft);
  const goal = 'Verify the landing sequence';
  const preview = api.studioText(t, draft, goal);
  const result = api.simulateDraft(draft);
  assert.deepEqual(Array.from(result.waves, ids), [['m1','m2'],['m3']]);
  assert.equal(result.blocked.length, 0);
  assert.equal(api.inspectDraft(draft, goal).issues.length, 0);
  assert.deepEqual(Array.from(api.inspectDraft(draft, '  ').issues, i => i.reason), ['simGoal']);
  assert.deepEqual(structuredClone(draft), before);
  assert.equal(api.studioText(t, draft, goal), preview);
  assert.deepEqual(calls, []);
});

test('a cycle blocks the affected branch only; repairing it clears the health warning', () => {
  const {api, t, calls} = studio();
  const draft = api.defaultDraft(t, 'research');
  draft.members[0].dependsOn = ['m3'];
  const goal = 'Review release';
  const result = api.simulateDraft(draft);
  assert.deepEqual(Array.from(result.waves, ids), [['m2']]);
  assert.deepEqual(Array.from(result.blocked, row => row.member.id).sort(), ['m1','m3']);
  assert.deepEqual(Array.from(api.inspectDraft(draft, goal).issues, i => i.reason), ['simCycle','simCycle']);
  draft.members[0].dependsOn = [];
  assert.equal(api.inspectDraft(draft, goal).issues.length, 0);
  assert.equal(api.simulateDraft(draft).blocked.length, 0);
  assert.deepEqual(calls, []);
});

test('health distinguishes bad member fields, absent dependencies and downstream waits', () => {
  const {api, t, calls} = studio('en');
  const draft = api.defaultDraft(t, 'research');
  const [first, second] = draft.members;
  first.dependsOn = ['deleted'];
  second.name = ` ${first.name.toUpperCase()} `;
  second.role = '  ';
  const {issues} = api.inspectDraft(draft, 'Check handoffs');
  const reasons = Array.from(issues, issue => issue.reason).sort();
  assert.deepEqual(reasons, ['simDuplicate','simMissing','simRole','simUpstream']);
  for (const reason of reasons) t(reason);
  assert.deepEqual(calls, []);
});

test('simulation starts only in the run handler and labels the local-only boundary', () => {
  for (const lang of ['en','zh']) {
    const {api, t} = studio(lang);
    const body = api.Simulation.toString();
    assert.match(body, /useState\(null\)/);
    assert.match(body, /'simRun'\),\s*\(\)\s*=>\s*setRun\(\{key,\s*plan:\s*simulateDraft\(draft\)/);
    assert.equal(body.match(/simulateDraft\(/g)?.length, 1);
    assert.match(body, /t\('simLocal'\)/);
    assert.match(t('simLocal'), /0\s*tokens?/i);
    assert.match(body, /go\('templates'\)/);
  }
});
