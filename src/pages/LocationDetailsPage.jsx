import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AdCard from '../components/AdCard';
import ConfirmModal from '../components/ConfirmModal';
import LocationModal from '../components/LocationModal';
import { useApp } from '../context/AppContext';

export default function LocationDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { lang, dict, inventory, locations, isAdmin, deleteLocation } = useApp();
  const [availabilityFilter, setAvailabilityFilter] = useState('all'); // 'all' | 'available' | 'rented'
  const [editingLocation, setEditingLocation] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const location = useMemo(
    () => locations.find((loc) => loc.slug === slug),
    [locations, slug]
  );
  const cityDisplay = location ? (lang === 'ar' ? location.nameAr : location.nameEn) : '';

  const locationAds = useMemo(() => {
    if (!location) return [];
    return inventory.filter((item) => item.locationSlug === location.slug);
  }, [inventory, location]);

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
          <div className="location-tabs-bar">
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
            {isAdmin && (
              <div className="admin-header-actions">
                <button
                  type="button"
                  className="btn-olive"
                  onClick={() => setEditingLocation(true)}
                >
                  {dict.admin.editLocationBtn}
                </button>
                <button
                  type="button"
                  className="btn-danger-outline"
                  onClick={() => setConfirmingDelete(true)}
                >
                  {dict.admin.deleteLocationBtn}
                </button>
                <Link
                  to={`/admin?add=1&city=${encodeURIComponent(location.city)}`}
                  className="btn-primary-coral"
                >
                  {dict.admin.addNewBtn}
                </Link>
              </div>
            )}
          </div>

          {deleteError && (
            <div className="form-feedback error" style={{ marginBottom: 16 }}>
              {deleteError}
            </div>
          )}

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

      <LocationModal
        isOpen={editingLocation}
        location={location}
        onClose={() => setEditingLocation(false)}
      />
      <ConfirmModal
        isOpen={confirmingDelete}
        title={dict.admin.confirmDeleteLocationTitle}
        message={
          locationAds.length > 0
            ? dict.admin.confirmDeleteLocation
                .replace('{name}', cityDisplay)
                .replace('{count}', String(locationAds.length))
            : dict.admin.confirmDeleteLocationEmpty.replace('{name}', cityDisplay)
        }
        confirmLabel={dict.admin.deleteLocationBtn}
        loading={deleting}
        onConfirm={async () => {
          setDeleting(true);
          setDeleteError('');
          const res = await deleteLocation(location.slug);
          setDeleting(false);
          setConfirmingDelete(false);
          if (res && !res.ok) {
            setDeleteError(res.error || 'Failed to delete location');
            return;
          }
          navigate('/locations');
        }}
        onCancel={() => setConfirmingDelete(false)}
      />
    </>
  );
}
