import {
  copy,
  findMunicipality,
  importStatusLabel,
  lawCatalog,
  municipalCategoryIds,
  nationalCategoryIds,
  prefectureName,
} from '@fire-service-law/laws';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { getResidence } from '@/lib/session';

export default function LawsScreen() {
  const [municipalityCode, setMunicipalityCode] = useState(
    getResidence()?.municipalityCode ?? '',
  );
  useFocusEffect(
    useCallback(() => {
      setMunicipalityCode(getResidence()?.municipalityCode ?? '');
    }, []),
  );
  const municipality = findMunicipality(municipalityCode);
  const national = lawCatalog.filter((category) =>
    (nationalCategoryIds as readonly string[]).includes(category.id),
  );
  const local = lawCatalog.filter((category) =>
    (municipalCategoryIds as readonly string[]).includes(category.id),
  );

  return (
    <Screen title={copy.laws.title} lead={copy.laws.lead}>
      <Text style={styles.groupTitle}>{copy.laws.national}</Text>
      {national.map((category) => (
        <LawGroup key={category.id} name={category.name} items={category.items} />
      ))}

      <Text style={styles.groupTitle}>{copy.laws.local}</Text>
      {municipality ? (
        <>
          <Text style={styles.lead}>
            {prefectureName(municipality.prefectureCode)}
            {municipality.name}（条例は{municipality.ordinanceAuthorityName}）
          </Text>
          <Text style={styles.lead}>{copy.laws.localNote}</Text>
          {local.map((category) => (
            <LawGroup key={category.id} name={category.name} items={category.items} />
          ))}
        </>
      ) : (
        <Text style={styles.lead}>{copy.laws.needPlace}</Text>
      )}
    </Screen>
  );
}

function LawGroup({
  name,
  items,
}: {
  name: string;
  items: Array<{ id: string; name: string; status: 'not_imported' | 'imported' }>;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{name}</Text>
      <View style={styles.list}>
        {items.map((item, index) => (
          <View
            key={item.id}
            style={[styles.row, index === items.length - 1 ? styles.rowLast : null]}>
            <Text style={styles.itemName}>{item.name}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{importStatusLabel[item.status]}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  groupTitle: {
    color: '#1c1917',
    fontSize: 20,
    fontWeight: '700',
  },
  lead: {
    color: '#57534e',
    fontSize: 14,
    lineHeight: 20,
  },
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
