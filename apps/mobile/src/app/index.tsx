import { copy } from '@fire-service-law/laws';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';

import { Screen } from '@/components/screen';

export default function HomeScreen() {
  const [question, setQuestion] = useState('');
  const [error, setError] = useState('');

  function onSubmit() {
    const trimmed = question.trim();
    if (!trimmed) {
      setError(copy.home.emptyError);
      return;
    }
    setError('');
    router.push({
      pathname: '/answer',
      params: { q: trimmed },
    });
  }

  return (
    <Screen title={copy.home.title} lead={copy.home.lead}>
      <Text style={styles.label}>{copy.home.label}</Text>
      <TextInput
        value={question}
        onChangeText={setQuestion}
        placeholder={copy.home.placeholder}
        placeholderTextColor="#a8a29e"
        multiline
        textAlignVertical="top"
        accessibilityLabel={copy.home.label}
        style={styles.input}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable accessibilityRole="button" onPress={onSubmit} style={styles.button}>
        <Text style={styles.buttonLabel}>{copy.home.submit}</Text>
      </Pressable>
      <Text style={styles.note}>{copy.home.note}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: {
    color: '#1c1917',
    fontSize: 14,
    fontWeight: '600',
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
  buttonLabel: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  note: {
    color: '#78716c',
    fontSize: 12,
    lineHeight: 18,
  },
});
