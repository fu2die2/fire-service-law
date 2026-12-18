import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { copy } from '@fire-service-law/laws';

type ScreenProps = {
  title: string;
  lead?: string;
  children: ReactNode;
};

export function Screen({ title, lead, children }: ScreenProps) {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.safe}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.appName}>{copy.appName}</Text>
        <Text style={styles.title}>{title}</Text>
        {lead ? <Text style={styles.lead}>{lead}</Text> : null}
        <View style={styles.body}>{children}</View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#faf6f5',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
    gap: 12,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  appName: {
    color: '#7f1d1d',
    fontSize: 13,
    fontWeight: '700',
  },
  title: {
    color: '#1c1917',
    fontSize: 28,
    fontWeight: '700',
  },
  lead: {
    color: '#57534e',
    fontSize: 15,
    lineHeight: 22,
  },
  body: {
    gap: 12,
    marginTop: 4,
  },
});
