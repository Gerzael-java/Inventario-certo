// Caminho: app/(app)/casas/[casaId]/comodo/[comodoId]/index.tsx | Ação: CRIAR
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Botao } from '../../../../../../src/components/Botao';
import { CampoBusca } from '../../../../../../src/components/CampoBusca';
import { Carregando } from '../../../../../../src/components/Carregando';
import { ErroTela } from '../../../../../../src/components/ErroTela';
import { EstadoVazio } from '../../../../../../src/components/EstadoVazio';
import { LinhaLista } from '../../../../../../src/components/LinhaLista';
import {
  formatarMoeda,
  normalizarBusca,
  somarValores,
  textoItens,
  textoQuantidadeValor,
} from '../../../../../../src/lib/formatadores';
import { useCarga } from '../../../../../../src/lib/useCarga';
import { listarComodos } from '../../../../../../src/services/comodos';
import { listarItensDoComodo } from '../../../../../../src/services/itens';
import { cores, espaco, raio } from '../../../../../../src/theme';

export default function ItensDoComodo() {
  const router = useRouter();
  const { casaId, comodoId } = useLocalSearchParams<{ casaId: string; comodoId: string }>();
  const [busca, setBusca] = useState('');

  const buscar = useCallback(async () => {
    const [comodos, itens] = await Promise.all([
      listarComodos(casaId),
      listarItensDoComodo(comodoId),
    ]);
    return { comodo: comodos.find((c) => c.id === comodoId) ?? null, itens };
  }, [casaId, comodoId]);

  const { dados, erro, carregando, atualizando, recarregar, puxarParaAtualizar } = useCarga(buscar);

  function voltar() {
    if (router.canGoBack()) router.back();
    else router.replace(`/casas/${casaId}`);
  }

  const titulo = dados?.comodo?.nome ?? 'Cômodo';
  let conteudo;

  if (carregando) {
    conteudo = <Carregando mensagem="Carregando os itens..." />;
  } else if (erro || !dados) {
    conteudo = (
      <ErroTela mensagem={erro ?? 'Não foi possível carregar os itens.'} onTentarDeNovo={recarregar} />
    );
  } else if (!dados.comodo) {
    conteudo = (
      <View style={estilos.centro}>
        <EstadoVazio icone="help-circle-outline" titulo="Cômodo não encontrado" />
        <View style={estilos.botaoVoltar}>
          <Botao titulo="Voltar" onPress={voltar} />
        </View>
      </View>
    );
  } else {
    const termo = normalizarBusca(busca.trim());
    const itens = termo
      ? dados.itens.filter((item) => normalizarBusca(item.nome).includes(termo))
      : dados.itens;

    conteudo = (
      <View style={estilos.tela}>
        <View style={estilos.topo}>
          <View style={estilos.resumo}>
            <View style={estilos.resumoColuna}>
              <Text style={estilos.resumoRotulo}>Neste cômodo</Text>
              <Text style={estilos.resumoValor}>{textoItens(dados.itens.length)}</Text>
            </View>
            <View style={estilos.resumoColuna}>
              <Text style={estilos.resumoRotulo}>Valor total estimado</Text>
              <Text style={estilos.resumoValor}>{formatarMoeda(somarValores(dados.itens))}</Text>
            </View>
          </View>
          {dados.itens.length > 0 ? (
            <CampoBusca valor={busca} onChangeText={setBusca} placeholder="Buscar item neste cômodo" />
          ) : null}
        </View>

        <FlatList
          data={itens}
          keyExtractor={(item) => item.id}
          contentContainerStyle={estilos.lista}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={puxarParaAtualizar} />}
          ListEmptyComponent={
            termo ? (
              <EstadoVazio
                icone="search-outline"
                titulo="Nenhum item encontrado"
                texto="Confira o nome digitado."
              />
            ) : (
              <EstadoVazio
                icone="pricetag-outline"
                titulo="Nenhum item neste cômodo"
                texto="Cadastre o primeiro item. Foto, nome e valor já resolvem a maior parte."
              />
            )
          }
          renderItem={({ item }) => (
            <LinhaLista
              icone="pricetag-outline"
              titulo={item.nome}
              subtitulo={textoQuantidadeValor(item)}
              onPress={() => router.push(`/casas/${casaId}/item/${item.id}`)}
            />
          )}
        />

        <View style={estilos.rodape}>
          <Botao
            titulo="Adicionar item"
            onPress={() => router.push(`/casas/${casaId}/comodo/${comodoId}/novo-item`)}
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
  lista: { padding: espaco.lg, paddingBottom: espaco.md },
  rodape: {
    padding: espaco.md,
    borderTopWidth: 1,
    borderTopColor: cores.superficie,
    backgroundColor: cores.fundo,
  },
});
