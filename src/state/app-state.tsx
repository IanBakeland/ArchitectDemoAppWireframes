import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { Lang } from '@/data';
import { colors, type } from '@/theme';

/** Prototype state only: nothing is persisted, everything resets on reload. */
type AppState = {
  lang: Lang;
  setLang: (l: Lang) => void;
  pinned: Set<string>;
  togglePin: (id: string) => void;
  /** Ids of the list the visitor came from, for Previous / Next on the detail page. */
  results: string[];
  setResults: (ids: string[]) => void;
  toast: (message: string) => void;
};

const Ctx = createContext<AppState | null>(null);

/** Trigger tactile feedback on iOS/Android; no-op on web where expo-haptics throws. */
export const tap = (kind: 'select' | 'success' = 'select') => {
  if (Platform.OS === 'web') return;
  if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  else Haptics.selectionAsync();
};

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('en');
  const [pinned, setPinned] = useState<Set<string>>(() => new Set());
  const pinnedRef = useRef(pinned);
  const [results, setResults] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  // Held in useState rather than useRef to satisfy the React Compiler `react-hooks/refs` rule during render.
  const opacity = useState(() => new Animated.Value(0))[0];
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const insets = useSafeAreaInsets();

  // Prevent a pending fade-out timeout from firing after unmount.
  useEffect(() => () => clearTimeout(timer.current), []);

  const toast = useCallback(
    (m: string) => {
      setMessage(m);
      clearTimeout(timer.current);
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
      timer.current = setTimeout(
        () => Animated.timing(opacity, { toValue: 0, duration: 260, useNativeDriver: true }).start(),
        1800,
      );
    },
    [opacity],
  );

  // Kept reference-stable via pinnedRef so toggling one pin does not re-render every MaterialCard in FlatList
  const togglePin = useCallback(
    (id: string) => {
      const wasPinned = pinnedRef.current.has(id);
      const next = new Set(pinnedRef.current);
      if (wasPinned) next.delete(id);
      else next.add(id);
      pinnedRef.current = next;
      setPinned(next);
      tap(wasPinned ? 'select' : 'success');
      toast(wasPinned ? 'Removed from your pins' : 'Pinned via Scan & Pin ✓');
    },
    [toast],
  );

  return (
    <Ctx.Provider value={{ lang, setLang, pinned, togglePin, results, setResults, toast }}>
      {children}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.toast,
          {
            bottom: insets.bottom + 24,
            opacity,
            transform: [{ translateY: opacity.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
          },
        ]}
      >
        <Text style={styles.toastText}>{message}</Text>
      </Animated.View>
    </Ctx.Provider>
  );
}

export function useAppState() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppState outside AppStateProvider');
  return v;
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: colors.paper,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
  },
  toastText: { ...type.bodyStrong, fontSize: 14, color: colors.ink },
});
