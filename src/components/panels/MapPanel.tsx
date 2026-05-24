import { useGame } from '../../context/GameContext';
import { MapNode, SubMapNode, NodeThreat } from '../../types/game';
import { ChevronLeft, Plus, Minus, MapPin } from 'lucide-react';
import { useState } from 'react';

const threatColors: Record<NodeThreat, string> = {
  safe: '#4ade80', low: '#7ec8e3', medium: '#f0c040', high: '#c41e3a', s_rank: '#ff4444', unknown: '#444'
};

const threatLabels: Record<NodeThreat, string> = {
  safe: '安全', low: '低风险', medium: '中风险', high: '高风险', s_rank: 'S级', unknown: '未知'
};

const ringColors: Record<string, string> = { inner: 'rgba(74,222,128,0.15)', buffer: 'rgba(126,200,227,0.12)', outer: 'rgba(196,30,58,0.1)' };
const ringStrokes: Record<string, string> = { inner: 'rgba(74,222,128,0.2)', buffer: 'rgba(126,200,227,0.18)', outer: 'rgba(196,30,58,0.15)' };

export default function MapPanel() {
  const { state, dispatch, openFloat } = useGame();
  const [zoom, setZoom] = useState(1);
  const { world } = state;
  const selectedNode = world.mapNodes.find(n => n.id === world.selectedRegionId);

  const goToRegion = (node: MapNode) => {
    dispatch({ type: 'SET_MAP_LAYER', layer: 'region', regionId: node.id });
  };

  const goBack = () => {
    dispatch({ type: 'SET_MAP_LAYER', layer: 'global', regionId: null, poiId: null });
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ background: 'rgba(74,222,128,0.06)', borderBottom: '1px solid rgba(74,222,128,0.12)', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {world.currentMapLayer !== 'global' && (
            <button onClick={goBack} style={{ background: 'transparent', border: 'none', color: '#888', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', gap: 4 }}>
              <ChevronLeft size={14} />
            </button>
          )}
          <div>
            <div style={{ color: '#4ade80', fontSize: 14, fontWeight: 'bold', letterSpacing: 4 }}>
              {world.currentMapLayer === 'global' ? '幽墟地图' : selectedNode?.name || '区域详情'}
            </div>
            <div style={{ color: 'rgba(74,222,128,0.4)', fontSize: 9 }}>VOID MAP // SECTOR SCAN</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={() => setZoom(z => Math.max(0.6, z - 0.1))} style={{ width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 3, color: '#888', cursor: 'pointer' }}>
            <Minus size={12} />
          </button>
          <button onClick={() => setZoom(z => Math.min(1.6, z + 0.1))} style={{ width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 3, color: '#888', cursor: 'pointer' }}>
            <Plus size={12} />
          </button>
        </div>
      </div>

      {world.currentMapLayer === 'global' ? (
        <GlobalMap nodes={world.mapNodes} zoom={zoom} onNodeClick={goToRegion} />
      ) : selectedNode ? (
        <RegionMap node={selectedNode} onSubNodeClick={(sub) => openFloat('map-poi', sub)} />
      ) : null}
    </div>
  );
}

function GlobalMap({ nodes, zoom, onNodeClick }: { nodes: MapNode[]; zoom: number; onNodeClick: (n: MapNode) => void }) {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const viewSize = 520 * zoom;
  const center = 260;

  return (
    <div style={{ flex: 1, overflow: 'auto', background: 'rgba(4,4,8,0.6)', position: 'relative' }}>
      {/* Scanlines overlay */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.01) 0px, rgba(255,255,255,0.01) 2px, transparent 2px, transparent 4px)', zIndex: 2 }} />

      <div style={{ padding: 20, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100%' }}>
        <svg viewBox={`${center - viewSize / 2} ${center - viewSize / 2} ${viewSize} ${viewSize}`} width="100%" height="100%" style={{ maxWidth: 600, maxHeight: 600, transition: 'all 0.3s ease-out' }}>
          {/* Concentric rings */}
          {['inner', 'buffer', 'outer'].map((ring, i) => {
            const r = 100 + i * 80;
            return (
              <g key={ring}>
                <circle cx={center} cy={center} r={r} fill="none" stroke={ringStrokes[ring]} strokeWidth="0.8" strokeDasharray="6 4" opacity={0.6}>
                  <animate attributeName="stroke-dashoffset" values="0;20" dur="4s" repeatCount="indefinite" />
                </circle>
                <circle cx={center} cy={center} r={r} fill={ringColors[ring]} opacity={0.3} />
              </g>
            );
          })}

          {/* Sector dividers */}
          <line x1={center} y1={40} x2={center} y2={480} stroke="rgba(255,255,255,0.04)" strokeWidth="0.6" strokeDasharray="3 6" />
          <line x1={40} y1={center} x2={480} y2={center} stroke="rgba(255,255,255,0.04)" strokeWidth="0.6" strokeDasharray="3 6" />
          <line x1={center + 100} y1={center - 160} x2={center - 100} y2={center + 160} stroke="rgba(255,255,255,0.02)" strokeWidth="0.4" />
          <line x1={center - 100} y1={center - 160} x2={center + 100} y2={center + 160} stroke="rgba(255,255,255,0.02)" strokeWidth="0.4" />

          {/* Zone labels */}
          <text x={center} y={60} fill="rgba(255,255,255,0.08)" fontSize="10" textAnchor="middle">北·镜渊</text>
          <text x={center} y={478} fill="rgba(255,255,255,0.08)" fontSize="10" textAnchor="middle">南·骨海</text>
          <text x={60} y={center + 4} fill="rgba(255,255,255,0.08)" fontSize="10" textAnchor="middle">西·死兆回廊</text>
          <text x={460} y={center + 4} fill="rgba(255,255,255,0.08)" fontSize="10" textAnchor="middle">东·血月平原</text>

          {/* Grid lines */}
          {[80, 160, 240, 320, 400].map(pos => (
            <g key={pos}>
              <line x1={pos} y1={30} x2={pos} y2={490} stroke="rgba(255,255,255,0.015)" strokeWidth="0.4" />
              <line x1={30} y1={pos} x2={490} y2={pos} stroke="rgba(255,255,255,0.015)" strokeWidth="0.4" />
            </g>
          ))}

          {/* Map nodes */}
          {nodes.map(node => {
            const isHovered = hoveredNode === node.id;
            const color = threatColors[node.threat];
            const r = node.subNodes.length > 0 ? 8 : 5;
            return (
              <g key={node.id} onClick={() => onNodeClick(node)} onMouseEnter={() => setHoveredNode(node.id)} onMouseLeave={() => setHoveredNode(null)}
                style={{ cursor: 'pointer' }}>
                {/* Glow ring */}
                {isHovered && (
                  <circle cx={node.x} cy={node.y} r={r + 8} fill="none" stroke={color} strokeWidth="1" opacity="0.4">
                    <animate attributeName="r" values={`${r + 8};${r + 14};${r + 8}`} dur="1.5s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.4;0.1;0.4" dur="1.5s" repeatCount="indefinite" />
                  </circle>
                )}
                {/* Node circle */}
                <circle cx={node.x} cy={node.y} r={r} fill={`${color}22`} stroke={color} strokeWidth={isHovered ? 2 : 1} opacity={node.isDiscovered ? 1 : 0.3}>
                  {node.isNew && <animate attributeName="opacity" values="0.5;1;0.5" dur="1s" repeatCount="indefinite" />}
                </circle>
                {/* Inner dot for larger nodes */}
                {node.subNodes.length > 0 && <circle cx={node.x} cy={node.y} r={2} fill={color} opacity={0.6} />}
                {/* NEW label */}
                {node.isNew && (
                  <text x={node.x} y={node.y - r - 6} fill={color} fontSize="6" textAnchor="middle" style={{ animation: 'pulse-dot 1s infinite' }}>NEW</text>
                )}
                {/* Name label */}
                <text x={node.x} y={node.y + r + 12} fill={node.isDiscovered ? (isHovered ? color : '#888') : '#444'} fontSize="7" textAnchor="middle" opacity={0.8}>{node.name}</text>
              </g>
            );
          })}

          {/* Central hub */}
          <circle cx={center} cy={center} r={14} fill="rgba(74,222,128,0.05)" stroke="#4ade80" strokeWidth="1.2">
            <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle cx={center} cy={center} r={4} fill="#4ade80" opacity="0.8" />
          <text x={center} y={center + 26} fill="#4ade80" fontSize="7" textAnchor="middle" opacity="0.6">界门总局</text>
        </svg>
      </div>
    </div>
  );
}

function RegionMap({ node, onSubNodeClick }: { node: MapNode; onSubNodeClick: (sub: SubMapNode) => void }) {
  const [hoveredSub, setHoveredSub] = useState<string | null>(null);
  const threatColor = threatColors[node.threat];

  return (
    <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
      {/* Left info panel (25%) */}
      <div style={{ width: '35%', minWidth: 200, borderRight: '1px solid rgba(255,255,255,0.05)', padding: 16, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <div style={{ color: threatColor, fontSize: 12, fontWeight: 'bold', letterSpacing: 2, marginBottom: 6 }}>{node.name}</div>
          <div style={{ color: '#666', fontSize: 9 }}>{node.zone} · {node.ring === 'inner' ? '内环' : node.ring === 'buffer' ? '缓冲带' : '外环'}</div>
        </div>

        <div className="glass" style={{ padding: 12, borderRadius: 4 }}>
          <div style={{ color: '#666', fontSize: 8, letterSpacing: 1, marginBottom: 8 }}>威胁评估</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: threatColor, boxShadow: `0 0 8px ${threatColor}` }} />
            <span style={{ color: threatColor, fontSize: 13, fontWeight: 'bold' }}>{threatLabels[node.threat]}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666', fontSize: 9 }}>
            <span>存活率</span>
            <span style={{ color: node.survivalRate > 60 ? '#4ade80' : node.survivalRate > 30 ? '#f0c040' : '#c41e3a' }}>{node.survivalRate}%</span>
          </div>
        </div>

        <div>
          <div style={{ color: '#888', fontSize: 9, marginBottom: 4 }}>区域描述</div>
          <div style={{ color: '#999', fontSize: 10, lineHeight: 1.6 }}>{node.description}</div>
        </div>

        {node.knownEntities.length > 0 && (
          <div>
            <div style={{ color: '#888', fontSize: 9, marginBottom: 6 }}>已知诡异</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {node.knownEntities.map(e => (
                <div key={e} style={{ padding: '4px 10px', background: 'rgba(123,47,190,0.06)', borderLeft: '2px solid #7b2fbe', borderRadius: 2, color: '#7b2fbe', fontSize: 9 }}>{e}</div>
              ))}
            </div>
          </div>
        )}

        {node.subNodes.length === 0 && (
          <div style={{ color: '#444', fontSize: 10, fontStyle: 'italic' }}>暂无详细地图数据</div>
        )}
      </div>

      {/* Right region SVG (75%) */}
      <div style={{ flex: 1, background: 'rgba(4,4,8,0.4)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.008) 0px, rgba(255,255,255,0.008) 2px, transparent 2px, transparent 4px)', zIndex: 2 }} />
        <div style={{ padding: 20, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg viewBox="0 0 260 200" width="100%" height="90%" style={{ maxWidth: 500 }}>
            {/* Region boundary shape */}
            <path d={node.subNodes.length > 1
              ? `M${node.subNodes[0].x - 30} ${node.subNodes[0].y - 20} Q${node.x - 40} ${node.y - 50} ${node.x + 30} ${node.y - 40} Q${node.subNodes[node.subNodes.length - 1].x + 30} ${node.subNodes[node.subNodes.length - 1].y + 20} ${node.subNodes[node.subNodes.length - 1].x - 20} ${node.subNodes[node.subNodes.length - 1].y + 30} Z`
              : `M${node.x - 40} ${node.y - 30} Q${node.x} ${node.y - 50} ${node.x + 40} ${node.y - 20} Q${node.x + 50} ${node.y + 20} ${node.x} ${node.y + 30} Z`}
              fill={`${threatColor}08`} stroke={`${threatColor}20`} strokeWidth="0.8" strokeDasharray="4 3" />

            {/* Sub-nodes */}
            {node.subNodes.map(sub => {
              const isHovered = hoveredSub === sub.id;
              const sc = threatColors[sub.threat];
              return (
                <g key={sub.id} onClick={() => onSubNodeClick(sub)} onMouseEnter={() => setHoveredSub(sub.id)} onMouseLeave={() => setHoveredSub(null)}
                  style={{ cursor: 'pointer' }}>
                  {isHovered && (
                    <circle cx={sub.x} cy={sub.y} r={10} fill="none" stroke={sc} strokeWidth="1" opacity="0.4">
                      <animate attributeName="r" values="10;16;10" dur="1.5s" repeatCount="indefinite" />
                    </circle>
                  )}
                  <circle cx={sub.x} cy={sub.y} r={isHovered ? 6 : 4} fill={`${sc}22`} stroke={sc} strokeWidth={isHovered ? 1.5 : 0.8} opacity={sub.isDiscovered ? 1 : 0.3}>
                    {sub.isNew && <animate attributeName="opacity" values="0.4;1;0.4" dur="0.8s" repeatCount="indefinite" />}
                  </circle>
                  {sub.isNew && <text x={sub.x} y={sub.y - 8} fill={sc} fontSize="5" textAnchor="middle" style={{ animation: 'pulse-dot 1s infinite' }}>NEW</text>}
                  <text x={sub.x} y={sub.y + 10} fill={sub.isDiscovered ? (isHovered ? sc : '#888') : '#444'} fontSize="6" textAnchor="middle" opacity={0.8}>{sub.name}</text>
                </g>
              );
            })}

            {/* Dashed line from center to sub-nodes */}
            {node.subNodes.map(sub => (
              <line key={`line-${sub.id}`} x1={node.x} y1={node.y} x2={sub.x} y2={sub.y} stroke="rgba(255,255,255,0.06)" strokeWidth="0.4" strokeDasharray="3 3" />
            ))}

            {/* Center marker for the region */}
            <circle cx={node.x} cy={node.y} r={3} fill={threatColor} opacity="0.5" />
            <text x={node.x} y={node.y - 8} fill="#888" fontSize="6" textAnchor="middle" opacity="0.6">{node.name}</text>
          </svg>
        </div>
      </div>
    </div>
  );
}
