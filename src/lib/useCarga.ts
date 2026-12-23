// Caminho: src/lib/useCarga.ts | Ação: CRIAR
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

// Carrega dados quando a tela abre e de novo sempre que ela volta ao foco
// (por exemplo, depois de cadastrar algo numa tela filha).
export function useCarga<T>(buscar: () => Promise<T>) {
  const buscarRef = useRef(buscar);
  buscarRef.current = buscar;

  const [dados, setDados] = useState<T | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const temDados = useRef(false);

  const carregar = useCallback(async (puxando = false) => {
    if (puxando) {
      setAtualizando(true);
    } else if (!temDados.current) {
      setCarregando(true);
      setErro(null);
    }

    try {
      const resultado = await buscarRef.current();
      setDados(resultado);
      temDados.current = true;
      setErro(null);
    } catch (e) {
      const mensagem = e instanceof Error ? e.message : 'Algo deu errado. Tente novamente.';
      if (temDados.current) {
        // Já temos dados na tela: mantém e só registra o aviso.
        console.warn('Falha ao atualizar:', mensagem);
      } else {
        setErro(mensagem);
      }
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  return {
    dados,
    erro,
    carregando,
    atualizando,
    recarregar: () => carregar(),
    puxarParaAtualizar: () => carregar(true),
  };
}
