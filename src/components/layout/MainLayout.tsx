import IconSidebar from './IconSidebar';
import DrawerManager from './DrawerManager';
import FloatManager from '../floats/FloatManager';
import OverlayManager from '../overlays/OverlayManager';
import ChatPanel from '../chat/ChatPanel';
import ToastContainer from '../ui/Toast';

export default function MainLayout() {
  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', background: '#080810', overflow: 'hidden', position: 'relative' }}>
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
