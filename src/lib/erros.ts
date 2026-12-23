// Traduz erros de login/cadastro do Supabase para português.
interface ErroAuth {
  message: string;
  code?: string;
}

export function traduzirErroAuth(erro: ErroAuth): string {
  switch (erro.code) {
    case 'invalid_credentials':
      return 'E-mail ou senha incorretos.';
    case 'email_not_confirmed':
      return 'Confirme seu e-mail antes de entrar. Procure a mensagem na sua caixa de entrada.';
    case 'user_already_exists':
    case 'email_exists':
      return 'Este e-mail já está cadastrado. Volte e toque em "Entrar".';
    case 'weak_password':
      return 'Senha fraca. Use pelo menos 8 caracteres, misturando letras e números.';
    case 'signup_disabled':
      return 'Novos cadastros estão desativados no momento.';
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'Muitas tentativas. Aguarde alguns minutos e tente de novo.';
    case 'email_address_invalid':
    case 'validation_failed':
      return 'Confira o e-mail digitado.';
  }

  const texto = erro.message.toLowerCase();
  if (texto.includes('network') || texto.includes('fetch')) {
    return 'Sem conexão com a internet. Verifique e tente de novo.';
  }
  if (texto.includes('invalid login credentials')) {
    return 'E-mail ou senha incorretos.';
  }
  if (texto.includes('already registered')) {
    return 'Este e-mail já está cadastrado. Volte e toque em "Entrar".';
  }

  console.warn('Erro de autenticação não traduzido:', erro.code, erro.message);
  return 'Algo deu errado. Tente novamente.';
}