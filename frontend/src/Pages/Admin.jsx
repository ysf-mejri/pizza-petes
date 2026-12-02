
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

      {/* HEADER */}
      <header className="admin-header">

        <div className="admin-header-brand">

          <img
            src="/Logo.jpg"
            alt="Logo Pizza Pete's"
            className="admin-logo"
          />

          <h2>Espace administratif</h2>

        </div>

        <button
          type="button"
          className="admin-logout"
        >
          Déconnexion
        </button>

      </header>

      {/* CONTENU PRINCIPAL */}
      <main className="admin-container">

        <section className="admin-intro">

          <h1>Ensemble, faisons grandir Pizza Pete's !</h1>

          <p>
            Gérez votre plateforme, coordonnez vos activités
            et contribuez à offrir la meilleure expérience à nos clients.
          </p>

        </section>

        {/* BLOCS DE GESTION */}
        <section className="admin-sections">

          {/* Gestion des clients */}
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

          {/* Gestion des commandes */}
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

          {/* Gestion du catalogue */}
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

          {/* Gestion des options personnalisées - US26 */}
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

            <Link
              to="/admin/options"
              className="admin-card-button"
            >
              Gérer les options
            </Link>

          </article>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="admin-footer">

        <p>© 2026 Pizza Pete's - Tous droits réservés.</p>

        <p>Contact : pizzapetes@gmail.com</p>

      </footer>

    </div>

  );

}

export default Admin;
