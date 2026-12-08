import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { I18N } from '../data/i18n';
import {
  DEFAULT_AD_IMAGES,
  INVENTORY as DEFAULT_INVENTORY,
  LOCATIONS as DEFAULT_LOCATIONS
} from '../data/inventory';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const AppContext = createContext(null);

const INVENTORY_STORAGE_KEY = 'brightSunInventory';
const LOCATIONS_STORAGE_KEY = 'brightSunLocations';
const ADMIN_STORAGE_KEY = 'brightSunAdmin';

// Fallback demo credentials when Supabase env vars are not configured yet
export const ADMIN_CREDENTIALS = {
  username: 'admin@brightsun.eg',
  password: 'BrightSun@2026'
};

function getInitialLang() {
  const saved = localStorage.getItem('brightSunLang');
  return saved === 'ar' || saved === 'en' ? saved : 'en';
}

function getInitialLocalInventory() {
  try {
    const raw = localStorage.getItem(INVENTORY_STORAGE_KEY);
    if (!raw) return DEFAULT_INVENTORY;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_INVENTORY;
  } catch {
    return DEFAULT_INVENTORY;
  }
}

function getInitialLocalLocations() {
  try {
    const raw = localStorage.getItem(LOCATIONS_STORAGE_KEY);
    if (!raw) return DEFAULT_LOCATIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_LOCATIONS;
  } catch {
    return DEFAULT_LOCATIONS;
  }
}

