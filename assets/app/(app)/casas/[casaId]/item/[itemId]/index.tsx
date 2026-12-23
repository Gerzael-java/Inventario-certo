// Caminho: app/(app)/casas/[casaId]/item/[itemId]/index.tsx | Ação: SUBSTITUIR
import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Botao } from '../../../../../../src/components/Botao';
import { Carregando } from '../../../../../../src/components/Carregando';
import { useConfirmar } from '../../../../../../src/components/ConfirmacaoProvider';
import { DocumentosItem } from '../../../../../../src/components/DocumentosItem';
import { ErroTela } from '../../../../../../src/components/ErroTela';
import { EstadoVazio } from '../../../../../../src/components/EstadoVazio';
import { FotoItem } from '../../../../../../src/components/FotoItem';
import { Mensagem } from '../../../../../../src/components/Mensagem';
import {
  descricaoGarantia,
  formatarMoeda,
  isoParaData,
  situacaoGarantia,
  valorTotalItem,
} from '../../../../../../src/lib/formatadores';
import { useCarga } from '../../../../../../src/lib/useCarga';
import { listarComodos } from '../../../../../../src/services/comodos';
import { buscarItem, excluirItem } from '../../../../../../src/services/itens';
import { cores, espaco, raio } from '../../../../../../src/theme';

function LinhaInfo({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <View style={estilos.linhaInfo}>
      <Text style={estilos.infoRotulo}>{rotulo}</Text>
      <Text style={estilos.infoValor}>{valor}</Text>
    </View>
  );
}

