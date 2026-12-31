import React, { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MiraiProvider } from './store/MiraiContext';
import { CustomerLayout } from './components/CustomerLayout';
import { DemoSwitcher } from './components/DemoSwitcher';
import { ToastCenter } from './components/ToastCenter';
import { HomePage } from './pages/HomePage';
import { OrderPage } from './pages/OrderPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { AccountPage } from './pages/AccountPage';
import { BaristaDashboard } from './pages/BaristaDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
};

export function App() {
  return (
    <MiraiProvider>
      <HashRouter>
        <ScrollToTop />
        <Routes>
          <Route
            path="/"
            element={
              <CustomerLayout>
                <HomePage />
              </CustomerLayout>
            }
          />
          <Route
            path="/order"
            element={
              <CustomerLayout>
                <OrderPage />
              </CustomerLayout>
            }
          />
          <Route
            path="/track"
            element={
              <CustomerLayout>
                <TrackOrderPage />
              </CustomerLayout>
            }
          />
          <Route
            path="/track/:orderId"
            element={
              <CustomerLayout>
                <TrackOrderPage />
              </CustomerLayout>
            }
          />
          <Route
            path="/account"
            element={
              <CustomerLayout>
                <AccountPage />
              </CustomerLayout>
            }
          />
          <Route path="/barista" element={<BaristaDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <ToastCenter />
        <DemoSwitcher />
      </HashRouter>
    </MiraiProvider>
  );
}

export default App;
