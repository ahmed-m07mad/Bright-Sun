import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AdStatusModal from '../components/AdStatusModal';
import ConfirmModal from '../components/ConfirmModal';
import LocationModal from '../components/LocationModal';
import { ADMIN_CREDENTIALS, addOneDay, useApp } from '../context/AppContext';
import { DEFAULT_AD_IMAGES } from '../data/inventory';
import { formatAdDate } from '../utils/formatDate';

const LIGHTING_AR_MAP = {
  'Frontlit LED': 'إضاءة أمامية LED',
  Backlit: 'إضاءة خلفية',
  'Full HD LED': 'Full HD LED'
};

export default function AdminPage() {
  const {
    lang,
    dict,
    inventory,
    locations,
    getLocationDisplay,
    isSupabaseConfigured,
    isAdmin,
    adminLogin,
    adminLogout,
    addAd,
    deleteAd,
    deleteLocation
  } = useApp();

  const [searchParams] = useSearchParams();
  const initialCityParam = searchParams.get('city');
  const initialAddParam = searchParams.get('add') === '1';

  // Login form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Dashboard UI state
  const [activeTab, setActiveTab] = useState('ads'); // 'ads' | 'locations'
  const [showAddForm, setShowAddForm] = useState(initialAddParam);
  const [filterCity, setFilterCity] = useState(initialCityParam || '');
  const [editingAd, setEditingAd] = useState(null);
  const [locationModalState, setLocationModalState] = useState({ open: false, location: null });
  const [confirmState, setConfirmState] = useState(null); // { type: 'ad'|'location', item, name, adCount }
  const [deleting, setDeleting] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [actionError, setActionError] = useState('');

  // Add Ad form state
  const [selectedSlug, setSelectedSlug] = useState('');
  const [code, setCode] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [landmarkEn, setLandmarkEn] = useState('');
  const [landmarkAr, setLandmarkAr] = useState('');
  const [directionEn, setDirectionEn] = useState('');
  const [directionAr, setDirectionAr] = useState('');
  const [type, setType] = useState('Billboards');
  const [format, setFormat] = useState('Unipole');
  const [lightingEn, setLightingEn] = useState('Frontlit LED');
  const [size, setSize] = useState('14m × 5m');
  const [facesEn, setFacesEn] = useState('Double-Sided');
  const [facesAr, setFacesAr] = useState('وجهان');
  const [impressionsEn, setImpressionsEn] = useState('220K daily views');
  const [impressionsAr, setImpressionsAr] = useState('220 ألف مشاهدة يوميًا');
  const [imageKey, setImageKey] = useState('day');
  const [initialStatus, setInitialStatus] = useState('available');
  const [rentalStart, setRentalStart] = useState('');
  const [rentalEnd, setRentalEnd] = useState('');

  useEffect(() => {
    document.title = isAdmin ? dict.admin.panelPageTitle : dict.admin.loginPageTitle;
  }, [isAdmin, dict.admin.panelPageTitle, dict.admin.loginPageTitle]);

  useEffect(() => {
    if (locations.length === 0) return;
    if (initialCityParam) {
      const matched = locations.find(
        (l) => l.city === initialCityParam || l.slug === initialCityParam
      );
      if (matched) {
        setSelectedSlug(matched.slug);
        setFilterCity(matched.city);
        return;
      }
    }
    if (!selectedSlug || !locations.some((l) => l.slug === selectedSlug)) {
      setSelectedSlug(locations[0].slug);
    }
  }, [locations, initialCityParam, selectedSlug]);

  const filteredAds = useMemo(() => {
    if (!filterCity) return inventory;
    return inventory.filter(
      (item) => item.city === filterCity || item.locationSlug === filterCity
    );
  }, [inventory, filterCity]);

  const availableCount = useMemo(
    () => inventory.filter((item) => !item.isRented).length,
    [inventory]
  );
  const rentedCount = inventory.length - availableCount;

  const handleLogin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setLoginError('');
    const res = await adminLogin(username, password);
    setSubmitting(false);
    if (!res?.ok) {
      setLoginError(res?.error || dict.admin.loginError);
      return;
    }
    setUsername('');
    setPassword('');
  };

  const handleCreateAd = async (e) => {
    e.preventDefault();
    const targetLoc = locations.find((l) => l.slug === selectedSlug) || locations[0];
    if (!targetLoc) return;

    setSubmitting(true);
    setActionError('');
    const fallbackTitle = titleAr.trim() || titleEn.trim();
    const finalTitleEn = titleEn.trim() || fallbackTitle;
    const finalTitleAr = titleAr.trim() || fallbackTitle;
    const finalLandmarkEn = landmarkEn.trim() || landmarkAr.trim() || targetLoc.nameEn;
    const finalLandmarkAr = landmarkAr.trim() || landmarkEn.trim() || targetLoc.nameAr;
    const finalDirectionEn = directionEn.trim() || directionAr.trim() || 'Main Highway Axis';
    const finalDirectionAr = directionAr.trim() || directionEn.trim() || 'المحور الرئيسي';

    const slug = targetLoc.slug;
    const id = `${slug}-${Date.now()}`;
    const generatedCode =
      code.trim() || `BS-${slug.slice(0, 2).toUpperCase()}-${String(Date.now()).slice(-3)}`;

    const isRented = initialStatus === 'rented';
    const newAd = {
      id,
      code: generatedCode,
      city: targetLoc.city,
      locationSlug: slug,
      titleEn: finalTitleEn,
      titleAr: finalTitleAr,
      landmarkEn: finalLandmarkEn,
      landmarkAr: finalLandmarkAr,
      directionEn: finalDirectionEn,
      directionAr: finalDirectionAr,
      type,
      format,
      lightingEn,
      lightingAr: LIGHTING_AR_MAP[lightingEn] || lightingEn,
      size: size.trim() || '14m × 5m',
      facesEn: facesEn.trim() || 'Double-Sided',
      facesAr: facesAr.trim() || 'وجهان',
      impressionsEn: impressionsEn.trim() || '200K daily views',
      impressionsAr: impressionsAr.trim() || '200 ألف مشاهدة يوميًا',
      isRented,
      rentalStart: isRented ? rentalStart : null,
      rentalEnd: isRented ? rentalEnd : null,
      availableFrom: isRented ? addOneDay(rentalEnd) : null,
      campaignNoteEn: isRented
        ? 'Currently rented — Active campaign'
        : 'Available immediately for new campaign booking',
      campaignNoteAr: isRented
        ? 'مؤجر حاليًا — حملة إعلانية نشطة'
        : 'متاح فورًا لحجز حملة إعلانية جديدة',
      imageKey,
      image: DEFAULT_AD_IMAGES[imageKey] || DEFAULT_AD_IMAGES.day
    };

    const res = await addAd(newAd);
    setSubmitting(false);
    if (res && !res.ok) {
      setActionError(res.error || 'Failed to add ad');
      return;
    }
    setAddedFeedback(true);
    setCode('');
    setTitleEn('');
    setTitleAr('');
    setLandmarkEn('');
    setLandmarkAr('');
    setDirectionEn('');
    setDirectionAr('');
    setRentalStart('');
    setRentalEnd('');
    setInitialStatus('available');
  };

  const handleDeleteAd = (ad) => {
    const title = lang === 'ar' ? ad.titleAr : ad.titleEn;
    setConfirmState({ type: 'ad', item: ad, name: title });
  };

  const handleDeleteLocation = (loc) => {
    const adCount = inventory.filter((item) => item.locationSlug === loc.slug).length;
    const name = lang === 'ar' ? loc.nameAr : loc.nameEn;
    setConfirmState({ type: 'location', item: loc, name, adCount });
  };

  const executeConfirmDelete = async () => {
    if (!confirmState) return;
    setDeleting(true);
    setActionError('');
    const res =
      confirmState.type === 'ad'
        ? await deleteAd(confirmState.item.id)
        : await deleteLocation(confirmState.item.slug);
    setDeleting(false);
    setConfirmState(null);
    if (res && !res.ok) {
      setActionError(res.error || 'Delete failed');
    }
  };

  if (!isAdmin) {
    return (
      <section className="section-block">
        <div className="container">
          <div className="admin-login-card">
            <span className="ad-code-pill">{dict.admin.adminBadge}</span>
            <h1 className="modal-title">{dict.admin.loginHeading}</h1>
            <p className="admin-login-copy">{dict.admin.loginSubtitle}</p>

            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label htmlFor="adminUsername">{dict.admin.usernameLabel}</label>
                <input
                  type="text"
                  id="adminUsername"
                  className="form-control"
                  placeholder={dict.admin.usernamePlaceholder}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="adminPassword">{dict.admin.passwordLabel}</label>
                <input
                  type="password"
                  id="adminPassword"
                  className="form-control"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              {loginError && <div className="form-feedback error">{loginError}</div>}
              <button
                type="submit"
                className="modal-submit"
                style={{ marginTop: 12 }}
                disabled={submitting}
              >
                {submitting ? dict.admin.savingBtn : dict.admin.loginBtn}
              </button>
            </form>

            {isSupabaseConfigured ? (
              <div className="admin-demo-box">
                <strong>{dict.admin.dbConnectedBadge}</strong>
                <span>{dict.admin.dbConnectedCopy}</span>
              </div>
            ) : (
              <div className="admin-demo-box">
                <strong>{dict.admin.demoHintTitle}</strong>
                <code>
                  {ADMIN_CREDENTIALS.username} / {ADMIN_CREDENTIALS.password}
                </code>
                <span>{dict.admin.demoHintCopy}</span>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section-block">
      <div className="container">
        <div className="admin-header-bar">
          <div>
            <span className="ad-code-pill">{dict.admin.adminBadge}</span>
            <h1 className="hero-about-title">{dict.admin.panelHeading}</h1>
            <p className="hero-about-subtitle">{dict.admin.panelSubtitle}</p>
          </div>
          <div className="admin-header-actions">
            <button
              type="button"
              className="btn-primary-coral"
              onClick={() => {
                setActiveTab('ads');
                setShowAddForm((prev) => !prev);
                setAddedFeedback(false);
              }}
            >
              {showAddForm && activeTab === 'ads'
                ? dict.admin.closeFormBtn
                : dict.admin.addNewBtn}
            </button>
            <button
              type="button"
              className="btn-olive"
              onClick={() => setLocationModalState({ open: true, location: null })}
            >
              {dict.admin.addLocationBtn}
            </button>
            <button type="button" className="btn-outline-olive" onClick={adminLogout}>
              {dict.admin.logoutBtn}
            </button>
          </div>
        </div>

        <div className="stats-strip stats-strip--3">
          <div className="stat-card">
            <strong>{inventory.length}</strong>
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

        <div className="location-filter-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'ads'}
            className={`location-tab-btn ${activeTab === 'ads' ? 'active' : ''}`}
            onClick={() => setActiveTab('ads')}
          >
            {dict.admin.tabAds} ({inventory.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'locations'}
            className={`location-tab-btn ${activeTab === 'locations' ? 'active' : ''}`}
            onClick={() => setActiveTab('locations')}
          >
            {dict.admin.tabLocations} ({locations.length})
          </button>
        </div>

        {actionError && (
          <div className="form-feedback error" style={{ marginBottom: 16 }}>
            {actionError}
          </div>
        )}

        {activeTab === 'ads' ? (
          <>
            {showAddForm && (
              <div className="admin-add-card">
                <h2 className="modal-title">{dict.admin.addFormTitle}</h2>
                <form onSubmit={handleCreateAd}>
                  <div className="admin-form-grid-2">
                    <div className="form-group">
                      <label htmlFor="addCity">{dict.admin.cityLabel}</label>
                      <div className="admin-inline-field">
                        <select
                          id="addCity"
                          className="form-control"
                          value={selectedSlug}
                          onChange={(e) => setSelectedSlug(e.target.value)}
                        >
                          {locations.map((loc) => (
                            <option key={loc.slug} value={loc.slug}>
                              {lang === 'ar' ? loc.nameAr : loc.nameEn}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="btn-ghost"
                          onClick={() => setLocationModalState({ open: true, location: null })}
                        >
                          {dict.admin.addLocationBtn}
                        </button>
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="addCode">{dict.admin.codeLabel}</label>
                      <input
                        type="text"
                        id="addCode"
                        className="form-control"
                        placeholder="BS-SZ-104"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="addTitleAr">{dict.admin.titleArLabel}</label>
                      <input
                        type="text"
                        id="addTitleAr"
                        className="form-control"
                        value={titleAr}
                        onChange={(e) => setTitleAr(e.target.value)}
                        required={!titleEn.trim()}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="addTitleEn">{dict.admin.titleEnLabel}</label>
                      <input
                        type="text"
                        id="addTitleEn"
                        className="form-control"
                        value={titleEn}
                        onChange={(e) => setTitleEn(e.target.value)}
                        required={!titleAr.trim()}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="addLandmarkAr">{dict.admin.landmarkArLabel}</label>
                      <input
                        type="text"
                        id="addLandmarkAr"
                        className="form-control"
                        value={landmarkAr}
                        onChange={(e) => setLandmarkAr(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="addLandmarkEn">{dict.admin.landmarkEnLabel}</label>
                      <input
                        type="text"
                        id="addLandmarkEn"
                        className="form-control"
                        value={landmarkEn}
                        onChange={(e) => setLandmarkEn(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="addDirectionAr">{dict.admin.directionArLabel}</label>
                      <input
                        type="text"
                        id="addDirectionAr"
                        className="form-control"
                        value={directionAr}
                        onChange={(e) => setDirectionAr(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="addDirectionEn">{dict.admin.directionEnLabel}</label>
                      <input
                        type="text"
                        id="addDirectionEn"
                        className="form-control"
                        value={directionEn}
                        onChange={(e) => setDirectionEn(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="addType">{dict.admin.typeLabel}</label>
                      <select
                        id="addType"
                        className="form-control"
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                      >
                        <option value="Billboards">{dict.search.billboards}</option>
                        <option value="Digital Screens">{dict.search.digitalScreens}</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="addFormat">{dict.admin.formatLabel}</label>
                      <select
                        id="addFormat"
                        className="form-control"
                        value={format}
                        onChange={(e) => setFormat(e.target.value)}
                      >
                        <option value="Unipole">{dict.search.unipole}</option>
                        <option value="Bridge">{dict.search.bridge}</option>
                        <option value="Digital">{dict.search.digital}</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="addLighting">{dict.admin.lightingLabel}</label>
                      <select
                        id="addLighting"
                        className="form-control"
                        value={lightingEn}
                        onChange={(e) => setLightingEn(e.target.value)}
                      >
                        <option value="Frontlit LED">{dict.search.frontlit}</option>
                        <option value="Backlit">{dict.search.backlit}</option>
                        <option value="Full HD LED">{dict.search.fullHd}</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="addSize">{dict.admin.sizeLabel}</label>
                      <input
                        type="text"
                        id="addSize"
                        className="form-control"
                        value={size}
                        onChange={(e) => setSize(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="addFacesAr">{dict.admin.facesArLabel}</label>
                      <input
                        type="text"
                        id="addFacesAr"
                        className="form-control"
                        value={facesAr}
                        onChange={(e) => setFacesAr(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="addFacesEn">{dict.admin.facesEnLabel}</label>
                      <input
                        type="text"
                        id="addFacesEn"
                        className="form-control"
                        value={facesEn}
                        onChange={(e) => setFacesEn(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="addImpAr">{dict.admin.impressionsArLabel}</label>
                      <input
                        type="text"
                        id="addImpAr"
                        className="form-control"
                        value={impressionsAr}
                        onChange={(e) => setImpressionsAr(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="addImpEn">{dict.admin.impressionsEnLabel}</label>
                      <input
                        type="text"
                        id="addImpEn"
                        className="form-control"
                        value={impressionsEn}
                        onChange={(e) => setImpressionsEn(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="addImage">{dict.admin.imageLabel}</label>
                      <select
                        id="addImage"
                        className="form-control"
                        value={imageKey}
                        onChange={(e) => setImageKey(e.target.value)}
                      >
                        <option value="day">{dict.admin.imageDay}</option>
                        <option value="night">{dict.admin.imageNight}</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="addStatus">{dict.admin.initialStatusLabel}</label>
                      <select
                        id="addStatus"
                        className="form-control"
                        value={initialStatus}
                        onChange={(e) => setInitialStatus(e.target.value)}
                      >
                        <option value="available">{dict.admin.statusAvailable}</option>
                        <option value="rented">{dict.admin.statusRented}</option>
                      </select>
                    </div>

                    {initialStatus === 'rented' && (
                      <>
                        <div className="form-group">
                          <label htmlFor="addStart">{dict.admin.rentalStartLabel}</label>
                          <input
                            type="date"
                            id="addStart"
                            className="form-control"
                            value={rentalStart}
                            onChange={(e) => setRentalStart(e.target.value)}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="addEnd">{dict.admin.rentalEndLabel}</label>
                          <input
                            type="date"
                            id="addEnd"
                            className="form-control"
                            value={rentalEnd}
                            onChange={(e) => setRentalEnd(e.target.value)}
                            required
                          />
                        </div>
                      </>
                    )}
                  </div>

                  <button type="submit" className="btn-primary-coral" disabled={submitting}>
                    {submitting ? dict.admin.savingBtn : dict.admin.createBtn}
                  </button>
                  {addedFeedback && (
                    <div className="form-feedback success">{dict.admin.adAddedMsg}</div>
                  )}
                </form>
              </div>
            )}

            <div className="admin-toolbar">
              <div className="admin-filter-wrap">
                <label htmlFor="adminCityFilter">{dict.admin.filterLocationLabel}</label>
                <select
                  id="adminCityFilter"
                  className="form-control"
                  value={filterCity}
                  onChange={(e) => setFilterCity(e.target.value)}
                >
                  <option value="">{dict.admin.allLocations}</option>
                  {locations.map((loc) => (
                    <option key={loc.slug} value={loc.city}>
                      {lang === 'ar' ? loc.nameAr : loc.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="admin-list">
              {filteredAds.map((item) => {
                const title = lang === 'ar' ? item.titleAr : item.titleEn;
                const cityDisplay = getLocationDisplay(item.locationSlug || item.city);
                return (
                  <div key={item.id} className="admin-item-row">
                    <div className="admin-item-info">
                      <div className="admin-item-top">
                        <span className="ad-code-pill">{item.code}</span>
                        <span
                          className={`admin-status-chip ${item.isRented ? 'rented' : 'available'}`}
                        >
                          {item.isRented
                            ? dict.adDetails.shortRented
                            : dict.adDetails.shortAvailable}
                        </span>
                        <span className="admin-item-city">{cityDisplay}</span>
                      </div>
                      <h3>
                        <Link to={`/ads/${item.id}`}>{title}</Link>
                      </h3>
                      <p className="admin-item-meta">
                        {item.size} •{' '}
                        {item.isRented
                          ? `${formatAdDate(item.rentalStart, lang)} — ${formatAdDate(
                              item.rentalEnd,
                              lang
                            )}`
                          : dict.adDetails.availableImmediate}
                      </p>
                    </div>

                    <div className="admin-item-actions">
                      <button
                        type="button"
                        className="btn-olive"
                        onClick={() => setEditingAd(item)}
                      >
                        {dict.admin.editStatusBtn}
                      </button>
                      <button
                        type="button"
                        className="btn-danger-outline"
                        onClick={() => handleDeleteAd(item)}
                      >
                        {dict.admin.deleteBtn}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="admin-list">
            {locations.map((loc) => {
              const name = lang === 'ar' ? loc.nameAr : loc.nameEn;
              const desc = lang === 'ar' ? loc.descAr : loc.descEn;
              const adCount = inventory.filter((item) => item.locationSlug === loc.slug).length;

              return (
                <div key={loc.slug} className="admin-item-row">
                  <div className="admin-item-info">
                    <div className="admin-item-top">
                      <span className="ad-code-pill">{loc.slug}</span>
                      <span className="admin-status-chip available">
                        {adCount} {dict.locations.totalAdsLabel}
                      </span>
                    </div>
                    <h3>
                      <Link to={`/locations/${loc.slug}`}>{name}</Link>
                    </h3>
                    <p className="admin-item-meta">{desc}</p>
                  </div>

                  <div className="admin-item-actions">
                    <button
                      type="button"
                      className="btn-olive"
                      onClick={() => setLocationModalState({ open: true, location: loc })}
                    >
                      {dict.admin.editLocationBtn}
                    </button>
                    <button
                      type="button"
                      className="btn-danger-outline"
                      onClick={() => handleDeleteLocation(loc)}
                    >
                      {dict.admin.deleteBtn}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AdStatusModal ad={editingAd} onClose={() => setEditingAd(null)} />
      <LocationModal
        isOpen={locationModalState.open}
        location={locationModalState.location}
        onClose={() => setLocationModalState({ open: false, location: null })}
      />
      <ConfirmModal
        isOpen={Boolean(confirmState)}
        title={
          confirmState?.type === 'ad'
            ? dict.admin.confirmDeleteTitle
            : dict.admin.confirmDeleteLocationTitle
        }
        message={
          confirmState?.type === 'ad'
            ? dict.admin.confirmDelete
            : confirmState?.adCount > 0
            ? dict.admin.confirmDeleteLocation
                .replace('{name}', confirmState.name)
                .replace('{count}', String(confirmState.adCount))
            : dict.admin.confirmDeleteLocationEmpty.replace('{name}', confirmState?.name || '')
        }
        confirmLabel={
          confirmState?.type === 'ad' ? dict.admin.deleteBtn : dict.admin.deleteLocationBtn
        }
        loading={deleting}
        onConfirm={executeConfirmDelete}
        onCancel={() => setConfirmState(null)}
      />
    </section>
  );
}
