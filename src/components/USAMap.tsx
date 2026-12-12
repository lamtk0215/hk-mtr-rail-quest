import React, { useState, useRef, useMemo } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Maximize2, Minimize2 } from 'lucide-react';
import {
  MAP_WIDTH,
  MAP_HEIGHT,
  CITIES,
  CITY_MAP,
  ROUTES,
  ROUTE_COLOR_HEX,
  getCityLabel,
} from '../data/usaMap';
import { City, Route, Player } from '../types/game';
import { canClaimRoute } from '../engine/gameLogic';

interface USAMapProps {
  players: Player[];
  currentPlayer: Player;
  claimedRoutes: Record<string, string>;
  canAct: boolean;
  selectedRouteId: string | null;
  highlightedCities: string[];
  onSelectRoute: (route: Route) => void;
  isFullMap?: boolean;
  onToggleFullMap?: () => void;
  lang?: 'zh' | 'en';
}

function getRouteCurve(from: City, to: City, curveOffset = 0) {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const cx = mx + nx * curveOffset;
  const cy = my + ny * curveOffset;

  // Midpoint on quadratic bezier at t=0.5
  const midX = 0.25 * from.x + 0.5 * cx + 0.25 * to.x;
  const midY = 0.25 * from.y + 0.5 * cy + 0.25 * to.y;

  const path =
    curveOffset === 0
      ? `M ${from.x} ${from.y} L ${to.x} ${to.y}`
      : `M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`;

  return { path, midX, midY };
}

