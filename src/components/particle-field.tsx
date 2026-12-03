import { memo, useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { categoryOf, innovations } from '@/data';
import { colors } from '@/theme';

/**
 * Home visual: a slow particle cloud that echoes the wall installation (Figma annotation on the home
 * frame: "should have a visual link with the wall visuals"). Styleboard rules applied:
 * - amount follows the data: each product contributes the same number of particles in its group colour
 * - each product gets its own shade of the group colour
 * - slow motion
 * The silhouette is the "Vector 16" shape from the Figma home wireframe, in frame coordinates (402 × 874).
 */
const SHAPE: [number, number][] = [
  [81.2, 600.2], [174.7, 688.2], [196.2, 635.2], [273.7, 600.2], [266.7, 536.7], [253.7, 437.7],
  [290.2, 387.2], [205.2, 324.7], [273.7, 235.7], [238.7, 147.7], [196.2, 95.7], [184.2, 38.2],
  [81.2, 128.7], [38.2, 194.7], [81.2, 283.2], [119.7, 349.7], [102.2, 443.7],
].map(([x, y]) => [x + 23.8, y + 74.8]);

const FRAME_WIDTH = 402;
const PER_PRODUCT = 6;
const LAYERS = 3;
const DRIFT_AMPLITUDE: [number, number][] = [
  [7, -5],
  [-6, 8],
  [4, 6],
];

// Seeded Mulberry32 PRNG instead of Math.random() so the cloud silhouette stays identical across launches.
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Ray-casting point-in-polygon test used during rejection sampling to keep particles inside SHAPE.
function inside(x: number, y: number) {
  let hit = false;
  for (let i = 0, j = SHAPE.length - 1; i < SHAPE.length; j = i++) {
    const [xi, yi] = SHAPE[i];
    const [xj, yj] = SHAPE[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

// Lightens (f > 0) or darkens (f < 0) a group's base hex colour so each innovation has its own subtle shade.
function shade(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) =>
    Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f)),
  );
  return `rgb(${c.join(',')})`;
}

type Particle = { x: number; y: number; r: number; color: string; o: number };

/**
 * Pre-bucketed into 3 depth layers at module load so render never filters all ~1,400 particles.
 * Uses a 3-sample Irwin-Hall approximation (`gauss`) to scatter edges softly instead of hard-clipping SHAPE.
 */
const PARTICLE_LAYERS: Particle[][] = (() => {
  const rand = rng(214);
  const gauss = () => (rand() + rand() + rand() - 1.5) * 1.4;
  const layers: Particle[][] = Array.from({ length: LAYERS }, () => []);

  innovations.forEach((item, idx) => {
    const color = shade(categoryOf(item).color, (rand() - 0.5) * 0.5);
    for (let k = 0; k < PER_PRODUCT; k++) {
      let x = 0;
      let y = 0;
      do {
        x = 40 + rand() * 330;
        y = 100 + rand() * 700;
      } while (!inside(x, y));
      layers[(idx + k) % LAYERS].push({
        x: x + gauss() * 12,
        y: y + gauss() * 12,
        r: 0.6 + rand() * 1.5,
        color,
        o: 0.35 + rand() * 0.6,
      });
    }
  });

  // Ambient dust: the dark hall around the cloud
  for (let k = 0; k < 140; k++) {
    layers[k % LAYERS].push({
      x: rand() * FRAME_WIDTH,
      y: 80 + rand() * 740,
      r: 0.5 + rand(),
      color: colors.textSoft,
      o: 0.08 + rand() * 0.2,
    });
  }

  return layers;
})();

type Props = {
  width: number;
  height: number;
  frameTop: number;
  frameHeight: number;
};

export const ParticleField = memo(function ParticleField({ width, height, frameTop, frameHeight }: Props) {
  // Stored in useState rather than useRef because the React Compiler `react-hooks/refs` rule forbids reading refs during render.
  const drift = useState(() => [0, 1, 2].map(() => new Animated.Value(0)))[0];
  const fadeIn = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    const fadeAnim = Animated.timing(fadeIn, { toValue: 1, duration: 1400, useNativeDriver: true });
    fadeAnim.start();
    const loops = drift.map((v, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(v, { toValue: 1, duration: 5200 + i * 1700, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(v, { toValue: 0, duration: 5200 + i * 1700, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]),
      ),
    );
    loops.forEach((l) => l.start());
    return () => {
      fadeAnim.stop();
      loops.forEach((l) => l.stop());
    };
  }, [drift, fadeIn]);

  if (!width || !height) return null;
  const sx = width / FRAME_WIDTH;
  const sy = height / frameHeight;

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: fadeIn }]}>
      {drift.map((v, layer) => (
        <Animated.View
          key={layer}
          style={[
            StyleSheet.absoluteFill,
            {
              transform: [
                { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, DRIFT_AMPLITUDE[layer][0]] }) },
                { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, DRIFT_AMPLITUDE[layer][1]] }) },
              ],
            },
          ]}
        >
          <Svg width={width} height={height}>
            {PARTICLE_LAYERS[layer].map((p, i) => (
              <Circle key={i} cx={p.x * sx} cy={(p.y - frameTop) * sy} r={p.r} fill={p.color} opacity={p.o} />
            ))}
          </Svg>
        </Animated.View>
      ))}
    </Animated.View>
  );
});
