// Caminho: app/cadastro.tsx | Ação: SUBSTITUIR
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';
import { StyleSheet, Text } from 'react-native';
import { Botao } from '../src/components/Botao';
import { CampoTexto } from '../src/components/CampoTexto';
import { Mensagem } from '../src/components/Mensagem';
import { TelaFormulario } from '../src/components/TelaFormulario';
import { useSessao } from '../src/contexts/SessaoContext';
import { emailValido, senhaValida, TAMANHO_MIN_SENHA } from '../src/lib/validacao';
import { cores } from '../src/theme';

interface ErrosCampos {
  nome?: string;
  email?: string;
  senha?: string;
}

export default function Cadastro() {
  const router = useRouter();
  const { cadastrar } = useSessao();
  const emailRef = useRef<TextInputInstance>(null);
  const senhaRef = useRef<TextInputInstance>(null);

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState<ErrosCampos>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [emailEnviadoPara, setEmailEnviadoPara] = useState<string | null>(null);

  async function aoCriarConta() {
    setErroGeral(null);
    const novosErros: ErrosCampos = {};
    if (nome.trim().length < 2) novosErros.nome = 'Digite seu nome.';
    if (!emailValido(email)) novosErros.email = 'Digite um e-mail válido.';
    if (!senhaValida(senha)) {
      novosErros.senha = `A senha precisa ter pelo menos ${TAMANHO_MIN_SENHA} caracteres.`;
    }
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    setEnviando(true);
    const resultado = await cadastrar(nome, email, senha);
    setEnviando(false);

    if (!resultado.ok) {
      setErroGeral(resultado.erro);
      return;
    }
    if (resultado.precisaConfirmarEmail) {
      setEmailEnviadoPara(email.trim().toLowerCase());
    }
    // Sem confirmação de e-mail, o login já começou e a navegação acontece sozinha.
  }

  if (emailEnviadoPara) {
    return (
      <TelaFormulario>
        <Mensagem
          tipo="sucesso"
          texto={`Quase lá! Enviamos uma mensagem para ${emailEnviadoPara}. Abra o e-mail, confirme seu cadastro e depois volte aqui para entrar.`}
        />
        <Text style={estilos.dica}>
          Não achou? Veja a caixa de spam. O e-mail pode demorar alguns minutos.
        </Text>
        <Botao titulo="Ir para o login" onPress={() => router.replace('/login')} />
      </TelaFormulario>
    );
  }

  return (
    <TelaFormulario>
      {erroGeral ? <Mensagem tipo="erro" texto={erroGeral} /> : null}

      <CampoTexto
        rotulo="Seu nome"
        value={nome}
        onChangeText={setNome}
        erro={erros.nome}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        maxLength={120}
        returnKeyType="next"
        onSubmitEditing={() => emailRef.current?.focus()}
      />

      <CampoTexto
        ref={emailRef}
        rotulo="E-mail"
        value={email}
        onChangeText={setEmail}
        erro={erros.email}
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
        erro={erros.senha}
        senha
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
        onSubmitEditing={aoCriarConta}
      />

      <Botao titulo="Criar conta" onPress={aoCriarConta} carregando={enviando} />

      <Text style={estilos.rodape}>Já tem conta?</Text>
      <Botao titulo="Entrar" variante="secundario" onPress={() => router.replace('/login')} />
    </TelaFormulario>
  );
}

const estilos = StyleSheet.create({
  dica: { fontSize: 14, color: cores.textoSuave, marginBottom: 24 },
  rodape: { marginTop: 24, marginBottom: 12, fontSize: 15, color: cores.textoSuave, textAlign: 'center' },
});
