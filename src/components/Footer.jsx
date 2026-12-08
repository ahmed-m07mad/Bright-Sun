import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Footer() {
  const { dict } = useApp();
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-grid">
          <div className="footer-col">
            <h4>{dict.brandFull}</h4>
            <p>{dict.footer.brandDesc}</p>
          </div>

          <div className="footer-col">
            <h4>{dict.footer.quickLinks}</h4>
            <ul>
              <li>
                <Link to="/">{dict.nav.home}</Link>
              </li>
              <li>
                <Link to="/locations">{dict.nav.locations}</Link>
              </li>
              <li>
                <Link to="/about">{dict.nav.about}</Link>
              </li>
              <li>
                <Link to="/services">{dict.nav.services}</Link>
              </li>
              <li>
                <Link to="/contact">{dict.nav.contact}</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>{dict.footer.keyCorridors}</h4>
            <ul>
              <li>{dict.footer.corridor1}</li>
              <li>{dict.footer.corridor2}</li>
              <li>{dict.footer.corridor3}</li>
              <li>{dict.footer.corridor4}</li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>{dict.footer.getInTouch}</h4>
            <ul>
              <li>
                <span>{dict.footer.emailPrefix}</span>{' '}
                <a href="mailto:brightsun671@gmail.com">brightsun671@gmail.com</a>
              </li>
              <li>{dict.footer.locationText}</li>
              <li>
                <Link to="/contact">{dict.footer.mediaKit}</Link>
              </li>
              <li>
                <Link to="/admin">{dict.admin.footerAdminLink}</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        {dict.footer.copyright.replace('{year}', String(year))}
      </div>
    </footer>
  );
}
