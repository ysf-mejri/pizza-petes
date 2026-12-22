
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  Pizza,
  Heart,
  History,
  Sparkles,
  ShoppingCart,
  Package,
  SlidersHorizontal,
  BookOpen
} from 'lucide-react';

import { deconnecter } from '../utils/deconnexion';
import Toast from './Toast';
import ConfirmLogout from './ConfirmLogout';
import './Client.css';

function Client() {
  const navigate = useNavigate();

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    deconnecter();
    navigate('/login');
  };

  return (
    <div className="client-page">

      {showLogoutConfirm && (
        <ConfirmLogout
          onConfirm={confirmLogout}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}

      <Toast />

      {/* HEADER */}
      <header className="client-header">
        <div className="client-header-brand">
          <img src="/Logo.jpg" alt="Logo Pizza Pete's" />
          <h2>Espace client</h2>
        </div>

        <button
          type="button"
          className="client-logout"
          onClick={handleLogout}
        >
          Déconnexion
        </button>
      </header>

      {/* PROFIL */}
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

      {/* SERVICES PRINCIPAUX */}
      <section className="client-card client-services">

        <h2>Nos services</h2>

        <p className="client-section-description">
          Découvrez notre catalogue et toutes les possibilités
          pour composer votre expérience pizza.
        </p>

        <div className="client-services-grid">

          {/* CATALOGUE */}
          <div className="client-service-item ">
            <div className="client-service-emoji">
              <BookOpen size={32} />
            </div>

            <h3>Catalogue</h3>

            <p>
              Découvrez toutes nos pizzas et choisissez
              celle qui vous donne envie.
            </p>

            <button
              type="button"
              className="client-access-btn"
              onClick={() => navigate('/menu')}
            >
              Accéder
            </button>
          </div>

          {/* PERSONNALISER */}
          <div className="client-service-item">
            <div className="client-service-emoji">
              <SlidersHorizontal size={32} />
            </div>

            <h3>Personnaliser</h3>

            <p>
              Créez votre pizza idéale en choisissant
              vos ingrédients préférés.
            </p>

            <button
              type="button"
              className="client-access-btn"
              onClick={() => navigate('/personnaliser')}
            >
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

            <button
              type="button"
              className="client-access-btn"
              onClick={() => navigate('/favoris')}
            >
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

            <button
              type="button"
              className="client-access-btn"
              onClick={() => navigate('/suggestions')}
            >
              Accéder
            </button>
          </div>

        </div>
      </section>

      {/* COMMANDES : PANIER, SUIVI ET HISTORIQUE */}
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

          <button
            type="button"
            className="client-access-btn"
            onClick={() => navigate('/panier')}
          >
            Accéder
          </button>

        </section>

        {/* SUIVI */}
        <section className="client-card">

          <div className="client-card-emoji">
            <Package size={32} />
          </div>

          <h2>Suivi de commande</h2>

          <p className="client-section-description">
            Suivez l'avancement de votre commande
            et restez informé.
          </p>

          <button
            type="button"
            className="client-access-btn"
            onClick={() => navigate('/commandes')}
          >
            Accéder
          </button>

        </section>

        {/* HISTORIQUE */}
        <section className="client-card">

          <div className="client-card-emoji">
            <History size={32} />
          </div>

          <h2>Historique</h2>

          <p className="client-section-description">
            Consultez vos anciennes commandes
            et retrouvez vos choix.
          </p>

          <button
            type="button"
            className="client-access-btn"
            onClick={() => navigate('/commandes')}
          >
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