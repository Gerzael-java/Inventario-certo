// Caminho: src/relatorio/gerarHtml.ts | Ação: CRIAR
// Monta o HTML do relatório. Nada aqui depende do celular: é só texto.
import { formatarMoeda, isoParaData, somarValores, valorTotalItem } from '../lib/formatadores';
import type { Casa, Comodo, Item } from '../types/banco';

export interface DadosRelatorio {
  casa: Casa;
  nomeUsuario: string;
  geradoEm: Date;
  comodos: Comodo[];
  itens: Item[];
  // FOTOS (ainda não usado): para incluir fotos no futuro, preencha este mapa com
  // "id do item" -> imagem em data URI (data:image/jpeg;base64,...). Quando houver
  // fotos, o relatório ganha sozinho uma coluna "Foto". Nada mais precisa mudar.
  fotos?: Map<string, string>;
}

export function escaparHtml(texto: string | null | undefined): string {
  return (texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function doisDigitos(n: number): string {
  return String(n).padStart(2, '0');
}

// 23/12/2026 às 14:30
export function formatarDataHora(data: Date): string {
  const dia = `${doisDigitos(data.getDate())}/${doisDigitos(data.getMonth() + 1)}/${data.getFullYear()}`;
  return `${dia} às ${doisDigitos(data.getHours())}:${doisDigitos(data.getMinutes())}`;
}

function textoOuTraco(texto: string | null | undefined): string {
  const limpo = (texto ?? '').trim();
  return limpo ? escaparHtml(limpo).replace(/\r?\n/g, '<br>') : '—';
}

function textoUnidades(total: number): string {
  return `${total} ${total === 1 ? 'unidade' : 'unidades'}`;
}

function textoRegistros(total: number): string {
  return `${total} ${total === 1 ? 'item' : 'itens'}`;
}

// Uma linha da tabela = um item. Para mudar o que aparece por item, é aqui.
function linhaItem(item: Item, fotos: Map<string, string> | undefined, comFotos: boolean): string {
  const foto = fotos?.get(item.id);
  const celulaFoto = comFotos
    ? `<td class="foto">${foto ? `<img src="${escaparHtml(foto)}" alt="">` : ''}</td>`
    : '';
  return `
      <tr>
        ${celulaFoto}
        <td><strong>${escaparHtml(item.nome)}</strong><br><span class="cat">${escaparHtml(item.categoria)}</span></td>
        <td class="num">${item.quantidade}</td>
        <td class="num">${item.valor_estimado ? formatarMoeda(item.valor_estimado) : '—'}</td>
        <td class="num">${item.valor_estimado ? formatarMoeda(valorTotalItem(item)) : '—'}</td>
        <td>${textoOuTraco(item.numero_serie)}</td>
        <td>${item.garantia_ate ? isoParaData(item.garantia_ate) : '—'}</td>
        <td>${textoOuTraco(item.observacoes)}</td>
      </tr>`;
}

function blocoComodo(
  nome: string,
  itens: Item[],
  fotos: Map<string, string> | undefined,
  comFotos: boolean
): string {
  const colunaFoto = comFotos ? '<col style="width:11%">' : '';
  const cabecalhoFoto = comFotos ? '<th>Foto</th>' : '';
  return `
    <h2>${escaparHtml(nome)}<span class="info">${textoRegistros(itens.length)} · ${formatarMoeda(somarValores(itens))}</span></h2>
    <table class="itens">
      <colgroup>
        ${colunaFoto}
        <col style="width:${comFotos ? 20 : 24}%">
        <col style="width:6%">
        <col style="width:12%">
        <col style="width:12%">
        <col style="width:${comFotos ? 11 : 14}%">
        <col style="width:10%">
        <col style="width:${comFotos ? 18 : 22}%">
      </colgroup>
      <thead>
        <tr>${cabecalhoFoto}<th>Item</th><th class="num">Qtd.</th><th class="num">Valor unit.</th><th class="num">Valor total</th><th>Nº de série</th><th>Garantia até</th><th>Observações</th></tr>
      </thead>
      <tbody>${itens.map((item) => linhaItem(item, fotos, comFotos)).join('')}
      </tbody>
    </table>`;
}

const ESTILO = `
  @page { size: A4; margin: 10mm; }
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 11px; color: #1A2B33; margin: 0; padding: 6mm; }
  h1 { font-size: 21px; margin: 0 0 2px; color: #0B525E; }
  .subtitulo { font-size: 14px; color: #5B6B73; margin-bottom: 12px; }
  table.resumo { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
  .resumo td { padding: 4px 6px; border-bottom: 1px solid #E3E8EA; font-size: 11px; }
  .resumo td.rotulo { color: #5B6B73; width: 34%; }
  .aviso { border: 1px solid #C9D5DA; background: #F3F6F7; padding: 8px 10px; font-size: 10px; line-height: 1.45; margin: 10px 0 14px; }
  h2 { font-size: 14px; margin: 16px 0 6px; padding-bottom: 3px; border-bottom: 2px solid #0F6B7A; page-break-after: avoid; }
  h2 .info { float: right; font-size: 11px; font-weight: normal; color: #5B6B73; }
  table.itens { width: 100%; border-collapse: collapse; table-layout: fixed; }
  .itens th { text-align: left; background: #E3F1F3; font-size: 9.5px; padding: 4px 5px; }
  .itens td { padding: 4px 5px; border-bottom: 1px solid #E3E8EA; vertical-align: top; font-size: 10px; overflow-wrap: anywhere; word-wrap: break-word; }
  .itens thead { display: table-header-group; }
  .itens tr { page-break-inside: avoid; }
  .num { text-align: right; }
  .cat { color: #5B6B73; font-size: 9px; }
  .foto img { width: 44px; height: 44px; object-fit: cover; }
  .vazio { color: #5B6B73; font-style: italic; margin: 12px 0; }
  .rodape { margin-top: 20px; padding-top: 8px; border-top: 1px solid #C9D5DA; font-size: 10px; color: #5B6B73; text-align: center; line-height: 1.6; }
`;

export function montarHtmlRelatorio(dados: DadosRelatorio): string {
  const { casa, nomeUsuario, geradoEm, comodos, itens, fotos } = dados;
  const comFotos = !!fotos && fotos.size > 0;

  const totalItens = itens.length;
  const totalUnidades = itens.reduce((soma, item) => soma + item.quantidade, 0);
  const valorTotal = formatarMoeda(somarValores(itens));
  const geradoTexto = formatarDataHora(geradoEm);

  // Agrupa por cômodo, na ordem de cadastro. Cômodos sem itens ficam de fora.
  const blocos: string[] = [];
  const idsConhecidos = new Set(comodos.map((c) => c.id));
  for (const comodo of comodos) {
    const itensDoComodo = itens.filter((item) => item.room_id === comodo.id);
    if (itensDoComodo.length > 0) {
      blocos.push(blocoComodo(comodo.nome, itensDoComodo, fotos, comFotos));
    }
  }
  const semComodo = itens.filter((item) => !idsConhecidos.has(item.room_id));
  if (semComodo.length > 0) {
    blocos.push(blocoComodo('Sem cômodo', semComodo, fotos, comFotos));
  }

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Inventário - ${escaparHtml(casa.nome)}</title>
  <style>${ESTILO}</style>
</head>
<body>
  <h1>Relatório de bens da casa</h1>
  <div class="subtitulo">${escaparHtml(casa.nome)}</div>

  <table class="resumo">
    <tr><td class="rotulo">Casa</td><td>${escaparHtml(casa.nome)}</td></tr>
    <tr><td class="rotulo">Endereço</td><td>${textoOuTraco(casa.endereco)}</td></tr>
    <tr><td class="rotulo">Responsável pelas informações</td><td>${escaparHtml(nomeUsuario)}</td></tr>
    <tr><td class="rotulo">Data de geração</td><td>${geradoTexto}</td></tr>
    <tr><td class="rotulo">Total de itens</td><td>${textoRegistros(totalItens)} (${textoUnidades(totalUnidades)})</td></tr>
    <tr><td class="rotulo">Valor total estimado</td><td><strong>${valorTotal}</strong></td></tr>
  </table>

  <div class="aviso">
    <strong>Aviso importante:</strong> este relatório é <strong>declaratório</strong>. As informações e os
    valores foram cadastrados pelo próprio usuário no aplicativo e <strong>devem ser conferidos por ele</strong>
    antes de qualquer uso. O Inventário Certo não verifica a veracidade das informações, e a aceitação deste
    documento depende da análise de cada seguradora ou instituição.
  </div>
  ${blocos.length > 0 ? blocos.join('') : '<p class="vazio">Nenhum item cadastrado nesta casa.</p>'}

  <div class="rodape">
    Relatório declaratório gerado em ${geradoTexto} · Total de itens: ${totalItens} · Valor total estimado: ${valorTotal}<br>
    <strong>Gerado pelo Inventário Certo</strong>
  </div>
</body>
</html>`;
}
