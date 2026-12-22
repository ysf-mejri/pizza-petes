
import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { ShoppingCart } from "lucide-react";

import { panierAPI } from "../../services/api";

import "./ClientPageHeader.css";

function ClientPageHeader({ nombreArticles }) {
  const [compteurPanier, setCompteurPanier] = useState(0);

  // Récupérer le nombre d'articles depuis le backend
  useEffect(() => {
    const chargerCompteur = async () => {
      try {
        const articles = await panierAPI.getAll();

        const nombre = Array.isArray(articles)
          ? articles.reduce(
              (total, article) =>
                total + Number(article.quantite || 0),
              0
            )
          : 0;

        setCompteurPanier(nombre);
      } catch (error) {
        console.error(
          "Erreur lors du chargement du compteur du panier :",
          error
        );
      }
    };

    chargerCompteur();

    // Actualiser le compteur après une modification du panier
    window.addEventListener("panierUpdated", chargerCompteur);

    return () => {
      window.removeEventListener("panierUpdated", chargerCompteur);
    };
  }, []);

  // Utiliser la valeur transmise par Panier.jsx si elle existe
  const compteurAffiche =
    typeof nombreArticles === "number"
      ? nombreArticles
      : compteurPanier;

  return (
    <header className="client-page-header">

      <div className="client-page-header-logo">
        <img src="/Logo.jpg" alt="Logo Pizza Pete's" />
      </div>

      <nav className="client-page-nav">
        <NavLink to="/client" end>
          Accueil
        </NavLink>

        <NavLink to="/client/menu">
          Menu
        </NavLink>

        <NavLink to="/client/suggestions">
          Suggestions
        </NavLink>

        <NavLink to="/client/favoris">
          Favoris
        </NavLink>

        <NavLink to="/client/historique">
          Mes commandes
        </NavLink>
      </nav>

      {/* Accès au panier */}
      <NavLink to="/client/panier" className="menu-cart-link">
        <ShoppingCart size={20} />
        <span>Panier</span>

        <span className="menu-cart-count">
          {compteurAffiche}
        </span>
      </NavLink>

    </header>
  );
}

export default ClientPageHeader;