export const USAMap: React.FC<USAMapProps> = ({
  players,
  currentPlayer,
  claimedRoutes,
  canAct,
  selectedRouteId,
  highlightedCities,
  onSelectRoute,
  isFullMap = false,
  onToggleFullMap,
  lang = 'zh',
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{
    dist: number;
    zoom: number;
    midX: number;
    midY: number;
    panX: number;
    panY: number;
  } | null>(null);
  const [hoveredCity, setHoveredCity] = useState<City | null>(null);

  const playerColorById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of players) map[p.id] = p.colorHex;
    return map;
  }, [players]);

  const highlightSet = useMemo(() => new Set(highlightedCities), [highlightedCities]);

  const handleZoomIn = () => setZoom((z) => Math.min(3.2, +(z + 0.3).toFixed(2)));
  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, +(z - 0.3).toFixed(2));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };
  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const isInteractive = Boolean((e.target as HTMLElement).closest('[data-interactive="true"]'));
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      // Start two-finger pinch-to-zoom + pan
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      pinchStartRef.current = {
        dist: Math.max(dist, 10),
        zoom,
        midX,
        midY,
        panX: pan.x,
        panY: pan.y,
      };
      setIsDragging(false);
      dragStartRef.current = null;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture not available
      }
      return;
    }

    if (isInteractive) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = MAP_WIDTH / Math.max(rect.width, 1);
    const scaleY = MAP_HEIGHT / Math.max(rect.height, 1);
    const svgScale = Math.max(scaleX, scaleY);

    // Two-finger pinch zoom + simultaneous pan
    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const scale = dist / pinchStartRef.current.dist;
      const nextZoom = Math.max(1, Math.min(3.2, +(pinchStartRef.current.zoom * scale).toFixed(2)));
      setZoom(nextZoom);

      if (nextZoom === 1) {
        setPan({ x: 0, y: 0 });
      } else {
        const dx = (midX - pinchStartRef.current.midX) * svgScale;
        const dy = (midY - pinchStartRef.current.midY) * svgScale;
        const maxPanX = (MAP_WIDTH * (nextZoom - 1)) / 2 + 220;
        const maxPanY = (MAP_HEIGHT * (nextZoom - 1)) / 2 + 160;
        setPan({
          x: Math.max(-maxPanX, Math.min(maxPanX, pinchStartRef.current.panX + dx)),
          y: Math.max(-maxPanY, Math.min(maxPanY, pinchStartRef.current.panY + dy)),
        });
      }
      return;
    }

    if (!isDragging || !dragStartRef.current) return;
    const dx = (e.clientX - dragStartRef.current.x) * svgScale;
    const dy = (e.clientY - dragStartRef.current.y) * svgScale;
    const maxPanX = (MAP_WIDTH * (zoom - 1)) / 2 + 220;
    const maxPanY = (MAP_HEIGHT * (zoom - 1)) / 2 + 160;
    setPan({
      x: Math.max(-maxPanX, Math.min(maxPanX, dragStartRef.current.panX + dx)),
      y: Math.max(-maxPanY, Math.min(maxPanY, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (activePointersRef.current.size === 1) {
      // Smoothly transition remaining finger into 1-finger pan
      const remaining = Array.from(activePointersRef.current.values())[0];
      setIsDragging(true);
      dragStartRef.current = {
        x: remaining.x,
        y: remaining.y,
        panX: pan.x,
        panY: pan.y,
      };
    } else if (activePointersRef.current.size === 0) {
      setIsDragging(false);
      dragStartRef.current = null;
    }
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.15 : -0.15;
      setZoom((z) => {
        const next = Math.max(1, Math.min(3.2, +(z + delta).toFixed(2)));
        if (next === 1) setPan({ x: 0, y: 0 });
        return next;
      });
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-950 overflow-hidden select-none">
      {/* Zoom & Fullscreen Controls */}
      <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1 bg-slate-900/90 backdrop-blur border border-slate-700/80 rounded-lg p-1 shadow-lg">
        <button
          onClick={handleZoomIn}
          className="p-1.5 rounded hover:bg-slate-800 text-slate-200 transition cursor-pointer"
          title={lang === 'en' ? 'Zoom In' : '放大'}
          aria-label="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={handleZoomOut}
          className="p-1.5 rounded hover:bg-slate-800 text-slate-200 transition cursor-pointer"
          title={lang === 'en' ? 'Zoom Out' : '縮小'}
          aria-label="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={handleReset}
          className="p-1.5 rounded hover:bg-slate-800 text-slate-200 transition cursor-pointer"
          title={lang === 'en' ? 'Reset View' : '重設視角'}
          aria-label="Reset View"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        {onToggleFullMap && (
          <button
            onClick={onToggleFullMap}
            className={`px-2 py-1.5 rounded flex items-center gap-1 text-xs font-bold transition cursor-pointer ${
              isFullMap
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                : 'bg-slate-800 text-slate-100 hover:bg-slate-700'
            }`}
            title={isFullMap ? 'Show Panel' : 'Fullscreen Map'}
          >
            {isFullMap ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'Show Panel' : '展開出牌'}</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{lang === 'en' ? 'Full Map' : '全幕地圖'}</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Legend (only on large screens so mobile landscape stays unobstructed) */}
      <div className="absolute bottom-2.5 left-2.5 z-20 hidden xl:flex items-center gap-3 bg-slate-900/90 backdrop-blur border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs text-slate-300 shadow-lg">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded-full bg-red-600 border border-red-200" />
          {lang === 'en' ? 'Interchange (19)' : '轉車樞紐站 (19)'}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-400 border border-slate-200" />
          {lang === 'en' ? 'Station (16)' : '一般車站 (16)'}
        </span>
        <span className="text-slate-400">
          {lang === 'en' ? 'Pinch to zoom • Drag to pan' : '雙指縮放拖曳 • 點擊路線'}
        </span>
      </div>

      {/* Station Tooltip */}
      {hoveredCity && (
        <div className="absolute top-3 left-3 z-20 bg-slate-900/95 backdrop-blur border border-red-500/40 rounded-lg px-3 py-2 text-xs shadow-xl pointer-events-none max-w-[260px]">
          <div className="font-bold text-white flex items-center gap-1.5">
            {hoveredCity.isNBA && <span className="text-red-400">🚇</span>}
            {getCityLabel(hoveredCity, lang)}
          </div>
          {hoveredCity.isNBA && hoveredCity.teams && (
            <div className="text-amber-300 font-medium mt-0.5">
              {lang === 'en' ? 'Interchange Hub' : `轉車路線：${hoveredCity.teams.join(' / ')}`}
            </div>
          )}
          {!hoveredCity.isNBA && (
            <div className="text-slate-400 mt-0.5">
              {lang === 'en' ? 'MTR Station' : '港鐵車站'}
            </div>
          )}
        </div>
      )}

      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className={`w-full h-full touch-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
      >
        <defs>
          <radialGradient id="oceanGrad" cx="50%" cy="50%" r="65%">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#020617" />
          </radialGradient>
          <linearGradient id="usaLand" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="50%" stopColor="#172033" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background Ocean */}
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#oceanGrad)" />

        <g
          transform={`translate(${MAP_WIDTH / 2 + pan.x}, ${MAP_HEIGHT / 2 + pan.y}) scale(${zoom}) translate(${-MAP_WIDTH / 2}, ${-MAP_HEIGHT / 2})`}
        >
          {/* Subtle grid */}
          <g stroke="#1e293b" strokeWidth="0.8" opacity="0.45">
            {[200, 400, 600, 800, 1000].map((x) => (
              <line key={`gx-${x}`} x1={x} y1={20} x2={x} y2={MAP_HEIGHT - 20} />
            ))}
            {[160, 320, 480, 640].map((y) => (
              <line key={`gy-${y}`} x1={20} y1={y} x2={MAP_WIDTH - 20} y2={y} />
            ))}
          </g>

          {/* Clean subtle Victoria Harbour water band (no harsh polygon outline) */}
          <path
            d="M 280,470 Q 480,488 640,486 T 980,492"
            fill="none"
            stroke="#0c4a6e"
            strokeWidth="36"
            strokeLinecap="round"
            opacity="0.22"
          />

          {/* Decorative Watermark */}
          <text
            x="400"
            y="675"
            fill="#334155"
            fontSize="14"
            fontWeight="700"
            letterSpacing="4"
            opacity="0.6"
          >
            {lang === 'en' ? 'HK MTR RAIL QUEST' : '香港地鐵大冒險'}
          </text>

          {/* Railway Routes */}
          {ROUTES.map((route) => {
            const from = CITY_MAP[route.from];
            const to = CITY_MAP[route.to];
            if (!from || !to) return null;

            const { path, midX, midY } = getRouteCurve(from, to, route.curveOffset ?? 0);
            const ownerId = claimedRoutes[route.id];
            const isClaimed = Boolean(ownerId);
            const isSelected = selectedRouteId === route.id;
            const claimable =
              canAct && !isClaimed && canClaimRoute(currentPlayer, route, claimedRoutes);

            const strokeColor = isClaimed
              ? playerColorById[ownerId] ?? '#f59e0b'
              : (route.customHex ?? ROUTE_COLOR_HEX[route.color]);
            const ownerIdx = isClaimed ? players.findIndex((p) => p.id === ownerId) : -1;
            const ownerTag = ownerIdx >= 0 ? `P${ownerIdx + 1}` : '';

            return (
              <g
                key={route.id}
                data-interactive="true"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectRoute(route);
                }}
                className="cursor-pointer group"
              >
                {/* Invisible wider hit target for touch */}
                <path d={path} fill="none" stroke="transparent" strokeWidth="18" />

                {/* Claimed route outer player-color halo glow */}
                {isClaimed && (
                  <path
                    d={path}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="13"
                    strokeOpacity="0.35"
                    strokeLinecap="round"
                  />
                )}

                {/* Selection or claimable outer glow */}
                {(isSelected || claimable) && !isClaimed && (
                  <path
                    d={path}
                    fill="none"
                    stroke={isSelected ? '#fbbf24' : '#38bdf8'}
                    strokeWidth={isSelected ? 10 : 7}
                    strokeOpacity={isSelected ? 0.55 : 0.25}
                    strokeLinecap="round"
                  />
                )}

                {/* Track bed / dark casing */}
                <path
                  d={path}
                  fill="none"
                  stroke="#020617"
                  strokeWidth={isClaimed ? 10.5 : 5}
                  strokeLinecap="round"
                  opacity={isClaimed ? 0.98 : 0.7}
                />

                {/* Main track line */}
                <path
                  d={path}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isClaimed ? 7.5 : 3}
                  strokeDasharray={isClaimed ? 'none' : '7 5'}
                  strokeLinecap="round"
                  opacity={isClaimed ? 1 : claimable ? 0.9 : 0.45}
                />

                {/* Bright white train cars on claimed routes */}
                {isClaimed && (
                  <path
                    d={path}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2.2"
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                    opacity="0.9"
                  />
                )}

                {/* Midpoint Badge: Owner Tag when claimed, Route Length when unclaimed */}
                {isClaimed ? (
                  <g transform={`translate(${midX}, ${midY})`}>
                    <circle
                      r="10.5"
                      fill={strokeColor}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text
                      y="3.5"
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="8.5"
                      fontWeight="800"
                      stroke="#020617"
                      strokeWidth="2"
                      paintOrder="stroke"
                    >
                      {ownerTag}
                    </text>
                  </g>
                ) : (
                  <g transform={`translate(${midX}, ${midY})`}>
                    <circle
                      r={isSelected ? 10 : 8.5}
                      fill="#0f172a"
                      stroke={isSelected ? '#fbbf24' : strokeColor}
                      strokeWidth={isSelected ? 2.2 : 1.5}
                    />
                    <text
                      y="3.5"
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontSize="9.5"
                      fontWeight="700"
                    >
                      {route.length}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Cities */}
          {CITIES.map((city) => {
            const isHighlighted = highlightSet.has(city.id);
            const enName = city.name.split(' ').slice(1).join(' ') || city.name;
            const label = lang === 'en' ? enName : (city.shortName ?? city.name);

            return (
              <g
                key={city.id}
                transform={`translate(${city.x}, ${city.y})`}
                data-interactive="true"
                onMouseEnter={() => setHoveredCity(city)}
                onMouseLeave={() => setHoveredCity(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  setHoveredCity((prev) => (prev?.id === city.id ? null : city));
                }}
                className="cursor-pointer"
              >
                {/* Mission/Road Trip highlight pulse ring */}
                {isHighlighted && (
                  <circle
                    r={city.isNBA ? 16 : 12}
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="2.5"
                    strokeDasharray="4 3"
                    filter="url(#glow)"
                  />
                )}

                {city.isNBA ? (
                  /* Hong Kong MTR Interchange Emblem */
                  <g>
                    <circle
                      r="9.5"
                      fill="#b91c1c"
                      stroke={isHighlighted ? '#fef08a' : '#fecaca'}
                      strokeWidth="1.8"
                    />
                    {/* Iconic MTR-inspired bars */}
                    <path
                      d="M -4.8 -3.2 L 4.8 -3.2 M -4.8 3.2 L 4.8 3.2 M 0 -3.2 L 0 3.2"
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                    {/* Multi-line major hub dot */}
                    {city.teams && city.teams.length >= 3 && (
                      <circle
                        cx="7.5"
                        cy="-7.5"
                        r="3.8"
                        fill="#fbbf24"
                        stroke="#0f172a"
                        strokeWidth="1"
                      />
                    )}
                  </g>
                ) : (
                  /* Standard Railway Hub */
                  <circle
                    r="5.5"
                    fill="#94a3b8"
                    stroke="#0f172a"
                    strokeWidth="2"
                  />
                )}

                {/* City Label with dark halo for readability */}
                <text
                  x={city.labelDx ?? 0}
                  y={city.labelDy ?? -13}
                  textAnchor={city.labelAnchor ?? 'middle'}
                  fontSize={city.isNBA ? '10.5' : '9.2'}
                  fontWeight={city.isNBA ? '700' : '600'}
                  fill={isHighlighted ? '#fde047' : city.isNBA ? '#f8fafc' : '#cbd5e1'}
                  stroke="#020617"
                  strokeWidth="3.2"
                  paintOrder="stroke"
                >
                  {label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};
