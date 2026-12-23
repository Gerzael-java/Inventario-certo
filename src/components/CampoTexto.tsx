// Caminho: src/components/CampoTexto.tsx | Ação: SUBSTITUIR
import { forwardRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { cores, raio, tamanhos } from '../theme';

interface Props extends TextInputProps {
  rotulo: string;
  erro?: string | null;
  senha?: boolean; // mostra o botão "Mostrar/Ocultar"
}

export const CampoTexto = forwardRef<TextInputInstance, Props>(function CampoTexto(
  { rotulo, erro, senha = false, style, ...resto },
  ref
) {
  const [oculta, setOculta] = useState(true);

  return (
    <View style={estilos.grupo}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <View style={[estilos.caixa, erro ? estilos.caixaErro : null]}>
        <TextInput
          ref={ref}
          style={[estilos.input, style]}
          placeholderTextColor={cores.textoSuave}
          secureTextEntry={senha && oculta}
          accessibilityLabel={rotulo}
          {...resto}
        />
        {senha && (
          <Pressable
            onPress={() => setOculta((o) => !o)}
            accessibilityRole="button"
            accessibilityLabel={oculta ? 'Mostrar senha' : 'Ocultar senha'}
            hitSlop={8}
          >
            <Text style={estilos.mostrar}>{oculta ? 'Mostrar' : 'Ocultar'}</Text>
          </Pressable>
        )}
      </View>
      {erro ? (
        <Text style={estilos.erro} accessibilityRole="alert">
          {erro}
        </Text>
      ) : null}
    </View>
  );
});

const estilos = StyleSheet.create({
  grupo: { marginBottom: 16 },
  rotulo: { fontSize: 15, fontWeight: '600', color: cores.texto, marginBottom: 6 },
  caixa: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: tamanhos.alturaCampo,
    borderWidth: 1.5,
    borderColor: cores.borda,
    borderRadius: raio.md,
    paddingHorizontal: 14,
    backgroundColor: cores.fundo,
  },
  caixaErro: { borderColor: cores.erro },
  input: { flex: 1, fontSize: tamanhos.fonteCorpo, color: cores.texto, paddingVertical: 12 },
  mostrar: { fontSize: 15, fontWeight: '600', color: cores.destaque, marginLeft: 8 },
  erro: { marginTop: 6, fontSize: 14, color: cores.erro },
});
