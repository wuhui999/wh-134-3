import { Bird } from '@/data/birds';

interface MigrationRouteMapProps {
  bird: Bird;
  isUnlocked: boolean;
}

function parseWaypoints(route: string): string[] {
  return route.split(/[-–—]/).map(s => s.trim()).filter(Boolean);
}

export default function MigrationRouteMap({ bird, isUnlocked }: MigrationRouteMapProps) {
  if (!isUnlocked) {
    return (
      <div className="mt-3 rounded-lg border border-white/10 bg-wetland-dark/30 p-3 migration-scroll overflow-x-auto">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-white/50 text-xs">🗺️ 迁徙路线</span>
        </div>
        <div className="min-w-[320px] h-[100px] flex items-center justify-center rounded-md border border-dashed border-white/15 bg-wetland-dark/20">
          <span className="text-white/30 text-xs italic">识别此鸟种后解锁迁徙路线图</span>
        </div>
      </div>
    );
  }

  const waypoints = parseWaypoints(bird.migrationRoute);
  const points = [bird.migrationStart, ...waypoints, bird.migrationEnd];
  const uniquePoints = points.filter((p, i, arr) => arr.indexOf(p) === i);

  const pointCount = uniquePoints.length;
  const minPointSpacing = 90;
  const paddingLeft = 55;
  const paddingRight = 55;
  const svgWidth = Math.max(360, paddingLeft + paddingRight + (pointCount - 1) * minPointSpacing);
  const svgHeight = 115;
  const pointY = 38;
  const labelY = 68;
  const spacing = (svgWidth - paddingLeft - paddingRight) / Math.max(pointCount - 1, 1);

  const pointPositions = uniquePoints.map((_, i) => ({
    x: paddingLeft + i * spacing,
    y: pointY,
  }));

  const pathD = pointPositions
    .map((pos, i) => {
      if (i === 0) return `M ${pos.x} ${pos.y}`;
      const prev = pointPositions[i - 1];
      const cpx1 = prev.x + (pos.x - prev.x) * 0.4;
      const cpx2 = prev.x + (pos.x - prev.x) * 0.6;
      return `C ${cpx1} ${prev.y - 18}, ${cpx2} ${pos.y - 18}, ${pos.x} ${pos.y}`;
    })
    .join(' ');

  return (
    <div className="mt-3 rounded-lg border border-white/10 bg-wetland-dark/30 p-3 migration-scroll overflow-x-auto overflow-y-hidden">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-wetland-sky text-xs font-medium">🗺️ 迁徙路线</span>
        <span className="text-white/50 text-xs">({bird.migrationRoute})</span>
      </div>
      <div className="min-w-[320px] w-max">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          width={svgWidth}
          height={svgHeight}
          className="block"
          style={{ maxWidth: 'none', minWidth: '100%' }}
        >
          <defs>
            <linearGradient id={`route-grad-${bird.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6bb5c9" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#c9b458" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#e07a3a" stopOpacity="0.9" />
            </linearGradient>
            <filter id={`glow-${bird.id}`}>
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <marker
              id={`arrow-${bird.id}`}
              viewBox="0 0 12 12"
              refX="9"
              refY="6"
              markerWidth="7"
              markerHeight="7"
              orient="auto"
            >
              <path d="M 0 0 L 12 6 L 0 12 z" fill="#e07a3a" opacity="0.85" />
            </marker>
          </defs>

          <path
            d={pathD}
            fill="none"
            stroke={`url(#route-grad-${bird.id})`}
            strokeWidth="2.5"
            strokeDasharray="7 4"
            strokeLinecap="round"
            markerEnd={`url(#arrow-${bird.id})`}
            opacity="0.9"
            className="migration-path-animated"
          />

          {pointPositions.map((pos, i) => {
            const isStart = i === 0;
            const isEnd = i === pointPositions.length - 1;
            const isMid = !isStart && !isEnd;
            const r = isStart || isEnd ? 7 : 5;
            const fill = isStart ? '#6bb5c9' : isEnd ? '#e07a3a' : '#c9b458';
            const label = uniquePoints[i];

            return (
              <g key={i}>
                {(isStart || isEnd) && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={r + 5}
                    fill={fill}
                    opacity="0.12"
                  />
                )}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={r}
                  fill={fill}
                  filter={isStart || isEnd ? `url(#glow-${bird.id})` : undefined}
                  opacity="0.95"
                />
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={r - 2}
                  fill="none"
                  stroke="rgba(255,255,255,0.45)"
                  strokeWidth="1"
                />
                {isStart && (
                  <text
                    x={pos.x}
                    y={pos.y + 1}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="9"
                    fill="rgba(255,255,255,0.9)"
                  >
                    🏠
                  </text>
                )}
                {isEnd && (
                  <text
                    x={pos.x}
                    y={pos.y + 1}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="9"
                    fill="rgba(255,255,255,0.9)"
                  >
                    🌊
                  </text>
                )}
                <text
                  x={pos.x}
                  y={labelY}
                  textAnchor="middle"
                  fontSize="11"
                  fill={isStart ? '#6bb5c9' : isEnd ? '#e07a3a' : '#c9b458'}
                  fontWeight={isStart || isEnd ? 600 : 400}
                >
                  {label}
                </text>
                {(isStart || isEnd) && (
                  <text
                    x={pos.x}
                    y={labelY + 15}
                    textAnchor="middle"
                    fontSize="9"
                    fill="rgba(255,255,255,0.45)"
                  >
                    {isStart ? '繁殖地' : '越冬地'}
                  </text>
                )}
                {isMid && (
                  <text
                    x={pos.x}
                    y={labelY + 15}
                    textAnchor="middle"
                    fontSize="8.5"
                    fill="rgba(255,255,255,0.35)"
                  >
                    途经
                  </text>
                )}
              </g>
            );
          })}

          <text
            x={pointPositions[0].x}
            y={pointY - 16}
            textAnchor="middle"
            fontSize="10"
            fill="rgba(255,255,255,0.55)"
            fontWeight="500"
          >
            起点
          </text>
          <text
            x={pointPositions[pointPositions.length - 1].x}
            y={pointY - 16}
            textAnchor="middle"
            fontSize="10"
            fill="rgba(255,255,255,0.55)"
            fontWeight="500"
          >
            终点
          </text>
        </svg>
      </div>
    </div>
  );
}
