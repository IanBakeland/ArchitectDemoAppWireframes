import { useState } from 'react';
import { Animated, FlatList, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button, Chevrons, Icon, IconButton, Tag } from '@/components/ui';
import { allInnovationIds, atStand, byId, categoryOf, Innovation, Lang, localizedCategory } from '@/data';
import { tap, useAppState } from '@/state/app-state';
import { colors, space } from '@/theme';

const LONG = 520;

export default function MaterialDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = byId(id);

  if (!item) {
    return (
      <View style={[styles.screen, styles.center]}>
        <AppText variant="heading">Innovation not found</AppText>
        <Button label="Back to innovations" onPress={() => router.replace('/materials')} />
      </View>
    );
  }

  // Keying by item.id resets scroll position, image slide and "Read more" state on Previous / Next
  return <MaterialDetailView key={item.id} item={item} />;
}

function MaterialDetailView({ item }: { item: Innovation }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { lang, setLang, pinned, togglePin, results } = useAppState();
  const [slide, setSlide] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const scrollY = useState(() => new Animated.Value(0))[0];

  const cat = categoryOf(item);
  const isPinned = pinned.has(item.id);
  const more = atStand(item.stand).filter((i) => i.id !== item.id);
  const order = results.length ? results : allInnovationIds;
  const pos = order.indexOf(item.id);
  const prev = pos > 0 ? order[pos - 1] : undefined;
  const next = pos >= 0 && pos < order.length - 1 ? order[pos + 1] : undefined;
  const desc = item.description[lang];
  const heroH = Math.round(width * 0.8);

  const go = (to?: string) => {
    if (!to) return;
    tap();
    // Use replace (not push) so stepping through Previous / Next does not pile up dozens of history entries.
    router.replace({ pathname: '/materials/[id]', params: { id: to } });
  };
  const back = () => (router.canGoBack() ? router.back() : router.replace('/materials'));

  return (
    <View style={styles.screen}>
      <Animated.ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + space.xxxl }}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
      >
        <View style={{ height: heroH, backgroundColor: colors.raised }}>
          <FlatList
            data={item.images}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            // Include the slide index in keys because the source Excel export contains duplicate URLs (e.g. item 94-195).
            keyExtractor={(u, i) => `${u}-${i}`}
            // Guard against width === 0 before initial layout to avoid NaN slide indices.
            onMomentumScrollEnd={(e) => setSlide(Math.round(e.nativeEvent.contentOffset.x / Math.max(1, width)))}
            renderItem={({ item: uri }) => (
              <Image source={uri} style={{ width, height: heroH }} contentFit="cover" transition={250} />
            )}
          />
          {item.images.length > 1 ? (
            <View style={styles.dots}>
              {item.images.map((u, i) => (
                <View key={`${u}-${i}`} style={[styles.dotItem, i === slide && styles.dotOn]} />
              ))}
            </View>
          ) : null}
          <View style={[styles.catBar, { backgroundColor: cat.color }]} />
        </View>

        <View style={styles.content}>
          <View style={styles.row}>
            <AppText variant="label" color={colors.muted} style={{ flex: 1 }} numberOfLines={1}>
              {item.exhibitor}
            </AppText>
            {/* Wireframe shows EN | NL; the export contains EN and DE texts, so the switch is EN | DE. */}
            <View style={styles.lang} accessibilityRole="radiogroup">
              {(['en', 'de'] as Lang[]).map((l) => (
                <Pressable
                  key={l}
                  hitSlop={8}
                  onPress={() => {
                    tap();
                    setLang(l);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: lang === l }}
                  style={[styles.langItem, lang === l && { backgroundColor: colors.paper }]}
                >
                  <AppText variant="label" color={lang === l ? colors.ink : colors.muted}>
                    {l}
                  </AppText>
                </Pressable>
              ))}
            </View>
          </View>

          <AppText variant="title">{item.title[lang]}</AppText>

          <View style={styles.tags}>
            <Tag label={`Stand ${item.stand}`} strong />
            <Tag label={localizedCategory(item.category.en, lang)} />
            <Tag label={item.subcategory[lang]} />
          </View>

          <View>
            <AppText variant="body" color={colors.textSoft} numberOfLines={expanded || desc.length <= LONG ? undefined : 9}>
              {desc}
            </AppText>
            {desc.length > LONG ? (
              <Pressable onPress={() => setExpanded(!expanded)} hitSlop={10} accessibilityRole="button" style={{ marginTop: space.sm }}>
                <AppText variant="label" color={colors.accent}>
                  {expanded ? 'Show less' : 'Read more'}
                </AppText>
              </Pressable>
            ) : null}
          </View>

          <Button
            label={isPinned ? 'Pinned via Scan & Pin' : 'Pin this material'}
            icon={isPinned ? 'check' : 'pin'}
            variant={isPinned ? 'accent' : 'primary'}
            onPress={() => togglePin(item.id)}
          />

          <Pressable
            onPress={() => router.push({ pathname: '/stand/[stand]', params: { stand: String(item.stand), from: item.id } })}
            style={({ pressed }) => [styles.wayfinding, pressed && { opacity: 0.7 }]}
            accessibilityRole="button"
          >
            <View style={{ flex: 1 }}>
              <AppText variant="bodyStrong">Find it at stand {item.stand}</AppText>
              <AppText variant="small" color={colors.muted}>
                Route from the installation
              </AppText>
            </View>
            <Chevrons />
          </Pressable>

          {more.length ? (
            <>
              <View style={styles.divider} />
              <AppText variant="heading">More at stand {item.stand}</AppText>
              {more.map((m) => (
                <Pressable
                  key={m.id}
                  onPress={() => router.push({ pathname: '/materials/[id]', params: { id: m.id } })}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.mini, pressed && { opacity: 0.7 }]}
                >
                  <Image source={m.images[0]} style={styles.miniImg} contentFit="cover" />
                  <View style={{ flex: 1, gap: 4, paddingRight: space.md }}>
                    <AppText variant="cardTitle" style={{ fontSize: 13, lineHeight: 16 }} numberOfLines={2}>
                      {m.title[lang]}
                    </AppText>
                    <AppText variant="small" color={colors.muted} style={{ fontSize: 12 }}>
                      {m.subcategory[lang]}
                    </AppText>
                  </View>
                  <Icon name="forward" size={18} color={colors.muted} />
                  <View style={{ width: space.md }} />
                </Pressable>
              ))}
            </>
          ) : null}

          <View style={styles.pager}>
            <Pressable
              onPress={() => go(prev)}
              disabled={!prev}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityState={{ disabled: !prev }}
              style={[styles.pagerBtn, !prev && styles.disabled]}
            >
              <Icon name="back" size={18} />
              <AppText variant="bodyStrong" style={{ fontSize: 14 }}>
                Previous
              </AppText>
            </Pressable>
            <AppText variant="label" color={colors.faint}>
              {pos >= 0 ? `${pos + 1} / ${order.length}` : ''}
            </AppText>
            <Pressable
              onPress={() => go(next)}
              disabled={!next}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityState={{ disabled: !next }}
              style={[styles.pagerBtn, !next && styles.disabled]}
            >
              <AppText variant="bodyStrong" style={{ fontSize: 14 }}>
                Next
              </AppText>
              <Icon name="forward" size={18} />
            </Pressable>
          </View>
        </View>
      </Animated.ScrollView>

      {/* solid bar fades in once the hero has scrolled away, so the buttons never sit on top of text */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.barBg,
          {
            height: insets.top + space.sm + 52,
            opacity: scrollY.interpolate({ inputRange: [heroH - 140, heroH - 70], outputRange: [0, 1], extrapolate: 'clamp' }),
          },
        ]}
      >
        <AppText variant="cardTitle" numberOfLines={1} style={styles.barTitle}>
          {item.title[lang]}
        </AppText>
      </Animated.View>
      <View style={[styles.topBar, { top: insets.top + space.sm }]} pointerEvents="box-none">
        <IconButton onDark onPress={back} accessibilityLabel="Back">
          <Icon name="back" />
        </IconButton>
        <IconButton onDark onPress={() => togglePin(item.id)} accessibilityLabel={isPinned ? 'Unpin' : 'Pin'}>
          <Icon name="pin" color={isPinned ? colors.accent : colors.text} filled={isPinned} />
        </IconButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  center: { alignItems: 'center', justifyContent: 'center', gap: space.lg, padding: space.xxl },
  barBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.bg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    justifyContent: 'flex-end',
    paddingBottom: 21,
    paddingHorizontal: 76,
  },
  barTitle: { textAlign: 'center', fontSize: 14 },
  topBar: { position: 'absolute', left: space.lg, right: space.lg, flexDirection: 'row', justifyContent: 'space-between' },
  dots: { position: 'absolute', bottom: 16, alignSelf: 'center', flexDirection: 'row', gap: 6 },
  dotItem: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.dotIdle },
  dotOn: { backgroundColor: colors.text },
  catBar: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 3 },
  content: { paddingHorizontal: space.xxl, paddingTop: space.xxl, gap: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  lang: { flexDirection: 'row', borderWidth: 1, borderColor: colors.paper },
  langItem: { paddingHorizontal: 11, paddingVertical: 6, minWidth: 38, alignItems: 'center' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  wayfinding: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    paddingHorizontal: space.lg,
    paddingVertical: 14,
  },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line, marginVertical: space.xs },
  mini: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.surface },
  miniImg: { width: 72, height: 72, backgroundColor: colors.raised },
  pager: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: space.md },
  pagerBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 },
  disabled: { opacity: 0.3 },
});
