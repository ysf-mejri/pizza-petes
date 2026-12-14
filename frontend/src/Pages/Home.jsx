import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

import basil from '../Images/basil.png';
import tomatoSlice from '../Images/tomato-slice.png';
import olive from '../Images/olive.png';
import mushroom from '../Images/mushroom.png';
import pepperoni from '../Images/pepperoni.png';
import pizzaSlice from '../Images/pizza-slice.png';
import scooter from '../Images/scooter.png';
import pizzaWhole from '../Images/pizza-whole.png';

/* ---------- Réglages ---------- */

// false = l'intro joue à chaque visite de la page (pratique pour tester)
// true  = l'intro joue une seule fois par session de navigateur
const INTRO_ONLY_ONCE_PER_SESSION = false;

const INTRO_DURATION_MS = 2500;
const WORDS = ['pizza', 'margherita', '4 fromages', 'pepperoni'];

/* Ingrédients flottants.
   size = largeur en px, depth = intensité du parallax (plus grand = plus proche),
   blur = flou (effet de profondeur), extra = caché sur mobile */
const FLOATERS = [
  { src: pizzaSlice,  left: '60%', top: '6%',  size: 130, depth: 0.8,  dur: 9,   delay: -1 },
  { src: tomatoSlice, left: '82%', top: '14%', size: 90,  depth: 0.6,  dur: 7,   delay: -3 },
  { src: basil,       left: '89%', top: '46%', size: 110, depth: 0.9,  dur: 8,   delay: -5 },
  { src: olive,       left: '70%', top: '60%', size: 56,  depth: 0.4,  dur: 6,   delay: -2 },
  { src: mushroom,    left: '55%', top: '70%', size: 84,  depth: 0.55, dur: 8,   delay: -4 },
  { src: pepperoni,   left: '77%', top: '76%', size: 100, depth: 0.7,  dur: 10,  delay: -6 },
  { src: basil,       left: '2%',  top: '76%', size: 130, depth: 1,    dur: 9,   delay: -7, blur: 4 },
  { src: mushroom,    left: '94%', top: '80%', size: 150, depth: 1,    dur: 11,  delay: -3, blur: 5 },
  { src: tomatoSlice, left: '46%', top: '5%',  size: 44,  depth: 0.3,  dur: 6.5, delay: -1, extra: true },
  { src: olive,       left: '93%', top: '6%',  size: 46,  depth: 0.35, dur: 7,   delay: -2, extra: true },
  { src: pepperoni,   left: '40%', top: '84%', size: 64,  depth: 0.45, dur: 7,   delay: -5, extra: true },
  { src: olive,       left: '66%', top: '34%', size: 38,  depth: 0.3,  dur: 6,   delay: -4, extra: true },
];

/* Découpe de la pizza de l'intro en 8 parts (calculé une seule fois) */
const SLICE_COUNT = 8;
const SLICES = Array.from({ length: SLICE_COUNT }, (_, i) => {
  const step = 360 / SLICE_COUNT;
  const rad = (deg) => ((deg - 90) * Math.PI) / 180;
  const a0 = rad(i * step);
  const a1 = rad((i + 0.5) * step);
  const a2 = rad((i + 1) * step);
  const point = (a) =>
    `${(50 + Math.cos(a) * 75).toFixed(1)}% ${(50 + Math.sin(a) * 75).toFixed(1)}%`;
  return {
    clip: `polygon(50% 50%, ${point(a0)}, ${point(a1)}, ${point(a2)})`,
    tx: Math.round(Math.cos(a1) * 420),
    ty: Math.round(Math.sin(a1) * 420),
    rot: i % 2 === 0 ? -25 : 25,
  };
});

function shouldPlayIntro() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (INTRO_ONLY_ONCE_PER_SESSION && sessionStorage.getItem('pizzaIntroSeen')) return false;
  } catch {
    /* ignore */
  }
  return true;
}

