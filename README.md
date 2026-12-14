<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://cdn.jsdelivr.net/gh/as13546/as13546@34da40540e00095722fe110a7fbd49f778b1477b/assets/hero-dark.svg?v=20261214g">
    <source media="(prefers-color-scheme: light)" srcset="https://cdn.jsdelivr.net/gh/as13546/as13546@34da40540e00095722fe110a7fbd49f778b1477b/assets/hero-light.svg?v=20261214g">
    <img src="https://cdn.jsdelivr.net/gh/as13546/as13546@34da40540e00095722fe110a7fbd49f778b1477b/assets/hero-dark.svg?v=20261214g" width="100%" alt="黑玻璃环结、暖冷边缘光与轨道信号组成的 Event Horizon 主视觉">
  </picture>
</p>

<p align="center">
  <strong>构建编码智能体的执行层。</strong><br>
  把请求、上下文、工具调用、权限、会话状态与执行成本放进同一条可追踪、可回放的事件流。
</p>

<p align="center">
  <sub>GUANGZHOU / CN&nbsp;&nbsp;·&nbsp;&nbsp;23.1291°N 113.2644°E&nbsp;&nbsp;·&nbsp;&nbsp;LOCAL-FIRST / LONG-RUNNING</sub>
</p>

---

## 00 / 关于

我是 as13546，在广州，软件工程在读。平时写 TypeScript 和 Bun，把大部分时间放在编码智能体的执行层上——不是研究模型能做什么，而是研究一次运行怎么被记录、复现和替换。这个主页不是简历，写的每个判断，基本都能在仓库或笔记里找到出处。

关注点落在模型能力进入真实仓库后的启动、约束、记录、恢复与评估。模型决定任务上限，执行层决定能力能否稳定落地。

一次编码智能体运行包含请求进入运行时、上下文装配、模型发起工具调用、权限层决定是否执行、工具返回结果、状态被记录与归约、轨迹被回放与评估。工具失败、上下文溢出、会话中断、成本失控与权限越界，都需要在执行层被显式处理。

当前主要投入两个产出。**Agent Workbench** 把 Claude Code 的实时运行、录制流和本机会话归约为统一事件轨迹，用于观察工具调用、子智能体、运行成本与失败路径。**Field Notes** 记录智能体系统、Web 工程、工具链与实验过程，保存问题背景、方案、失败路径和可复用结论。

工作方式可以概括为四条：先建立可观测性，再优化性能；先定义权限，再开放工具；先保证可恢复，再追求速度；先保留失败路径，再讨论成功率。这个主页按同一顺序组织：先说明问题，再给出运行模型、当前系统、工作原则与下一步。

| 维度 | 当前选择 |
| --- | --- |
| 地点 | 广州 / 中国 |
| 角色 | 执行层工程 / 工具与系统构建 |
| 运行方式 | 本地优先，远程模型可用 |
| 任务类型 | 长任务、工具调用、跨会话恢复 |
| 关注对象 | 执行层、事件轨迹、权限、成本 |
| 当前节奏 | 2026 Q4，持续迭代 Agent Workbench 与 Field Notes |

## 01 / 我在解决的问题

### 工具失败与半截流

编码智能体的工具调用会失败、超时、返回非结构化输出，或在流式传输中途断开。只保留最终回答，无法判断失败发生在哪个阶段。当前做法是把 `tool_use`、`tool_result`、进程退出码和流式事件放在同一条时间线上，保留调用 id、参数、结果、耗时与错误边界。

### 上下文溢出与信息污染

上下文属于运行时状态。仓库文件、历史会话、工具输出与检索结果会持续进入上下文，预算、压缩时机、记忆写入和评估方法需要一起设计。当前关注压缩后信息丢失、陈旧记忆、重复内容和来源不可追踪的问题。

### 权限越界与不可撤销

读取本机会话、执行命令和写入文件需要明确授权。权限模式、授权来源、授权范围与撤销操作需要可验证。工具可用性与权限范围分开设计，避免“工具存在”被等同于“工具可执行”。

