import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdCard from '../components/AdCard';
import { useApp } from '../context/AppContext';
import { INVENTORY } from '../data/inventory';
import { formatAdDate } from '../utils/formatDate';

export default function AdDetailsPage() {
  const { adId } = useParams();
  const { lang, dict } = useApp();

  const ad = useMemo(() => INVENTORY.find((item) => item.id === adId), [adId]);

  const relatedAds = useMemo(() => {
    if (!ad) return [];
    return INVENTORY.filter(
      (item) => item.locationSlug === ad.locationSlug && item.id !== ad.id
    );
  }, [ad]);

  const title = ad ? (lang === 'ar' ? ad.titleAr : ad.titleEn) : '';

  useEffect(() => {
    if (ad) {
      document.title = dict.adDetails.pageTitle.replace('{title}', title);
    } else {
      document.title = dict.adDetails.notFoundTitle;
    }
  }, [ad, title, dict.adDetails]);

  if (!ad) {
    return (
      <section className="section-block">
        <div className="container empty-state-card">
          <h1 className="hero-about-title">{dict.adDetails.notFoundTitle}</h1>
          <p className="what-we-do-copy">{dict.adDetails.notFoundCopy}</p>
          <div style={{ marginTop: 20 }}>
            <Link to="/locations" className="btn-primary-coral">
              {dict.adDetails.browseAllBtn}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const cityDisplay = dict.cities[ad.city] || ad.city;
  const landmark = lang === 'ar' ? ad.landmarkAr : ad.landmarkEn;
  const direction = lang === 'ar' ? ad.directionAr : ad.directionEn;
  const typeDisplay =
    ad.type === 'Billboards' ? dict.search.billboards : dict.search.digitalScreens;
  const formatDisplay =
    ad.format === 'Unipole'
      ? dict.search.unipole
      : ad.format === 'Bridge'
      ? dict.search.bridge
      : dict.search.digital;
  const lightingDisplay = lang === 'ar' ? ad.lightingAr : ad.lightingEn;
  const facesDisplay = lang === 'ar' ? ad.facesAr : ad.facesEn;
  const impressionsDisplay = lang === 'ar' ? ad.impressionsAr : ad.impressionsEn;
  const campaignNote = lang === 'ar' ? ad.campaignNoteAr : ad.campaignNoteEn;

  return (
    <>
      <section className="section-block">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">{dict.locations.breadcrumbHome}</Link>
            <span aria-hidden="true">/</span>
            <Link to="/locations">{dict.locations.breadcrumbLocations}</Link>
            <span aria-hidden="true">/</span>
            <Link to={`/locations/${ad.locationSlug}`}>{cityDisplay}</Link>
            <span aria-hidden="true">/</span>
            <span>{ad.code}</span>
          </nav>

          <div className="ad-detail-hero">
            <div className="ad-detail-media">
              <img src={ad.image} alt={title} />
              <span className="site-card-badge">{typeDisplay}</span>
              <span className={`site-status-badge ${ad.isRented ? 'rented' : 'available'}`}>
                {ad.isRented ? dict.adDetails.statusRented : dict.adDetails.statusAvailable}
              </span>
            </div>

            <div className="ad-detail-summary">
              <span className="ad-code-pill">{ad.code}</span>
              <h1 className="ad-detail-title">{title}</h1>
              <p className="ad-detail-landmark">{landmark}</p>

              <div className={`rental-status-box ${ad.isRented ? 'rented' : 'available'}`}>
                <h2>{dict.adDetails.rentalCardTitle}</h2>
                <div className="rental-status-grid">
                  <div>
                    <span className="rental-label">{dict.adDetails.currentStatusLabel}</span>
                    <strong className={ad.isRented ? 'text-rented' : 'text-available'}>
                      {ad.isRented ? dict.adDetails.statusRented : dict.adDetails.statusAvailable}
                    </strong>
                  </div>

                  {ad.isRented ? (
                    <>
                      <div>
                        <span className="rental-label">{dict.adDetails.rentedFromLabel}</span>
                        <strong>{formatAdDate(ad.rentalStart, lang)}</strong>
                      </div>
                      <div>
                        <span className="rental-label">{dict.adDetails.rentedUntilLabel}</span>
                        <strong>{formatAdDate(ad.rentalEnd, lang)}</strong>
                      </div>
                      <div>
                        <span className="rental-label">{dict.adDetails.nextAvailableLabel}</span>
                        <strong>{formatAdDate(ad.availableFrom, lang)}</strong>
                      </div>
                    </>
                  ) : (
                    <div>
                      <span className="rental-label">{dict.adDetails.nextAvailableLabel}</span>
                      <strong className="text-available">
                        {dict.adDetails.availableImmediate}
                      </strong>
                    </div>
                  )}
                </div>
                <p className="rental-campaign-note">
                  <strong>{dict.adDetails.campaignStatusLabel}:</strong> {campaignNote}
                </p>
              </div>

              <div className="cta-row">
                <Link
                  to={`/contact?site=${encodeURIComponent(`${ad.code} — ${title}`)}`}
                  className="btn-primary-coral"
                >
                  {ad.isRented ? dict.adDetails.prebookBtn : dict.adDetails.bookNowBtn}
                </Link>
                <Link to={`/locations/${ad.locationSlug}`} className="btn-outline-olive">
                  {dict.adDetails.backToLocation.replace('{city}', cityDisplay)}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="specs-panel">
            <h2>{dict.adDetails.specsTitle}</h2>
            <div className="specs-grid">
              <div className="spec-item">
                <span>{dict.adDetails.codeLabel}</span>
                <strong>{ad.code}</strong>
              </div>
              <div className="spec-item">
                <span>{dict.adDetails.cityLabel}</span>
                <strong>{cityDisplay}</strong>
              </div>
              <div className="spec-item">
                <span>{dict.adDetails.landmarkLabel}</span>
                <strong>{landmark}</strong>
              </div>
              <div className="spec-item">
                <span>{dict.adDetails.directionLabel}</span>
                <strong>{direction}</strong>
              </div>
              <div className="spec-item">
                <span>{dict.adDetails.typeLabel}</span>
                <strong>{typeDisplay}</strong>
              </div>
              <div className="spec-item">
                <span>{dict.adDetails.formatLabel}</span>
                <strong>{formatDisplay}</strong>
              </div>
              <div className="spec-item">
                <span>{dict.adDetails.sizeLabel}</span>
                <strong>{ad.size}</strong>
              </div>
              <div className="spec-item">
                <span>{dict.adDetails.facesLabel}</span>
                <strong>{facesDisplay}</strong>
              </div>
              <div className="spec-item">
                <span>{dict.adDetails.lightingLabel}</span>
                <strong>{lightingDisplay}</strong>
              </div>
              <div className="spec-item">
                <span>{dict.adDetails.impressionsLabel}</span>
                <strong>{impressionsDisplay}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {relatedAds.length > 0 && (
        <section className="section-block">
          <div className="container">
            <h2 className="section-heading">
              {dict.adDetails.otherAdsHeading.replace('{city}', cityDisplay)}
            </h2>
            <div className="results-grid">
              {relatedAds.map((item) => (
                <AdCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
