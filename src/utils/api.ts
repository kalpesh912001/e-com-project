import type { Product, ExtendedProduct } from '../types';
import { extendProduct } from './mockData';

const BASE_URL = 'https://fakestoreapi.com';

export const fetchProducts = async (): Promise<ExtendedProduct[]> => {
  const cacheKey = 'products_cache';
  const cached = sessionStorage.getItem(cacheKey);
  if (cached) {
    return JSON.parse(cached).map(extendProduct);
  }

  const response = await fetch(`${BASE_URL}/products`);
  if (!response.ok) {
    throw new Error('Failed to fetch products');
  }
  const data: Product[] = await response.json();
  sessionStorage.setItem(cacheKey, JSON.stringify(data));
  return data.map(extendProduct);
};

export const fetchProductById = async (id: number): Promise<ExtendedProduct> => {
  const cacheKey = `product_cache_${id}`;
  const cached = sessionStorage.getItem(cacheKey);
  if (cached) {
    return extendProduct(JSON.parse(cached));
  }

  const response = await fetch(`${BASE_URL}/products/${id}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch product ${id}`);
  }
  const data: Product = await response.json();
  sessionStorage.setItem(cacheKey, JSON.stringify(data));
  return extendProduct(data);
};


export const mockAddToCartApi = async (_productId: number): Promise<{ success: boolean; message: string }> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {

      if (Math.random() < 0.2) {
        reject(new Error('Network error. Could not add item to cart.'));
      } else {
        resolve({ success: true, message: 'Item added to cart successfully.' });
      }
    }, 800);
  });
};
