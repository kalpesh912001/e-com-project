import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import type { ExtendedProduct } from '../../types';
import { useCart } from '../../stores/CartContext';
import { mockAddToCartApi } from '../../utils/api';
import styles from './ProductCard.module.scss';

export const ProductCard = ({ product }: { product: ExtendedProduct }) => {
  const { dispatch } = useCart();
  const [isAdding, setIsAdding] = useState(false);

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    

    const availableVariant = product.variants.find(v => v.stockStatus !== 'OUT_OF_STOCK') || product.variants[0];

    setIsAdding(true);
    try {
      await mockAddToCartApi(product.id);
      dispatch({
        type: 'ADD_ITEM',
        payload: {
          ...product,
          selectedColor: availableVariant.color,
          selectedSize: availableVariant.size,
          cartQuantity: 1,
        },
      });
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Error adding to cart');
    } finally {
      setIsAdding(false);
    }
  };

  const isSoldOut = product.variants.every(v => v.stockStatus === 'OUT_OF_STOCK');

  return (
    <div className={styles.card}>
      <Link to={`/product/${product.id}`} className={styles.imageLink}>
        <img src={product.image} alt={product.title} className={styles.image} loading="lazy" />
      </Link>
      <div className={styles.content}>
        <span className={styles.brand}>{product.brand}</span>
        <Link to={`/product/${product.id}`}>
          <h3 className={styles.title}>{product.title}</h3>
        </Link>
        <div className={styles.priceContainer}>
          <span className={styles.price}>${product.price.toFixed(2)}</span>
          {product.originalPrice && (
            <span className={styles.originalPrice}>${product.originalPrice.toFixed(2)}</span>
          )}
        </div>
        <button 
          className={styles.quickAdd} 
          onClick={handleQuickAdd}
          disabled={isAdding || isSoldOut}
        >
          <ShoppingCart size={18} />
          {isAdding ? 'Adding...' : isSoldOut ? 'Sold Out' : 'Quick Add'}
        </button>
      </div>
    </div>
  );
};
