export const TAMANHO_MIN_SENHA = 8;

export function emailValido(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function senhaValida(senha: string): boolean {
  return senha.length >= TAMANHO_MIN_SENHA;
}