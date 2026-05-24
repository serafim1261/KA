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

  return (
    <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.05)', background: 'rgba(8,8,16,0.9)', backdropFilter: 'blur(8px)' }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, padding: '4px 4px 4px 14px' }}>
        <input
          ref={inputRef} value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
          placeholder={waiting ? '等待界门终端响应...' : '输入你的行动...'}
          disabled={waiting}
          style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#ccc', fontSize: 13, fontFamily: 'inherit', letterSpacing: '0.5px' }}
        />
        <button onClick={handleSend} disabled={waiting || !input.trim()}
          style={{ width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', borderRadius: 4, cursor: waiting ? 'not-allowed' : 'pointer', background: input.trim() && !waiting ? 'rgba(196,30,58,0.2)' : 'transparent', color: input.trim() && !waiting ? '#c41e3a' : '#444', transition: 'all 200ms ease-out' }}>
          <Send size={14} />
        </button>
      </div>
      {waiting && (
        <div style={{ display: 'flex', gap: 4, marginTop: 8, paddingLeft: 4 }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{ width: 4, height: 4, borderRadius: '50%', background: '#c41e3a', animation: `pulse-dot 1s ${i * 0.2}s infinite` }} />
          ))}
        </div>
      )}
    </div>
  );
}
