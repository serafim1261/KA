# 界门终端 (Gate Terminal) — 前端设计规格文档

## 1. 项目概述

**游戏类型：** 现代暗黑灵异 | 生存RPG | 规则类文字冒险  
**核心体验：** 以LLM对话为主的沉浸式文字冒险，所有游戏面板通过抽屉/浮窗/覆盖层呼出  
**设计哲学：** "现代官方科技监管"与"超自然诡异深渊"的碰撞 — 压抑、高级、神秘

---

## 2. 技术栈

- **框架：** React 18 + TypeScript
- **样式：** Tailwind CSS + CSS Modules (毛玻璃/动画等特殊效果)
- **动画：** Framer Motion (面板过渡/微交互) + CSS @keyframes (Glitch/扫描线/脉冲)
- **图标：** Lucide Icons (线性精致图标集)
- **字体：** JetBrains Mono (全局等宽科技风)
- **状态管理：** React Context + useReducer
- **构建：** Vite
- **无后端依赖** — 纯前端原型，LLM交互接口预留

---

## 3. 视觉设计系统

### 3.1 配色方案

| Token | 色值 | 用途 |
|-------|------|------|
| 深渊黑 (bg-primary) | `#080810` | 全局背景 |
| 暗钢灰 (bg-surface) | `#111118` ~ `#1a1a2e` | 卡片/面板表面 |
| 血月红 (accent) | `#c41e3a` | 主强调色、HP、危险、S级警告 |
| 冷蓝 (info) | `#7ec8e3` | 安全区、信息、LLM系统消息 |
| 紫煞 (san) | `#7b2fbe` | SAN值、诡异、精神污染 |
| 幽绿 (occult) | 渐变：`#0d3b0d` ~ `#1a5a1a` | 诡异实体相关 |
| 鎏金 (rare) | `#f0c040` | 稀有物品、缓冲带节点 |
| 灰阶 | `#666` / `#888` / `#999` | 次要文本/辅助信息 |

### 3.2 阶位颜色系统 (仅视觉呈现，不显示文字标签)

| 阶位 | 颜色 | 显示方式 |
|------|------|----------|
| 白 · 行者 | `#e8e8e8` | 白色辉光边框 |
| 黄 · 巡界者 | `#f0c040` | 金色辉光边框 |
| 绿 · 守门人 | `#4ade80` | 绿色辉光边框 |
| 蓝 · 镇域使 | `#7ec8e3` | 蓝色辉光边框 |
| 紫 · 封煞者 | `#7b2fbe` | 紫色辉光边框 |
| 金 · 界主 | `#f0c040` | 金色双环辉光 |
| 红 · 镇界者 | `#c41e3a` | 红色脉动双环辉光 |

### 3.3 字体

- 全局等宽：`'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace`
- 英文/数字用 JetBrains Mono，中文回退至系统等宽
- 标题 letter-spacing: 4-8px
- 正文 letter-spacing: 0.5px

### 3.4 毛玻璃规范

```css
background: rgba(10, 10, 24, 0.85);
backdrop-filter: blur(12px) saturate(1.2);
border: 1px solid rgba(255, 255, 255, 0.06);
```

---

## 4. 布局架构

```
┌──────────────────────────────────────────────────┐
│ [IconSidebar] │  [ChatPanel]  │ [Drawer (可选)]   │
│   48px固定    │    flex-1     │   可变宽度         │
│   左侧常驻    │   LLM对话流   │   面板抽屉         │
│              │              │                   │
│  ■ 终端      │ 系统消息气泡   │  状态/契约/行囊    │
│  ◆ 契约      │ 玩家选择气泡   │  论坛/地图/档案    │
│  ▲ 行囊      │ 诡异低语气泡   │  日志等            │
│  ◎ 论坛      │ 同伴心里话     │                   │
│  ◈ 地图      │              │                   │
│  ○ 档案      │ [输入框]      │                   │
│  □ 日志      │              │                   │
└──────────────────────────────────────────────────┘
```

