// Caminho: app/(app)/casas/[casaId]/item/[itemId]/editar.tsx | Ação: CRIAR
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { Botao } from '../../../../../../src/components/Botao';
import { Carregando } from '../../../../../../src/components/Carregando';
import { ErroTela } from '../../../../../../src/components/ErroTela';
import { EstadoVazio } from '../../../../../../src/components/EstadoVazio';
import { FormularioItem } from '../../../../../../src/components/FormularioItem';
import { useCarga } from '../../../../../../src/lib/useCarga';
import { listarComodos } from '../../../../../../src/services/comodos';
import { atualizarItem, buscarItem, type DadosItem } from '../../../../../../src/services/itens';
import type { AlteracaoFoto } from '../../../../../../src/types/arquivos';

export default function EditarItem() {
  const router = useRouter();
  const { casaId, itemId } = useLocalSearchParams<{ casaId: string; itemId: string }>();

  const buscar = useCallback(async () => {
    const [item, comodos] = await Promise.all([buscarItem(itemId), listarComodos(casaId)]);
    return { item, comodos };
  }, [casaId, itemId]);
  const { dados, erro, carregando, recarregar } = useCarga(buscar);

  function voltar() {
    if (router.canGoBack()) router.back();
    else router.replace(`/casas/${casaId}/item/${itemId}`);
  }

  async function salvar(novosDados: DadosItem, foto: AlteracaoFoto) {
    if (!dados?.item) return;
    const { home_id: _casa, ...alteracoes } = novosDados;
    await atualizarItem(dados.item, alteracoes, foto);
    voltar();
  }

  let conteudo;
  if (carregando) {
    conteudo = <Carregando />;
  } else if (erro || !dados) {
    conteudo = <ErroTela mensagem={erro ?? 'Não foi possível carregar o item.'} onTentarDeNovo={recarregar} />;
  } else if (!dados.item) {
    conteudo = (
      <>
        <EstadoVazio icone="help-circle-outline" titulo="Item não encontrado" />
        <Botao titulo="Voltar" onPress={voltar} />
      </>
    );
  } else {
    conteudo = (
      <FormularioItem
        casaId={casaId}
        comodos={dados.comodos}
        item={dados.item}
        textoBotao="Salvar alterações"
        onSalvar={salvar}
      />
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Editar item' }} />
      {conteudo}
    </>
  );
}
