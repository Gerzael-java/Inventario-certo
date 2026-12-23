// Caminho: src/services/itens.ts | Ação: SUBSTITUIR
import { traduzirErroBanco } from '../lib/errosBanco';
import { DIAS_ALERTA_GARANTIA, dataParaIso, hojeIso } from '../lib/formatadores';
import { supabase } from '../lib/supabase';
import type { AlteracaoFoto, ArquivoLocal } from '../types/arquivos';
import type { Categoria, Item } from '../types/banco';
import { enviarImagem, obterUsuarioId, removerArquivos } from './armazenamento';
import { caminhosDosDocumentos } from './documentos';

// Dados do formulário (a foto é tratada à parte).
export interface DadosItem {
  home_id: string;
  room_id: string;
  nome: string;
  categoria: Categoria;
  quantidade: number;
  valor_estimado: number; // valor unitário
  data_compra: string | null;
  numero_serie: string | null;
  garantia_ate: string | null;
  observacoes: string | null;
}

export async function listarItensDaCasa(casaId: string): Promise<Item[]> {
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .eq('home_id', casaId)
    .order('created_at', { ascending: true });
  if (error) {
    if (error.code === '22P02') return [];
    throw new Error(traduzirErroBanco(error));
  }
  return (data ?? []) as Item[];
}

export async function listarItensDoComodo(comodoId: string): Promise<Item[]> {
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .eq('room_id', comodoId)
    .order('created_at', { ascending: true });
  if (error) {
    if (error.code === '22P02') return [];
    throw new Error(traduzirErroBanco(error));
  }
  return (data ?? []) as Item[];
}

// Devolve null quando o item não existe (ou não é do usuário).
export async function buscarItem(itemId: string): Promise<Item | null> {
  const { data, error } = await supabase.from('items').select('*').eq('id', itemId).maybeSingle();
  if (error) {
    if (error.code === '22P02') return null;
    throw new Error(traduzirErroBanco(error));
  }
  return (data as Item | null) ?? null;
}

// Cria o item. Se houver foto, envia antes e apaga o arquivo se o cadastro falhar.
export async function criarItem(dados: DadosItem, foto: ArquivoLocal | null): Promise<Item> {
  let fotoPath: string | null = null;
  if (foto) {
    fotoPath = await enviarImagem(await obterUsuarioId(), dados.home_id, foto);
  }

  const { data, error } = await supabase
    .from('items')
    .insert({ ...dados, foto_path: fotoPath })
    .select()
    .single();

  if (error) {
    if (fotoPath) await removerArquivos([fotoPath]).catch(() => undefined);
    throw new Error(traduzirErroBanco(error));
  }
  return data as Item;
}

// Atualiza o item e, se pedido, troca ou remove a foto.
export async function atualizarItem(
  item: Item,
  dados: Omit<DadosItem, 'home_id'>,
  foto: AlteracaoFoto
): Promise<Item> {
  // undefined = manter a foto como está
  let novoCaminho: string | null | undefined;
  if (foto.tipo === 'trocar') {
    novoCaminho = await enviarImagem(await obterUsuarioId(), item.home_id, foto.arquivo);
  } else if (foto.tipo === 'remover') {
    novoCaminho = null;
  }

  const alteracoes = novoCaminho === undefined ? dados : { ...dados, foto_path: novoCaminho };
  const { data, error } = await supabase
    .from('items')
    .update(alteracoes)
    .eq('id', item.id)
    .select()
    .single();

  if (error) {
    if (typeof novoCaminho === 'string') await removerArquivos([novoCaminho]).catch(() => undefined);
    throw new Error(traduzirErroBanco(error));
  }

  // Item salvo: agora é seguro apagar a foto antiga.
  if (novoCaminho !== undefined && item.foto_path) {
    await removerArquivos([item.foto_path]).catch((e) =>
      console.warn('Foto antiga não foi apagada:', e)
    );
  }
  return data as Item;
}

// Apaga primeiro os arquivos do item (foto e documentos) e depois o registro.
// O banco apaga sozinho os registros dos documentos.
export async function excluirItem(item: Item): Promise<void> {
  const documentos = await caminhosDosDocumentos(item.id);
  await removerArquivos([item.foto_path, ...documentos]);
  const { error } = await supabase.from('items').delete().eq('id', item.id);
  if (error) throw new Error(traduzirErroBanco(error));
}

// ---------- Garantias ----------

export interface ItemComLocal {
  item: Item;
  casaNome: string;
  comodoNome: string;
}

// Todos os itens com data de garantia, do vencimento mais próximo ao mais distante.
export async function listarItensComGarantia(): Promise<ItemComLocal[]> {
  const [itens, casas, comodos] = await Promise.all([
    supabase
      .from('items')
      .select('*')
      .not('garantia_ate', 'is', null)
      .order('garantia_ate', { ascending: true }),
    supabase.from('homes').select('id, nome'),
    supabase.from('rooms').select('id, nome'),
  ]);

  const falha = itens.error ?? casas.error ?? comodos.error;
  if (falha) throw new Error(traduzirErroBanco(falha));

  const nomesCasas = new Map((casas.data ?? []).map((c) => [c.id as string, c.nome as string]));
  const nomesComodos = new Map((comodos.data ?? []).map((c) => [c.id as string, c.nome as string]));

  return ((itens.data ?? []) as Item[]).map((item) => ({
    item,
    casaNome: nomesCasas.get(item.home_id) ?? 'Casa',
    comodoNome: nomesComodos.get(item.room_id) ?? 'Cômodo',
  }));
}

// Quantos itens têm garantia vencendo de hoje até 30 dias.
export async function contarGarantiasProximas(): Promise<number> {
  const limite = new Date();
  limite.setDate(limite.getDate() + DIAS_ALERTA_GARANTIA);

  const { count, error } = await supabase
    .from('items')
    .select('id', { count: 'exact', head: true })
    .gte('garantia_ate', hojeIso())
    .lte('garantia_ate', dataParaIso(limite));
  if (error) throw new Error(traduzirErroBanco(error));
  return count ?? 0;
}
