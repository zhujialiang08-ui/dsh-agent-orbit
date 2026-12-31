# Agent Orbit · 智能体协作中心

DeepSeek Harness 多智能体可视化协作增强插件 · v0.6.0-beta · MIT

### 0.6.0-beta · 团队工作室

打开 Agent Orbit 仍默认进入**协作树**。左侧导航把「会话任务」「团队工作室」「观察与复盘」分开；窄屏时导航移到内容上方。即使会话没有共享任务，也能在工作室设计团队。

1. **模板中心**：选择一套模板，填写目标，修改团队名称，增删角色、编辑职责。点选角色卡下的前置成员，表示要等对方完成；再次点击取消。删除角色也会移除对它的依赖。四套分工分别保留，共用一个目标。「恢复默认」只重置当前分工和团队名称。关闭工作台或切换会话会丢弃全部草稿。
2. **模拟运行**：点击「开始模拟」，在本地按依赖分波次。例：调研组的资料员和访谈员可同时开始，两人完成后分析员才能开始。能推进的分支会照常显示，无法推进的成员另列原因。模拟假设前置均成功，不预测耗时或实际结果，消耗 **0 Token**，不调用模型、不创建任务。
3. **团队体检**：检查未填写的字段、重名、职责文本相同、依赖异常和全串行安排。提示是修改建议，不是强制规则。返回编辑后可重新模拟。确认方案后，在模板中心预览并手动复制请求；只有自行发送后才可能产生模型费用。

### 0.5.0-beta 新功能

工作台默认打开**协作树**。按「批次 → 负责人 → 任务」逐级展开，选择任务查看详情。树展示任务归属，不代表代理之间的实际调用层级。切换到「依赖拓扑」可查看任务的前置和后续关系。

### 0.4.0-beta 新功能

1. **成员分工**：在成员卡上查看任务及状态，点击任务即可定位。未匹配直属目录的负责人也会单列。任务归属不代表成员在线。
2. **依赖高亮**：在「依赖拓扑」选中任务，高亮与它直接相连的前置、后续任务和连线。箭头从前置指向后续，再次点击节点取消选中。
3. **临时批次**：用「从此任务开始新批次」设置多个分界，再从「批次」选择起点。按会话任务顺序，从所选起点算到下一分界之前；没有下一分界则到末尾。例如第 3、7 项是起点，选第 3 项就查看第 3–6 项。关闭工作台或切换会话会丢弃分界，不修改原任务。
4. **异常监控**：只有宿主明确返回 `failed` 才标为失败。另列前置缺失、循环依赖及受其影响的任务。当前批次在线连续观察到待处理或等待前置满 10 分钟才提醒；断线或切换批次重新计时，等待不等于失败。
5. **执行报告**：选好批次，进入「执行报告」预览进度、已完成任务标题、遗留事项和异常，点击「复制报告」。报告覆盖所选批次，不受关键词筛选影响，不推断未提供的执行结果，也不会自动发送。

### 使用提示

- 顶部显示当前会话的连接状态和最近读取任务数据的本机时间，不代表任务的修改时间。连接状态未知时仅展示会话快照。「未完成」排除已完成和已删除任务，可结合关键词查找；当前显示数量不影响全局进度。

- 在任务清单或选中拓扑节点后，点击「追踪阻塞」。它从全部未删除任务中沿未完成前置回溯，汇总去重的源头并显示各分支。已完成任务不再追踪；循环、缺失或已删除的引用标明编号，不当作源头。点击源头查看详情，「返回原任务」收起追踪，不改变筛选。源头不表示可领取。
- 任务概览统计所选范围内的未删除任务。点击等待前置、已就绪、进行中或已完成可清除冲突筛选并定位任务；已就绪只表示前置满足，不是领取权限。
- 前置被筛选隐藏不是异常，清除筛选即可恢复。前置缺失与循环依赖按完整任务图分别提示，可同时出现。
- 同一次打开工作台期间，切换页签会保留筛选、模板类型和目标，但不会保留复制回执。关闭或切换会话会丢弃草稿与筛选。
- 时间线显示标题、状态、负责人和前置依赖的前后差异，忽略纯版本变化和依赖顺序变化。

## 安装和使用

1. 使用 DSH 0.4 系列（最低 0.4.0-rc.2），需要原生会话、子代理和团队投影。下载源码后解压，在「插件 → 添加插件」选择包含本包清单的目录，确认启用。如界面提示重启，请按提示操作。无需安装 npm 依赖。
2. 在根会话模型菜单开启智能体协作。点击会话顶部的 **Agent Orbit** 打开全屏工作台，按 Esc 或「关闭」退出。从「模板中心」选择调研、交付、编辑或质量团队，填写目标、预览并手动复制，粘贴到对话确认后自行发送。模板不是强制审批机制。实际调用模型可能产生费用。
3. 点击成员按负责人筛选，或搜索任务、切换状态。进度是所选范围内的已完成数 / 未删除任务总数，不随关键词或状态筛选改变。
4. 断开时等待宿主恢复，或点击「重新连接 DSH」（重试整个宿主连接）。切换会话重置视图。关闭协作后仍可查看宿主保留的任务。没有独立归档或审批功能，不能在本面板直接启动或管理代理。
5. 在「依赖拓扑」拖动画布、缩放并选择节点，点击直接前置或后续跳转。若节点被隐藏，请检查批次范围并清除筛选。
6. 「观察时间线」只保留本次打开以来最近 80 条任务变化，首帧建立基线，时间为本机观察时间。断线、投影异常、切换会话或关闭工作台后重建，不还原中间事件。目标和观察记录均不持久化。

