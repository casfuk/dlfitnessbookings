import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="join" />
      <Stack.Screen name="details" />
      <Stack.Screen name="plan" />
      <Stack.Screen name="pay" />
      <Stack.Screen name="success" />
    </Stack>
  );
}
