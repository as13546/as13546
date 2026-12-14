<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/hero-dark.svg?v=20261214d">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/hero-light.svg?v=20261214d">
    <img src="https://raw.githubusercontent.com/as13546/as13546/main/assets/hero-dark.svg?v=20261214d" width="100%" alt="编码智能体执行层：意图、上下文、工具、运行时四层堆叠，单个信号上行至 Harness">
  </picture>
</p>

<p align="center">
  <strong>构建编码智能体的执行层。</strong><br>
  把提示、上下文、工具调用、权限、会话状态与执行成本放进同一条可追踪的事件流。
</p>

<p align="center">
  <sub>GUANGZHOU / CN&nbsp;&nbsp;·&nbsp;&nbsp;23.1291°N 113.2644°E&nbsp;&nbsp;·&nbsp;&nbsp;LOCAL-FIRST / LONG-RUNNING</sub>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-brief-dark.svg?v=20261214d">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-brief-light.svg?v=20261214d">
    <img src="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-brief-dark.svg?v=20261214d" width="100%" alt="系统简介">
  </picture>
</p>

### 工作对象

一次编码智能体运行包含一条完整路径：请求进入运行时，系统装配上下文，模型发起工具调用，权限层决定能否执行，工具返回结果，运行状态被记录、归约、回放与评估。模型能力决定任务上限，执行层决定这些能力能否在真实仓库中稳定落地。工具失败、上下文溢出、会话中断、成本失控与权限越界，都需要在执行层被显式处理。

当前产出包括 **Agent Workbench** 与 **Field Notes**。前者把 Claude Code 的实时运行、录制流和本机会话归约为统一事件轨迹，用于观察工具调用、子智能体、运行成本与失败路径；后者记录智能体系统、Web 工程、工具链和实验过程。

工作重心落在四个层面：运行时负责生命周期与恢复，可观测性负责状态与轨迹，上下文负责信息装配与预算，Harness 负责模型之外的执行装配。这四个层面共同决定一次任务能否被解释、复现和替换。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-core-dark.svg?v=20261214d">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-core-light.svg?v=20261214d">
    <img src="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-core-dark.svg?v=20261214d" width="100%" alt="核心层面">
  </picture>
</p>

### Runtime

负责一次运行的完整生命周期：启动 CLI 子进程、解析 `stream-json`、维护 turn 状态、处理会话恢复、把增量事件推送到浏览器。重点在于把异常结束、工具失败和中途刷新都落到可恢复的状态上。运行时需要知道一次运行何时开始、何时结束、失败发生在哪个阶段，以及下一次调用能否接上原来的会话。

### Observability

把提示、回答、工具调用、工具结果、子智能体与结束数据放进同一条时间线。工具调用通过 `tool_use.id` 与 `tool_result.tool_use_id` 配对，子智能体通过 `parent_tool_use_id` 嵌套；页面接收增量 op，刷新后重新获取视图，不做整段重渲染。可观测性在这里承担三类工作：解释当前状态、还原历史路径、为成本与可靠性提供可比较的数据。

### Context

上下文属于运行时状态，来源包括系统提示、仓库文件、工具输出、历史会话与外部检索。当前关注上下文预算、压缩时机、记忆写入与评估方法，目标是让长任务在有限窗口内保持可解释和可恢复。上下文装配需要与权限、工具契约和任务阶段一起设计，单独优化提示词无法解决上下文污染与信息丢失。

### Harness

负责模型之外的全部装配：CLI 驱动、工具注册、权限模式、路由、回放数据与失败处理。Harness 需要可替换，模型、工具和执行环境才能独立演进。一个稳定的 Harness 应提供明确的输入输出契约、可核验的工具状态、可回放的事件流，以及在不同模型与 CLI 之间保持一致的行为边界。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-active-dark.svg?v=20261214d">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-active-light.svg?v=20261214d">
    <img src="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-active-dark.svg?v=20261214d" width="100%" alt="当前系统">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/as13546/assignment1">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/workbench-dark.svg?v=20261214d">
      <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/workbench-light.svg?v=20261214d">
      <img src="https://raw.githubusercontent.com/as13546/as13546/main/assets/workbench-dark.svg?v=20261214d" width="100%" alt="Agent Workbench 项目面板">
    </picture>
  </a>
