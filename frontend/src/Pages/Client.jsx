
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  Pizza,
  Heart,
  History,
  Sparkles,
  ShoppingCart,
  Package
} from 'lucide-react';

import { deconnecter } from '../utils/deconnexion';
import Toast from './Toast';
import ConfirmLogout from './ConfirmLogout';
import './Client.css';

function Client() {
  const navigate = useNavigate();

  // Affichage de la fenêtre de confirmation
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  // Confirmer la déconnexion
  const confirmLogout = () => {
    deconnecter();
    navigate('/login');
  };

  return (
    <div className="client-page">

      {/* FENÊTRE DE CONFIRMATION DE DÉCONNEXION */}
      {showLogoutConfirm && (
        <ConfirmLogout
          onConfirm={confirmLogout}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}

      {/* NOTIFICATION */}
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

          <div className="client-service-item">
            <div className="client-service-emoji"><Pizza size={32} /></div>
            <h3>Personnaliser</h3>
            <p>Créez votre pizza idéale en choisissant vos ingrédients préférés.</p>
            <button className="client-access-btn">Accéder</button>
          </div>

          <div className="client-service-item">
            <div className="client-service-emoji"><Heart size={32} /></div>
            <h3>Favoris</h3>
            <p>Retrouvez facilement vos pizzas préférées.</p>
            <button className="client-access-btn">Accéder</button>
          </div>

          <div className="client-service-item">
            <div className="client-service-emoji"><History size={32} /></div>
            <h3>Historique</h3>
            <p>Consultez vos anciennes commandes et retrouvez vos choix.</p>
            <button className="client-access-btn">Accéder</button>
          </div>

          <div className="client-service-item">
            <div className="client-service-emoji"><Sparkles size={32} /></div>
            <h3>Surprise Me!</h3>
            <p>Découvrez une pizza surprise et profitez d'une offre spéciale.</p>
            <button className="client-access-btn">Accéder</button>
          </div>

        </div>
      </section>

      {/* BLOCS PANIER ET SUIVI */}
      <div className="client-bottom-grid">

        <section className="client-card">
          <div className="client-card-emoji"><ShoppingCart size={32} /></div>
          <h2>Mon panier</h2>
          <p className="client-section-description">
            Retrouvez vos pizzas, gérez votre panier et validez votre commande.
          </p>
          <button className="client-access-btn">Accéder</button>
        </section>

        <section className="client-card">
          <div className="client-card-emoji"><Package size={32} /></div>
          <h2>Suivi de commande</h2>
          <p className="client-section-description">
            Suivez l'avancement de votre commande et restez informé.
          </p>
                  <section className="client-card">
          <div className="client-card-emoji"><Package size={32} /></div>
          <h2>Suivi de commande</h2>
          <p className="client-section-description">
            Suivez l'avancement de votre commande et restez informé.
          </p>
          <button
            className="client-access-btn"
            onClick={() => navigate('/client/suivi')}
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
