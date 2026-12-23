// Caminho: src/services/comodos.ts | Ação: CRIAR
import { traduzirErroBanco } from '../lib/errosBanco';
import { supabase } from '../lib/supabase';
import type { Comodo } from '../types/banco';

export async function listarComodos(casaId: string): Promise<Comodo[]> {
  const { data, error } = await supabase
    .from('rooms')
    .select('*')
    .eq('home_id', casaId)
    .order('created_at', { ascending: true });
  if (error) {
    if (error.code === '22P02') return [];
    throw new Error(traduzirErroBanco(error));
  }
  return (data ?? []) as Comodo[];
}

export async function criarComodo(casaId: string, nome: string): Promise<Comodo> {
  const { data, error } = await supabase
    .from('rooms')
    .insert({ home_id: casaId, nome: nome.trim() })
    .select()
    .single();
  if (error) throw new Error(traduzirErroBanco(error));
  return data as Comodo;
}
