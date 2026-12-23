// Caminho: app/(app)/casas/[casaId]/novo-comodo.tsx | Ação: CRIAR
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Botao } from '../../../../src/components/Botao';
import { CampoTexto } from '../../../../src/components/CampoTexto';
import { Mensagem } from '../../../../src/components/Mensagem';
import { TelaFormulario } from '../../../../src/components/TelaFormulario';
import { criarComodo } from '../../../../src/services/comodos';
import { cores, raio } from '../../../../src/theme';

const SUGESTOES = [
  'Sala',
  'Cozinha',
  'Quarto',
  'Banheiro',
  'Área de serviço',
  'Garagem',
  'Escritório',
  'Varanda',
];

export default function NovoComodo() {
  const router = useRouter();
  const { casaId } = useLocalSearchParams<{ casaId: string }>();

  const [nome, setNome] = useState('');
  const [erroNome, setErroNome] = useState<string | null>(null);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    setErroGeral(null);
    if (nome.trim().length < 2) {
      setErroNome('Digite o nome do cômodo.');
      return;
    }
    setErroNome(null);

    setSalvando(true);
    try {
      await criarComodo(casaId, nome);
      if (router.canGoBack()) router.back();
      else router.replace(`/casas/${casaId}`);
    } catch (e) {
      setErroGeral(e instanceof Error ? e.message : 'Algo deu errado. Tente novamente.');
      setSalvando(false);
    }
  }

  return (
    <TelaFormulario>
      <Stack.Screen options={{ title: 'Novo cômodo' }} />

      {erroGeral ? <Mensagem tipo="erro" texto={erroGeral} /> : null}

      <Text style={estilos.rotuloSugestoes}>Toque para escolher:</Text>
      <View style={estilos.sugestoes}>
        {SUGESTOES.map((sugestao) => {
          const ativa = nome.trim() === sugestao;
          return (
            <Pressable
              key={sugestao}
              accessibilityRole="button"
              onPress={() => setNome(sugestao)}
              style={[estilos.chip, ativa && estilos.chipAtivo]}
            >
              <Text style={[estilos.chipTexto, ativa && estilos.chipTextoAtivo]}>{sugestao}</Text>
            </Pressable>
          );
        })}
      </View>

      <CampoTexto
        rotulo="Nome do cômodo"
        value={nome}
        onChangeText={setNome}
        erro={erroNome}
        autoCapitalize="words"
        maxLength={120}
        returnKeyType="done"
        onSubmitEditing={salvar}
      />

      <Botao titulo="Salvar cômodo" onPress={salvar} carregando={salvando} />
    </TelaFormulario>
  );
}

const estilos = StyleSheet.create({
  rotuloSugestoes: { fontSize: 15, fontWeight: '600', color: cores.texto, marginBottom: 8 },
  sugestoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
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
  chipTexto: { fontSize: 15, color: cores.texto },
  chipTextoAtivo: { color: cores.destaqueEscuro, fontWeight: '600' },
});
