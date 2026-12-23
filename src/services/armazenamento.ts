// Caminho: src/services/armazenamento.ts | Ação: SUBSTITUIR
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import type { ImageRef } from 'expo-image-manipulator';
import { BUCKET, supabase } from '../lib/supabase';
import type { ArquivoLocal } from '../types/arquivos';

const POR_PAGINA = 100;
const ERRO_APAGAR = 'Não foi possível apagar os arquivos. Tente novamente.';
const ERRO_ENVIAR = 'Não foi possível enviar o arquivo. Verifique a conexão e tente de novo.';

export const TAMANHO_MAXIMO_BYTES = 10 * 1024 * 1024; // mesmo limite do bucket

// Caminho dos arquivos no Storage: <user_id>/<home_id>/<id-do-arquivo>

export async function obterUsuarioId(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error('Sua sessão expirou. Saia e entre de novo.');
  return id;
}

function gerarId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

// Reduz a foto (lado maior = ladoMaximo) e converte para JPEG.
// Economiza espaço no plano gratuito. Se algo falhar, devolve a original.
export async function prepararImagem(
  arquivo: ArquivoLocal,
  ladoMaximo = 1600,
  qualidade = 0.7
): Promise<ArquivoLocal> {
  try {
    let largura = arquivo.largura ?? 0;
    let altura = arquivo.altura ?? 0;
    let fonte: string | ImageRef = arquivo.uri;

    // Sem as dimensões, é preciso ler a imagem uma vez para descobri-las.
    if (!largura || !altura) {
      const lida = await ImageManipulator.manipulate(arquivo.uri).renderAsync();
      largura = lida.width;
      altura = lida.height;
      fonte = lida;
    }

    const contexto = ImageManipulator.manipulate(fonte);
    if (Math.max(largura, altura) > ladoMaximo) {
      contexto.resize(largura >= altura ? { width: ladoMaximo } : { height: ladoMaximo });
    }
    const imagem = await contexto.renderAsync();
    const resultado = await imagem.saveAsync({ compress: qualidade, format: SaveFormat.JPEG });

    return {
      uri: resultado.uri,
      nome: arquivo.nome,
      mimeType: 'image/jpeg',
      largura: resultado.width,
      altura: resultado.height,
    };
  } catch (e) {
    console.warn('Não foi possível reduzir a imagem; será enviada a original:', e);
    return arquivo;
  }
}

// Envia um arquivo e devolve o caminho dele no Storage.
export async function enviarArquivo(
  usuarioId: string,
  casaId: string,
  arquivo: ArquivoLocal,
  tipoConteudo: string,
  extensao: string
): Promise<string> {
  let dados: ArrayBuffer;
  try {
    const resposta = await fetch(arquivo.uri);
    dados = await resposta.arrayBuffer();
  } catch (e) {
    console.warn('Erro ao ler o arquivo:', e);
    throw new Error('Não foi possível ler o arquivo escolhido. Tente escolher outro.');
  }

  if (dados.byteLength > TAMANHO_MAXIMO_BYTES) {
    throw new Error('O arquivo é maior que 10 MB. Escolha um arquivo menor.');
  }

  const caminho = `${usuarioId}/${casaId}/${gerarId()}.${extensao}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(caminho, dados, { contentType: tipoConteudo, upsert: false });
  if (error) {
    console.warn('Erro no envio:', error.message);
    throw new Error(ERRO_ENVIAR);
  }
  return caminho;
}

// Reduz e envia uma foto.
export async function enviarImagem(
  usuarioId: string,
  casaId: string,
  arquivo: ArquivoLocal,
  ladoMaximo = 1600
): Promise<string> {
  const pronta = await prepararImagem(arquivo, ladoMaximo);
  return enviarArquivo(usuarioId, casaId, pronta, 'image/jpeg', 'jpg');
}

// Link temporário (1 hora) para mostrar ou abrir um arquivo privado.
export async function urlTemporaria(caminho: string, segundos = 3600): Promise<string> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(caminho, segundos);
  if (error || !data) {
    console.warn('Erro ao gerar link:', error?.message);
    throw new Error('Não foi possível abrir o arquivo.');
  }
  return data.signedUrl;
}

// Apaga arquivos pelo caminho. Ignora valores vazios.
export async function removerArquivos(caminhos: (string | null | undefined)[]): Promise<void> {
  const lista = caminhos.filter((c): c is string => !!c);
  if (lista.length === 0) return;
  const { error } = await supabase.storage.from(BUCKET).remove(lista);
  if (error) {
    console.warn('Erro ao remover arquivos:', error.message);
    throw new Error(ERRO_APAGAR);
  }
}

// Apaga todos os arquivos de uma casa (pasta <user_id>/<home_id>/).
export async function removerPastaDaCasa(usuarioId: string, casaId: string): Promise<void> {
  const pasta = `${usuarioId}/${casaId}`;

  // A listagem devolve no máximo 100 arquivos por vez, então repete até esvaziar.
  for (let rodada = 0; rodada < 50; rodada++) {
    const { data, error } = await supabase.storage.from(BUCKET).list(pasta, { limit: POR_PAGINA });
    if (error) {
      console.warn('Erro ao listar arquivos:', error.message);
      throw new Error(ERRO_APAGAR);
    }

    // Itens sem id são subpastas; nossos arquivos ficam direto na pasta da casa.
    const arquivos = (data ?? []).filter((item) => item.id !== null);
    if (arquivos.length === 0) return;

    await removerArquivos(arquivos.map((arquivo) => `${pasta}/${arquivo.name}`));
    if (arquivos.length < POR_PAGINA) return;
  }
}
