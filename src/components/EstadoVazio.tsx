// Caminho: src/components/EstadoVazio.tsx | Ação: CRIAR
import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { cores, espaco, raio } from '../theme';

type NomeIcone = ComponentProps<typeof Ionicons>['name'];

interface Props {
  icone: NomeIcone;
  titulo: string;
  texto?: string;
}

export function EstadoVazio({ icone, titulo, texto }: Props) {
  return (
    <View style={estilos.caixa}>
      <Ionicons name={icone} size={44} color={cores.destaque} />
      <Text style={estilos.titulo}>{titulo}</Text>
      {texto ? <Text style={estilos.texto}>{texto}</Text> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  caixa: {
    alignItems: 'center',
    backgroundColor: cores.superficie,
    borderRadius: raio.lg,
    padding: espaco.lg,
  },
  titulo: { fontSize: 18, fontWeight: '600', color: cores.texto, marginTop: espaco.md, textAlign: 'center' },
  texto: { fontSize: 15, lineHeight: 22, color: cores.textoSuave, textAlign: 'center', marginTop: espaco.sm },
});
