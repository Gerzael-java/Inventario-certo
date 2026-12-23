// Caminho: src/components/ErroTela.tsx | Ação: CRIAR
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { cores, espaco } from '../theme';
import { Botao } from './Botao';

interface Props {
  mensagem: string;
  onTentarDeNovo: () => void;
}

export function ErroTela({ mensagem, onTentarDeNovo }: Props) {
  return (
    <View style={estilos.tela}>
      <Ionicons name="alert-circle-outline" size={48} color={cores.erro} />
      <Text style={estilos.titulo}>Não foi possível carregar</Text>
      <Text style={estilos.texto}>{mensagem}</Text>
      <View style={estilos.botao}>
        <Botao titulo="Tentar de novo" onPress={onTentarDeNovo} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.fundo,
    padding: espaco.lg,
  },
  titulo: { fontSize: 18, fontWeight: '600', color: cores.texto, marginTop: espaco.md },
  texto: { fontSize: 15, lineHeight: 22, color: cores.textoSuave, textAlign: 'center', marginTop: espaco.sm },
  botao: { alignSelf: 'stretch', marginTop: espaco.lg },
});
