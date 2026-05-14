# 项目级 CLAUDE.md · AI推广图项目

> **作用**: 项目内所有 AI 编码工具（Claude Code / Cursor / Copilot）的统一规则文件
> **同步**: `.cursorrules` 同步副本(手动写双份) | `copilot-instructions.md` 引用本文件
> **依赖**: 产品宪法 v1 / PRD v3 / DESIGN.md
> **版本**: v1.1 / 2026-05-14
> **修订记录**:
> - v1.1 (2026-05-14, Osk 批准): §2 补 Server 栈 (Vercel Functions), §3 加 `api/` 顶级目录, §7 M7.1 明确 pipeline 在服务端 — 触发原因: W4 落地 Agent pipeline 时发现 W2 锁栈漏了后端层

---

## 0 · 元规则

```
M0.1 If 任何代码决策与本文件冲突 → Then 本文件优先
M0.2 If 本文件未覆盖的场景 → Then 走 §12 协作规则
M0.3 If 与产品宪法/PRD/DESIGN.md 冲突 → Then 上层文档优先, 本文件需修订
M0.4 修订权: 仅 Osk, 修订后版本号+0.1
```

## 1 · 项目身份

- 项目: 小奥交付工厂 POC1 · AI推广图项目
- 周期: 10周 (W1-W10)
- 北极星: 已交付的 501行 React 原型
- 边界: 严格按产品宪法 §3.A/B/C 三档清单

## 2 · 技术栈（W2 锁定，禁止擅改）

```
Framework:    Vue 3.4+ (Composition API + <script setup>)
Build:        Vite 5+
Language:     TypeScript strict mode
Style:        Tailwind CSS 3.4+ (映射 DESIGN.md Token)
State:        Pinia 2.1+
Router:       Vue Router 4
HTTP:         Fetch API (POC不引入 axios)
Server:       Vercel Functions (Node 22, ESM)  · W4 v1.1 补充
Storybook:    Storybook 8+ for Vue
Test:         Vitest (单测) + Playwright (E2E + 视觉回归)
Lint:         ESLint + Prettier + Vue官方插件
AI SDK:       OpenAI-compatible SDK 调用 DeepSeek API · 仅服务端调用 (M7.5)
```

**禁止引入**:
- ❌ jQuery / Lodash 全量 / Moment.js
- ❌ Element Plus / Ant Design Vue 整库（按需用组件即可,优先自建）
- ❌ axios（POC不必要）
- ❌ Pinia 之外的状态库（Vuex / Zustand）
- ❌ Sass / Less（Tailwind + CSS Vars 已够）

```
M2.1 If 想引入新依赖 → Then 必须 Osk 批准, 在 PR 描述写明理由
M2.2 If 已锁定的版本号要升级 → Then 仅 patch 版本可自动升, minor/major 必须 Osk 批准
```

## 3 · 文件结构（W4 v1.1 修订）

