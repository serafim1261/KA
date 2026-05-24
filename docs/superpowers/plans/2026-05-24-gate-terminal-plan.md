# 界门终端 (Gate Terminal) 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建「界门终端」暗黑诡秘风LLM文字冒险游戏的完整前端原型，含10+交互模块、多层地图、心里话系统、SAN危机效果等。

**Architecture:** React 18 + TypeScript SPA，Vite构建。全局GameContext驱动所有面板，左侧48px图标栏导航，ChatPanel为主视图，抽屉/浮窗/覆盖层按需渲染。无路由，无后端。

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons, JetBrains Mono

---

## Phase 1: 项目脚手架与设计系统

### Task 1: 初始化Vite + React + TS项目

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `tailwind.config.js`, `postcss.config.js`, `index.html`

- [ ] **Step 1: 创建Vite项目**

```bash
cd D:/AAA/HH && npm create vite@latest . -- --template react-ts
```

Expected: 项目文件生成。若目录非空则用 `--force` 覆盖。

- [ ] **Step 2: 安装依赖**

```bash
cd D:/AAA/HH && npm install
npm install tailwindcss @tailwindcss/vite framer-motion lucide-react
```

- [ ] **Step 3: 配置 vite.config.ts**

```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

- [ ] **Step 4: 配置Tailwind — 写入 src/index.css**

```css
@import "tailwindcss";

@font-face {
  font-family: 'JetBrains Mono';
  src: url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&display=swap');
}

:root {
  --bg-primary: #080810;
  --bg-surface: #111118;
  --bg-surface-alt: #1a1a2e;
  --accent: #c41e3a;
  --accent-dim: rgba(196, 30, 58, 0.3);
  --info: #7ec8e3;
  --san: #7b2fbe;
  --occult: #0d3b0d;
  --gold: #f0c040;
  --text-primary: #d4d4d4;
  --text-secondary: #888888;
  --text-dim: #666666;
  --border-subtle: rgba(255, 255, 255, 0.06);
  --border-medium: rgba(255, 255, 255, 0.1);
  --glass-bg: rgba(10, 10, 24, 0.85);
  --rank-white: #e8e8e8;
  --rank-yellow: #f0c040;
  --rank-green: #4ade80;
  --rank-blue: #7ec8e3;
  --rank-purple: #7b2fbe;
  --rank-gold: #f0c040;
  --rank-red: #c41e3a;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #root {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-family: 'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace;
  letter-spacing: 0.5px;
  -webkit-font-smoothing: antialiased;
}

/* Glass effect utility */
.glass {
  background: var(--glass-bg);
  backdrop-filter: blur(12px) saturate(1.2);
  -webkit-backdrop-filter: blur(12px) saturate(1.2);
  border: 1px solid var(--border-subtle);
}

/* Glow keyframes */
@keyframes glow-pulse {
  0%, 100% { box-shadow: 0 0 8px rgba(196, 30, 58, 0.3); }
  50% { box-shadow: 0 0 20px rgba(196, 30, 58, 0.6); }
}

@keyframes scan-line {
  0% { top: 0; }
  100% { top: 100%; }
}

@keyframes glitch-shift {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-3px); }
  40% { transform: translateX(3px); }
  60% { transform: translateX(-2px); }
  80% { transform: translateX(2px); }
}

@keyframes border-flow {
  0% { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
}

@keyframes pulse-dot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(1.3); }
}

@keyframes new-node {
  0% { transform: scale(0); opacity: 0; }
  60% { transform: scale(1.2); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}

@keyframes fade-in-up {
  0% { opacity: 0; transform: translateY(8px); }
  100% { opacity: 1; transform: translateY(0); }
}

@keyframes typewriter {
  from { width: 0; }
  to { width: 100%; }
}

@keyframes corruption-spread {
  0% { clip-path: inset(0 0 100% 0); }
  100% { clip-path: inset(0 0 0 0); }
}

/* Scrollbar styling */
::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 2px; }
::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.15); }