- IconSidebar：48px宽，深色底，图标竖向排列，悬停展开名称提示
- ChatPanel：主对话区，消息气泡+选项+输入框
- DrawerManager：管理所有抽屉面板的显示/隐藏，从左侧滑出覆盖ChatPanel左侧40%
- FloatManager：管理浮窗(实体详情卡/心里话/道具详情)
- OverlayManager：管理全屏覆盖层(征召警告/SAN危机)

---

## 5. 组件树

```
App
└─ GameProvider (Context: useReducer)
   └─ MainLayout
      ├─ IconSidebar (48px左导航)
      │   ├─ 终端图标 → 打开StatusPanel
      │   ├─ 契约图标 → 打开ContractPanel  
      │   ├─ 行囊图标 → 打开InventoryPanel
      │   ├─ 论坛图标 → 打开ForumPanel
      │   ├─ 地图图标 → 打开MapPanel
      │   ├─ 档案图标 → 打开ProfilePanel
      │   └─ 日志图标 → 打开LogPanel
      │
      ├─ ChatPanel (LLM对话主区域)
      │   ├─ MessageList
      │   │   ├─ SystemMessage (界门终端系统消息)
      │   │   ├─ NarrativeMessage (LLM叙述)
      │   │   ├─ EntityWhisper (诡异低语/心里话)
      │   │   ├─ CompanionThought (同伴心里话)
      │   │   ├─ PlayerChoice (选项按钮)
      │   │   └─ MapUpdateNotification (地图更新通知)
      │   └─ ChatInput (底部输入框)
      │
      ├─ DrawerManager
      │   ├─ StatusPanel (主控制台: HP/SAN/阶位/诡币/征召区域)
      │   ├─ ContractPanel (诡异契约管理: 卡片式)
      │   ├─ InventoryPanel (行囊仓库: 分类+稀有度)
      │   ├─ ForumPanel (界门论坛: 标签页+模态框)
      │   ├─ MapPanel (幽墟地图: 总图→分屏→递归下钻)
      │   ├─ ProfilePanel (行契者档案: 天赋/装备/侵蚀度)
      │   └─ LogPanel (幽墟日志: 时间线档案)
      │
      ├─ FloatManager
      │   ├─ EntityDetailCard (诡异/同伴/NPC详情浮窗)
      │   ├─ InnerThoughtsBubble (心里话气泡)
      │   ├─ ItemDetailCard (道具详情浮窗)
      │   └─ MapPOIDetail (地图节点详情浮窗)
      │
      └─ OverlayManager
          ├─ RecruitWarning (征召倒计时全屏覆盖)
          └─ SanCrisisEffect (SAN危机Glitch全屏效果)
```

---

## 6. 状态管理

### 6.1 GameState 结构

```typescript
interface GameState {
  player: {
    hp: number;
    maxHp: number;
    san: number;
    maxSan: number;
    rank: RankTier;        // 枚举: white/yellow/green/blue/purple/gold/red
    currency: number;       // 诡币
    erosion: number;        // 侵蚀度 0-100
    equippedEntity: string | null;
  };
  
  contracts: {
    entities: ContractedEntity[];   // 已绑定诡异
    companions: Companion[];        // 同伴
    activeNpcs: NpcState[];         // 当前场景NPC
  };
  
  world: {
    currentZone: string;            // 当前所在区域
    dangerLevel: 1 | 2 | 3 | 4 | 5; // 危险等级
    mapNodes: MapNode[];            // 所有地图节点
    discoveredPois: DiscoveredPoi[];// 已发现的地点
  };
  
  inventory: InventoryItem[];
  
  log: LogEntry[];                  // 幽墟日志条目
  
  ui: {
    activeDrawer: DrawerType | null;
    activeFloat: FloatType | null;
    activeOverlay: OverlayType | null;
    sanCrisisLevel: number;         // 0-1, 控制Glitch强度
  };
  
  chat: {
    messages: ChatMessage[];
    isWaitingForResponse: boolean;
  };
}
```