```
api/                         # W4 v1.1: Vercel Functions (Node 22, 服务端代理)
├── agents/
│   ├── pipeline.ts          # POST /api/agents/pipeline · 主串行链入口 (M7.1)
│   ├── a1-scenes.ts         # 评论 → 场景标签
│   ├── a2-elements.ts       # 场景 → 视觉元素 chips
│   ├── a3-strategy.ts       # 场景+品牌调性 → 策略要点
│   ├── a4-prompt.ts         # 策略 → 生图 Prompt
│   ├── a5-compliance.ts     # Prompt/结果 → 过滤违规
│   └── _client.ts           # DeepSeek 客户端 (下划线前缀 = Vercel 不暴露为端点)
└── _lib/                    # 服务端共享工具
    ├── trace.ts             # 服务端 trace 日志
    ├── safeHtml.ts          # 输出转义
    └── nanoid.ts            # traceId 生成

src/
├── tokens/                  # DTCG 格式 Token JSON (W3C 标准)
│   ├── primitive.json       # §2.1
│   ├── semantic.json        # §2.2
│   ├── component.json       # §2.3
│   └── index.ts             # 导出聚合
├── components/
│   ├── atoms/               # <Tag>, <Check>, <Button>...
│   ├── molecules/           # <StepBar>, <SearchSelect>...
│   ├── organisms/           # <PersonaProCard>, <PhaseTimeline>...
│   └── templates/           # <WizardModal>, <ResultGrid>
├── views/                   # 页面级
│   ├── HomeHero.vue
│   ├── TasksList.vue
│   ├── Wizard/              # 三步向导
│   │   ├── StepInput.vue
│   │   ├── StepPersona.vue
│   │   └── StepScene.vue
│   ├── Generating.vue       # 4-Phase 可视化
│   └── Results.vue
├── composables/             # Vue 3 hooks
│   ├── useTasks.ts
│   ├── useWizard.ts
│   └── useTrace.ts          # QB8 trace
├── stores/                  # Pinia
│   ├── tasks.ts
│   ├── wizard.ts
│   └── insights.ts          # AI洞察 (W7+)
├── agents/                  # 前端调用层 (W4 v1.1: 主体迁至 api/agents/)
│   └── client.ts            # 调 POST /api/agents/pipeline 的薄封装
│                            # W7+ 的 a6/a7/a8 同样在 api/agents/ 下实现, 前端仍只走 client.ts
├── mocks/                   # Mock 数据 JSON
│   ├── products.json
│   ├── personas.json
│   ├── scenes.json
│   └── images.json
├── utils/
│   ├── trace.ts             # trace 日志工具
│   ├── safeHtml.ts          # XSS 转义
│   └── nanoid.ts
├── types/
│   ├── api.ts               # Agent 输入输出类型
│   ├── domain.ts            # 产品/人群/场景等
│   └── trace.ts
├── App.vue
└── main.ts
```

```
M3.1 If 新建文件 → Then 必须按上述结构归位
M3.2 If 找不到归位 → Then 走 §12 协作规则, 不擅自新建顶级目录
```

## 4 · Design Token 强制规则（最关键）

```
M4.1 If 写颜色/字号/间距/圆角/阴影 → Then 必须引用 src/tokens/
M4.2 违规示例:  style={{color: "#a78bfa"}}        ← ❌ PR 拒绝
     合规示例:  style={{color: tokens.brand.primary}}  ← ✅
M4.3 Tailwind class 也必须用配置好的 token class:
     ❌ <div class="text-[#a78bfa]">
     ✅ <div class="text-brand-primary">
M4.4 CI 验证 (W2末必上):
     grep -rE "#[0-9a-fA-F]{6}" src/ --include="*.vue" --include="*.ts"
     必须仅返回 src/tokens/*.json
M4.5 If Token 不够用 → Then 在 DESIGN.md §2 加新 Token, 再用
```

## 5 · 组件规则

```
M5.1 命名:
     - 文件: PascalCase.vue (例: PersonaProCard.vue)
     - 组件: 与文件名一致
     - props: camelCase

M5.2 文件大小:
     - 单 .vue 文件 ≤ 200 行
     - 超过 200 → 拆子组件 或 拆 composable
     - 例外: 顶层 view 可放宽到 300 行

M5.3 模板风格:
     - 必须 <script setup lang="ts">
     - 禁止 Options API
     - 禁止 mixin

M5.4 Props 类型:
     - 必须 defineProps<{...}>() 带类型
     - 禁止 defineProps({ foo: String })
     - 默认值用 withDefaults

M5.5 Storybook:
     - W3-W5: 原子/分子组件必须有 story
     - W7+: 所有组件必须有 story
     - story 文件: ComponentName.stories.ts

M5.6 If 复制粘贴 UI 模式 ≥ 2 次 → Then 必须抽组件
M5.7 If 组件被多个页面引用 → Then 必须在 Storybook 有 story
```

## 6 · TypeScript 类型安全（QB1 红线）

```
M6.1 tsconfig.json: strict: true 不可关
M6.2 0 个 any:
     - 例外区: Agent 返回边界（必须立即转换为 typed）
     - 检测: grep ": any" src/ 必须为空
M6.3 所有 API/Agent 调用必须有 input/output 类型 (types/api.ts)
M6.4 useFoo composable 必须有显式返回类型
M6.5 If 类型推断不出来 → Then 必须显式标注, 不允许默认 any
M6.6 CI: tsc --noEmit 必须 0 错误
```

## 7 · Agent 调用规则（QB8 红线）

