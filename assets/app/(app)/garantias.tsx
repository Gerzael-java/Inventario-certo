// Caminho: app/(app)/garantias.tsx | Ação: CRIAR
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { Carregando } from '../../src/components/Carregando';
import { Chips } from '../../src/components/Chips';
import { ErroTela } from '../../src/components/ErroTela';
import { EstadoVazio } from '../../src/components/EstadoVazio';
import { LinhaLista } from '../../src/components/LinhaLista';
import {
  DIAS_ALERTA_GARANTIA,
  descricaoGarantia,
  isoParaData,
  situacaoGarantia,
} from '../../src/lib/formatadores';
import { useCarga } from '../../src/lib/useCarga';
import { listarItensComGarantia } from '../../src/services/itens';
import { cores, espaco } from '../../src/theme';

type Filtro = 'vencendo' | 'vencidas' | 'todas';

export default function Garantias() {
  const router = useRouter();
  const { dados, erro, carregando, atualizando, recarregar, puxarParaAtualizar } =
    useCarga(listarItensComGarantia);
  const [filtro, setFiltro] = useState<Filtro>('vencendo');

  if (carregando) return <Carregando mensagem="Carregando as garantias..." />;
  if (erro || !dados) {
    return (
      <ErroTela mensagem={erro ?? 'Não foi possível carregar as garantias.'} onTentarDeNovo={recarregar} />
    );
  }

  const vencendo = dados.filter((d) => situacaoGarantia(d.item.garantia_ate) === 'vencendo');
  const vencidas = dados.filter((d) => situacaoGarantia(d.item.garantia_ate) === 'vencida');
  const lista = filtro === 'vencendo' ? vencendo : filtro === 'vencidas' ? vencidas : dados;

  const vazio =
    filtro === 'vencendo'
      ? {
          titulo: 'Nenhuma garantia vencendo',
          texto: `Nenhum item com garantia terminando nos próximos ${DIAS_ALERTA_GARANTIA} dias.`,
        }
      : filtro === 'vencidas'
        ? { titulo: 'Nenhuma garantia vencida', texto: 'Tudo em dia por aqui.' }
        : {
            titulo: 'Nenhum item com garantia',
            texto: 'Ao cadastrar um item, preencha o campo "Garantia até" para acompanhá-lo aqui.',
          };

  return (
    <View style={estilos.tela}>
      <View style={estilos.filtros}>
        <Chips
          opcoes={[
            { id: 'vencendo', rotulo: `Vencendo em ${DIAS_ALERTA_GARANTIA} dias (${vencendo.length})` },
            { id: 'vencidas', rotulo: `Vencidas (${vencidas.length})` },
            { id: 'todas', rotulo: `Todas (${dados.length})` },
          ]}
          valor={filtro}
          onChange={(id) => setFiltro(id as Filtro)}
        />
      </View>

      <FlatList
        data={lista}
        keyExtractor={(d) => d.item.id}
        contentContainerStyle={estilos.lista}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={puxarParaAtualizar} />}
        ListEmptyComponent={
          <EstadoVazio icone="shield-checkmark-outline" titulo={vazio.titulo} texto={vazio.texto} />
        }
        renderItem={({ item: d }) => {
          const situacao = situacaoGarantia(d.item.garantia_ate);
          return (
            <LinhaLista
              icone={
                situacao === 'vencida'
                  ? 'alert-circle-outline'
                  : situacao === 'vencendo'
                    ? 'time-outline'
                    : 'shield-checkmark-outline'
              }
              titulo={d.item.nome}
              subtitulo={`${descricaoGarantia(d.item.garantia_ate)} · até ${isoParaData(d.item.garantia_ate)}\n${d.casaNome} › ${d.comodoNome}`}
              onPress={() => router.push(`/casas/${d.item.home_id}/item/${d.item.id}`)}
            />
          );
        }}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  filtros: { padding: espaco.md, paddingBottom: 0 },
  lista: { padding: espaco.md },
});
