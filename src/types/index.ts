export interface Perfume {
  id: string;
  name: string;
  image: string;
  price: number;
}

export interface Sale {
  id?: string;
  customer_name: string;
  perfumes: string[];
  quantity: number;
  subtotal: number;
  discount_percentage: number;
  discount_amount: number;
  total_amount: number;
  created_at?: string;
}

export interface Stock {
  id: string;
  perfume_name: string;
  quantity: number;
  updated_at?: string;
}
