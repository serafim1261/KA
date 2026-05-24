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
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#444', fontSize: 13, letterSpacing: 4 }}>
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
