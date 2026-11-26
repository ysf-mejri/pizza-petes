
import { Link } from 'react-router-dom';

import {
  Users,
  ClipboardList,
  Pizza,
  SlidersHorizontal
} from 'lucide-react';

import './Admin.css';

function Admin() {

  return (

    <div className="admin-page">

      {/* =====================================
           HEADER
      ====================================== */}

      <header className="admin-header">

        {/* Groupe logo et titre */}
        <div className="admin-header-brand">

          {/* Logo de Pizza Pete's */}
          <img
            src="/Logo.jpg"
            alt="Logo Pizza Pete's"
            className="admin-logo"
          />

          {/* Titre de l'espace administratif */}
          <h2>Espace administratif</h2>

        </div>

        {/* Bouton de déconnexion */}
        <button
          type="button"
          className="admin-logout"
        >
          Déconnexion
        </button>

      </header>

      {/* =====================================
           CONTENU PRINCIPAL
      ====================================== */}

      <main className="admin-container">

        {/* Présentation de l'espace administratif */}
        <section className="admin-intro">

          <h1>Ensemble, faisons grandir Pizza Pete's !</h1>

          <p>
            Gérez votre plateforme, coordonnez vos activités
            et contribuez à offrir la meilleure expérience à nos clients.
          </p>

        </section>

        {/* =====================================
             LES QUATRE BLOCS DE GESTION
        ====================================== */}

        <section className="admin-sections">

          {/* Bloc Gestion des clients */}
          <article className="admin-card">

            <div className="admin-card-icon">
              <Users />
            </div>

            <h2>Gestion des clients</h2>

            <p>
              Consultez et recherchez les utilisateurs, modifiez leurs
              informations, gérez l'activation de leurs comptes ou
              supprimez les comptes concernés.
            </p>

            <Link
              to="/admin/clients"
              className="admin-card-button"
            >
              Gérer les clients
            </Link>

          </article>

          {/* Bloc Gestion des commandes */}
          <article className="admin-card">

            <div className="admin-card-icon">
              <ClipboardList />
            </div>

            <h2>Gestion des commandes</h2>

            <p>
              Consultez et recherchez les commandes, vérifiez leurs
              détails, mettez à jour leur état et gérez les demandes
              d'annulation.
            </p>

            <Link
              to="/admin/commandes"
              className="admin-card-button"
            >
              Gérer les commandes
            </Link>

          </article>

          {/* Bloc Gestion du catalogue */}
          <article className="admin-card">

            <div className="admin-card-icon">
              <Pizza />
            </div>

            <h2>Gestion du catalogue des pizzas</h2>

            <p>
              Consultez le catalogue, ajoutez de nouvelles pizzas,
              modifiez leurs informations et leurs prix.
            </p>

            <Link
              to="/admin/catalogue"
              className="admin-card-button"
            >
              Gérer le catalogue
            </Link>

          </article>

          {/* Bloc Gestion des options personnalisées */}
          <article className="admin-card">

            <div className="admin-card-icon">
              <SlidersHorizontal />
            </div>

            <h2>Gestion des options personnalisées</h2>

            <p>
              Gérez les différentes tailles, les types de pâte
              et les garnitures proposées aux clients pour
              personnaliser leurs pizzas.
            </p>

            <button
              type="button"
              className="admin-card-button"
            >
              Gérer les options
            </button>

          </article>

        </section>

      </main>

      {/* =====================================
           FOOTER
      ====================================== */}

      <footer className="admin-footer">

        <p>© 2026 Pizza Pete's - Tous droits réservés.</p>

        <p>Contact : pizzapetes@gmail.com</p>

      </footer>

    </div>

  );

}

export default Admin;