### 成本失控与不可复现

长任务的成本、轮次和失败路径需要在运行结束后可汇总、可比较。当前记录 `duration_ms`、`num_turns`、`total_cost_usd`，并把回放数据与真实运行区分开。回放数据与真实运行不一致时，需要显式标记，不能用回放结果替代真实轨迹。

## 02 / 一次运行

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://cdn.jsdelivr.net/gh/as13546/as13546@34da40540e00095722fe110a7fbd49f778b1477b/assets/flow-dark.svg?v=20261214g">
    <source media="(prefers-color-scheme: light)" srcset="https://cdn.jsdelivr.net/gh/as13546/as13546@34da40540e00095722fe110a7fbd49f778b1477b/assets/flow-light.svg?v=20261214g">
    <img src="https://cdn.jsdelivr.net/gh/as13546/as13546@34da40540e00095722fe110a7fbd49f778b1477b/assets/flow-dark.svg?v=20261214g" width="100%" alt="一次运行的七个阶段：请求、运行时、上下文、模型与工具、权限、轨迹、评估">
  </picture>
</p>

一次运行从请求进入运行时开始，到评估结果结束。下面七个阶段共用一条事件流；任一阶段的状态都需要被记录，失败也需要留下可检查的边界。

| 阶段 | 关键动作 | 需要保留的状态 |
| --- | --- | --- |
| 01 请求 | 接收任务、工作目录、会话标识与预算 | 原始输入、`cwd`、`session_id`、预算 |
| 02 运行时 | 启动 CLI 子进程，解析 `stream-json`，维护 turn | 进程状态、turn 序号、退出码 |
| 03 上下文 | 装配系统提示、仓库文件、历史会话与检索结果 | 上下文来源、预算、压缩点 |
| 04 模型与工具 | 模型发起 `tool_use`，工具返回 `tool_result` | 调用 id、参数、结果、耗时 |
| 05 权限 | 判断工具是否可执行，记录授权范围与撤销 | 权限模式、授权来源、拒绝原因 |
| 06 轨迹 | 归约事件，推送增量 op，写入运行状态 | 节点、op、`parent_tool_use_id` |
| 07 评估 | 汇总成本、轮次、失败路径与回放结果 | `duration_ms`、`num_turns`、`total_cost_usd` |

## 03 / 四个层面

| 层面 | 职责 | 关键状态与失败边界 |
| --- | --- | --- |
| Runtime | 启动 CLI 子进程，解析 `stream-json`，维护 turn 状态，处理会话恢复，把增量事件推送到浏览器。 | 进程异常退出、工具失败、运行中刷新、`session_id` 恢复失败。运行时需要判断一次运行何时开始、何时结束、失败发生在哪个阶段，以及下一次调用能否接上原来的会话。 |
| Observability | 把提示、回答、工具调用、工具结果、子智能体与结束数据放进同一条时间线。 | `tool_use.id` 与 `tool_result.tool_use_id` 配对，`parent_tool_use_id` 嵌套子智能体；孤立结果、缺失父节点、重复事件、半截流都需要显式处理。 |
| Context | 装配系统提示、仓库文件、工具输出、历史会话与外部检索，管理上下文预算、压缩时机、记忆写入与评估方法。 | 上下文溢出、陈旧记忆、信息污染、压缩后信息丢失。上下文属于运行时状态，需要与权限、工具契约和任务阶段一起设计。 |
| Harness | 负责模型之外的全部装配：CLI 驱动、工具注册、权限模式、路由、回放数据与失败处理。 | 模型、CLI、工具接口漂移，权限范围失控，回放数据与真实运行不一致。Harness 需要可替换，模型、工具和执行环境才能独立演进。 |

四个层面共同决定一次任务能否被解释、复现和替换。Runtime 提供生命周期，Observability 提供证据，Context 提供信息，Harness 提供装配边界。任一层面缺失，另外三个层面的结论都会变得不可验证。

## 04 / 当前系统 / AGENT WORKBENCH

