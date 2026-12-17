import { copy } from '@fire-service-law/laws';
import { NativeTabs } from 'expo-router/native-tabs';

export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor="#fff7f7"
      indicatorColor="#fecdd3"
      labelStyle={{ selected: { color: '#7f1d1d' } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{copy.nav.home}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="answer">
        <NativeTabs.Trigger.Label>{copy.nav.answer}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="text.bubble.fill" md="chat" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="laws">
        <NativeTabs.Trigger.Label>{copy.nav.laws}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="list.bullet" md="list" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
