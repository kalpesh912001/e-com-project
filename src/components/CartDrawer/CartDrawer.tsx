import { useEffect } from 'react';
import { X, Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '../../stores/CartContext';
import styles from './CartDrawer.module.scss';
import clsx from 'clsx';

export const CartDrawer = () => {
  const { state, dispatch, subtotal } = useCart();


  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && state.isDrawerOpen) {
        dispatch({ type: 'TOGGLE_DRAWER', payload: false });
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [state.isDrawerOpen, dispatch]);

  const handleUpdateQuantity = (id: number, color: string, size: string, currentQty: number, change: number, maxStock: number) => {
    const newQty = currentQty + change;
    if (newQty > 0 && newQty <= maxStock) {
      dispatch({ type: 'UPDATE_QUANTITY', payload: { id, color, size, quantity: newQty } });
    }
  };

  const handleRemove = (id: number, color: string, size: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: { id, color, size } });
  };

  return (
    <>
      <div 
        className={clsx(styles.overlay, state.isDrawerOpen && styles.open)} 
        onClick={() => dispatch({ type: 'TOGGLE_DRAWER', payload: false })}
      />
      <div className={clsx(styles.drawer, state.isDrawerOpen && styles.open)}>
        <div className={styles.header}>
          <h2>Your Cart</h2>
          <button 
            className={styles.closeBtn} 
            onClick={() => dispatch({ type: 'TOGGLE_DRAWER', payload: false })}
            aria-label="Close Cart"
          >
            <X />
          </button>
        </div>

        <div className={styles.items}>
          {state.items.length === 0 ? (
            <p className={styles.empty}>Your cart is empty.</p>
          ) : (
            state.items.map((item) => {
              const variant = item.variants.find(v => v.color === item.selectedColor && v.size === item.selectedSize);
              const maxStock = variant ? variant.quantityInStock : 0;
              return (
                <div key={`${item.id}-${item.selectedColor}-${item.selectedSize}`} className={styles.item}>
                  <img src={item.image} alt={item.title} className={styles.image} />
                  <div className={styles.details}>
                    <h3 className={styles.title}>{item.title}</h3>
                    <div className={styles.variant}>
                      <span>{item.selectedSize}</span>
                      <span>|</span>
                      <span className={styles.colorSwatch} style={{ backgroundColor: item.selectedColor }} />
                    </div>
                    <div className={styles.priceRow}>
                      <span className={styles.price}>${item.price.toFixed(2)}</span>
                      <div className={styles.quantity}>
                        <button 
                          onClick={() => handleUpdateQuantity(item.id, item.selectedColor, item.selectedSize, item.cartQuantity, -1, maxStock)}
                          disabled={item.cartQuantity <= 1}
                        >
                          <Minus size={14} />
                        </button>
                        <span>{item.cartQuantity}</span>
                        <button 
                          onClick={() => handleUpdateQuantity(item.id, item.selectedColor, item.selectedSize, item.cartQuantity, 1, maxStock)}
                          disabled={item.cartQuantity >= maxStock}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                    <button 
                      className={styles.removeBtn}
                      onClick={() => handleRemove(item.id, item.selectedColor, item.selectedSize)}
                    >
                      <Trash2 size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
                      Remove
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {state.items.length > 0 && (
          <div className={styles.footer}>
            <div className={styles.summaryRow}>
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Shipping</span>
              <span>Calculated at checkout</span>
            </div>
            <div className={styles.grandTotal}>
              <span>Total</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <button className={styles.checkoutBtn}>
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </>
  );
};
