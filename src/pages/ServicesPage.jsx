import { useEffect } from 'react';
import heroBillboardDay from '../assets/hero-billboard-day.jpg';
import nightBillboardHighway from '../assets/night-billboard-highway.jpg';
import { useApp } from '../context/AppContext';

export default function ServicesPage() {
  const { dict } = useApp();

  useEffect(() => {
    document.title = dict.services.pageTitle;
  }, [dict.services.pageTitle]);

  return (
    <>
      <section className="hero-about">
        <div>
          <h1 className="hero-about-title">{dict.services.heroTitle}</h1>
          <p className="hero-about-subtitle">{dict.services.heroSubtitle}</p>
        </div>
        <div className="hero-image-card">
          <img src={nightBillboardHighway} alt={dict.services.heroImgAlt} />
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="services-grid">
            <article className="service-card">
              <div className="service-card-img">
                <img src={heroBillboardDay} alt="Static Billboards across Egypt" />
              </div>
              <div className="service-card-content">
                <h3>{dict.services.billboardsTitle}</h3>
                <p>{dict.services.billboardsDesc}</p>
                <ul>
                  <li>{dict.services.billboardsL1}</li>
                  <li>{dict.services.billboardsL2}</li>
                  <li>{dict.services.billboardsL3}</li>
                  <li>{dict.services.billboardsL4}</li>
                </ul>
              </div>
            </article>

            <article className="service-card">
              <div className="service-card-img">
                <img src={nightBillboardHighway} alt="Digital LED Screens across Egypt" />
              </div>
              <div className="service-card-content">
                <h3>{dict.services.digitalTitle}</h3>
                <p>{dict.services.digitalDesc}</p>
                <ul>
                  <li>{dict.services.digitalL1}</li>
                  <li>{dict.services.digitalL2}</li>
                  <li>{dict.services.digitalL3}</li>
                  <li>{dict.services.digitalL4}</li>
                </ul>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <h2 className="section-heading">{dict.services.executionHeading}</h2>
          <div className="mission-values-grid">
            <div className="mv-column">
              <h3>{dict.services.planningHeading}</h3>
              <p>{dict.services.planningCopy}</p>
            </div>
            <div className="mv-column">
              <h3>{dict.services.printingHeading}</h3>
              <p>{dict.services.printingCopy}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
