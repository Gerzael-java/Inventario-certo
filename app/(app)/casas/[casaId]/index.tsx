// Caminho: app/(app)/casas/[casaId]/index.tsx | Ação: SUBSTITUIR
import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Botao } from '../../../../src/components/Botao';
import { CampoBusca } from '../../../../src/components/CampoBusca';
import { Carregando } from '../../../../src/components/Carregando';
import { useConfirmar } from '../../../../src/components/ConfirmacaoProvider';
import { ErroTela } from '../../../../src/components/ErroTela';
import { EstadoVazio } from '../../../../src/components/EstadoVazio';
import { LinhaLista } from '../../../../src/components/LinhaLista';
import { Mensagem } from '../../../../src/components/Mensagem';
import { useSessao } from '../../../../src/contexts/SessaoContext';
import {
  formatarMoeda,
  normalizarBusca,
  somarValores,
  textoItens,
  textoQuantidadeValor,
} from '../../../../src/lib/formatadores';
import { useCarga } from '../../../../src/lib/useCarga';
import { buscarCasa, excluirCasa } from '../../../../src/services/casas';
import { listarComodos } from '../../../../src/services/comodos';
import { listarItensDaCasa } from '../../../../src/services/itens';
import { cores, espaco, raio } from '../../../../src/theme';
import type { Comodo, Item } from '../../../../src/types/banco';

type Linha =
  | { tipo: 'comodo'; chave: string; comodo: Comodo }
  | { tipo: 'item'; chave: string; item: Item };

