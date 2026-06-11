import type { ExtendedProduct, Product, ProductVariant, Size, StockStatus } from '../types';

const COLORS = ['#1e293b', '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];
const BRANDS = ['Nike', 'Adidas', 'Puma', 'Zara', 'H&M', 'Levis', 'Gucci'];
const SIZES: Size[] = ['S', 'M', 'L', 'XL'];


const seededRandom = (seed: number) => {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
};

export const extendProduct = (product: Product): ExtendedProduct => {
  const brandIndex = Math.floor(seededRandom(product.id * 2) * BRANDS.length);
  

  const isSale = seededRandom(product.id * 3) > 0.5;
  const originalPrice = isSale ? parseFloat((product.price * (1 + seededRandom(product.id * 4))).toFixed(2)) : undefined;


  const colorCount = 2 + Math.floor(seededRandom(product.id * 5) * 2);
  const colors = [];
  let colorSeed = product.id;
  for(let i=0; i<colorCount; i++) {
    colors.push(COLORS[Math.floor(seededRandom(colorSeed++) * COLORS.length)]);
  }

  const uniqueColors = Array.from(new Set(colors));


  const variants: ProductVariant[] = [];
  uniqueColors.forEach(color => {
    SIZES.forEach((size, index) => {

      const stockSeed = product.id + color.charCodeAt(1) + index;
      const stockRandom = seededRandom(stockSeed);
      
      let stockStatus: StockStatus = 'IN_STOCK';
      let quantityInStock = 10;

      if (stockRandom < 0.2) {
        stockStatus = 'OUT_OF_STOCK';
        quantityInStock = 0;
      } else if (stockRandom < 0.4) {
        stockStatus = 'LOW_STOCK';
        quantityInStock = Math.floor(stockRandom * 10) + 1;
      } else {
        quantityInStock = 10 + Math.floor(stockRandom * 20);
      }

      variants.push({
        color,
        size,
        stockStatus,
        quantityInStock,
      });
    });
  });


  const thumbnails = [
    product.image,
    `https://picsum.photos/seed/${product.id}1/400/400`,
    `https://picsum.photos/seed/${product.id}2/400/400`,
  ];

  return {
    ...product,
    brand: BRANDS[brandIndex],
    originalPrice,
    variants,
    thumbnails,
  };
};
