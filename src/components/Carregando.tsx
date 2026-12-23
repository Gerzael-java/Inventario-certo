import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { cores } from '../theme';

export function Carregando({ mensagem }: { mensagem?: string }) {
  return (
    <View style={estilos.tela}>
      <ActivityIndicator size="large" color={cores.destaque} />
      {mensagem ? <Text style={estilos.texto}>{mensagem}</Text> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.fundo,
    padding: 24,
  },
  texto: { marginTop: 12, fontSize: 16, color: cores.textoSuave },
});