<p align="center">
  <a href="https://github.com/as13546/assignment1">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://cdn.jsdelivr.net/gh/as13546/as13546@34da40540e00095722fe110a7fbd49f778b1477b/assets/workbench-dark.svg?v=20261214g">
      <source media="(prefers-color-scheme: light)" srcset="https://cdn.jsdelivr.net/gh/as13546/as13546@34da40540e00095722fe110a7fbd49f778b1477b/assets/workbench-light.svg?v=20261214g">
      <img src="https://cdn.jsdelivr.net/gh/as13546/as13546@34da40540e00095722fe110a7fbd49f778b1477b/assets/workbench-dark.svg?v=20261214g" width="100%" alt="Agent Workbench 项目卡片：三层轨迹面板、84 个测试、回放与鉴权">
    </picture>
  </a>
</p>

### 问题

编码智能体的执行过程分散在标准输出、工具结果、文件改动和结束事件中。只查看最终回答，无法判断工具是否成功、成本花在何处、子智能体做了什么，也无法复现一次失败。工作台需要把这些片段归约为一条连续轨迹，并允许在运行结束后重新检查。

### 方法

项目把三种数据源转换成同一种事件：实时运行的 `stream-json`、`fixtures/` 录制流、本机 `~/.claude/projects` 会话记录。`runner.ts` 负责分派数据源，`translate.ts` 作为唯一归约器产出节点与 op，`server.ts` 通过 HTTP 与 WebSocket 推送增量更新。实时运行与历史会话共用一条渲染管线，不同数据源不会产生第二套界面逻辑。

### 架构

| 文件 | 职责 |
| --- | --- |
| `src/runner.ts` | 唯一启动子进程的地方；分派实时、fixture、会话记录三种数据源。 |
| `src/lines.ts` | 按 BOM 判断编码，逐行切分；处理 UTF-16LE 的 PowerShell 输出。 |
| `src/transcript.ts` | 读取本机会话记录，改写成归约器认识的事件流。 |
| `src/translate.ts` | 唯一知道“一个事件意味着什么”的归约器。 |
| `src/drive.ts` | 一次运行的生命周期：消息进、op 出、结束时定状态。 |
| `src/server.ts` | HTTP、WebSocket、静态文件、鉴权、会话读取授权。 |
| `public/app.js` | 节点渲染、增量更新、面板切换、会话列表。 |
| `tests/` | 84 个测试，`fake-claude.mjs` 走真实 spawn 路径。 |

### 关键实现

- **事件与状态**：`tool_use.id` 与 `tool_result.tool_use_id` 配对工具调用和结果，状态覆盖 `pending` / `ok` / `error`；运行状态覆盖 `running` / `finished` / `failed`，结束时写入 `duration_ms`、`num_turns` 与 `total_cost_usd`。
- **轨迹结构**：`parent_tool_use_id` 把子智能体事件嵌入发起它的工具调用，保留嵌套关系；长子智能体运行自动折叠，避免主轨迹被大量细节淹没。
- **传输与恢复**：Bun HTTP + WebSocket；页面接收节点与 op 的增量更新，运行中刷新会按 turn 重建视图；`session_id` 可作为下一轮 `--resume` 传回 CLI。
- **权限与鉴权**：`--token` 要求每个请求携带 token；本机会话列表默认不读取，用户授权后才扫描 `~/.claude/projects`，撤销后接口返回 403；展示文本做密钥脱敏。
- **可读性**：工具结果折叠保留 12 行 / 1200 字符预览与完整原文；纯计数事件折叠；`/?replay=<fixture>` 打开录制流回放，回放范围限制在 `fixtures/` 目录内。
- **验证**：84 个测试；辅助 CLI 走真实 spawn 路径；另有 WebSocket 冒烟测试与端到端检查脚本，覆盖授权、会话列表和两种大屏视图。

### 运行

```bash
bun install
bun run src/server.ts --cwd /path/to/a/repo
```

`--token` 用于对外暴露时的请求鉴权，`--replay-delay` 控制回放事件间隔，`--session-dirs` 指定本机会话扫描目录。

