import { StyleSheet, Text, View } from 'react-native';
import { cores, raio } from '../theme';

interface Props {
  tipo: 'erro' | 'sucesso';
  texto: string;
}

export function Mensagem({ tipo, texto }: Props) {
  const ehErro = tipo === 'erro';
  return (
    <View
      accessibilityRole={ehErro ? 'alert' : undefined}
      style={[
        estilos.caixa,
        { backgroundColor: ehErro ? cores.erroClaro : cores.sucessoClaro },
      ]}
    >
      <Text style={[estilos.texto, { color: ehErro ? cores.erro : cores.sucesso }]}>
        {texto}
      </Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  caixa: { borderRadius: raio.md, padding: 14, marginBottom: 16 },
  texto: { fontSize: 15, lineHeight: 21 },
});