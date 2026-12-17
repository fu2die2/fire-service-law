import { copy, sampleAnswer } from '@fire-service-law/laws';
import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';

function readQuestion(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim() ?? '';
}

export default function AnswerScreen() {
  const params = useLocalSearchParams<{ q?: string | string[] }>();
  const question = readQuestion(params.q);

  return (
    <Screen title={copy.answer.title}>
      <View style={styles.notice}>
        <Text style={styles.noticeText}>{sampleAnswer.disclaimer}</Text>
      </View>

      <Text style={styles.heading}>{copy.answer.questionHeading}</Text>
      {question ? (
        <Text style={styles.question}>{question}</Text>
      ) : (
        <Text style={styles.empty}>{copy.answer.emptyQuestion}</Text>
      )}

      <Text style={styles.heading}>{copy.answer.answerHeading}</Text>
      <Text style={styles.body}>{sampleAnswer.body}</Text>

      <Text style={styles.heading}>{copy.answer.citationHeading}</Text>
      {sampleAnswer.citations.map((citation) => (
        <View key={citation.id} style={styles.card}>
          <Text style={styles.metaLabel}>{copy.answer.lawNameLabel}</Text>
          <Text style={styles.metaValue}>{citation.lawName}</Text>
          <Text style={styles.metaLabel}>{copy.answer.articleLabel}</Text>
          <Text style={styles.metaValue}>{citation.article}</Text>
          <Text style={styles.metaLabel}>{copy.answer.excerptLabel}</Text>
          <Text style={styles.metaValue}>{citation.excerpt}</Text>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  metaLabel: {
    marginTop: 6,
    color: '#78716c',
    fontSize: 12,
  },
  metaValue: {
    color: '#1c1917',
    fontSize: 15,
    lineHeight: 22,
  },
});