### 当前状态与下一步

实时运行、录制回放、本机会话、鉴权、脱敏与 WebSocket 增量更新已经实现。下一步集中在长任务恢复、权限审计、上下文压缩评估、模型与工具路由、执行成本比较，以及回放数据与真实运行的一致性标记。

### 取舍

界面当前以轨迹观测为主。提交输入、会话恢复和 outline 侧栏的页面入口被移除，对应能力保留在后端 API 与轨迹结构中。这个取舍让工作台聚焦于观察与回放一次运行，减少聊天客户端式的交互负担。项目起点为 Harvard CS2680 Modern AI Systems 的 Assignment 1，当前实现扩展到本机会话、鉴权、脱敏、回放与端到端检查。

<details>
<summary>验证范围</summary>

| 类型 | 覆盖内容 |
| --- | --- |
| 单元与集成 | 事件归约、Markdown 渲染、runner 分派、会话转写、状态配对。 |
| 进程路径 | `fake-claude.mjs` 走真实 spawn，覆盖 CLI 子进程与流式输出。 |
| 传输路径 | WebSocket 冒烟测试，验证增量事件到达页面。 |
| 端到端 | 授权、会话列表、两种大屏视图。 |
| 回放 | `basic`、`subagent`、`failure`、`powershell-utf16` 四类 fixture。 |

</details>

