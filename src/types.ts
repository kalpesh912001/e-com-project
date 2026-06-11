export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
}

export type Size = 'S' | 'M' | 'L' | 'XL';
export type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';

export interface ProductVariant {
  size: Size;
  color: string;
  stockStatus: StockStatus;
  quantityInStock: number;
}

export interface ExtendedProduct extends Product {
  variants: ProductVariant[];
  thumbnails: string[];
  brand: string;
  originalPrice?: number;
}

export interface CartItem extends ExtendedProduct {
  selectedSize: Size;
  selectedColor: string;
  cartQuantity: number;
}
