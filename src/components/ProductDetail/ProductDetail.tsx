import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import type { ExtendedProduct, Size } from '../../types';
import { fetchProductById, mockAddToCartApi } from '../../utils/api';
import { useCart } from '../../stores/CartContext';
import styles from './ProductDetail.module.scss';
import clsx from 'clsx';

export const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { dispatch } = useCart();

  const [product, setProduct] = useState<ExtendedProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const [mainImage, setMainImage] = useState<string>('');
  const [quantity, setQuantity] = useState(1);


  const selectedColor = searchParams.get('color');
  const selectedSize = searchParams.get('size') as Size | null;

  useEffect(() => {
    const loadProduct = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const data = await fetchProductById(Number(id));
        setProduct(data);
        setMainImage(data.image);


        if (!searchParams.get('color') || !searchParams.get('size')) {
          const availableVariant = data.variants.find(v => v.stockStatus !== 'OUT_OF_STOCK') || data.variants[0];
          setSearchParams({ color: availableVariant.color, size: availableVariant.size }, { replace: true });
        }
      } catch (err) {
        setError('Failed to load product details.');
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id, searchParams, setSearchParams]);

  if (loading) return <div className={styles.loading}>Loading product details...</div>;
  if (error || !product) return <div className={styles.error}>{error || 'Product not found.'}</div>;


  const uniqueColors = Array.from(new Set(product.variants.map(v => v.color)));
  const uniqueSizes = Array.from(new Set(product.variants.map(v => v.size)));

  const handleColorChange = (color: string) => {
    if (selectedSize) {
      setSearchParams({ color, size: selectedSize });
      setQuantity(1);
    }
  };

  const handleSizeChange = (size: Size) => {
    if (selectedColor) {
      setSearchParams({ color: selectedColor, size });
      setQuantity(1);
    }
  };

  const currentVariant = product.variants.find(v => v.color === selectedColor && v.size === selectedSize);
  const maxStock = currentVariant ? currentVariant.quantityInStock : 0;
  const isSoldOut = !currentVariant || currentVariant.stockStatus === 'OUT_OF_STOCK';

  const handleAddToCart = async () => {
    if (!currentVariant || isSoldOut) return;
    setIsAdding(true);
    try {
      await mockAddToCartApi(product.id);
      dispatch({
        type: 'ADD_ITEM',
        payload: {
          ...product,
          selectedColor: currentVariant.color,
          selectedSize: currentVariant.size,
          cartQuantity: quantity,
        },
      });
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Error adding to cart');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.gallery}>
        <div className={styles.mainImageContainer}>
          <img src={mainImage} alt={product.title} className={styles.mainImage} />
        </div>
        <div className={styles.thumbnails}>
          {product.thumbnails.map((thumb, idx) => (
            <button 
              key={idx} 
              className={clsx(styles.thumbnailBtn, mainImage === thumb && styles.active)}
              onClick={() => setMainImage(thumb)}
            >
              <img src={thumb} alt={`Thumbnail ${idx + 1}`} />
            </button>
          ))}
        </div>
      </div>

      <div className={styles.info}>
        <span className={styles.brand}>{product.brand}</span>
        <h1 className={styles.title}>{product.title}</h1>
        
        <div className={styles.priceContainer}>
          <span className={styles.price}>${product.price.toFixed(2)}</span>
          {product.originalPrice && (
            <span className={styles.originalPrice}>${product.originalPrice.toFixed(2)}</span>
          )}
        </div>

        <div className={styles.section}>
          <h4>Color</h4>
          <div className={styles.colors}>
            {uniqueColors.map(color => (
              <button
                key={color}
                className={clsx(styles.colorBtn, selectedColor === color && styles.active)}
                style={{ backgroundColor: color }}
                onClick={() => handleColorChange(color)}
                aria-label={`Select color ${color}`}
              />
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <h4>Size</h4>
          <div className={styles.sizes}>
            {uniqueSizes.map(size => {

              const variant = product.variants.find(v => v.color === selectedColor && v.size === size);
              const isDisabled = !variant || variant.stockStatus === 'OUT_OF_STOCK';
              
              return (
                <button
                  key={size}
                  className={clsx(styles.sizeBtn, selectedSize === size && styles.active)}
                  onClick={() => handleSizeChange(size)}
                  disabled={isDisabled}
                >
                  {size}
                </button>
              );
            })}
          </div>
          {currentVariant && (
            <p className={clsx(
              styles.stockStatus,
              currentVariant.stockStatus === 'IN_STOCK' && styles.inStock,
              currentVariant.stockStatus === 'LOW_STOCK' && styles.lowStock,
              currentVariant.stockStatus === 'OUT_OF_STOCK' && styles.outOfStock
            )}>
              {currentVariant.stockStatus === 'IN_STOCK' && 'In Stock'}
              {currentVariant.stockStatus === 'LOW_STOCK' && `Low Stock - Only ${currentVariant.quantityInStock} left!`}
              {currentVariant.stockStatus === 'OUT_OF_STOCK' && 'Sold Out'}
            </p>
          )}
        </div>

        <div className={styles.actions}>
          <div className={styles.quantity}>
            <button 
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
              disabled={quantity <= 1 || isSoldOut}
            >-</button>
            <span>{quantity}</span>
            <button 
              onClick={() => setQuantity(q => Math.min(maxStock, q + 1))}
              disabled={quantity >= maxStock || isSoldOut}
            >+</button>
          </div>
          <button 
            className={styles.addToCart}
            onClick={handleAddToCart}
            disabled={isAdding || isSoldOut}
          >
            <ShoppingCart size={20} />
            {isAdding ? 'Adding...' : isSoldOut ? 'Sold Out' : 'Add to Cart'}
          </button>
        </div>

        <div className={styles.section}>
          <h4>Description</h4>
          <p className={styles.description}>{product.description}</p>
        </div>
      </div>
    </div>
  );
};
