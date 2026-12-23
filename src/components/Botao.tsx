import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { cores, raio, tamanhos } from '../theme';

type Variante = 'primario' | 'secundario' | 'perigo';

interface Props {
  titulo: string;
  onPress: () => void;
  variante?: Variante;
  carregando?: boolean;
  desabilitado?: boolean;
}

export function Botao({
  titulo,
  onPress,
  variante = 'primario',
  carregando = false,
  desabilitado = false,
}: Props) {
  const inativo = desabilitado || carregando;
  const corTexto =
    variante === 'primario' ? '#FFFFFF' : variante === 'perigo' ? cores.erro : cores.destaque;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inativo, busy: carregando }}
      disabled={inativo}
      onPress={onPress}
      style={({ pressed }) => [
        estilos.base,
        estilosVariante[variante],
        pressed && estilos.pressionado,
        inativo && estilos.inativo,
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={corTexto} />
      ) : (
        <Text style={[estilos.texto, { color: corTexto }]}>{titulo}</Text>
      )}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: {
    minHeight: tamanhos.alturaBotao,
    borderRadius: raio.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  texto: { fontSize: 17, fontWeight: '600' },
  pressionado: { opacity: 0.85 },
  inativo: { opacity: 0.6 },
});

const estilosVariante = StyleSheet.create({
  primario: { backgroundColor: cores.destaque },
  secundario: {
    backgroundColor: cores.fundo,
    borderWidth: 1.5,
    borderColor: cores.destaque,
  },
  perigo: {
    backgroundColor: cores.fundo,
    borderWidth: 1.5,
    borderColor: cores.erro,
  },
});