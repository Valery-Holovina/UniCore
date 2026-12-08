
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../components/LanguageSwitcher';
import '../App.css';
import flags from  '../photos/flags.jpeg'
import students from  '../photos/students.jpeg'
import campus from '../photos/campus.jpeg'
import talk from  '../photos/talk.jpeg'

const highlightKeys = [
  'academicExcellence',
  'researchDiscovery',
  'globalCommunity',
  'campusExperience',
];

function Home() {
  const { t } = useTranslation();

  return (
    <main className="university-page">


      <header className="university-nav">
        <Link to="/" className="university-brand">
          <span className="brand-crest">H</span>
          <span>
            <strong>HARVARD</strong>
            <small>UNIVERSITY</small>
          </span>
        </Link>

        <nav className="university-nav-links">
          <a href="#about">{t('home.nav.about')}</a>
          <a href="#highlights">{t('home.nav.discover')}</a>
          <a href="#campus">{t('home.nav.campusLife')}</a>
        </nav>

        <div className="nav-sign-in-group">
          <LanguageSwitcher />

          <Link to="/login" className="nav-sign-in">
            {t('common.signIn')}
          </Link>
        </div>
      </header>


      <section className="university-hero">
        <img
          className="hero-image"
          src={campus}
          alt={t('home.alt.campus')}
        />

        <div className="hero-overlay" />

        <div className="hero-top">
          <span className="hero-category">{t('home.hero.category')}</span>
          <span className="hero-status">
            <i /> {t('home.hero.status')}
          </span>
        </div>

        <div className="hero-content">
          <span className="hero-eyebrow">{t('home.hero.eyebrow')}</span>
          <h1>{t('home.hero.title')}</h1>
          <p>{t('home.hero.tagline')}</p>
        </div>

        <div className="hero-bottom-label">
          {t('home.hero.established')}
        </div>
      </section>

    
      <section className="university-profile" id="about">
        <div className="profile-crest">
          <span>VERITAS</span>
          <div className="crest-shield">H</div>
        </div>

        <div className="profile-description">
          <div className="profile-title-row">
            <div>
              <span className="section-eyebrow">{t('home.profile.eyebrow')}</span>
              <h2>{t('home.hero.title')} <span className="verified">✓</span></h2>
              <p className="profile-motto">{t('home.profile.motto')}</p>
            </div>
          </div>

          <p className="profile-text">
            {t('home.profile.text')}
          </p>

          <div className="profile-tags">
            <span>{t('home.profile.tagUniversity')}</span>
            <span>{t('home.profile.tagHigherEd')}</span>
            <span>{t('home.profile.tagResearch')}</span>
            <span>{t('home.profile.tagIvy')}</span>
          </div>
        </div>

        <aside className="profile-details">
          <div className="profile-detail">
            <span className="detail-symbol">⌖</span>
            <div>
              <small>{t('home.profile.locationLabel')}</small>
              <strong>{t('home.profile.locationValue')}</strong>
              <p>{t('home.profile.locationCountry')}</p>
            </div>
          </div>

          <div className="profile-detail">
            <span className="detail-symbol">⌕</span>
            <div>
              <small>{t('home.profile.websiteLabel')}</small>
              <strong>{t('home.profile.websiteValue')}</strong>
              <p>{t('home.profile.websiteCaption')}</p>
            </div>
          </div>

          <div className="profile-detail">
            <span className="detail-symbol">◷</span>
            <div>
              <small>{t('home.profile.establishedLabel')}</small>
              <strong>{t('home.profile.establishedValue')}</strong>
              <p>{t('home.profile.establishedCaption')}</p>
            </div>
          </div>
        </aside>
      </section>

      
      <section className="university-action-bar">
        <a
          href="https://www.harvard.edu/"
          target="_blank"
          rel="noreferrer"
        >
          <span>↗</span>
          <div>
            <strong>{t('home.actions.website')}</strong>
            <small>{t('home.actions.websiteVisit')}</small>
          </div>
        </a>

        <a
          href="https://www.google.com/maps/search/?api=1&query=Harvard+University"
          target="_blank"
          rel="noreferrer"
        >
          <span>⌖</span>
          <div>
            <strong>{t('home.actions.directions')}</strong>
            <small>{t('home.actions.directionsExplore')}</small>
          </div>
        </a>

        <div className="action-divider" />

      </section>

   
      <section className="highlights-section" id="highlights">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">{t('home.highlights.eyebrow')}</span>
            <h2>{t('home.highlights.title')}</h2>
          </div>
          <p>
            {t('home.highlights.subtitle')}
          </p>
        </div>

        <div className="highlights-grid">
          {highlightKeys.map((key, index) => (
            <article
              className="highlight-item"
              key={key}
            >
              <span className="highlight-number">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3>{t(`home.highlights.${key}.title`)}</h3>
              <p>{t(`home.highlights.${key}.description`)}</p>
            </article>
          ))}
        </div>
      </section>

      
      <section className="campus-section" id="campus">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">{t('home.campus.eyebrow')}</span>
            <h2>{t('home.campus.title')}</h2>
          </div>
          <span className="gallery-caption">{t('home.campus.caption')}</span>
        </div>

        <div className="campus-gallery">
          <article className="campus-card campus-card-large">
            <img
 src={flags}         alt={t('home.alt.students')}
            />
            <div className="campus-card-overlay">
              <span>01 / {t('home.campus.academicsLabel')}</span>
              <h3 style={{color: "white"}}>{t('home.campus.academicsTitle')}</h3>
              <p>{t('home.campus.academicsText')}</p>
            </div>
          </article>

          <article className="campus-card">
            <img
 src={talk}          alt={t('home.alt.lab')}
            />
            <div className="campus-card-overlay">
              <span>02 / {t('home.campus.researchLabel')}</span>
              <h3 style={{color: "white"}}>{t('home.campus.researchTitle')}</h3>
            </div>
          </article>

          <article className="campus-card">
            <img
              src={students}
              alt={t('home.alt.community')}
            />
            <div className="campus-card-overlay">
              <span>03 / {t('home.campus.communityLabel')}</span>
              <h3 style={{color: "white"}}>{t('home.campus.communityTitle')}</h3>
            </div>
          </article>
        </div>
      </section>

      
      <section className="unicore-section">
        <div className="unicore-mark">U</div>

        <div className="unicore-copy">
          <span>{t('home.unicore.kicker')}</span>
          <h2>{t('home.unicore.title')}</h2>
          <p>
            {t('home.unicore.text')}
          </p>
        </div>

        <Link to="/login" className="unicore-button">
          {t('home.unicore.button')} <span>→</span>
        </Link>
      </section>

      
      <footer className="university-footer">
        <span>{t('home.footer.university')}</span>
        <span>{t('home.footer.poweredBy')} <strong>UniCore</strong></span>
      </footer>
    </main>
  );
}

export default Home;
