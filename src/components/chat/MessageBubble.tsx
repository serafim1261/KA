import { useGame } from '../../context/GameContext';
import { ChatMessage } from '../../types/game';
import { ShieldAlert, Skull, MessageSquare, MapPin } from 'lucide-react';

interface Props { message: ChatMessage; }

const typeStyles: Record<string, { border: string; bg: string }> = {
  'system': { border: '#c41e3a', bg: 'rgba(196,30,58,0.06)' },
  'narrative': { border: '#555', bg: 'rgba(26,26,46,0.5)' },
  'entity-whisper': { border: '#7b2fbe', bg: 'rgba(123,47,190,0.06)' },
  'companion-thought': { border: '#7ec8e3', bg: 'rgba(126,200,227,0.04)' },
  'player-choice': { border: '#7ec8e3', bg: 'rgba(22,33,62,0.6)' },
  'map-update': { border: '#f0c040', bg: 'rgba(240,192,64,0.06)' },
};

const typeIcons: Record<string, React.ReactNode> = {
  'system': <ShieldAlert size={12} color="#c41e3a" />,
  'entity-whisper': <Skull size={12} color="#7b2fbe" />,
  'companion-thought': <MessageSquare size={12} color="#7ec8e3" />,
  'map-update': <MapPin size={12} color="#f0c040" />,
};

export default function MessageBubble({ message }: Props) {
  const { state } = useGame();
  const isPlayer = message.type === 'player-choice';
  const style = typeStyles[message.type] || typeStyles.narrative;
  const icon = typeIcons[message.type];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: isPlayer ? 'flex-end' : 'flex-start', marginBottom: 16, padding: '0 16px' }}>
      {message.sender && (
        <div style={{ fontSize: 10, color: message.senderColor || '#888', marginBottom: 4, letterSpacing: 2 }}>
          {icon}{' '}{message.sender}
        </div>
      )}
      <div style={{
        maxWidth: '72%', padding: '10px 16px',
        borderRadius: isPlayer ? '12px 2px 12px 12px' : '2px 12px 12px 12px',
        background: style.bg, borderLeft: isPlayer ? 'none' : `2px solid ${style.border}`,
        borderRight: isPlayer ? '1px solid rgba(126,200,227,0.15)' : 'none',
        color: isPlayer ? '#7ec8e3' : '#ccc', fontSize: 13, lineHeight: 1.7,
        fontStyle: message.type === 'entity-whisper' ? 'italic' : 'normal',
        whiteSpace: 'pre-wrap'
      }}>
        {!message.sender && icon && <span style={{ marginRight: 6 }}>{icon}</span>}
        {message.content}
        {message.type === 'map-update' && (
          <span style={{ color: '#f0c040', fontSize: 10, marginLeft: 6, cursor: 'pointer', textDecoration: 'underline' }}
            onClick={() => {
              const node = state.world.mapNodes.find(n => n.id === message.mapNodeId);
              if (node) {
                // Trigger map drawer
              }
            }}>
            [查看地图]
          </span>
        )}
      </div>
      <div style={{ fontSize: 9, color: '#444', marginTop: 4 }}>
        {new Date(message.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
      </div>
    </div>
  );
}
