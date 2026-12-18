import {
  copy,
  findMunicipality,
  municipalitiesIn,
  prefectureName,
  prefectures,
} from '@fire-service-law/laws';
import { useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen } from '@/components/screen';
import {
  apiBaseUrl,
  getDraftQuestion,
  getResidence,
  getTurns,
  setDraftQuestion,
  setResidence,
  setTurns,
  type ChatTurn,
  type Residence,
} from '@/lib/session';

export default function HomeScreen() {
  const stored = getResidence();
  const [residence, setResidenceState] = useState<Residence | null>(stored);
  const [query, setQuery] = useState('');
  const [question, setQuestion] = useState(getDraftQuestion());
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [turns, setTurnState] = useState<ChatTurn[]>(getTurns());
  const pendingRef = useRef(false);

  const prefectureCode = residence?.prefectureCode ?? '';
  const options = useMemo(() => {
    const list = prefectureCode ? municipalitiesIn(prefectureCode) : [];
    const needle = query.trim();
    return needle ? list.filter((item) => item.name.includes(needle)) : list;
  }, [prefectureCode, query]);
  const selected = residence?.municipalityCode
    ? findMunicipality(residence.municipalityCode)
    : undefined;

  function updateResidence(next: Residence | null) {
    setResidenceState(next);
    if (next?.municipalityCode) {
      setResidence(next);
    }
  }

  function updateQuestion(next: string) {
    setQuestion(next);
    setDraftQuestion(next);
  }

  async function onSubmit() {
    if (pendingRef.current) {
      return;
    }
    const text = question.trim();
    const municipalityCode = residence?.municipalityCode ?? '';
    if (!findMunicipality(municipalityCode)) {
      setError(copy.home.placeError);
      setFailed(false);
      return;
    }
    if (!text) {
      setError(copy.home.emptyError);
      setFailed(false);
      return;
    }
    pendingRef.current = true;
    setError('');
    setFailed(false);
    setPending(true);
    updateQuestion(text);
    try {
      const response = await fetch(`${apiBaseUrl()}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text, municipalityCode }),
      });
      const payload = (await response.json()) as ChatTurn & { error?: string };
      if (!response.ok) {
        setError(payload.error || copy.answer.failed);
        setFailed(true);
        return;
      }
      const next = [
        ...turns,
        {
          question: text,
          answer: payload.answer,
          disclaimer: payload.disclaimer,
          place: payload.place,
          citations: payload.citations,
        },
      ];
      setTurns(next);
      setTurnState(next);
      updateQuestion('');
    } catch {
      setError(copy.answer.failed);
      setFailed(true);
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }

  return (
    <Screen title={copy.home.title} lead={copy.home.lead}>
      <Text style={styles.label}>{copy.residence.heading}</Text>
      {selected ? (
        <Text style={styles.selected}>
          {copy.residence.selected}: {prefectureName(selected.prefectureCode)}
          {selected.name}
        </Text>
      ) : null}
      <Text style={styles.label}>{copy.residence.prefecture}</Text>
      <View style={styles.choices}>
        {prefectures.map((prefecture) => {
          const active = prefecture.code === prefectureCode;
          return (
            <Pressable
              key={prefecture.code}
              accessibilityRole="button"
              disabled={pending}
              onPress={() => {
                setQuery('');
                updateResidence({ prefectureCode: prefecture.code, municipalityCode: '' });
              }}
              style={[styles.choice, active ? styles.choiceActive : null]}>
              <Text style={[styles.choiceLabel, active ? styles.choiceLabelActive : null]}>
                {prefecture.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.label}>{copy.residence.search}</Text>
      <TextInput
        value={query}
        onChangeText={setQuery}
        editable={Boolean(prefectureCode) && !pending}
        placeholder={copy.residence.searchPlaceholder}
        placeholderTextColor="#a8a29e"
        accessibilityLabel={copy.residence.search}
        style={styles.search}
      />
      <Text style={styles.label}>{copy.residence.municipality}</Text>
      <View style={styles.choices}>
        {options.map((municipality) => {
          const active = municipality.code === residence?.municipalityCode;
          return (
            <Pressable
              key={municipality.code}
              accessibilityRole="button"
              disabled={pending}
              onPress={() =>
                updateResidence({
                  prefectureCode: municipality.prefectureCode,
                  municipalityCode: municipality.code,
                })
              }
              style={[styles.choice, active ? styles.choiceActive : null]}>
              <Text style={[styles.choiceLabel, active ? styles.choiceLabelActive : null]}>
                {municipality.name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.label}>{copy.home.label}</Text>
      <TextInput
        value={question}
        onChangeText={updateQuestion}
        placeholder={copy.home.placeholder}
        placeholderTextColor="#a8a29e"
        multiline
        textAlignVertical="top"
        accessibilityLabel={copy.home.label}
        style={styles.input}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable
        accessibilityRole="button"
        disabled={pending}
        onPress={() => {
          void onSubmit();
        }}
        style={[styles.button, pending ? styles.buttonDisabled : null]}>
        <Text style={styles.buttonLabel}>{pending ? copy.home.sending : copy.home.submit}</Text>
      </Pressable>
      {failed ? (
        <Pressable
          accessibilityRole="button"
          disabled={pending}
          onPress={() => {
            void onSubmit();
          }}
          style={[styles.retry, pending ? styles.buttonDisabled : null]}>
          <Text style={styles.retryLabel}>{copy.home.retry}</Text>
        </Pressable>
      ) : null}
      <Text style={styles.note}>{copy.home.note}</Text>
      {turns.length > 0 ? <Text style={styles.note}>{copy.home.followUp}</Text> : null}

      {turns.map((turn, index) => (
        <View key={`${turn.question}-${index}`} style={styles.turn}>
          <Text style={styles.place}>{turn.place}</Text>
          <Text style={styles.question}>{turn.question}</Text>
          <Text style={styles.notice}>{turn.disclaimer}</Text>
          <Text style={styles.body}>{turn.answer}</Text>
          {turn.citations.map((citation) => (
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
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: {
    color: '#1c1917',
    fontSize: 14,
    fontWeight: '600',
  },
  selected: {
    color: '#44403c',
    fontSize: 14,
    lineHeight: 20,
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choice: {
    minHeight: 44,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#d6d3d1',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  choiceActive: {
    backgroundColor: '#7f1d1d',
    borderColor: '#7f1d1d',
  },
  choiceLabel: {
    color: '#1c1917',
    fontSize: 14,
  },
  choiceLabelActive: {
    color: '#ffffff',
  },
  search: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#d6d3d1',
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
    color: '#1c1917',
  },
  input: {
    minHeight: 140,
    borderWidth: 1,
    borderColor: '#d6d3d1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    lineHeight: 24,
    backgroundColor: '#ffffff',
    color: '#1c1917',
  },
  error: {
    color: '#b91c1c',
    fontSize: 14,
  },
  button: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: '#7f1d1d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#a8a29e',
  },
  buttonLabel: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  retry: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#7f1d1d',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  retryLabel: {
    color: '#7f1d1d',
    fontSize: 16,
    fontWeight: '600',
  },
  note: {
    color: '#78716c',
    fontSize: 12,
    lineHeight: 18,
  },
  turn: {
    gap: 8,
    marginTop: 8,
  },
  place: {
    color: '#78716c',
    fontSize: 13,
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
  notice: {
    color: '#9a3412',
    fontSize: 14,
    lineHeight: 20,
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
    gap: 4,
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
});
