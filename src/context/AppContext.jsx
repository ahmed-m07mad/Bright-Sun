import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { I18N } from '../data/i18n';

const AppContext = createContext(null);

function getInitialLang() {
  const saved = localStorage.getItem('brightSunLang');
  return saved === 'ar' || saved === 'en' ? saved : 'en';
}

export function AppProvider({ children }) {
  const [lang, setLang] = useState(getInitialLang);

  // Search & Filter state
  const [city, setCity] = useState('');
  const [type, setType] = useState('');
  const [lighting, setLighting] = useState('');
  const [format, setFormat] = useState('');
  const [status, setStatus] = useState('');
  const [resultsVisible, setResultsVisible] = useState(false);
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const resultsRef = useRef(null);

  const dict = I18N[lang] || I18N.en;

  useEffect(() => {
    localStorage.setItem('brightSunLang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const toggleLang = () => {
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  };

  const triggerSearch = ({ nextCity, nextType, shouldScroll = true } = {}) => {
    if (nextCity !== undefined) setCity(nextCity);
    if (nextType !== undefined) setType(nextType);
    setResultsVisible(true);
    if (shouldScroll) {
      requestAnimationFrame(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
  };

  const resetFilters = () => {
    setLighting('');
    setFormat('');
    setStatus('');
    setResultsVisible(true);
  };

  const closeResults = () => {
    setResultsVisible(false);
  };

  const value = {
    lang,
    dict,
    toggleLang,
    city,
    setCity,
    type,
    setType,
    lighting,
    setLighting,
    format,
    setFormat,
    status,
    setStatus,
    resultsVisible,
    filterPanelOpen,
    setFilterPanelOpen,
    resultsRef,
    triggerSearch,
    resetFilters,
    closeResults
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
