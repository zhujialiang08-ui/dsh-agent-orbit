# Agent Orbit · 智能体协作中心

DeepSeek Harness 多智能体可视化协作增强插件 · v0.2.0-beta · MIT

## 安装和使用

1. 使用 DSH 0.4 系列（最低 0.4.0-rc.2），需要原生会话、子代理和团队投影。下载源码后解压，在「插件 → 添加插件」选择包含本包清单的目录，确认启用。如界面提示重启，请按提示操作。无需安装 npm 依赖。
2. 在根会话模型菜单开启智能体协作。点击输入区的 **Agent Orbit** 打开全屏工作台，按 Esc 或「关闭」退出。从「模板中心」选择调研、交付、编辑或质量团队，填写目标、预览并手动复制，粘贴到对话确认后自行发送。模板不是强制审批机制。实际调用模型可能产生费用。
3. 点击直属成员按负责人筛选，或搜索任务、切换状态。箭头从前置任务指向依赖它的任务，点击可追踪上游，「清除筛选」返回全局。进度是已完成数 / 未删除任务总数，不随筛选改变。成员目录不是在线状态；未分配和未知信息不会补造。
4. 断开时等待宿主恢复，或点击「重新连接 DSH」（重试整个宿主连接）。切换会话重置视图。关闭协作后仍可查看宿主保留的任务。没有独立归档或审批功能，不能在本面板直接启动或管理代理。
5. 在「依赖拓扑」拖动画布、缩放并选择节点，点击直接前置或后续跳转。筛选会隐藏未命中节点；查看完整依赖请清除筛选。成员卡仅按负责人 ID 汇总任务。
6. 「观察时间线」只保留本次打开以来最近 80 条任务变化，首帧建立基线，时间为本机观察时间。断线、投影异常、切换会话或关闭工作台后重建，不还原中间事件。目标和观察记录均不持久化。

只读当前会话的原生 `agentTeam` 和 `subagentCatalog` 投影。不读取项目文件，无外部服务、远程脚本、跟踪或自建存储。仅手动复制时写入规划模板。停用本插件不删除会话记录。

## English

Agent Orbit visualizes native multi-agent collaboration in DeepSeek Harness. On DSH 0.4 (from 0.4.0-rc.2), extract the source and choose **Plugins → Add plugin**. Select the folder containing the package manifest and enable it. Follow any restart prompt. No npm dependencies are needed.

Enable agent teamwork in the root conversation model menu. Open **Agent Orbit** in the composer. Press Esc or Close to exit the full workspace. Choose Research, Delivery, Editorial or Quality in Templates, enter your goal, review and copy the request before sending it yourself. This is not an approval gate. Model use can incur charges. Click a direct member or search by owner, subject or ID. Drag and zoom the canvas, select a task and follow prerequisite → dependent links in either direction. Clear filters for the full graph. Progress counts completed tasks among all non-deleted tasks. Member cards count assigned tasks, not online presence.

The observation log keeps at most 80 task changes since opening, timestamped when seen locally. The first projection establishes a baseline. Gaps, invalid data, session changes and closing the workspace reset it. Intermediate transitions are not reconstructed. Goals and observations are not persisted.

The view reads only the current session's native projections. No automatic submission, approval, independent history, external service, telemetry or project file access. Switching sessions resets the view. Saved tasks may remain visible with teamwork off. Reconnect retries the DSH connection globally. Disabling this view keeps session data intact.

## Development / 开发

From the source directory with Node 18+ / 在源码目录执行：

```sh
node test.mjs
npm pack --dry-run --ignore-scripts --json
```

Tests exercise the client factory using synthetic projection records, not a live installation. / 测试使用合成投影，不代替安装后验收。