### 6.2 LLM交互流程

```
[玩家输入] → ChatPanel → dispatch({type:'SEND_MESSAGE'})
→ (未来) fetch LLM API
→ 响应解析:
   - 普通叙述 → dispatch({type:'ADD_NARRATIVE'})
   - 系统通知 → dispatch({type:'ADD_SYSTEM_MSG'})  
   - 状态变化 → dispatch({type:'UPDATE_PLAYER', ...})
   - 地图更新 → dispatch({type:'ADD_MAP_NODE', ...}) → MapPanel自动刷新
   - 诡异低语 → dispatch({type:'ENTITY_WHISPER', ...})
   - 道具获得 → dispatch({type:'ADD_ITEM', ...})
→ 所有订阅组件自动更新
```

---

## 7. 模块详细设计

### 7.1 主控制台 / 界门终端 (StatusPanel)

**呼出方式：** 点击左侧栏终端图标，从左侧滑出抽屉 (宽度: 320px)

**内容：**
- **生命指征区：** HP数值 + 动态心电/波动图(SVG波形动画)，HP<30%时波形紊乱并变为红色
- **精神指征区：** SAN值 + 动态脑波图，SAN<40%时出现不规则抖动
- **阶位徽章：** 圆形辉光徽章，仅显示颜色不显示文字，徽章中心为当前阶位对应图标
- **诡币余额：** 数字 + 货币图标，带计数动画
- **当前征召区域：** 区域名称 + 危险等级监控条(五段式)
- **侵蚀度指示器：** 环形进度条，高侵蚀度时边缘出现污染扩散效果

### 7.2 阴契管理页 (ContractPanel)

**呼出方式：** 左侧栏契约图标

**卡片设计：**
- 每张卡片为高级暗色卡片，磨砂玻璃质感
- **诡异代号：** 卡片标题，如"缚灵·镜中煞"
- **危险阶级：** 边框渐变色流光动画 — 白/黄/绿/蓝/紫/金/红 七色渐变流转
- **羁绊状态：** 活跃(绿色脉冲点) / 沉睡(灰色静态点) / 反噬边缘(红色急速脉冲+边框裂缝效果)
- **代价说明：** 卡片底部区域，红色文字显示动用能力的代价
- **悬停效果：** 卡片微放大(1.02) + 边框辉光增强
- **点击：** 弹出EntityDetailCard浮窗

### 7.3 行囊与鬼物仓库 (InventoryPanel)

**分类标签：**
- 装备 / 消耗品 / 规则类 / 媒介类 / 污染类

**道具稀有度视效：**
- 普通(白)：无特效
- 稀有(蓝)：淡蓝色边框 + 微光
- 史诗(紫)：紫色边框 + 光点粒子
- 传说(金)：金色流光边框 + 光晕
- 污染(红)：红色不规则边框 + 暗色触须动画

**道具卡片：**
- 32px图标 + 名称 + 数量 + 稀有度光效
- 悬停放大 + 显示简短描述
- 点击弹出ItemDetailCard

### 7.4 界门论坛 (ForumPanel)

**标签页：**
- 官方公告 (红色强调)
- 高阶鬼物拍卖行 (金色)
- 区域生存法则共享 (蓝色)
- 行契者交流 (灰色)
- 黑市暗号 (暗色，需触发条件解锁)

**内部通知/警告：**
- 自定义Toast组件，从顶部滑入
- 类型：系统(蓝) / 警告(红) / 成功(绿) / 诡异(紫)
- 边缘脉冲光效，停留3秒后淡出

### 7.5 幽墟地图 (MapPanel)

**交互层级：**

1. **层级1 - 态势总图：** 四象限/三层圈全局视图，所有已知节点可点击
2. **层级2 - 区域分屏：** 点击节点后，左侧25%区域情报面板 + 右侧75%区域详图
   - 左侧：威胁等级/存活率/概述/盘踞诡异列表/"征召进入"按钮
   - 右侧：该区域详细地图，内部POI节点可继续点击
