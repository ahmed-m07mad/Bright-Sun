import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import heroBillboardDay from '../assets/hero-billboard-day.jpg';
import { useApp } from '../context/AppContext';

export default function ContactPage() {
  const { dict } = useApp();
  const [searchParams] = useSearchParams();
  const siteParam = searchParams.get('site');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneCode, setPhoneCode] = useState('+20');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    document.title = dict.contact.pageTitle;
  }, [dict.contact.pageTitle]);

  useEffect(() => {
    if (siteParam) {
      setSubject(`${dict.contact.bookingPrefix}${siteParam}`);
    }
  }, [siteParam, dict.contact.bookingPrefix]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setName('');
    setEmail('');
    setPhone('');
    setSubject('');
    setMessage('');
  };

  return (
    <>
      <section className="hero-about">
        <div>
          <h1 className="hero-about-title">{dict.contact.heroTitle}</h1>
          <p className="hero-about-subtitle">{dict.contact.heroSubtitle}</p>
        </div>
        <div className="hero-image-card">
          <img src={heroBillboardDay} alt={dict.contact.heroImgAlt} />
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="contact-grid">
            <div className="contact-info-card">
              <h2 className="modal-title">{dict.contact.infoHeading}</h2>
              <div className="contact-info-item">
                <strong>{dict.contact.emailLabel}</strong>
                <a href="mailto:brightsun671@gmail.com">brightsun671@gmail.com</a>
              </div>
              <div className="contact-info-item">
                <strong>{dict.contact.coverageLabel}</strong>
                <span>{dict.contact.coverageValue}</span>
              </div>
              <div className="contact-info-item">
                <strong>{dict.contact.hoursLabel}</strong>
                <span>{dict.contact.hoursValue}</span>
              </div>
            </div>

            <div className="contact-form-card">
              <h2 className="modal-title">{dict.contact.formHeading}</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="contactName">{dict.contact.nameLabel}</label>
                  <input
                    type="text"
                    id="contactName"
                    className="form-control"
                    placeholder={dict.contact.namePlaceholder}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="contactEmail">{dict.contact.emailInputLabel}</label>
                  <input
                    type="email"
                    id="contactEmail"
                    className="form-control"
                    placeholder={dict.contact.emailPlaceholder}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="contactPhone">{dict.contact.phoneLabel}</label>
                  <div className="phone-input-group" dir="ltr">
                    <select
                      className="form-control phone-code"
                      aria-label="Country code"
                      value={phoneCode}
                      onChange={(e) => setPhoneCode(e.target.value)}
                    >
                      <option value="+20">EG +20</option>
                      <option value="+971">AE +971</option>
                      <option value="+966">SA +966</option>
                      <option value="+1">US +1</option>
                    </select>
                    <input
                      type="tel"
                      id="contactPhone"
                      className="form-control"
                      placeholder={dict.contact.phonePlaceholder}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="contactSubject">{dict.contact.subjectLabel}</label>
                  <input
                    type="text"
                    id="contactSubject"
                    className="form-control"
                    placeholder={dict.contact.subjectPlaceholder}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="contactMessage">{dict.contact.messageLabel}</label>
                  <textarea
                    id="contactMessage"
                    className="form-control"
                    placeholder={dict.contact.messagePlaceholder}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-primary-coral">
                  {dict.contact.submitBtn}
                </button>
                {submitted && (
                  <div className="form-feedback success">{dict.contact.feedbackSuccess}</div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
