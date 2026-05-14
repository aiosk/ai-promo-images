# AI 推广图项目

> **承接**: 小奥交付工厂 POC1
> **目标**: 评论数据驱动的电商推广图生成工具(内部用)
> **技术**: Vue 3 + Vite + TypeScript + Tailwind + DeepSeek

## 文档体系 (SOTA Spec-Driven 四件套)

```
CONSTITUTION.md  ← 产品宪法 v1 (做什么/不做什么的业务边界)
PRD.md           ← PRD v3 (怎么做/多少时间的产品规格)
DESIGN.md        ← 设计系统 (长什么样/用什么 Token)
CLAUDE.md        ← 编码规则 (AI/人写代码必须遵守)
.cursorrules     ← 等同 CLAUDE.md (Cursor IDE 用)
```

**改代码前必读 CLAUDE.md**, 改产品方向前必读 CONSTITUTION.md

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 复制 env 模板
cp .env.example .env

# 3. 启动开发服务器
npm run dev
# 浏览器打开 http://localhost:5173

# 4. 类型检查
npm run type-check

# 5. 构建
npm run build
```

## 项目结构

详见 `CLAUDE.md §3`。核心:

```
src/
├── tokens/          # DTCG 格式 Design Token (W3C 标准)
├── components/
│   ├── atoms/       # <Tag>, <Check>, <Button>...
│   ├── molecules/   # <StepBar>, <SearchSelect>...
│   ├── organisms/   # <PersonaProCard>, <PhaseTimeline>...
│   └── templates/   # <WizardModal>, <ResultGrid>
├── views/           # 页面级
├── composables/     # Vue 3 hooks
├── stores/          # Pinia
├── agents/          # 5+3 AI Agent 实现
├── mocks/           # Mock 数据
└── types/           # TypeScript 类型
```

## 10 周路线图

| 周次 | 里程碑 |
|------|--------|
| W1 ✅ | 原型 v1 + PRD v2 + R1-R4 决策 |
| **W2 (当前)** | **四件套文档 + Vue 骨架** |
| W3-W5 | 三步向导 + 4-Phase 生成 + 结果展示 (§3.A 必做) |
| W6 | 硬 checkpoint: MVP 可运行 |
| W7-W9 | AI 洞察 + 任务管理 + 验证 (§3.B 可做) |
| W10 | 部署上线 + 复盘 + Memory 沉淀 |

## 当前 W2 进度

- [x] 产品宪法 v1
- [x] PRD v3
- [x] DESIGN.md
- [x] CLAUDE.md (项目级编码规则)
- [x] Vue 3 + Vite + TS strict 骨架
- [x] Tailwind 映射 DESIGN.md Token
- [x] DTCG 格式 Token 文件
- [x] 试转译 2 个原子组件 (Tag / Check)
- [ ] npm install (run setup)
- [ ] ESLint + Prettier 配置
- [ ] Storybook 初始化
- [ ] Vitest + Playwright 配置
- [ ] CI 工作流
