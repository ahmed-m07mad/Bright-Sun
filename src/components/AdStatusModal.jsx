import { useEffect, useState } from 'react';
import { addOneDay, useApp } from '../context/AppContext';

export default function AdStatusModal({ ad, onClose }) {
  const { lang, dict, updateAdStatus } = useApp();

  const [isRented, setIsRented] = useState(false);
  const [rentalStart, setRentalStart] = useState('');
  const [rentalEnd, setRentalEnd] = useState('');
  const [availableFrom, setAvailableFrom] = useState('');
  const [campaignNoteEn, setCampaignNoteEn] = useState('');
  const [campaignNoteAr, setCampaignNoteAr] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!ad) return;
    const today = new Date().toISOString().slice(0, 10);
    setIsRented(Boolean(ad.isRented));
    setRentalStart(ad.rentalStart || today);
    setRentalEnd(ad.rentalEnd || '');
    setAvailableFrom(ad.availableFrom || '');
    setCampaignNoteEn(ad.campaignNoteEn || '');
    setCampaignNoteAr(ad.campaignNoteAr || '');
  }, [ad]);

  useEffect(() => {
    if (!ad) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ad, onClose]);

  if (!ad) return null;

  const title = lang === 'ar' ? ad.titleAr : ad.titleEn;

  const handleEndChange = (val) => {
    setRentalEnd(val);
    if (val) {
      setAvailableFrom(addOneDay(val));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    const res = await updateAdStatus(ad.id, {
      isRented,
      rentalStart,
      rentalEnd,
      availableFrom,
      campaignNoteEn,
      campaignNoteAr
    });
    setSaving(false);
    if (res && !res.ok) {
      setErrorMsg(res.error || 'Failed to update status');
      return;
    }
    onClose();
  };

  return (
    <div
      className="modal-backdrop open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="statusModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog modal-dialog--wide">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          &times;
        </button>
        <h2 className="modal-title" id="statusModalTitle">
          {dict.admin.statusModalTitle}
        </h2>
        <p className="admin-modal-subtitle">
          <strong>{ad.code}</strong> — {title}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="editAdStatus">{dict.admin.statusLabel}</label>
            <select
              id="editAdStatus"
              className="form-control"
              value={isRented ? 'rented' : 'available'}
              onChange={(e) => setIsRented(e.target.value === 'rented')}
            >
              <option value="available">{dict.admin.statusAvailable}</option>
              <option value="rented">{dict.admin.statusRented}</option>
            </select>
          </div>

          {isRented && (
            <div className="admin-form-grid-2">
              <div className="form-group">
                <label htmlFor="editRentalStart">{dict.admin.rentalStartLabel}</label>
                <input
                  type="date"
                  id="editRentalStart"
                  className="form-control"
                  value={rentalStart}
                  onChange={(e) => setRentalStart(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="editRentalEnd">{dict.admin.rentalEndLabel}</label>
                <input
                  type="date"
                  id="editRentalEnd"
                  className="form-control"
                  value={rentalEnd}
                  onChange={(e) => handleEndChange(e.target.value)}
                  required
                />
              </div>
              <div className="form-group admin-span-2">
                <label htmlFor="editAvailableFrom">{dict.admin.availableFromLabel}</label>
                <input
                  type="date"
                  id="editAvailableFrom"
                  className="form-control"
                  value={availableFrom}
                  onChange={(e) => setAvailableFrom(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="admin-form-grid-2">
            <div className="form-group">
              <label htmlFor="editNoteEn">{dict.admin.noteEnLabel}</label>
              <input
                type="text"
                id="editNoteEn"
                className="form-control"
                value={campaignNoteEn}
                onChange={(e) => setCampaignNoteEn(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="editNoteAr">{dict.admin.noteArLabel}</label>
              <input
                type="text"
                id="editNoteAr"
                className="form-control"
                value={campaignNoteAr}
                onChange={(e) => setCampaignNoteAr(e.target.value)}
              />
            </div>
          </div>

          {errorMsg && <div className="form-feedback error">{errorMsg}</div>}

          <div className="admin-modal-actions">
            <button type="button" className="btn-ghost" onClick={onClose} disabled={saving}>
              {dict.admin.cancelBtn}
            </button>
            <button type="submit" className="btn-olive" disabled={saving}>
              {saving ? dict.admin.savingBtn : dict.admin.saveChangesBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