export default function DetalheItem() {
  const router = useRouter();
  const confirmar = useConfirmar();
  const { casaId, itemId } = useLocalSearchParams<{ casaId: string; itemId: string }>();

  const buscar = useCallback(async () => {
    const [item, comodos] = await Promise.all([buscarItem(itemId), listarComodos(casaId)]);
    const comodoNome = item ? (comodos.find((c) => c.id === item.room_id)?.nome ?? '—') : '';
    return { item, comodoNome };
  }, [casaId, itemId]);

  const { dados, erro, carregando, recarregar } = useCarga(buscar);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState<string | null>(null);

  function voltar() {
    if (router.canGoBack()) router.back();
    else router.replace(`/casas/${casaId}`);
  }

  async function aoExcluir() {
    if (!dados?.item) return;
    const confirmado = await confirmar({
      titulo: 'Excluir este item?',
      mensagem: `“${dados.item.nome}”, sua foto e seus documentos serão apagados. Esta ação não pode ser desfeita.`,
      textoConfirmar: 'Excluir',
      destrutivo: true,
    });
    if (!confirmado) return;

    setErroExclusao(null);
    setExcluindo(true);
    try {
      await excluirItem(dados.item);
      voltar();
    } catch (e) {
      setErroExclusao(e instanceof Error ? e.message : 'Algo deu errado. Tente novamente.');
      setExcluindo(false);
    }
  }

  const titulo = dados?.item?.nome ?? 'Item';
  let conteudo;

  if (carregando) {
    conteudo = <Carregando mensagem="Carregando o item..." />;
  } else if (erro || !dados) {
    conteudo = <ErroTela mensagem={erro ?? 'Não foi possível carregar o item.'} onTentarDeNovo={recarregar} />;
  } else if (!dados.item) {
    conteudo = (
      <View style={estilos.centro}>
        <EstadoVazio
          icone="help-circle-outline"
          titulo="Item não encontrado"
          texto="Ele pode ter sido excluído ou não pertence à sua conta."
        />
        <View style={estilos.botaoVoltar}>
          <Botao titulo="Voltar" onPress={voltar} />
        </View>
      </View>
    );
  } else {
    const item = dados.item;
    const situacao = situacaoGarantia(item.garantia_ate);
    const corGarantia =
      situacao === 'vencida' ? cores.erro : situacao === 'vencendo' ? cores.destaqueEscuro : cores.sucesso;

    conteudo = (
      <View style={estilos.tela}>
        <ScrollView contentContainerStyle={estilos.conteudo}>
          {item.foto_path ? (
            <View style={estilos.foto}>
              <FotoItem caminho={item.foto_path} altura={240} />
            </View>
          ) : null}

          <Text style={estilos.nome}>{item.nome}</Text>
          <Text style={estilos.categoria}>{item.categoria}</Text>

          <View style={estilos.cartao}>
            <LinhaInfo rotulo="Cômodo" valor={dados.comodoNome} />
            <LinhaInfo rotulo="Quantidade" valor={String(item.quantidade)} />
            <LinhaInfo
              rotulo="Valor unitário"
              valor={item.valor_estimado ? formatarMoeda(item.valor_estimado) : 'Não informado'}
            />
            <LinhaInfo
              rotulo="Valor total"
              valor={item.valor_estimado ? formatarMoeda(valorTotalItem(item)) : 'Não informado'}
            />
            <LinhaInfo rotulo="Data da compra" valor={item.data_compra ? isoParaData(item.data_compra) : 'Não informada'} />
            <LinhaInfo rotulo="Número de série" valor={item.numero_serie || 'Não informado'} />
          </View>

          <View style={estilos.cartao}>
            <Text style={estilos.secao}>Garantia</Text>
            {item.garantia_ate ? (
              <View style={estilos.garantia}>
                <Ionicons
                  name={situacao === 'vigente' ? 'shield-checkmark-outline' : 'time-outline'}
                  size={22}
                  color={corGarantia}
                />
                <View style={estilos.garantiaTextos}>
                  <Text style={[estilos.garantiaStatus, { color: corGarantia }]}>
                    {descricaoGarantia(item.garantia_ate)}
                  </Text>
                  <Text style={estilos.garantiaData}>Até {isoParaData(item.garantia_ate)}</Text>
                </View>
              </View>
            ) : (
              <Text style={estilos.semInfo}>Sem garantia informada.</Text>
            )}
          </View>

          <DocumentosItem item={item} />

          {item.observacoes ? (
            <View style={estilos.cartao}>
              <Text style={estilos.secao}>Observações</Text>
              <Text style={estilos.observacoes}>{item.observacoes}</Text>
            </View>
          ) : null}

          {erroExclusao ? <Mensagem tipo="erro" texto={erroExclusao} /> : null}
          <Botao titulo="Excluir item" variante="perigo" onPress={aoExcluir} carregando={excluindo} />
        </ScrollView>

        <View style={estilos.rodape}>
          <Botao
            titulo="Editar item"
            onPress={() => router.push(`/casas/${casaId}/item/${item.id}/editar`)}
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
  conteudo: { padding: espaco.lg, paddingBottom: espaco.xl },
  foto: { marginBottom: espaco.md },
  nome: { fontSize: 24, fontWeight: '700', color: cores.texto },
  categoria: { fontSize: 15, color: cores.textoSuave, marginTop: 2, marginBottom: espaco.md },
  cartao: {
    backgroundColor: cores.superficie,
    borderRadius: raio.md,
    padding: 14,
    marginBottom: espaco.md,
  },
  linhaInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 6,
  },
  infoRotulo: { fontSize: 15, color: cores.textoSuave },
  infoValor: { flexShrink: 1, fontSize: 15, fontWeight: '600', color: cores.texto, textAlign: 'right' },
  secao: { fontSize: 16, fontWeight: '700', color: cores.texto, marginBottom: 8 },
  garantia: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  garantiaTextos: { flex: 1 },
  garantiaStatus: { fontSize: 16, fontWeight: '700' },
  garantiaData: { fontSize: 14, color: cores.textoSuave, marginTop: 2 },
  semInfo: { fontSize: 15, color: cores.textoSuave },
  observacoes: { fontSize: 15, lineHeight: 22, color: cores.texto },
  rodape: {
    padding: espaco.md,
    borderTopWidth: 1,
    borderTopColor: cores.superficie,
    backgroundColor: cores.fundo,
  },
});
