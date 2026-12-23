// Caminho: app/(app)/casas/_layout.tsx | Ação: SUBSTITUIR
import { Stack } from 'expo-router';
import { cores } from '../../../src/theme';

// Mantém a lista de casas "por baixo" das outras telas desta pilha. Assim, ao
// recarregar a página (F5) numa tela interna, a setinha de voltar continua aparecendo.
export const unstable_settings = {
  anchor: 'index',
};

// Esta pilha recebe as telas de casas, cômodos e itens.
export default function LayoutCasas() {
  return (
    <Stack
      screenOptions={{
        headerTintColor: cores.destaque,
        headerShadowVisible: false,
        headerBackTitle: 'Voltar',
        contentStyle: { backgroundColor: cores.fundo },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Minhas casas' }} />
    </Stack>
  );
}
