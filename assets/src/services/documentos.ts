// Caminho: src/services/documentos.ts | Ação: CRIAR
import { traduzirErroBanco } from '../lib/errosBanco';
import { supabase } from '../lib/supabase';
import type { ArquivoLocal } from '../types/arquivos';
import type { Documento, Item, TipoDocumento } from '../types/banco';
import { enviarArquivo, enviarImagem, obterUsuarioId, removerArquivos } from './armazenamento';

const IMAGENS_ACEITAS = ['image/jpeg', 'image/png', 'image/webp'];
const ERRO_FORMATO = 'Formato não aceito. Use PDF, JPG, PNG ou WebP.';

// Alguns aparelhos não informam o tipo do arquivo; nesse caso olhamos a extensão do nome.
function descobrirTipo(arquivo: ArquivoLocal): string {
  const informado = (arquivo.mimeType ?? '').toLowerCase();
  if (informado) return informado;
  const nome = (arquivo.nome ?? arquivo.uri).toLowerCase();
  if (nome.endsWith('.pdf')) return 'application/pdf';
  if (nome.endsWith('.jpg') || nome.endsWith('.jpeg')) return 'image/jpeg';
  if (nome.endsWith('.png')) return 'image/png';
  if (nome.endsWith('.webp')) return 'image/webp';
  return '';
}

export async function listarDocumentos(itemId: string): Promise<Documento[]> {
  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('item_id', itemId)
    .order('created_at', { ascending: true });
  if (error) throw new Error(traduzirErroBanco(error));
  return (data ?? []) as Documento[];
}

// Caminhos dos arquivos de todos os documentos de um item (usado ao excluir o item).
export async function caminhosDosDocumentos(itemId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('documents')
    .select('arquivo_path')
    .eq('item_id', itemId);
  if (error) throw new Error(traduzirErroBanco(error));
  return (data ?? []).map((linha) => linha.arquivo_path as string);
}

// Envia o arquivo e registra o documento. Se o registro falhar, apaga o arquivo enviado.
export async function anexarDocumento(
  item: Item,
  arquivo: ArquivoLocal,
  tipo: TipoDocumento
): Promise<Documento> {
  const tipoArquivo = descobrirTipo(arquivo);
  const usuarioId = await obterUsuarioId();

  let caminho: string;
  if (tipoArquivo === 'application/pdf') {
    caminho = await enviarArquivo(usuarioId, item.home_id, arquivo, 'application/pdf', 'pdf');
  } else if (IMAGENS_ACEITAS.includes(tipoArquivo)) {
    // Foto de nota fiscal: reduz o tamanho, mas mantém boa leitura (lado maior 2000 px).
    caminho = await enviarImagem(usuarioId, item.home_id, arquivo, 2000);
  } else {
    throw new Error(ERRO_FORMATO);
  }

  const nome = (arquivo.nome ?? 'Documento').trim().slice(0, 120) || 'Documento';
  const { data, error } = await supabase
    .from('documents')
    .insert({ item_id: item.id, nome, tipo, arquivo_path: caminho })
    .select()
    .single();

  if (error) {
    await removerArquivos([caminho]).catch(() => undefined);
    throw new Error(traduzirErroBanco(error));
  }
  return data as Documento;
}

export async function excluirDocumento(documento: Documento): Promise<void> {
  await removerArquivos([documento.arquivo_path]);
  const { error } = await supabase.from('documents').delete().eq('id', documento.id);
  if (error) throw new Error(traduzirErroBanco(error));
}
