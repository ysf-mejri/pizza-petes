
import { Link } from 'react-router-dom';
import './Home.css';

function Home() {
  return (
    <main className="home-page">

      {/* Header */}
      <header className="home-header">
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
      <section className="home-hero">
        <div className="home-content">

          <span className="home-label">
            BIENVENUE CHEZ PIZZA PETE'S
          </span>

          <h1>
            Votre pizza préférée,
            <span> sans bouger de chez vous !</span>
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

          <div className="home-slogan">
            Pizza Pete's, la gourmandise à portée de clic !
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <p>
          Contact : pizzapetes@gmail.com
        </p>

        <p>
          © {new Date().getFullYear()} Pizza Pete's - Tous droits réservés.
        </p>
      </footer>

    </main>
  );
}

export default Home;
