import { copy } from '@fire-service-law/laws';
import { Link, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { getTurns, type ChatTurn } from '@/lib/session';

export default function AnswerScreen() {
  const [latest, setLatest] = useState<ChatTurn | undefined>(getTurns().at(-1));
  useFocusEffect(
    useCallback(() => {
      setLatest(getTurns().at(-1));
    }, []),
  );

  return (
    <Screen title={copy.answer.title}>
      {!latest ? (
        <View style={styles.block}>
          <Text style={styles.empty}>{copy.answer.emptyQuestion}</Text>
          <Link href="/" asChild>
            <Pressable accessibilityRole="button" style={styles.homeButton}>
              <Text style={styles.homeButtonLabel}>{copy.answer.backHome}</Text>
            </Pressable>
          </Link>
        </View>
      ) : (
        <View style={styles.block}>
          <Text style={styles.place}>{latest.place}</Text>
          <View style={styles.notice}>
            <Text style={styles.noticeText}>{latest.disclaimer}</Text>
          </View>
          <Text style={styles.heading}>{copy.answer.questionHeading}</Text>
          <Text style={styles.question}>{latest.question}</Text>
          <Text style={styles.heading}>{copy.answer.answerHeading}</Text>
          <Text style={styles.body}>{latest.answer}</Text>
          <Text style={styles.heading}>{copy.answer.citationHeading}</Text>
          {latest.citations.map((citation) => (
            <View key={citation.id} style={styles.card}>
              <Text style={styles.meta}>
                {citation.scope === 'local' ? copy.answer.scopeLocal : copy.answer.scopeNational}
              </Text>
              <Text style={styles.metaValue}>
                {citation.lawName} {citation.article}
              </Text>
              <Text style={styles.metaValue}>{citation.excerpt}</Text>
            </View>
          ))}
          <Link href="/" asChild>
            <Pressable accessibilityRole="button" style={styles.homeButton}>
              <Text style={styles.homeButtonLabel}>{copy.answer.backHome}</Text>
            </Pressable>
          </Link>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: 10,
  },
  notice: {
    backgroundColor: '#fff7ed',
    borderColor: '#fdba74',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  noticeText: {
    color: '#9a3412',
    fontSize: 14,
    lineHeight: 20,
  },
  heading: {
    marginTop: 8,
    color: '#78716c',
    fontSize: 13,
    fontWeight: '700',
  },
  question: {
    backgroundColor: '#ffffff',
    borderColor: '#e7e5e4',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    color: '#1c1917',
    fontSize: 16,
    lineHeight: 24,
  },
  empty: {
    color: '#57534e',
    fontSize: 15,
    lineHeight: 22,
  },
  place: {
    color: '#57534e',
    fontSize: 14,
  },
  body: {
    color: '#1c1917',
    fontSize: 16,
    lineHeight: 24,
  },
  card: {
    backgroundColor: '#ffffff',
    borderColor: '#e7e5e4',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 2,
  },
  meta: {
    color: '#78716c',
    fontSize: 12,
  },
  metaValue: {
    color: '#1c1917',
    fontSize: 15,
    lineHeight: 22,
  },
  homeButton: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: '#7f1d1d',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  homeButtonLabel: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
