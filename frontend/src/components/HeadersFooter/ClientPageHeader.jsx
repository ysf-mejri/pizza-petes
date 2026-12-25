
import React, { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { ShoppingCart, LogOut } from "lucide-react";
import { panierAPI } from "../../services/api";
import "./ClientPageHeader.css";

function ClientPageHeader({ onLogout }) {
  const [nombreArticles, setNombreArticles] = useState(0);

  useEffect(() => {
    let actif = true;

    async function chargerCompteur() {
      try {
        const panier = await panierAPI.getAll();

        // Adapter la lecture aux formats habituels de réponse.
        const articles = Array.isArray(panier)
          ? panier
          : panier?.articles ??
            panier?.lignes ??
            panier?.items ??
            panier?.lignesPanier ??
            [];

        const total = articles.reduce(
          (somme, article) =>
            somme + Number(article.quantite ?? 0),
          0
        );

        if (actif) {
          setNombreArticles(total);
        }
      } catch (error) {
        console.error("Erreur chargement compteur panier :", error);
      }
    }

    chargerCompteur();

    window.addEventListener("panierUpdated", chargerCompteur);

    return () => {
      actif = false;
      window.removeEventListener("panierUpdated", chargerCompteur);
    };
  }, []);

  return (
    <header className="client-page-header">
      <Link
        to="/client"
        className="client-page-header-logo"
        aria-label="Retour à l'accueil client"
      >
        <img src="/Logo.jpg" alt="Logo Pizza Pete's" />
      </Link>

      <nav className="client-page-nav" aria-label="Navigation client">
        <NavLink to="/client" end>Accueil</NavLink>
        <NavLink to="/client/menu">Menu</NavLink>
        <NavLink to="/client/suggestions">Suggestions</NavLink>
        <NavLink to="/client/favoris">Favoris</NavLink>
        <NavLink to="/client/historique">Mes commandes</NavLink>
      </nav>

      <div className="client-page-actions">
        <Link to="/client/panier" className="menu-cart-link">
          <ShoppingCart size={20} />
          Panier
          <span className="menu-cart-count">{nombreArticles}</span>
        </Link>

        {onLogout && (
          <button
            type="button"
            className="client-page-logout"
            onClick={onLogout}
          >
            <LogOut size={18} />
            Déconnexion
          </button>
        )}
      </div>
    </header>
  );
}

export default ClientPageHeader;
