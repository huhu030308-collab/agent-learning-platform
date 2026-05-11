# PRD: Agent 开发学习助手（VS Code 扩展）

## 1. 概述

**Agent 开发学习助手** 是一个 VS Code 扩展插件，帮助开发者系统地学习 AI Agent 应用开发。产品深度参考 [Hello-Agents 教程](https://github.com/datawhalechina/hello-agents)（Datawhale 社区）的知识体系与学习路径，以「结构化课程 + AI 对话答疑 + 项目实战」三位一体的方式，引导用户从基础概念出发，历经经典范式、自研框架、高级知识（Memory/RAG/MCP/Agentic RL/评估），最终完成综合案例与毕业设计。

目标用户是具备 Python 基础、想系统学习 AI Native Agent 开发的开发者。

核心 AI 引擎使用 **DeepSeek V4** 模型（通过 OpenAI 兼容 API），利用其 1M 上下文窗口和低成本优势，实现高质量、实时的教学内容生成。

## 2. 目标

- 提供与 Hello-Agents 教程对齐的系统化学习路径，覆盖从概念到落地的完整知识体系
- 用 DeepSeek V4 模型实时生成教学内容，保持内容新鲜度
- 每个知识模块配套可运行的代码示例（本地运行）
- 每部分设置项目实战练习，体现 "Less is More" 渐进式构建理念
- 支持对话式答疑，在 VS Code 中随时提问
- MVP 阶段不内置代码运行环境，用户在本地运行示例代码
- 融入真实 Agent 开发最佳实践与常见坑点，避免学习者重蹈覆辙

## 3. 学习路径（对齐 Hello-Agents 教程五部分 16 章）

### 整体路径图

```
第一部分：基础 (Ch1-3)          第二部分：构建 (Ch4-7)          第三部分：高级知识 (Ch8-12)
┌─────────────────────┐  ┌─────────────────────────┐  ┌─────────────────────────────┐
│ Ch1  初识智能体      │  │ Ch4  经典范式构建 (手写)  │  │ Ch8  记忆与检索 (Memory/RAG) │
│ Ch2  智能体发展史    │  │ Ch5  低代码平台搭建       │  │ Ch9  上下文工程              │
│ Ch3  大语言模型基础   │  │ Ch6  主流框架开发实践     │  │ Ch10 智能体通信协议 (MCP等)   │
│                      │  │ Ch7  构建你的Agent框架    │  │ Ch11 Agentic-RL 训练         │
│                      │  │         ↓                │  │ Ch12 智能体性能评估           │
│                      │  │   [自研 HelloAgents 框架] │  │                              │
└─────────────────────┘  └─────────────────────────┘  └─────────────────────────────┘
                                                                    ↓
第四部分：综合案例 (Ch13-15)         第五部分：毕业设计 (Ch16)
┌─────────────────────────────┐  ┌─────────────────────────────┐
│ Ch13  智能旅行助手 (MCP实战) │  │ Ch16  构建完整多智能体应用   │
│ Ch14  自动化深度研究智能体   │  │        (自主选题 + AI 辅助)  │
│ Ch15  构建赛博小镇           │  └─────────────────────────────┘
└─────────────────────────────┘
```

### 详细章节大纲

**第一部分：智能体与语言模型基础**

| 章节 | 核心知识点 | 代码实践 |
|------|-----------|----------|
| Ch1 初识智能体 | Agent 定义、类型（反应式/认知式/协作式）、经典范式概览、Agent vs 传统程序 vs 工作流、应用场景全景 | 无（纯理论） |
| Ch2 智能体发展史 | 符号主义→反应式→混合式→LLM 驱动的演进、关键里程碑、技术趋势 | 无（纯理论） |
| Ch3 大语言模型基础 | Transformer 架构核心、Prompt Engineering、主流 LLM 对比、LLM 的能力与局限（幻觉/推理边界） | LLM API 调用 + 流式输出 |

**第二部分：构建你的大语言模型智能体**

| 章节 | 核心知识点 | 代码实践 |
|------|-----------|----------|
| Ch4 经典范式构建 | ReAct（边想边做）、Plan-and-Solve（先计划后执行）、Reflection（自我反思优化）三种范式的原理与手写实现 | 手写 ReAct/PlanSolve/Reflection Agent |
| Ch5 低代码平台搭建 | Coze、Dify、n8n 等低代码 Agent 平台对比与实践 | 平台实操（截图引导） |
| Ch6 主流框架开发实践 | AutoGen、AgentScope、LangGraph 等框架的核心 API 与使用模式 | 框架 API 调用示例 |
| Ch7 构建你的 Agent 框架 | HelloAgents 框架设计哲学（轻量级/渐进式/万物皆工具）、分层架构（core/agents/tools/context）、版本迭代策略 | **自研 HelloAgents 框架 v0.1-v1.0** |

**第三部分：高级知识扩展**

| 章节 | 核心知识点 | 代码实践 |
|------|-----------|----------|
| Ch8 记忆与检索 | 人类记忆启发（感觉/工作/长期记忆）、Memory 系统设计、RAG 原理（Embedding/向量数据库/检索流程）、LlamaIndex 集成 | 构建 Memory 模块 + RAG Pipeline |
| Ch9 上下文工程 | 上下文窗口管理、HistoryManager、TokenCounter、ObservationTruncator、渐进式披露（Progressive Disclosure） | 实现上下文管理器 |
| Ch10 智能体通信协议 | MCP（Agent↔Tool）、A2A（Agent↔Agent）、ANP（Agent Network）三种协议的对比与实践、MCP Server/Client 构建 | 构建 MCP Server + MCPTool 集成 |
| Ch11 Agentic-RL | SFT 到 GRPO 的训练全流程、RL 在 Agent 工具调用中的应用 | 训练流程代码 |
| Ch12 智能体性能评估 | 评估指标体系（工具调用准确率/任务完成率/效率）、主流 Benchmark（BFCL/τ-bench/SWE-bench）、评估框架设计 | 构建评估 Pipeline |

**第四部分：综合案例进阶**

| 章节 | 核心知识点 | 代码实践 |
|------|-----------|----------|
| Ch13 智能旅行助手 | MCP 多服务集成、多 Agent 协作编排、真实 API 调用（天气/地图/酒店） | **综合项目：旅行助手** |
| Ch14 自动化深度研究 | DeepResearch Agent 架构（搜索→分析→综合→报告）、多轮信息收集与验证 | **综合项目：深度研究 Agent** |
| Ch15 构建赛博小镇 | Agent 与游戏结合、社会动态模拟、多 Agent 自主交互 | **综合项目：赛博小镇仿真** |

**第五部分：毕业设计及未来展望**

| 章节 | 核心知识点 | 代码实践 |
|------|-----------|----------|
| Ch16 毕业设计 | 自主选题、需求分析→架构设计→编码实现→测试评估完整流程、AI 辅助开发 | **自主构建完整多智能体应用** |

### 社区扩展内容

参考 Hello-Agents 的 Extra-Chapter 和 Co-creation-projects，后期可扩展：
- Agent 面试题总结与解答
- Agent Skills vs MCP 深度对比解读
- GUI Agent 科普与实战
- Skill 写作最佳实践
- Agent 应用开发踩坑经验分享
- 社区共创项目（数据分析 Agent / 代码审查 Agent / 金融报告 Agent 等 20+ 实战案例）

## 4. 用户故事

### 第一阶段：基础架构（MVP）

### US-001: 学习路径导航与进度管理
**Description:** 作为学习者，我希望看到清晰的学习路径地图（五部分 16 章），展示各章节的依赖关系和完成进度。

**Acceptance Criteria:**
- [ ] 侧边栏树形展示五大部分、16 章节结构
- [ ] 每章标注状态（未开始/学习中/已完成）
- [ ] 显示当前所在章节与总体进度百分比
- [ ] 支持点击跳转到对应章节内容
- [ ] 进度持久化至 VS Code globalState
- [ ] Verify in VS Code 扩展开发环境

### US-002: 结构化课程内容展示
**Description:** 作为学习者，我希望每章展示结构化教学内容（概念讲解→代码示例→关键要点→本章小结），以便系统学习。

**Acceptance Criteria:**
- [ ] 每章固定结构：概念讲解 → 代码演示 → 关键要点 → 本章小结
- [ ] Markdown 渲染（含代码高亮、表格、列表、图片）
- [ ] 代码块有语法高亮和「复制」按钮
- [ ] 每章末尾有「提问讨论」和「下一章」按钮
- [ ] Verify in VS Code 扩展开发环境

### US-003: AI 对话学习助手
**Description:** 作为学习者，我希望随时向 AI 提问，获得针对当前章节的深入讲解和答疑。

**Acceptance Criteria:**
- [ ] 侧边栏提供 AI 对话面板（或分屏显示）
- [ ] 对话默认注入当前章节大纲 + 前文内容作为上下文
- [ ] 支持流式输出（SSE），使用 DeepSeek V4 模型
- [ ] 支持追问和深入探讨
- [ ] 回复支持 Markdown 渲染（含代码块）
- [ ] 同一学习会话内对话历史保留
- [ ] Verify in VS Code 扩展开发环境

### US-004: 代码示例浏览与复制
**Description:** 作为学习者，我希望每章的代码示例可方便查看和复制到本地运行。

**Acceptance Criteria:**
- [ ] 每个代码块有「复制」按钮
- [ ] 完整代码示例支持一键展开/收起
- [ ] 代码来源标注（对应 Hello-Agents 的 `code/chapterX/` 路径）
- [ ] 支持「在终端中运行」提示（引导用户本地执行）
- [ ] Verify in VS Code 扩展开发环境

### 第二阶段：项目实战

### US-005: 分步项目实战引导
**Description:** 作为学习者，我希望在关键章节能跟随 AI 引导，逐步完成一个真实的 Agent 项目。

**Acceptance Criteria:**
- [ ] 每部分末尾（共 5 个）有项目实战入口
- [ ] 项目实战模式分步骤：需求分析 → 架构设计 → 核心编码 → 测试验证 → 回顾总结
- [ ] AI 分步生成引导内容，用户确认后进入下一步
- [ ] 完整代码可一键复制
- [ ] 参考 Hello-Agents 综合案例（Ch13-15）和 Co-creation-projects
- [ ] Verify in VS Code 扩展开发环境

### US-006: 学习笔记与收藏
**Description:** 作为学习者，我希望标记和收藏重要的知识点和代码片段。

**Acceptance Criteria:**
- [ ] 选中文本后右键「添加到笔记」
- [ ] 侧边栏「我的笔记」面板，按章节分组
- [ ] 笔记数据本地持久化存储
- [ ] Verify in VS Code 扩展开发环境

### 第三阶段：扩展增强

### US-007: 自定义学习路径
**Description:** 作为有经验的学习者，我希望灵活选择章节，跳过已掌握的内容。

**Acceptance Criteria:**
- [ ] 不强制按线性顺序学习，可自由跳转
- [ ] 全局搜索章节内容
- [ ] 已完成章节支持重置进度
- [ ] Verify in VS Code 扩展开发环境

### US-008: 学习成果评估
**Description:** 作为学习者，我希望通过 AI 生成的测验检验学习效果。

**Acceptance Criteria:**
- [ ] 每部分末尾有 AI 生成的测验（选择题 + 简答题）
- [ ] AI 根据答题情况给出个性化学习建议
- [ ] 测验结果记录在学习进度中
- [ ] 参考 Ch12 的评估指标体系
- [ ] Verify in VS Code 扩展开发环境

## 5. 功能需求

### 核心功能

- FR-1: VS Code 侧边栏作为主交互界面，展示学习路径树
- FR-2: 课程内容由 DeepSeek V4 模型基于 `outline.json` 大纲实时生成
- FR-3: AI 对话面板支持 SSE 流式输出，首字节 < 3 秒
- FR-4: 16 章内容 + 5 个项目实战入口 + 社区扩展内容
- FR-5: 所有代码示例存储在 `examples/` 目录，用户可本地运行
- FR-6: 代码示例对齐 Hello-Agents 的 `code/` 目录结构
- FR-7: 学习进度通过 VS Code ExtensionContext.globalState 持久化
- FR-8: 支持浅色/深色主题，跟随 VS Code 主题
- FR-9: 课程大纲与 AI 内容生成分离 —— 大纲定义结构，AI 负责填充
- FR-10: AI 提供商使用 DeepSeek V4（通过 OpenAI 兼容 API），默认配置 `LLM_BASE_URL=https://api.deepseek.com`

### AI 内容生成策略

由于 AI 实时生成内容，需要以下机制保证质量：

| 机制 | 说明 |
|------|------|
| **结构化大纲约束** | `outline.json` 定义每章必须覆盖的知识点列表，AI 在此框架内生成内容 |
| **参考源码注入** | 每章生成时，将对应 Hello-Agents 源码片段注入 prompt 作为参考 |
| **分块生成** | 每章按「概念→代码→要点→小结」分 4 次请求生成，每次 prompt 更聚焦 |
| **模板约束** | AI 生成的内容必须遵循预定义的 Markdown 模板格式 |
| **缓存复用** | 生成的内容本地缓存，重复访问无需重新生成（除非用户主动刷新） |

## 6. 非目标 (Out of Scope)

- 不内置代码运行环境 — 用户本地运行
- 不提供在线沙箱 — MVP 不含云端执行
- 不包含视频/动画教学 — 纯文本 + 代码 + AI 对话
- 不支持多人协作学习 — 个人工具
- 不改写 Hello-Agents 教程 — 引用和参考，AI 生成内容有自己的表达
- 不包含付费/订阅 — 完全免费的开源扩展

## 7. 技术架构

### 项目结构

```
vscode-agent-learner/
├── src/
│   ├── extension.ts              # 扩展入口，注册侧边栏
│   ├── sidebar/
│   │   ├── provider.ts           # Sidebar Webview Provider
│   │   └── webview/              # Webview React 应用
│   │       ├── App.tsx
│   │       ├── components/
│   │       │   ├── LearningPath.tsx      # 学习路径树 (五部分16章)
│   │       │   ├── CourseContent.tsx     # 课程内容渲染
│   │       │   ├── ChatPanel.tsx         # AI 对话面板
│   │       │   ├── CodeBlock.tsx         # 代码块 (高亮+复制)
│   │       │   ├── ProjectGuide.tsx      # 项目实战引导
│   │       │   └── NotesPanel.tsx        # 笔记面板
│   │       ├── hooks/
│   │       │   ├── useLearningProgress.ts
│   │       │   ├── useChat.ts            # SSE 流式对话
│   │       │   └── useNotes.ts
│   │       └── styles/
│   ├── services/
│   │   ├── llm/
│   │   │   ├── deepseek.ts      # DeepSeek V4 API 适配器 (OpenAI 兼容)
│   │   │   ├── streaming.ts     # SSE 流式输出处理
│   │   │   └── prompt-templates.ts  # 内容生成 prompt 模板
│   │   ├── curriculum.ts         # 课程大纲加载与索引
│   │   ├── content-cache.ts      # AI 生成内容本地缓存
│   │   └── storage.ts            # VS Code 持久化封装
│   └── types/
│       └── index.ts
├── curriculum/
│   └── outline.json              # 16章完整大纲定义
├── examples/                     # 代码示例 (对齐 Hello-Agents code/ 目录)
│   ├── chapter4-react/
│   ├── chapter7-helloagents/
│   ├── chapter8-memory-rag/
│   ├── chapter10-mcp/
│   └── chapter13-travel-assistant/
├── package.json
└── README.md
```

### 技术选型

| 层面 | 选型 | 理由 |
|------|------|------|
| UI | VS Code Webview + React + TypeScript | VS Code 官方推荐扩展 UI 方案 |
| 消息通信 | Webview postMessage API | 扩展进程 ↔ Webview 通信 |
| LLM | DeepSeek V4 (OpenAI 兼容 API) | 1M 上下文、低成本、中文友好 |
| 流式输出 | ReadableStream + SSE | 提升对话体验 |
| 持久化 | VS Code ExtensionContext.globalState | VS Code 原生持久化方案 |
| 代码高亮 | Shiki | 与 VS Code 主题一致的语法高亮 |
| Markdown 渲染 | markdown-it + Shiki 插件 | 轻量、高性能 |

### DeepSeek V4 API 配置

```json
// 扩展默认 LLM 配置
{
  "llm": {
    "provider": "deepseek",
    "model": "deepseek-chat",
    "baseUrl": "https://api.deepseek.com",
    "apiKey": ""  // 用户首次使用时引导输入
  }
}
```

使用方式——用户首次安装扩展时弹出配置页，引导输入 DeepSeek API Key。也支持切换为其他 OpenAI 兼容服务。

## 8. 专业开发考量（基于 Agent 工程经验）

本节基于 Hello-Agents 社区 Extra09（Agent 应用开发踩坑经验）、Anthropic 官方 Agent 构建指南以及业界实践总结，这些考量直接转化为产品设计决策。

### 8.1 渐进式构建哲学：「先跑起来」

> *"Less is more——删库，推倒重来。奉行 Less is more 的原则，直接复用最基础的主干，把最短的链路先跑通。"* — Extra09 踩坑经验

**问题**: 新手 Agent 开发者的本能是堆砌复杂架构（多层 Memory、Multi-Agent、复杂上下文工程），结果不确定性叠加，系统越复杂越脆弱。

**产品设计体现**:
- 学习路径严格遵循 Hello-Agents 的渐进式版本迭代策略（v0.1→v1.0）
- Ch4 先手写最简单的 ReAct 循环，Ch7 才构建完整框架
- 每个项目实战采用「最小可行版本→逐步增强」的迭代模式
- AI 引导用户先跑通最短链路，再优化扩展

### 8.2 工具设计的 Goldilocks 区

> *"工具粒度太细，Agent 要调几十次才能完成一个简单操作；粒度太粗，工具变成一个难以控制的万能接口。"*

**问题**: 工具设计过细导致调用次数爆炸，过粗导致不可控。

**产品设计体现**:
- Ch7 (构建框架) 的工具系统章节，AI 需要讲授「工具粒度权衡」
- 正面案例：文件工具包含 read/write/edit 三个操作，粒度适中
- 反面案例：一个 `execute_any_command` 工具的危险性
- 代码示例体现 `ToolResponse` 协议的三种状态（SUCCESS/PARTIAL/ERROR）

### 8.3 提示词 = Agent 的控制面

> *"提示词不是魔法咒语，而是 Agent 的控制面——它定义了 Agent 的行为边界、决策流程和输出规范。"*

**问题**: 新手以为提示词越长越好，或者写一句「你是一个强大的 AI 助手」就完事。

**产品设计体现**:
- Ch3 包含 Prompt Engineering 核心原则
- Ch7 的 system prompt 设计作为重点专题
- AI 对话助手在用户提问「怎么写 prompt」时，给出结构化建议：
  - 角色定义 → 能力边界 → 工具使用规范 → 输出格式 → 安全约束
- 每个项目实战都包含 System Prompt 设计评审环节

### 8.4 上下文 = 注意力调度，不是内存容量

> *"上下文管理不是内存容量问题，而是注意力调度问题——决定 Agent 在每一步'看到'什么信息。"*

**问题**: 把所有信息塞进上下文窗口，以为 1M token 够用就随便放。

**产品设计体现**:
- Ch9 (上下文工程) 作为独立章节，讲授：
  - HistoryManager: 什么历史该保留，什么该裁剪
  - TokenCounter: 心中有数
  - ObservationTruncator: 工具返回结果太长时的截断策略
  - 渐进式披露（Progressive Disclosure）: 参考 Skills 的三层加载机制
- AI 内容生成采用分块策略，避免单次请求超长

### 8.5 可观测性：把黑盒变玻璃盒

> *"Agent 出错时，如果看不到它每一步'想了什么'和'做了什么'，排查基本是靠猜。"*

**问题**: Agent 系统最容易出现「不可诊断」问题——输出错误但不知道哪一步出错。

**产品设计体现**:
- Ch12 (评估) 前，先讲授可观测性基础
- AI 对话帮助用户在开发中插入 TraceLogger
- 项目实战引导中包含「调试技巧」专题
- 推荐记录：每步的 Thought、Tool Call 参数、Tool Response、最终重试次数

### 8.6 命令安全边界

> *"一次管道命令事故——我第一次看见'不可诊断'有多致命。"* — Extra09

**问题**: 给 Agent 过宽的执行权限（如 `default_shell_mode=True`），一条命令可能造成不可逆损害。

**产品设计体现**:
- 工具设计章节强调安全约束：
  - `confirm_dangerous`: 危险操作确认
  - `timeout`: 执行超时限制
  - `workspace`: 工作目录限制
- 新手引导警告：不要给 Agent root/sudo 权限
- 项目实战默认使用安全的工具配置模板

### 8.7 Skills 与 MCP 的互补设计

> *"Skills 是领域知识，告诉模型该如何做，本质上是高级 Prompt；MCP 对接外部工具和数据。"*

**产品设计体现**:
- Ch10 讲授 MCP 三种协议（MCP/A2A/ANP）时，同时澄清与 Skills 的关系
- 用类比：MCP = USB 驱动（连接），Skills = 操作手册（如何使用）
- 参考 Extra05 (Agent Skills 与 MCP 对比解读) 的内容，在课程中补充这部分

### 8.8 评估：先定义「好」，再优化

> *"评估的核心价值在于提供标准化的方法来衡量智能体的能力。"*

**问题**: 没有评估体系的 Agent 开发 = 凭感觉调参。

**产品设计体现**:
- Ch12 讲授评估方法前，先讲「为什么评估难」（输出不确定性、评估标准多样性、成本高昂）
- 覆盖主流 Benchmark：BFCL（工具调用）、τ-bench（任务完成）、SWE-bench（代码修复）
- AI 对话助手在用户做项目时提醒：「你准备怎么评估这个 Agent 的效果？」

### 8.9 常见踩坑清单（内置到 AI 助手的知识库）

AI 对话助手应预置以下「坑点库」，在用户提问相关问题时主动提醒：

| 坑点 | 触发场景 | 提醒内容 |
|------|----------|----------|
| 架构过度设计 | 用户说「我想加多层 Memory、Multi-Agent」 | 建议先跑通最短链路，再渐进式增加复杂度 |
| 管道命令风险 | 用户给 Agent 放开 shell 权限 | 警告 default_shell_mode 的危险性 |
| Token 费用爆炸 | 用户用超长 context 或复杂工具 Schema | 提醒估算 Token 消耗，建议裁剪策略 |
| 工具粒度失衡 | 用户设计"万能工具"或"超细粒度工具" | 给出 Goldilocks 区建议 |
| 无评估盲目优化 | 用户不断改 prompt 但没评估 | 提醒先建立评估基线 |
| 忽略安全约束 | 用户让 Agent 操作敏感文件/生产环境 | 警告隔离原则：先测试环境再生产 |

## 9. 成功指标

| 指标 | 目标 |
|------|------|
| 学习完成率 | 50% 启动学习的用户完成全部 16 章 |
| 学习时长 | 平均 4-6 周完成全部内容（每天 1-2 小时） |
| 项目产出 | 每个学习者至少完成 3 个项目实战（含毕业设计） |
| 独立开发能力 | 70% 完成者在毕业后能独立设计并实现简单 Agent 应用 |
| AI 对话响应 | SSE 首字节 < 3 秒，完整回复 < 15 秒 |
| 内容准确率 | AI 生成的代码示例中，> 90% 可在用户本地直接运行 |

## 10. 待解决问题

- **API Key 分发**: 安装时引导用户获取 DeepSeek API Key 还是内置共享 Key（限额）？
- **内容正确性校验**: 是否需要 AI 生成后自检（对比 Hello-Agents 教程原文）？
- **离线模式**: 是否支持预生成全部内容后离线学习？网络不佳场景常见
- **大纲更新**: Hello-Agents 教程更新后（例如新增章节），扩展的 outline.json 如何同步更新？
- **代码运行环境检测**: 扩展是否检测用户本地的 Python 环境和依赖安装状态？
- **多语言支持**: 首版仅中文，是否预留英文版本接口？
- **与 HelloAgents 框架的耦合**: 扩展是否内置安装 HelloAgents pip 包的引导流程？
- **社区贡献机制**: 是否允许用户贡献自己的学习笔记/项目到社区精选？
- **第 11 章 Agentic-RL 的深度**: RL 训练需要 GPU 资源，对新手门槛高。内容深度如何把握？是否可以标记为「可选进阶」？

## 11. MVP 开发计划

| Sprint | 内容 | 预计 |
|--------|------|------|
| Sprint 1 | VS Code 扩展骨架：侧边栏 + Webview + 基础 UI 框架 | 1 周 |
| Sprint 2 | `outline.json` 定义（16章大纲）+ DeepSeek V4 适配器 + Markdown 渲染 | 1 周 |
| Sprint 3 | AI 对话面板 + SSE 流式输出 + 章节上下文注入 | 1 周 |
| Sprint 4 | 第一部分（Ch1-3）内容生成模板 + 代码示例展示与复制 | 1 周 |
| Sprint 5 | 第二部分（Ch4-7）内容生成模板 + 项目实战引导模式 | 1 周 |
| Sprint 6 | 第三部分（Ch8-12）内容生成模板 + 学习进度持久化 | 1 周 |
| Sprint 7 | 第四、五部分 + 笔记收藏 + 测验评估 | 1 周 |
| Sprint 8 | 踩坑知识库集成到 AI 助手 + 测试 + 发布 VS Code Marketplace | 1 周 |

---

## 12. 补充需求（基于项目反思）

### 12.1 代码示例可运行化

**现状问题**: AI 生成的代码仅以 Markdown 代码块展示，用户需手动复制粘贴到本地文件才能运行，体验割裂。

**目标**: 让每章的示例代码在 VS Code 中可一键运行。

**方案**:

| 子功能 | 说明 |
|--------|------|
| 代码块「复制到终端」按钮 | 将代码复制到 VS Code 集成终端并自动执行 |
| 「保存为文件并打开」按钮 | 将代码保存为 `.py` 文件，在编辑器中打开供用户查看和运行 |
| 配套示例文件目录 | 为每章提供预置的 `examples/chapterX/` 完整示例文件，用户可直接打开运行 |
| Python 环境检测 | 扩展检测本地 Python 是否安装、依赖是否齐全，给出安装提示 |

### 12.2 课程内容参考源增强

**现状问题**: AI 生成课程内容时仅依据大纲（`knowledgePoints`），未真正引用 Hello-Agents 教程原文。生成内容可能不够准确，也缺少教程的深度和实践指导。

**目标**: 让 AI 生成的内容能真正参考 Hello-Agents 教程原文，提升准确性和深度。

**方案**:

| 子功能 | 说明 |
|--------|------|
| 教程原文注入 | 将 Hello-Agents 各章节关键内容嵌入 prompt 作为参考素材，AI 在此基础上生成 |
| 内容质量标记 | 课程内容标注「AI 生成基于 Hello-Agents ChX」，用户知道信息来源 |
| 对比模式 | 用户可切换查看「AI 精简版」和「教程原文摘要」，对比学习 |
| 多源支持 | 后续支持注入其他教程/文档作为参考源 |

### 12.3 自定义学习路径与教程支持

**现状问题**: `curriculum/outline.json` 写死在项目中，学习路径完全固定为 Hello-Agents 教程。用户无法加载自己的大纲或社区共创的课程。

**目标**: 从「Hello-Agents 专用工具」升级为「通用 Agent 学习平台」。

**方案**:

| 子功能 | 说明 |
|--------|------|
| 加载自定义大纲 | 用户可将自定义 `outline.json` 拖入或指定路径，替换当前学习路径 |
| 课程包管理 | 支持「官方课程」+「社区课程」+「我的课程」多套大纲切换 |
| 大纲编辑器 | 提供简易的 UI 编辑器，用户在 VS Code 中直接编辑大纲 JSON |
| 课程导出分享 | 将自定义大纲 + 笔记 + 进度打包导出，分享给其他人 |
| 社区市场 | 后续支持在线课程市场，浏览和安装他人发布的课程包 |

### 12.4 实施优先级建议

| 优先级 | 需求 | 理由 |
|--------|------|------|
| P0 | 12.1 代码可运行化 | 直接影响学习体验，用户最大痛点 |
| P1 | 12.2 内容参考源增强 | 内容质量是产品的核心价值 |
| P2 | 12.3 自定义学习路径 | 扩展产品的适用范围，但依赖 12.2 的内容质量基础 |
