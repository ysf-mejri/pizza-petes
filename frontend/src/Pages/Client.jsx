
import { Link } from 'react-router-dom';

import {
  Pizza,
  Heart,
  History,
  Sparkles,
  ShoppingCart,
  Package
} from 'lucide-react';

import './Client.css';

function Client() {
  return (
    <div className="client-page">

      {/* HEADER */}
      <header className="client-header">

        <div className="client-header-brand">

          <img src="/Logo.jpg" alt="Logo Pizza Pete's" />

          <h2>Espace client</h2>

        </div>

        <Link to="/login" className="client-logout">
          Déconnexion
        </Link>

      </header>

      {/* BOUTON PROFIL */}
      <div className="client-profile-section">

        <Link to="/profil" className="client-profile-btn">
          Mon profil
        </Link>

      </div>

      {/* INTRODUCTION */}
      <section className="client-welcome">

        <h1>Bienvenue chez Pizza Pete's !</h1>

        <p>
          Découvrez nos services et composez votre expérience pizza
          selon vos envies.
        </p>

      </section>

      {/* BLOC SERVICES */}
      <section className="client-card client-services">

        <h2>Nos services</h2>

        <p className="client-section-description">
          Laissez libre cours à votre créativité et découvrez
          toutes les possibilités gourmandes.
        </p>

        <div className="client-services-grid">

          {/* PERSONNALISER */}
          <div className="client-service-item">

            <div className="client-service-emoji">
              <Pizza size={32} />
            </div>

            <h3>Personnaliser</h3>

            <p>
              Créez votre pizza idéale en choisissant
              vos ingrédients préférés.
            </p>

            <button className="client-access-btn">
              Accéder
            </button>

          </div>

          {/* FAVORIS */}
          <div className="client-service-item">

            <div className="client-service-emoji">
              <Heart size={32} />
            </div>

            <h3>Favoris</h3>

            <p>
              Retrouvez facilement vos pizzas préférées.
            </p>

            <button className="client-access-btn">
              Accéder
            </button>

          </div>

          {/* HISTORIQUE */}
          <div className="client-service-item">

            <div className="client-service-emoji">
              <History size={32} />
            </div>

            <h3>Historique</h3>

            <p>
              Consultez vos anciennes commandes
              et retrouvez vos choix.
            </p>

            <button className="client-access-btn">
              Accéder
            </button>

          </div>

          {/* SURPRISE ME */}
          <div className="client-service-item">

            <div className="client-service-emoji">
              <Sparkles size={32} />
            </div>

            <h3>Surprise Me!</h3>

            <p>
              Découvrez une pizza surprise et profitez
              d'une offre spéciale.
            </p>

            <button className="client-access-btn">
              Accéder
            </button>

          </div>

        </div>

      </section>

      {/* BLOCS PANIER ET SUIVI */}
      <div className="client-bottom-grid">

        {/* PANIER */}
        <section className="client-card">

          <div className="client-card-emoji">
            <ShoppingCart size={32} />
          </div>

          <h2>Mon panier</h2>

          <p className="client-section-description">
            Retrouvez vos pizzas, gérez votre panier
            et validez votre commande.
          </p>

          <button className="client-access-btn">
            Accéder
          </button>

        </section>

        {/* SUIVI DE COMMANDE */}
        <section className="client-card">

          <div className="client-card-emoji">
            <Package size={32} />
          </div>

          <h2>Suivi de commande</h2>

          <p className="client-section-description">
            Suivez l'avancement de votre commande
            et restez informé.
          </p>

          <button className="client-access-btn">
            Accéder
          </button>

        </section>

      </div>

      {/* FOOTER */}
      <footer className="client-footer">

        <p>Pizza Pete's — Votre pizza, votre plaisir !</p>

        <p>© 2026 Pizza Pete's - Tous droits réservés.</p>

        <p>Contact : pizzapetes@gmail.com</p>

      </footer>

    </div>
  );
}

export default Client;