function Home() {
  const heroRef = useRef(null);

  const [showIntro, setShowIntro] = useState(shouldPlayIntro);
  const [introDelay] = useState(showIntro ? '1.9s' : '0s');
  const [scrolled, setScrolled] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);
  const [wordOut, setWordOut] = useState(false);

  /* Intro : on la retire du DOM quand elle est terminée */
  useEffect(() => {
    if (!showIntro) return undefined;
    try {
      sessionStorage.setItem('pizzaIntroSeen', '1');
    } catch {
      /* ignore */
    }
    const timer = setTimeout(() => setShowIntro(false), INTRO_DURATION_MS);
    return () => clearTimeout(timer);
  }, [showIntro]);

  /* Navbar "verre" : se réduit et se floute au scroll */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Mot qui change dans le titre */
  useEffect(() => {
    let swapTimer;
    const interval = setInterval(() => {
      setWordOut(true);
      swapTimer = setTimeout(() => {
        setWordIndex((i) => (i + 1) % WORDS.length);
        setWordOut(false);
      }, 350);
    }, 2600);
    return () => {
      clearInterval(interval);
      clearTimeout(swapTimer);
    };
  }, []);

  /* Parallax : on met à jour des variables CSS sans re-render React */
  const handleMouseMove = (e) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    el.style.setProperty('--mx', x.toFixed(3));
    el.style.setProperty('--my', y.toFixed(3));
  };

  const handleMouseLeave = () => {
    const el = heroRef.current;
    if (!el) return;
    el.style.setProperty('--mx', '0');
    el.style.setProperty('--my', '0');
  };

  return (
    <main className="home-page" style={{ '--intro-delay': introDelay }}>

      {/* Intro : la pizza tourne puis se découpe en parts */}
      {showIntro && (
        <div className="intro-overlay" aria-hidden="true">
          <div className="intro-pizza">
            {SLICES.map((s, i) => (
              <div
                key={i}
                className="intro-slice"
                style={{
                  clipPath: s.clip,
                  '--tx': `${s.tx}px`,
                  '--ty': `${s.ty}px`,
                  '--rot': `${s.rot}deg`,
                }}
              >
                <img src={pizzaWhole} alt="" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Header */}
      <header className={`home-header ${scrolled ? 'home-header--scrolled' : ''}`}>
        <div className="home-brand">
          <img
            src="/Logo.jpg"
            alt="Logo Pizza Pete's"
            className="home-logo"
          />
        </div>

        <nav className="home-navigation">
          <Link to="/login" className="home-login-button">
            Se connecter
          </Link>

          <Link to="/inscription" className="home-register-button">
            Créer un compte
          </Link>
        </nav>
      </header>

      {/* Section principale */}
      <section
        className="home-hero"
        ref={heroRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >

        {/* Ingrédients qui flottent */}
        <div className="home-floaters" aria-hidden="true">
          {FLOATERS.map((f, i) => (
            <div
              key={i}
              className={`home-floater ${f.extra ? 'home-floater--extra' : ''}`}
              style={{
                left: f.left,
                top: f.top,
                width: f.size,
                '--depth': f.depth,
              }}
            >
              <img
                src={f.src}
                alt=""
                style={{
                  animationDuration: `${f.dur}s`,
                  animationDelay: `${f.delay}s`,
                  filter: f.blur
                    ? `blur(${f.blur}px)`
                    : 'drop-shadow(0 8px 10px rgba(0, 0, 0, 0.45))',
                }}
              />
            </div>
          ))}
        </div>

        {/* Livreur qui traverse l'écran */}
        <div className="home-scooter" aria-hidden="true">
          <img src={scooter} alt="" />
        </div>

        <div className="home-content">

          <span className="home-label">
            BIENVENUE CHEZ PIZZA PETE'S
          </span>

          <h1>
            Votre{' '}
            <span className={`home-rotating-word ${wordOut ? 'is-out' : ''}`}>
              {WORDS[wordIndex]}
            </span>{' '}
            préférée,
            <span className="home-h1-accent"> sans bouger de chez vous !</span>
          </h1>

          <h3>
            Restez confortablement chez vous et profitez
            de nos délicieuses pizzas !
          </h3>

          <p>
            Commandez en quelques clics, suivez votre commande,
            retrouvez votre historique et gardez vos pizzas
            favorites à portée de main.
          </p>

          <Link to="/inscription" className="home-slogan">
            Pizza Pete's, la gourmandise à portée de clic !
          </Link>

        </div>
      </section>

      {/* Footer */}
      <footer className="pp-footer">
        <p>© {new Date().getFullYear()} Pizza Pete's - Tous droits réservés.</p>
        <a href="mailto:pizzapetes@gmail.com">pizzapetes@gmail.com</a>
      </footer>

    </main>
  );
}

export default Home;
