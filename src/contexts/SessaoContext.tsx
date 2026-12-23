import type { Session, User } from '@supabase/supabase-js';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { traduzirErroAuth } from '../lib/erros';
import { supabase } from '../lib/supabase';
import type { Perfil } from '../types/banco';

type Resultado = { ok: true } | { ok: false; erro: string };
type ResultadoCadastro =
  | { ok: true; precisaConfirmarEmail: boolean }
  | { ok: false; erro: string };

interface SessaoValor {
  sessao: Session | null;
  usuario: User | null;
  perfil: Perfil | null;
  carregando: boolean;
  entrar: (email: string, senha: string) => Promise<Resultado>;
  cadastrar: (nome: string, email: string, senha: string) => Promise<ResultadoCadastro>;
  sair: () => Promise<void>;
}

const SessaoContext = createContext<SessaoValor | null>(null);

export function SessaoProvider({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<Session | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [carregando, setCarregando] = useState(true);

  // Lê o login guardado no celular e acompanha mudanças (entrar/sair)
  useEffect(() => {
    let ativo = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (ativo) setSessao(data.session);
      })
      .catch((e) => console.warn('Erro ao ler a sessão:', e))
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    const { data: inscricao } = supabase.auth.onAuthStateChange((_evento, novaSessao) => {
      // Importante: aqui dentro só atualizamos o estado, sem chamar o Supabase.
      setSessao(novaSessao);
      setCarregando(false);
    });

    return () => {
      ativo = false;
      inscricao.subscription.unsubscribe();
    };
  }, []);

  // Garante que o perfil existe no banco sempre que alguém está logado
  const usuarioId = sessao?.user.id ?? null;
  useEffect(() => {
    if (!usuarioId) {
      setPerfil(null);
      return;
    }
    let ativo = true;
    (async () => {
      const { data, error } = await supabase.rpc('garantir_perfil');
      if (!ativo) return;
      if (error) {
        console.warn('Não foi possível carregar o perfil:', error.message);
        return;
      }
      setPerfil(data as Perfil);
    })();
    return () => {
      ativo = false;
    };
  }, [usuarioId]);

  const entrar = useCallback(async (email: string, senha: string): Promise<Resultado> => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: senha,
      });
      if (error) return { ok: false, erro: traduzirErroAuth(error) };
      return { ok: true };
    } catch (e) {
      return { ok: false, erro: traduzirErroAuth({ message: String(e) }) };
    }
  }, []);

  const cadastrar = useCallback(
    async (nome: string, email: string, senha: string): Promise<ResultadoCadastro> => {
      try {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password: senha,
          options: { data: { nome: nome.trim() } },
        });
        if (error) return { ok: false, erro: traduzirErroAuth(error) };

        // Com confirmação de e-mail ligada, um e-mail já existente não gera erro:
        // o Supabase devolve um usuário sem identidades.
        if (data.user && data.user.identities && data.user.identities.length === 0) {
          return {
            ok: false,
            erro: 'Este e-mail já está cadastrado. Volte e toque em "Entrar".',
          };
        }

        // Sem sessão = o projeto exige confirmar o e-mail antes do primeiro login.
        return { ok: true, precisaConfirmarEmail: !data.session };
      } catch (e) {
        return { ok: false, erro: traduzirErroAuth({ message: String(e) }) };
      }
    },
    []
  );

  const sair = useCallback(async () => {
    // scope "local" encerra só este aparelho. O padrão encerraria o login do
    // usuário em todos os aparelhos e em outros apps que usam o mesmo projeto.
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) console.warn('Erro ao sair:', error.message);
  }, []);

  const valor = useMemo<SessaoValor>(
    () => ({
      sessao,
      usuario: sessao?.user ?? null,
      perfil,
      carregando,
      entrar,
      cadastrar,
      sair,
    }),
    [sessao, perfil, carregando, entrar, cadastrar, sair]
  );

  return <SessaoContext.Provider value={valor}>{children}</SessaoContext.Provider>;
}

export function useSessao(): SessaoValor {
  const contexto = useContext(SessaoContext);
  if (!contexto) {
    throw new Error('useSessao precisa estar dentro de <SessaoProvider>.');
  }
  return contexto;
}