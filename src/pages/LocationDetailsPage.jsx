import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdCard from '../components/AdCard';
import { useApp } from '../context/AppContext';
import { INVENTORY, getLocationBySlug } from '../data/inventory';

export default function LocationDetailsPage() {
  const { slug } = useParams();
  const { lang, dict } = useApp();
  const [availabilityFilter, setAvailabilityFilter] = useState('all'); // 'all' | 'available' | 'rented'

  const location = getLocationBySlug(slug);
  const cityDisplay = location ? dict.cities[location.city] || location.city : '';

  const locationAds = useMemo(() => {
    if (!location) return [];
    return INVENTORY.filter((item) => item.locationSlug === location.slug);
  }, [location]);

  const availableCount = useMemo(
    () => locationAds.filter((item) => !item.isRented).length,
    [locationAds]
  );
  const rentedCount = locationAds.length - availableCount;

  const filteredAds = useMemo(() => {
    if (availabilityFilter === 'available') {
      return locationAds.filter((item) => !item.isRented);
    }
    if (availabilityFilter === 'rented') {
      return locationAds.filter((item) => item.isRented);
    }
    return locationAds;
  }, [locationAds, availabilityFilter]);

  useEffect(() => {
    setAvailabilityFilter('all');
  }, [slug]);

  useEffect(() => {
    if (location) {
      document.title = dict.locations.locationPageTitle.replace('{city}', cityDisplay);
    } else {
      document.title = dict.locations.directoryPageTitle;
    }
  }, [location, cityDisplay, dict.locations]);

  if (!location) {
    return (
      <section className="section-block">
        <div className="container empty-state-card">
          <h1 className="hero-about-title">{dict.adDetails.notFoundTitle}</h1>
          <Link to="/locations" className="btn-primary-coral">
            {dict.adDetails.browseAllBtn}
          </Link>
        </div>
      </section>
    );
  }

  const locationDesc = lang === 'ar' ? location.descAr : location.descEn;

  return (
    <>
      <section className="hero-about">
        <div>
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">{dict.locations.breadcrumbHome}</Link>
            <span aria-hidden="true">/</span>
            <Link to="/locations">{dict.locations.breadcrumbLocations}</Link>
            <span aria-hidden="true">/</span>
            <span>{cityDisplay}</span>
          </nav>
          <h1 className="hero-about-title">{cityDisplay}</h1>
          <p className="hero-about-subtitle">{locationDesc}</p>
        </div>
        <div className="hero-image-card">
          <img src={location.image} alt={cityDisplay} />
        </div>
      </section>

      <section className="container">
        <div className="stats-strip stats-strip--3">
          <div className="stat-card">
            <strong>{locationAds.length}</strong>
            <span>{dict.locations.totalAdsLabel}</span>
          </div>
          <div className="stat-card">
            <strong className="stat-available">{availableCount}</strong>
            <span>{dict.locations.availableAdsLabel}</span>
          </div>
          <div className="stat-card">
            <strong className="stat-rented">{rentedCount}</strong>
            <span>{dict.locations.rentedAdsLabel}</span>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="location-filter-tabs" role="tablist" aria-label="Filter by availability">
            <button
              type="button"
              role="tab"
              aria-selected={availabilityFilter === 'all'}
              className={`location-tab-btn ${availabilityFilter === 'all' ? 'active' : ''}`}
              onClick={() => setAvailabilityFilter('all')}
            >
              {dict.locations.filterAll} ({locationAds.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={availabilityFilter === 'available'}
              className={`location-tab-btn ${availabilityFilter === 'available' ? 'active' : ''}`}
              onClick={() => setAvailabilityFilter('available')}
            >
              {dict.locations.filterAvailable} ({availableCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={availabilityFilter === 'rented'}
              className={`location-tab-btn ${availabilityFilter === 'rented' ? 'active' : ''}`}
              onClick={() => setAvailabilityFilter('rented')}
            >
              {dict.locations.filterRented} ({rentedCount})
            </button>
          </div>

          {filteredAds.length === 0 ? (
            <div className="empty-state-card">
              <p>{dict.locations.noAdsInFilter}</p>
            </div>
          ) : (
            <div className="results-grid">
              {filteredAds.map((item) => (
                <AdCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
