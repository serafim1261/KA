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
