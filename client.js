window.__ModuleLoader__.load({
  id: 'dsh-agent-orbit',
  factory(require) {
    const React = require('react');
    const { createElement: h, useState, useSyncExternalStore } = React;
    const editorZh = {
      teamName:'团队名称',roleName:'角色名称',roleDuty:'职责',addRole:'添加角色',removeRole:'删除角色',restoreTemplate:'恢复默认',
      roleList:'团队分工',roleNone:'无前置',roleWait:'等待以下角色完成',roleUnknown:'未命名角色',dutyUnknown:'待补充职责',teamUnknown:'未命名团队',
      editHint:'四套模板共用目标，分工分别编辑。选择需要等待的角色，不选即可直接开始。',
      editedTeam:'已修改',discardTeam:'恢复当前团队的默认名称和分工？目标会保留。',discardAll:'关闭会清除所有团队草稿和目标。确定关闭？',
      researcherName:'资料员',researcherDuty:'收集资料，标注来源和日期。',interviewerName:'访谈员',interviewerDuty:'独立整理访谈证据，标明待确认的问题。',
      analystName:'分析员',analystDuty:'交叉核验两组证据，汇总结论、来源和分歧。',
      productName:'产品负责人',productDuty:'明确需求范围，列出可验证的验收条件。',engineerName:'工程师',engineerDuty:'按验收条件实现功能，说明变更范围。',
      testerName:'测试员',testerDuty:'逐项验证验收条件，记录失败案例。',reviewerName:'独立审查员',reviewerDuty:'独立复核实现和测试证据，列出遗留风险。',
      writerName:'作者',writerDuty:'根据目标撰写初稿并标明引用。',checkerName:'事实核查员',checkerDuty:'核对事实和引文，列出需修正之处。',
      stylistName:'文字编辑',stylistDuty:'审核结构、语言和风格，提出修改建议。',chiefName:'主编',chiefDuty:'汇总核查结果和编辑意见，交付修订稿。',
      designerName:'测试设计员',designerDuty:'检查输入边界和异常路径，设计复现步骤。',riskName:'风险分析员',riskDuty:'独立评估影响范围和严重程度。',
      auditorName:'复核员',auditorDuty:'汇总疑点、影响和复现路径，按优先级排序。'
    };
    const editorEn = {
      teamName:'Team name',roleName:'Role name',roleDuty:'Responsibilities',addRole:'Add role',removeRole:'Remove role',restoreTemplate:'Restore defaults',
      roleList:'Team roles',roleNone:'No prerequisites',roleWait:'Wait for',roleUnknown:'Unnamed role',dutyUnknown:'Responsibilities to define',teamUnknown:'Unnamed team',
      editHint:'Templates share one goal but have separate roles. Select the roles that must finish first, or leave all unselected to start immediately.',
      editedTeam:'Edited',discardTeam:'Restore this team’s default name and roles? The goal will be kept.',discardAll:'Closing clears all team drafts and the goal. Close anyway?',
      researcherName:'Researcher',researcherDuty:'Gather evidence and record sources and dates.',interviewerName:'Interviewer',interviewerDuty:'Independently compile interview evidence and flag open questions.',
      analystName:'Analyst',analystDuty:'Cross-check both sets of evidence and report conclusions, sources and disagreements.',
      productName:'Product owner',productDuty:'Define scope and measurable acceptance criteria.',engineerName:'Engineer',engineerDuty:'Implement the requirements and document the changes.',
      testerName:'QA tester',testerDuty:'Verify each acceptance criterion and record failures.',reviewerName:'Independent reviewer',reviewerDuty:'Independently check the implementation and test evidence for residual risks.',
      writerName:'Author',writerDuty:'Draft the piece and cite sources.',checkerName:'Fact checker',checkerDuty:'Check facts and citations and list corrections.',
      stylistName:'Copy editor',stylistDuty:'Review structure, language and style and suggest changes.',chiefName:'Lead editor',chiefDuty:'Combine both reviews and deliver a revision.',
      designerName:'Test designer',designerDuty:'Check boundary cases and failure paths and write reproduction steps.',riskName:'Risk analyst',riskDuty:'Independently assess impact and severity.',
      auditorName:'Reviewer',auditorDuty:'Prioritize findings and document their impact and reproduction steps.'
    };
    const simZh = {
      simRun:'开始模拟',simAgain:'重新模拟',simEdit:'返回编辑',simWave:'波次',simBlocked:'依赖阻塞',
      simLocal:'仅在本地推演依赖顺序，消耗 0 Token。不会创建任务、启动智能体或发送目标。',
      simRule:'同一波次可并行。假设前置成员均按计划完成，再安排下一波。',
      simCount:'可安排成员',simPeak:'最大并行人数',simStart:'无需前置',simAfter:'等待',simNoRole:'未填写职责',
      simClean:'未发现配置问题',simFindings:'待检查项',simHealthHint:'仅检查当前草稿的字段和依赖关系，不评估实际执行效果。',
      simGoal:'补充团队目标，说明要交付什么、如何验收。',simTeam:'填写团队名称，方便识别方案。',simEmpty:'请先在编辑器中添加成员。',
      simName:'为成员填写名称。',simRole:'填写成员职责，注明要交给下游的成果。',simDuplicate:'成员重名，请用不同名称区分。',
      simOverlap:'职责相同，请确认各自的交付范围。',simId:'成员编号为空或重复，请重新添加该成员。',
      simMissing:'缺少前置成员，请移除无效依赖或重新选择。',simCycle:'循环依赖，请解除环中的一条依赖。',
      simSelf:'成员依赖自身，请移除自依赖。',simUpstream:'上游尚未就绪，请先排除前置成员的阻塞。',
      simSerial:'全部串行。若有可独立完成的工作，可移除不必要的依赖。'
    };
    const simEn = {
      simRun:'Run simulation',simAgain:'Run again',simEdit:'Back to editor',simWave:'Wave',simBlocked:'Blocked',
      simLocal:'Local simulation · 0 tokens. No tasks are created, no agents are started and no goal is sent.',
      simRule:'Members in a wave can work in parallel. Each wave assumes its prerequisites succeeded.',
      simCount:'Schedulable members',simPeak:'Peak parallel members',simStart:'No prerequisites',simAfter:'Wait for',simNoRole:'No responsibilities specified',
      simClean:'No configuration issues found',simFindings:'Items to review',simHealthHint:'Checks draft fields and dependencies only, not actual performance.',
      simGoal:'Add a goal with a deliverable and acceptance criteria.',simTeam:'Name the team to identify this plan.',simEmpty:'Add members in the editor first.',
      simName:'Name this member.',simRole:'Describe the responsibilities and expected handoff.',simDuplicate:'Use distinct member names.',
      simOverlap:'Identical responsibilities. Check who owns each deliverable.',simId:'Missing or duplicate member ID. Add this member again.',
      simMissing:'Missing prerequisite. Remove or replace the invalid dependency.',simCycle:'Circular dependency. Remove one edge in the cycle.',
      simSelf:'Remove the dependency on this member itself.',simUpstream:'Resolve the blocked prerequisites first.',
      simSerial:'All work is sequential. Remove unnecessary dependencies if some work can run independently.'
    };

    const copy = {
      zh: {
        ...editorZh,...simZh,
        sessionViews:'会话任务',insights:'观察与复盘',studio:'团队工作室',simulate:'模拟运行',health:'团队体检',
        localOnly:'本地草稿 · 关闭或切换会话后清除 · 0 Token · 不启动智能体',navLabel:'工作台导航',
        tree:'协作树',assignedTo:'当前负责人',treeHint:'按任务归属分组，不代表智能体调用关系。',
        batch:'批次',split:'从此任务开始新批次',merge:'移除此分界',allRuns:'全部批次',temporary:'按任务顺序分批，关闭工作台后清除分界',monitor:'异常监控',report:'执行报告',failureState:'执行失败',outside:'其他批次',
        unfinished:'未完成',source:'当前会话 · 共享任务',seen:'最近读取',snapshot:'连接状态未知 · 仅显示会话快照',matches:'当前显示',live:'已连接',
        trace:'追踪阻塞',roots:'阻塞源头',branches:'未完成的前置 → 后续任务',loop:'循环',lost:'缺失或已删除',
        back:'返回原任务',noRoots:'没有可确认的阻塞源头。',more:'显示更多',
        launch:'打开全屏工作台',close:'关闭',map:'依赖拓扑',list:'任务清单',timeline:'观察时间线',templates:'模板中心',
        zoomIn:'放大',zoomOut:'缩小',home:'复位',hint:'拖动空白处平移 · 选择节点查看上下游 · 箭头指向后续任务',
        parents:'直接前置',children:'直接后续',cycle:'完整任务图存在循环依赖。',
        absent:'完整任务图缺少前置任务',hidden:'以下前置任务被筛选隐藏',overview:'全局任务概览',
        subject:'标题',state:'状态',dependencies:'依赖',
        scope:'仅记录本次工作台打开后观察到的变化，最多 80 条；时间为本机观察时间，不是任务发生时间。断线或数据异常后重建基线。',
        baseline:'已建立观察基线，尚未发现变化。',added:'首次观察到',changed:'任务变化',gone:'不再出现在投影中',
        inferred:'按已分配任务统计，不代表在线状态',goal:'输入团队目标',preview:'请求预览',
        research:'调研组',ship:'交付组',editor:'编辑部',audit:'质量组',
        researchPlan:'资料员与访谈员分别整理证据，分析员在两者完成后交叉核验，附来源和分歧。',
        shipPlan:'产品定义验收条件，工程师据此实现，测试员验证后由独立审查员复核。',
        editorPlan:'作者起草，事实核查员与文字编辑并行审核，主编汇总并交付修订稿。',
        auditPlan:'测试设计员和风险分析员分别检查边界与影响，复核员汇总疑点和复现路径。',
        title:'智能体协作中心', members:'直属成员', unknown:'未知', noOwner:'未分配', all:'全部任务',
        ready:'已就绪', waiting:'待处理', completed:'已完成', in_progress:'进行中', blocked:'等待前置',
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
        ...editorEn,...simEn,
        sessionViews:'Session tasks',insights:'Insights',studio:'Team studio',simulate:'Simulation',health:'Team check',
        localOnly:'Local draft · Cleared on close or session switch · 0 tokens · No agents started',navLabel:'Workspace navigation',
        tree:'Team tree',assignedTo:'Filtered owner',treeHint:'Grouped by task owner, not by agent invocation.',
        batch:'Batch',split:'Start batch at task',merge:'Remove boundary',allRuns:'All batches',temporary:'Boundaries follow task order and clear on close',monitor:'Alerts',report:'Report',failureState:'Failed',outside:'Other batch',
        unfinished:'Unfinished',source:'This session · Shared tasks',seen:'Last read',snapshot:'Connection unknown · Session snapshot only',matches:'Showing',live:'Connected',
        trace:'Trace blockers',roots:'Root blockers',branches:'Incomplete prerequisite → dependent',loop:'Cycle',lost:'Missing or deleted',
        back:'Back to original task',noRoots:'No confirmed root blockers.',more:'Show more',
        launch:'Open full workspace',close:'Close',map:'Dependency map',list:'Task list',timeline:'Observation log',templates:'Templates',
        zoomIn:'Zoom in',zoomOut:'Zoom out',home:'Reset view',hint:'Drag the canvas to pan · Select a node for neighbors · Arrows point to dependents',
        parents:'Direct prerequisites',children:'Direct dependents',cycle:'The full task graph contains a dependency cycle.',
        absent:'Prerequisites missing from the full graph',hidden:'Prerequisites hidden by filters',overview:'All task counts',
        subject:'Title',state:'Status',dependencies:'Dependencies',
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
      .ao-board{font:inherit;font-size:13px;line-height:1.5;color:inherit;overflow-wrap:anywhere;min-width:0;width:100%;--line:color-mix(in srgb,currentColor 16%,transparent);--tint:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent)}
      .ao-board summary{cursor:pointer;padding:5px 0}.ao-board summary::marker{color:var(--dsw-alias-brand-primary)}
      .ao-board dialog{position:fixed;inset:0;box-sizing:border-box;max-width:none;max-height:none;width:100vw;height:100dvh;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);margin:0;padding:0;border:0;overflow:auto;overscroll-behavior:contain;--accent:var(--dsw-alias-brand-primary);--aqua:var(--dsw-alias-state-success-primary);background-image:radial-gradient(ellipse at 75% 0%,color-mix(in srgb,var(--aqua) 10%,transparent),transparent 50%)}
      .ao-board dialog .ao-main{margin:auto;padding:clamp(12px,3vw,40px);max-width:1400px}
      .ao-board dialog header{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:16px}
      .ao-board .ao-layout{display:grid;grid-template-columns:clamp(160px,17vw,220px) minmax(0,1fr);align-items:start;gap:clamp(16px,3vw,40px);margin-top:16px;border-top:1px solid var(--line)}
      .ao-board .ao-content{min-width:0;padding-top:16px}
      .ao-board .ao-content>h2{margin:0;font-size:19px}
      .ao-board dialog nav{position:sticky;top:0;max-height:100dvh;overflow:auto;padding:0 14px 20px 0;box-sizing:border-box;border-right:1px solid var(--line)}
      .ao-board dialog nav div{display:grid;gap:4px;margin-top:18px}
      .ao-board dialog nav small{font-weight:600;margin:0 10px 4px}
      .ao-board dialog nav button{padding:8px 10px;border-color:transparent}
      .ao-board dialog button:disabled{opacity:.55;cursor:not-allowed}
      .ao-board dialog :is(button,input,select,textarea):focus-visible{outline:2px solid var(--accent);outline-offset:1px}
      @media(max-width:720px){
        .ao-board .ao-layout{display:block}
        .ao-board dialog nav{position:static;border:0;border-bottom:1px solid var(--line);padding:6px 0 10px;max-height:none}
        .ao-board dialog nav div{display:flex;flex-wrap:wrap;align-items:center;margin-top:4px}
        .ao-board dialog nav small{margin:0;width:7em}
        .ao-board dialog nav button{padding:5px}
      }
      .ao-board dialog nav button[aria-pressed=true],.ao-board .ao-pill{background:var(--accent);color:var(--dsw-alias-bg-base);border-color:transparent}
      .ao-board .ao-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:10px;margin:12px 0}
      .ao-board dialog .ao-cards button{padding:14px;border-radius:15px;display:grid;gap:6px}
      .ao-board .ao-stage{overflow:auto;height:clamp(220px,45vh,640px);background:radial-gradient(var(--line) 1px,transparent 1px) 0 0 / 18px 18px;border:1px solid var(--line);border-radius:16px;cursor:grab;touch-action:none}
      .ao-board .ao-surface{position:relative;transform-origin:top left}.ao-board .ao-edge{position:absolute;inset:0;pointer-events:none}
      .ao-board dialog .ao-node{position:absolute;width:202px;height:88px;background:var(--dsw-alias-bg-base);border:1px solid var(--accent);display:grid;gap:3px;align-content:center;padding:10px;box-sizing:border-box;box-shadow:0 3px 9px var(--line)}
      .ao-board .ao-node>*{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}.ao-board dialog .ao-node[aria-pressed=true]{background:color-mix(in srgb,var(--accent) 15%,var(--dsw-alias-bg-base));outline:2px solid var(--accent)}
      .ao-board dialog .ao-node[data-neighbor=true]{border:2px solid var(--aqua)}
      .ao-board textarea{font:inherit;box-sizing:border-box;width:100%;padding:14px;border-radius:12px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);border:1px solid var(--line)}
      .ao-board dialog article{padding:14px 0}.ao-board dialog progress{accent-color:var(--aqua)}
      .ao-board :is(input,button,select){background:transparent;color:inherit;border:1px solid var(--line);border-radius:8px;padding:5px 9px;font:inherit;max-width:100%;min-width:0}
      .ao-board button{cursor:pointer;text-align:start}.ao-board button:not(.ao-pill):is(:hover,[aria-pressed=true]){background:var(--tint);border-color:var(--dsw-alias-brand-primary)}
      .ao-board .ao-row{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:6px 0}.ao-board input{flex:1 1 180px}
      .ao-board article{border-top:1px solid var(--line);padding:7px 0}.ao-board progress{flex:1;accent-color:var(--dsw-alias-brand-primary);min-width:48px;height:9px}
      .ao-board small{font-size:12px;opacity:.83}.ao-board p{margin:6px 0;white-space:pre-wrap;user-select:text}.ao-board strong{font-weight:600}
    `;
    const text = v => typeof v === 'string' && v.length > 0;
    function taskState(task) {
      if(task.status==='failed')return 'failureState';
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
      const totals = {all:tasks.length,ready:0,blocked:0,waiting:0,in_progress:0,completed:0,unknown:0,failureState:0};
      for(const r of tasks)totals[taskState(r)]++;
      const complete = totals.completed;
      totals.unfinished=tasks.length-complete;
      const term = query.trim().toLowerCase();
      const shown = tasks.filter(r => (!owner || r.ownerId === owner) && (!focus || r.id === focus)
        && (filter === 'all' || (filter==='unfinished' ? r.status!=='completed' : filter===taskState(r))) && [r.id,r.subject,r.ownerName,r.ownerId].some(s => s?.toLowerCase().includes(term)));
      return {members,bad,tasks,index,complete,shown,totals};
    }
    const filtersFor = (filter='all') => ({query:'',filter,owner:null,focus:null});
    function graph(tasks) {
      const nodes = new Map(tasks.map(task=>[task.id,{task,parents:[],children:[],depth:0}]));
      const absent = new Set();
      for(const node of nodes.values()) {
        for(const id of new Set(node.task.blockedBy)) {
          const parent = nodes.get(id);
          if(!parent){absent.add(id);continue;}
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
      const cycle=queue.length!==nodes.size;
      return {nodes,width,height,absent,cycle,unresolved:cycle || absent.size>0};
    }
    function diagnose(tasks,shown,index) {
      const {nodes,absent,cycle:localCycle}=graph(tasks);
      const full=index && index.size>tasks.length ? graph([...index.values()]).nodes : nodes;
      const cycle=localCycle||tasks.some(task=>full.get(task.id)?.left>0);
      const visible=new Set(shown.map(r=>r.id));
      const hidden=new Set();
      for(const task of shown)for(const id of task.blockedBy){
        if(nodes.has(id)&&!visible.has(id))hidden.add(id);
      }
      return {absent,cycle,hidden};
    }
    function observedFields(r) {
      const owner=r.ownerName && r.ownerId ? `${r.ownerName} (${r.ownerId})` : r.ownerName || r.ownerId || '';
      return {subject:r.subject,state:taskState(r),owner,dependencies:[...new Set(r.blockedBy)].sort()};
    }
    function observe(previous,tasks,time) {
      const current=new Map(tasks.map(r=>[r.id,observedFields(r)]));
      const events=[];
      if(previous) {
        for(const [id,value] of current) {
          const old=previous.get(id);
          const fields=Object.keys(value).filter(k=>JSON.stringify(old?.[k])!==JSON.stringify(value[k]));
          if(fields.length)events.push({id,time,kind:old?'changed':'added',old,value,fields});
        }
        for(const [id,old] of previous)if(!current.has(id))events.push({id,time,kind:'gone',old,fields:Object.keys(old)});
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
    function receiptFor(receipt,preview,sequence) {
      return receipt?.preview===preview && receipt.token===sequence ? receipt.status : '';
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
    function defaultDraft(t,kind) {
      const plans={
        research:[['researcher'],['interviewer'],['analyst',1,2]],
        ship:[['product'],['engineer',1],['tester',2],['reviewer',3]],
        editor:[['writer'],['checker',1],['stylist',1],['chief',2,3]],
        audit:[['designer'],['risk'],['auditor',1,2]]
      };
      return {name:t(kind),members:plans[kind].map(([key,...deps],i)=>({
        id:`m${i+1}`,name:t(key+'Name'),role:t(key+'Duty'),dependsOn:deps.map(n=>`m${n}`)
      }))};
    }
    function editorLabel(t,m,i) {return `${i+1}. ${m.name.trim()||t('roleUnknown')}`;}
    function studioText(t,draft,goal) {
      if(!goal.trim())return '';
      const labels=new Map(draft.members.map((m,i)=>[m.id,editorLabel(t,m,i)]));
      return [t('prompt')+goal.trim(),'',draft.name.trim()||t('teamUnknown'),...draft.members.map(m=>{
        const deps=m.dependsOn.map(id=>labels.get(id)||`${t('lost')} (${id})`);
        return `${labels.get(m.id)} — ${m.role.trim()||t('dutyUnknown')}\n   ${deps.length?t('roleWait')+': '+deps.join(' / '):t('roleNone')}`;
      })].join('\n');
    }
    function Template({t,kind,setKind,goal,setGoal,draft,setDraft,go,drafts}) {
      const [receipt,setReceipt]=useState(null);
      const preview=studioText(t,draft,goal);
      const sequence=React.useRef(0);
      const result=receiptFor(receipt,preview,sequence.current);
      React.useEffect(()=>()=>{sequence.current++;},[preview]);
      function clear(){sequence.current++;setReceipt(null);}
      const {members}=draft;
      function update(fields){clear();setDraft({...draft,...fields});}
      function edit(id,fields){update({members:members.map(m=>m.id===id?{...m,...fields}:m)});}
      function remove(id){
        update({members:members.filter(m=>m.id!==id).map(m=>({...m,dependsOn:m.dependsOn.filter(dep=>dep!==id)}))});
      }
      function add(){
        let n=members.length+1;
        while(members.some(m=>m.id===`m${n}`))n++;
        update({members:[...members,{id:`m${n}`,name:'',role:'',dependsOn:[]}]});
      }
      return h('section',null,
        h('div',{className:'ao-cards'},...['research','ship','editor','audit'].map(k=>
          button(h(React.Fragment,null,h('strong',null,t(k)),h('small',null,drafts[k]?
            `${t('editedTeam')} · ${drafts[k].name.trim()||t('teamUnknown')} · ${t('roleList')} ${drafts[k].members.length}`:t(k+'Plan'))),
            ()=>{clear();setKind(k);},{key:k,'aria-pressed':kind===k}))),
        row(h('strong',null,t('teamName')),h('input',{value:draft.name,maxLength:100,'aria-label':t('teamName'),onChange:e=>update({name:e.target.value})}),
          button(t('restoreTemplate'),()=>{if(window.confirm(t('discardTeam'))){clear();setDraft(null);}},{disabled:!drafts[kind]})),
        h('textarea',{rows:3,value:goal,maxLength:4000,'aria-label':t('goal'),placeholder:t('goal'),onChange:e=>{clear();setGoal(e.target.value);}}),
        row(h('strong',null,`${t('roleList')} · ${members.length}`),button(t('addRole'),add)),
        h('small',null,t('editHint')),
        h('div',{className:'ao-cards',style:{gridTemplateColumns:'repeat(auto-fit,minmax(min(290px,100%),1fr))'}},...members.map((m,i)=>
          h('article',{key:m.id,style:{border:'1px solid var(--line)',padding:12,borderRadius:12,minWidth:0}},
            row(h('strong',null,i+1),h('input',{value:m.name,maxLength:80,'aria-label':`${t('roleName')} ${i+1}`,placeholder:t('roleName'),onChange:e=>edit(m.id,{name:e.target.value})}),
              button(t('removeRole'),()=>remove(m.id),{disabled:members.length===1,'aria-label':`${t('removeRole')} ${i+1}`})),
            h('textarea',{value:m.role,rows:3,maxLength:2000,'aria-label':`${t('roleDuty')} ${i+1}`,placeholder:t('roleDuty'),onChange:e=>edit(m.id,{role:e.target.value})}),
            h('small',null,t(m.dependsOn.length?'roleWait':'roleNone')),
            row(...members.map((other,j)=>other.id===m.id?null:button(editorLabel(t,other,j),()=>{
              const deps=m.dependsOn;
              edit(m.id,{dependsOn:deps.includes(other.id)?deps.filter(id=>id!==other.id):[...deps,other.id]});
            },{key:other.id,'aria-pressed':m.dependsOn.includes(other.id),style:{padding:'4px 8px',borderRadius:8}})))))),
        row(button(t('simulate'),()=>go('simulate')),button(t('health'),()=>go('health'))),
        h('h3',null,t('preview')),h('p',null,preview||t('goal')),h('small',null,t('caution')),
        row(button(t('copy'),async()=>{
          clear();const token=sequence.current;
          const status=await copyRequest(preview,navigator.clipboard);
          if(token===sequence.current)setReceipt({preview,status,token});
        },{disabled:!preview}),h('span',{role:'status'},result && t(result))));
    }

    function simulateDraft({members}) {
      const byId=new Map(), invalid=new Set();
      for(const member of members){
        if(!member.id.trim() || byId.has(member.id)) invalid.add(member.id);
        byId.set(member.id,member);
      }
      const done=new Set(), waves=[];
      // Commit only complete waves, so member order never advances a dependent early.
      while(done.size<members.length){
        const wave=members.filter(m=>!invalid.has(m.id) && !done.has(m.id) && m.dependsOn.every(id=>done.has(id)));
        if(!wave.length) break;
        waves.push(wave);
        for(const m of wave) done.add(m.id);
      }
      // A downstream member waiting on a cycle need not belong to that cycle.
      function reason(member,waiting){
        if(invalid.has(member.id)) return 'simId';
        if(waiting.includes(member.id)) return 'simSelf';
        if(waiting.some(id=>!byId.has(id))) return 'simMissing';
        const visit=new Set(waiting);
        for(const id of visit){
          if(id===member.id) return 'simCycle';
          if(!invalid.has(id) && byId.has(id)){
            for(const dep of byId.get(id).dependsOn) if(!done.has(dep)) visit.add(dep);
          }
        }
        return 'simUpstream';
      }
      const blocked=members.filter(m=>!done.has(m.id)).map(member=>{
        const waiting=member.dependsOn.filter(id=>!done.has(id));
        return {member,reason:reason(member,waiting),waiting};
      });
      return {waves,blocked};
    }

    function inspectDraft(draft,goal){
      const plan=simulateDraft(draft),issues=[...plan.blocked];
      if(!draft.members.length) issues.push({reason:'simEmpty'});
      if(!draft.name.trim()) issues.push({reason:'simTeam'});
      if(!goal.trim()) issues.push({reason:'simGoal'});
      const names=new Set(),roles=new Set();
      for(const member of draft.members){
        const name=member.name.trim().toLowerCase(),role=member.role.trim().toLowerCase();
        if(!name) issues.push({member,reason:'simName'});
        else if(names.has(name)) issues.push({member,reason:'simDuplicate'});
        if(!role) issues.push({member,reason:'simRole'});
        else if(roles.has(role)) issues.push({member,reason:'simOverlap'});
        names.add(name);roles.add(role);
      }
      if(plan.waves.length>=3 && plan.waves.length===draft.members.length) issues.push({reason:'simSerial'});
      return {issues,plan};
    }

    function simLabels(t,members){
      const names=new Map(members.map((m,i)=>[m.id,editorLabel(t,m,i)]));
      return ids=>ids.map(id=>names.get(id)||id).join(' · ');
    }
    function simIssues(t,issues,labels){
      return issues.map(({member,reason,waiting},i)=>h('article',{key:i},
        member && h('strong',null,labels([member.id])),
        h('p',null,t(reason)),waiting?.length>0 && h('small',null,t('simAfter')+': '+labels(waiting))));
    }
    function Simulation({t,draft,goal,go}){
      const [run,setRun]=useState(null);
      const key=JSON.stringify([draft,goal]);
      const plan=run?.key===key ? run.plan : null;
      const labels=simLabels(t,draft.members);
      return h('section',null,h('h3',null,t('simulate'),' · ',draft.name),
        h('p',null,goal.trim()||t('simGoal')),h('small',null,t('simLocal')),
        row(button(t(plan?'simAgain':'simRun'),()=>setRun({key,plan:simulateDraft(draft)}),{disabled:!draft.members.length,className:'ao-pill'}),
          button(t('simEdit'),()=>go('templates')),button(t('health'),()=>go('health'))),
        !draft.members.length && h('p',null,t('simEmpty')),
        plan && h('div',null,
          h('p',{role:'status'},t('simCount')+': '+(draft.members.length-plan.blocked.length)+' / '+draft.members.length+' · '+t('simPeak')+': '+Math.max(0,...plan.waves.map(w=>w.length))),
          h('small',null,t('simRule')),
          ...plan.waves.map((wave,i)=>h('article',{key:i},h('strong',null,t('simWave')+' '+(i+1)),
            h('div',{className:'ao-cards'},...wave.map(m=>h('div',{key:m.id},h('strong',null,labels([m.id])),
              h('p',null,m.role.trim()||t('simNoRole')),h('small',null,m.dependsOn.length?t('simAfter')+': '+labels(m.dependsOn):t('simStart'))))))),
          plan.blocked.length>0 && h('h3',null,t('simBlocked')+' · '+plan.blocked.length),
          simIssues(t,plan.blocked,labels)));
    }
    function Health({t,draft,goal,go}){
      const {issues}=inspectDraft(draft,goal);
      return h('section',null,h('h3',null,t('health'),' · ',draft.name),h('small',null,t('simHealthHint')),
        row(button(t('simEdit'),()=>go('templates')),button(t('simulate'),()=>go('simulate'))),
        h('p',{role:'status'},issues.length?t('simFindings')+': '+issues.length:t('simClean')),
        simIssues(t,issues,simLabels(t,draft.members)));
    }
    // Iterative DFS: the current path detects cycles; finished nodes may be shared.
    function blockers(index,id) {
      const roots=[],edges=[],active=new Set(),finished=new Set(),stack=[];
      function enter(task) {
        active.add(task.id);
        stack.push({task,ids:[...new Set(task.blockedBy)],cursor:0,blocked:false});
      }
      const start=index.get(id);
      if(start && taskState(start)==='blocked')enter(start);
      while(stack.length) {
        const frame=stack[stack.length-1];
        const to=frame.task.id;
        if(frame.cursor===frame.ids.length) {
          if(to!==id && !frame.blocked)roots.push(frame.task);
          active.delete(to);finished.add(to);stack.pop();continue;
        }
        const from=frame.ids[frame.cursor++],parent=index.get(from);
        if(parent?.status==='completed')continue;
        frame.blocked=true;
        const issue=!parent || parent.status==='deleted'?'lost':active.has(from)?'loop':null;
        edges.push({from,to,issue});
        if(!issue && !finished.has(from))enter(parent);
      }
      return {roots,edges};
    }
    function Trace({task,index,t}) {
      const [open,setOpen]=useState(false);
      const [picked,pick]=useState(null);
      const [limit,show]=useState(30);
      if(taskState(task)!=='blocked')return null;
      if(!open)return button(t('trace'),()=>setOpen(true));
      const {roots,edges}=blockers(index,task.id);
      const detail=roots.find(r=>r.id===picked);
      const label=r=>`${r.id} · ${r.subject} · ${t(taskState(r))} · ${r.ownerName||r.ownerId||t('noOwner')}`;
      return h('section',null,
        row(h('strong',null,t('roots'),' · ',roots.length),button(t('back'),()=>{pick(null);show(30);setOpen(false);})),
        !roots.length && h('p',null,t('noRoots')),
        detail && h('article',null,h('strong',null,label(detail)),h('p',null,detail.description)),
        row(...roots.slice(0,limit).map(r=>button(label(r),()=>pick(r.id),{key:r.id,'aria-pressed':detail===r}))),
        h('small',null,t('branches')),
        ...edges.slice(0,limit).map(({from,to,issue})=>h('div',{key:JSON.stringify([from,to])},
          from,' → ',to,issue && h('strong',null,' · ',t(issue)))),
        limit<Math.max(roots.length,edges.length) && button(t('more'),()=>show(limit+30)));
    }
    function MapView({tasks,index,t,focus}) {
      const {nodes,width,height}=React.useMemo(()=>graph(tasks),[tasks]);
      const [selected,select]=useState(focus);
      const [scale,zoom]=useState(1);
      const stage=React.useRef(null),drag=React.useRef(null);
      const active=nodes.get(selected);
      const neighbors=new Set(active ? [...active.parents,...active.children] : []);
      const tones={completed:'var(--aqua)',in_progress:'var(--accent)',blocked:'var(--dsw-alias-state-warn-primary)',failureState:'var(--dsw-alias-state-error-primary)',ready:'var(--dsw-alias-label-secondary)'};
      const tone=r=>tones[taskState(r)]||'currentColor';
      function jump(id) {
        const node=nodes.get(id);select(id);
        const el=stage.current;
        el.scrollTo((node.x+101)*scale-el.clientWidth/2,(node.y+44)*scale-el.clientHeight/2);
      }
      function links(key) {
        return row(h('strong',null,t(key)),...active[key].map(id=>{
          const r=nodes.get(id).task;
          return button(`${id} · ${r.subject} · ${t(taskState(r))}`,()=>jump(id),{key:id,style:{borderColor:tone(r)}});
        }),!active[key].length && '—');
      }
      const edges=[];
      for(const a of nodes.values())for(const id of a.children) {
        const b=nodes.get(id),x=a.x+202,y=a.y+44,v=b.y+44;
        const related=selected===a.task.id||selected===id;
        const waiting=taskState(b.task)==='blocked' && taskState(a.task)!=='completed';
        const color=waiting && taskState(a.task)!=='failureState'?tones.blocked:tone(a.task);
        // Keep long and cyclic edges in the gutters between cards.
        const route=b.x-x===74 ? `C${x+34} ${y} ${b.x-34} ${v} ${b.x} ${v}`
          : `h16 V${a.y-14} H${b.x-16} V${v} H${b.x}`;
        edges.push(h('g',{key:JSON.stringify([a.task.id,id]),opacity:related ? 1 : active ? .25 : .85,stroke:color,fill:'none',strokeWidth:related?3:2,strokeLinejoin:'round'},
          h('path',{d:`M${x} ${y} ${route}`,strokeDasharray:waiting?'6 5':related?'16 6':undefined,className:waiting||related?'ao-flow':undefined}),
          h('path',{d:`M${b.x-8} ${v-5} l8 5 -8 5`})));
      }
      return h('section',null,row(button('−',()=>zoom(Math.max(.4,scale-.2)),{'aria-label':t('zoomOut')}),`${Math.round(scale*100)}%`,
        button('+',()=>zoom(Math.min(2,scale+.2)),{'aria-label':t('zoomIn')}),button(t('home'),()=>{zoom(1);select(null);stage.current.scrollTo(0,0);}),h('small',null,t('hint'))),
        h('style',null,`@keyframes ao-dependency-flow{to{stroke-dashoffset:-22}}@media(prefers-reduced-motion:no-preference){.ao-board .ao-flow{animation:ao-dependency-flow 1.4s linear infinite}}`),
        row(...Object.keys(tones).filter(key=>tasks.some(r=>taskState(r)===key)).map(key=>h('small',{key,style:{color:tones[key]}},key==='blocked'?'┄▶ ':'● ',t(key)))),
        h('div',{className:'ao-stage',ref:stage,tabIndex:0,'aria-label':t('map'),
          onPointerDown:e=>{if(e.button!==0||e.target.closest('button'))return;const el=e.currentTarget;el.setPointerCapture(e.pointerId);drag.current=[e.pointerId,e.clientX+el.scrollLeft,e.clientY+el.scrollTop];},
          onPointerMove:e=>{const d=drag.current;if(d?.[0]===e.pointerId)e.currentTarget.scrollTo(d[1]-e.clientX,d[2]-e.clientY);},
          onLostPointerCapture:()=>{drag.current=null;}},
          h('div',{style:{width:width*scale,height:height*scale,overflow:'hidden'}},
            h('div',{className:'ao-surface',style:{width,height,transform:`scale(${scale})`}},
              h('svg',{className:'ao-edge',width,height,'aria-hidden':true},...edges),
              ...[...nodes.values()].map(({task:r,x,y})=>button(h(React.Fragment,null,h('small',{style:{color:tone(r)}},'● ',t(taskState(r)),' · ',r.id),h('strong',null,r.subject),h('small',null,r.ownerName||r.ownerId||t('noOwner'))),()=>select(selected===r.id?null:r.id),
                {className:'ao-node',key:r.id,title:r.subject,style:{left:x,top:y,borderInlineStart:`5px solid ${tone(r)}`},'aria-pressed':selected===r.id,'data-neighbor':neighbors.has(r.id)}))))),
        active && h('article',null,row(h('strong',null,active.task.subject),h('span',{style:{color:tone(active.task)}},t(taskState(active.task))),active.task.ownerName||active.task.ownerId||t('noOwner'),button(t('close'),()=>select(null))),links('parents'),links('children'),h('p',null,active.task.description),
          h(Trace,{key:active.task.id,task:active.task,index,t})));
    }
    function treeGroups(tasks) {
      const groups = new Map();
      for (const task of tasks) {
        const key = task.ownerId ? `id:${task.ownerId}` : task.ownerName ? `name:${task.ownerName}` : 'unassigned';
        if (!groups.has(key)) groups.set(key,{key,name:task.ownerName || task.ownerId || '',tasks:[],done:0});
        const group = groups.get(key);
        if (task.ownerName) group.name = task.ownerName;
        group.tasks.push(task);
        if (task.status === 'completed') group.done++;
      }
      return [...groups.values()];
    }
    function TreeView({tasks,index,t,locate,batch,local}) {
      if (!tasks.length) return h('p',null,t('none'));
      const groups = treeGroups(tasks);
      const alerts = new Map();
      for (const issue of monitorIssues(tasks,index,new Map(),0)) {
        if (!alerts.has(issue.task.id)) alerts.set(issue.task.id,[]);
        alerts.get(issue.task.id).push(monitorLabel(issue,t));
      }
      for (const task of tasks) {
        if (task.writeScopeWarnings?.length) alerts.set(task.id,[...(alerts.get(task.id)||[]),t('warning')]);
      }
      const styles = `
        .ao-tree{--rail:var(--dsw-alias-border-l2);--danger:var(--dsw-alias-state-error-primary);margin-block:14px}
        .ao-tree details{min-width:0;margin-block:6px}
        .ao-tree details details{position:relative;margin-inline-start:clamp(12px,2vw,24px)}
        .ao-tree details details:before{content:'';position:absolute;inset-inline-start:-10px;top:-6px;height:24px;width:9px;border-inline-start:1px solid var(--rail);border-bottom:1px solid var(--rail);border-end-start-radius:6px;pointer-events:none}
        .ao-tree details details:not(:last-child):after{content:'';position:absolute;inset-inline-start:-10px;top:18px;bottom:0;border-inline-start:1px solid var(--rail);pointer-events:none}
        .ao-board .ao-tree summary{padding:8px 10px;border-radius:9px;background:var(--dsw-alias-bg-layer-1)}
        .ao-board .ao-tree>details>summary,.ao-board .ao-tree summary:hover{background:var(--tint)}
        .ao-tree summary:focus-visible{outline:2px solid var(--dsw-alias-brand-primary)}
        .ao-tree summary>*{margin-inline-end:9px}
        .ao-tree .ao-tree-alert{color:var(--danger);font-weight:600}
        .ao-tree .ao-tree-issue>summary{box-shadow:inset 3px 0 var(--danger)}
        .ao-tree .ao-tree-body{padding:6px 12px;border-inline-start:1px dashed var(--rail);margin-inline-start:14px}
        .ao-tree .ao-tree-dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-inline-end:6px;background:var(--dsw-alias-state-idle-primary)}
        .ao-tree [data-state=completed]{background:var(--dsw-alias-state-success-primary)}
        .ao-tree [data-state=blocked]{background:var(--dsw-alias-state-warn-primary)}
        .ao-tree [data-state=failureState]{background:var(--danger)}
        .ao-tree [data-state=ready],.ao-tree [data-state=in_progress]{background:var(--dsw-alias-brand-primary)}
        @keyframes ao-tree-beat{50%{opacity:.45;box-shadow:0 0 0 4px var(--tint)}}
        @media(prefers-reduced-motion:no-preference){.ao-tree [data-state=in_progress]{animation:ao-tree-beat 1.8s ease-in-out infinite}}
      `;
      function stats(items,done) {
        const active = items.filter(task=>task.status==='in_progress').length;
        const count = items.filter(task=>alerts.has(task.id)).length;
        return h(React.Fragment,null,
          h('small',null,`${t('completed')} ${done}/${items.length} · ${t('in_progress')} ${active}`),
          count>0 && h('span',{className:'ao-tree-alert'},`⚠ ${t('title')==='Agent Orbit'?'Tasks at risk (excludes wait timers)':'有风险的任务（不含等待计时）'} ${count}`));
      }
      function prerequisite(id) {
        const dep = index.get(id);
        if (!dep || dep.status==='deleted') return h('span',{key:id,className:'ao-tree-alert'},`${id} · ${t('lost')}`);
        if (!local.has(id)) return h('small',{key:id},`${id} · ${t('outside')} · ${t(taskState(dep))}`);
        return button(`${id} · ${dep.subject} · ${t(taskState(dep))}`,()=>locate(id),{key:id});
      }
      function leaf(task) {
        const state = taskState(task), issues = alerts.get(task.id);
        return h('details',{key:task.id,className:issues?'ao-tree-issue':undefined},
          h('summary',null,
            h('span',null,h('i',{'aria-hidden':true,className:'ao-tree-dot','data-state':state}),t(state)),
            h('small',null,task.id),h('strong',null,task.subject),
            issues && h('span',{className:'ao-tree-alert'},'⚠ ',issues.join(' · '))),
          h('div',{className:'ao-tree-body'},
            row(button(`${t('list')} → ${task.id}`,()=>locate(task.id)),h('small',null,t('owner'),': ',task.ownerName || task.ownerId || t('noOwner'))),
            task.blockedBy.length>0 && row(t('depends'),[...new Set(task.blockedBy)].map(prerequisite)),
            task.description && h('p',null,task.description)));
      }
      return h('section',{className:'ao-tree'},h('style',null,styles),
        h('details',{open:true,key:batch},
          h('summary',null,h('strong',null,batch || t('allRuns')),tasks.length!==local.size && h('small',null,t('matches')),stats(tasks,groups.reduce((n,g)=>n+g.done,0))),
          groups.map(group=>h('details',{key:group.key,open:true},
            h('summary',null,h('strong',{title:group.tasks[0].ownerId},group.name || t('noOwner')),stats(group.tasks,group.done)),
            group.tasks.map(leaf)))));
    }

    function Board({team,catalog,t,view,filters,setFilters,fullIndex,batch,locate}) {
      const {query,filter,owner,focus}=filters;
      const reset = () => setFilters(filtersFor());
      const {members,bad,tasks,index:local,complete,shown,totals} = summarize(team,catalog,filters);
      const index=fullIndex||local;
      const {absent,cycle,hidden}=diagnose(tasks,shown,index);
      const target=React.useRef(null);
      React.useEffect(()=>{if(focus)target.current?.scrollIntoView({block:'start'});},[focus,view]);
      const external=[...absent].filter(id=>index.has(id));
      for(const id of external)absent.delete(id);
      const counts=memberCounts(tasks);
      const english=t('title')==='Agent Orbit';
      const cards=new Map((members||[]).map(member=>[`id:${member.id}`,{member,assigned:[]}]));
      for(const task of tasks){
        if(!task.ownerId && !task.ownerName)continue;
        const key=task.ownerId?`id:${task.ownerId}`:`name:${task.ownerName}`;
        if(!cards.has(key))cards.set(key,{assigned:[]});
        cards.get(key).assigned.push(task);
      }
      return h(React.Fragment,null,
        view==='tree'?h('small',null,t('treeHint')):!members ? h('p',null,t('missing')) : !members.length && h('p',null,t('noMembers')),
        view!=='tree' && cards.size>0 && h(React.Fragment,null,
          row(h('strong',null,english?'Members & task owners':'成员与任务负责人',' · ',cards.size),h('small',null,t('inferred'))),
          h('div',{className:'ao-cards'},...[...cards].map(([key,{member:m,assigned}])=>{
            const id=m?.id||assigned[0]?.ownerId;
            const name=[m?.name,m?.label,assigned[0]?.ownerName,id].find(text);
            const stats=counts.get(id);
            const mode=m?t(['continuable','external','one-shot'].includes(m.mode)?m.mode:'unknown'):(english?'Not in direct catalog':'未匹配直属目录');
            const label=h(React.Fragment,null,h('strong',null,name),h('small',null,mode),
              h('span',null,bad||!team?t('unknown'):`${t('in_progress')} ${stats?.active??assigned.filter(r=>r.status==='in_progress').length} · ${t('completed')} ${stats?.done??assigned.filter(r=>r.status==='completed').length}/${assigned.length}`));
            const pressed=id?owner===id:query===name;
            return h('section',{key,style:{minWidth:0}},
              button(label,()=>setFilters({...filtersFor(),...(!pressed && (id?{owner:id}:{query:name}))}),{title:id||name,'aria-pressed':pressed,style:{width:'100%'}}),
              h('div',{style:{maxHeight:160,overflow:'auto'}},...assigned.map(r=>button(h(React.Fragment,null,h('small',null,t(taskState(r))),h('span',null,r.subject||r.id)),
                ()=>setFilters({...filtersFor(),focus:focus===r.id?null:r.id}),{key:r.id,title:r.id,'aria-pressed':focus===r.id,style:{width:'100%',padding:'6px 9px',marginTop:4,borderRadius:8,gridTemplateColumns:'auto 1fr',alignItems:'baseline'}}))));
          }))),
        bad ? h('p',{role:'alert'},t('failed')) : !team ? h('p',null,t('unavailable')) : h(React.Fragment,null,
          !team.enabled && h('p',null,t('disabled')),
          !tasks.length ? h('p',null,t('empty')) : h(React.Fragment,null,
            row(h('strong',null,t('count')),h('progress',{'aria-label':t('count'),max:tasks.length,value:complete}),`${complete} / ${tasks.length}`),
            row(h('strong',null,t('overview')),...['all','unfinished','blocked','ready','in_progress','completed'].map(k=>
              button(`${t(k)} · ${totals[k]}`,()=>setFilters(filtersFor(k)),{key:k,'aria-pressed':filter===k&&!owner&&!query&&!focus}))),
            row(h('input',{type:'search',value:query,placeholder:t('search'),'aria-label':t('search'),onChange:e=>setFilters({...filters,query:e.target.value})}),
              h('select',{'aria-label':t('all'),value:filter,onChange:e=>setFilters({...filters,filter:e.target.value})},
                ...['all','unfinished','ready','blocked','waiting','in_progress','completed','failureState','unknown'].map(k=>h('option',{key:k,value:k},t(k)))),
              button(t('reset'),reset),h('small',{'aria-live':'polite'},`${t('matches')} ${shown.length} / ${tasks.length}`)),
            owner && row(h('small',null,t('assignedTo'),': ',members?.find(m=>m.id===owner)?.name||owner),button('×',()=>setFilters({...filters,owner:null}),{'aria-label':t('reset')})),
            cycle && h('p',{role:'alert'},t('cycle')),
            external.length>0 && h('small',null,t('outside'),': ',external.join(', ')),
            absent.size>0 && h('p',{role:'alert'},t('absent'),': ',[...absent].join(', ')),
            hidden.size>0 && row(h('small',null,t('hidden'),': ',[...hidden].join(', ')),button(t('reset'),reset)),
            focus && h('div',{ref:target,className:'ao-row'},h('strong',null,focus,' · ',local.get(focus)?.subject||t('unknown')),button(t('reset'),reset)),
            !shown.length && h('p',null,t('none')),
            view==='tree' && shown.length>0 ? h(TreeView,{key:batch,tasks:shown,index,local,t,locate,batch}) :
            view==='map' && shown.length>0 ? h(MapView,{key:focus||'',focus,tasks:shown,index,t}) : shown.map(r => h('article',{key:r.id},
              row(h('small',null,r.id),h('strong',null,r.subject),h('span',null,t(taskState(r)))),
              h('small',null,t('owner'),': ',r.ownerName || r.ownerId || t('noOwner')),
              r.writeScopeWarnings?.length > 0 && h('p',null,'⚠ ',t('warning')),
              taskState(r)==='blocked' && h(Trace,{task:r,index,t}),
              r.blockedBy.length > 0 && row(t('depends'),...r.blockedBy.map(id => local.has(id)
                ? button(`${id} · ${index.get(id).subject} → ${r.id}`,()=>setFilters({...filtersFor(),focus:id}),{key:id})
                : h('small',{key:id},id,' · ',t(index.has(id)?'outside':'unknown')))),
              r.description && h('details',null,h('summary',null,r.subject),h('p',null,r.description)))))));
    }
    function changeLabel(t,field,value) {
      if(field==='state')return t(value);
      if(field==='dependencies')return value.join(', ')||'—';
      if(field==='owner')return value||t('noOwner');
      return value||'—';
    }
    function monitorWait(tasks,previous,now,online) {
      const since=new Map();
      if(online)for(const task of tasks) {
        const state=taskState(task);
        if(state==='blocked'||state==='waiting')since.set(task.id,previous?.get(task.id)??now);
      }
      return since;
    }
    function monitorIssues(tasks,index,since,now) {
      const issues=[];
      // Kahn's residual includes downstream dependents, not only cycle members.
      const {nodes}=graph([...index.values()].filter(task=>task.status!=='deleted'));
      for(const task of tasks) {
        if(task.status==='failed')issues.push({task,kind:'failed'});
        const start=since.get(task.id);
        if(now-start>=600000 && ['waiting','blocked'].includes(taskState(task))) {
          issues.push({task,kind:'long',detail:Math.floor((now-start)/60000)});
        }
        const missing=[...new Set(task.blockedBy)].filter(id=>!nodes.has(id));
        if(missing.length)issues.push({task,kind:'missing',detail:missing.join(', ')});
        if(nodes.get(task.id)?.left>0)issues.push({task,kind:'cycle'});
      }
      return issues;
    }
    function monitorLabel({kind,detail},t) {
      const en=t('title')==='Agent Orbit';
      if(kind==='failed')return t('failureState');
      if(kind==='long')return en?`Waiting for ${detail} min`:`已连续等待 ${detail} 分钟`;
      if(kind==='missing')return `${t('lost')}: ${detail}`;
      return en?'In or blocked by a dependency cycle':'处于循环依赖中或受其影响';
    }
    function monitorReport(tasks,index,t,batch,online,issues) {
      const en=t('title')==='Agent Orbit';
      const done=tasks.filter(task=>task.status==='completed');
      const open=tasks.filter(task=>task.status!=='completed');
      const none=en?'None':'无';
      const lines=[`${en?'Team report':'协作报告'} · ${batch}`];
      if(!online)lines.push(en?'Snapshot only · Live status unavailable':'仅为快照，无法确认实时状态');
      if(!tasks.length)return lines.concat(t('empty')).join('\n');
      lines.push(`${t('count')}: ${done.length}/${tasks.length} (${Math.round(100*done.length/tasks.length)}%)`);
      const label=task=>`${task.id} · ${task.subject} · ${t('owner')}: ${observedFields(task).owner||t('noOwner')}`;
      lines.push('',en?'Completed work (task titles)':'已完成成果（按任务标题）');
      if(!done.length)lines.push(none);
      for(const task of done)lines.push(`- ${label(task)}`);
      lines.push('',en?'Outstanding work':'遗留事项');
      if(!open.length)lines.push(none);
      for(const task of open) {
        const pending=[...new Set(task.blockedBy)].filter(id=>index.get(id)?.status!=='completed');
        lines.push(`- ${label(task)} · ${t(taskState(task))}`+(pending.length?` · ${t('depends')}: ${pending.join(', ')}`:''));
      }
      lines.push('',en?'Alerts':'异常提醒');
      if(!issues.length)lines.push(none);
      for(const issue of issues)lines.push(`- ${issue.task.id} · ${monitorLabel(issue,t)}`);
      return lines.join('\n');
    }
    function Monitor({tasks,index,t,report,batch,online,locate,hidden}) {
      const en=t('title')==='Agent Orbit';
      const baseline=React.useRef(null);
      const [,tick]=useState(0);
      const [receipt,setReceipt]=useState(null);
      const sequence=React.useRef(0);
      const now=Date.now();
      const since=monitorWait(tasks,baseline.current?.batch===batch?baseline.current.since:null,now,online);
      React.useEffect(()=>{baseline.current={batch,since};});
      const timing=since.size>0;
      React.useEffect(()=>{
        if(!timing||hidden)return;
        const timer=setInterval(()=>tick(n=>n+1),15000);
        return ()=>clearInterval(timer);
      },[timing,hidden]);
      const issues=hidden?[]:monitorIssues(tasks,index,since,now);
      const preview=report&&!hidden?monitorReport(tasks,index,t,batch,online,issues):'';
      React.useEffect(()=>()=>{sequence.current++;},[preview]);
      if(hidden)return null;
      if(report) {
        const result=receiptFor(receipt,preview,sequence.current);
        return h('section',null,row(button(en?'Copy report':'复制报告',async()=>{
          const token=++sequence.current;
          setReceipt(null);
          const status=await copyRequest(preview,navigator.clipboard);
          if(token===sequence.current)setReceipt({preview,status,token});
        },{disabled:!tasks.length}),h('span',{role:'status'},result==='copied'?(en?'Report copied':'报告已复制'):result&&t(result))),
          h('p',null,preview));
      }
      return h('section',null,
        row(h('strong',null,en?'Alerts':'异常提醒',' · ',issues.length),batch),
        h('small',null,!online?(en?'Snapshot only. Waiting timers reset.':'仅显示快照，等待计时已重置。'):
          en?'Alerts after 10 minutes continuously observed as pending or blocked in this batch.':'本批次连续观察到待处理或等待前置满 10 分钟后提醒。'),
        !tasks.length?h('p',null,t('empty')):!issues.length&&h('p',null,en?'No alerts in this snapshot.':'当前快照未发现异常。'),
        issues.map(issue=>{
          const task=issue.task;
          return h('article',{key:JSON.stringify([task.id,issue.kind])},
            row(h('strong',null,monitorLabel(issue,t)),button(en?'Locate task':'定位任务',()=>locate(task.id))),
            h('p',null,task.id,' · ',task.subject,' · ',observedFields(task).owner||t('noOwner')));
        }));
    }

    function partition(order,cuts,selected) {
      const starts=order.filter((id,i)=>i===0||cuts.has(id));
      const ids=new Set();
      let current='';
      for(const id of order){
        if(!current||cuts.has(id))current=id;
        if(!selected||current===selected)ids.add(id);
      }
      return {starts,ids};
    }
    const navGroups=[
      ['sessionViews',['tree','map','list']],
      ['studio',['templates','simulate','health']],
      ['insights',['monitor','report','timeline']]
    ];
    const studioViews={templates:Template,simulate:Simulation,health:Health};
    function Workspace({team,catalog,state,connection,t,generation,dirty}) {
      const [view,switchView]=useState('tree');
      const StudioView=studioViews[view];
      const heading=React.useRef(null);
      function go(next){
        switchView(next);
      }
      React.useEffect(()=>{
        heading.current?.closest('dialog')?.scrollTo(0,0);
        heading.current?.focus({preventScroll:true});
      },[view]);
      const [filters,setFilters]=useState(filtersFor);
      const [kind,setKind]=useState('research');
      const [goal,setGoal]=useState('');
      const [drafts,setDrafts]=useState({});
      React.useLayoutEffect(()=>{
        dirty.current=!!goal || Object.values(drafts).some(Boolean);
        return ()=>{dirty.current=false;};
      },[dirty,drafts,goal]);
      const draft=React.useMemo(()=>drafts[kind]??defaultDraft(t,kind),[drafts,kind,t]);
      const setDraft=value=>setDrafts(prev=>({...prev,[kind]:value}));
      const [log,update]=useState([]);
      const [reading,stamp]=useState(null);
      const baseline=React.useRef(null);
      const [cuts,setCuts]=useState(()=>new Set());
      const [selected,choose]=useState('');
      const source=React.useMemo(()=>summarize(team,catalog),[team,catalog]);
      const bad=state || !team || source.bad;
      // Keep tombstones so removing a boundary task never merges two rounds.
      const previousOrder=React.useRef([]);
      const order=React.useMemo(()=>bad?[]:[...new Set([...previousOrder.current,...team.tasks.map(r=>r.id)])],[team,bad]);
      React.useEffect(()=>{if(!bad)previousOrder.current=order;},[order,bad]);
      const {starts,ids}=React.useMemo(()=>partition(order,cuts,selected),[order,cuts,selected]);
      const scoped=React.useMemo(()=>source.tasks.filter(r=>ids.has(r.id)),[source,ids]);
      const batch=selected?`${t('batch')} ${starts.indexOf(selected)+1} · ${selected}`:t('allRuns');
      function changeBatch(id){choose(id);setFilters(filtersFor());}
      function locate(id){setFilters({...filtersFor(),focus:id});go('list');}
      const controls=!bad && order.length>0 && row(h('strong',null,t('batch')),
        h('select',{'aria-label':t('batch'),value:selected,onChange:e=>changeBatch(e.target.value)},h('option',{value:''},t('allRuns')),
          ...starts.map((id,i)=>h('option',{key:id,value:id},`${i+1} · ${id} · ${source.index.get(id)?.subject||'—'}`))),
        h('select',{'aria-label':t('split'),value:'',onChange:e=>{const id=e.target.value;if(id){setCuts(new Set(cuts).add(id));changeBatch(id);}}},
          h('option',{value:''},t('split')),...source.tasks.filter(r=>r.id!==order[0]&&!cuts.has(r.id)).map(r=>h('option',{key:r.id,value:r.id},`${r.id} · ${r.subject}`))),
        cuts.has(selected)&&button(t('merge'),()=>{const next=new Set(cuts);next.delete(selected);setCuts(next);changeBatch('');}),h('small',null,t('temporary')));
      React.useEffect(()=>{
        if(bad){baseline.current=null;update([]);return;}
        const previous=baseline.current?.generation===generation ? baseline.current.current : null;
        const time=Date.now();
        stamp({time,generation});
        const {current,events}=observe(previous,team.tasks.filter(r=>r.status!=='deleted'),time);
        baseline.current={current,generation};
        if(!previous)update([]);
        else if(events.length)update(old=>events.concat(old).slice(0,80));
      },[team,bad,generation]);
      const entries=log.filter(e=>ids.has(e.id));
      const history=h('section',null,h('small',null,t('scope')),
        bad ? h('p',null,t(team?'failed':'unavailable')) : !entries.length || baseline.current?.generation!==generation ? h('p',null,t('baseline')) : entries.map(({id,time,kind,old,value,fields},i)=>
          h('article',{key:i},row(h('time',null,new Date(time).toLocaleString()),h('strong',null,t(kind)),id,(value||old).subject),
            ...fields.map(field=>h('div',{key:field},h('small',null,t(field),': '),
              old && changeLabel(t,field,old[field]),old && value && ' → ',value && changeLabel(t,field,value[field]))))));
      const navigation=h('nav',{'aria-label':t('navLabel')},...navGroups.map(([group,items])=>
        h('div',{key:group,role:'group','aria-label':t(group)},h('small',null,t(group)),
          ...items.map(k=>button(t(k),()=>go(k),{key:k,'aria-pressed':view===k})))));
      return h('div',{className:'ao-layout'},navigation,h('section',{className:'ao-content'},
        h('h2',{ref:heading,tabIndex:-1},t(view)),
        StudioView?row(h('strong',null,t('studio')),h('small',null,t('localOnly'))):
          row(h('strong',null,t('source')),!state && h('small',null,t(connection?'live':'snapshot')),
            !bad && reading?.generation===generation && h('small',null,t('seen'),': ',new Date(reading.time).toLocaleTimeString())),
        !StudioView && controls,
        !StudioView && state && row(h('span',{role:'status'},t(state)),state==='offline' && connection?.reconnect && button(t('retry'),()=>connection.reconnect())),
        !bad && reading?.generation===generation && h(Monitor,{tasks:scoped,index:source.index,t,report:view==='report',hidden:!['monitor','report'].includes(view),batch,online:!!connection,locate}),
        StudioView?h(StudioView,{t,kind,setKind,goal,setGoal,draft,setDraft,go,drafts}):state?null:view==='timeline'?history:
          ['monitor','report'].includes(view)?bad&&h('p',null,t(team?'failed':'unavailable')):
          h(Board,{team:bad?team:{...team,tasks:scoped},fullIndex:source.index,catalog,t,view,filters,setFilters,batch,locate})));
    }
    const snapshotOnly={subscribe:()=>()=>{},getSnapshot:()=>true};
    function LiveWorkspace({useSession,useProjection,sessionId,connection,t,dirty}) {
      const team = useProjection('agentTeam');
      const catalog = useProjection('subagentCatalog');
      const store=connection?.generation || snapshotOnly;
      const generation = useSyncExternalStore(listener => store.subscribe(listener), () => store.getSnapshot());
      const state = useSession(s => lifecycle(s,sessionId,generation));
      return h(Workspace,{team,catalog,state,connection:store===snapshotOnly?null:connection,t,generation,dirty});
    }
    function Panel({useDocumentPortal,t,services,...props}) {
      const [expanded,toggle] = useState(false);
      const Portal=useDocumentPortal();
      const dialog=React.useRef(null);
      const dirty=React.useRef(false);
      const canClose=()=>!dirty.current || window.confirm(t('discardAll'));
      const brand='Agent Orbit'+(t('title')==='Agent Orbit'?'':` · ${t('title')}`);
      return h(React.Fragment,null,h('style',null,css),
        h('span',{className:'ao-board',style:{width:'auto',whiteSpace:'nowrap'}},
        button('◎ Agent Orbit',()=>{dialog.current.showModal();toggle(true);},{title:brand+' · '+t('launch'),'aria-haspopup':'dialog',style:{padding:'3px 8px'}})),
        h(Portal,null,h('div',{className:'ao-board'},
        h('dialog',{ref:dialog,'aria-label':brand,onClose:()=>toggle(false),onCancel:e=>{if(!canClose())e.preventDefault();},onKeyDown:e=>e.stopPropagation()},
          h('div',{className:'ao-main'},h('header',null,h('strong',null,brand),button(t('close')+' ×',()=>{if(canClose())dialog.current.close();})),
            expanded && h(LiveWorkspace,{...props,connection:services.get('connection'),t,dirty}))))));
    }
    return {
      inject:['slots','locale'],
      apply(ctx) {
        const namespace='agentOrbitSession';
        ctx.effect(()=>ctx.locale.register(namespace,copy));
        const t = ctx.locale.bind(namespace);
        const name = 'conversation.session.header.actions';
        ctx.slots.inject(name,()=>ctx.slots.register({name,id:'dsh-agent-orbit',order:-5},
          props=>h(Panel,{...props,t,services:ctx,key:props.sessionId})));
      }
    };
  }
});
