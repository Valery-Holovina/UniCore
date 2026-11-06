
import { Link } from 'react-router-dom';
import '../App.css';
import flags from  '../photos/flags.jpeg'
import students from  '../photos/students.jpeg'
import campus from '../photos/campus.jpeg'
import talk from  '../photos/talk.jpeg'

const highlights = [
  {
    number: '01',
    title: 'Academic Excellence',
    description: 'A tradition of outstanding teaching and learning.',
  },
  {
    number: '02',
    title: 'Research & Discovery',
    description: 'Ideas and discoveries that shape the future.',
  },
  {
    number: '03',
    title: 'Global Community',
    description: 'A community of students, scholars and alumni.',
  },
  {
    number: '04',
    title: 'Campus Experience',
    description: 'A place to learn, connect and grow.',
  },
];

function Home() {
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
          <a href="#about">About</a>
          <a href="#highlights">Discover</a>
          <a href="#campus">Campus life</a>
        </nav>

        <Link to="/login" className="nav-sign-in">
          Sign in
        </Link>
      </header>

  
      <section className="university-hero">
        <img
          className="hero-image"
          src={campus}
          alt="University campus"
        />

        <div className="hero-overlay" />

        <div className="hero-top">
          <span className="hero-category">EDUCATION & RESEARCH</span>
          <span className="hero-status">
            <i /> UNIVERSITY PROFILE
          </span>
        </div>

        <div className="hero-content">
          <span className="hero-eyebrow">CAMBRIDGE, MASSACHUSETTS</span>
          <h1>Harvard University</h1>
          <p>Veritas. Excellence. Impact.</p>
        </div>

        <div className="hero-bottom-label">
          ESTABLISHED 1636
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
              <span className="section-eyebrow">THE UNIVERSITY</span>
              <h2>Harvard University <span className="verified">✓</span></h2>
              <p className="profile-motto">Veritas. Excellence. Impact.</p>
            </div>
          </div>

          <p className="profile-text">
            Harvard University is a world-renowned institution dedicated
            to excellence in teaching, learning, and research. Founded
            in 1636, Harvard continues to shape leaders and advance
            knowledge for the good of society.
          </p>

          <div className="profile-tags">
            <span>University</span>
            <span>Higher Education</span>
            <span>Research</span>
            <span>Ivy League</span>
          </div>
        </div>

        <aside className="profile-details">
          <div className="profile-detail">
            <span className="detail-symbol">⌖</span>
            <div>
              <small>LOCATION</small>
              <strong>Cambridge, Massachusetts</strong>
              <p>United States</p>
            </div>
          </div>

          <div className="profile-detail">
            <span className="detail-symbol">⌕</span>
            <div>
              <small>WEBSITE</small>
              <strong>www.harvard.edu</strong>
              <p>Official university website</p>
            </div>
          </div>

          <div className="profile-detail">
            <span className="detail-symbol">◷</span>
            <div>
              <small>ESTABLISHED</small>
              <strong>1636</strong>
              <p>Over three centuries of history</p>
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
            <strong>Website</strong>
            <small>Visit Harvard</small>
          </div>
        </a>

        <a
          href="https://www.google.com/maps/search/?api=1&query=Harvard+University"
          target="_blank"
          rel="noreferrer"
        >
          <span>⌖</span>
          <div>
            <strong>Directions</strong>
            <small>Explore location</small>
          </div>
        </a>

        <div className="action-divider" />

      </section>

   
      <section className="highlights-section" id="highlights">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">DISCOVER HARVARD</span>
            <h2>A tradition of making an impact.</h2>
          </div>
          <p>
            Explore the ideas, people and experiences that make
            this university distinctive.
          </p>
        </div>

        <div className="highlights-grid">
          {highlights.map((item) => (
            <article className="highlight-item" key={item.number}>
              <span className="highlight-number">{item.number}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

     
      <section className="campus-section" id="campus">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">LIFE AT HARVARD</span>
            <h2>More than a place to study.</h2>
          </div>
          <span className="gallery-caption">CAMPUS & COMMUNITY</span>
        </div>

        <div className="campus-gallery">
          <article className="campus-card campus-card-large">
            <img
src={flags}         alt="University students"
            />
            <div className="campus-card-overlay">
              <span>01 / ACADEMICS</span>
              <h3 style={{color: "white"}}>Learn without limits.</h3>
              <p>Discover new perspectives and possibilities.</p>
            </div>
          </article>

          <article className="campus-card">
            <img
src={talk}          alt="Research laboratory"
            />
            <div className="campus-card-overlay">
              <span>02 / RESEARCH</span>
              <h3 style={{color: "white"}}>Ideas into discoveries.</h3>
            </div>
          </article>

          <article className="campus-card">
            <img
              src={students}
              alt="University community"
            />
            <div className="campus-card-overlay">
              <span>03 / COMMUNITY</span>
              <h3 style={{color: "white"}}>Find your community.</h3>
            </div>
          </article>
        </div>
      </section>

     
      <section className="unicore-section">
        <div className="unicore-mark">U</div>

        <div className="unicore-copy">
          <span>YOUR UNIVERSITY, CONNECTED</span>
          <h2>Everything starts with UniCore.</h2>
          <p>
            Your personal gateway to university life.
            Access your academic dashboard, timetable,
            announcements and student resources in one place.
          </p>
        </div>

        <Link to="/login" className="unicore-button">
          Enter UniCore <span>→</span>
        </Link>
      </section>

      
      <footer className="university-footer">
        <span>Harvard University</span>
        <span>Student platform powered by <strong>UniCore</strong></span>
      </footer>
    </main>
  );
}

export default Home;
