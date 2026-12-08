import { useEffect } from 'react';
import heroBillboardDay from '../assets/hero-billboard-day.jpg';
import nightBillboardHighway from '../assets/night-billboard-highway.jpg';
import { useApp } from '../context/AppContext';

export default function AboutPage() {
  const { dict } = useApp();

  useEffect(() => {
    document.title = dict.about.pageTitle;
  }, [dict.about.pageTitle]);

  return (
    <>
      <section className="hero-about">
        <div>
          <h1 className="hero-about-title">{dict.about.heroTitle}</h1>
          <p className="hero-about-subtitle">{dict.about.heroSubtitle}</p>
        </div>
        <div className="hero-image-card">
          <img src={heroBillboardDay} alt={dict.about.heroImgAlt} />
        </div>
      </section>

      <div className="spacer-100" aria-hidden="true" />

      <section className="section-block">
        <div className="container">
          <h2 className="section-heading">{dict.about.whoHeading}</h2>
          <div className="who-we-are-grid">
            <div className="who-we-are-text">
              <p>{dict.about.whoP1}</p>
              <p>{dict.about.whoP2}</p>
            </div>
            <div className="media-showcase">
              <img src={nightBillboardHighway} alt={dict.about.whoImgAlt} />
            </div>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <h2 className="section-heading">{dict.about.whatHeading}</h2>
          <p className="what-we-do-copy">{dict.about.whatCopy}</p>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="mission-values-grid">
            <div className="mv-column">
              <h3>{dict.about.missionHeading}</h3>
              <p>{dict.about.missionCopy}</p>
            </div>
            <div className="mv-column">
              <h3>{dict.about.valuesHeading}</h3>
              <p>{dict.about.valuesCopy}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="spacer-50" aria-hidden="true" />
    </>
  );
}
