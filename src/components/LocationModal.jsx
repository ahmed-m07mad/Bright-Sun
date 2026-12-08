import { useEffect, useState } from 'react';
import { slugifyLocation, useApp } from '../context/AppContext';

export default function LocationModal({ isOpen, location, onClose }) {
  const { dict, locations, addLocation, updateLocation } = useApp();

  const [nameEn, setNameEn] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descAr, setDescAr] = useState('');
  const [imageKey, setImageKey] = useState('day');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isEdit = Boolean(location);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    if (location) {
      setNameEn(location.nameEn || location.city || '');
      setNameAr(location.nameAr || '');
      setDescEn(location.descEn || '');
      setDescAr(location.descAr || '');
      setImageKey(location.imageKey || 'day');
    } else {
      setNameEn('');
      setNameAr('');
      setDescEn('');
      setDescAr('');
      setImageKey('day');
    }
  }, [isOpen, location]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');

    const fallbackName = nameEn.trim() || nameAr.trim();
    const finalNameEn = nameEn.trim() || fallbackName;
    const finalNameAr = nameAr.trim() || fallbackName;
    const finalDescEn = descEn.trim() || descAr.trim();
    const finalDescAr = descAr.trim() || descEn.trim();

    let res;
    if (isEdit) {
      res = await updateLocation(location.slug, {
        nameEn: finalNameEn,
        nameAr: finalNameAr,
        descEn: finalDescEn,
        descAr: finalDescAr,
        imageKey
      });
    } else {
      let baseSlug = slugifyLocation(finalNameEn);
      if (locations.some((l) => l.slug === baseSlug)) {
        baseSlug = `${baseSlug}-${String(Date.now()).slice(-4)}`;
      }
      res = await addLocation({
        slug: baseSlug,
        city: finalNameEn,
        nameEn: finalNameEn,
        nameAr: finalNameAr,
        descEn: finalDescEn,
        descAr: finalDescAr,
        imageKey
      });
    }

    setSaving(false);
    if (res && !res.ok) {
      setErrorMsg(res.error || 'Failed to save location');
      return;
    }
    onClose();
  };

  return (
    <div
      className="modal-backdrop open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="locationModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog modal-dialog--wide">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          &times;
        </button>
        <h2 className="modal-title" id="locationModalTitle">
          {isEdit ? dict.admin.editLocationModalTitle : dict.admin.addLocationModalTitle}
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="admin-form-grid-2">
            <div className="form-group">
              <label htmlFor="locNameAr">{dict.admin.locNameArLabel}</label>
              <input
                type="text"
                id="locNameAr"
                className="form-control"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                required={!nameEn.trim()}
              />
            </div>

            <div className="form-group">
              <label htmlFor="locNameEn">{dict.admin.locNameEnLabel}</label>
              <input
                type="text"
                id="locNameEn"
                className="form-control"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                required={!nameAr.trim()}
              />
            </div>

            <div className="form-group">
              <label htmlFor="locDescAr">{dict.admin.locDescArLabel}</label>
              <textarea
                id="locDescAr"
                className="form-control"
                value={descAr}
                onChange={(e) => setDescAr(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="locDescEn">{dict.admin.locDescEnLabel}</label>
              <textarea
                id="locDescEn"
                className="form-control"
                value={descEn}
                onChange={(e) => setDescEn(e.target.value)}
              />
            </div>

            <div className="form-group admin-span-2">
              <label htmlFor="locImageKey">{dict.admin.locImageLabel}</label>
              <select
                id="locImageKey"
                className="form-control"
                value={imageKey}
                onChange={(e) => setImageKey(e.target.value)}
              >
                <option value="day">{dict.admin.imageDay}</option>
                <option value="night">{dict.admin.imageNight}</option>
              </select>
            </div>
          </div>

          {errorMsg && <div className="form-feedback error">{errorMsg}</div>}

          <div className="admin-modal-actions">
            <button type="button" className="btn-ghost" onClick={onClose} disabled={saving}>
              {dict.admin.cancelBtn}
            </button>
            <button type="submit" className="btn-olive" disabled={saving}>
              {saving
                ? dict.admin.savingBtn
                : isEdit
                ? dict.admin.saveLocationBtn
                : dict.admin.createLocationBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
