import { copy, importStatusLabel, lawCatalog } from '@fire-service-law/laws';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';

export default function LawsScreen() {
  return (
    <Screen title={copy.laws.title} lead={copy.laws.lead}>
      {lawCatalog.map((category) => (
        <View key={category.id} style={styles.section}>
          <Text style={styles.sectionTitle}>{category.name}</Text>
          <View style={styles.list}>
            {category.items.map((item, index) => (
              <View
                key={item.id}
                style={[styles.row, index === category.items.length - 1 ? styles.rowLast : null]}>
                <Text style={styles.itemName}>{item.name}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{importStatusLabel[item.status]}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 8,
  },
  sectionTitle: {
    color: '#1c1917',
    fontSize: 18,
    fontWeight: '700',
  },
  list: {
    backgroundColor: '#ffffff',
    borderColor: '#e7e5e4',
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#d6d3d1',
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  itemName: {
    flex: 1,
    color: '#1c1917',
    fontSize: 16,
    lineHeight: 22,
  },
  badge: {
    backgroundColor: '#e7e5e4',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: '#44403c',
    fontSize: 12,
    fontWeight: '600',
  },
});
