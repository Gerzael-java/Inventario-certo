import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const chave = process.env.EXPO_PUBLIC_SUPABASE_KEY;

if (!url || !chave) {
  throw new Error(
    'Faltam as credenciais do Supabase. Confira o arquivo .env na raiz do projeto e reinicie com: npx expo start -c'
  );
}

export const supabase = createClient(url, chave, {
  // Todas as consultas deste app usam o schema "inventario"
  db: { schema: 'inventario' },
  auth: {
    storage: AsyncStorage, // guarda o login no celular
    storageKey: 'inventario-certo-auth', // isola a sessão deste app
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Nome do bucket privado onde ficam fotos e documentos
export const BUCKET = 'inventario-certo';

// Renova o login só enquanto o app está aberto (economiza bateria)
AppState.addEventListener('change', (estado) => {
  if (estado === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});