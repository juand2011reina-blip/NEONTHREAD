export type SizeKey = 'S' | 'M' | 'L' | 'XL';
export type RoleType = 'CUSTOMER' | 'ADMIN';
export type OrderStatus = 'PAGADO' | 'EN_PRODUCCION' | 'ENVIADO';

export type PatternType =
  | 'cyber_skull'
  | 'katana_grid'
  | 'neural_wave'
  | 'tokyo_kanji'
  | 'glitch_core'
  | 'mecha_wing';

export interface BaseColorOption {
  id: string;
  name: string;
  hex: string;
}

export interface ImportedImage {
  name: string;
  dataUrl: string;
}

export interface Design3D {
  id: string;
  code: string;
  name: string;
  pattern_type: PatternType;
  primary_neon: string;
  secondary_neon: string;
  glow_intensity: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  fit: string;
  description: string;
  price: number;
  stock: Record<SizeKey, number>;
}

export interface CartItem {
  uid: string;
  product: Product;
  design: Design3D;
  baseColor: BaseColorOption;
  size: SizeKey;
  printScale: number;
  quantity: number;
  importedImage?: ImportedImage | null;
}

export interface UserPublic {
  id: string;
  name: string;
  email: string;
  role: RoleType;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: UserPublic;
}

export interface OrderItemDetail {
  product_id: string;
  product_name: string;
  design_id: string;
  design_name: string;
  base_color_id: string;
  base_color_name: string;
  size: SizeKey;
  print_scale: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface Order {
  id: string;
  customer_name: string;
  customer_email: string;
  shipping_address: string;
  items: OrderItemDetail[];
  total: number;
  status: OrderStatus;
  created_at: string;
}
