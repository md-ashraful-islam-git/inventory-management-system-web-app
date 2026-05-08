export interface Category {
  id?: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export interface Product {
  id?: number;
  productId?: number; // Backend sometimes uses productId
  name: string;
  sku: string;
  description: string;
  price: number;
  purchasePrice: number;
  stockQuantity: number;
  expiryDate: string;
  imageUrl?: string;
  categoryId: number;
  categoryName?: string;
}

export interface Supplier {
  id?: number;
  name: string;
  address: string;
  created_at?: string;
  updated_at?: string;
}

export enum TransactionType {
  PURCHASE = 'PURCHASE',
  SALE = 'SALE',
  RETURN_TO_SUPPLIER = 'RETURN_TO_SUPPLIER'
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export interface Transaction {
  id?: number;
  productId: number;
  product?: Product;
  supplierId?: number;
  supplier?: Supplier;
  userId?: number;
  user?: User;
  transactionType: TransactionType;
  status: TransactionStatus;
  totalPrice: number;
  totalProducts: number;
  description: string;
  createdAt?: string;
  updatedAt?: string;
}

export enum UserRole {
  ADMIN = 'ADMIN'
}

export interface User {
  id?: number;
  name: string;
  email: string;
  phoneNumber: string;
  role: UserRole;
  createdAt?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  token?: string;
  totalPages?: number;
  totalElement?: number;
}

export interface DashboardData {
  totalRevenue: number;
  currentStock: number;
  suppliersCount: number;
  lowStockAlerts: number;
  recentTransactions: Transaction[];
}
