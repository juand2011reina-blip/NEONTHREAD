import {
  AuthResponse,
  BaseColorOption,
  Design3D,
  Order,
  OrderStatus,
  PatternType,
  Product,
  RoleType,
  SizeKey,
} from './types';

const API_BASE = '/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    let detail = `Error HTTP ${res.status}`;
    try {
      const data = await res.json();
      if (data.detail) detail = data.detail;
    } catch {
      // ignore json parse error
    }
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getProducts: () => request<Product[]>('/products'),
  getDesigns: () => request<Design3D[]>('/designs'),
  getColors: () => request<BaseColorOption[]>('/colors'),
  getOrders: () => request<Order[]>('/orders'),

  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (name: string, email: string, password: string, role: RoleType = 'CUSTOMER') =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role }),
    }),

  createOrder: (payload: {
    customer_name: string;
    customer_email: string;
    shipping_address: string;
    payment_method: string;
    items: Array<{
      product_id: string;
      design_id: string;
      base_color_id: string;
      size: SizeKey;
      quantity: number;
    }>;
  }) =>
    request<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateStock: (productId: string, stock: Record<SizeKey, number>, token: string) =>
    request<Product>(`/admin/products/${productId}/stock`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ stock }),
    }),

  createDesign: (
    payload: {
      code: string;
      name: string;
      pattern_type: PatternType;
      primary_neon: string;
      secondary_neon: string;
      glow_intensity: number;
    },
    token: string
  ) =>
    request<Design3D>('/admin/designs', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  updateOrderStatus: (orderId: string, status: OrderStatus, token: string) =>
    request<Order>(`/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    }),
};
