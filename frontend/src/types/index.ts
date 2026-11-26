export type Role = 'ROLE_ADMIN' | 'ROLE_CLIENT';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface AuthUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
}

export interface AuthResponse extends AuthUser {
  token: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  active: boolean;
  createdAt?: string;
}

export interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  discountPrice?: number;
  effectivePrice: number;
  stock: number;
  reference?: string;
  image?: string;
  active: boolean;
  salesCount?: number;
  categoryId?: number;
  categoryName?: string;
  createdAt?: string;
}

export interface CartItem {
  id: number;
  productId: number;
  productName: string;
  productImage?: string;
  unitPrice: number;
  quantity: number;
  availableStock: number;
  subtotal: number;
}

export interface Cart {
  id: number;
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  itemCount: number;
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  productImage?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  shippingCost: number;
  total: number;
  deliveryMode: string;
  paymentMode: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  clientName?: string;
  clientEmail?: string;
  items: OrderItem[];
  createdAt: string;
}

export interface UserProfile {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  role: string;
  active: boolean;
  createdAt?: string;
}

export interface Dashboard {
  totalRevenue: number;
  totalOrders: number;
  totalClients: number;
  totalProducts: number;
  ordersToday: number;
  lowStockProducts: number;
  pendingOrders: number;
  salesByDay: { date: string; total: number }[];
  topProducts: Product[];
}

export interface Commission {
  id: number;
  orderId: number;
  orderNumber: string;
  orderTotal: number;
  commissionRate: number;
  commissionAmount: number;
  sellerAmount: number;
  createdAt: string;
}
