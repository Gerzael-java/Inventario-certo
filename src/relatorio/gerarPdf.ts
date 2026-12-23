// Caminho: src/relatorio/gerarPdf.ts | Ação: CRIAR
import * as Print from 'expo-print';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { dataParaIso, normalizarBusca } from '../lib/formatadores';
import { montarHtmlRelatorio, type DadosRelatorio } from './gerarHtml';

export type ResultadoCompartilhar = 'compartilhado' | 'indisponivel' | 'impressao-aberta';

// Página A4 (em pontos). As margens só valem no iPhone; no Android quem cuida delas é o HTML.
const PAGINA = {
  width: 595,
  height: 842,
  margins: { top: 28, right: 28, bottom: 28, left: 28 },
};

// "Casa da Praia" -> "Inventario-casa-da-praia-2026-12-23.pdf"
function nomeDoArquivo(dados: DadosRelatorio): string {
  const base =
    normalizarBusca(dados.casa.nome)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'casa';
  return `Inventario-${base}-${dataParaIso(dados.geradoEm)}.pdf`;
}

// O arquivo gerado pelo celular tem nome aleatório. Copiamos para um nome legível,
// que é o que aparece no WhatsApp ou no e-mail. Se der errado, usa o original.
function darNomeLegivel(uri: string, nome: string): string {
  try {
    const origem = new File(uri);
    const destino = new File(Paths.cache, nome);
    if (destino.exists) destino.delete();
    origem.copy(destino);
    return destino.uri;
  } catch (e) {
    console.warn('Não foi possível renomear o PDF; será usado o nome original:', e);
    return uri;
  }
}

// No navegador, a biblioteca de impressão imprime a TELA do app, não o relatório.
// Por isso, aqui o relatório vai para um quadro invisível e é ele que é impresso.
// Na janela de impressão, escolha "Salvar como PDF".
function imprimirNoNavegador(html: string): void {
  const quadro = document.createElement('iframe');
  quadro.style.position = 'fixed';
  quadro.style.right = '0';
  quadro.style.bottom = '0';
  quadro.style.width = '0';
  quadro.style.height = '0';
  quadro.style.border = '0';
  quadro.onload = () => {
    quadro.contentWindow?.focus();
    quadro.contentWindow?.print();
    setTimeout(() => quadro.remove(), 60000);
  };
  quadro.srcdoc = html;
  document.body.appendChild(quadro);
}

// Abre a visualização/impressão do relatório (no celular, com pré-visualização).
export async function visualizarRelatorio(dados: DadosRelatorio): Promise<void> {
  const html = montarHtmlRelatorio(dados);
  if (Platform.OS === 'web') {
    imprimirNoNavegador(html);
    return;
  }
  await Print.printAsync({ html, ...PAGINA });
}

// Gera o PDF e abre o menu de compartilhar (WhatsApp, e-mail, Drive...).
export async function compartilharRelatorio(dados: DadosRelatorio): Promise<ResultadoCompartilhar> {
  const html = montarHtmlRelatorio(dados);

  if (Platform.OS === 'web') {
    imprimirNoNavegador(html);
    return 'impressao-aberta';
  }

  const { uri } = await Print.printToFileAsync({ html, ...PAGINA });
  const arquivo = darNomeLegivel(uri, nomeDoArquivo(dados));

  if (!(await Sharing.isAvailableAsync())) return 'indisponivel';
  await Sharing.shareAsync(arquivo, {
    mimeType: 'application/pdf',
    UTI: 'com.adobe.pdf',
    dialogTitle: 'Compartilhar relatório',
  });
  return 'compartilhado';
}
