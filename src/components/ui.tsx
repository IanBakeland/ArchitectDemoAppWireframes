import { ReactNode } from 'react';
import { Pressable, PressableProps, StyleProp, StyleSheet, Text, TextProps, View, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, space, touch, type, TypeVariant } from '@/theme';

export function AppText({
  variant = 'body',
  color = colors.text,
  style,
  ...rest
}: TextProps & { variant?: TypeVariant; color?: string }) {
  return <Text {...rest} style={[type[variant], { color }, style]} />;
}

/** Stroke icons copied from the Figma wireframe icon set (icon/back, icon/arrow, icon/pin, …). */
const icons = {
  back: { d: 'M19 12H5M11 18L5 12L11 6', box: 24 },
  forward: { d: 'M5 12H19M13 18L19 12L13 6', box: 24 },
  pin: { d: 'M6 3H18V21L12 17L6 21V3Z', box: 24 },
  search: { d: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4', box: 24 },
  close: { d: 'M6 6l12 12M18 6L6 18', box: 24 },
  check: { d: 'M5 12.5l4.5 4.5L19 7.5', box: 24 },
  // Figma "Vector 12": the long home / list arrow
  down: { d: 'M11.05 1.5V30.5M2 21L11.05 30.05L20.1 21', box: 32 },
} as const;

export type IconName = keyof typeof icons;

export function Icon({
  name,
  size = 24,
  color = colors.text,
  filled,
  strokeWidth = 2,
  rotate,
}: {
  name: IconName;
  size?: number;
  color?: string;
  filled?: boolean;
  strokeWidth?: number;
  rotate?: number;
}) {
  const { d, box } = icons[name];
  return (
    <Svg
      width={size}
      height={size}
      viewBox={name === 'down' ? '0 0 22.1 32' : `0 0 ${box} ${box}`}
      style={rotate ? { transform: [{ rotate: `${rotate}deg` }] } : undefined}
    >
      <Path
        d={d}
        stroke={color}
        strokeWidth={name === 'down' ? 3 : strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={filled ? color : 'none'}
      />
    </Svg>
  );
}

/** Two-line typographic main logo (brandbook 04.1): Helvetica Bold, always left-aligned. */
export function Logo({ color = colors.text }: { color?: string }) {
  return (
    <View accessibilityRole="header" accessibilityLabel="Architect at Work">
      <AppText variant="logo" color={color}>
        ARCHITECT
      </AppText>
      <AppText variant="logo" color={color}>
        @WORK
      </AppText>
    </View>
  );
}

/** Square icon button with a 44pt hit area. `onDark` adds a scrim for use over photography. */
export function IconButton({
  onDark,
  children,
  style,
  ...rest
}: PressableProps & { onDark?: boolean; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      hitSlop={6}
      {...rest}
      style={({ pressed }) => [styles.iconBtn, onDark && { backgroundColor: colors.scrim }, pressed && styles.pressed, style]}
    >
      {children}
    </Pressable>
  );
}

/** Filter chip (interactive). Selected = white card, the A@W "card" motif. */
export function Chip({
  label,
  count,
  selected,
  dot,
  onPress,
  onLayout,
}: {
  label: string;
  count?: number;
  selected?: boolean;
  dot?: string;
  onPress: () => void;
  onLayout?: PressableProps['onLayout'];
}) {
  return (
    <Pressable
      hitSlop={5}
      onPress={onPress}
      onLayout={onLayout}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.chip, selected && styles.chipOn, pressed && styles.pressed]}
    >
      {dot ? <View style={[styles.dot, { backgroundColor: dot }]} /> : null}
      <AppText variant="chip" color={selected ? colors.ink : colors.textSoft}>
        {label}
      </AppText>
      {count != null ? (
        <AppText variant="chip" color={selected ? 'rgba(10,10,12,0.5)' : colors.faint}>
          {count}
        </AppText>
      ) : null}
    </Pressable>
  );
}

/** Static information tag (stand, subcategory). */
export function Tag({ label, strong, maxWidth }: { label: string; strong?: boolean; maxWidth?: number }) {
  return (
    <View style={[styles.tag, strong && { backgroundColor: colors.paper }, maxWidth ? { maxWidth } : null]}>
      <AppText variant="chip" numberOfLines={1} color={strong ? colors.ink : colors.textSoft}>
        {label}
      </AppText>
    </View>
  );
}

export function Button({
  label,
  icon,
  onPress,
  variant = 'primary',
  iconFilled,
}: {
  label: string;
  icon?: IconName;
  onPress: () => void;
  variant?: 'primary' | 'accent';
  iconFilled?: boolean;
}) {
  const bg = variant === 'accent' ? colors.accent : colors.paper;
  const fg = variant === 'accent' ? colors.text : colors.ink;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.button, { backgroundColor: bg }, pressed && styles.pressed]}
    >
      {icon ? <Icon name={icon} size={18} color={fg} filled={iconFilled} /> : null}
      <AppText variant="bodyStrong" color={fg}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** Marks content that is NOT in the source data (layout examples, placeholder values). */
export function ExampleBadge({ label = 'Example layout' }: { label?: string }) {
  return (
    <View style={styles.example}>
      <AppText variant="label" color={colors.muted} style={{ fontSize: 9, letterSpacing: 0.8 }}>
        {label}
      </AppText>
    </View>
  );
}

/** Inline value that is NOT in the source data (route distance, hall, aisle): orange and in [brackets]. */
export function Placeholder({ children }: { children: string }) {
  return <AppText color={colors.accent}>[{children}]</AppText>;
}

/** The brand's three-chevron arrow (brandbook 10 · Code), drawn in the edition colour. */
export function Chevrons({ color = colors.accent }: { color?: string }) {
  return (
    <Svg width={30} height={14} viewBox="0 0 30 14">
      <Path d="M2 1l6 6-6 6M12 1l6 6-6 6M22 1l6 6-6 6" stroke={color} strokeWidth={2.4} fill="none" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  iconBtn: { width: touch, height: touch, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 34,
    paddingHorizontal: space.md,
    backgroundColor: colors.raised,
  },
  chipOn: { backgroundColor: colors.paper },
  dot: { width: 7, height: 7 },
  tag: { paddingHorizontal: 8, paddingVertical: 4, backgroundColor: colors.raised },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 52,
  },
  example: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.faint,
    paddingHorizontal: 6,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
});
