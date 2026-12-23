// Caminho: src/components/Chips.tsx | Ação: CRIAR
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { cores, raio } from '../theme';

export interface OpcaoChip {
  id: string;
  rotulo: string;
}

interface Props {
  opcoes: OpcaoChip[];
  valor: string | null;
  onChange: (id: string) => void;
}

// Botões de escolha (uma opção por vez).
export function Chips({ opcoes, valor, onChange }: Props) {
  return (
    <View style={estilos.grupo}>
      {opcoes.map((opcao) => {
        const ativo = opcao.id === valor;
        return (
          <Pressable
            key={opcao.id}
            accessibilityRole="button"
            accessibilityState={{ selected: ativo }}
            onPress={() => onChange(opcao.id)}
            style={[estilos.chip, ativo && estilos.chipAtivo]}
          >
            <Text style={[estilos.texto, ativo && estilos.textoAtivo]}>{opcao.rotulo}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  grupo: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: raio.lg,
    borderWidth: 1.5,
    borderColor: cores.borda,
    backgroundColor: cores.fundo,
  },
  chipAtivo: { borderColor: cores.destaque, backgroundColor: cores.destaqueClaro },
  texto: { fontSize: 15, color: cores.texto },
  textoAtivo: { color: cores.destaqueEscuro, fontWeight: '600' },
});
