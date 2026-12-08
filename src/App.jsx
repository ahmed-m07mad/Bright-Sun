import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import { AppProvider } from './context/AppContext';
import AboutPage from './pages/AboutPage';
import AdDetailsPage from './pages/AdDetailsPage';
import AdminPage from './pages/AdminPage';
import ContactPage from './pages/ContactPage';
import HomePage from './pages/HomePage';
import LocationDetailsPage from './pages/LocationDetailsPage';
import LocationsPage from './pages/LocationsPage';
import ServicesPage from './pages/ServicesPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <ScrollToTop />
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/locations" element={<LocationsPage />} />
            <Route path="/locations/:slug" element={<LocationDetailsPage />} />
            <Route path="/ads/:adId" element={<AdDetailsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/index.html" element={<Navigate to="/" replace />} />
            <Route path="/about.html" element={<Navigate to="/about" replace />} />
            <Route path="/services.html" element={<Navigate to="/services" replace />} />
            <Route path="/contact.html" element={<Navigate to="/contact" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </AppProvider>
    </BrowserRouter>
  );
}
