import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import heroBillboardDay from '../assets/hero-billboard-day.jpg';
import nightBillboardHighway from '../assets/night-billboard-highway.jpg';
import { useApp } from '../context/AppContext';

export default function HomePage() {
  const { lang, dict, inventory, locations } = useApp();

  useEffect(() => {
    document.title = dict.home.pageTitle;
  }, [dict.home.pageTitle]);

  return (
    <>
      <section className="home-hero">
        <div>
          <h1>{dict.home.heroTitle}</h1>
          <p className="home-tagline">{dict.home.heroTagline}</p>
          <p className="home-subcopy">{dict.home.heroCopy}</p>
          <div className="cta-row">
            <Link to="/services" className="btn-primary-coral">
              {dict.home.ctaServices}
            </Link>
            <Link to="/about" className="btn-outline-olive">
              {dict.home.ctaAbout}
            </Link>
          </div>
        </div>
        <div className="hero-image-card">
          <img src={heroBillboardDay} alt={dict.home.heroImgAlt} />
        </div>
      </section>

      <section className="container">
        <div className="stats-strip">
          <div className="stat-card">
            <strong>2008</strong>
            <span>{dict.home.stat1Label}</span>
          </div>
          <div className="stat-card">
            <strong>70+</strong>
            <span>{dict.home.stat2Label}</span>
          </div>
          <div className="stat-card">
            <strong>11+</strong>
            <span>{dict.home.stat3Label}</span>
          </div>
          <div className="stat-card">
            <strong>100%</strong>
            <span>{dict.home.stat4Label}</span>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <h2 className="section-heading">{dict.home.servicesHeading}</h2>
          <div className="services-grid">
            <article className="service-card">
              <div className="service-card-img">
                <img src={heroBillboardDay} alt="Large format roadside billboards" />
              </div>
              <div className="service-card-content">
                <h3>{dict.home.billboardsTitle}</h3>
                <p>{dict.home.billboardsDesc}</p>
                <ul>
                  <li>{dict.home.billboardsB1}</li>
                  <li>{dict.home.billboardsB2}</li>
                  <li>{dict.home.billboardsB3}</li>
                </ul>
              </div>
            </article>

            <article className="service-card">
              <div className="service-card-img">
                <img src={nightBillboardHighway} alt="High brightness outdoor digital LED screens" />
              </div>
              <div className="service-card-content">
                <h3>{dict.home.digitalTitle}</h3>
                <p>{dict.home.digitalDesc}</p>
                <ul>
                  <li>{dict.home.digitalB1}</li>
                  <li>{dict.home.digitalB2}</li>
                  <li>{dict.home.digitalB3}</li>
                </ul>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <h2 className="section-heading">{dict.home.locationsHeading}</h2>
          <p className="what-we-do-copy">{dict.home.locationsCopy}</p>
          <div className="locations-pills">
            {locations.length === 0 ? (
              <p className="what-we-do-copy">{dict.locations.noLocationsYet}</p>
            ) : (
              locations.map((loc) => {
                const count = inventory.filter((item) => item.locationSlug === loc.slug).length;
                const label = lang === 'ar' ? loc.nameAr : loc.nameEn;
                return (
                  <Link key={loc.slug} to={`/locations/${loc.slug}`} className="location-pill">
                    <span>{label}</span>
                    <span className="pill-count">{count}</span>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </section>
    </>
  );
}
