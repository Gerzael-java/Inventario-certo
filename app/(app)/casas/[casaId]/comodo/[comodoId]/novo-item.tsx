// Caminho: app/(app)/casas/[casaId]/comodo/[comodoId]/novo-item.tsx | Ação: CRIAR
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { Carregando } from '../../../../../../src/components/Carregando';
import { ErroTela } from '../../../../../../src/components/ErroTela';
import { FormularioItem } from '../../../../../../src/components/FormularioItem';
import { useCarga } from '../../../../../../src/lib/useCarga';
import { listarComodos } from '../../../../../../src/services/comodos';
import { criarItem, type DadosItem } from '../../../../../../src/services/itens';
import type { AlteracaoFoto } from '../../../../../../src/types/arquivos';

export default function NovoItem() {
  const router = useRouter();
  const { casaId, comodoId } = useLocalSearchParams<{ casaId: string; comodoId: string }>();

  const buscar = useCallback(() => listarComodos(casaId), [casaId]);
  const { dados: comodos, erro, carregando, recarregar } = useCarga(buscar);

  async function salvar(dados: DadosItem, foto: AlteracaoFoto) {
    await criarItem(dados, foto.tipo === 'trocar' ? foto.arquivo : null);
    if (router.canGoBack()) router.back();
    else router.replace(`/casas/${casaId}/comodo/${comodoId}`);
  }

  let conteudo;
  if (carregando) {
    conteudo = <Carregando />;
  } else if (erro || !comodos) {
    conteudo = <ErroTela mensagem={erro ?? 'Não foi possível carregar os cômodos.'} onTentarDeNovo={recarregar} />;
  } else {
    conteudo = (
      <FormularioItem
        casaId={casaId}
        comodos={comodos}
        comodoInicialId={comodoId}
        textoBotao="Salvar item"
        onSalvar={salvar}
      />
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Novo item' }} />
      {conteudo}
    </>
  );
}
