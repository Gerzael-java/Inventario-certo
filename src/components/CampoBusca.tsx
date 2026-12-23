// Caminho: src/components/CampoBusca.tsx | Ação: CRIAR
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { cores, raio } from '../theme';

interface Props {
  valor: string;
  onChangeText: (texto: string) => void;
  placeholder: string;
}

export function CampoBusca({ valor, onChangeText, placeholder }: Props) {
  return (
    <View style={estilos.caixa}>
      <Ionicons name="search-outline" size={20} color={cores.textoSuave} />
      <TextInput
        style={estilos.input}
        value={valor}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={cores.textoSuave}
        accessibilityLabel={placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />
      {valor ? (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="Limpar busca"
          hitSlop={10}
        >
          <Ionicons name="close-circle" size={20} color={cores.textoSuave} />
        </Pressable>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  caixa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 48,
    borderWidth: 1.5,
    borderColor: cores.borda,
    borderRadius: raio.md,
    paddingHorizontal: 12,
    backgroundColor: cores.fundo,
  },
  input: { flex: 1, fontSize: 16, color: cores.texto, paddingVertical: 10 },
});
