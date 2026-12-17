export interface Product {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  price: number;
  discount_price?: number | null;
  stock?: number | null;
  glb_model_url: string | null;
  image_url?: string | null;
  is_deal?: boolean;
  category?: string;
  dimensions?: {
    width?: number;
    height?: number;
    depth?: number;
  } | null;
}

export interface CartItem {
  product: Product;
  quantity: number;
}