```
M7.1 所有 Agent 调用必须经 api/agents/pipeline.ts (服务端) 入口, 禁止散点调用
     前端: src/agents/client.ts → POST /api/agents/pipeline → 服务端串行 A1-A5 (W4 v1.1)
M7.2 每次调用必须:
     - 生成 traceId (nanoid)
     - 记录 input/output/latency/status
     - 失败重试 1 次 (指数退避 1s/2s)
     - 超时 30s (Phase 1-4 各自独立超时)

M7.3 Trace 日志结构:
     {
       traceId: string,
       step: "A1" | "A2" | "A3" | "A4" | "A5" | ...,
       input: object,
       output: object,
       latencyMs: number,
       status: "success" | "retry" | "failed",
       error?: string
     }

M7.4 PII 处理:
     - input 中含用户文本 → 写入 trace 前过 sanitize (去除 email/phone)

M7.5 DeepSeek API 调用:
     - URL: https://api.deepseek.com/v1
     - 模型: deepseek-chat (=V3.2)
     - 温度: 0.3 (创意生成) / 0.0 (合规审核)
     - 最大 token: 2048
     - API key: 仅服务端 .env (前端不可见)

M7.6 If 真实图像 API (W10验证) → Then 同样规则适用, 加超时 60s
```

## 8 · Mock 数据规则

```
M8.1 全部 JSON, 放 src/mocks/
M8.2 命名: mock{Domain}.json (mockProducts.json, mockPersonas.json...)
M8.3 接口设计 (关键):
     - 所有 mock 调用必须经 agents/client.ts 路由
     - 环境变量 USE_MOCK=true/false 控制
     - 切换真实数据时只改一处

M8.4 数据真实度:
     - 必须基于真实电商语料 (不要 lorem ipsum)
     - 人群/场景数据可参考 §PRD v3 §5

M8.5 Mock 延迟模拟:
     - 短任务: 500-1500ms
     - 长任务: 2000-5000ms
     - 不要 0ms 立即返回 (UI 动效会失真)
```

## 9 · 安全规则（QB4 红线）

```
M9.1 用户输入 → 必须 sanitize (utils/safeHtml.ts)
M9.2 Agent 输出 → 渲染到 HTML 前必须经合规审核 (A5 必须跑)
M9.3 API key:
     - 前端 .env: VITE_PUBLIC_* (公开)
     - 服务端 .env: 私密, 不带 VITE_ 前缀
     - 提交前 git diff 检查 .env 不在 staged 中
M9.4 第三方图片 (Unsplash): 只用 https://images.unsplash.com/
M9.5 If 看到 console.log / debugger / TODO 进 production → Then 必须移除
M9.6 错误信息: 给用户的是友好文案, trace 里是详细错误
```

## 10 · 测试规则

```
M10.1 单元测试 (Vitest):
      - utils/ 必须 100% 覆盖
      - composables/ 核心逻辑必须测
      - components/ 可选 (W7+ 高级组件必测)

M10.2 E2E (Playwright):
      - W6 末: 3 屏各 1 个 happy path
      - W9 末: 含异常路径 (Agent 失败 / 超时)

M10.3 视觉回归 (Playwright snapshots):
      - W6 末: Wizard/Generating/Results 三屏基线
      - 像素阈值: 0.1% diff 触发 alert

M10.4 If CI 测试失败 → Then 不许 merge
```

## 11 · Git 规则

```
M11.1 分支:
      - main:        受保护, 只允许 PR merge
      - dev:         主开发分支
      - feat/xxx:    新功能
      - fix/xxx:     bug
      - refactor/xxx 重构

M11.2 Commit 风格 (Conventional Commits):
      feat(scope): subject
      fix(scope): subject
      docs(scope): subject
      refactor(scope): subject
      test(scope): subject
      chore(scope): subject

M11.3 PR 模板必填:
      - 关联宪法/PRD/DESIGN 条款编号
      - 类型检查 ✅
      - lint ✅
      - 单测 ✅
      - 自测说明

M11.4 If 改动涉及 token / 组件命名 → Then PR 描述必须列出 BREAKING
```

## 12 · AI 编码协作规则（最关键）

