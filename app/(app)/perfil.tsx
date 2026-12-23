// Caminho: app/(app)/perfil.tsx | Ação: SUBSTITUIR
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Botao } from '../../src/components/Botao';
import { useConfirmar } from '../../src/components/ConfirmacaoProvider';
import { useSessao } from '../../src/contexts/SessaoContext';
import { cores, espaco, raio } from '../../src/theme';

export default function Perfil() {
  const { usuario, perfil, sair } = useSessao();
  const confirmar = useConfirmar();
  const [saindo, setSaindo] = useState(false);

  const nome =
    perfil?.nome ||
    (usuario?.user_metadata?.nome as string | undefined) ||
    'Nome não informado';
  const email = perfil?.email ?? usuario?.email ?? '';

  async function aoSair() {
    const confirmado = await confirmar({
      titulo: 'Sair da conta?',
      mensagem: 'Você precisará entrar de novo para ver seus bens.',
      textoConfirmar: 'Sair',
      destrutivo: true,
    });
    if (!confirmado) return;

    setSaindo(true);
    await sair();
    // A proteção de rotas leva para a tela de boas-vindas sozinha.
    setSaindo(false);
  }

  return (
    <View style={estilos.tela}>
      <View style={estilos.cartao}>
        <View style={estilos.avatar}>
          <Ionicons name="person-outline" size={32} color={cores.destaque} />
        </View>
        <Text style={estilos.nome}>{nome}</Text>
        <Text style={estilos.email}>{email}</Text>
      </View>

      <Botao titulo="Sair da conta" variante="perigo" onPress={aoSair} carregando={saindo} />
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo, padding: espaco.lg },
  cartao: {
    alignItems: 'center',
    backgroundColor: cores.superficie,
    borderRadius: raio.lg,
    padding: espaco.lg,
    marginBottom: espaco.lg,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: cores.destaqueClaro,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: espaco.md,
  },
  nome: { fontSize: 20, fontWeight: '700', color: cores.texto },
  email: { fontSize: 15, color: cores.textoSuave, marginTop: 4 },
});