export default function DetalheCasa() {
  const router = useRouter();
  const { usuario } = useSessao();
  const confirmar = useConfirmar();
  const { casaId } = useLocalSearchParams<{ casaId: string }>();

  const buscar = useCallback(async () => {
    const [casa, comodos, itens] = await Promise.all([
      buscarCasa(casaId),
      listarComodos(casaId),
      listarItensDaCasa(casaId),
    ]);
    return { casa, comodos, itens };
  }, [casaId]);

  const { dados, erro, carregando, atualizando, recarregar, puxarParaAtualizar } = useCarga(buscar);
  const [busca, setBusca] = useState('');
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState<string | null>(null);

  function voltarParaLista() {
    if (router.canGoBack()) router.back();
    else router.replace('/casas');
  }

  async function aoExcluir() {
    if (!usuario || !dados?.casa) return;
    const confirmado = await confirmar({
      titulo: 'Excluir esta casa?',
      mensagem: `“${dados.casa.nome}” e todos os seus cômodos, itens, fotos e documentos serão apagados. Esta ação não pode ser desfeita.`,
      textoConfirmar: 'Excluir',
      destrutivo: true,
    });
    if (!confirmado) return;

    setErroExclusao(null);
    setExcluindo(true);
    try {
      await excluirCasa(usuario.id, dados.casa.id);
      voltarParaLista();
    } catch (e) {
      setErroExclusao(e instanceof Error ? e.message : 'Algo deu errado. Tente novamente.');
      setExcluindo(false);
    }
  }

  const titulo = dados?.casa?.nome ?? 'Casa';
  let conteudo;

  if (carregando) {
    conteudo = <Carregando mensagem="Carregando a casa..." />;
  } else if (erro || !dados) {
    conteudo = (
      <ErroTela mensagem={erro ?? 'Não foi possível carregar a casa.'} onTentarDeNovo={recarregar} />
    );
  } else if (!dados.casa) {
    conteudo = (
      <View style={estilos.centro}>
        <EstadoVazio
          icone="help-circle-outline"
          titulo="Casa não encontrada"
          texto="Ela pode ter sido excluída ou não pertence à sua conta."
        />
        <View style={estilos.botaoVoltar}>
          <Botao titulo="Voltar para minhas casas" onPress={voltarParaLista} />
        </View>
      </View>
    );
  } else {
    const casa = dados.casa;
    const termo = normalizarBusca(busca.trim());
    const buscando = termo.length > 0;
    const nomesComodos = new Map(dados.comodos.map((c) => [c.id, c.nome]));
    const resultados = buscando
      ? dados.itens.filter((item) => normalizarBusca(item.nome).includes(termo))
      : [];

    const linhas: Linha[] = buscando
      ? resultados.map((item) => ({ tipo: 'item', chave: item.id, item }))
      : dados.comodos.map((comodo) => ({ tipo: 'comodo', chave: comodo.id, comodo }));

    conteudo = (
      <View style={estilos.tela}>
        <View style={estilos.topo}>
          <View style={estilos.cartaoCasa}>
            <Ionicons name="location-outline" size={20} color={cores.destaque} />
            <Text style={estilos.endereco}>{casa.endereco || 'Endereço não informado'}</Text>
          </View>

          <View style={estilos.resumo}>
            <View style={estilos.resumoColuna}>
              <Text style={estilos.resumoRotulo}>Itens cadastrados</Text>
              <Text style={estilos.resumoValor}>{dados.itens.length}</Text>
            </View>
            <View style={estilos.resumoColuna}>
              <Text style={estilos.resumoRotulo}>Valor total estimado</Text>
              <Text style={estilos.resumoValor}>{formatarMoeda(somarValores(dados.itens))}</Text>
            </View>
          </View>

          {dados.itens.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(`/casas/${casa.id}/relatorio`)}
              style={estilos.relatorio}
            >
              <Ionicons name="document-text-outline" size={22} color={cores.destaque} />
              <Text style={estilos.relatorioTexto}>Gerar relatório em PDF</Text>
              <Ionicons name="chevron-forward" size={20} color={cores.destaque} />
            </Pressable>
          ) : null}

          <CampoBusca valor={busca} onChangeText={setBusca} placeholder="Buscar item na casa" />
          <Text style={estilos.secao}>
            {buscando ? `Resultados (${resultados.length})` : 'Cômodos'}
          </Text>
        </View>

        <FlatList
          data={linhas}
          keyExtractor={(linha) => linha.chave}
          contentContainerStyle={estilos.lista}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={puxarParaAtualizar} />}
          ListEmptyComponent={
            buscando ? (
              <EstadoVazio
                icone="search-outline"
                titulo="Nenhum item encontrado"
                texto="Confira o nome digitado."
              />
            ) : (
              <EstadoVazio
                icone="grid-outline"
                titulo="Nenhum cômodo cadastrado"
                texto="Adicione os cômodos da casa, como sala, cozinha e quartos."
              />
            )
          }
          renderItem={({ item: linha }) => {
            if (linha.tipo === 'item') {
              return (
                <LinhaLista
                  icone="pricetag-outline"
                  titulo={linha.item.nome}
                  subtitulo={`${nomesComodos.get(linha.item.room_id) ?? 'Cômodo'} · ${textoQuantidadeValor(linha.item)}`}
                  onPress={() => router.push(`/casas/${casa.id}/item/${linha.item.id}`)}
                />
              );
            }
            const itensDoComodo = dados.itens.filter((i) => i.room_id === linha.comodo.id);
            const resumoComodo =
              itensDoComodo.length === 0
                ? 'Nenhum item'
                : `${textoItens(itensDoComodo.length)} · ${formatarMoeda(somarValores(itensDoComodo))}`;
            return (
              <LinhaLista
                icone="cube-outline"
                titulo={linha.comodo.nome}
                subtitulo={resumoComodo}
                onPress={() => router.push(`/casas/${casa.id}/comodo/${linha.comodo.id}`)}
              />
            );
          }}
          ListFooterComponent={
            <View style={estilos.rodapeLista}>
              {erroExclusao ? <Mensagem tipo="erro" texto={erroExclusao} /> : null}
              <Botao
                titulo="Excluir casa"
                variante="perigo"
                onPress={aoExcluir}
                carregando={excluindo}
              />
            </View>
          }
        />

        <View style={estilos.rodape}>
          <Botao
            titulo="Adicionar cômodo"
            onPress={() => router.push(`/casas/${casa.id}/novo-comodo`)}
          />
        </View>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: titulo }} />
      {conteudo}
    </>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  centro: { flex: 1, justifyContent: 'center', padding: espaco.lg, backgroundColor: cores.fundo },
  botaoVoltar: { marginTop: espaco.lg },
  topo: { padding: espaco.lg, paddingBottom: 0, gap: 12 },
  cartaoCasa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: cores.destaqueClaro,
    borderRadius: raio.md,
    padding: 14,
  },
  endereco: { flex: 1, fontSize: 15, color: cores.texto },
  resumo: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: cores.superficie,
    borderRadius: raio.md,
    padding: 14,
  },
  resumoColuna: { flex: 1 },
  resumoRotulo: { fontSize: 13, color: cores.textoSuave },
  resumoValor: { fontSize: 18, fontWeight: '700', color: cores.texto, marginTop: 2 },
  relatorio: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    borderRadius: raio.md,
    borderWidth: 1.5,
    borderColor: cores.destaque,
    backgroundColor: cores.fundo,
    paddingHorizontal: 14,
  },
  relatorioTexto: { flex: 1, fontSize: 16, fontWeight: '600', color: cores.destaque },
  secao: { fontSize: 18, fontWeight: '700', color: cores.texto, marginTop: 4 },
  lista: { padding: espaco.lg, paddingTop: espaco.md, paddingBottom: espaco.md },
  rodapeLista: { marginTop: espaco.lg },
  rodape: {
    padding: espaco.md,
    borderTopWidth: 1,
    borderTopColor: cores.superficie,
    backgroundColor: cores.fundo,
  },
});
