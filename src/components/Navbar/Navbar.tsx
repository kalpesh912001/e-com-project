import { Link } from 'react-router-dom';
import { ShoppingCart, Package } from 'lucide-react';
import { useCart } from '../../stores/CartContext';
import styles from './Navbar.module.scss';

export const Navbar = () => {
  const { dispatch, totalItems } = useCart();

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        <Link to="/" className={styles.logo}>
          <Package className={styles.icon} />
          <span>MiniStore</span>
        </Link>
        <button 
          className={styles.cartButton}
          onClick={() => dispatch({ type: 'TOGGLE_DRAWER' })}
          aria-label="Open Cart"
        >
          <ShoppingCart />
          {totalItems > 0 && <span className={styles.badge}>{totalItems}</span>}
        </button>
      </div>
    </nav>
  );
};
