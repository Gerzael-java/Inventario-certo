// Caminho: src/components/LinhaLista.tsx | Ação: CRIAR
import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { cores, raio } from '../theme';

type NomeIcone = ComponentProps<typeof Ionicons>['name'];

interface Props {
  icone: NomeIcone;
  titulo: string;
  subtitulo?: string | null;
  onPress?: () => void; // sem onPress, a linha não é tocável
}

export function LinhaLista({ icone, titulo, subtitulo, onPress }: Props) {
  const conteudo = (
    <>
      <View style={estilos.iconeCaixa}>
        <Ionicons name={icone} size={22} color={cores.destaque} />
      </View>
      <View style={estilos.textos}>
        <Text style={estilos.titulo} numberOfLines={1}>
          {titulo}
        </Text>
        {subtitulo ? (
          <Text style={estilos.subtitulo} numberOfLines={2}>
            {subtitulo}
          </Text>
        ) : null}
      </View>
      {onPress ? <Ionicons name="chevron-forward" size={20} color={cores.textoSuave} /> : null}
    </>
  );

  if (!onPress) {
    return <View style={estilos.linha}>{conteudo}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [estilos.linha, pressed && estilos.pressionada]}
    >
      {conteudo}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    backgroundColor: cores.superficie,
    borderRadius: raio.md,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 10,
  },
  pressionada: { opacity: 0.8 },
  iconeCaixa: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: cores.destaqueClaro,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textos: { flex: 1 },
  titulo: { fontSize: 17, fontWeight: '600', color: cores.texto },
  subtitulo: { fontSize: 14, color: cores.textoSuave, marginTop: 2 },
});
