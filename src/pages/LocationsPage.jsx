import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LocationModal from '../components/LocationModal';
import { useApp } from '../context/AppContext';

export default function LocationsPage() {
  const { lang, dict, inventory, locations, isAdmin } = useApp();
  const [addingLocation, setAddingLocation] = useState(false);

  useEffect(() => {
    document.title = dict.locations.directoryPageTitle;
  }, [dict.locations.directoryPageTitle]);

  return (
    <>
      <section className="section-block">
        <div className="container">
          <div className="location-page-header">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link to="/">{dict.locations.breadcrumbHome}</Link>
              <span aria-hidden="true">/</span>
              <span>{dict.locations.breadcrumbLocations}</span>
            </nav>
            <h1 className="section-heading">{dict.locations.directoryTitle}</h1>
            <p className="what-we-do-copy">{dict.locations.directorySubtitle}</p>
            {isAdmin && (
              <div style={{ marginTop: 18 }}>
                <button
                  type="button"
                  className="btn-primary-coral"
                  onClick={() => setAddingLocation(true)}
                >
                  {dict.admin.addLocationBtn}
                </button>
              </div>
            )}
          </div>

          {locations.length === 0 ? (
            <div className="empty-state-card">
              <p>{dict.locations.noLocationsYet}</p>
            </div>
          ) : (
            <div className="locations-directory-grid">
              {locations.map((loc) => {
                const cityDisplay = lang === 'ar' ? loc.nameAr : loc.nameEn;
                const desc = lang === 'ar' ? loc.descAr : loc.descEn;
                const ads = inventory.filter((item) => item.locationSlug === loc.slug);
                const availableCount = ads.filter((item) => !item.isRented).length;

                return (
                  <Link
                    key={loc.slug}
                    to={`/locations/${loc.slug}`}
                    className="location-directory-card"
                  >
                    <div className="location-directory-thumb">
                      <img src={loc.image} alt={cityDisplay} />
                      <span className="site-status-badge available">
                        {dict.locations.availableCountBadge.replace('{count}', String(availableCount))}
                      </span>
                    </div>
                    <div className="location-directory-body">
                      <h3>{cityDisplay}</h3>
                      <p>{desc}</p>
                      <span className="location-directory-cta">
                        {dict.locations.exploreLocation.replace('{count}', String(ads.length))}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <LocationModal
        isOpen={addingLocation}
        location={null}
        onClose={() => setAddingLocation(false)}
      />
    </>
  );
}
