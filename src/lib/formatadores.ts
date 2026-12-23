// Caminho: src/lib/formatadores.ts | Ação: CRIAR
// Moeda, datas, garantias e busca em português do Brasil (sem bibliotecas).
import type { Item } from '../types/banco';

// ---------- Moeda ----------

function comPontos(inteiro: string): string {
  return inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// 1299.9 -> "R$ 1.299,90"
export function formatarMoeda(valor: number): string {
  const negativo = valor < 0;
  const [inteiro, centavos] = Math.abs(valor).toFixed(2).split('.');
  return `${negativo ? '-' : ''}R$ ${comPontos(inteiro)},${centavos}`;
}

// Máscara do campo de valor: a pessoa digita só números e o campo formata
// em reais ("129990" vira "1.299,90").
export function mascararMoeda(texto: string): string {
  const digitos = texto.replace(/\D/g, '').replace(/^0+/, '').slice(0, 11);
  if (!digitos) return '';
  const centavos = digitos.padStart(3, '0');
  return `${comPontos(centavos.slice(0, -2))},${centavos.slice(-2)}`;
}

// "1.299,90" -> 1299.9 (campo vazio vale 0)
export function moedaParaNumero(texto: string): number {
  if (!texto) return 0;
  const numero = Number(texto.replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(numero) ? numero : 0;
}

// 1299.9 -> "1.299,90" (0 vira campo vazio)
export function numeroParaCampoMoeda(valor: number): string {
  if (!valor) return '';
  return mascararMoeda(String(Math.round(valor * 100)));
}

// ---------- Datas (dd/mm/aaaa no app, aaaa-mm-dd no banco) ----------

// Máscara do campo de data: "25122026" vira "25/12/2026"
export function mascararData(texto: string): string {
  const d = texto.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

export type ResultadoData = { ok: true; iso: string | null } | { ok: false };

// Campo vazio é válido (data opcional). Datas que não existem, como 31/02, são recusadas.
export function validarData(texto: string): ResultadoData {
  if (!texto.trim()) return { ok: true, iso: null };
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto.trim());
  if (!partes) return { ok: false };
  const dia = Number(partes[1]);
  const mes = Number(partes[2]);
  const ano = Number(partes[3]);
  if (ano < 1900 || ano > 2100) return { ok: false };
  const data = new Date(ano, mes - 1, dia);
  if (data.getFullYear() !== ano || data.getMonth() !== mes - 1 || data.getDate() !== dia) {
    return { ok: false };
  }
  return { ok: true, iso: `${partes[3]}-${partes[2]}-${partes[1]}` };
}

// "2026-12-25" -> "25/12/2026"
export function isoParaData(iso: string | null): string {
  if (!iso) return '';
  const [ano, mes, dia] = iso.slice(0, 10).split('-');
  return `${dia}/${mes}/${ano}`;
}

function dataLocal(iso: string): Date {
  const [ano, mes, dia] = iso.slice(0, 10).split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

export function dataParaIso(data: Date): string {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

export function hojeIso(): string {
  return dataParaIso(new Date());
}

// Quantos dias faltam até a data (negativo = já passou)
export function diasAteData(iso: string, hoje: Date = new Date()): number {
  const inicioHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  return Math.round((dataLocal(iso).getTime() - inicioHoje.getTime()) / 86400000);
}

// ---------- Garantia ----------

export const DIAS_ALERTA_GARANTIA = 30;

export type SituacaoGarantia = 'sem' | 'vigente' | 'vencendo' | 'vencida';

export function situacaoGarantia(iso: string | null): SituacaoGarantia {
  if (!iso) return 'sem';
  const dias = diasAteData(iso);
  if (dias < 0) return 'vencida';
  if (dias <= DIAS_ALERTA_GARANTIA) return 'vencendo';
  return 'vigente';
}

export function descricaoGarantia(iso: string | null): string {
  if (!iso) return 'Sem garantia informada';
  const dias = diasAteData(iso);
  if (dias === 0) return 'Vence hoje';
  if (dias === 1) return 'Vence amanhã';
  if (dias > 1) return `Vence em ${dias} dias`;
  if (dias === -1) return 'Venceu ontem';
  return `Venceu há ${Math.abs(dias)} dias`;
}

// ---------- Itens ----------

export function valorTotalItem(item: Pick<Item, 'quantidade' | 'valor_estimado'>): number {
  return item.quantidade * item.valor_estimado;
}

export function somarValores(itens: Pick<Item, 'quantidade' | 'valor_estimado'>[]): number {
  return itens.reduce((soma, item) => soma + valorTotalItem(item), 0);
}

// "2 × R$ 400,00 = R$ 800,00"
export function textoQuantidadeValor(item: Pick<Item, 'quantidade' | 'valor_estimado'>): string {
  if (!item.valor_estimado) return `${item.quantidade} un. · sem valor informado`;
  return `${item.quantidade} × ${formatarMoeda(item.valor_estimado)} = ${formatarMoeda(valorTotalItem(item))}`;
}

export function textoItens(quantidade: number): string {
  return `${quantidade} ${quantidade === 1 ? 'item' : 'itens'}`;
}

// ---------- Busca ----------

// Ignora maiúsculas e acentos: "Cafeteira" encontra "cafeteira" e "Café".
export function normalizarBusca(texto: string): string {
  try {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  } catch {
    return texto.toLowerCase();
  }
}