</p>

### Agent Workbench

面向 Claude Code 的可观测工作台，代码位于 [assignment1](https://github.com/as13546/assignment1)。

#### 问题

编码智能体的执行过程分散在标准输出、工具结果、文件改动和结束事件中。只查看最终回答，无法判断工具是否成功、成本花在何处、子智能体做了什么，也无法复现一次失败。工作台需要把这些片段归约为一条连续轨迹，并允许在运行结束后重新检查。

#### 方法

项目把三种数据源转换成同一种事件：实时运行的 `stream-json`、`fixtures/` 录制流、本机 `~/.claude/projects` 会话记录。`runner.ts` 负责分派数据源，`translate.ts` 作为唯一归约器产出节点与 op，`server.ts` 通过 HTTP 与 WebSocket 推送增量更新。实时运行与历史会话共用一条渲染管线，不同数据源不会产生第二套界面逻辑。

#### 实现

- **事件与状态**：`tool_use.id` 与 `tool_result.tool_use_id` 配对工具调用和结果，状态覆盖 `pending` / `ok` / `error`；运行状态覆盖 `running` / `finished` / `failed`，结束时写入 `duration_ms`、`num_turns` 与 `total_cost_usd`。
- **轨迹结构**：`parent_tool_use_id` 把子智能体事件嵌入发起它的工具调用，保留嵌套关系；长子智能体运行自动折叠，避免主轨迹被大量细节淹没。
- **传输与恢复**：Bun HTTP + WebSocket；页面接收节点与 op 的增量更新，运行中刷新会按 turn 重建视图；`session_id` 可作为下一轮 `--resume` 传回 CLI。
- **权限与鉴权**：`--token` 要求每个请求携带 token；本机会话列表默认不读取，用户授权后才扫描 `~/.claude/projects`，撤销后接口返回 403；展示文本做密钥脱敏。
- **可读性**：工具结果折叠保留 12 行 / 1200 字符预览与完整原文；纯计数事件折叠；`/?replay=<fixture>` 打开录制流回放，回放范围限制在 `fixtures/` 目录内。
- **验证**：84 个测试，辅助 CLI 走真实 spawn 路径；另有 WebSocket 冒烟测试与端到端检查脚本，覆盖授权、会话列表和两种大屏视图。

#### 取舍

界面当前以轨迹观测为主，提交输入、会话恢复和 outline 侧栏的页面入口被移除，对应能力保留在后端 API 与轨迹结构中。这个取舍让工作台聚焦于观察与回放一次运行，减少聊天客户端式的交互负担。项目起点为 Harvard CS2680 Modern AI Systems 的 Assignment 1，当前实现扩展到本机会话、鉴权、脱敏、回放与端到端检查。

`TypeScript` `Bun` `WebSocket` `Claude Code stream-json` · [仓库](https://github.com/as13546/assignment1)

<p align="center">
  <a href="https://as13546.github.io/graycat.github.io">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/field-notes-dark.svg?v=20261214d">
      <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/field-notes-light.svg?v=20261214d">
      <img src="https://raw.githubusercontent.com/as13546/as13546/main/assets/field-notes-dark.svg?v=20261214d" width="100%" alt="Field Notes 项目面板">
    </picture>
  </a>
</p>

### Field Notes

工程笔记站点，记录智能体系统、Web 工程、工具链与实验。

#### 问题

工程判断容易散落在提交信息、对话记录和临时文档里，几周后难以还原当时的约束与取舍。零散记录能保存结论，难以保存结论形成的条件。

#### 方法

Field Notes 使用 Gmeek 与 GitHub Pages 维护，按主题记录问题背景、方案、失败路径和可复用结论。内容围绕智能体运行时、工具调用与权限、上下文工程、Web 界面与本地工具链展开。

#### 边界

站点仍在持续补充，目前内容规模不大，主要承担工程记录和方法沉淀。后续会把 Agent Workbench 的设计决策、事件归约方式与回放机制整理成可独立阅读的笔记。

`Gmeek` `GitHub Pages` · [阅读笔记](https://as13546.github.io/graycat.github.io)

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-principles-dark.svg?v=20261214d">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-principles-light.svg?v=20261214d">
    <img src="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-principles-dark.svg?v=20261214d" width="100%" alt="工作原则">
  </picture>
</p>

| 原则 | 含义 |
| --- | --- |
| 可观测优先 | 轨迹、状态、成本与失败路径先于性能优化。没有可核验的记录，智能体的失败无法定位，改进也没有比较基础。 |
| 权限先于能力 | 工具可用性与权限范围分开设计。读取本机会话、执行命令和写入文件都需要明确授权，授权可以撤销。 |
| 上下文属运行时 | 上下文装配、压缩、记忆与检索进入执行状态，与任务阶段、工具输出和预算共同管理。 |
| 增量与可回放 | 事件按到达顺序归约，页面接收增量操作；完整轨迹可回放，运行状态可恢复，失败路径可重复检查。 |
| 长任务可靠性 | 中断恢复、失败重试、预算控制、结果核验与人类审批点优先于单轮演示效果。 |
| 执行环境可替换 | 模型、CLI、工具与界面之间保持清晰边界，允许独立替换、独立测试和独立演进。 |

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-orbit-dark.svg?v=20261214d">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-orbit-light.svg?v=20261214d">
    <img src="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-orbit-dark.svg?v=20261214d" width="100%" alt="当前关注">
  </picture>
</p>

### 模型与工具路由

按任务类型、成本、延迟、上下文长度与工具可靠性选择模型和工具。路由需要保留决策记录，失败时可以切换路径并解释切换原因。多模型与多工具环境下，统一的事件模型比单一供应商的调用日志更重要。

### 本地优先运行时

在本机管理会话、文件、权限与凭据，减少对托管服务的依赖。本机会话的读取需要显式授权，授权范围与撤销操作应可验证。本地优先不排斥远程模型，关键在于执行状态与敏感数据由使用者控制。

### 长任务执行

关注中断恢复、任务分解、预算控制、验证闭环与人类审批点。长任务的可靠性来自状态持久化、可重入的执行步骤和明确的完成条件，单轮回答质量只覆盖其中一部分。

### Agent Skills

把可复用方法封装为技能，明确触发条件、工具依赖、输入输出与失败处理。技能之间需要处理组合、覆盖与冲突，避免把同一套提示词复制到多个入口。技能库的价值在于可发现、可测试和可维护。

### Harness 工程

统一不同 CLI、模型与工具接口，让执行轨迹和权限模型保持一致。Harness 可替换，模型与工具才能独立演进。当前关注统一协议、会话迁移、流式事件与失败语义。

### 界面与信息密度

用克制的动效、明确的层级和高密度但可扫描的轨迹呈现运行状态。动画服务于状态变化，不承担装饰；页面在动画停止时仍应完整表达信息。事件轨迹、成本面板与回放控制需要在不牺牲可读性的前提下共存。

### 技术栈

| 层面 | 技术 |
| --- | --- |
| Runtime | `TypeScript` · `Bun` · `WebSocket` · `Claude Code CLI` · `stream-json` |
| 数据与协议 | `JSONL` 会话记录 · `fixture` 回放 · 增量事件 op |
| Interface | `HTML` · `CSS` · `Vanilla JavaScript` · Markdown renderer |
| Tooling | `Git` · `Python` · `Gmeek` · `GitHub Pages` |

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-signal-dark.svg?v=20261214d">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-signal-light.svg?v=20261214d">
    <img src="https://raw.githubusercontent.com/as13546/as13546/main/assets/section-signal-dark.svg?v=20261214d" width="100%" alt="联系入口">
  </picture>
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
