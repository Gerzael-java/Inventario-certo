// Caminho: src/components/FotoItem.tsx | Ação: CRIAR
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';
import { urlTemporaria } from '../services/armazenamento';
import { cores, raio } from '../theme';

interface Props {
  caminho: string; // caminho do arquivo no Storage
  altura?: number;
}

// Mostra uma foto guardada no Storage privado, usando um link temporário.
export function FotoItem({ caminho, altura = 220 }: Props) {
  const [url, setUrl] = useState<string | null>(null);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    let ativo = true;
    setUrl(null);
    setFalhou(false);
    urlTemporaria(caminho)
      .then((link) => {
        if (ativo) setUrl(link);
      })
      .catch(() => {
        if (ativo) setFalhou(true);
      });
    return () => {
      ativo = false;
    };
  }, [caminho]);

  return (
    <View style={[estilos.caixa, { height: altura }]}>
      {url ? (
        <Image
          source={{ uri: url }}
          style={estilos.imagem}
          resizeMode="cover"
          onError={() => setFalhou(true)}
          accessibilityLabel="Foto do item"
        />
      ) : falhou ? (
        <Ionicons name="image-outline" size={40} color={cores.textoSuave} />
      ) : (
        <ActivityIndicator color={cores.destaque} />
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  caixa: {
    width: '100%',
    borderRadius: raio.md,
    backgroundColor: cores.superficie,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  imagem: { width: '100%', height: '100%' },
});