`TypeScript` `Bun` `WebSocket` `Claude Code stream-json` · [仓库](https://github.com/as13546/assignment1)

## 05 / 研究记录 / FIELD NOTES

<p align="center">
  <a href="https://as13546.github.io/graycat.github.io">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://cdn.jsdelivr.net/gh/as13546/as13546@34da40540e00095722fe110a7fbd49f778b1477b/assets/notes-dark.svg?v=20261214g">
      <source media="(prefers-color-scheme: light)" srcset="https://cdn.jsdelivr.net/gh/as13546/as13546@34da40540e00095722fe110a7fbd49f778b1477b/assets/notes-light.svg?v=20261214g">
      <img src="https://cdn.jsdelivr.net/gh/as13546/as13546@34da40540e00095722fe110a7fbd49f778b1477b/assets/notes-dark.svg?v=20261214g" width="100%" alt="Field Notes 项目卡片：纸张档案层、工程记录与阅读入口">
    </picture>
  </a>
</p>

### 问题

工程判断容易散落在提交信息、对话记录和临时文档里，几周后难以还原当时的约束与取舍。零散记录能保存结论，难以保存结论形成的条件。

### 方法

Field Notes 使用 Gmeek 与 GitHub Pages 维护，按主题记录问题背景、方案、失败路径和可复用结论。内容围绕智能体运行时、工具调用与权限、上下文工程、Web 界面与本地工具链展开。

### 记录原则

- 先写约束与失败路径，再写结论。
- 保留当时的输入、环境与判断依据，避免只留下结果。
- 区分已验证结论、未验证假设与待复现问题。
- 一个主题尽量对应一个可独立阅读的页面。

### 已记录的主题

- 智能体运行时与事件归约
- 工具调用、权限与失败路径
- 上下文工程与长任务执行
- Web 界面与本地工具链

### 边界与下一步

站点仍在持续补充，目前内容规模不大，主要承担工程记录和方法沉淀。后续会把 Agent Workbench 的设计决策、事件归约方式与回放机制整理成可独立阅读的笔记，并补充长任务执行、权限模型与界面信息密度的案例。

`Gmeek` `GitHub Pages` `Markdown` · [阅读笔记](https://as13546.github.io/graycat.github.io)

## 06 / 工作原则

| 原则 | 含义 |
| --- | --- |
| 可观测优先 | 轨迹、状态、成本与失败路径先于性能优化。没有可核验的记录，智能体的失败无法定位，改进也没有比较基础。 |
| 权限先于能力 | 工具可用性与权限范围分开设计。读取本机会话、执行命令和写入文件都需要明确授权，授权可以撤销。 |
| 上下文属运行时 | 上下文装配、压缩、记忆与检索进入执行状态，与任务阶段、工具输出和预算共同管理。 |
| 增量与可回放 | 事件按到达顺序归约，页面接收增量操作；完整轨迹可回放，运行状态可恢复，失败路径可重复检查。 |
| 长任务可靠性 | 中断恢复、失败重试、预算控制、结果核验与人类审批点优先于单轮演示效果。 |
| 执行环境可替换 | 模型、CLI、工具与界面之间保持清晰边界，允许独立替换、独立测试和独立演进。 |

## 07 / 当前关注

| 方向 | 当前问题 |
| --- | --- |
| 模型与工具路由 | 按任务类型、成本、延迟、上下文长度与工具可靠性选择模型和工具。路由需要保留决策记录，失败时可以切换路径并解释切换原因。 |
| 本地优先运行时 | 在本机管理会话、文件、权限与凭据，减少对托管服务的依赖。本机会话的读取需要显式授权，授权范围与撤销操作应可验证。 |
| 长任务执行 | 关注中断恢复、任务分解、预算控制、验证闭环与人类审批点。长任务的可靠性来自状态持久化、可重入的执行步骤和明确的完成条件。 |
| Agent Skills | 把可复用方法封装为技能，明确触发条件、工具依赖、输入输出与失败处理。技能之间需要处理组合、覆盖与冲突，避免把同一套提示词复制到多个入口。 |
| Harness 工程 | 统一不同 CLI、模型与工具接口，让执行轨迹和权限模型保持一致。Harness 可替换，模型与工具才能独立演进。 |
| 界面与信息密度 | 用克制的动效、明确的层级和高密度但可扫描的轨迹呈现运行状态。动画服务于状态变化，不承担装饰；页面在动画停止时仍应完整表达信息。 |

## 08 / 技术栈

| 层面 | 技术 |
| --- | --- |
| Runtime | `TypeScript` · `Bun` · `WebSocket` · `Claude Code CLI` · `stream-json` |
| 数据与协议 | `JSONL` 会话记录 · `fixture` 回放 · 增量事件 op |
| Interface | `HTML` · `CSS` · `Vanilla JavaScript` · Markdown renderer |
| Tooling | `Git` · `Node.js` · `Python` · `Gmeek` · `GitHub Pages` |

## 09 / 时间线与下一步

| 阶段 | 工作 |
| --- | --- |
| 过去 | Web 工程、本地工具链与工程记录；把问题背景、方案与失败路径沉淀到 Field Notes。 |
| 现在 | Agent Workbench：实时运行、录制流、本机会话、事件归约、回放、鉴权与脱敏。 |
| 下一步 | 长任务恢复、权限模型、上下文压缩评估、模型与工具路由、执行成本比较、回放一致性。 |

### 下一步的具体问题

- **会话恢复**：中断后如何从最后一个稳定状态继续，而不是重新开始。
- **权限模型**：如何把授权范围、时效与撤销记录到事件流。
- **上下文压缩**：压缩前后如何评估信息损失，如何标记不可恢复的压缩。
- **模型与工具路由**：如何记录选择依据、失败切换与成本差异。
- **回放一致性**：如何验证回放数据与真实运行的差异，并在界面上显式呈现。
- **信息密度**：如何在保持可扫描性的同时，展示足够多的运行状态。

## 10 / 合作

如果你在构建编码智能体、运行时、可观测性、上下文工程或长任务执行，欢迎通过 Issues 交流。可以提供失败轨迹、回放样本、权限模型设计、上下文压缩案例或工具接口漂移记录。

---

<p align="center">
  <sub>OPEN CHANNEL</sub>
</p>

<p align="center">
  <a href="https://github.com/as13546">GITHUB</a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://github.com/as13546?tab=repositories">REPOSITORIES</a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://as13546.github.io/graycat.github.io">NOTES</a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://github.com/as13546/assignment1">AGENT WORKBENCH</a>
</p>

<p align="center">
  <sub>讨论编码智能体的运行时、可观测性与长任务执行。</sub>
</p>
