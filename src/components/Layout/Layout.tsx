
import { Navbar } from '../Navbar/Navbar';
import { CartDrawer } from '../CartDrawer/CartDrawer';
import { Outlet } from 'react-router-dom';

export const Layout = () => {
  return (
    <>
      <Navbar />
      <CartDrawer />
      <main>
        <Outlet />
      </main>
    </>
  );
};
