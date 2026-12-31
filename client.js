window.__ModuleLoader__.load({
  id: 'dsh-agent-orbit',
  factory(require) {
    const React = require('react');
    const { createElement: h, useState, useSyncExternalStore } = React;
    const copy = {
      zh: {
        launch:'打开全屏工作台',close:'关闭',map:'依赖拓扑',list:'任务清单',timeline:'观察时间线',templates:'模板中心',
        zoomIn:'放大',zoomOut:'缩小',home:'复位',hint:'拖动空白处平移 · 选择节点查看上下游 · 箭头指向后续任务',
        parents:'直接前置',children:'直接后续',cycle:'存在循环或未解析的前置任务，请核对清单。',
        scope:'仅记录本次工作台打开后观察到的变化，最多 80 条；时间为本机观察时间，不是任务发生时间。断线或数据异常后重建基线。',
        baseline:'已建立观察基线，尚未发现变化。',added:'首次观察到',changed:'任务变化',gone:'不再出现在投影中',
        inferred:'按已分配任务统计，不代表在线状态',goal:'输入团队目标',preview:'请求预览',
        research:'调研组',ship:'交付组',editor:'编辑部',audit:'质量组',
        researchPlan:'资料员与访谈员分别整理证据，分析员在两者完成后交叉核验，附来源和分歧。',
        shipPlan:'产品定义验收条件，工程师据此实现，测试员验证后由独立审查员复核。',
        editorPlan:'作者起草，事实核查员与文字编辑并行审核，主编汇总并交付修订稿。',
        auditPlan:'测试设计员和风险分析员分别检查边界与影响，复核员汇总疑点和复现路径。',
        title:'智能体协作中心', members:'直属成员', unknown:'未知', noOwner:'未分配', all:'全部任务',
        ready:'可领取', waiting:'待处理', completed:'已完成', in_progress:'进行中', blocked:'等待前置',
        loading:'正在读取会话…', offline:'连接中断，等待 DSH 恢复。', retry:'重新连接 DSH',
        unavailable:'当前会话没有可用的共享任务投影。', missing:'无法读取直属成员目录。',
        failed:'任务记录异常，无法确认进度。请重新打开会话。', empty:'暂无共享任务。',
        disabled:'协作模式已关闭。保留的任务仅供查阅；请在根会话模型菜单开启智能体协作。',
        search:'搜索任务、编号或负责人', none:'没有符合条件的任务。', depends:'前置任务',
        owner:'负责人', mode:'协作方式', count:'任务完成度', open:'规划请求',
        prompt:'请先针对以下目标拟定多智能体协作计划，列出分工、共享任务、依赖和验收条件。等我确认后再启动子代理或执行任务。目标：',
        copy:'复制请求', copied:'已复制，请在对话中确认并自行发送。', manual:'无法复制，请手动选择文本。',
        caution:'只提供文本，不会自动执行或审批。', warning:'写入范围有重叠', reset:'清除筛选',
        continuable:'可继续', external:'外部', 'one-shot':'单次', noMembers:'暂无直属成员'
      },
      en: {
        launch:'Open full workspace',close:'Close',map:'Dependency map',list:'Task list',timeline:'Observation log',templates:'Templates',
        zoomIn:'Zoom in',zoomOut:'Zoom out',home:'Reset view',hint:'Drag the canvas to pan · Select a node for neighbors · Arrows point to dependents',
        parents:'Direct prerequisites',children:'Direct dependents',cycle:'Cycle or unresolved prerequisite detected. Check the list.',
        scope:'Last 80 changes observed while this workspace is open. Local observation times, not event times. Connection gaps and errors reset the baseline.',
        baseline:'Baseline established. No changes observed yet.',added:'First seen',changed:'Task changed',gone:'No longer in projection',
        inferred:'Based on assigned tasks, not online presence',goal:'Enter a team goal',preview:'Request preview',
        research:'Research',ship:'Delivery',editor:'Editorial',audit:'Quality',
        researchPlan:'A researcher and an interviewer gather evidence independently. An analyst then reconciles sources and disagreements.',
        shipPlan:'Product defines acceptance criteria, engineering implements them, QA tests and an independent reviewer checks results.',
        editorPlan:'An author drafts, a fact checker and editor review in parallel, and the lead editor delivers a revision.',
        auditPlan:'A test designer checks boundaries and a risk analyst evaluates impact. A reviewer then compiles findings and reproduction steps.',
        title:'Agent Orbit', members:'Direct members', unknown:'Unknown', noOwner:'Unassigned', all:'All tasks',
        ready:'Ready', waiting:'Pending', completed:'Completed', in_progress:'In progress', blocked:'Waiting on tasks',
        loading:'Reading session…', offline:'Disconnected. Waiting for DSH.', retry:'Reconnect DSH',
        unavailable:'Shared tasks are unavailable in this session.', missing:'Direct member catalog unavailable.',
        failed:'Task records could not be verified. Reopen this session.', empty:'No shared tasks yet.',
        disabled:'Team mode is off. Saved tasks are read-only. Enable agent teamwork in the root model menu.',
        search:'Search task, ID or owner', none:'No matching tasks.', depends:'Prerequisites',
        owner:'Owner', mode:'Mode', count:'Task completion', open:'Planning request',
        prompt:'Propose a multi-agent plan with roles, shared tasks, prerequisites and acceptance criteria. Wait for my confirmation before starting subagents or executing tasks. Goal: ',
        copy:'Copy request', copied:'Copied. Review in chat and send it yourself.', manual:'Copy unavailable. Select the text manually.',
        caution:'Text only. No automatic execution or approval.', warning:'Overlapping write scopes', reset:'Clear filters',
        continuable:'Continuable', external:'External', 'one-shot':'One-shot', noMembers:'No direct members yet'
      }
    };
    const css = `
      .ao-board{font:inherit;font-size:13px;line-height:1.5;color:inherit;overflow-wrap:anywhere;min-width:0;width:100%;--line:color-mix(in srgb,currentColor 16%,transparent);--tint:color-mix(in srgb,Highlight 14%,transparent)}
      .ao-board summary{cursor:pointer;padding:5px 0}.ao-board summary::marker{color:Highlight}
      .ao-board dialog{position:fixed;inset:0;box-sizing:border-box;max-width:none;max-height:none;width:100vw;height:100dvh;background:Canvas;color:CanvasText;margin:0;padding:0;border:0;overflow:auto;overscroll-behavior:contain;--accent:light-dark(#463fc3,#b1afff);--aqua:light-dark(#087872,#6ae8da);background-image:radial-gradient(ellipse at 75% 0%,color-mix(in srgb,var(--aqua) 10%,transparent),transparent 50%)}
      .ao-board dialog .ao-main{margin:auto;padding:clamp(12px,3vw,40px);max-width:1400px}
      .ao-board dialog header{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:16px}
      .ao-board dialog nav{margin:18px 0;display:flex;gap:8px;flex-wrap:wrap}
      .ao-board dialog nav button[aria-pressed=true],.ao-board .ao-pill{background:var(--accent);color:Canvas;border-color:transparent}
      .ao-board .ao-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:10px;margin:12px 0}
      .ao-board dialog .ao-cards button{padding:14px;border-radius:15px;display:grid;gap:6px}
      .ao-board .ao-stage{overflow:auto;height:clamp(220px,45vh,640px);background:radial-gradient(var(--line) 1px,transparent 1px) 0 0 / 18px 18px;border:1px solid var(--line);border-radius:16px;cursor:grab;touch-action:none}
      .ao-board .ao-surface{position:relative;transform-origin:top left}.ao-board .ao-edge{position:absolute;inset:0;pointer-events:none}
      .ao-board dialog .ao-node{position:absolute;width:202px;height:88px;background:Canvas;border:1px solid var(--accent);display:grid;gap:3px;align-content:center;padding:10px;box-sizing:border-box;box-shadow:0 3px 9px var(--line)}
      .ao-board .ao-node>*{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}.ao-board dialog .ao-node[aria-pressed=true]{background:color-mix(in srgb,var(--accent) 15%,Canvas);outline:2px solid var(--accent)}
      .ao-board dialog .ao-node[data-neighbor=true]{border:2px solid var(--aqua)}
      .ao-board textarea{font:inherit;box-sizing:border-box;width:100%;padding:14px;border-radius:12px;background:Canvas;color:CanvasText;border:1px solid var(--line)}
      .ao-board dialog article{padding:14px 0}.ao-board dialog progress{accent-color:var(--aqua)}
      .ao-board :is(input,button,select){background:transparent;color:inherit;border:1px solid var(--line);border-radius:8px;padding:5px 9px;font:inherit;max-width:100%;min-width:0}
      .ao-board button{cursor:pointer;text-align:start}.ao-board button:is(:hover,[aria-pressed=true]){background:var(--tint);border-color:Highlight}
      .ao-board .ao-row{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:6px 0}.ao-board input{flex:1 1 180px}
      .ao-board article{border-top:1px solid var(--line);padding:7px 0}.ao-board progress{flex:1;accent-color:Highlight;min-width:48px;height:9px}
      .ao-board small{font-size:12px;opacity:.83}.ao-board p{margin:6px 0;white-space:pre-wrap;user-select:text}.ao-board strong{font-weight:600}
    `;
    const text = v => typeof v === 'string' && v.length > 0;
    function taskState(task) {
      if (task.status === 'pending') return task.ready ? 'ready' : task.blockedBy.length ? 'blocked' : 'waiting';
      return ['completed','in_progress'].includes(task.status) ? task.status : 'unknown';
    }
    function validTask(task) {
      return text(task?.id) && typeof task.subject === 'string' && Array.isArray(task.blockedBy)
        && task.blockedBy.every(text) && typeof task.ready === 'boolean'
        && [task.ownerName, task.ownerId, task.description].every(v => v === undefined || typeof v === 'string');
    }
    function lifecycle(session,sessionId,online) {
      if (!online) return 'offline';
      if (!session || session.sessionId !== sessionId || session.removed || session.openState === 'error') return 'unavailable';
      return session.openState === 'open' ? null : 'loading';
    }
    function summarize(team,catalog,{query='',filter='all',owner,focus}={}) {
      const members = Array.isArray(catalog) && catalog.every(m => text(m?.id)) ? catalog : null;
      const bad = team?.failure !== undefined || (team && (!Array.isArray(team.tasks) || !team.tasks.every(validTask) || typeof team.enabled !== 'boolean'));
      const tasks = bad || !team ? [] : team.tasks.filter(r => r.status !== 'deleted');
      const index = new Map(tasks.map(r => [r.id,r]));
      const complete = tasks.filter(r => r.status === 'completed').length;
      const term = query.trim().toLowerCase();
      const shown = tasks.filter(r => (!owner || r.ownerId === owner) && (!focus || r.id === focus)
        && (filter === 'all' || filter === taskState(r)) && [r.id,r.subject,r.ownerName,r.ownerId].some(s => s?.toLowerCase().includes(term)));
      return {members,bad,tasks,index,complete,shown};
    }
    function graph(tasks) {
      const nodes = new Map(tasks.map(task=>[task.id,{task,parents:[],children:[],depth:0}]));
      let unresolved = false;
      for(const node of nodes.values()) {
        for(const id of new Set(node.task.blockedBy)) {
          const parent = nodes.get(id);
          if(!parent){unresolved=true;continue;}
          parent.children.push(node.task.id);
          node.parents.push(id);
        }
        node.left=node.parents.length;
      }
      const queue=[...nodes.values()].filter(n=>!n.left);
      for(let i=0;i<queue.length;i++) {
        const node=queue[i];
        for(const id of node.children) {
          const next=nodes.get(id);
          next.depth=Math.max(next.depth,node.depth+1);
          if(--next.left===0)queue.push(next);
        }
      }
      const rows=[];
      let width=260,height=140;
      for(const node of nodes.values()) {
        const col=node.depth;
        node.x=24+col*276;node.y=24+(rows[col]||0)*120;
        rows[col]=(rows[col]||0)+1;
        width=Math.max(width,node.x+226);height=Math.max(height,node.y+112);
      }
      return {nodes,width,height,unresolved:unresolved || queue.length!==nodes.size};
    }
    function observe(previous,tasks,time) {
      const current=new Map(tasks.map(r=>[r.id,{subject:r.subject,state:taskState(r),owner:r.ownerName||r.ownerId,
        signature:JSON.stringify([r.revision,r.subject,r.ownerId,r.ownerName,r.status,r.ready,r.blockedBy])}]));
      const events=[];
      if(previous) {
        for(const [id,value] of current) {
          const old=previous.get(id);
          if(old?.signature!==value.signature)events.push({id,time,kind:old?'changed':'added',old,value});
        }
        for(const [id,old] of previous)if(!current.has(id))events.push({id,time,kind:'gone',old});
      }
      return {current,events};
    }
    function requestText(t,kind,goal) {
      return goal.trim() ? `${t('prompt')}${goal.trim()}\n\n${t(kind)} · ${t(kind+'Plan')}` : '';
    }
    async function copyRequest(value,clipboard) {
      if(!value)return '';
      try {await clipboard.writeText(value);return 'copied';} catch {return 'manual';}
    }
    function memberCounts(tasks) {
      const counts=new Map();
      for(const task of tasks) {
        if(!task.ownerId)continue;
        const stats=counts.get(task.ownerId)||{total:0,active:0,done:0};
        stats.total++;
        if(task.status==='in_progress')stats.active++;
        if(task.status==='completed')stats.done++;
        counts.set(task.ownerId,stats);
      }
      return counts;
    }
    const button = (label,onClick,props) => h('button',{type:'button',onClick,...props},label);
    const row = (...items) => h('div',{className:'ao-row'},...items);
    function Template({t}) {
      const [kind,setKind]=useState('research');
      const [goal,setGoal]=useState('');
      const [result,setResult] = useState('');
      const preview=requestText(t,kind,goal);
      const sequence=React.useRef(0);
      function clear(){sequence.current++;setResult('');}
      return h('section',null,h('div',{className:'ao-cards'},...['research','ship','editor','audit'].map(k=>
        button(h(React.Fragment,null,h('strong',null,t(k)),h('small',null,t(k+'Plan'))),()=>{clear();setKind(k);},{key:k,'aria-pressed':kind===k}))),
        h('textarea',{rows:4,value:goal,maxLength:4000,'aria-label':t('goal'),placeholder:t('goal'),onChange:e=>{clear();setGoal(e.target.value);}}),
        h('h3',null,t('preview')),h('p',null,preview||t('goal')),h('small',null,t('caution')),
        row(button(t('copy'),async()=>{
          clear();const token=sequence.current;
          const status=await copyRequest(preview,navigator.clipboard);
          if(token===sequence.current)setResult(status);
        },{disabled:!preview}),h('span',{role:'status'},result && t(result))));
    }
    function MapView({tasks,t}) {
      const {nodes,width,height,unresolved}=React.useMemo(()=>graph(tasks),[tasks]);
      const [selected,select]=useState(null);
      const [scale,zoom]=useState(1);
      const stage=React.useRef(null),drag=React.useRef(null);
      const active=nodes.get(selected);
      const neighbors=new Set(active ? [...active.parents,...active.children] : []);
      function jump(id) {
        const node=nodes.get(id);select(id);
        const el=stage.current;
        el.scrollTo((node.x+101)*scale-el.clientWidth/2,(node.y+44)*scale-el.clientHeight/2);
      }
      function links(key) {
        return row(h('strong',null,t(key)),...active[key].map(id=>button(id,()=>jump(id),{key:id,title:nodes.get(id).task.subject})),!active[key].length && '—');
      }
      const edges=[];
      for(const a of nodes.values())for(const id of a.children) {
        const b=nodes.get(id),x=a.x+202,y=a.y+44,v=b.y+44;
        const color=selected===a.task.id||selected===id?'var(--aqua)':'var(--accent)';
        edges.push(h('path',{key:JSON.stringify([a.task.id,id]),d:`M${x} ${y} C${x+34} ${y} ${b.x-34} ${v} ${b.x} ${v} m-8 -5 l8 5 -8 5`,fill:'none',stroke:color,strokeWidth:2}));
      }
      return h('section',null,row(button('−',()=>zoom(Math.max(.4,scale-.2)),{'aria-label':t('zoomOut')}),`${Math.round(scale*100)}%`,
        button('+',()=>zoom(Math.min(2,scale+.2)),{'aria-label':t('zoomIn')}),button(t('home'),()=>{zoom(1);select(null);stage.current.scrollTo(0,0);}),h('small',null,t('hint'))),
        unresolved && h('p',{role:'alert'},t('cycle')),
        h('div',{className:'ao-stage',ref:stage,tabIndex:0,'aria-label':t('map'),
          onPointerDown:e=>{if(e.button!==0||e.target.closest('button'))return;const el=e.currentTarget;el.setPointerCapture(e.pointerId);drag.current=[e.pointerId,e.clientX+el.scrollLeft,e.clientY+el.scrollTop];},
          onPointerMove:e=>{const d=drag.current;if(d?.[0]===e.pointerId)e.currentTarget.scrollTo(d[1]-e.clientX,d[2]-e.clientY);},
          onLostPointerCapture:()=>{drag.current=null;}},
          h('div',{style:{width:width*scale,height:height*scale,overflow:'hidden'}},
            h('div',{className:'ao-surface',style:{width,height,transform:`scale(${scale})`}},
              h('svg',{className:'ao-edge',width,height,'aria-hidden':true},...edges),
              ...[...nodes.values()].map(({task:r,x,y})=>button(h(React.Fragment,null,h('small',null,r.id,' · ',t(taskState(r))),h('strong',null,r.subject),h('small',null,r.ownerName||r.ownerId||t('noOwner'))),()=>select(r.id),
                {className:'ao-node',key:r.id,title:r.subject,style:{left:x,top:y},'aria-pressed':selected===r.id,'data-neighbor':neighbors.has(r.id)}))))),
        active && h('article',null,h('strong',null,active.task.subject),links('parents'),links('children'),h('p',null,active.task.description)));
    }
    function Board({team,catalog,t,view}) {
      const [query,search] = useState('');
      const [filter,choose] = useState('all');
      const [owner,assign] = useState(null);
      const [focus,trace] = useState(null);
      const reset = () => {search('');choose('all');assign(null);trace(null);};
      const {members,bad,tasks,index,complete,shown} = summarize(team,catalog,{query,filter,owner,focus});
      const counts=memberCounts(tasks);
      return h(React.Fragment,null,
        !members ? h('p',null,t('missing')) : !members.length ? h('p',null,t('noMembers')) : h(React.Fragment,null,
          row(h('strong',null,t('members'),' · ',members.length),h('small',null,t('inferred'))),
          h('div',{className:'ao-cards'},...members.map(m=>{
            const stats=counts.get(m.id);
            const label=h(React.Fragment,null,h('strong',null,[m.name,m.label,m.id].find(text)),
              h('small',null,t(['continuable','external','one-shot'].includes(m.mode)?m.mode:'unknown')),
              h('span',null,bad||!team?t('unknown'):`${t('in_progress')} ${stats?.active||0} · ${t('completed')} ${stats?.done||0}/${stats?.total||0}`));
            return button(label,()=>{reset();assign(owner===m.id?null:m.id);},{key:m.id,title:m.id,'aria-pressed':owner===m.id});
          }))),
        bad ? h('p',{role:'alert'},t('failed')) : !team ? h('p',null,t('unavailable')) : h(React.Fragment,null,
          !team.enabled && h('p',null,t('disabled')),
          !tasks.length ? h('p',null,t('empty')) : h(React.Fragment,null,
            row(h('strong',null,t('count')),h('progress',{'aria-label':t('count'),max:tasks.length,value:complete}),`${complete} / ${tasks.length}`),
            row(h('input',{type:'search',value:query,placeholder:t('search'),'aria-label':t('search'),onChange:e=>search(e.target.value)}),
              h('select',{'aria-label':t('all'),value:filter,onChange:e=>choose(e.target.value)},
                ...['all','ready','blocked','waiting','in_progress','completed','unknown'].map(k=>h('option',{key:k,value:k},t(k)))),
              button(t('reset'),reset)),
            !shown.length && h('p',null,t('none')),
            view==='map' && shown.length>0 ? h(MapView,{tasks:shown,t}) : shown.map(r => h('article',{key:r.id},
              row(h('small',null,r.id),h('strong',null,r.subject),h('span',null,t(taskState(r)))),
              h('small',null,t('owner'),': ',r.ownerName || r.ownerId || t('noOwner')),
              r.writeScopeWarnings?.length > 0 && h('p',null,'⚠ ',t('warning')),
              r.blockedBy.length > 0 && row(t('depends'),...r.blockedBy.map(id => index.has(id)
                ? button(`${id} · ${index.get(id).subject} → ${r.id}`,()=>{reset();trace(id);},{key:id})
                : h('small',{key:id},id,' · ',t('unknown')))),
              r.description && h('details',null,h('summary',null,r.subject),h('p',null,r.description)))))));
    }
    function Workspace({team,catalog,state,connection,t,generation}) {
      const [view,switchView]=useState('map');
      const [log,update]=useState([]);
      const baseline=React.useRef(null);
      const bad=state || !team || summarize(team,catalog).bad;
      React.useEffect(()=>{
        if(bad){baseline.current=null;update([]);return;}
        const previous=baseline.current?.generation===generation ? baseline.current.current : null;
        const {current,events}=observe(previous,team.tasks.filter(r=>r.status!=='deleted'),Date.now());
        baseline.current={current,generation};
        if(!previous)update([]);
        else if(events.length)update(old=>events.concat(old).slice(0,80));
      },[team,bad,generation]);
      const history=h('section',null,h('small',null,t('scope')),
        bad ? h('p',null,t(team?'failed':'unavailable')) : !log.length ? h('p',null,t('baseline')) : log.map(({id,time,kind,old,value},i)=>
          h('article',{key:i},row(h('time',null,new Date(time).toLocaleTimeString()),h('strong',null,t(kind)),id,(value||old).subject),
            h('small',null,old && `${t(old.state)} · ${old.owner||t('noOwner')}`,old && value && ' → ',value && `${t(value.state)} · ${value.owner||t('noOwner')}`))));
      return h(React.Fragment,null,
        h('nav',null,...['map','list','timeline','templates'].map(k=>button(t(k),()=>switchView(k),{key:k,'aria-pressed':view===k}))),
        state && row(h('span',{role:'status'},t(state)),state==='offline' && button(t('retry'),()=>connection.reconnect())),
        view==='templates'?h(Template,{t}):state?null:view==='timeline'?history:h(Board,{team,catalog,t,view}));
    }
    function Panel({useSession,useProjection,sessionId,connection,t}) {
      const team = useProjection('agentTeam');
      const catalog = useProjection('subagentCatalog');
      const generation = useSyncExternalStore(listener => connection.generation.subscribe(listener), () => connection.generation.getSnapshot());
      const [expanded,toggle] = useState(false);
      const state = useSession(s => lifecycle(s,sessionId,generation));
      const dialog=React.useRef(null);
      const brand='Agent Orbit'+(t('title')==='Agent Orbit'?'':` · ${t('title')}`);
      return h('div',{className:'ao-board'},h('style',null,css),
        button(`◎ ${brand} ↗`,()=>{dialog.current.showModal();toggle(true);},{title:t('launch'),'aria-haspopup':'dialog'}),
        h('dialog',{ref:dialog,'aria-label':brand,onClose:()=>toggle(false),onKeyDown:e=>e.stopPropagation()},
          h('div',{className:'ao-main'},h('header',null,h('strong',null,brand),button(t('close')+' ×',()=>dialog.current.close())),
            expanded && h(Workspace,{team,catalog,state,connection,t,generation}))));
    }
    return {
      inject:['slots','locale','connection'],
      apply(ctx) {
        ctx.locale.register('agentOrbit',copy);
        const t = ctx.locale.bind('agentOrbit');
        const name = 'conversation.composer.dock';
        ctx.slots.inject(name,()=>ctx.slots.register({name,id:'dsh-agent-orbit',order:35},
          props=>h(Panel,{...props,t,connection:ctx.connection,key:props.sessionId})));
      }
    };
  }
});
