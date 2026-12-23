// Caminho: app/(app)/casas/nova.tsx | Ação: CRIAR
import { Stack, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';
import { StyleSheet, Text } from 'react-native';
import { Botao } from '../../../src/components/Botao';
import { CampoTexto } from '../../../src/components/CampoTexto';
import { Mensagem } from '../../../src/components/Mensagem';
import { TelaFormulario } from '../../../src/components/TelaFormulario';
import { criarCasa } from '../../../src/services/casas';
import { cores } from '../../../src/theme';

export default function NovaCasa() {
  const router = useRouter();
  const enderecoRef = useRef<TextInputInstance>(null);

  const [nome, setNome] = useState('');
  const [endereco, setEndereco] = useState('');
  const [erroNome, setErroNome] = useState<string | null>(null);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    setErroGeral(null);
    if (nome.trim().length < 2) {
      setErroNome('Digite o nome da casa.');
      return;
    }
    setErroNome(null);

    setSalvando(true);
    try {
      const casa = await criarCasa({ nome, endereco });
      // Vai direto para a casa, onde você já pode cadastrar os cômodos.
      router.replace(`/casas/${casa.id}`);
    } catch (e) {
      setErroGeral(e instanceof Error ? e.message : 'Algo deu errado. Tente novamente.');
      setSalvando(false);
    }
  }

  return (
    <TelaFormulario>
      <Stack.Screen options={{ title: 'Nova casa' }} />

      {erroGeral ? <Mensagem tipo="erro" texto={erroGeral} /> : null}

      <CampoTexto
        rotulo="Nome da casa"
        value={nome}
        onChangeText={setNome}
        erro={erroNome}
        autoCapitalize="words"
        maxLength={120}
        returnKeyType="next"
        onSubmitEditing={() => enderecoRef.current?.focus()}
      />
      <Text style={estilos.dica}>Exemplos: Casa da Praia, Apartamento 302.</Text>

      <CampoTexto
        ref={enderecoRef}
        rotulo="Endereço (opcional)"
        value={endereco}
        onChangeText={setEndereco}
        autoCapitalize="words"
        maxLength={300}
        returnKeyType="done"
        onSubmitEditing={salvar}
      />

      <Botao titulo="Salvar casa" onPress={salvar} carregando={salvando} />
    </TelaFormulario>
  );
}

const estilos = StyleSheet.create({
  dica: { fontSize: 13, color: cores.textoSuave, marginTop: -8, marginBottom: 16 },
});