3. **层级3 - POI详情：** MapPOIDetail浮窗，含详细信息+可行动选项
4. **递归返回：** 面包屑导航，任意层级可返回

**动态标记：**
- LLM叙述中检测`[地点:名称|区域:xxx|威胁:等级]`标记，自动创建节点
- 新节点带有"NEW"脉冲动画标识
- 玩家可右键→手动添加标记

### 7.6 征召警告视窗 (RecruitWarning)

**触发条件：** 被幽墟拉入时

**视觉设计：**
- 全屏半透明深色覆盖
- 中央倒计时数字（大号红色等宽字体）
- 边缘红色脉冲光效
- 轻微屏幕震动(Glitch位移)
- 警告文字：以打字机效果逐字出现
- 提示选项："确认进入" / "尝试抵抗(消耗SAN)"

### 7.7 SAN危机效果 (SanCrisisEffect)

**触发条件：** SAN < 40%

**分级效果：**
- SAN 30-40%：屏幕边缘出现暗紫色晕染
- SAN 20-30%：+ 间歇性Glitch位移(水平错位3-5px)
- SAN 10-20%：+ RGB色散、扫描线增强、文字随机扭曲
- SAN <10%：+ 按钮随机失灵/替换为乱码、幻觉文字浮现

**注意：** 此效果叠加在所有UI之上但不阻断交互(低层级时仍可操作)

### 7.8 行契者档案 (ProfilePanel)

**内容：**
- 基本信息（代号/阶位/加入时间）
- 天赋/技能树（树状可视化）
- 当前装备中的鬼物
- 侵蚀度环形图
- 征召历史统计（成功/失败/逃离）

### 7.9 幽墟日志 (LogPanel)

**设计：** 类似神秘档案/调查报告的时间线
- 左侧时间轴竖线
- 每条日志 = 一个可展开的事件节点
- 包含：日期/区域/遭遇摘要/选择/结果
- 未读条目有红色标记点

### 7.10 实体详情浮窗 (EntityDetailCard)

**触发：** 点击对话中的诡异名称、契约卡片、同伴名称等

**内容：**
- 实体代号/真名
- 危险阶级（七色显示）
- 完整属性面板（力量/敏捷/理智消耗/特殊能力）
- 羁绊等级（活跃/沉睡/反噬）
- 绑定时间
- 心里话区域（该实体的内心独白，随剧情更新）

### 7.11 心里话气泡 (InnerThoughtsBubble)

**触发：** 剧情中特定时刻，或悬停在实体头像上

**设计：**
- 半透明气泡，毛玻璃质感
- 与对应实体通过虚线连接
- 淡入+轻微上浮动画(500ms)
- 文字斜体，颜色匹配实体阶级
- 气泡左上角标注"内心低语/内心独白"

---

## 8. 微交互动画规范

| 交互类型 | 动画效果 | 时长/缓动 |
|----------|---------|-----------|
| Hover (按钮/卡片/图标) | 辉光扩散 + scale(1.02) | 200ms ease-out |
| 面板/抽屉展开 | 从左侧滑入 + 毛玻璃渐显 | 300ms cubic-bezier(0.16,1,0.3,1) |
| 数值变化 | 数字递增/递减计数动画 | 600ms ease-out |
| SAN危机Glitch | 随机水平位移 + RGB色散 + 扫描线 | 循环(强度随SAN变化) |
| 通知/警告弹出 | 从顶部滑入 + 边缘脉冲红光 | 400ms ease-out, 停留3s |
| 心里话气泡 | opacity 0→1 + translateY(8px→0) | 500ms ease-out |
| 卡片稀有度流光 | border-image渐变旋转 | 3s linear infinite |
| 新节点发现 | scale(0→1.2→1) + 脉冲光环 | 600ms spring |
| 抽屉关闭 | 滑出 + 毛玻璃渐隐 | 250ms ease-in |
| 打字机效果 | 逐字显现 | 50ms/字 |

