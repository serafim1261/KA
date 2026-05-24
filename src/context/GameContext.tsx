import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import { GameState, GameAction, ToastItem, DrawerType, FloatType, OverlayType, ChatMessage } from '../types/game';
import { mockGameState } from '../data/mockData';

const initialState: GameState = mockGameState;

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'TOGGLE_DRAWER':
      return { ...state, ui: { ...state.ui, activeDrawer: state.ui.activeDrawer === action.drawer ? null : action.drawer } };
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
      return { ...state, world: { ...state.world, mapNodes: state.world.mapNodes.map(n => n.id === action.nodeId ? { ...n, isDiscovered: true, isNew: false } : n) } };
    case 'SET_MAP_LAYER':
      return { ...state, world: { ...state.world, currentMapLayer: action.layer, selectedRegionId: action.regionId ?? null, selectedPoiId: action.poiId ?? null } };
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

  const sendMessage = useCallback((content: string) => {
    const playerMsg: ChatMessage = {
      id: `msg-${Date.now()}`, type: 'player-choice', content, timestamp: new Date().toISOString()
    };
    dispatch({ type: 'ADD_MESSAGE', message: playerMsg });
    dispatch({ type: 'SET_WAITING', waiting: true });

    setTimeout(() => {
      const responses = getMockResponse(content, state);
      responses.forEach(msg => dispatch({ type: 'ADD_MESSAGE', message: msg }));
      dispatch({ type: 'SET_WAITING', waiting: false });
    }, 1500 + Math.random() * 2000);
  }, [state]);

  return (
    <GameContext.Provider value={{ state, dispatch, toggleDrawer, closeDrawer, openFloat, closeFloat, showOverlay, hideOverlay, addToast, sendMessage }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}

function getMockResponse(input: string, state: GameState): ChatMessage[] {
  const msgs: ChatMessage[] = [];
  const lower = input.toLowerCase();

  msgs.push({
    id: `sys-${Date.now()}-1`, type: 'system',
    content: '■■ 界门终端 · 指令已接收', timestamp: new Date().toISOString()
  });

  if (lower.includes('进入') || lower.includes('探索') || lower.includes('前进')) {
    msgs.push({
      id: `nar-${Date.now()}-2`, type: 'narrative',
      content: '你踏入了幽墟的领域。空气中弥漫着腐朽与香料混合的诡异气息。脚下的石板路布满了不明来源的暗色液体痕迹。前方，一道血红色的月光透过破碎的天窗洒下，照亮了一扇半掩的青铜门...',
      timestamp: new Date().toISOString()
    });
    if (Math.random() > 0.5) {
      msgs.push({
        id: `map-${Date.now()}-3`, type: 'map-update',
        content: '发现新地点：祭祀前厅', mapNodeId: 'poi-sacrificial-hall', timestamp: new Date().toISOString()
      });
    }
  } else if (lower.includes('调查') || lower.includes('观察') || lower.includes('查看')) {
    msgs.push({
      id: `nar-${Date.now()}-2`, type: 'narrative',
      content: '你集中精神，仔细审视着周围的环境。灵视带来的反馈让你的太阳穴隐隐作痛——这里确实有「它们」残留的痕迹。某种仪式曾在此举行，而且...不久之前。',
      timestamp: new Date().toISOString()
    });
    if (state.contracts.entities.length > 0 && Math.random() > 0.4) {
      const entity = state.contracts.entities[Math.floor(Math.random() * state.contracts.entities.length)];
      msgs.push({
        id: `ent-${Date.now()}-3`, type: 'entity-whisper',
        content: entity.innerThoughts[Math.floor(Math.random() * entity.innerThoughts.length)],
        sender: entity.codeName,
        senderColor: entity.class === 'red' ? '#c41e3a' : entity.class === 'purple' ? '#7b2fbe' : '#7ec8e3',
        timestamp: new Date().toISOString()
      });
    }
  } else {
    msgs.push({
      id: `nar-${Date.now()}-2`, type: 'narrative',
      content: '你环顾四周，幽墟的阴影在角落蠕动。每一次呼吸都仿佛吸入了某种不可名状的存在。远处传来若有若无的低语——不知是风声，还是...',
      timestamp: new Date().toISOString()
    });
  }

  return msgs;
}
