// Caminho: app/(app)/casas/[casaId]/relatorio.tsx | Ação: CRIAR
import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Botao } from '../../../../src/components/Botao';
import { Carregando } from '../../../../src/components/Carregando';
import { ErroTela } from '../../../../src/components/ErroTela';
import { EstadoVazio } from '../../../../src/components/EstadoVazio';
import { Mensagem } from '../../../../src/components/Mensagem';
import { useSessao } from '../../../../src/contexts/SessaoContext';
import { formatarMoeda, somarValores, textoItens } from '../../../../src/lib/formatadores';
import { useCarga } from '../../../../src/lib/useCarga';
import { compartilharRelatorio, visualizarRelatorio } from '../../../../src/relatorio/gerarPdf';
import type { DadosRelatorio } from '../../../../src/relatorio/gerarHtml';
import { buscarCasa } from '../../../../src/services/casas';
import { listarComodos } from '../../../../src/services/comodos';
import { listarItensDaCasa } from '../../../../src/services/itens';
import { cores, espaco, raio } from '../../../../src/theme';

export default function RelatorioCasa() {
  const router = useRouter();
  const { perfil, usuario } = useSessao();
  const { casaId } = useLocalSearchParams<{ casaId: string }>();

  const buscar = useCallback(async () => {
    const [casa, comodos, itens] = await Promise.all([
      buscarCasa(casaId),
      listarComodos(casaId),
      listarItensDaCasa(casaId),
    ]);
    return { casa, comodos, itens };
  }, [casaId]);

  const { dados, erro, carregando, recarregar } = useCarga(buscar);
  const [gerando, setGerando] = useState<'compartilhar' | 'visualizar' | null>(null);
  const [aviso, setAviso] = useState<{ tipo: 'erro' | 'sucesso'; texto: string } | null>(null);

  const nomeUsuario =
    perfil?.nome ||
    (usuario?.user_metadata?.nome as string | undefined) ||
    usuario?.email ||
    'Usuário';

  function voltar() {
    if (router.canGoBack()) router.back();
    else router.replace(`/casas/${casaId}`);
  }

  function montarDados(): DadosRelatorio | null {
    if (!dados?.casa) return null;
    return {
      casa: dados.casa,
      nomeUsuario,
      geradoEm: new Date(),
      comodos: dados.comodos,
      itens: dados.itens,
    };
  }

  async function aoCompartilhar() {
    const relatorio = montarDados();
    if (!relatorio) return;
    setAviso(null);
    setGerando('compartilhar');
    try {
      const resultado = await compartilharRelatorio(relatorio);
      if (resultado === 'indisponivel') {
        setAviso({
          tipo: 'erro',
          texto: 'Este aparelho não permite compartilhar arquivos. Use "Visualizar e imprimir".',
        });
      }
    } catch (e) {
      console.warn('Erro ao gerar o PDF:', e);
      setAviso({ tipo: 'erro', texto: 'Não foi possível gerar o PDF. Tente novamente.' });
    } finally {
      setGerando(null);
    }
  }

  async function aoVisualizar() {
    const relatorio = montarDados();
    if (!relatorio) return;
    setAviso(null);
    setGerando('visualizar');
    try {
      await visualizarRelatorio(relatorio);
    } catch (e) {
      console.warn('Erro ao visualizar o PDF:', e);
      setAviso({ tipo: 'erro', texto: 'Não foi possível abrir a visualização. Tente novamente.' });
    } finally {
      setGerando(null);
    }
  }

  let conteudo;
  if (carregando) {
    conteudo = <Carregando mensagem="Preparando o relatório..." />;
  } else if (erro || !dados) {
    conteudo = <ErroTela mensagem={erro ?? 'Não foi possível carregar os dados.'} onTentarDeNovo={recarregar} />;
  } else if (!dados.casa) {
    conteudo = (
      <View style={estilos.centro}>
        <EstadoVazio icone="help-circle-outline" titulo="Casa não encontrada" />
        <View style={estilos.espaco}>
          <Botao titulo="Voltar" onPress={voltar} />
        </View>
      </View>
    );
  } else if (dados.itens.length === 0) {
    conteudo = (
      <View style={estilos.centro}>
        <EstadoVazio
          icone="document-text-outline"
          titulo="Nenhum item para o relatório"
          texto="Cadastre itens nos cômodos da casa e volte aqui para gerar o PDF."
        />
        <View style={estilos.espaco}>
          <Botao titulo="Voltar" onPress={voltar} />
        </View>
      </View>
    );
  } else {
    const casa = dados.casa;
    const comodosComItens = dados.comodos
      .map((comodo) => ({
        comodo,
        itens: dados.itens.filter((item) => item.room_id === comodo.id),
      }))
      .filter((grupo) => grupo.itens.length > 0);
    const naWeb = Platform.OS === 'web';

    conteudo = (
      <ScrollView contentContainerStyle={estilos.conteudo}>
        <View style={estilos.cartao}>
          <Text style={estilos.casaNome}>{casa.nome}</Text>
          <Text style={estilos.casaEndereco}>{casa.endereco || 'Endereço não informado'}</Text>
          <View style={estilos.totais}>
            <View style={estilos.totalColuna}>
              <Text style={estilos.totalRotulo}>Total de itens</Text>
              <Text style={estilos.totalValor}>{dados.itens.length}</Text>
            </View>
            <View style={estilos.totalColuna}>
              <Text style={estilos.totalRotulo}>Valor total estimado</Text>
              <Text style={estilos.totalValor}>{formatarMoeda(somarValores(dados.itens))}</Text>
            </View>
          </View>
        </View>

        <Text style={estilos.secao}>O relatório vai listar</Text>
        {comodosComItens.map(({ comodo, itens }) => (
          <View key={comodo.id} style={estilos.linhaComodo}>
            <Text style={estilos.comodoNome}>{comodo.nome}</Text>
            <Text style={estilos.comodoResumo}>
              {textoItens(itens.length)} · {formatarMoeda(somarValores(itens))}
            </Text>
          </View>
        ))}

        <View style={estilos.aviso}>
          <Ionicons name="information-circle-outline" size={22} color={cores.destaqueEscuro} />
          <Text style={estilos.avisoTexto}>
            O relatório é declaratório: ele reúne o que você cadastrou, e você deve conferir as
            informações antes de usá-lo. Nada garante que uma seguradora o aceite automaticamente.
          </Text>
        </View>

        {aviso ? <Mensagem tipo={aviso.tipo} texto={aviso.texto} /> : null}

        <View style={estilos.botoes}>
          <Botao
            titulo={naWeb ? 'Gerar PDF (abrir impressão)' : 'Gerar PDF e compartilhar'}
            onPress={aoCompartilhar}
            carregando={gerando === 'compartilhar'}
            desabilitado={gerando !== null}
          />
          {!naWeb ? (
            <Botao
              titulo="Visualizar e imprimir"
              variante="secundario"
              onPress={aoVisualizar}
              carregando={gerando === 'visualizar'}
              desabilitado={gerando !== null}
            />
          ) : (
            <Text style={estilos.dica}>
              Na janela de impressão do navegador, escolha “Salvar como PDF” como destino.
            </Text>
          )}
        </View>
      </ScrollView>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Relatório em PDF' }} />
      {conteudo}
    </>
  );
}

const estilos = StyleSheet.create({
  centro: { flex: 1, justifyContent: 'center', padding: espaco.lg, backgroundColor: cores.fundo },
  espaco: { marginTop: espaco.lg },
  conteudo: { padding: espaco.lg, paddingBottom: espaco.xl, backgroundColor: cores.fundo },
  cartao: {
    backgroundColor: cores.destaqueClaro,
    borderRadius: raio.md,
    padding: espaco.md,
    marginBottom: espaco.lg,
  },
  casaNome: { fontSize: 22, fontWeight: '700', color: cores.texto },
  casaEndereco: { fontSize: 14, color: cores.textoSuave, marginTop: 2 },
  totais: { flexDirection: 'row', gap: 12, marginTop: espaco.md },
  totalColuna: { flex: 1 },
  totalRotulo: { fontSize: 13, color: cores.textoSuave },
  totalValor: { fontSize: 18, fontWeight: '700', color: cores.texto, marginTop: 2 },
  secao: { fontSize: 16, fontWeight: '700', color: cores.texto, marginBottom: 8 },
  linhaComodo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: cores.superficie,
  },
  comodoNome: { flexShrink: 1, fontSize: 15, color: cores.texto },
  comodoResumo: { fontSize: 15, color: cores.textoSuave },
  aviso: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: cores.superficie,
    borderRadius: raio.md,
    padding: 14,
    marginTop: espaco.lg,
    marginBottom: espaco.md,
  },
  avisoTexto: { flex: 1, fontSize: 14, lineHeight: 20, color: cores.texto },
  botoes: { gap: 12 },
  dica: { fontSize: 14, color: cores.textoSuave, textAlign: 'center' },
});