只读当前会话的原生 `agentTeam` 和 `subagentCatalog` 投影。不读取项目文件，无外部服务、远程脚本、跟踪或自建存储。仅在手动复制时将模板或报告写入剪贴板。分享前请核对任务信息。停用本插件不删除会话记录。

## English

### 0.6.0-beta · Team studio

The workspace still opens in **Team tree**. Navigation groups session tasks, Team studio and insights on the left (above the content on narrow screens). Studio works without live tasks.

1. **Templates**: Edit team names, add or remove roles and describe their responsibilities. Toggle prerequisite roles on each card. Removing a role clears references to it. Four drafts share one goal. Restore defaults resets only the current team, not the goal. Closing the workspace or changing sessions discards the drafts.
2. **Simulation**: Choose **Run simulation** to group independent members into waves and list blocked branches separately. The plan assumes prerequisites succeed; it does not estimate time or actual results. It uses **0 tokens**, calls no model and creates no tasks.
3. **Team check**: Review missing fields, duplicate names, identical responsibilities, dependency issues and fully sequential plans. These are suggestions, not gates. Return to the editor to adjust the plan and manually copy your request. Sending it to a model yourself may incur charges.

### What's new in 0.5.0-beta

The workspace now opens in **Team tree** by default. Expand a batch and an owner, then select a task for details. The tree shows task ownership, not which agent called another. Switch to **Dependency map** to see prerequisites and dependents.

### What's new in 0.4.0-beta

1. **Member assignments:** Member cards list tasks and their statuses. Select a task to focus on it. Owners outside the direct member catalog appear separately. Assignment does not indicate online presence.
2. **Dependency highlights:** Select a task on the map to highlight its direct prerequisites, dependents and connecting arrows. Arrows point from prerequisite to dependent. Select the node again to clear the highlight.
3. **Temporary batches:** Use **Start batch at task** to mark multiple boundaries, then choose a start under **Batch**. In session order, each batch includes its start and ends just before the next marker, or at the end of the list. For example, with markers at positions 3 and 7, selecting 3 shows tasks 3–6. Closing the workspace or switching sessions discards markers without changing tasks.
4. **Alerts:** Only an explicit `failed` status counts as a failure. Alerts also cover missing prerequisites, cycles and tasks affected by cycles. A wait alert requires 10 minutes of continuous online observation of a pending or blocked task in this batch. Disconnecting or switching batches resets the timer. A long wait is not a failure.
5. **Report:** Select a batch and open **Report** to review progress, completed task titles, outstanding work and alerts. Choose **Copy report** to copy the whole batch regardless of search filters. The report does not infer missing results and is never sent automatically.

### Usage tips

Select a blocked node or find its list entry and click **Trace blockers**. The view follows unfinished prerequisites across the full task set, even when filtered. Shared roots appear once, and each branch shows its links. Completed tasks stop traversal. Cycles and missing or deleted references are marked by ID, not treated as roots. Select a root for details. **Back to original task** collapses the trace without changing filters. Roots do not grant permission to claim.

Quick counts cover non-deleted tasks in the selected range. Choose a count to clear conflicting filters and focus on that state. Ready means prerequisites are met, not permission to claim. Hidden prerequisites are a filter hint, while missing references and cycles are separate full-graph diagnostics. Switching tabs keeps filters, template and goal, but clears copy feedback. Closing the workspace or changing sessions discards the draft and filters. The log compares titles, states, owners and prerequisites, ignoring revision-only changes and dependency ordering.

Agent Orbit visualizes native multi-agent collaboration in DeepSeek Harness. On DSH 0.4 (from 0.4.0-rc.2), extract the source and choose **Plugins → Add plugin**. Select the folder containing the package manifest and enable it. Follow any restart prompt. No npm dependencies are needed.

Enable agent teamwork in the root conversation model menu. Open **Agent Orbit** in the conversation header. Press Esc or Close to exit the full workspace. Choose Research, Delivery, Editorial or Quality in Templates, enter your goal, review and copy the request before sending it yourself. This is not an approval gate. Model use can incur charges. Click a member or search by owner, subject or ID. Drag and zoom the canvas, select a task and follow links in either direction. Check the batch and clear filters to reveal hidden nodes. Progress counts completed tasks among non-deleted tasks in the selected range. Review task information before sharing a copied report.

The observation log keeps at most 80 task changes since opening, timestamped when seen locally. The first projection establishes a baseline. Gaps, invalid data, session changes and closing the workspace reset it. Intermediate transitions are not reconstructed. Goals and observations are not persisted.

The view reads only the current session's native projections. No automatic submission, approval, independent history, external service, telemetry or project file access. Switching sessions resets the view. Saved tasks may remain visible with teamwork off. Reconnect retries the DSH connection globally. Disabling this view keeps session data intact.

## Development / 开发

From the source directory with Node 18+ / 在源码目录执行：

```sh
npm test
npm pack --dry-run --ignore-scripts --json
```

Tests exercise the client factory using synthetic projection records, not a live installation. / 测试使用合成投影，不代替安装后验收。
