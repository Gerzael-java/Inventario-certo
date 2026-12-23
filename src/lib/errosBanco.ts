// Caminho: src/lib/errosBanco.ts | Ação: CRIAR
// Traduz erros do banco (Supabase) para português simples.
interface ErroBanco {
  message?: string;
  code?: string;
}

export function traduzirErroBanco(erro: unknown): string {
  const e = (erro ?? {}) as ErroBanco;
  const mensagem = e.message ?? String(erro);
  const texto = mensagem.toLowerCase();

  // Os limites por conta são criados por nós no banco e já vêm em português.
  if (e.code === '23514' && mensagem.startsWith('Limite')) return mensagem;

  switch (e.code) {
    case '23514':
      return 'Algum dado está fora do permitido. Confira os campos e tente de novo.';
    case '23503':
      return 'Não foi possível concluir: este registro está ligado a outros dados.';
    case '42501':
      return 'Sem permissão para esta ação. Saia e entre de novo na conta.';
    case 'PGRST106':
      return 'O schema "inventario" não está exposto na API. Veja Project Settings → Data API no Supabase.';
    case 'PGRST205':
      return 'As tabelas do app não foram encontradas. Confira se o SQL da Etapa 1 foi executado.';
    case 'PGRST301':
      return 'Sua sessão expirou. Saia e entre de novo.';
  }

  if (texto.includes('jwt')) return 'Sua sessão expirou. Saia e entre de novo.';
  if (texto.includes('network') || texto.includes('fetch')) {
    return 'Sem conexão com a internet. Verifique e tente de novo.';
  }

  console.warn('Erro do banco não traduzido:', e.code, mensagem);
  return 'Algo deu errado. Tente novamente.';
}
