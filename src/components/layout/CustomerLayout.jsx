import { Outlet, useLocation } from 'react-router';
import Header from './Header';
import Footer from './Footer';
import WhatsAppButton from '../whatsapp/WhatsAppButton';

export default function CustomerLayout() {
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  return (
    <>
      <Header />
      <main className={`min-h-screen ${isHomePage ? '' : 'pt-[72px] md:pt-[80px]'}`}>
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
