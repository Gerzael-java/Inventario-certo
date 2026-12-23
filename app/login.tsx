// Caminho: app/login.tsx | Ação: SUBSTITUIR
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';
import { StyleSheet, Text } from 'react-native';
import { Botao } from '../src/components/Botao';
import { CampoTexto } from '../src/components/CampoTexto';
import { Mensagem } from '../src/components/Mensagem';
import { TelaFormulario } from '../src/components/TelaFormulario';
import { useSessao } from '../src/contexts/SessaoContext';
import { emailValido } from '../src/lib/validacao';
import { cores } from '../src/theme';

export default function Login() {
  const router = useRouter();
  const { entrar } = useSessao();
  const senhaRef = useRef<TextInputInstance>(null);

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erroEmail, setErroEmail] = useState<string | null>(null);
  const [erroSenha, setErroSenha] = useState<string | null>(null);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function aoEntrar() {
    setErroGeral(null);
    const eEmail = emailValido(email) ? null : 'Digite um e-mail válido.';
    const eSenha = senha.length > 0 ? null : 'Digite sua senha.';
    setErroEmail(eEmail);
    setErroSenha(eSenha);
    if (eEmail || eSenha) return;

    setEnviando(true);
    const resultado = await entrar(email, senha);
    setEnviando(false);
    if (!resultado.ok) setErroGeral(resultado.erro);
    // Se deu certo, a proteção de rotas leva para a área interna sozinha.
  }

  return (
    <TelaFormulario>
      {erroGeral ? <Mensagem tipo="erro" texto={erroGeral} /> : null}

      <CampoTexto
        rotulo="E-mail"
        value={email}
        onChangeText={setEmail}
        erro={erroEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => senhaRef.current?.focus()}
      />

      <CampoTexto
        ref={senhaRef}
        rotulo="Senha"
        value={senha}
        onChangeText={setSenha}
        erro={erroSenha}
        senha
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="password"
        textContentType="password"
        returnKeyType="done"
        onSubmitEditing={aoEntrar}
      />

      <Botao titulo="Entrar" onPress={aoEntrar} carregando={enviando} />

      <Text style={estilos.rodape}>Ainda não tem conta?</Text>
      <Botao titulo="Criar conta" variante="secundario" onPress={() => router.replace('/cadastro')} />
    </TelaFormulario>
  );
}

const estilos = StyleSheet.create({
  rodape: { marginTop: 24, marginBottom: 12, fontSize: 15, color: cores.textoSuave, textAlign: 'center' },
});
