import { useRef, useState } from 'react';
import { Animated, LayoutAnimation, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IsoMap } from '@/components/iso-map';
import { AppText, Button, ExampleBadge, Icon, IconButton, Placeholder } from '@/components/ui';
import { atStand, byId } from '@/data';
import { standRouteInfo } from '@/data/venue';
import { tap } from '@/state/app-state';
import { colors, space } from '@/theme';

export default function StandFinder() {
  const { stand: standParam, from } = useLocalSearchParams<{ stand: string; from?: string }>();
  const parsed = Number(standParam);
  const stand = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  const insets = useSafeAreaInsets();
  const { height: winH } = useWindowDimensions();
  const compact = winH < 720;

  const exhibitor = (from && byId(from)?.exhibitor) || atStand(stand)[0]?.exhibitor || '';
  const [mode, setMode] = useState<'3d' | '2d'>('3d');
  const [map, setMap] = useState({ width: 0, height: 0 });
  const [step, setStep] = useState(0); // 0 = not started, 1–3 = active leg
  const [open, setOpen] = useState(true);

  // Animated values live in useState (react-hooks/refs rule), while transformRef tracks live pan/zoom
  // values across touch events without triggering React re-renders during drags.
  const zoom = useState(() => new Animated.Value(1))[0];
  const panX = useState(() => new Animated.Value(0))[0];
  const panY = useState(() => new Animated.Value(0))[0];
  const transformRef = useRef({ z: 1, x: 0, y: 0, startX: 0, startY: 0, originX: 0, originY: 0 });

  const info = standRouteInfo(stand);
  const steps = [
    <>
      From the installation in the transit hall, walk <Placeholder>{`${info.direction} into Hall ${info.hall}`}</Placeholder>
    </>,
    <>
      Follow the <Placeholder>{info.aisleLabel}</Placeholder> towards the <Placeholder>{info.zone}</Placeholder>
    </>,
    <>
      Arrive at stand {stand} — marked orange in <Placeholder>{`Hall ${info.hall}`}</Placeholder>
    </>,
  ];

  const setZoom = (z: number) => {
    tap();
    const clamped = Math.min(2.5, Math.max(0.55, z));
    transformRef.current.z = clamped;
    Animated.spring(zoom, { toValue: clamped, useNativeDriver: true, friction: 8 }).start();
  };

  const resetView = () => {
    tap();
    transformRef.current.z = 1;
    transformRef.current.x = 0;
    transformRef.current.y = 0;
    Animated.parallel([
      Animated.spring(zoom, { toValue: 1, useNativeDriver: true, friction: 8 }),
      Animated.spring(panX, { toValue: 0, useNativeDriver: true, friction: 8 }),
      Animated.spring(panY, { toValue: 0, useNativeDriver: true, friction: 8 }),
    ]).start();
  };

  const toggleSheet = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen(!open);
  };
  const back = () => (router.canGoBack() ? router.back() : router.replace('/materials'));
  const advance = () => {
    tap(step === 3 ? 'success' : 'select');
    if (step === 3) return back();
    setStep(step + 1);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <IconButton onPress={back} accessibilityLabel="Back">
          <Icon name="back" />
        </IconButton>
        <View style={{ flex: 1 }}>
          <AppText variant="label" color={colors.muted} numberOfLines={1}>
            {exhibitor}
          </AppText>
          <AppText variant="heading" style={{ fontSize: 22, lineHeight: 26 }}>
            Stand {stand}
          </AppText>
        </View>
      </View>

      <View
        style={styles.map}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setMap((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
        }}
        onStartShouldSetResponder={() => true}
        onResponderGrant={(e) => {
          transformRef.current.originX = e.nativeEvent.pageX;
          transformRef.current.originY = e.nativeEvent.pageY;
          transformRef.current.startX = transformRef.current.x;
          transformRef.current.startY = transformRef.current.y;
        }}
        onResponderMove={(e) => {
          const dx = e.nativeEvent.pageX - transformRef.current.originX;
          const dy = e.nativeEvent.pageY - transformRef.current.originY;
          const limitX = Math.max(220, map.width * 0.9);
          const limitY = Math.max(180, map.height * 0.9);
          const nx = Math.max(-limitX, Math.min(limitX, transformRef.current.startX + dx));
          const ny = Math.max(-limitY, Math.min(limitY, transformRef.current.startY + dy));
          transformRef.current.x = nx;
          transformRef.current.y = ny;
          panX.setValue(nx);
          panY.setValue(ny);
        }}
      >
        {map.width ? (
          // Center the 3x-overscan SVG (offset by -width/-height) so zooming out to 0.55x never reveals blank edges.
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: -map.width,
              top: -map.height,
              width: map.width * 3,
              height: map.height * 3,
              transform: [{ translateX: panX }, { translateY: panY }, { scale: zoom }],
            }}
          >
            <IsoMap stand={stand} mode={mode} width={map.width} height={map.height} progress={step} routeInfo={info} />
          </Animated.View>
        ) : null}
        <View style={[styles.controls, compact && { gap: space.xs, top: space.sm }]}>
          {(['3d', '2d'] as const).map((m) => (
            <Pressable
              key={m}
              onPress={() => {
                tap();
                setMode(m);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: mode === m }}
              style={[styles.control, mode === m && { backgroundColor: colors.paper }]}
            >
              <AppText variant="label" color={mode === m ? colors.ink : colors.text}>
                {m}
              </AppText>
            </Pressable>
          ))}
          <Pressable
            onPress={() => setZoom(transformRef.current.z + 0.35)}
            style={styles.control}
            accessibilityRole="button"
            accessibilityLabel="Zoom in"
          >
            <AppText variant="heading">+</AppText>
          </Pressable>
          <Pressable
            onPress={() => setZoom(transformRef.current.z - 0.35)}
            style={styles.control}
            accessibilityRole="button"
            accessibilityLabel="Zoom out"
          >
            <AppText variant="heading">–</AppText>
          </Pressable>
          <Pressable onPress={resetView} style={styles.control} accessibilityRole="button" accessibilityLabel="Reset view">
            <View style={styles.recenter} />
          </Pressable>
        </View>
        <View style={styles.badge} pointerEvents="none">
          <ExampleBadge label="Floor plan · mapped stand positions" />
        </View>
      </View>

      <View style={[styles.sheet, { paddingBottom: insets.bottom + (compact ? space.md : space.lg) }]}>
        <Pressable
          onPress={toggleSheet}
          hitSlop={12}
          style={styles.grabberHit}
          accessibilityRole="button"
          accessibilityLabel={open ? 'Collapse route' : 'Expand route'}
        >
          <View style={styles.grabber} />
        </Pressable>
        <AppText variant="heading" style={{ fontSize: compact ? 19 : 21 }}>
          Route to stand {stand}
        </AppText>
        <AppText variant="small" color={colors.muted}>
          <Placeholder>{`~${info.meters} m · ${info.minutes} min walk`}</Placeholder> · from the installation
        </AppText>
        {open ? (
          <View style={{ gap: compact ? space.sm : space.md, marginTop: compact ? space.sm : space.md }}>
            {steps.map((s, i) => {
              const active = step === i + 1 || (step === 0 && i === 0);
              const done = step > i + 1;
              return (
                <View key={i} style={[styles.step, !active && !done && step > 0 && { opacity: 0.5 }]}>
                  <View style={[styles.num, (active || done) && { backgroundColor: colors.paper }]}>
                    {done ? (
                      <Icon name="check" size={14} color={colors.ink} strokeWidth={2.6} />
                    ) : (
                      <AppText variant="label" color={active ? colors.ink : colors.text}>
                        {i + 1}
                      </AppText>
                    )}
                  </View>
                  <AppText variant="body" color={colors.textSoft} style={{ flex: 1, fontSize: 14, lineHeight: 19 }}>
                    {s}
                  </AppText>
                </View>
              );
            })}
          </View>
        ) : null}
        <View style={{ marginTop: compact ? space.md : space.lg }}>
          <Button
            label={step === 0 ? 'Show me the way' : step < 3 ? 'Next step' : "I'm at the stand"}
            variant={step === 3 ? 'accent' : 'primary'}
            onPress={advance}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingHorizontal: space.sm, paddingVertical: space.sm },
  map: { flex: 1, overflow: 'hidden' },
  controls: { position: 'absolute', right: space.lg, top: space.md, gap: space.sm },
  control: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.raised,
  },
  recenter: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: colors.text },
  badge: { position: 'absolute', left: space.lg, bottom: space.md, right: 76 },
  sheet: {
    backgroundColor: colors.surface,
    paddingHorizontal: space.xxl,
    paddingTop: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  grabberHit: { alignSelf: 'center', paddingVertical: space.sm, paddingHorizontal: space.xxl, marginBottom: space.xs },
  grabber: { width: 36, height: 4, borderRadius: 2, backgroundColor: colors.faint },
  step: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  num: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.paper,
  },
});
