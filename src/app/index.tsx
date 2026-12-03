import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ParticleField } from '@/components/particle-field';
import { AppText, Icon, Logo } from '@/components/ui';
import { categoryOfSub, countBy, edition, innovations, Lang, localizedSub } from '@/data';
import { tap, useAppState } from '@/state/app-state';
import { colors, materialColors, space } from '@/theme';

/** Subcategory tags and their positions, taken 1:1 from the Figma "home" frame (402 × 874). */
const TAGS: [string, number, number][] = [
  ['Fixed lighting', 31, 162],
  ['Façade and exterior cladding', 163, 184],
  ['Soft Flooring', 67, 240],
  ['Sanitary ware', 202, 262],
  ['Interior layout/design', 43, 318],
  ['Decorative panels', 206, 340],
  ['Other Interior finishing', 83, 396],
  ['Hard Flooring', 258, 435],
  ['Partition walls and acoustic walls', 27, 474],
  ['Other Building systems', 59, 530],
  ['Interior joinery', 255, 552],
  ['Ceilings', 39, 608],
  ['Exterior joinery', 124, 630],
  ['Wall coverings', 269, 608],
  ['Roof covering', 152, 686],
];
const FRAME_TOP = 100;
const FRAME_HEIGHT = 690;

const subCounts = countBy((i) => i.subcategory.en);
const colorOfSub = (sub: string) => categoryOfSub(sub)?.color ?? materialColors.sand;

type PlacedTag = { sub: string; label: string; left: number; top: number; maxWidth: number };

/**
 * Places tags from the 402×874 Figma coordinates while clamping right-edge overflow (e.g. longer DE labels)
 * and nudging vertically when compact heights (such as iPhone SE) compress adjacent rows.
 */
function placeTags(width: number, height: number, lang: Lang, compact: boolean): PlacedTag[] {
  if (!width || !height) return [];
  const sx = width / 402;
  const sy = height / FRAME_HEIGHT;
  const margin = space.md;
  const tagH = compact ? 21 : 25;
  const gapY = compact ? 3 : 4;
  const charW = compact ? 6.3 : 6.9;
  const chromeW = compact ? 26 : 30;

  const items = TAGS.map(([sub, x, y]) => {
    const label = localizedSub(sub, lang);
    const estW = Math.min(width - margin * 2, chromeW + label.length * charW);
    const left = Math.max(margin, Math.min(x * sx, width - margin - estW));
    const top = Math.max(0, Math.min((y - FRAME_TOP) * sy, height - tagH));
    return { sub, label, left, top, w: estW };
  });

  // Iterative 4-pass collision solver: Figma positions assume a 402×874 English screen, so shorter phones
  // (iPhone SE) or longer German labels can overlap. Tries horizontal separation first, then nudges vertically.
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i];
        const b = items[j];
        const hOverlap = a.left < b.left + b.w + 6 && a.left + a.w + 6 > b.left;
        if (!hOverlap) continue;
        const [upper, lower] = a.top <= b.top ? [a, b] : [b, a];
        const vDist = lower.top - upper.top;
        if (vDist < tagH + gapY) {
          // If both pills fit side by side on this screen width, slide them apart horizontally first
          if (a.w + b.w + margin * 2 + 8 <= width) {
            const [leftItem, rightItem] = a.left <= b.left ? [a, b] : [b, a];
            leftItem.left = Math.max(margin, rightItem.left - leftItem.w - 8);
            rightItem.left = Math.min(width - margin - rightItem.w, leftItem.left + leftItem.w + 8);
            if (leftItem.left + leftItem.w + 6 <= rightItem.left) continue;
          }
          const push = (tagH + gapY - vDist) / 2;
          upper.top = Math.max(0, upper.top - push);
          lower.top = Math.min(height - tagH, upper.top + tagH + gapY);
          if (lower.top - upper.top < tagH + gapY) {
            upper.top = Math.max(0, lower.top - tagH - gapY);
          }
        }
      }
    }
  }

  return items.map(({ sub, label, left, top }) => ({
    sub,
    label,
    left,
    top,
    maxWidth: Math.max(80, width - left - margin),
  }));
}

export default function Home() {
  const insets = useSafeAreaInsets();
  const { lang } = useAppState();
  const [stage, setStage] = useState({ width: 0, height: 0 });
  const compact = stage.height > 0 && stage.height < 560;
  const placed = useMemo(() => placeTags(stage.width, stage.height, lang, compact), [stage.width, stage.height, lang, compact]);

  const openList = (sub?: string) => {
    tap();
    router.push(sub ? { pathname: '/materials', params: { sub } } : '/materials');
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.sm }]}>
      <View style={styles.header}>
        <Logo />
        <View style={{ alignItems: 'flex-end' }}>
          <AppText variant="label" color={colors.accent} style={styles.edition}>
            {edition.city}
          </AppText>
          <AppText variant="label" color={colors.textSoft} style={[styles.edition, { fontWeight: '400' }]}>
            {edition.year}
          </AppText>
        </View>
      </View>
      <AppText variant="small" color={colors.muted} style={styles.intro}>
        Every particle is a real innovation at this edition. Tap a material group to explore it.
      </AppText>

      <View
        style={styles.stage}
        // Equality check avoids redundant re-renders when React Native fires identical onLayout events.
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setStage((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
        }}
      >
        <ParticleField width={stage.width} height={stage.height} frameTop={FRAME_TOP} frameHeight={FRAME_HEIGHT} />
        {placed.map(({ sub, label, left, top, maxWidth }) => (
          <Pressable
            key={sub}
            onPress={() => openList(sub)}
            accessibilityRole="button"
            accessibilityLabel={`${label}, ${subCounts[sub] ?? 0} innovations`}
            hitSlop={compact ? 2 : 5}
            style={({ pressed }) => [
              styles.tag,
              compact && styles.tagCompact,
              { left, top, maxWidth },
              pressed && { backgroundColor: colors.accent },
            ]}
          >
            <View style={[styles.dot, { backgroundColor: colorOfSub(sub) }]} />
            <AppText
              variant="chip"
              color={colors.ink}
              numberOfLines={1}
              style={[{ fontWeight: '700', flexShrink: 1 }, compact && { fontSize: 11, lineHeight: 14 }]}
            >
              {label}
            </AppText>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={() => openList()} style={({ pressed }) => [styles.footer, pressed && { opacity: 0.6 }]} accessibilityRole="button">
        <AppText variant="label" color={colors.textSoft}>
          All {innovations.length} innovations
        </AppText>
        <Icon name="down" size={compact ? 24 : 30} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: space.xl },
  edition: { fontSize: 12, lineHeight: 15, letterSpacing: 0.9 },
  intro: { paddingHorizontal: space.xl, marginTop: space.md, maxWidth: 300 },
  stage: { flex: 1, marginTop: space.sm },
  tag: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.paper,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  tagCompact: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    gap: 5,
  },
  dot: { width: 6, height: 6 },
  footer: { alignItems: 'center', gap: space.sm, paddingTop: space.sm, minHeight: 56 },
});
