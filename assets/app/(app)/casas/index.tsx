// Caminho: app/(app)/casas/index.tsx | Ação: SUBSTITUIR
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Botao } from '../../../src/components/Botao';
import { Carregando } from '../../../src/components/Carregando';
import { ErroTela } from '../../../src/components/ErroTela';
import { EstadoVazio } from '../../../src/components/EstadoVazio';
import { LinhaLista } from '../../../src/components/LinhaLista';
import { useSessao } from '../../../src/contexts/SessaoContext';
import { DIAS_ALERTA_GARANTIA } from '../../../src/lib/formatadores';
import { useCarga } from '../../../src/lib/useCarga';
import { listarCasas } from '../../../src/services/casas';
import { contarGarantiasProximas } from '../../../src/services/itens';
import { cores, espaco, raio } from '../../../src/theme';

async function carregarTudo() {
  const casas = await listarCasas();
  // O alerta é um extra: se falhar, a lista de casas continua funcionando.
  const garantias = await contarGarantiasProximas().catch(() => 0);
  return { casas, garantias };
}

export default function ListaCasas() {
  const router = useRouter();
  const { perfil, usuario } = useSessao();
  const { dados, erro, carregando, atualizando, recarregar, puxarParaAtualizar } =
    useCarga(carregarTudo);

  const nomeCompleto = perfil?.nome || (usuario?.user_metadata?.nome as string | undefined) || '';
  const primeiroNome = nomeCompleto.trim().split(' ')[0];
  const saudacao = primeiroNome ? `Olá, ${primeiroNome}!` : 'Olá!';

  if (carregando) return <Carregando mensagem="Carregando suas casas..." />;
  if (erro || !dados) {
    return <ErroTela mensagem={erro ?? 'Não foi possível carregar suas casas.'} onTentarDeNovo={recarregar} />;
  }

  const { casas, garantias } = dados;

  return (
    <View style={estilos.tela}>
      <FlatList
        data={casas}
        keyExtractor={(casa) => casa.id}
        contentContainerStyle={estilos.lista}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={puxarParaAtualizar} />}
        ListHeaderComponent={
          <View>
            <Text style={estilos.saudacao}>{saudacao}</Text>
            {garantias > 0 ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/garantias')}
                style={estilos.alerta}
              >
                <Ionicons name="time-outline" size={24} color={cores.destaqueEscuro} />
                <Text style={estilos.alertaTexto}>
                  {garantias === 1
                    ? `1 garantia vence em até ${DIAS_ALERTA_GARANTIA} dias`
                    : `${garantias} garantias vencem em até ${DIAS_ALERTA_GARANTIA} dias`}
                </Text>
                <Ionicons name="chevron-forward" size={20} color={cores.destaqueEscuro} />
              </Pressable>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <EstadoVazio
            icone="home-outline"
            titulo="Nenhuma casa cadastrada"
            texto="Cadastre sua primeira casa para começar o inventário."
          />
        }
        renderItem={({ item }) => (
          <LinhaLista
            icone="home-outline"
            titulo={item.nome}
            subtitulo={item.endereco || 'Sem endereço'}
            onPress={() => router.push(`/casas/${item.id}`)}
          />
        )}
      />

      <View style={estilos.rodape}>
        <Botao titulo="Adicionar casa" onPress={() => router.push('/casas/nova')} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  lista: { padding: espaco.lg, paddingBottom: espaco.md },
  saudacao: { fontSize: 24, fontWeight: '700', color: cores.texto, marginBottom: espaco.md },
  alerta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 56,
    backgroundColor: cores.destaqueClaro,
    borderRadius: raio.md,
    padding: 14,
    marginBottom: espaco.md,
  },
  alertaTexto: { flex: 1, fontSize: 15, fontWeight: '600', color: cores.destaqueEscuro },
  rodape: {
    padding: espaco.md,
    borderTopWidth: 1,
    borderTopColor: cores.superficie,
    backgroundColor: cores.fundo,
  },
});
