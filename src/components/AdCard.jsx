import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatAdDate } from '../utils/formatDate';
import AdStatusModal from './AdStatusModal';
import ConfirmModal from './ConfirmModal';

export default function AdCard({ item, onNavigate }) {
  const { lang, dict, getLocationDisplay, isAdmin, deleteAd } = useApp();
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const title = lang === 'ar' ? item.titleAr : item.titleEn;
  const cityDisplay = getLocationDisplay(item.locationSlug || item.city);
  const typeDisplay =
    item.type === 'Billboards' ? dict.search.billboards : dict.search.digitalScreens;
  const lightingDisplay = lang === 'ar' ? item.lightingAr : item.lightingEn;
  const impressionsDisplay = lang === 'ar' ? item.impressionsAr : item.impressionsEn;
  const statusLabel = item.isRented ? dict.adDetails.shortRented : dict.adDetails.shortAvailable;

  const handleDelete = async () => {
    setDeleting(true);
    await deleteAd(item.id);
    setDeleting(false);
    setConfirmingDelete(false);
  };

  return (
    <>
      <article className="site-card">
        <Link to={`/ads/${item.id}`} className="site-card-thumb" onClick={onNavigate}>
          <img src={item.image} alt={title} />
          <span className="site-card-badge">{typeDisplay}</span>
          <span className={`site-status-badge ${item.isRented ? 'rented' : 'available'}`}>
            {statusLabel}
          </span>
        </Link>
        <div className="site-card-body">
          <h4>
            <Link to={`/ads/${item.id}`} onClick={onNavigate}>
              {title}
            </Link>
          </h4>
          <p className="site-card-meta">
            {cityDisplay} • {item.size} • {lightingDisplay}
          </p>
          <p className={`site-card-rental ${item.isRented ? 'is-rented' : 'is-available'}`}>
            {item.isRented
              ? `${formatAdDate(item.rentalStart, lang)} — ${formatAdDate(item.rentalEnd, lang)}`
              : dict.adDetails.availableImmediate}
          </p>
          <div className="site-card-footer">
            <span>{impressionsDisplay}</span>
            <div className="site-card-actions">
              <Link to={`/ads/${item.id}`} className="site-details-link" onClick={onNavigate}>
                {dict.search.viewDetails}
              </Link>
              <Link to={`/contact?site=${encodeURIComponent(title)}`} onClick={onNavigate}>
                {dict.search.bookSite}
              </Link>
            </div>
          </div>

          {isAdmin && (
            <div className="site-card-admin-bar">
              <button
                type="button"
                className="btn-admin-mini"
                onClick={() => setEditing(true)}
              >
                {dict.admin.editStatusBtn}
              </button>
              <button
                type="button"
                className="btn-admin-mini btn-admin-mini--danger"
                onClick={() => setConfirmingDelete(true)}
              >
                {dict.admin.deleteBtn}
              </button>
            </div>
          )}
        </div>
      </article>

      <AdStatusModal ad={editing ? item : null} onClose={() => setEditing(false)} />
      <ConfirmModal
        isOpen={confirmingDelete}
        title={dict.admin.confirmDeleteTitle}
        message={dict.admin.confirmDelete}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmingDelete(false)}
      />
    </>
  );
}