```
M12.1 AI 编辑代码:
      - 必须在 PR/diff 中可见
      - 禁止 commit 中带 "AI generated" 描述, 用 Conventional Commits 即可
      - AI 修改超过 100 行的 commit 必须人工 review

M12.2 AI 行为边界:
      ✅ AI 可以: 实现新组件 / 重构 / 写测试 / 改 mock
      ⚠️ AI 必须问: 改宪法/PRD/DESIGN.md / 加新依赖 / 改 tokens / 加新顶级目录
      ❌ AI 不可: 改 .env / 改 git config / 改 CI 配置 / 删 git 历史

M12.3 AI 不确定时:
      - 必须问 Osk, 不允许 "我猜测...因此..."
      - 必须给 ≥ 2 个选项, 不允许直接执行
      - 引用具体条款 (本文件/宪法/PRD/DESIGN)

M12.4 AI 之间协作:
      - Claude Code / Cursor / Copilot 都读本文件
      - 出现冲突时 Claude Code 优先 (主对话层)

M12.5 If AI 想破规 → Then 必须先在对话中明确告知 Osk, 等批准
M12.6 If Osk 想破规 → Then AI 必须直接说出来, 见宪法 G6.4
```

## 13 · 反模式黑名单（绝对不要做）

```
❌ R13.1  Hardcode 颜色/字号/间距 (违反 M4)
❌ R13.2  any 滥用 (违反 M6.2)
❌ R13.3  console.log/debugger 留生产 (违反 M9.5)
❌ R13.4  TODO 不带 issue 编号
❌ R13.5  注释超过 3 行 (除非是 §11 PR 描述)
❌ R13.6  Vue 单文件 > 300 行
❌ R13.7  Props drilling > 3 层 (用 Pinia)
❌ R13.8  复制粘贴 UI 模式 ≥ 2 次不抽组件 (违反 M5.6)
❌ R13.9  setup option style / mixin / Options API
❌ R13.10 在前端硬编码 API key
❌ R13.11 直接修改 node_modules
❌ R13.12 git push --force 到 main/dev
❌ R13.13 跳过 type check 提交 (--no-verify)
❌ R13.14 单一 commit 超过 500 行 (拆分)
❌ R13.15 Agent 调用不经 pipeline (违反 M7.1)
❌ R13.16 Mock 数据用 lorem ipsum / 假名 (违反 M8.4)
❌ R13.17 引入"等价物已有"的依赖 (违反 M2.2)
❌ R13.18 改宪法/PRD/DESIGN 不走修订流程
```

---

## 附录 A · 与上层文档的引用关系

```
产品宪法 v1   ──── 定义 "做什么 / 不做什么" (业务边界)
     │
     ▼
PRD v3        ──── 定义 "怎么做 / 多少时间" (产品规格)
     │
     ▼
DESIGN.md     ──── 定义 "长什么样 / 用什么 Token" (设计系统)
     │
     ▼
CLAUDE.md     ──── 定义 "代码必须遵守什么" (本文件)
(.cursorrules)
```

## 附录 B · W2 落地核对清单

W2 末必须完成（按本文件验证）:
- [ ] Vue + Vite + TS strict 项目初始化
- [ ] Tailwind 配置映射 DESIGN.md §2 Token
- [ ] src/tokens/*.json 生成（DTCG 格式）
- [ ] 文件结构按 §3 创建（空目录占位即可）
- [ ] ESLint + Prettier 配置
- [ ] Storybook for Vue 8 初始化
- [ ] Vitest + Playwright 配置
- [ ] .env.example 含 USE_MOCK / DEEPSEEK_API_KEY
- [ ] README 含 setup 步骤
- [ ] `.cursorrules` 软链到本文件
- [ ] CI 工作流（type check + lint + 视觉回归占位）
- [ ] 1-2 个原子组件试转译（验证 React→Vue 工序）

## 附录 C · 与外部 SOTA 的对应

- **W3C DTCG Tokens**: §4 强制使用
- **GitHub Spec Kit Constitution**: §0-1 元规则
- **Kiro Hooks**: §11 git hooks 触发自动化（W2 末实现）
- **BMAD-METHOD 多Agent**: §7 pipeline 串行链
- **Brad Frost 原则**: §13.8 复用红线（"AI放大设计系统缺陷"防御）
