# DESIGN.md · 设计系统规范

> **项目**: 小奥交付工厂 POC1 · AI推广图项目
> **版本**: v1.0 (从原型 v1 抽取)
> **标准**: W3C DTCG Design Tokens Format Module
> **日期**: 2026-05-13

---

## §1 设计原则

1. **暗色优先** (Dark-mode first, 整体氛围 #0a0c1a 深底)
2. **紫金双主色** (智能感+奢华感)
3. **极小字号** (信息密度优先, 7-12px 为主)
4. **玻璃质感** (低透明+blur, 现代AI工具感)
5. **动效轻量** (transition 200-500ms, 不喧宾夺主)
6. **基准参照**: Linear / Vercel / Notion AI

## §2 Design Token 三层架构 (W3C DTCG)

### 2.1 Primitive Tokens (原始值)

#### Color · Brand

| Token | Value | 用途 |
|-------|-------|------|
| `color.purple.50` | `#a78bfa` | 主品牌色 |
| `color.purple.60` | `#7c3aed` | CTA渐变深 |
| `color.purple.40` | `rgba(167,139,250,0.06)` | 透明背景 |
| `color.purple.30` | `rgba(167,139,250,0.15)` | 透明边框 |
| `color.gold.50` | `#d4af37` | 高潜/AI生成 |
| `color.gold.60` | `#b45309` | 金深 |
| `color.green.50` | `#10b981` | 成功/CTA末 |
| `color.green.60` | `#059669` | 绿深 |
| `color.green.40` | `#a7f3d0` | narrative斜体 |
| `color.blue.50` | `#6366f1` | Phase1色 |
| `color.orange.50` | `#f59e0b` | 警告 |
| `color.red.50` | `#ff4444` | 眼动热图(W10后) |

#### Color · Foreground (文字色阶)

| Token | Value | 用途 |
|-------|-------|------|
| `color.fg.100` | `#eef0f6` | 主文字白 |
| `color.fg.80` | `#c4c8d8` | 次文字白 |
| `color.fg.60` | `#8890a8` | 弱灰 |
| `color.fg.40` | `#555d78` | 弱灰2 |
| `color.fg.20` | `#3a3f54` | 最弱 |

#### Color · Background

| Token | Value | 用途 |
|-------|-------|------|
| `color.bg.0` | `#0a0c1a` | 页面底 |
| `color.bg.10` | `#0e101e` | modal底 |
| `color.bg.20` | `#141629` | 下拉 |
| `color.bg.glass` | `rgba(255,255,255,0.015~0.06)` | 卡片层级 |
| `color.bg.overlay` | `rgba(6,8,18,0.6) + blur(8px)` | 遮罩 |

#### Typography

| Token | Value |
|-------|-------|
| `font.family.latin` | `"Plus Jakarta Sans"` |
| `font.family.cjk` | `"PingFang SC", "Noto Sans SC"` |
| `font.size.7` ~ `font.size.28` | 7/8/9/10/11/12/13/14/20/22/28 px |
| `font.weight.normal` | 400 |
| `font.weight.medium` | 500 |
| `font.weight.semibold` | 600 |
| `font.weight.bold` | 700 |
| `font.weight.heavy` | 800 |
| `font.weight.black` | 900 |

#### Radius

| Token | Value | Tailwind |
|-------|-------|----------|
| `radius.sm` | 4px | `rounded` |
| `radius.md` | 6px | `rounded-md` |
| `radius.lg` | 8px | `rounded-lg` |
| `radius.xl` | 12px | `rounded-xl` |
| `radius.2xl` | 16px | `rounded-2xl` |
| `radius.full` | 9999px | `rounded-full` |

#### Spacing

| Token | Value |
|-------|-------|
| `space.1` | 4px |
| `space.1.5` | 6px |
| `space.2` | 8px |
| `space.2.5` | 10px |
| `space.3` | 12px |
| `space.4` | 16px |
| `space.5` | 20px |
| `space.6` | 24px |

#### Shadow

| Token | Value | 用途 |
|-------|-------|------|
| `shadow.modal` | `0 32px 80px rgba(0,0,0,0.5)` | 模态 |
| `shadow.cta` | `0 8px 32px rgba(124,58,237,0.3)` | 主CTA |
| `shadow.card` | `0 4px 16px rgba(0,0,0,0.2)` | 结果卡 |
| `shadow.tip` | `0 12px 40px rgba(0,0,0,0.5) + blur(16px)` | hover预览 |

#### Motion

| Token | Value |
|-------|-------|
| `ease.out` | `cubic-bezier(0.16,1,0.3,1)` |
| `duration.fast` | 180ms |
| `duration.normal` | 200ms |
| `duration.slow` | 500ms |

### 2.2 Semantic Tokens (语义层)

```
brand.primary:        {color.purple.50}
brand.primary.deep:   {color.purple.60}
brand.gradient.cta:   linear-gradient(135deg, {color.purple.60}, {color.purple.50})
brand.gradient.gen:   linear-gradient(135deg, {color.green.60}, {color.green.50})
brand.gradient.shimmer: linear-gradient(90deg, #7c3aed, #a78bfa, #d4af37, #10b981)

status.ai:            {color.purple.50}
status.high-potential:{color.gold.50}
status.generating:    {color.gold.50}
status.completed:     {color.green.50}
status.warning:       {color.orange.50}

surface.page:         {color.bg.0}
surface.modal:        {color.bg.10}
surface.card:         {color.bg.glass}
surface.elevated:     rgba(255,255,255,0.02)
surface.overlay:      {color.bg.overlay}

border.default:       rgba(255,255,255,0.04)
border.active:        rgba(167,139,250,0.25)
border.subtle:        rgba(255,255,255,0.015)

text.primary:         {color.fg.100}
text.secondary:       {color.fg.80}
text.tertiary:        {color.fg.60}
text.disabled:        {color.fg.40}
text.brand:           {color.purple.50}
text.ai:              {color.purple.50}
text.success:         {color.green.50}
```

### 2.3 Component Tokens (组件级, 仅举例)

```
button.cta.bg:           {brand.gradient.cta}
button.cta.shadow:       {shadow.cta}
button.cta.text:         #ffffff
button.cta.radius:       {radius.2xl}
button.cta.padding:      {space.5} {space.6}

check.size:              16px
check.border.unchecked:  {color.fg.40}
check.bg.checked:        {brand.primary}

tag.padding:             {space.1.5} {space.1.5}
tag.radius:              {radius.md}
tag.font.size:           {font.size.9}
```

## §3 字号体系

- **Hero/二级标题**: 20-22px (`font.size.20-22`)
- **区块标题**: 12-13px (`font.size.12-13`)
- **正文**: 10-11px (`font.size.10-11`)
- **标签/Caption**: 8-9px (`font.size.8-9`)
- **极小标注**: 7px (`font.size.7`)

> **注**: 极小字号是产品特征,提升信息密度,不要妥协放大

## §4 组件清单 (从原型抽取, W2-W5 必建)

### 4.1 原子组件 (W3 必做)

| 组件 | 用途 |
|------|------|
| `<Tag color bg>` | 小标签 |
| `<Check checked color>` | 勾选框 |
| `<Button variant>` | 按钮(primary/secondary/ghost) |
| `<Input>` | 文本输入 |
| `<Textarea>` | 多行输入 |
| `<ProgressBar>` | 进度条(线性) |
| `<ProgressRing>` | 圆形进度 |
| `<Avatar/Thumb>` | 缩略图 |
| `<ChipStat>` | 数字+图标的chip |

### 4.2 分子组件 (W3-W4 必做)

| 组件 | 用途 |
|------|------|
| `<StepBar steps current>` | 步骤条 |
| `<SearchSelect options>` | 搜索下拉 |
| `<ChannelButton icon label>` | 渠道按钮 |
| `<PersonaBaseCard label checked>` | 基础人群卡 |
| `<SceneCardCollapsed/Expanded>` | 场景卡(折叠/展开) |
| `<PhaseStep item state>` | 单步Phase |
| `<ResultImageCard hover-actions>` | 结果图卡 |

### 4.3 有机组件 (W4-W5 必做)

| 组件 | 用途 |
|------|------|
| `<PersonaProCard profile strategy>` | TA人群卡(含双表) |
| `<PhaseTimeline phases current>` | 4-Phase时间轴 |
| `<BottomBar combos cta>` | 底部预估栏 |
| `<WizardModal>` | 向导模态壳 |
| `<ResultGrid items>` | 结果网格 |

### 4.4 W7+ 可做

| 组件 | 用途 |
|------|------|
| `<InsightForm placeholder onSubmit>` | 创意洞察输入 |
| `<TaskListItem hover-preview>` | 任务条 |
| `<ValidationScoreCard scores>` | 评分卡 |
| `<RegenPromptModal>` | 重新生成弹窗 |

### 4.5 永不做 (宪法§3.C)

| 组件 | 理由 |
|------|------|
| `<EyeTrackingHeatmap>` | 眼动热图, W10后单独立项 |
| `<FeedSimulation>` | 信息流模拟, 与流水线无关 |

## §5 交互原则

```
5.1 hover scale:     hover:scale-105 active:scale-95
5.2 fade transition: opacity-0/100 + scale-95/100, 180ms
5.3 modal open:      blur(8px) + fade + scale 95→100
5.4 shimmer:         keyframes shimmer 3s infinite (大CTA)
5.5 list stagger:    子项依次 fadeIn translateY, 150ms间隔
5.6 contentEditable: hover:underline 提示可编辑
```

## §6 暗色主题约束

```
6.1 不允许纯白底
6.2 文字最低对比度: #8890a8 on #0a0c1a (AA合规)
6.3 主色 #a78bfa on bg.0 满足 AA
6.4 红线: 7px字号必须 ≥ #c4c8d8 才合格
```

## §7 Tailwind 配置映射 (W2 落地)

`tailwind.config.js` 中:
- `theme.extend.colors` → 引用 §2.1
- `theme.extend.fontFamily` → §2.1
- `theme.extend.fontSize` → §2.1
- `theme.extend.borderRadius` → §2.1
- `theme.extend.spacing` → §2.1

## §8 Storybook 组织

```
stories/
  atoms/        ← 原子组件
  molecules/    ← 分子组件
  organisms/    ← 有机组件
  templates/    ← 模板(三步向导/Generating/Results)
  pages/        ← 完整页面
```

## §9 与代码契约

- 任何颜色/字号/间距**必须**引用 §2 Token, **禁止 hardcode**
- 违反例: `style={{color:"#a78bfa"}}`
- 合规例: `style={{color: tokens.brand.primary}}`
- **CI验证 (W2末)**: `grep "#[0-9a-f]{6}" src/` 必须为空（除tokens文件）

---

## 附录 · 关键设计语言识别

从原型抽取的产品设计语言核心特征:

1. **暗色玻璃质感**: 主体 #0a0c1a 深底 + 半透明白卡 + blur 模糊
2. **紫金对位**: 紫色 = 主操作/AI能力 / 金色 = 高潜/AI生成
3. **极小字号信息密度**: 7-12px 主体, 反主流但符合"专业工具"定位
4. **渐变 CTA**: 三段渐变(135度,紫深→紫→紫浅) + shimmer 动效
5. **数据可视化**: 进度条/雷达/眼动热图 - 体现"数据驱动"卖点
6. **细线分隔**: rgba(255,255,255,0.05) 1px 描边,几乎不可见但暗示层级
