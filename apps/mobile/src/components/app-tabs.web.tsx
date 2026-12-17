import { copy } from '@fire-service-law/laws';
import { Tabs, TabList, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ flex: 1 }} />
      <TabList asChild>
        <View style={styles.tabList}>
          <TabTrigger name="home" href="/" asChild>
            <TabButton>{copy.nav.home}</TabButton>
          </TabTrigger>
          <TabTrigger name="answer" href="/answer" asChild>
            <TabButton>{copy.nav.answer}</TabButton>
          </TabTrigger>
          <TabTrigger name="laws" href="/laws" asChild>
            <TabButton>{copy.nav.laws}</TabButton>
          </TabTrigger>
        </View>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'>;

function TabButton({ children, isFocused, ...props }: TabButtonProps) {
  return (
    <Pressable {...props} style={[styles.pressable, isFocused ? styles.pressableActive : null]}>
      <Text style={[styles.label, isFocused ? styles.labelActive : null]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabList: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#7f1d1d',
  },
  pressable: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  pressableActive: {
    backgroundColor: '#ffffff',
  },
  label: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  labelActive: {
    color: '#7f1d1d',
  },
});
