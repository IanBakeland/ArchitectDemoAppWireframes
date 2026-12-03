import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, ScrollViewInstance, StyleSheet, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaterialCard } from '@/components/material-card';
import { AppText, Chip, Icon, IconButton } from '@/components/ui';
import { categories, categoryOfSub, countBy, edition, innovations, localizedCategory, localizedSub, search, subcategoriesOf } from '@/data';
import { tap, useAppState } from '@/state/app-state';
import { colors, space, type } from '@/theme';

const catCounts = countBy((i) => i.category.en);
// Defined at module scope so FlatList does not unmount and remount separators on every search keystroke.
const ListSeparator = () => <View style={styles.separator} />;

export default function MaterialList() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ sub?: string }>();
  const { lang, pinned, togglePin, setResults } = useAppState();

  const initialCat = params.sub ? categoryOfSub(params.sub)?.key : undefined;
  const [cat, setCat] = useState<string | undefined>(initialCat);
  const [sub, setSub] = useState<string | undefined>(params.sub);
  const [query, setQuery] = useState('');
  const catRow = useRef<ScrollViewInstance>(null);
  const subRow = useRef<ScrollViewInstance>(null);
  const scrolled = useRef({ cat: false, sub: false });

  const data = useMemo(() => {
    const filtered = innovations.filter((i) => (!cat || i.category.en === cat) && (!sub || i.subcategory.en === sub));
    return search(filtered, query, lang);
  }, [cat, sub, query, lang]);

  useEffect(() => setResults(data.map((i) => i.id)), [data, setResults]);

  const pickCat = (key?: string) => {
    tap();
    setCat(key);
    setSub(undefined);
  };
  const pickSub = (name: string) => {
    tap();
    setSub(sub === name ? undefined : name);
  };
  const open = useCallback((id: string) => router.push({ pathname: '/materials/[id]', params: { id } }), []);
  // Fall back to replacing with `/` so deep links into `/materials` never leave the user stranded.
  const up = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <IconButton onPress={up} accessibilityLabel="Back to overview" style={{ alignSelf: 'center' }}>
          <Icon name="down" size={26} rotate={180} />
        </IconButton>
        <View style={styles.titleRow}>
          <AppText variant="display">Innovations</AppText>
          <AppText variant="label" color={colors.muted} style={{ marginBottom: 5 }}>
            {data.length} · <AppText variant="label" color={colors.accent}>{edition.city}</AppText> {edition.year}
          </AppText>
        </View>

        <View style={styles.search}>
          <Icon name="search" size={18} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search material, exhibitor or stand"
            placeholderTextColor={colors.faint}
            style={styles.input}
            returnKeyType="search"
            autoCorrect={false}
            clearButtonMode="never"
          />
          {query ? (
            <IconButton onPress={() => setQuery('')} accessibilityLabel="Clear search" style={{ width: 36, height: 36 }}>
              <Icon name="close" size={16} color={colors.muted} />
            </IconButton>
          ) : null}
        </View>

        <ScrollView ref={catRow} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <Chip label={lang === 'en' ? 'All' : 'Alle'} count={innovations.length} selected={!cat} onPress={() => pickCat()} />
          {categories.map((c) => (
            <Chip
              key={c.key}
              label={localizedCategory(c.key, lang)}
              count={catCounts[c.key]}
              dot={c.color}
              selected={cat === c.key}
              onPress={() => pickCat(c.key)}
              onLayout={(e) => {
                if (!scrolled.current.cat && c.key === initialCat) {
                  scrolled.current.cat = true;
                  catRow.current?.scrollTo({ x: Math.max(0, e.nativeEvent.layout.x - space.xl), animated: false });
                }
              }}
            />
          ))}
        </ScrollView>
        {cat ? (
          <ScrollView ref={subRow} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.chips, { paddingTop: 0 }]}>
            {subcategoriesOf(cat).map((s) => (
              <Pressable
                key={s.name}
                hitSlop={6}
                onPress={() => pickSub(s.name)}
                // arriving from a home tag: bring the preselected subcategory into view once
                onLayout={(e) => {
                  if (!scrolled.current.sub && s.name === params.sub) {
                    scrolled.current.sub = true;
                    subRow.current?.scrollTo({ x: Math.max(0, e.nativeEvent.layout.x - space.xl), animated: false });
                  }
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: sub === s.name }}
                style={({ pressed }) => [styles.sub, sub === s.name && styles.subOn, pressed && { opacity: 0.6 }]}
              >
                <AppText variant="chip" color={sub === s.name ? colors.text : colors.muted}>
                  {localizedSub(s.name, lang)} <AppText variant="chip" color={colors.faint}>{s.count}</AppText>
                </AppText>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}
      </View>

      <FlatList
        data={data}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <MaterialCard item={item} lang={lang} pinned={pinned.has(item.id)} onPress={open} onPin={togglePin} />
        )}
        ItemSeparatorComponent={ListSeparator}
        contentContainerStyle={{ padding: space.xl, paddingBottom: insets.bottom + space.xxxl }}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        initialNumToRender={6}
        ListEmptyComponent={
          <View style={styles.empty}>
            <AppText variant="heading">No innovations found</AppText>
            <AppText variant="small" color={colors.muted}>
              {query.trim() ? `Nothing matches “${query}” in this selection.` : 'No innovations in this selection.'}
            </AppText>
            <Pressable
              onPress={() => {
                setQuery('');
                pickCat();
              }}
              accessibilityRole="button"
              style={styles.reset}
            >
              <AppText variant="chip" color={colors.ink}>
                Clear search and filters
              </AppText>
            </Pressable>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: space.xl,
    marginTop: space.xs,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginHorizontal: space.xl,
    marginTop: space.lg,
    paddingLeft: space.md,
    height: 44,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  input: { ...type.body, flex: 1, color: colors.text, height: 44, paddingVertical: 0 },
  chips: { gap: space.sm, paddingHorizontal: space.xl, paddingVertical: space.md },
  sub: { paddingVertical: 6, borderBottomWidth: 2, borderBottomColor: 'transparent', marginRight: space.sm },
  subOn: { borderBottomColor: colors.accent },
  empty: { alignItems: 'flex-start', gap: space.sm, paddingTop: space.xxl },
  separator: { height: space.md },
  reset: { backgroundColor: colors.paper, paddingHorizontal: space.md, paddingVertical: 10, marginTop: space.sm },
});
