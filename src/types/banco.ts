// Tipos que espelham as tabelas do schema "inventario".

export const CATEGORIAS = [
  'Eletrônicos',
  'Eletrodomésticos',
  'Móveis',
  'Joias e relógios',
  'Roupas e calçados',
  'Ferramentas',
  'Artigos de casa',
  'Outros',
] as const;

export type Categoria = (typeof CATEGORIAS)[number];

export type TipoDocumento = 'nota_fiscal' | 'garantia' | 'manual' | 'outro';

export interface Perfil {
  id: string;
  nome: string;
  email: string | null;
  created_at: string;
  updated_at: string;
}

export interface Casa {
  id: string;
  user_id: string;
  nome: string;
  endereco: string | null;
  created_at: string;
  updated_at: string;
}

export interface Comodo {
  id: string;
  user_id: string;
  home_id: string;
  nome: string;
  created_at: string;
  updated_at: string;
}

export interface Item {
  id: string;
  user_id: string;
  home_id: string;
  room_id: string;
  nome: string;
  categoria: Categoria;
  quantidade: number;
  valor_estimado: number; // valor unitário
  data_compra: string | null; // formato AAAA-MM-DD
  numero_serie: string | null;
  foto_path: string | null;
  garantia_ate: string | null; // formato AAAA-MM-DD
  observacoes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Documento {
  id: string;
  user_id: string;
  item_id: string;
  nome: string;
  tipo: TipoDocumento;
  arquivo_path: string;
  validade: string | null;
  created_at: string;
  updated_at: string;
}