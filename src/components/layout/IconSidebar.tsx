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
    <nav style={{
      width: 48, background: '#0a0a14', borderRight: '1px solid rgba(255,255,255,0.05)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '14px 0', gap: 6,
      flexShrink: 0, zIndex: 10
    }}>
      <div style={{
        width: 28, height: 28, border: '1.5px solid #c41e3a', borderRadius: 4,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 12, background: 'rgba(196,30,58,0.1)', cursor: 'pointer'
      }}>
        <span style={{ color: '#c41e3a', fontSize: 14, fontWeight: 'bold' }}>門</span>
      </div>

      {navItems.map(item => (
        <button
          key={item.id}
          onClick={() => toggleDrawer(item.id)}
          title={item.label}
          style={{
            width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
            borderRadius: 4, cursor: 'pointer', transition: 'all 200ms ease-out',
            background: active === item.id ? 'rgba(255,255,255,0.06)' : 'transparent',
            border: 'none', color: active === item.id ? item.color : '#555',
            position: 'relative'
          }}
        >
          <item.icon size={15} strokeWidth={1.5} />
          {active === item.id && (
            <div style={{
              position: 'absolute', left: -8, top: '50%', transform: 'translateY(-50%)',
              width: 2, height: 16, background: item.color, borderRadius: 1
            }} />
          )}
        </button>
      ))}

      <div style={{ flex: 1 }} />

      {state.ui.sanCrisisLevel > 0 && (
        <div style={{
          width: 20, height: 20, borderRadius: '50%',
          background: `rgba(123,47,190,${0.2 + state.ui.sanCrisisLevel * 0.6})`,
          border: `1px solid rgba(123,47,190,${0.3 + state.ui.sanCrisisLevel * 0.5})`,
          animation: 'pulse-dot 1.5s infinite'
        }} />
      )}
    </nav>
  );
}
