import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ComponentProps } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Botao } from '../src/components/Botao';
import { cores, espaco, raio } from '../src/theme';

type NomeIcone = ComponentProps<typeof Ionicons>['name'];

function Beneficio({ icone, texto }: { icone: NomeIcone; texto: string }) {
  return (
    <View style={estilos.beneficio}>
      <View style={estilos.iconeCaixa}>
        <Ionicons name={icone} size={22} color={cores.destaque} />
      </View>
      <Text style={estilos.beneficioTexto}>{texto}</Text>
    </View>
  );
}

export default function BoasVindas() {
  const router = useRouter();

  return (
    <SafeAreaView style={estilos.tela}>
      <ScrollView contentContainerStyle={estilos.conteudo}>
        <View style={estilos.topo}>
          <View style={estilos.logo}>
            <Ionicons name="shield-checkmark-outline" size={44} color={cores.destaque} />
          </View>
          <Text style={estilos.nome}>Inventário Certo</Text>
          <Text style={estilos.promessa}>
            Organize os bens da sua casa em um só lugar, para um seguro, uma mudança ou um
            inventário familiar.
          </Text>
        </View>

        <View style={estilos.beneficios}>
          <Beneficio icone="camera-outline" texto="Registre cada item com foto, valor e número de série." />
          <Beneficio icone="document-text-outline" texto="Guarde notas fiscais e acompanhe as garantias." />
          <Beneficio icone="share-outline" texto="Gere um relatório em PDF e compartilhe quando precisar." />
          <Beneficio icone="lock-closed-outline" texto="Cada conta vê somente os próprios dados." />
        </View>

        <View style={estilos.botoes}>
          <Botao titulo="Criar conta" onPress={() => router.push('/cadastro')} />
          <Botao titulo="Já tenho conta" variante="secundario" onPress={() => router.push('/login')} />
        </View>

        <Text style={estilos.aviso}>
          O relatório é declaratório: você confere as informações antes de usá-lo.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: espaco.lg, paddingBottom: espaco.xl },
  topo: { alignItems: 'center', marginTop: espaco.lg, marginBottom: espaco.lg },
  logo: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: cores.destaqueClaro,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: espaco.md,
  },
  nome: { fontSize: 30, fontWeight: '700', color: cores.texto, marginBottom: espaco.sm },
  promessa: { fontSize: 16, lineHeight: 23, color: cores.textoSuave, textAlign: 'center' },
  beneficios: { marginBottom: espaco.lg },
  beneficio: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: cores.superficie,
    borderRadius: raio.md,
    padding: 14,
    marginBottom: 10,
  },
  iconeCaixa: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: cores.destaqueClaro,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  beneficioTexto: { flex: 1, fontSize: 15, lineHeight: 21, color: cores.texto },
  botoes: { gap: 12 },
  aviso: { marginTop: espaco.md, fontSize: 13, color: cores.textoSuave, textAlign: 'center' },
});