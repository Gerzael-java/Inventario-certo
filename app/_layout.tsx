// Caminho: app/_layout.tsx | Ação: SUBSTITUIR
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Carregando } from '../src/components/Carregando';
import { ConfirmacaoProvider } from '../src/components/ConfirmacaoProvider';
import { SessaoProvider, useSessao } from '../src/contexts/SessaoContext';
import { cores } from '../src/theme';

function Navegacao() {
  const { sessao, carregando } = useSessao();

  // Enquanto lê o login guardado no celular, mostra um carregando
  if (carregando) return <Carregando mensagem="Abrindo..." />;

  const logado = !!sessao;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: cores.fundo },
        headerTintColor: cores.destaque,
        headerShadowVisible: false,
        headerBackTitle: 'Voltar',
      }}
    >
      {/* Só quem NÃO está logado vê estas telas */}
      <Stack.Protected guard={!logado}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" options={{ headerShown: true, title: 'Entrar' }} />
        <Stack.Screen name="cadastro" options={{ headerShown: true, title: 'Criar conta' }} />
      </Stack.Protected>

      {/* Só quem ESTÁ logado vê a área interna */}
      <Stack.Protected guard={logado}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SessaoProvider>
      <ConfirmacaoProvider>
        <StatusBar style="dark" />
        <Navegacao />
      </ConfirmacaoProvider>
    </SessaoProvider>
  );
}