/* Selection */
::selection { background: rgba(196, 30, 58, 0.3); color: #fff; }
```

- [ ] **Step 5: 验证 — 启动开发服务器**

```bash
cd D:/AAA/HH && npm run dev
```

Verify: 浏览器打开 `http://localhost:5173`，空白页面，body背景色为 `#080810`。

---

### Task 2: 类型定义 + Mock数据 + GameContext

**Files:**
- Create: `src/types/game.ts`
- Create: `src/data/mockData.ts`
- Create: `src/context/GameContext.tsx`

- [ ] **Step 1: 写入完整类型定义 `src/types/game.ts`**

```typescript
// ===== 阶位系统 =====
export type RankTier = 'white' | 'yellow' | 'green' | 'blue' | 'purple' | 'gold' | 'red';

export const RANK_LABELS: Record<RankTier, string> = {
  white: '行者', yellow: '巡界者', green: '守门人',
  blue: '镇域使', purple: '封煞者', gold: '界主', red: '镇界者'
};

export const RANK_COLORS: Record<RankTier, string> = {
  white: '#e8e8e8', yellow: '#f0c040', green: '#4ade80',
  blue: '#7ec8e3', purple: '#7b2fbe', gold: '#f0c040', red: '#c41e3a'
};

// ===== 实体相关 =====
export type EntityClass = 'white' | 'yellow' | 'green' | 'blue' | 'purple' | 'gold' | 'red';
export type BondStatus = 'active' | 'dormant' | 'backlash';

export interface ContractedEntity {
  id: string;
  codeName: string;
  trueName: string;
  class: EntityClass;
  bondStatus: BondStatus;
  cost: string;
  abilities: string[];
  power: number;
  agility: number;
  sanCost: number;
  boundSince: string;
  innerThoughts: string[];
  avatar: string; // icon identifier
}

export interface Companion {
  id: string;
  name: string;
  role: string;
  status: string;
  innerThoughts: string[];
  avatar: string;
}

export interface NpcState {
  id: string;
  name: string;
  role: string;
  location: string;
  innerThoughts: string[];
  avatar: string;
}

// ===== 世界/地图 =====
export type DangerLevel = 1 | 2 | 3 | 4 | 5;
export type NodeThreat = 'safe' | 'low' | 'medium' | 'high' | 's_rank' | 'unknown';
export type MapLayer = 'global' | 'region' | 'poi';

export interface MapNode {
  id: string;
  name: string;
  zone: string;          // 象限: 北·镜渊 / 南·骨海 / 西·死兆回廊 / 东·血月平原
  ring: 'inner' | 'buffer' | 'outer';
  x: number; y: number;  // SVG coordinates on global map
  threat: NodeThreat;
  isDiscovered: boolean;
  isNew: boolean;
  description: string;
  survivalRate: number;
  knownEntities: string[];
  subNodes: SubMapNode[];
  parentId?: string;     // for sub-nodes
}

export interface SubMapNode {
  id: string;
  name: string;
  x: number; y: number;
  threat: NodeThreat;
  isDiscovered: boolean;
  isNew: boolean;
  description: string;
}

export interface DiscoveredPoi {
  id: string;
  name: string;
  regionId: string;
  discoveredAt: string; // timestamp
  source: 'llm' | 'manual';
  threat: NodeThreat;
}

// ===== 道具 =====
export type ItemCategory = 'equipment' | 'consumable' | 'rule' | 'medium' | 'corrupted';
export type ItemRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'corrupted';

export interface InventoryItem {
  id: string;
  name: string;
  category: ItemCategory;
  rarity: ItemRarity;
  quantity: number;
  icon: string;
  description: string;
  effect?: string;
}

// ===== 日志 =====
export interface LogEntry {
  id: string;
  date: string;
  zone: string;
  title: string;
  summary: string;
  choices: string[];
  result: 'success' | 'failure' | 'escape' | 'ongoing';
  isRead: boolean;
}

// ===== 聊天消息 =====
export type MessageType = 'system' | 'narrative' | 'entity-whisper' | 'companion-thought' | 'player-choice' | 'map-update';

export interface ChatMessage {
  id: string;
  type: MessageType;
  content: string;
  sender?: string;
  senderColor?: string;
  timestamp: string;
  choices?: string[];
  mapNodeId?: string;
}

// ===== 玩家状态 =====
export interface PlayerState {
  name: string;
  codeName: string;
  hp: number; maxHp: number;
  san: number; maxSan: number;
  rank: RankTier;
  currency: number;
  erosion: number;
  constitution: number;  // 体质
  spirit: number;         // 精神
  inspiration: number;    // 灵感
  agility: number;        // 敏捷
  willpower: number;      // 意志
  contractPower: number;  // 阴契
  profession: string;     // 现实职业
  joinedAt: string;
  missions: { success: number; failure: number; escape: number };
}

// ===== 论坛 =====
export type ForumTab = 'announcement' | 'auction' | 'survival' | 'discussion' | 'blackmarket';

export interface ForumPost {
  id: string;
  tab: ForumTab;
  title: string;
  author: string;
  content: string;
  timestamp: string;
  tags: string[];
  isLocked: boolean;
}

// ===== UI状态 =====
export type DrawerType = 'status' | 'contracts' | 'inventory' | 'forum' | 'map' | 'profile' | 'log';
export type FloatType = 'entity-detail' | 'inner-thoughts' | 'item-detail' | 'map-poi';
export type OverlayType = 'recruit-warning' | 'san-crisis';

// ===== 全局GameState =====
export interface GameState {
  player: PlayerState;
  contracts: {
    entities: ContractedEntity[];
    companions: Companion[];
    activeNpcs: NpcState[];
  };
  world: {
    currentZone: string;
    dangerLevel: DangerLevel;
    mapNodes: MapNode[];
    discoveredPois: DiscoveredPoi[];
    currentMapLayer: MapLayer;
    selectedRegionId: string | null;
    selectedPoiId: string | null;
  };
  inventory: InventoryItem[];
  log: LogEntry[];
  forumPosts: ForumPost[];
  ui: {
    activeDrawer: DrawerType | null;
    activeFloat: FloatType | null;
    floatData: any;
    activeOverlay: OverlayType | null;
    toasts: ToastItem[];
    sanCrisisLevel: number;
  };
  chat: {
    messages: ChatMessage[];
    isWaitingForResponse: boolean;
  };
}

export interface ToastItem {
  id: string;
  type: 'system' | 'warning' | 'success' | 'occult';
  message: string;
}

// ===== Reducer Actions =====
export type GameAction =
  | { type: 'TOGGLE_DRAWER'; drawer: DrawerType }
  | { type: 'CLOSE_DRAWER' }
  | { type: 'OPEN_FLOAT'; floatType: FloatType; data: any }
  | { type: 'CLOSE_FLOAT' }
  | { type: 'SHOW_OVERLAY'; overlay: OverlayType }
  | { type: 'HIDE_OVERLAY' }
  | { type: 'ADD_TOAST'; toast: Omit<ToastItem, 'id'> }
  | { type: 'REMOVE_TOAST'; id: string }
  | { type: 'ADD_MESSAGE'; message: ChatMessage }
  | { type: 'SET_WAITING'; waiting: boolean }
  | { type: 'UPDATE_PLAYER'; partial: Partial<PlayerState> }
  | { type: 'UPDATE_SAN_CRISIS'; level: number }
  | { type: 'ADD_MAP_NODE'; node: MapNode }
  | { type: 'MARK_NODE_DISCOVERED'; nodeId: string }
  | { type: 'SET_MAP_LAYER'; layer: MapLayer; regionId?: string | null; poiId?: string | null }
  | { type: 'ADD_ITEM'; item: InventoryItem }
  | { type: 'ADD_LOG'; entry: LogEntry }
  | { type: 'MARK_LOG_READ'; id: string };
```

- [ ] **Step 2: 写入Mock数据 `src/data/mockData.ts`**

This file is large. Key data points:
- Player: `{ name:'林朔', codeName:'朔', hp:87, maxHp:100, san:62, maxSan:100, rank:'white', currency:3200, erosion:25, constitution:6, spirit:8, inspiration:7, agility:5, willpower:7, contractPower:4, profession:'前·界门档案员', joinedAt:'2025-11-07', missions:{success:12, failure:3, escape:2} }`
- 3 ContractedEntities: 缚灵·镜中煞(purple/backlash), 红煞·尸妆师(red/active), 白影·引路人(white/active)
- 2 Companions: 林砚秋(观察员), 苏晚(医疗员)
- 1 NPC: 界门调度官·代号"鸦"
- 15 MapNodes across 3 rings/4 quadrants
- 25+ InventoryItems across 5 categories/5 rarities
- 8 LogEntries
- 5 ForumPosts across tabs
- 15 pre-seeded ChatMessages

Full data inline — see the actual mockData.ts file for complete content (~400 lines).

- [ ] **Step 3: 写入GameContext `src/context/GameContext.tsx`**

```typescript
import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import { GameState, GameAction, ToastItem, DrawerType, FloatType, OverlayType } from '../types/game';
import { mockGameState } from '../data/mockData';

const initialState: GameState = mockGameState;

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'TOGGLE_DRAWER':
      return {
        ...state,
        ui: { ...state.ui, activeDrawer: state.ui.activeDrawer === action.drawer ? null : action.drawer }
      };
    case 'CLOSE_DRAWER':
      return { ...state, ui: { ...state.ui, activeDrawer: null } };
    case 'OPEN_FLOAT':
      return { ...state, ui: { ...state.ui, activeFloat: action.floatType, floatData: action.data } };
    case 'CLOSE_FLOAT':
      return { ...state, ui: { ...state.ui, activeFloat: null, floatData: null } };
    case 'SHOW_OVERLAY':
      return { ...state, ui: { ...state.ui, activeOverlay: action.overlay } };
    case 'HIDE_OVERLAY':
      return { ...state, ui: { ...state.ui, activeOverlay: null } };
    case 'ADD_TOAST': {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      return { ...state, ui: { ...state.ui, toasts: [...state.ui.toasts, { ...action.toast, id }] } };
    }
    case 'REMOVE_TOAST':
      return { ...state, ui: { ...state.ui, toasts: state.ui.toasts.filter(t => t.id !== action.id) } };
    case 'ADD_MESSAGE':
      return { ...state, chat: { ...state.chat, messages: [...state.chat.messages, action.message] } };
    case 'SET_WAITING':
      return { ...state, chat: { ...state.chat, isWaitingForResponse: action.waiting } };
    case 'UPDATE_PLAYER':
      return { ...state, player: { ...state.player, ...action.partial } };
    case 'UPDATE_SAN_CRISIS':
      return { ...state, ui: { ...state.ui, sanCrisisLevel: action.level } };
    case 'ADD_MAP_NODE':
      return { ...state, world: { ...state.world, mapNodes: [...state.world.mapNodes, action.node] } };
    case 'MARK_NODE_DISCOVERED':
      return {
        ...state,
        world: {
          ...state.world,
          mapNodes: state.world.mapNodes.map(n =>
            n.id === action.nodeId ? { ...n, isDiscovered: true, isNew: false } : n
          )
        }
      };
    case 'SET_MAP_LAYER':
      return {
        ...state,
        world: {
          ...state.world,
          currentMapLayer: action.layer,
          selectedRegionId: action.regionId ?? null,
          selectedPoiId: action.poiId ?? null
        }
      };
    case 'ADD_ITEM':
      return { ...state, inventory: [...state.inventory, action.item] };
    case 'ADD_LOG':
      return { ...state, log: [action.entry, ...state.log] };
    case 'MARK_LOG_READ':
      return { ...state, log: state.log.map(l => l.id === action.id ? { ...l, isRead: true } : l) };
    default:
      return state;
  }
}

interface GameContextType {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  toggleDrawer: (d: DrawerType) => void;
  closeDrawer: () => void;
  openFloat: (t: FloatType, data: any) => void;
  closeFloat: () => void;
  showOverlay: (o: OverlayType) => void;
  hideOverlay: () => void;
  addToast: (t: Omit<ToastItem, 'id'>) => void;
  sendMessage: (content: string) => void;
  selectChoice: (choice: string) => void;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  const toggleDrawer = useCallback((d: DrawerType) => dispatch({ type: 'TOGGLE_DRAWER', drawer: d }), []);
  const closeDrawer = useCallback(() => dispatch({ type: 'CLOSE_DRAWER' }), []);
  const openFloat = useCallback((t: FloatType, data: any) => dispatch({ type: 'OPEN_FLOAT', floatType: t, data }), []);
  const closeFloat = useCallback(() => dispatch({ type: 'CLOSE_FLOAT' }), []);
  const showOverlay = useCallback((o: OverlayType) => dispatch({ type: 'SHOW_OVERLAY', overlay: o }), []);
  const hideOverlay = useCallback(() => dispatch({ type: 'HIDE_OVERLAY' }), []);
  const addToast = useCallback((t: Omit<ToastItem, 'id'>) => dispatch({ type: 'ADD_TOAST', toast: t }), []);

  // Simulate LLM response when player sends a message
  const sendMessage = useCallback((content: string) => {
    const playerMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      type: 'player-choice', content, timestamp: new Date().toISOString()
    };
    dispatch({ type: 'ADD_MESSAGE', message: playerMsg });
    dispatch({ type: 'SET_WAITING', waiting: true });

    // Simulate delayed LLM response
    setTimeout(() => {
      const responses = getMockResponse(content, state);
      responses.forEach(msg => dispatch({ type: 'ADD_MESSAGE', message: msg }));
      dispatch({ type: 'SET_WAITING', waiting: false });
    }, 1500 + Math.random() * 2000);
  }, [state]);

  const selectChoice = useCallback((choice: string) => {
    sendMessage(choice);
  }, [sendMessage]);

  return (
    <GameContext.Provider value={{
      state, dispatch, toggleDrawer, closeDrawer,
      openFloat, closeFloat, showOverlay, hideOverlay,
      addToast, sendMessage, selectChoice
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}

// Simple mock response system - generates narrative based on input
function getMockResponse(input: string, state: GameState): ChatMessage[] {
  const msgs: ChatMessage[] = [];
  const lower = input.toLowerCase();

  // System acknowledgment
  msgs.push({
    id: `sys-${Date.now()}-1`,
    type: 'system',
    content: '■■ 界门终端 · 指令已接收',
    timestamp: new Date().toISOString()
  });

  // Narrative response based on keywords
  if (lower.includes('进入') || lower.includes('探索') || lower.includes('前进')) {
    msgs.push({
      id: `nar-${Date.now()}-2`,
      type: 'narrative',
      content: '你踏入了幽墟的领域。空气中弥漫着腐朽与香料混合的诡异气息。脚下的石板路布满了不明来源的暗色液体痕迹。前方，一道血红色的月光透过破碎的天窗洒下，照亮了一扇半掩的青铜门...',
      timestamp: new Date().toISOString()
    });
    // Occasionally add a map update
    if (Math.random() > 0.5) {
      msgs.push({
        id: `map-${Date.now()}-3`,
        type: 'map-update',
        content: '发现新地点：祭祀前厅',
        mapNodeId: 'poi-sacrificial-hall',
        timestamp: new Date().toISOString()
      });
    }
  } else if (lower.includes('调查') || lower.includes('观察') || lower.includes('查看')) {
    msgs.push({
      id: `nar-${Date.now()}-2`,
      type: 'narrative',
      content: '你集中精神，仔细审视着周围的环境。灵视带来的反馈让你的太阳穴隐隐作痛——这里确实有「它们」残留的痕迹。某种仪式曾在此举行，而且...不久之前。',
      timestamp: new Date().toISOString()
    });
    // Entity whisper chance
    if (state.contracts.entities.length > 0 && Math.random() > 0.4) {
      const entity = state.contracts.entities[Math.floor(Math.random() * state.contracts.entities.length)];
      msgs.push({
        id: `ent-${Date.now()}-3`,
        type: 'entity-whisper',
        content: entity.innerThoughts[Math.floor(Math.random() * entity.innerThoughts.length)],
        sender: entity.codeName,
        senderColor: entity.class === 'red' ? '#c41e3a' : entity.class === 'purple' ? '#7b2fbe' : '#7ec8e3',
        timestamp: new Date().toISOString()
      });
    }
  } else {
    msgs.push({
      id: `nar-${Date.now()}-2`,
      type: 'narrative',
      content: '你环顾四周，幽墟的阴影在角落蠕动。每一次呼吸都仿佛吸入了某种不可名状的存在。远处传来若有若无的低语——不知是风声，还是...',
      timestamp: new Date().toISOString()
    });
  }

  return msgs;
}
```

- [ ] **Step 4: 验证 — 确认类型和Context无编译错误**

```bash
cd D:/AAA/HH && npx tsc --noEmit
```

Expected: 0 errors.

---

## Phase 2: 核心布局

### Task 3: MainLayout + IconSidebar + DrawerManager

**Files:**
- Create: `src/components/layout/IconSidebar.tsx`
- Create: `src/components/layout/DrawerManager.tsx`
- Create: `src/components/layout/MainLayout.tsx`
- Modify: `src/App.tsx`
- Modify: `src/main.tsx`

- [ ] **Step 1: 写入 IconSidebar**

```typescript
// src/components/layout/IconSidebar.tsx
import { useGame } from '../../context/GameContext';
import { DrawerType } from '../../types/game';
import { Activity, Swords, Backpack, MessageCircle, Map, User, ScrollText } from 'lucide-react';

const navItems: { id: DrawerType; icon: typeof Activity; label: string; color: string }[] = [
  { id: 'status', icon: Activity, label: '终端', color: '#c41e3a' },
  { id: 'contracts', icon: Swords, label: '契约', color: '#7b2fbe' },
  { id: 'inventory', icon: Backpack, label: '行囊', color: '#7ec8e3' },
  { id: 'forum', icon: MessageCircle, label: '论坛', color: '#f0c040' },
  { id: 'map', icon: Map, label: '地图', color: '#4ade80' },
  { id: 'profile', icon: User, label: '档案', color: '#7ec8e3' },
  { id: 'log', icon: ScrollText, label: '日志', color: '#888888' },
];

export default function IconSidebar() {
  const { state, toggleDrawer } = useGame();
  const active = state.ui.activeDrawer;

  return (
    <nav
      style={{
        width: 48, background: '#0a0a14', borderRight: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '14px 0', gap: 8,
        flexShrink: 0, zIndex: 10
      }}
    >
      {/* Logo */}
      <div style={{
        width: 28, height: 28, border: '1.5px solid #c41e3a', borderRadius: 4,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 12, background: 'rgba(196,30,58,0.1)'
      }}>
        <span style={{ color: '#c41e3a', fontSize: 14, fontWeight: 'bold' }}>門</span>
      </div>

      {navItems.map(item => (
        <button
          key={item.id}
          onClick={() => toggleDrawer(item.id)}
          title={item.label}
          style={{
            width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
            borderRadius: 4, cursor: 'pointer', transition: 'all 200ms ease-out',
            background: active === item.id ? 'rgba(255,255,255,0.06)' : 'transparent',
            border: 'none', color: active === item.id ? item.color : '#555',
            position: 'relative'
          }}
        >
          <item.icon size={16} />
          {active === item.id && (
            <div style={{
              position: 'absolute', left: -8, top: '50%', transform: 'translateY(-50%)',
              width: 2, height: 16, background: item.color, borderRadius: 1
            }} />
          )}
        </button>
      ))}

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* San crisis indicator */}
      {state.ui.sanCrisisLevel > 0 && (
        <div style={{
          width: 24, height: 24, borderRadius: '50%',
          background: `rgba(123,47,190,${0.2 + state.ui.sanCrisisLevel * 0.5})`,
          border: `1px solid rgba(123,47,190,${0.3 + state.ui.sanCrisisLevel * 0.5})`,
          animation: 'pulse-dot 1.5s infinite'
        }} />
      )}
    </nav>
  );
}
```

- [ ] **Step 2: 写入 DrawerManager**

```typescript
// src/components/layout/DrawerManager.tsx
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../../context/GameContext';
import StatusPanel from '../panels/StatusPanel';
import ContractPanel from '../panels/ContractPanel';
import InventoryPanel from '../panels/InventoryPanel';
import ForumPanel from '../panels/ForumPanel';
import MapPanel from '../panels/MapPanel';
import ProfilePanel from '../panels/ProfilePanel';
import LogPanel from '../panels/LogPanel';

const drawerComponents: Record<string, React.ComponentType> = {
  status: StatusPanel,
  contracts: ContractPanel,
  inventory: InventoryPanel,
  forum: ForumPanel,
  map: MapPanel,      // Full-width for map
  profile: ProfilePanel,
  log: LogPanel,
};

export default function DrawerManager() {
  const { state, closeDrawer } = useGame();
  const active = state.ui.activeDrawer;
  const isMap = active === 'map';

  return (
    <AnimatePresence>
      {active && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            style={{
              position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)',
              zIndex: 20, cursor: 'pointer'
            }}
          />

          {/* Drawer panel */}
          <motion.div
            initial={{ x: isMap ? 0 : -40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: isMap ? 0 : -40, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="glass"
            style={{
              position: 'absolute', top: 0, left: 48, bottom: 0,
              width: isMap ? 'calc(100vw - 48px)' : 380,
              zIndex: 25, overflow: 'hidden',
              borderRight: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '4px 0 30px rgba(0,0,0,0.5)'
            }}
          >
            {React.createElement(drawerComponents[active])}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 3: 写入 MainLayout**

```typescript
// src/components/layout/MainLayout.tsx
import IconSidebar from './IconSidebar';
import DrawerManager from './DrawerManager';
import FloatManager from '../floats/FloatManager';
import OverlayManager from '../overlays/OverlayManager';
import ChatPanel from '../chat/ChatPanel';
import ToastContainer from '../ui/Toast';

export default function MainLayout() {
  return (
    <div style={{
      width: '100vw', height: '100vh', display: 'flex',
      background: '#080810', overflow: 'hidden', position: 'relative'
    }}>
      <IconSidebar />
      <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column' }}>
        <ChatPanel />
        <DrawerManager />
        <FloatManager />
        <OverlayManager />
        <ToastContainer />
      </div>
    </div>
  );
}
```

- [ ] **Step 4: 更新 App.tsx**

```typescript
// src/App.tsx
import { GameProvider } from './context/GameContext';
import MainLayout from './components/layout/MainLayout';

export default function App() {
  return (
    <GameProvider>
      <MainLayout />
    </GameProvider>
  );
}
```

- [ ] **Step 5: 创建占位面板组件 (所有7个panel)**

每个panel创建最小占位：

```typescript
// src/components/panels/StatusPanel.tsx
export default function StatusPanel() {
  return (
    <div style={{ padding: 20, color: '#888', height: '100%', overflow: 'auto' }}>
      <h2 style={{ color: '#c41e3a', letterSpacing: 4, fontSize: 16, marginBottom: 20 }}>界门终端</h2>
      <p>StatusPanel — 稍后实现</p>
    </div>
  );
}
// Similar placeholders for ContractPanel, InventoryPanel, ForumPanel, MapPanel, ProfilePanel, LogPanel
```

- [ ] **Step 6: 创建占位 FloatManager, OverlayManager, ChatPanel, Toast**

All minimal placeholders that just return null or placeholder divs.

- [ ] **Step 7: 验证布局**

Run `npm run dev`, verify:
- 左侧48px图标栏可见，7个图标 + 門logo
- 点击图标，抽屉从左侧滑出（带毛玻璃效果）
- 点击背景关闭抽屉
- 控制台无报错

---

## Phase 3: ChatPanel + 消息系统

### Task 4: ChatPanel — 完整对话系统

**Files:**
- Create: `src/components/chat/ChatInput.tsx`
- Create: `src/components/chat/MessageBubble.tsx`
- Create: `src/components/chat/MessageList.tsx`
- Create: `src/components/chat/ChatPanel.tsx`
- Modify: `src/components/panels/StatusPanel.tsx` (remove placeholder)

- [ ] **Step 1: ChatInput**

```typescript
// src/components/chat/ChatInput.tsx
import { useState, useRef, KeyboardEvent } from 'react';
import { useGame } from '../../context/GameContext';
import { Send } from 'lucide-react';

export default function ChatInput() {
  const [input, setInput] = useState('');
  const { sendMessage, state } = useGame();
  const inputRef = useRef<HTMLInputElement>(null);
  const waiting = state.chat.isWaitingForResponse;

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || waiting) return;
    sendMessage(trimmed);
    setInput('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={{
      padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.05)',
      background: 'rgba(8,8,16,0.9)', backdropFilter: 'blur(8px)'
    }}>
      <div style={{
        display: 'flex', gap: 8, alignItems: 'center',
        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 6, padding: '4px 4px 4px 14px'
      }}>
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={waiting ? '等待界门终端响应...' : '输入你的行动...'}
          disabled={waiting}
          style={{
            flex: 1, background: 'transparent', border: 'none', outline: 'none',
            color: '#ccc', fontSize: 13, fontFamily: 'inherit', letterSpacing: '0.5px'
          }}
        />
        <button
          onClick={handleSend}
          disabled={waiting || !input.trim()}
          style={{
            width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: 'none', borderRadius: 4, cursor: waiting ? 'not-allowed' : 'pointer',
            background: input.trim() ? 'rgba(196,30,58,0.2)' : 'transparent',
            color: input.trim() ? '#c41e3a' : '#444',
            transition: 'all 200ms ease-out'
          }}
        >
          <Send size={14} />
        </button>
      </div>
      {waiting && (
        <div style={{ display: 'flex', gap: 4, marginTop: 8, paddingLeft: 4 }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              width: 4, height: 4, borderRadius: '50%', background: '#c41e3a',
              animation: `pulse-dot 1s ${i * 0.2}s infinite`
            }} />
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: MessageBubble — 多种消息类型渲染**

```typescript
// src/components/chat/MessageBubble.tsx
import { ChatMessage } from '../../types/game';
import { ShieldAlert, Skull, MessageSquare, MapPin } from 'lucide-react';

interface Props {
  message: ChatMessage;
  onEntityClick?: (id: string) => void;
}

const typeStyles: Record<string, { border: string; bg: string; icon?: React.ReactNode }> = {
  'system': { border: '#c41e3a', bg: 'rgba(196,30,58,0.06)', icon: <ShieldAlert size={12} color="#c41e3a" /> },
  'narrative': { border: '#666', bg: 'rgba(26,26,46,0.5)' },
  'entity-whisper': { border: '#7b2fbe', bg: 'rgba(123,47,190,0.06)', icon: <Skull size={12} color="#7b2fbe" /> },
  'companion-thought': { border: '#7ec8e3', bg: 'rgba(126,200,227,0.04)', icon: <MessageSquare size={12} color="#7ec8e3" /> },
  'player-choice': { border: '#7ec8e3', bg: 'rgba(22,33,62,0.5)' },
  'map-update': { border: '#f0c040', bg: 'rgba(240,192,64,0.06)', icon: <MapPin size={12} color="#f0c040" /> },
};

export default function MessageBubble({ message }: Props) {
  const isPlayer = message.type === 'player-choice';
  const style = typeStyles[message.type] || typeStyles.narrative;

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      alignItems: isPlayer ? 'flex-end' : 'flex-start',
      marginBottom: 16, padding: '0 16px'
    }}>
      {/* Sender label */}
      {message.sender && (
        <div style={{ fontSize: 10, color: message.senderColor || '#888', marginBottom: 4, letterSpacing: 2 }}>
          {message.sender}
        </div>
      )}

      {/* Bubble */}
      <div style={{
        maxWidth: '72%', padding: '10px 16px', borderRadius: isPlayer ? '12px 2px 12px 12px' : '2px 12px 12px 12px',
        background: isPlayer ? 'rgba(22,33,62,0.6)' : style.bg,
        borderLeft: isPlayer ? 'none' : `2px solid ${style.border}`,
        borderRight: isPlayer ? `1px solid rgba(126,200,227,0.15)` : 'none',
        color: isPlayer ? '#7ec8e3' : '#ccc',
        fontSize: 13, lineHeight: 1.7, position: 'relative',
        fontStyle: message.type === 'entity-whisper' ? 'italic' : 'normal',
        transition: 'all 200ms ease-out',
        cursor: message.type === 'map-update' ? 'pointer' : 'default'
      }}
        className="hover:brightness-110"
      >
        {style.icon && (
          <span style={{ marginRight: 6, verticalAlign: 'middle' }}>{style.icon}</span>
        )}
        {message.content}
        {message.type === 'map-update' && (
          <span style={{ color: '#f0c040', fontSize: 10, marginLeft: 6, cursor: 'pointer' }}>[查看地图]</span>
        )}
      </div>

      {/* Timestamp */}
      <div style={{ fontSize: 9, color: '#444', marginTop: 4 }}>
        {new Date(message.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: MessageList — 消息滚动容器**

```typescript
// src/components/chat/MessageList.tsx
import { useEffect, useRef } from 'react';
import { useGame } from '../../context/GameContext';
import MessageBubble from './MessageBubble';

export default function MessageList() {
  const { state } = useGame();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.chat.messages]);

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: '16px 0' }}>
      {state.chat.messages.length === 0 && (
        <div style={{
          textAlign: 'center', padding: '40px 20px', color: '#444',
          fontSize: 13, letterSpacing: 4
        }}>
          界门终端已就绪<br />
          <span style={{ fontSize: 10, color: '#333' }}>输入指令开始征召...</span>
        </div>
      )}
      {state.chat.messages.map(msg => (
        <MessageBubble key={msg.id} message={msg} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
```

- [ ] **Step 4: ChatPanel — 组装**

```typescript
// src/components/chat/ChatPanel.tsx
import MessageList from './MessageList';
import ChatInput from './ChatInput';

export default function ChatPanel() {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <MessageList />
      <ChatInput />
    </div>
  );
}
```

- [ ] **Step 5: 验证对话系统**

Run `npm run dev`, verify:
- 输入文字并按Enter发送，显示玩家消息气泡（右对齐，蓝色）
- 1.5-3秒后自动收到系统+叙述回复
- 输入"调查"触发诡异低语消息
- 输入"进入"可能触发地图更新消息
- 等待时显示三个脉冲点，输入框禁用

---

## Phase 4: UI基础组件

### Task 5: Toast + Badge + GlassCard + StatusBar + GlitchText + RarityFrame

**Files:**
- Create: `src/components/ui/Toast.tsx`
- Create: `src/components/ui/Badge.tsx`
- Create: `src/components/ui/GlassCard.tsx`
- Create: `src/components/ui/StatusBar.tsx`
- Create: `src/components/ui/GlitchText.tsx`
- Create: `src/components/ui/RarityFrame.tsx`

- [ ] **Step 1: Toast通知组件**

```typescript
// src/components/ui/Toast.tsx
import { AnimatePresence, motion } from 'framer-motion';
import { useGame } from '../../context/GameContext';
import { ShieldAlert, AlertTriangle, CheckCircle, Skull } from 'lucide-react';
import { useEffect } from 'react';

const toastConfig = {
  system: { icon: ShieldAlert, border: '#7ec8e3', bg: 'rgba(126,200,227,0.08)' },
  warning: { icon: AlertTriangle, border: '#c41e3a', bg: 'rgba(196,30,58,0.08)' },
  success: { icon: CheckCircle, border: '#4ade80', bg: 'rgba(74,222,128,0.06)' },
  occult: { icon: Skull, border: '#7b2fbe', bg: 'rgba(123,47,190,0.08)' },
};

export default function ToastContainer() {
  const { state, dispatch } = useGame();

  useEffect(() => {
    state.ui.toasts.forEach(t => {
      setTimeout(() => dispatch({ type: 'REMOVE_TOAST', id: t.id }), 3000);
    });
  }, [state.ui.toasts]);

  return (
    <div style={{ position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 100, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <AnimatePresence>
        {state.ui.toasts.map(t => {
          const cfg = toastConfig[t.type];
          const Icon = cfg.icon;
          return (
            <motion.div
              key={t.id}
              initial={{ y: -30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -30, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="glass"
              style={{
                padding: '10px 18px', borderRadius: 4, display: 'flex', alignItems: 'center', gap: 10,
                borderLeft: `2px solid ${cfg.border}`, background: cfg.bg,
                boxShadow: `0 0 16px ${cfg.border}22`, minWidth: 280
              }}
            >
              <Icon size={14} color={cfg.border} />
              <span style={{ color: '#ccc', fontSize: 12, letterSpacing: 1 }}>{t.message}</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
```

- [ ] **Step 2-6: Badge, GlassCard, StatusBar, GlitchText, RarityFrame**

Each component ~15-40 lines. Key implementations:

**Badge** — 阶位/威胁徽章，圆形SVG辉光动画，接受 `tier: RankTier` 或 `threat: NodeThreat`

**GlassCard** — 通用毛玻璃卡片wrapper，接受 `children, className, onClick, hover`

**StatusBar** — HP/SAN通用条组件，接受 `current, max, color, showWave, waveChaos`

**GlitchText** — 文字Glitch效果，接受 `text, intensity (0-1), active`

**RarityFrame** — 道具稀有度边框动画wrapper，接受 `rarity, children`

Full code in actual files (too verbose for plan inline — each component is self-contained and documented in-IDE).

- [ ] **Step 7: 验证**

Run `npm run dev`, verify no import errors. Components renderable in isolation.

---

## Phase 5-8: 面板实现 (Status → Log)

These phases implement all 7 panels. Each follows the same pattern: write the TSX component with full visual implementation, using GlassCard/StatusBar/Badge/RarityFrame primitives as needed, pulling data from useGame() context.

### Task 6: StatusPanel — 主控制台

**Files:**
- Modify: `src/components/panels/StatusPanel.tsx`

Full implementation includes: HP section (ECG wave SVG + bar), SAN section (brainwave SVG + bar + 40% threshold marker), Rank badge (circular glow SVG, color-only), Currency display, Current zone + 5-segment danger bar, Erosion ring (circular SVG progress), Six attributes grid (体质/精神/灵感/敏捷/意志/阴契). All animations: ECG wave, brainwave, pulse dots, ring glow.

~200 lines of TSX. Visual matches the approved StatusPanel mockup from brainstorming.

### Task 7: ContractPanel — 阴契管理

**Files:**
- Modify: `src/components/panels/ContractPanel.tsx`

Card-based layout. Each entity card: codeName title, 7-color gradient border animation, bond status indicator (active=green pulse dot, dormant=gray dot, backlash=red rapid pulse + crack effect on border), cost text in red at bottom. Hover: scale(1.02) + glow intensify. Click: opens EntityDetailCard float.

Entity cards + companion cards + NPC cards sections. ~150 lines.

### Task 8: InventoryPanel — 行囊仓库

**Files:**
- Modify: `src/components/panels/InventoryPanel.tsx`

Category tabs (装备/消耗品/规则类/媒介类/污染类). Item grid: 56px cards with icon + name + quantity badge. Rarity frames applied via RarityFrame wrapper. Empty state for each category. Item count badges. Click: opens ItemDetailCard float. ~130 lines.

### Task 9: ForumPanel — 界门论坛

**Files:**
- Modify: `src/components/panels/ForumPanel.tsx`

Tab bar: 官方公告(red) / 拍卖行(gold) / 生存法则(blue) / 交流(gray) / 黑市(dim, locked). Post cards with title/author/tags/timestamp. Locked posts show lock overlay. ~120 lines.

### Task 10: MapPanel — 幽墟地图 (最复杂)

**Files:**
- Modify: `src/components/panels/MapPanel.tsx`
- Create: `src/hooks/useMapInteraction.ts`

Three-layer system:
1. **Global map:** SVG with 3 concentric rings, 4 sector dividers, 15+ nodes at coordinates. Click node → Layer 2.
2. **Region split view:** Left 25% info panel (threat, survival rate, description, entities, "enter" button), Right 75% region-specific SVG map with sub-nodes. Click sub-node → Layer 3.
3. **POI detail:** Float with MapPOIDetail.

Features: Breadcrumb navigation, zoom controls (+/-), back button, dynamic "NEW" node animation, node hover glow, click-to-select. Region map has organic boundary shapes. Node colors match threat levels. ~300 lines.

Map interaction hook handles: layer transitions, zoom state, node click/select, breadcrumb, new node detection.

### Task 11: ProfilePanel — 行契者档案

**Files:**
- Modify: `src/components/panels/ProfilePanel.tsx`

Header: codeName + rank badge + profession. Stats: 6 attributes in grid (体质/精神/灵感/敏捷/意志/阴契). Skills section (tree visualization placeholder - simplified as list). Equipment slot. Erosion ring. Mission history stats (success/failure/escape). ~140 lines.

### Task 12: LogPanel — 幽墟日志

**Files:**
- Modify: `src/components/panels/LogPanel.tsx`

Timeline layout: vertical line on left, log entries as expandable nodes. Each entry: date, zone, title, expand to show summary + choices + result badge. Unread entries have red dot indicator. Click marks as read. ~100 lines.

---

## Phase 9: 浮窗组件

### Task 13: FloatManager + EntityDetailCard + InnerThoughtsBubble + ItemDetailCard + MapPOIDetail

**Files:**
- Create: `src/components/floats/FloatManager.tsx`
- Create: `src/components/floats/EntityDetailCard.tsx`
- Create: `src/components/floats/InnerThoughtsBubble.tsx`
- Create: `src/components/floats/ItemDetailCard.tsx`
- Create: `src/components/floats/MapPOIDetail.tsx`

- [ ] **Step 1: FloatManager — 浮窗容器**

Centered modal overlay. AnimatePresence + motion.div for fade/scale entrance. Dark backdrop. Glass card body. Close on backdrop click or X button.

- [ ] **Step 2: EntityDetailCard**

Full entity detail: codeName/trueName, class color indicator, bond status badge, power/agility/sanCost attributes, abilities list, boundSince date, inner thoughts section at bottom (scrollable). ~100 lines.

- [ ] **Step 3: InnerThoughtsBubble**

Semi-transparent bubble, glass effect, dashed line connector to source avatar. Italic text, colored by entity class. Label: "内心低语" or "内心独白". fade-in-up animation. Used inline in EntityDetailCard and triggered from chat. ~60 lines.

- [ ] **Step 4: ItemDetailCard**

Item name + rarity badge + icon (large) + description + effect. RarityFrame around the card. "使用"/"装备"/"丢弃" action buttons depending on category. ~70 lines.

- [ ] **Step 5: MapPOIDetail**

POI name + threat badge + description + "前往探索" action button. Coordinate display. Discovered timestamp. ~50 lines.

---

## Phase 10: 覆盖层组件

### Task 14: OverlayManager + RecruitWarning + SanCrisisEffect

**Files:**
- Modify: `src/components/overlays/OverlayManager.tsx`
- Modify/Create: `src/components/overlays/RecruitWarning.tsx`
- Modify/Create: `src/components/overlays/SanCrisisEffect.tsx`

- [ ] **Step 1: OverlayManager**

Renders RecruitWarning or SanCrisisEffect based on activeOverlay state. AnimatePresence wrapper.

- [ ] **Step 2: RecruitWarning**

Fullscreen dark overlay. Center: large countdown number (30→0, simulated with useState+useEffect interval). Red pulse edge glow. Glitch effect on countdown digits. "确认进入" and "尝试抵抗(消耗SAN)" buttons. Typewriter text warning message. ~120 lines.

- [ ] **Step 3: SanCrisisEffect**

Fullscreen overlay that doesn't block clicks. Layered effects based on sanCrisisLevel (0-1):
- 0.3-0.5: Purple edge vignette (CSS radial-gradient)
- 0.5-0.7: + intermittent horizontal glitch shift (randomized transform)
- 0.7-0.9: + RGB split (text-shadow with r/g/b offsets), enhanced scanlines
- 0.9-1.0: + hallucination text floating (random positioned semi-transparent text), button text scrambled

All effects use CSS @keyframes + randomized intervals via useEffect. ~100 lines.

---

## Phase 11: 集成 + 模拟数据完善

### Task 15: Mock data expansion + 集成测试

**Files:**
- Modify: `src/data/mockData.ts`
- Modify: `src/context/GameContext.tsx` (if needed)

- [ ] **Step 1: 确保mockData覆盖所有模块**

Verify: 15 map nodes with coordinates, 25+ items across 5 categories, 8 log entries, 5 forum posts, 15 chat messages, 3 entities, 2 companions, 1 NPC, all player stats populated.

- [ ] **Step 2: 端到端流程验证**

Manual test in browser:
1. App loads → see chat with initial messages
2. Click terminal icon → StatusPanel slides out with HP/SAN/rank/currency/zone/erosion
3. Click contract icon → ContractPanel with 3 entity cards (different class colors)
4. Click entity card → EntityDetailCard float opens
5. Click inventory icon → InventoryPanel with tabs + items with rarity effects
6. Click item → ItemDetailCard float
7. Click forum icon → ForumPanel with 5 tabs + posts
8. Click map icon → MapPanel global view → click node → region split view → click sub-node → POI detail
9. Click profile icon → ProfilePanel with stats + equipment + mission history
10. Click log icon → LogPanel timeline
11. Type "探索" and send → receive narrative + possible entity whisper + possible map update
12. Click map update in chat → toast notification
13. All drawers close on backdrop click or re-click icon

- [ ] **Step 3: 边缘情况检查**

- Empty chat state: show "界门终端已就绪" message
- No entities in ContractPanel: show "无活跃阴契链接"
- Empty inventory category: show "此分类为空"
- Map node with no sub-nodes: "暂无详细地图数据"
- SAN 100%: no crisis effect
- Rapid drawer toggle: no animation glitches (AnimatePresence handles this)
- Very long message text: word-wrap, max-width 72%

---

## Phase 12: 动画/性能/细节打磨

### Task 16: 全局动画完善 + 性能优化

**Files:**
- Create: `src/utils/animations.ts`
- Modify: Various component files (add Framer Motion transitions)

- [ ] **Step 1: 统一动画variants**

```typescript
// src/utils/animations.ts
import { Variants } from 'framer-motion';

export const drawerVariants: Variants = {
  hidden: { x: -40, opacity: 0 },
  visible: { x: 0, opacity: 1, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
  exit: { x: -40, opacity: 0, transition: { duration: 0.25, ease: 'easeIn' } }
};

export const floatVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 10 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
  exit: { opacity: 0, scale: 0.95, y: 10, transition: { duration: 0.2 } }
};

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } }
};

export const countUp = (target: number, duration: number = 600): { initial: number; animate: number; transition: any } => ({
  initial: 0,
  animate: target,
  transition: { duration: duration / 1000, ease: 'easeOut' }
});
```

- [ ] **Step 2: 添加数值计数动画到StatusPanel**

Use `useMotionValue` + `useSpring` for HP/SAN/Currency number animations. When value changes, spring animate to new value.

- [ ] **Step 3: 性能检查**

- Verify CSS animations use `transform` and `opacity` only (Composite layer)
- Check that inactive drawers are removed from DOM (AnimatePresence `exit` → unmount)
- Glass effect only on drawers and floats (limited instances)
- SVG maps: add `will-change: transform` only on hovered nodes
- No layout thrashing from rapid state updates
- Input debounce: chat input onChange doesn't trigger re-renders of entire tree (React.memo on MessageBubble and other stable components)

- [ ] **Step 4: React.memo 优化**

```typescript
// Apply to stable components:
export default React.memo(MessageBubble);
export default React.memo(IconSidebar);
export default React.memo(StatusBar);
```

- [ ] **Step 5: 最终全流程验证**

Full manual test of all 11 modules, all interactions, all animations, all edge cases. Verify no console errors or warnings. Verify smooth 60fps animations.

---

## 文件清单总览

| 文件 | 行数(估) | 用途 |
|------|---------|------|
| `src/types/game.ts` | ~150 | 全部类型定义 |
| `src/data/mockData.ts` | ~400 | 模拟数据 |
| `src/context/GameContext.tsx` | ~200 | 全局状态+Reducer |
| `src/App.tsx` | ~10 | 入口 |
| `src/main.tsx` | ~10 | Vite入口 |
| `src/index.css` | ~120 | Tailwind+CSS变量+keyframes |
| `src/components/layout/IconSidebar.tsx` | ~60 | 左侧导航栏 |
| `src/components/layout/DrawerManager.tsx` | ~50 | 抽屉管理 |
| `src/components/layout/MainLayout.tsx` | ~25 | 主布局 |
| `src/components/chat/ChatPanel.tsx` | ~15 | 对话面板组装 |
| `src/components/chat/MessageList.tsx` | ~30 | 消息列表 |
| `src/components/chat/MessageBubble.tsx` | ~70 | 消息气泡 |
| `src/components/chat/ChatInput.tsx` | ~65 | 输入框 |
| `src/components/panels/StatusPanel.tsx` | ~200 | 主控制台 |
| `src/components/panels/ContractPanel.tsx` | ~150 | 阴契管理 |
| `src/components/panels/InventoryPanel.tsx` | ~130 | 行囊仓库 |
| `src/components/panels/ForumPanel.tsx` | ~120 | 界门论坛 |
| `src/components/panels/MapPanel.tsx` | ~300 | 幽墟地图 |
| `src/components/panels/ProfilePanel.tsx` | ~140 | 行契者档案 |
| `src/components/panels/LogPanel.tsx` | ~100 | 幽墟日志 |
| `src/components/floats/FloatManager.tsx` | ~40 | 浮窗管理 |
| `src/components/floats/EntityDetailCard.tsx` | ~100 | 实体详情 |
| `src/components/floats/InnerThoughtsBubble.tsx` | ~60 | 心里话气泡 |
| `src/components/floats/ItemDetailCard.tsx` | ~70 | 道具详情 |
| `src/components/floats/MapPOIDetail.tsx` | ~50 | 地图POI详情 |
| `src/components/overlays/OverlayManager.tsx` | ~30 | 覆盖层管理 |
| `src/components/overlays/RecruitWarning.tsx` | ~120 | 征召警告 |
| `src/components/overlays/SanCrisisEffect.tsx` | ~100 | SAN危机 |
| `src/components/ui/Toast.tsx` | ~60 | 通知组件 |
| `src/components/ui/Badge.tsx` | ~50 | 徽章 |
| `src/components/ui/GlassCard.tsx` | ~25 | 毛玻璃卡片 |
| `src/components/ui/StatusBar.tsx` | ~40 | 状态条 |
| `src/components/ui/GlitchText.tsx` | ~30 | Glitch文字 |
| `src/components/ui/RarityFrame.tsx` | ~45 | 稀有度边框 |
| `src/hooks/useMapInteraction.ts` | ~80 | 地图交互 |
| `src/utils/animations.ts` | ~40 | 动画variants |
| **总计** | **~3100** | |

---

*Plan version: 1.0 | Date: 2026-05-24 | Based on spec: 2026-05-24-gate-terminal-design.md*
