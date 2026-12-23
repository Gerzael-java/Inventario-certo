// Caminho: src/components/DocumentosItem.tsx | Ação: CRIAR
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { ComponentProps, useCallback, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useCarga } from '../lib/useCarga';
import { anexarDocumento, excluirDocumento, listarDocumentos } from '../services/documentos';
import { urlTemporaria } from '../services/armazenamento';
import { cores, raio } from '../theme';
import type { Documento, Item, TipoDocumento } from '../types/banco';
import { Chips } from './Chips';
import { useConfirmar } from './ConfirmacaoProvider';
import { Mensagem } from './Mensagem';

type NomeIcone = ComponentProps<typeof Ionicons>['name'];

const TIPOS: { id: TipoDocumento; rotulo: string; icone: NomeIcone }[] = [
  { id: 'nota_fiscal', rotulo: 'Nota fiscal', icone: 'receipt-outline' },
  { id: 'garantia', rotulo: 'Garantia', icone: 'shield-checkmark-outline' },
  { id: 'manual', rotulo: 'Manual', icone: 'book-outline' },
  { id: 'outro', rotulo: 'Outro', icone: 'document-outline' },
];

function dadosDoTipo(tipo: TipoDocumento) {
  return TIPOS.find((t) => t.id === tipo) ?? TIPOS[3];
}

// Seção "Documentos" do detalhe do item: anexar, abrir e excluir notas e garantias.
export function DocumentosItem({ item }: { item: Item }) {
  const confirmar = useConfirmar();
  const buscar = useCallback(() => listarDocumentos(item.id), [item.id]);
  const { dados: documentos, erro, carregando, recarregar } = useCarga(buscar);

  const [tipo, setTipo] = useState<TipoDocumento>('nota_fiscal');
  const [enviando, setEnviando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  async function anexar() {
    setMensagemErro(null);
    try {
      const resultado = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (resultado.canceled || resultado.assets.length === 0) return;
      const arquivo = resultado.assets[0];

      setEnviando(true);
      await anexarDocumento(
        item,
        {
          uri: arquivo.uri,
          nome: arquivo.name,
          mimeType: arquivo.mimeType ?? null,
          tamanho: arquivo.size ?? null,
        },
        tipo
      );
      await recarregar();
    } catch (e) {
      setMensagemErro(e instanceof Error ? e.message : 'Algo deu errado. Tente novamente.');
    } finally {
      setEnviando(false);
    }
  }

  async function abrir(documento: Documento) {
    setMensagemErro(null);
    try {
      await Linking.openURL(await urlTemporaria(documento.arquivo_path));
    } catch (e) {
      setMensagemErro(e instanceof Error ? e.message : 'Não foi possível abrir o arquivo.');
    }
  }

  async function excluir(documento: Documento) {
    const confirmado = await confirmar({
      titulo: 'Excluir este documento?',
      mensagem: `“${documento.nome}” será apagado. Esta ação não pode ser desfeita.`,
      textoConfirmar: 'Excluir',
      destrutivo: true,
    });
    if (!confirmado) return;

    setMensagemErro(null);
    try {
      await excluirDocumento(documento);
      await recarregar();
    } catch (e) {
      setMensagemErro(e instanceof Error ? e.message : 'Algo deu errado. Tente novamente.');
    }
  }

  return (
    <View style={estilos.cartao}>
      <Text style={estilos.secao}>Documentos</Text>

      {mensagemErro ? <Mensagem tipo="erro" texto={mensagemErro} /> : null}

      {carregando ? (
        <ActivityIndicator color={cores.destaque} style={estilos.carregando} />
      ) : erro ? (
        <Text style={estilos.erro}>{erro}</Text>
      ) : documentos && documentos.length > 0 ? (
        documentos.map((documento) => {
          const dadosTipo = dadosDoTipo(documento.tipo);
          return (
            <View key={documento.id} style={estilos.linha}>
              <Pressable
                accessibilityRole="button"
                onPress={() => abrir(documento)}
                style={estilos.linhaConteudo}
              >
                <Ionicons name={dadosTipo.icone} size={22} color={cores.destaque} />
                <View style={estilos.textos}>
                  <Text style={estilos.nome} numberOfLines={1}>
                    {documento.nome}
                  </Text>
                  <Text style={estilos.tipoTexto}>{dadosTipo.rotulo} · toque para abrir</Text>
                </View>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Excluir ${documento.nome}`}
                onPress={() => excluir(documento)}
                hitSlop={8}
                style={estilos.lixeira}
              >
                <Ionicons name="trash-outline" size={22} color={cores.erro} />
              </Pressable>
            </View>
          );
        })
      ) : (
        <Text style={estilos.vazio}>Nenhum documento anexado ainda.</Text>
      )}

      <Text style={estilos.rotuloTipo}>Tipo do próximo documento</Text>
      <Chips
        opcoes={TIPOS.map((t) => ({ id: t.id, rotulo: t.rotulo }))}
        valor={tipo}
        onChange={(id) => setTipo(id as TipoDocumento)}
      />

      <Pressable
        accessibilityRole="button"
        onPress={anexar}
        disabled={enviando}
        style={[estilos.anexar, enviando && estilos.anexarInativo]}
      >
        {enviando ? (
          <ActivityIndicator color={cores.destaque} />
        ) : (
          <>
            <Ionicons name="attach-outline" size={22} color={cores.destaque} />
            <Text style={estilos.anexarTexto}>Anexar arquivo (PDF ou imagem)</Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: {
    backgroundColor: cores.superficie,
    borderRadius: raio.md,
    padding: 14,
    marginBottom: 16,
  },
  secao: { fontSize: 16, fontWeight: '700', color: cores.texto, marginBottom: 8 },
  carregando: { marginVertical: 12 },
  erro: { fontSize: 14, color: cores.erro, marginBottom: 8 },
  vazio: { fontSize: 15, color: cores.textoSuave, marginBottom: 12 },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: cores.fundo,
    borderRadius: raio.md,
    marginBottom: 8,
  },
  linhaConteudo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  textos: { flex: 1 },
  nome: { fontSize: 15, fontWeight: '600', color: cores.texto },
  tipoTexto: { fontSize: 13, color: cores.textoSuave, marginTop: 2 },
  lixeira: { padding: 12 },
  rotuloTipo: { fontSize: 14, fontWeight: '600', color: cores.texto, marginTop: 8, marginBottom: 8 },
  anexar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 52,
    marginTop: 12,
    borderRadius: raio.md,
    borderWidth: 1.5,
    borderColor: cores.destaque,
    backgroundColor: cores.fundo,
  },
  anexarInativo: { opacity: 0.6 },
  anexarTexto: { fontSize: 16, fontWeight: '600', color: cores.destaque },
});
