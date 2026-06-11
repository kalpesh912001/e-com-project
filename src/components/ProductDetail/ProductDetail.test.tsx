import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ProductDetail } from './ProductDetail';
import { CartProvider } from '../../stores/CartContext';
import * as api from '../../utils/api';


vi.mock('../../utils/api', () => ({
  fetchProductById: vi.fn(),
  mockAddToCartApi: vi.fn(),
}));

const mockProduct = {
  id: 1,
  title: 'Test Product',
  price: 99.99,
  description: 'Test Description',
  category: 'test',
  image: 'test.jpg',
  brand: 'TestBrand',
  thumbnails: ['test.jpg'],
  rating: { rate: 4.5, count: 10 },
  variants: [
    { size: 'M' as const, color: '#1e293b', stockStatus: 'IN_STOCK' as const, quantityInStock: 5 },
    { size: 'L' as const, color: '#1e293b', stockStatus: 'OUT_OF_STOCK' as const, quantityInStock: 0 },
    { size: 'M' as const, color: '#ef4444', stockStatus: 'LOW_STOCK' as const, quantityInStock: 2 },
  ],
};

const renderComponent = () => {
  return render(
    <CartProvider>
      <MemoryRouter initialEntries={['/product/1']}>
        <Routes>
          <Route path="/product/:id" element={<ProductDetail />} />
        </Routes>
      </MemoryRouter>
    </CartProvider>
  );
};

describe('ProductDetail Component', () => {
  it('disables size button when variant is sold out', async () => {
    vi.mocked(api.fetchProductById).mockResolvedValue(mockProduct);
    renderComponent();
    

    const title = await screen.findByText('Test Product');
    expect(title).toBeInTheDocument();


    const colorButtons = await screen.findAllByRole('button', { name: /Select color/i });
    fireEvent.click(colorButtons[0]);


    const sizeLBtn = await screen.findByRole('button', { name: 'L' });
    expect(sizeLBtn).toBeDisabled();
  });

  it('disables Add to Cart button when sold out variant is selected', async () => {

    vi.mocked(api.fetchProductById).mockResolvedValue({
      ...mockProduct,
      variants: [{ size: 'M' as const, color: '#1e293b', stockStatus: 'OUT_OF_STOCK' as const, quantityInStock: 0 }],
    });
    renderComponent();

    const addBtn = await screen.findByRole('button', { name: /Sold Out/i });
    expect(addBtn).toBeDisabled();
  });

  it('caps quantity at maximum stock level', async () => {
    vi.mocked(api.fetchProductById).mockResolvedValue(mockProduct);
    renderComponent();


    await screen.findByText('Test Product');

    const plusBtn = await screen.findByRole('button', { name: '+' });


    for (let i = 0; i < 5; i++) {
      fireEvent.click(plusBtn);
    }


    await waitFor(() => {
      expect(screen.getByText('5')).toBeInTheDocument();
    });
    expect(plusBtn).toBeDisabled();
  });
});
