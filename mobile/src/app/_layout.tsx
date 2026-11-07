import { Stack } from 'expo-router';

/** Cria uma navegação em pilha (Uma tela em cima da outra)*/

export default function RootLayout() {
  return (
    <Stack>
      
      {/* Aponta para a tela de login, que é a primeira tela que o usuário verá ao abrir o aplicativo */}
      <Stack.Screen name="index" options={{ title: 'Login - ClinicalStudyPB', headerShown: false }} />
      
        {/* Aponta para as telas do participante */}
      <Stack.Screen name="(participant)" options={{ headerShown: false }} />
    </Stack>
  );
}