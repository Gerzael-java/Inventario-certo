// Caminho: src/services/casas.ts | Ação: CRIAR
import { traduzirErroBanco } from '../lib/errosBanco';
import { supabase } from '../lib/supabase';
import type { Casa } from '../types/banco';
import { removerPastaDaCasa } from './armazenamento';

export async function listarCasas(): Promise<Casa[]> {
  const { data, error } = await supabase
    .from('homes')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw new Error(traduzirErroBanco(error));
  return (data ?? []) as Casa[];
}

// Devolve null quando a casa não existe (ou não é do usuário).
export async function buscarCasa(casaId: string): Promise<Casa | null> {
  const { data, error } = await supabase.from('homes').select('*').eq('id', casaId).maybeSingle();
  if (error) {
    // 22P02 = o código na URL não tem formato de ID válido
    if (error.code === '22P02') return null;
    throw new Error(traduzirErroBanco(error));
  }
  return (data as Casa | null) ?? null;
}

export async function criarCasa(entrada: { nome: string; endereco: string }): Promise<Casa> {
  const { data, error } = await supabase
    .from('homes')
    .insert({
      nome: entrada.nome.trim(),
      endereco: entrada.endereco.trim() || null,
    })
    .select()
    .single();
  if (error) throw new Error(traduzirErroBanco(error));
  return data as Casa;
}

// Apaga primeiro os arquivos no Storage e depois a casa.
// O banco apaga sozinho os cômodos, itens e documentos ligados a ela.
export async function excluirCasa(usuarioId: string, casaId: string): Promise<void> {
  await removerPastaDaCasa(usuarioId, casaId);
  const { error } = await supabase.from('homes').delete().eq('id', casaId);
  if (error) throw new Error(traduzirErroBanco(error));
}