---

## 9. 性能策略

- 所有SVG地图使用 `will-change: transform` 仅于hover时启用
- 消息列表使用虚拟滚动(react-window)处理大量对话
- CSS动画使用 `transform` 和 `opacity` 仅触发Composite层
- 毛玻璃效果限制使用(仅在抽屉/浮窗上使用)
- 条件渲染：未激活的抽屉不渲染DOM
- 防抖：地图缩放/拖拽使用requestAnimationFrame

---

## 10. 文件结构

```
src/
├── App.tsx
├── main.tsx
├── index.css                    # Tailwind + 全局CSS变量 + @font-face
├── types/
│   └── game.ts                  # 所有TypeScript类型定义
├── context/
│   └── GameContext.tsx           # GameProvider + useReducer
├── hooks/
│   ├── useGameState.ts          # 状态快捷访问
│   ├── useAnimation.ts          # 动画辅助
│   └── useMapInteraction.ts     # 地图交互逻辑
├── components/
│   ├── layout/
│   │   ├── MainLayout.tsx
│   │   ├── IconSidebar.tsx
│   │   └── DrawerManager.tsx
│   ├── chat/
│   │   ├── ChatPanel.tsx
│   │   ├── MessageList.tsx
│   │   ├── MessageBubble.tsx
│   │   ├── SystemMessage.tsx
│   │   ├── NarrativeMessage.tsx
│   │   ├── EntityWhisper.tsx
│   │   ├── PlayerChoice.tsx
│   │   ├── MapUpdateNotification.tsx
│   │   └── ChatInput.tsx
│   ├── panels/
│   │   ├── StatusPanel.tsx
│   │   ├── ContractPanel.tsx
│   │   ├── InventoryPanel.tsx
│   │   ├── ForumPanel.tsx
│   │   ├── MapPanel.tsx
│   │   ├── ProfilePanel.tsx
│   │   └── LogPanel.tsx
│   ├── floats/
│   │   ├── FloatManager.tsx
│   │   ├── EntityDetailCard.tsx
│   │   ├── InnerThoughtsBubble.tsx
│   │   ├── ItemDetailCard.tsx
│   │   └── MapPOIDetail.tsx
│   ├── overlays/
│   │   ├── OverlayManager.tsx
│   │   ├── RecruitWarning.tsx
│   │   └── SanCrisisEffect.tsx
│   └── ui/
│       ├── Toast.tsx             # 内置通知组件
│       ├── Badge.tsx             # 阶位/威胁徽章
│       ├── GlassCard.tsx         # 毛玻璃卡片
│       ├── GlitchText.tsx        # Glitch文字效果
│       ├── StatusBar.tsx         # HP/SAN状态条
│       └── RarityFrame.tsx       # 稀有度边框
├── data/
│   └── mockData.ts              # 演示用模拟数据
└── utils/
    ├── mapParser.ts             # LLM地点标记解析
    └── animations.ts            # Framer Motion variants
```

---

## 11. 前端演示数据

所有面板需填充足够的模拟数据以展示完整视觉效果。Mock数据包括：
- 行契者初始状态 (HP:87, SAN:62, 白阶位, 诡币:3,200)
- 3个已绑定诡异实体(不同阶级)
- 2个同伴(林砚秋/苏晚)
- 1个当前NPC
- 25+道具(分布5个分类/4种稀有度)
- 15+地图节点(分布3圈层/4象限)
- 8条幽墟日志
- 5条论坛帖子

---

## 12. 不包含内容

- 后端API/LLM接口 — 输入框点击发送后使用模拟响应
- 用户认证/登录
- 数据库持久化
- 音效系统（视觉原型阶段）
- 真实WebSocket通信
- 移动端响应式（桌面端优先）

---

*文档版本: 1.0 | 日期: 2026-05-24 | 状态: 待审核*
