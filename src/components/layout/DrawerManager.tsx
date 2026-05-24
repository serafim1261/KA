import { useGame } from '../../context/GameContext';
import { DrawerType } from '../../types/game';
import { motion, AnimatePresence } from 'framer-motion';
import StatusPanel from '../panels/StatusPanel';
import ContractPanel from '../panels/ContractPanel';
import InventoryPanel from '../panels/InventoryPanel';
import ForumPanel from '../panels/ForumPanel';
import MapPanel from '../panels/MapPanel';
import ProfilePanel from '../panels/ProfilePanel';
import LogPanel from '../panels/LogPanel';
import React from 'react';

const drawerComponents: Record<DrawerType, React.ComponentType> = {
  status: StatusPanel, contracts: ContractPanel, inventory: InventoryPanel,
  forum: ForumPanel, map: MapPanel, profile: ProfilePanel, log: LogPanel,
};

export default function DrawerManager() {
  const { state, closeDrawer } = useGame();
  const active = state.ui.activeDrawer;
  const isMap = active === 'map';

  return (
    <AnimatePresence>
      {active && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }} onClick={closeDrawer}
            style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 20, cursor: 'pointer' }}
          />
          <motion.div
            initial={{ x: -40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -40, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="glass"
            style={{
              position: 'absolute', top: 0, left: 48, bottom: 0,
              width: isMap ? 'calc(100vw - 48px)' : 380, zIndex: 25, overflow: 'hidden',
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
