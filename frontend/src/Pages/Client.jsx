
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  Pizza,
  Heart,
  History,
  Sparkles,
  ShoppingCart,
  Package,
  BookOpen
} from 'lucide-react';

import { deconnecter } from '../utils/deconnexion';
import Toast from './Toast';
import ConfirmLogout from './ConfirmLogout';

import ClientHeader from '../components/HeadersFooter/ClientHeader';
import Footer from '../components/HeadersFooter/Footer';

import './Client.css';

function Client() {
  const navigate = useNavigate();

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Afficher la confirmation de déconnexion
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

      {/* FENÊTRE DE CONFIRMATION */}
      {showLogoutConfirm && (
        <ConfirmLogout
          onConfirm={confirmLogout}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}

      {/* NOTIFICATION */}
      <Toast />

      {/* HEADER */}
      <ClientHeader onLogout={handleLogout} />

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

      {/* PREMIÈRE LIGNE : SERVICES */}
      <section className="client-card client-services">
        <h2>Nos services</h2>

        <p className="client-section-description">
          Laissez libre cours à votre créativité et découvrez
          toutes les possibilités gourmandes.
        </p>

        <div className="client-services-grid">

          {/* CATALOGUE */}
          <div className="client-service-item">
            <div className="client-service-emoji">
              <BookOpen size={32} />
            </div>

            <h3>Catalogue</h3>

            <p>
              Découvrez notre menu et choisissez parmi nos délicieuses pizzas.
            </p>

            <button
              className="client-access-btn"
              onClick={() => navigate('/client/menu')}
            >
              Accéder
            </button>
          </div>

          {/* PERSONNALISER */}
          <div className="client-service-item">
            <div className="client-service-emoji">
              <Pizza size={32} />
            </div>

            <h3>Personnaliser</h3>

            <p>
              Créez votre pizza idéale en choisissant vos ingrédients préférés.
            </p>

            <button
              className="client-access-btn"
              onClick={() => navigate('/client/personnaliser')}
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
              className="client-access-btn"
              onClick={() => navigate('/client/favoris')}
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
              Découvrez une pizza surprise et profitez d'une offre spéciale.
            </p>

            <button
              className="client-access-btn"
              onClick={() => {}}
            >
              Accéder
            </button>
          </div>

        </div>
      </section>

      {/* DEUXIÈME LIGNE */}
      <div className="client-bottom-grid">

        {/* PANIER */}
        <section className="client-card">
          <div className="client-card-emoji">
            <ShoppingCart size={32} />
          </div>

          <h2>Mon panier</h2>

          <p className="client-section-description">
            Retrouvez vos pizzas, gérez votre panier et validez votre commande.
          </p>

          <button
            className="client-access-btn"
            onClick={() => navigate('/client/panier')}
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
            Consultez vos anciennes commandes et retrouvez vos choix.
          </p>

          <button
            className="client-access-btn"
            onClick={() => navigate('/client/historique')}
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
            Suivez l'avancement de votre commande et restez informé.
          </p>

          <button
            className="client-access-btn"
            onClick={() => {}}
          >
            Accéder
          </button>
        </section>

      </div>

      {/* FOOTER */}
      <Footer />

    </div>
  );
}

export default Client;
