import heroBillboardDay from '../assets/hero-billboard-day.jpg';
import nightBillboardHighway from '../assets/night-billboard-highway.jpg';

export const DEFAULT_AD_IMAGES = {
  day: heroBillboardDay,
  night: nightBillboardHighway
};

export const CITIES = [];

export const LOCATIONS = [];

export function getLocationBySlug(slug) {
  return LOCATIONS.find((loc) => loc.slug === slug);
}

export function getLocationSlugByCity(city) {
  return LOCATIONS.find((loc) => loc.city === city)?.slug || '';
}

export const INVENTORY = [];
