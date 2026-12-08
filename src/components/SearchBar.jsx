import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import AdCard from './AdCard';

export default function SearchBar() {
  const {
    lang,
    dict,
    inventory,
    locations,
    getLocationDisplay,
    city,
    setCity,
    type,
    setType,
    lighting,
    setLighting,
    format,
    setFormat,
    status,
    setStatus,
    resultsVisible,
    filterPanelOpen,
    setFilterPanelOpen,
    resultsRef,
    triggerSearch,
    resetFilters,
    closeResults
  } = useApp();

  const [searchParams] = useSearchParams();

  useEffect(() => {
    const cityParam = searchParams.get('city');
    const typeParam = searchParams.get('type');
    if (cityParam || typeParam) {
      triggerSearch({
        nextCity: cityParam ?? undefined,
        nextType: typeParam ?? undefined,
        shouldScroll: false
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const matches = useMemo(() => {
    return inventory.filter((item) => {
      if (city && item.city !== city) return false;
      if (type && item.type !== type) return false;
      if (lighting && !item.lightingEn.toLowerCase().includes(lighting.toLowerCase())) {
        return false;
      }
      if (format && item.format !== format) return false;
      if (status === 'Available' && item.isRented) return false;
      if (status === 'Rented' && !item.isRented) return false;
      return true;
    });
  }, [inventory, city, type, lighting, format, status]);

  const resultsTitle = useMemo(() => {
    if (matches.length === 0) {
      return dict.search.noMatches;
    }
    const baseCount =
      matches.length === 1
        ? dict.search.foundOne
        : dict.search.foundMany.replace('{count}', String(matches.length));
    const typeLabel =
      type === 'Billboards'
        ? dict.search.billboards
        : type === 'Digital Screens'
        ? dict.search.digitalScreens
        : '';
    const cityLabel = city ? dict.search.inCity.replace('{city}', getLocationDisplay(city)) : '';
    return [baseCount, typeLabel, cityLabel].filter(Boolean).join(' ');
  }, [matches.length, type, city, dict, getLocationDisplay]);

  const handleSubmit = (e) => {
    e.preventDefault();
    triggerSearch({ shouldScroll: true });
  };

  const handleApplyFilters = () => {
    setFilterPanelOpen(false);
    triggerSearch({ shouldScroll: true });
  };

  return (
    <>
      <section className="search-bar-wrap" aria-label="Search Outdoor Advertising Sites">
        <div className="search-bar-inner">
          <form className="search-form" onSubmit={handleSubmit}>
            <div className="search-field">
              <select
                id="searchCity"
                className="search-select"
                aria-label="Location - City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              >
                <option value="">{dict.search.cityPlaceholder}</option>
                {locations.map((loc) => (
                  <option key={loc.slug} value={loc.city}>
                    {lang === 'ar' ? loc.nameAr : loc.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="search-field search-field--type">
              <select
                id="searchType"
                className="search-select"
                aria-label="Advertising Type"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="">{dict.search.typePlaceholder}</option>
                <option value="Billboards">{dict.search.billboards}</option>
                <option value="Digital Screens">{dict.search.digitalScreens}</option>
              </select>
            </div>

            <button
              type="button"
              className={`filter-toggle-btn ${filterPanelOpen ? 'active' : ''}`}
              title={dict.search.filterTitle}
              aria-label="Toggle advanced filters"
              aria-expanded={filterPanelOpen}
              onClick={() => setFilterPanelOpen((prev) => !prev)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="17" x2="20" y2="17" />
                <circle cx="9" cy="7" r="2.2" fill="#ffffff" />
                <circle cx="15" cy="17" r="2.2" fill="#ffffff" />
              </svg>
            </button>

            <button type="submit" className="search-submit-btn">
              {dict.search.searchBtn}
            </button>
          </form>

          <div className={`filter-panel ${filterPanelOpen ? 'open' : ''}`}>
            <div className="filter-grid">
              <div className="filter-group">
                <label htmlFor="filterLighting">{dict.search.lightingLabel}</label>
                <select
                  id="filterLighting"
                  className="search-select"
                  value={lighting}
                  onChange={(e) => setLighting(e.target.value)}
                >
                  <option value="">{dict.search.anyLighting}</option>
                  <option value="Frontlit LED">{dict.search.frontlit}</option>
                  <option value="Backlit">{dict.search.backlit}</option>
                  <option value="Full HD LED">{dict.search.fullHd}</option>
                </select>
              </div>
              <div className="filter-group">
                <label htmlFor="filterFormat">{dict.search.formatLabel}</label>
                <select
                  id="filterFormat"
                  className="search-select"
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                >
                  <option value="">{dict.search.allFormats}</option>
                  <option value="Unipole">{dict.search.unipole}</option>
                  <option value="Bridge">{dict.search.bridge}</option>
                  <option value="Digital">{dict.search.digital}</option>
                </select>
              </div>
              <div className="filter-group">
                <label htmlFor="filterStatus">{dict.search.availabilityLabel}</label>
                <select
                  id="filterStatus"
                  className="search-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="">{dict.search.allSites}</option>
                  <option value="Available">{dict.search.availableNow}</option>
                  <option value="Rented">{dict.search.rentedNow}</option>
                </select>
              </div>
            </div>
            <div className="filter-actions">
              <button type="button" className="btn-ghost" onClick={resetFilters}>
                {dict.search.reset}
              </button>
              <button type="button" className="btn-olive" onClick={handleApplyFilters}>
                {dict.search.applyFilters}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section
        ref={resultsRef}
        className={`search-results-section ${resultsVisible ? 'visible' : ''}`}
        aria-live="polite"
      >
        <div className="results-header">
          <h3>{resultsTitle}</h3>
          <button type="button" className="btn-ghost" onClick={closeResults}>
            {dict.search.closeResults}
          </button>
        </div>
        <div className="results-grid">
          {matches.map((item) => (
            <AdCard key={item.id} item={item} onNavigate={closeResults} />
          ))}
        </div>
      </section>
    </>
  );
}
