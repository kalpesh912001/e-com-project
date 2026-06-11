import React, { createContext, useContext, useReducer, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { CartItem } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'UPDATE_QUANTITY'; payload: { id: number; color: string; size: string; quantity: number } }
  | { type: 'REMOVE_ITEM'; payload: { id: number; color: string; size: string } }
  | { type: 'TOGGLE_DRAWER'; payload?: boolean }
  | { type: 'SET_CART'; payload: CartItem[] };

const initialState: CartState = {
  items: [],
  isDrawerOpen: false,
};

const CartContext = createContext<{
  state: CartState;
  dispatch: React.Dispatch<CartAction>;
  totalItems: number;
  subtotal: number;
} | null>(null);

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'SET_CART':
      return { ...state, items: action.payload };
    case 'ADD_ITEM': {
      const existingItemIndex = state.items.findIndex(
        (i) => i.id === action.payload.id && i.selectedColor === action.payload.selectedColor && i.selectedSize === action.payload.selectedSize
      );

      if (existingItemIndex > -1) {
        const updatedItems = [...state.items];
        const existing = updatedItems[existingItemIndex];

        const variant = existing.variants.find(v => v.color === existing.selectedColor && v.size === existing.selectedSize);
        const maxStock = variant ? variant.quantityInStock : 0;
        const newQty = Math.min(existing.cartQuantity + action.payload.cartQuantity, maxStock);
        
        updatedItems[existingItemIndex] = { ...existing, cartQuantity: newQty };
        return { ...state, items: updatedItems, isDrawerOpen: true };
      }
      return { ...state, items: [...state.items, action.payload], isDrawerOpen: true };
    }
    case 'UPDATE_QUANTITY': {
      const { id, color, size, quantity } = action.payload;
      return {
        ...state,
        items: state.items.map((item) => {
          if (item.id === id && item.selectedColor === color && item.selectedSize === size) {
            return { ...item, cartQuantity: quantity };
          }
          return item;
        }),
      };
    }
    case 'REMOVE_ITEM': {
      const { id, color, size } = action.payload;
      return {
        ...state,
        items: state.items.filter(
          (item) => !(item.id === id && item.selectedColor === color && item.selectedSize === size)
        ),
      };
    }
    case 'TOGGLE_DRAWER':
      return { ...state, isDrawerOpen: action.payload !== undefined ? action.payload : !state.isDrawerOpen };
    default:
      return state;
  }
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [storedCart, setStoredCart] = useLocalStorage<CartItem[]>('cart', []);
  const [state, dispatch] = useReducer(cartReducer, { ...initialState, items: storedCart });


  useEffect(() => {
    setStoredCart(state.items);
  }, [state.items, setStoredCart]);

  const totalItems = state.items.reduce((sum, item) => sum + item.cartQuantity, 0);
  const subtotal = state.items.reduce((sum, item) => sum + item.price * item.cartQuantity, 0);

  return (
    <CartContext.Provider value={{ state, dispatch, totalItems, subtotal }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
