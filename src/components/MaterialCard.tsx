import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';

import { atStand, categoryOf, Innovation, Lang, localizedCategory } from '@/data';
import { colors, space } from '@/theme';
import { AppText, Icon, IconButton, Tag } from './ui';

type Props = {
  item: Innovation;
  lang: Lang;
  pinned: boolean;
  onPress: (id: string) => void;
  onPin: (id: string) => void;
};

/** List card from the Figma "material list" wireframe: image left, exhibitor → title → text → tags → meta. */
export const MaterialCard = memo(function MaterialCard({ item, lang, pinned, onPress, onPin }: Props) {
  const more = atStand(item.stand).length - 1;
  const cat = categoryOf(item);
  return (
    <Pressable
      onPress={() => onPress(item.id)}
      accessibilityRole="button"
      accessibilityLabel={`${item.title[lang]}, ${item.exhibitor}, stand ${item.stand}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.75 }]}
    >
      <View style={styles.media}>
        <Image source={item.images[0]} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
        <View style={[styles.catBar, { backgroundColor: cat.color }]} />
        <IconButton
          onDark
          onPress={() => onPin(item.id)}
          accessibilityLabel={pinned ? 'Unpin' : 'Pin via Scan & Pin'}
          style={styles.pin}
        >
          <Icon name="pin" size={16} strokeWidth={1.6} color={pinned ? colors.accent : colors.text} filled={pinned} />
        </IconButton>
      </View>
      <View style={styles.body}>
        <AppText variant="label" color={colors.muted} numberOfLines={1}>
          {item.exhibitor}
        </AppText>
        <AppText variant="cardTitle" numberOfLines={3} style={{ marginTop: 4 }}>
          {item.title[lang]}
        </AppText>
        <AppText variant="small" color={colors.muted} numberOfLines={2} style={{ marginTop: 6 }}>
          {item.description[lang]}
        </AppText>
        <View style={styles.tags}>
          <Tag label={`Stand ${item.stand}`} strong />
          <Tag label={item.subcategory[lang]} maxWidth={130} />
        </View>
        <AppText variant="small" color={colors.faint} numberOfLines={1} style={{ fontSize: 11, marginTop: 8 }}>
          {localizedCategory(item.category.en, lang)}
          {more > 0 ? `  ·  +${more} more at this stand` : ''}
        </AppText>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: colors.surface, minHeight: 172 },
  media: { width: 108, backgroundColor: colors.raised },
  catBar: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 3 },
  pin: { position: 'absolute', top: 0, right: 0, width: 36, height: 36 },
  body: { flex: 1, paddingHorizontal: space.lg, paddingVertical: 14 },
  tags: { flexDirection: 'row', gap: 6, marginTop: 10, flexWrap: 'wrap' },
});
