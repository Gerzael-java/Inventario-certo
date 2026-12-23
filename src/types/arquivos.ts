// Caminho: src/types/arquivos.ts | Ação: CRIAR

// Arquivo escolhido no aparelho (foto ou documento), ainda não enviado.
export interface ArquivoLocal {
  uri: string;
  nome?: string | null;
  mimeType?: string | null;
  largura?: number | null;
  altura?: number | null;
  tamanho?: number | null;
}

// O que fazer com a foto ao salvar um item que já existe.
export type AlteracaoFoto =
  | { tipo: 'manter' }
  | { tipo: 'remover' }
  | { tipo: 'trocar'; arquivo: ArquivoLocal };
