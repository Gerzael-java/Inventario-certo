// Caminho: src/components/SeletorFoto.tsx | Ação: CRIAR
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ArquivoLocal } from '../types/arquivos';
import { cores, raio } from '../theme';
import { FotoItem } from './FotoItem';

interface Props {
  fotoPath: string | null; // foto que já está salva (edição)
  fotoLocal: ArquivoLocal | null; // foto nova escolhida agora
  removida: boolean; // a foto salva foi removida nesta edição
  onEscolher: (arquivo: ArquivoLocal) => void;
  onRemover: () => void;
}

export function SeletorFoto({ fotoPath, fotoLocal, removida, onEscolher, onRemover }: Props) {
  const [erro, setErro] = useState<string | null>(null);
  const temFoto = !!fotoLocal || (!!fotoPath && !removida);

  function tratar(resultado: ImagePicker.ImagePickerResult) {
    if (resultado.canceled || resultado.assets.length === 0) return;
    const foto = resultado.assets[0];
    onEscolher({
      uri: foto.uri,
      nome: foto.fileName ?? null,
      mimeType: foto.mimeType ?? null,
      largura: foto.width || null,
      altura: foto.height || null,
    });
  }

  async function escolherDaGaleria() {
    setErro(null);
    try {
      tratar(await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 }));
    } catch (e) {
      console.warn('Erro na galeria:', e);
      setErro('Não foi possível abrir a galeria.');
    }
  }

  async function tirarFoto() {
    setErro(null);
    try {
      const permissao = await ImagePicker.requestCameraPermissionsAsync();
      if (!permissao.granted) {
        setErro('Para tirar fotos, permita o uso da câmera nas configurações do aparelho.');
        return;
      }
      tratar(await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 }));
    } catch (e) {
      console.warn('Erro na câmera:', e);
      setErro('Não foi possível abrir a câmera.');
    }
  }

  return (
    <View style={estilos.grupo}>
      <Text style={estilos.rotulo}>Foto</Text>

      {fotoLocal ? (
        <Image source={{ uri: fotoLocal.uri }} style={estilos.preview} resizeMode="cover" />
      ) : fotoPath && !removida ? (
        <FotoItem caminho={fotoPath} altura={200} />
      ) : (
        <View style={[estilos.preview, estilos.vazio]}>
          <Ionicons name="camera-outline" size={36} color={cores.textoSuave} />
          <Text style={estilos.vazioTexto}>Sem foto</Text>
        </View>
      )}

      <View style={estilos.botoes}>
        {Platform.OS !== 'web' ? (
          <Pressable accessibilityRole="button" onPress={tirarFoto} style={estilos.botao}>
            <Ionicons name="camera-outline" size={20} color={cores.destaque} />
            <Text style={estilos.botaoTexto}>Tirar foto</Text>
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" onPress={escolherDaGaleria} style={estilos.botao}>
          <Ionicons name="images-outline" size={20} color={cores.destaque} />
          <Text style={estilos.botaoTexto}>
            {Platform.OS === 'web' ? 'Escolher foto' : 'Galeria'}
          </Text>
        </Pressable>
        {temFoto ? (
          <Pressable accessibilityRole="button" onPress={onRemover} style={estilos.botao}>
            <Ionicons name="trash-outline" size={20} color={cores.erro} />
            <Text style={[estilos.botaoTexto, { color: cores.erro }]}>Remover</Text>
          </Pressable>
        ) : null}
      </View>

      {erro ? <Text style={estilos.erro}>{erro}</Text> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  grupo: { marginBottom: 16 },
  rotulo: { fontSize: 15, fontWeight: '600', color: cores.texto, marginBottom: 6 },
  preview: { width: '100%', height: 200, borderRadius: raio.md },
  vazio: {
    backgroundColor: cores.superficie,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  vazioTexto: { fontSize: 14, color: cores.textoSuave },
  botoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  botao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: raio.md,
    borderWidth: 1.5,
    borderColor: cores.borda,
    backgroundColor: cores.fundo,
  },
  botaoTexto: { fontSize: 15, fontWeight: '600', color: cores.destaque },
  erro: { marginTop: 8, fontSize: 14, color: cores.erro },
});
