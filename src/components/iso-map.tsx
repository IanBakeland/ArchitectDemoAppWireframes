import Svg, { Circle, Ellipse, G, Line, Polygon, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { Platform } from 'react-native';

import { colors, mapColors } from '@/theme';

/**
 * Illustrative venue floor plan modeled after the two-hall A@W layout:
 * - Left (Hall 1): perimeter ring, four inner islands, central vertical island, bar & green feature zones
 * - Middle: T-shaped transit bridge & main entrance ("IN"), where the A@W wall installation sits
 * - Right (Hall 2): north/south perimeter rows, four plaza clusters around a round BAR, and SEMINAR ROOM
 *
 * Stand numbers from the Frankfurt export (1–176) are deterministically mapped onto booth blocks
 * (1–105 in Hall 1, 106+ in Hall 2) because the Excel export contains no booth coordinates.
 * Plan units: 1 unit ≈ 3.2 m, x → right (0..44), y → down (0..18.5).
 */
type Box = { x: number; y: number; w: number; d: number };

type AisleKind = 'north' | 'south' | 'central' | 'west' | 'east';

type Booth = Box & {
  hall: 1 | 2;
  zone: string;
  aisle: AisleKind;
};

const HALL_1: Box = { x: 0.4, y: 0.8, w: 18.6, d: 15.4 };
const BRIDGE: Box = { x: 19.0, y: 7.2, w: 7.0, d: 2.6 };
const ENTRANCE: Box = { x: 21.0, y: 9.8, w: 3.0, d: 7.6 };
const HALL_2: Box = { x: 26.0, y: 0.4, w: 17.6, d: 16.2 };

const GREEN_ZONES: Box[] = [
  { x: 12.2, y: 5.4, w: 0.65, d: 2.2 },
  { x: 12.2, y: 9.4, w: 0.65, d: 2.2 },
  { x: 39.4, y: 2.0, w: 2.8, d: 3.6 },
  { x: 39.4, y: 11.4, w: 2.8, d: 3.6 },
];

const BAR_LEFT = { x: 1.9, y: 8.5, r: 0.9 };
const BAR_RIGHT = { x: 32.8, y: 8.5, r: 1.25 };
const SEMINAR = { x: 41.0, y: 8.5, r: 1.85 };

const STAND_H = 0.95;
const YOU: [number, number] = [22.5, 8.5];

const BOOTHS: Booth[] = (() => {
  const list: Booth[] = [];
  const add = (hall: 1 | 2, zone: string, aisle: AisleKind, x: number, y: number, w: number, d: number) => {
    list.push({ hall, zone, aisle, x, y, w, d });
  };

  // Hall 1 (Left) — 33 booth blocks
  for (const x of [1.6, 3.6, 5.6, 7.6, 9.6, 11.4, 13.2, 15.0, 16.7]) {
    add(1, 'north perimeter', 'north', x, 1.8, 1.5, 1.8);
  }
  add(1, 'west lounge wing', 'north', 1.4, 4.9, 1.4, 1.8);
  for (const x of [4.3, 6.1, 7.9]) {
    add(1, 'north-west island', 'north', x, 5.4, 1.5, 1.9);
  }
  add(1, 'central island', 'north', 10.4, 5.4, 1.5, 1.8);
  add(1, 'central island', 'central', 10.4, 7.6, 1.5, 1.8);
  add(1, 'central island', 'south', 10.4, 9.8, 1.5, 1.8);
  for (const x of [14.2, 15.9]) {
    add(1, 'north-east island', 'central', x, 5.4, 1.4, 1.9);
    add(1, 'south-east island', 'central', x, 9.7, 1.4, 1.9);
  }
  for (const x of [4.3, 6.1, 7.9]) {
    add(1, 'south-west island', 'south', x, 9.7, 1.5, 1.9);
  }
  add(1, 'west lounge wing', 'south', 1.4, 10.3, 1.4, 1.8);
  for (const x of [1.6, 3.6, 5.6, 7.6, 9.6, 11.4, 13.2, 15.0, 16.7]) {
    add(1, 'south perimeter', 'south', x, 13.4, 1.5, 1.8);
  }

  // Hall 2 (Right) — 22 booth blocks
  for (const x of [28.0, 30.0, 32.0, 34.0, 36.0]) {
    add(2, 'north perimeter', 'north', x, 1.2, 1.6, 1.8);
  }
  for (const x of [28.0, 29.9, 34.1, 36.0]) {
    add(2, 'upper bar plaza', 'north', x, 4.6, 1.6, 1.7);
  }
  add(2, 'west bar plaza', 'west', 28.0, 6.6, 1.5, 1.4);
  add(2, 'west bar plaza', 'west', 28.0, 9.0, 1.5, 1.4);
  add(2, 'east seminar plaza', 'east', 36.1, 6.6, 1.5, 1.4);
  add(2, 'east seminar plaza', 'east', 36.1, 9.0, 1.5, 1.4);
  for (const x of [28.0, 29.9, 34.1, 36.0]) {
    add(2, 'lower bar plaza', 'south', x, 10.7, 1.6, 1.7);
  }
  for (const x of [28.0, 30.0, 32.0, 34.0, 36.0]) {
    add(2, 'south perimeter', 'south', x, 14.0, 1.6, 1.8);
  }

  return list;
})();

const HALL_1_BOOTHS = BOOTHS.filter((b) => b.hall === 1);
const HALL_2_BOOTHS = BOOTHS.filter((b) => b.hall === 2);

function boothIndexFor(stand: number): number {
  const safe = Number.isFinite(stand) && stand > 0 ? Math.floor(stand) : 1;
  if (safe <= 105) {
    const slot = Math.floor(((safe - 1) / 105) * HALL_1_BOOTHS.length) % HALL_1_BOOTHS.length;
    return BOOTHS.indexOf(HALL_1_BOOTHS[slot]);
  }
  const span = Math.max(1, safe - 106);
  const slot = Math.floor((span / 72) * HALL_2_BOOTHS.length) % HALL_2_BOOTHS.length;
  return BOOTHS.indexOf(HALL_2_BOOTHS[slot]);
}

export type StandRouteInfo = {
  hall: 1 | 2;
  direction: 'left' | 'right';
  aisleLabel: string;
  zone: string;
  meters: number;
  minutes: number;
  legs: [number, number][][];
};

export function standRouteInfo(stand: number): StandRouteInfo {
  const b = BOOTHS[boothIndexFor(stand)];
  const cx = b.x + b.w / 2;
  const cy = b.y + b.d / 2;
  let legs: [number, number][][];
  let aisleLabel = 'central aisle';

  if (b.hall === 1) {
    const entry: [number, number] = [13.45, 8.5];
    if (b.aisle === 'central' && b.x > 13.5) {
      const front = cy < 8.5 ? b.y + b.d + 0.25 : b.y - 0.25;
      aisleLabel = 'central bridge aisle';
      legs = [
        [YOU, [19.0, 8.5]],
        [[19.0, 8.5], [cx, 8.5]],
        [[cx, 8.5], [cx, front]],
      ];
    } else if (b.aisle === 'central') {
      aisleLabel = 'north aisle';
      legs = [
        [YOU, entry],
        [entry, [13.45, 4.5], [9.7, 4.5]],
        [[9.7, 4.5], [9.7, cy], [b.x - 0.25, cy]],
      ];
    } else {
      const ay = b.aisle === 'north' ? 4.5 : 12.5;
      aisleLabel = b.aisle === 'north' ? 'north aisle' : 'south aisle';
      if (b.zone === 'west lounge wing') {
        legs = [
          [YOU, entry],
          [entry, [13.45, ay], [3.5, ay]],
          [[3.5, ay], [3.5, cy], [b.x + b.w + 0.25, cy]],
        ];
      } else {
        const front = cy < ay ? b.y + b.d + 0.25 : b.y - 0.25;
        legs = [
          [YOU, entry],
          [entry, [13.45, ay], [cx, ay]],
          [[cx, ay], [cx, front]],
        ];
      }
    }
  } else {
    const entry: [number, number] = [27.1, 8.5];
    if (b.aisle === 'west') {
      aisleLabel = 'west promenade';
      legs = [
        [YOU, entry],
        [entry, [27.1, cy]],
        [[27.1, cy], [b.x - 0.25, cy]],
      ];
    } else if (b.aisle === 'east') {
      const ay = cy < 8.5 ? 3.8 : 13.2;
      aisleLabel = cy < 8.5 ? 'north aisle' : 'south aisle';
      legs = [
        [YOU, entry],
        [entry, [27.1, ay], [38.3, ay]],
        [[38.3, ay], [38.3, cy], [b.x + b.w + 0.25, cy]],
      ];
    } else {
      const ay = b.aisle === 'north' ? 3.8 : 13.2;
      aisleLabel = b.aisle === 'north' ? 'north aisle' : 'south aisle';
      const front = cy < ay ? b.y + b.d + 0.25 : b.y - 0.25;
      legs = [
        [YOU, entry],
        [entry, [27.1, ay], [cx, ay]],
        [[cx, ay], [cx, front]],
      ];
    }
  }

  let units = 0;
  for (const leg of legs) {
    for (let i = 1; i < leg.length; i++) {
      units += Math.hypot(leg[i][0] - leg[i - 1][0], leg[i][1] - leg[i - 1][1]);
    }
  }
  const meters = Math.max(25, Math.round((units * 3.2) / 5) * 5);
  const minutes = Math.max(1, Math.round(meters / 65));

  return {
    hall: b.hall,
    direction: b.hall === 1 ? 'left' : 'right',
    aisleLabel,
    zone: b.zone,
    meters,
    minutes,
    legs,
  };
}

const S = 13; // px per plan unit
const COS = Math.cos(Math.PI / 6);
const font = Platform.select({ ios: 'Helvetica Neue', default: 'Helvetica, Arial, sans-serif' });

export function IsoMap({
  stand,
  mode,
  width,
  height,
  progress,
}: {
  stand: number;
  mode: '3d' | '2d';
  width: number;
  height: number;
  /** number of route legs to highlight (0–3) */
  progress: number;
}) {
  const iso = mode === '3d';
  const p = (x: number, y: number, z = 0): [number, number] =>
    iso ? [(x - y) * COS * S, (x + y) * 0.5 * S - z * S] : [x * S, y * S];
  const pts = (list: [number, number][]) => list.map((q) => q.join(',')).join(' ');
  const floor = (b: Box) => pts([p(b.x, b.y), p(b.x + b.w, b.y), p(b.x + b.w, b.y + b.d), p(b.x, b.y + b.d)]);

  const targetIdx = boothIndexFor(stand);
  const indexed = BOOTHS.map((b, idx) => ({ ...b, target: idx === targetIdx }));
  indexed.sort((a, b) => a.x + a.w / 2 + a.y + a.d / 2 - (b.x + b.w / 2 + b.y + b.d / 2));

  const block = (b: Booth & { target: boolean }, i: number) => {
    const h = iso ? STAND_H : 0;
    const [top, left, right] = b.target ? [colors.accent, mapColors.targetLeft, mapColors.targetRight] : [mapColors.boothTop, mapColors.boothLeft, mapColors.boothRight];
    if (!iso) return <Polygon key={i} points={floor(b)} fill={top} stroke={mapColors.hall} strokeWidth={0.6} />;
    return (
      <G key={i}>
        <Polygon points={pts([p(b.x, b.y + b.d), p(b.x + b.w, b.y + b.d), p(b.x + b.w, b.y + b.d, h), p(b.x, b.y + b.d, h)])} fill={left} />
        <Polygon points={pts([p(b.x + b.w, b.y), p(b.x + b.w, b.y + b.d), p(b.x + b.w, b.y + b.d, h), p(b.x + b.w, b.y, h)])} fill={right} />
        <Polygon points={pts([p(b.x, b.y, h), p(b.x + b.w, b.y, h), p(b.x + b.w, b.y + b.d, h), p(b.x, b.y + b.d, h)])} fill={top} />
      </G>
    );
  };

  const floorCircle = (c: { x: number; y: number; r: number }, stroke: string, fill: string, text?: string) => {
    const [cx, cy] = p(c.x, c.y);
    const rx = iso ? c.r * Math.SQRT2 * COS * S : c.r * S;
    const ry = iso ? c.r * Math.SQRT2 * 0.5 * S : c.r * S;
    return (
      <G key={`${c.x}-${c.y}`}>
        <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={fill} stroke={stroke} strokeWidth={1.1} />
        {text ? (
          <SvgText x={cx} y={cy + 2.5} fontSize={7.5} fontWeight="700" letterSpacing={0.5} fontFamily={font} fill={colors.muted} textAnchor="middle">
            {text}
          </SvgText>
        ) : null}
      </G>
    );
  };

  // Carpet stripe ticks along the central transit bridge and entrance stem (from the venue plan)
  const carpetTicks: [number, number][][] = [];
  for (let x = 14.2; x <= 25.8; x += 1.0) {
    carpetTicks.push([p(x, 8.05), p(x, 8.95)]);
  }
  for (let y = 10.2; y <= 16.8; y += 1.0) {
    carpetTicks.push([p(22.05, y), p(22.95, y)]);
  }

  const { legs } = standRouteInfo(stand);
  const route = legs.flat();
  const done = legs.slice(0, progress).flat();
  const tgt = BOOTHS[targetIdx];
  const [tx, ty] = p(tgt.x + tgt.w / 2, tgt.y + tgt.d / 2, iso ? STAND_H : 0);
  const [yx, yy] = p(...YOU);

  // Frame the active route (You are here → Stand) with extra breathing room for labels and right-side controls
  const focus: [number, number][] = [...route.map((q) => p(...q)), [tx, ty - 34], [yx, yy - 30], [yx, yy + 24]];
  const xs = focus.map((c) => c[0]);
  const ys = focus.map((c) => c[1]);
  const minX = Math.min(...xs) - 70;
  const maxX = Math.max(...xs) + 95;
  const minY = Math.min(...ys) - 48;
  const maxY = Math.max(...ys) + 56;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const vw = Math.max(maxX - minX, ((maxY - minY) * width) / Math.max(1, height), 280);
  const vh = (vw * height) / Math.max(1, width);
  // 3x overscan canvas so native-driver zoom-out (down to 0.55x) and pan reveal the full two-hall plan without clipping
  const vb = [cx - vw * 1.5, cy - vh * 1.5, vw * 3, vh * 3];

  const label = (x: number, y: number, text: string, accent?: boolean) => {
    const w = text.length * 5.5 + 14;
    return (
      <G>
        <Rect x={x - w / 2} y={y - 24} width={w} height={17} fill={accent ? colors.paper : colors.ink} stroke={accent ? 'none' : colors.line} strokeWidth={0.8} />
        <SvgText x={x} y={y - 12.5} fontSize={9.5} fontWeight="700" fontFamily={font} fill={accent ? colors.ink : colors.text} textAnchor="middle">
          {text}
        </SvgText>
      </G>
    );
  };

  const hallLabel = (x: number, y: number, text: string) => {
    const [lx, ly] = p(x, y);
    return (
      <SvgText x={lx} y={ly} fontSize={8.5} fontWeight="700" letterSpacing={0.9} fontFamily={font} fill={colors.muted} textAnchor="middle">
        {text}
      </SvgText>
    );
  };

  return (
    <Svg width={width * 3} height={height * 3} viewBox={vb.join(' ')}>
      {/* Halls & T-shaped transit gallery */}
      <Polygon points={floor(HALL_1)} fill={mapColors.hall} stroke={mapColors.hallEdge} strokeWidth={1.2} />
      <Polygon points={floor(HALL_2)} fill={mapColors.hall} stroke={mapColors.hallEdge} strokeWidth={1.2} />
      <Polygon points={floor(BRIDGE)} fill={mapColors.transit} stroke={mapColors.hallEdge} strokeWidth={1} />
      <Polygon points={floor(ENTRANCE)} fill={mapColors.transit} stroke={mapColors.hallEdge} strokeWidth={1} />

      {/* Green feature zones from the floor plan */}
      {GREEN_ZONES.map((g, i) => (
        <Polygon key={`g-${i}`} points={floor(g)} fill={mapColors.green} stroke={mapColors.greenEdge} strokeWidth={0.9} />
      ))}

      {/* Circular bars & seminar room */}
      {floorCircle(BAR_LEFT, mapColors.boothTop, mapColors.transit, 'BAR')}
      {floorCircle(BAR_RIGHT, mapColors.boothTop, mapColors.transit, 'BAR')}
      {floorCircle(SEMINAR, mapColors.greenEdge, mapColors.seminar, 'SEMINAR')}

      {/* Striped transit walkway */}
      {carpetTicks.map(([[x1, y1], [x2, y2]], i) => (
        <Line key={`t-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={mapColors.carpet} strokeWidth={1} />
      ))}

      {hallLabel(15.2, 17.2, 'HALL [1]')}
      {hallLabel(22.5, 18.4, 'IN · TRANSIT')}
      {hallLabel(30.5, 17.6, 'HALL [2]')}

      {/* Route dashed line & active progress */}
      <Polyline points={pts(route.map((q) => p(...q)))} fill="none" stroke={colors.faint} strokeWidth={2} strokeDasharray="5 4" />
      {progress > 0 ? (
        <Polyline points={pts(done.map((q) => p(...q)))} fill="none" stroke={colors.text} strokeWidth={2.8} strokeDasharray="6 4" />
      ) : null}

      {/* Extruded 3D / 2D booth blocks */}
      {indexed.map(block)}

      {/* You are here marker + callouts */}
      <Circle cx={yx} cy={yy} r={9} fill={colors.text} opacity={0.18} />
      <Circle cx={yx} cy={yy} r={4.5} fill={colors.text} />
      {label(yx, yy, 'You are here · transit hall')}
      {label(tx, ty - 4, `Stand ${stand}`, true)}
    </Svg>
  );
}