export function addOneDay(isoDate) {
  if (!isoDate) return '';
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function slugifyLocation(text) {
  const base = String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `loc-${Date.now()}`;
}

function resolveImage(imageKey) {
  if (!imageKey) return DEFAULT_AD_IMAGES.day;
  if (DEFAULT_AD_IMAGES[imageKey]) return DEFAULT_AD_IMAGES[imageKey];
  return imageKey;
}

function detectImageKey(item) {
  if (item.imageKey) return item.imageKey;
  if (item.image === DEFAULT_AD_IMAGES.night) return 'night';
  return 'day';
}

function mapRowToAd(row) {
  return {
    id: row.id,
    code: row.code,
    city: row.city,
    locationSlug: row.location_slug,
    titleEn: row.title_en,
    titleAr: row.title_ar,
    landmarkEn: row.landmark_en,
    landmarkAr: row.landmark_ar,
    directionEn: row.direction_en,
    directionAr: row.direction_ar,
    type: row.type,
    format: row.format,
    lightingEn: row.lighting_en,
    lightingAr: row.lighting_ar,
    size: row.size,
    facesEn: row.faces_en,
    facesAr: row.faces_ar,
    impressionsEn: row.impressions_en,
    impressionsAr: row.impressions_ar,
    isRented: Boolean(row.is_rented),
    rentalStart: row.rental_start || null,
    rentalEnd: row.rental_end || null,
    availableFrom: row.available_from || null,
    campaignNoteEn: row.campaign_note_en || '',
    campaignNoteAr: row.campaign_note_ar || '',
    imageKey: row.image_key || 'day',
    image: resolveImage(row.image_key)
  };
}

function mapAdToRow(ad) {
  return {
    id: ad.id,
    code: ad.code,
    city: ad.city,
    location_slug: ad.locationSlug,
    title_en: ad.titleEn,
    title_ar: ad.titleAr,
    landmark_en: ad.landmarkEn || '',
    landmark_ar: ad.landmarkAr || '',
    direction_en: ad.directionEn || '',
    direction_ar: ad.directionAr || '',
    type: ad.type,
    format: ad.format,
    lighting_en: ad.lightingEn,
    lighting_ar: ad.lightingAr,
    size: ad.size,
    faces_en: ad.facesEn || '',
    faces_ar: ad.facesAr || '',
    impressions_en: ad.impressionsEn || '',
    impressions_ar: ad.impressionsAr || '',
    is_rented: Boolean(ad.isRented),
    rental_start: ad.rentalStart || null,
    rental_end: ad.rentalEnd || null,
    available_from: ad.availableFrom || null,
    campaign_note_en: ad.campaignNoteEn || '',
    campaign_note_ar: ad.campaignNoteAr || '',
    image_key: detectImageKey(ad)
  };
}

function mapRowToLocation(row) {
  return {
    slug: row.slug,
    city: row.city,
    nameEn: row.name_en,
    nameAr: row.name_ar,
    descEn: row.desc_en || '',
    descAr: row.desc_ar || '',
    imageKey: row.image_key || 'day',
    image: resolveImage(row.image_key)
  };
}

function mapLocationToRow(loc) {
  return {
    slug: loc.slug,
    city: loc.city,
    name_en: loc.nameEn,
    name_ar: loc.nameAr,
    desc_en: loc.descEn || '',
    desc_ar: loc.descAr || '',
    image_key: detectImageKey(loc)
  };
}

export function AppProvider({ children }) {
  const [lang, setLang] = useState(getInitialLang);
  const [inventory, setInventory] = useState(() =>
    isSupabaseConfigured ? [] : getInitialLocalInventory()
  );
  const [locations, setLocations] = useState(() =>
    isSupabaseConfigured ? [] : getInitialLocalLocations()
  );
  const [loadingInventory, setLoadingInventory] = useState(isSupabaseConfigured);
  const [isAdmin, setIsAdmin] = useState(() =>
    isSupabaseConfigured ? false : localStorage.getItem(ADMIN_STORAGE_KEY) === 'true'
  );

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

  // Persist locally only when Supabase is not configured
  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(inventory));
      localStorage.setItem(LOCATIONS_STORAGE_KEY, JSON.stringify(locations));
    } catch {
      // Ignore storage quota errors
    }
  }, [inventory, locations]);

  const fetchAds = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    const { data, error } = await supabase
      .from('ads')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data)) {
      setInventory(data.map(mapRowToAd));
    } else if (error) {
      console.error('Failed to fetch ads from Supabase:', error.message);
    }
    setLoadingInventory(false);
  }, []);

  const fetchLocations = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    const { data, error } = await supabase
      .from('locations')
      .select('*')
      .order('created_at', { ascending: true });

    if (!error && Array.isArray(data)) {
      setLocations(data.map(mapRowToLocation));
    } else if (error) {
      console.error('Failed to fetch locations from Supabase:', error.message);
    }
  }, []);

  // Load ads & locations from Supabase + subscribe to Realtime changes for all users
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    fetchAds();
    fetchLocations();

    const channel = supabase
      .channel('public:bright-sun-db')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'ads' },
        () => {
          fetchAds();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'locations' },
        () => {
          fetchLocations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchAds, fetchLocations]);

  // Sync Supabase Auth session
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setIsAdmin(Boolean(data?.session?.user));
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdmin(Boolean(session?.user));
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const toggleLang = () => {
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  };

  const getLocationDisplay = useCallback(
    (cityOrSlug) => {
      const match = locations.find(
        (loc) => loc.city === cityOrSlug || loc.slug === cityOrSlug
      );
      if (match) {
        return lang === 'ar' ? match.nameAr : match.nameEn;
      }
      return dict.cities[cityOrSlug] || cityOrSlug;
    },
    [locations, lang, dict.cities]
  );

  const adminLogin = async (usernameInput, passwordInput) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: usernameInput.trim(),
        password: passwordInput
      });
      if (error || !data?.user) {
        return { ok: false, error: error?.message || 'Invalid credentials' };
      }
      setIsAdmin(true);
      return { ok: true };
    }

    const cleanUser = usernameInput.trim().toLowerCase();
    const matchesUser =
      cleanUser === ADMIN_CREDENTIALS.username.toLowerCase() || cleanUser === 'admin';
    const matchesPass = passwordInput === ADMIN_CREDENTIALS.password;

    if (matchesUser && matchesPass) {
      localStorage.setItem(ADMIN_STORAGE_KEY, 'true');
      setIsAdmin(true);
      return { ok: true };
    }
    return { ok: false };
  };

  const adminLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
      setIsAdmin(false);
      return;
    }
    localStorage.removeItem(ADMIN_STORAGE_KEY);
    setIsAdmin(false);
  };

  const addAd = async (newAd) => {
    if (isSupabaseConfigured && supabase) {
      const row = mapAdToRow(newAd);
      const { data, error } = await supabase.from('ads').insert([row]).select().single();
      if (error) {
        return { ok: false, error: error.message };
      }
      if (data) {
        const mapped = mapRowToAd(data);
        setInventory((prev) => [mapped, ...prev.filter((item) => item.id !== mapped.id)]);
      }
      return { ok: true };
    }

    setInventory((prev) => [newAd, ...prev]);
    return { ok: true };
  };

  const updateAdStatus = async (adId, updates) => {
    const computedFields = !updates.isRented
      ? {
          isRented: false,
          rentalStart: null,
          rentalEnd: null,
          availableFrom: null,
          campaignNoteEn:
            updates.campaignNoteEn?.trim() || 'Available immediately for new campaign booking',
          campaignNoteAr:
            updates.campaignNoteAr?.trim() || 'متاح فورًا لحجز حملة إعلانية جديدة'
        }
      : {
          isRented: true,
          rentalStart: updates.rentalStart || null,
          rentalEnd: updates.rentalEnd || null,
          availableFrom: updates.availableFrom || addOneDay(updates.rentalEnd) || null,
          campaignNoteEn:
            updates.campaignNoteEn?.trim() || 'Currently rented — Active campaign flighting',
          campaignNoteAr:
            updates.campaignNoteAr?.trim() || 'مؤجر حاليًا — حملة إعلانية نشطة'
        };

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('ads')
        .update({
          is_rented: computedFields.isRented,
          rental_start: computedFields.rentalStart,
          rental_end: computedFields.rentalEnd,
          available_from: computedFields.availableFrom,
          campaign_note_en: computedFields.campaignNoteEn,
          campaign_note_ar: computedFields.campaignNoteAr
        })
        .eq('id', adId);

      if (error) {
        return { ok: false, error: error.message };
      }
    }

    setInventory((prev) =>
      prev.map((item) => (item.id === adId ? { ...item, ...computedFields } : item))
    );
    return { ok: true };
  };

  const deleteAd = async (adId) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('ads').delete().eq('id', adId);
      if (error) {
        return { ok: false, error: error.message };
      }
    }
    setInventory((prev) => prev.filter((item) => item.id !== adId));
    return { ok: true };
  };

  const addLocation = async (newLocation) => {
    const hydrated = {
      ...newLocation,
      image: resolveImage(newLocation.imageKey)
    };

    if (isSupabaseConfigured && supabase) {
      const row = mapLocationToRow(hydrated);
      const { data, error } = await supabase.from('locations').insert([row]).select().single();
      if (error) {
        return { ok: false, error: error.message };
      }
      if (data) {
        const mapped = mapRowToLocation(data);
        setLocations((prev) => [...prev.filter((l) => l.slug !== mapped.slug), mapped]);
      }
      return { ok: true };
    }

    setLocations((prev) => [...prev, hydrated]);
    return { ok: true };
  };

  const updateLocation = async (slug, updates) => {
    const resolvedImage = resolveImage(updates.imageKey);

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('locations')
        .update({
          name_en: updates.nameEn,
          name_ar: updates.nameAr,
          desc_en: updates.descEn,
          desc_ar: updates.descAr,
          image_key: updates.imageKey
        })
        .eq('slug', slug);

      if (error) {
        return { ok: false, error: error.message };
      }
    }

    setLocations((prev) =>
      prev.map((loc) =>
        loc.slug === slug
          ? {
              ...loc,
              nameEn: updates.nameEn,
              nameAr: updates.nameAr,
              descEn: updates.descEn,
              descAr: updates.descAr,
              imageKey: updates.imageKey,
              image: resolvedImage
            }
          : loc
      )
    );
    return { ok: true };
  };

  const deleteLocation = async (slug) => {
    if (isSupabaseConfigured && supabase) {
      const { error: adsError } = await supabase.from('ads').delete().eq('location_slug', slug);
      if (adsError) {
        return { ok: false, error: adsError.message };
      }
      const { error: locError } = await supabase.from('locations').delete().eq('slug', slug);
      if (locError) {
        return { ok: false, error: locError.message };
      }
    }

    setInventory((prev) => prev.filter((item) => item.locationSlug !== slug));
    setLocations((prev) => prev.filter((loc) => loc.slug !== slug));
    return { ok: true };
  };

  const resetInventory = async () => {
    if (isSupabaseConfigured && supabase) {
      const locRows = DEFAULT_LOCATIONS.map(mapLocationToRow);
      const { error: locError } = await supabase
        .from('locations')
        .upsert(locRows, { onConflict: 'slug' });
      if (locError) {
        return { ok: false, error: locError.message };
      }

      const adRows = DEFAULT_INVENTORY.map(mapAdToRow);
      const { error: adError } = await supabase.from('ads').upsert(adRows, { onConflict: 'id' });
      if (adError) {
        return { ok: false, error: adError.message };
      }

      await Promise.all([fetchLocations(), fetchAds()]);
      return { ok: true };
    }

    localStorage.removeItem(INVENTORY_STORAGE_KEY);
    localStorage.removeItem(LOCATIONS_STORAGE_KEY);
    setLocations(DEFAULT_LOCATIONS);
    setInventory(DEFAULT_INVENTORY);
    return { ok: true };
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
    inventory,
    locations,
    getLocationDisplay,
    loadingInventory,
    isSupabaseConfigured,
    isAdmin,
    adminLogin,
    adminLogout,
    addAd,
    updateAdStatus,
    deleteAd,
    addLocation,
    updateLocation,
    deleteLocation,
    resetInventory,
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
