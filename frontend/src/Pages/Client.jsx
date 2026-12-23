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

import ClientPageHeader from '../components/HeadersFooter/ClientPageHeader';
import Footer from '../components/HeadersFooter/Footer';

import './Client.css';

// Les pages de l'espace client, avec une courte description de chacune
const PAGES = [
  {
    icon: BookOpen,
    titre: 'Menu',
    texte:
      'Parcourez toutes nos pizzas, filtrez par catégorie et ajoutez vos préférées à votre panier. Vous pouvez aussi :',
    details: [
      {
        icon: Pizza,
        titre: 'Personnaliser',
        texte: 'choisissez la taille, la pâte et les garnitures de votre pizza.',
      },
    ],
    to: '/client/menu',
  },
  {
    icon: Sparkles,
    titre: 'Suggestions',
    texte: 'Des idées de pizzas selon vos goûts. Vous y trouverez aussi :',
    details: [
      {
        icon: Sparkles,
        titre: 'Surprise Me!',
        texte: 'une pizza surprise avec une offre spéciale.',
      },
    ],
    to: '/client/suggestions',
  },
  {
    icon: Heart,
    titre: 'Favoris',
    texte: 'Retrouvez en un clic vos pizzas et vos commandes préférées.',
    to: '/client/favoris',
  },
  {
    icon: ShoppingCart,
    titre: 'Mon panier',
    texte:
      'Vérifiez vos pizzas, modifiez les quantités, choisissez livraison ou retrait, puis validez votre commande.',
    to: '/client/panier',
  },
  {
    icon: History,
    titre: 'Historique',
    texte: 'Consultez vos anciennes commandes et retrouvez vos choix.',
    to: '/client/historique',
  },
  {
    icon: Package,
    titre: 'Suivi de commande',
    texte: "Suivez l'avancement de votre commande et restez informé.",
    to: null, // page pas encore créée : le bouton ne fait rien pour l'instant
  },
];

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

      {/* HEADER (le même que la page Menu) */}
      <ClientPageHeader onLogout={handleLogout} />

      <main className="client-main">

        {/* INTRODUCTION */}
        <section className="client-intro">
          <div>
            <span className="client-eyebrow">ESPACE CLIENT</span>
            <h1>Bienvenue chez Pizza Pete's !</h1>
            <p>
              Commandez en quelques clics, suivez votre commande et
              retrouvez vos pizzas préférées. Voici ce que vous trouverez
              dans votre espace.
            </p>
          </div>

          <Link to="/profil" className="client-profile-btn">
            Mon profil
          </Link>
        </section>

        {/* LES PAGES DE L'ESPACE CLIENT */}
        <section className="client-grid">
          {PAGES.map(({ icon: Icon, titre, texte, details, to }) => (
            <article className="client-card" key={titre}>

              <div className="client-card-top">
                <div className="client-card-icon">
                  <Icon size={34} />
                </div>
              </div>

              <div className="client-card-body">
                <h3>{titre}</h3>
                <p>{texte}</p>

                {details && (
                  <ul className="client-card-list">
                    {details.map((d) => (
                      <li key={d.titre}>
                        <d.icon size={18} />
                        <span>
                          <strong>{d.titre}</strong> : {d.texte}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                <button
                  type="button"
                  className="client-access-btn"
                  onClick={() => to && navigate(to)}
                >
                  Accéder
                </button>
              </div>

            </article>
          ))}
        </section>

      </main>

      {/* FOOTER */}
      <Footer />

    </div>
  );
}

export default Client;