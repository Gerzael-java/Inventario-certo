// Caminho: src/components/ConfirmacaoProvider.tsx | Ação: CRIAR
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { cores, espaco, raio } from '../theme';
import { Botao } from './Botao';

interface Pedido {
  titulo: string;
  mensagem: string;
  textoConfirmar: string;
  destrutivo?: boolean;
}

type Confirmar = (pedido: Pedido) => Promise<boolean>;

const ConfirmacaoContext = createContext<Confirmar | null>(null);

// Mostra uma caixa de confirmação dentro do próprio app.
// Funciona igual no celular e no navegador (as caixas do navegador podem ser
// bloqueadas por ele e, nesse caso, o botão parece "não fazer nada").
export function ConfirmacaoProvider({ children }: { children: ReactNode }) {
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const resolverRef = useRef<((resposta: boolean) => void) | null>(null);

  const confirmar = useCallback<Confirmar>((novoPedido) => {
    return new Promise<boolean>((resolve) => {
      // Se já havia uma pergunta aberta, ela é considerada cancelada.
      resolverRef.current?.(false);
      resolverRef.current = resolve;
      setPedido(novoPedido);
    });
  }, []);

  function responder(resposta: boolean) {
    resolverRef.current?.(resposta);
    resolverRef.current = null;
    setPedido(null);
  }

  return (
    <ConfirmacaoContext.Provider value={confirmar}>
      {children}
      <Modal
        visible={pedido !== null}
        transparent
        animationType="fade"
        onRequestClose={() => responder(false)}
      >
        <View style={estilos.fundo}>
          <View style={estilos.cartao} accessibilityViewIsModal>
            <Text style={estilos.titulo}>{pedido?.titulo}</Text>
            <Text style={estilos.mensagem}>{pedido?.mensagem}</Text>
            <View style={estilos.botoes}>
              <Botao
                titulo={pedido?.textoConfirmar ?? 'OK'}
                variante={pedido?.destrutivo ? 'perigo' : 'primario'}
                onPress={() => responder(true)}
              />
              <Botao titulo="Cancelar" variante="secundario" onPress={() => responder(false)} />
            </View>
          </View>
        </View>
      </Modal>
    </ConfirmacaoContext.Provider>
  );
}

export function useConfirmar(): Confirmar {
  const confirmar = useContext(ConfirmacaoContext);
  if (!confirmar) {
    throw new Error('useConfirmar precisa estar dentro de <ConfirmacaoProvider>.');
  }
  return confirmar;
}

const estilos = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: espaco.lg,
  },
  cartao: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: cores.fundo,
    borderRadius: raio.lg,
    padding: espaco.lg,
  },
  titulo: { fontSize: 20, fontWeight: '700', color: cores.texto, marginBottom: espaco.sm },
  mensagem: { fontSize: 16, lineHeight: 23, color: cores.textoSuave, marginBottom: espaco.lg },
  botoes: { gap: 12 },
});
