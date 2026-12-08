import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AdCard from '../components/AdCard';
import AdStatusModal from '../components/AdStatusModal';
import ConfirmModal from '../components/ConfirmModal';
import { useApp } from '../context/AppContext';
import { formatAdDate } from '../utils/formatDate';

export default function AdDetailsPage() {
  const { adId } = useParams();
  const navigate = useNavigate();
  const { lang, dict, inventory, getLocationDisplay, isAdmin, deleteAd } = useApp();
  const [editingStatus, setEditingStatus] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const ad = useMemo(() => inventory.find((item) => item.id === adId), [inventory, adId]);

  const relatedAds = useMemo(() => {
    if (!ad) return [];
    return inventory.filter(
      (item) => item.locationSlug === ad.locationSlug && item.id !== ad.id
    );
  }, [inventory, ad]);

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

  const cityDisplay = ad ? getLocationDisplay(ad.locationSlug || ad.city) : '';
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

              {isAdmin && (
                <div className="ad-detail-admin-bar">
                  <button
                    type="button"
                    className="btn-olive"
                    onClick={() => setEditingStatus(true)}
                  >
                    {dict.admin.editStatusBtn}
                  </button>
                  <button
                    type="button"
                    className="btn-danger-outline"
                    onClick={() => setConfirmingDelete(true)}
                  >
                    {dict.admin.deleteBtn}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <AdStatusModal ad={editingStatus ? ad : null} onClose={() => setEditingStatus(false)} />
      <ConfirmModal
        isOpen={confirmingDelete}
        title={dict.admin.confirmDeleteTitle}
        message={dict.admin.confirmDelete}
        loading={deleting}
        onConfirm={async () => {
          setDeleting(true);
          const slug = ad.locationSlug;
          const res = await deleteAd(ad.id);
          setDeleting(false);
          setConfirmingDelete(false);
          if (!res || res.ok) {
            navigate(`/locations/${slug}`);
          }
        }}
        onCancel={() => setConfirmingDelete(false)}
      />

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
