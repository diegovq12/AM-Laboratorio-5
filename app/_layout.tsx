import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack 
    screenOptions={{
      headerStyle: { backgroundColor: "#111" },
      headerTitleStyle: { color: "#fff" },
      headerTintColor: "#fff",
    }}
  >
    <Stack.Screen name="index" 
      options={{
          title: "AM - Laboratorio 5",
        }}
    />
  </Stack>;
}
