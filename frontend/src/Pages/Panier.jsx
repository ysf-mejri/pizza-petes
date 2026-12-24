
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  ArrowLeft,
  ShoppingBag,
  Plus,
  ReceiptText
} from "lucide-react";

import { panierAPI } from "../services/api";

import ClientPageHeader from "../components/HeadersFooter/ClientPageHeader";
import Footer from "../components/HeadersFooter/Footer";
import PanierBoutons from "./PanierBoutons";

import "./Panier.css";

const API_URL = "http://localhost:8080";

function Panier() {
  const navigate = useNavigate();

  const [articles, setArticles] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  // Obtenir l'image de la pizza
  const obtenirImage = (imageUrl) => {
    if (!imageUrl) return "/Images/pizza-whole.png";

    if (imageUrl.startsWith("http")) return imageUrl;

    return `${API_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
  };

  // Charger les articles du panier
  const chargerPanier = useCallback(async () => {
    try {
      setChargement(true);
      setErreur("");

      const resultat = await panierAPI.getAll();

      setArticles(Array.isArray(resultat) ? resultat : []);
    } catch (error) {
      console.error("Erreur lors du chargement du panier :", error);
      setErreur(error.message || "Impossible de charger votre panier.");
    } finally {
      setChargement(false);
    }
  }, []);

  // Chargement initial et synchronisation
  useEffect(() => {
    chargerPanier();

    const synchroniserPanier = () => {
      chargerPanier();
    };

    window.addEventListener("panierUpdated", synchroniserPanier);

    return () => {
      window.removeEventListener("panierUpdated", synchroniserPanier);
    };
  }, [chargerPanier]);

  // Nombre total d'articles
  const nombreArticles = articles.reduce(
    (total, article) => total + Number(article.quantite || 0),
    0
  );

  // Total du panier
  const total = articles.reduce(
    (somme, article) =>
      somme +
      Number(article.prixUnitaire || 0) *
      Number(article.quantite || 0),
    0
  );

  // Formatage du prix
  const formaterPrix = (prix) => {
    return `${Number(prix || 0).toFixed(2)} DT`;
  };

  // Navigation
  const continuerAchats = () => {
    navigate("/client/menu");
  };

  const passerCommande = () => {
    navigate("/client/validation-commande");
  };

  return (
    <div className="panier-page">

      <ClientPageHeader nombreArticles={nombreArticles} />

      <main className="panier-main">

        {/* Bouton retour */}
        <button
          type="button"
          className="retour-button"
          onClick={() => navigate("/client")}
        >
          <ArrowLeft size={17} />
          Retour
        </button>

        {/* Titre */}
        <section className="panier-introduction">
          <div className="panier-title-icon">
            <ShoppingCart size={27} />
          </div>

          <div>
            <h1>Mon panier</h1>
            <p>
              Retrouvez vos pizzas et préparez votre commande.
            </p>
          </div>
        </section>

        {chargement ? (

          <div className="panier-message">
            <div className="panier-loader"></div>
            <p>Chargement de votre panier...</p>
          </div>

        ) : erreur ? (

          <div className="panier-message panier-message-error">
            <ShoppingCart size={40} />
            <h2>Une erreur est survenue</h2>
            <p>{erreur}</p>

            <button
              type="button"
              onClick={chargerPanier}
            >
              Réessayer
            </button>
          </div>

        ) : articles.length === 0 ? (

          <section className="panier-empty">

            <div className="panier-empty-icon">
              <ShoppingBag size={55} />
            </div>

            <h2>Votre panier est vide</h2>

            <p>
              Vous n'avez pas encore ajouté de pizza.
              Découvrez notre menu et choisissez vos préférées !
            </p>

            <button
              type="button"
              className="panier-primary-button"
              onClick={continuerAchats}
            >
              <ShoppingBag size={18} />
              Découvrir nos pizzas
            </button>

          </section>

        ) : (

          <div className="panier-content">

            {/* Liste des articles */}
            <section className="panier-items-section">

              <div className="panier-section-heading">
                <div>
                  <h2>Votre sélection</h2>

                  <p>
                    {nombreArticles} article(s) dans votre panier
                  </p>
                </div>

                <button
                  type="button"
                  className="panier-continue-link"
                  onClick={continuerAchats}
                >
                  <Plus size={17} />
                  Ajouter une pizza
                </button>
              </div>

              <div className="panier-liste">

                {articles.map((article) => {
                  const quantite = Number(article.quantite || 0);
                  const prixUnitaire = Number(article.prixUnitaire || 0);
                  const sousTotalArticle = prixUnitaire * quantite;

                  return (
                    <article
                      className="panier-article"
                      key={article.idArticle}
                    >

                      {/* Image */}
                      <div className="panier-article-image">
                        <img
                          src={obtenirImage(article.imageUrl)}
                          alt={article.nomPizza}
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src =
                              "/Images/pizza-whole.png";
                          }}
                        />
                      </div>

                      {/* Informations */}
                      <div className="panier-article-infos">

                        <div className="panier-article-heading">
                          <h3>{article.nomPizza}</h3>
                        </div>

                        <div className="panier-personnalisation">

                          <p>
                            <span>Taille :</span>
                            {article.nomTaille || "Moyenne"}
                          </p>

                          <p>
                            <span>Pâte :</span>
                            {article.nomPate || "Classique"}
                          </p>

                          <p>
                            <span>Garnitures :</span>
                            {Array.isArray(article.garnitures) &&
                            article.garnitures.length > 0
                              ? article.garnitures.join(", ")
                              : "Aucune"}
                          </p>

                        </div>

                        {/* Commentaire */}
                        {article.commentaire?.trim() && (
                          <div className="panier-article-commentaire">
                            <strong>Commentaire :</strong>
                            <p>{article.commentaire}</p>
                          </div>
                        )}

                        <div className="panier-article-footer">

                          <div className="panier-quantite">
                            Quantité :
                            <strong>{quantite}</strong>

                            {/* US10 : Modification et suppression */}
                            <PanierBoutons
                              article={article}
                              onChange={chargerPanier}
                            />
                          </div>

                          <p className="panier-prix-unitaire">
                            Prix unitaire :
                            <strong>
                              {formaterPrix(prixUnitaire)}
                            </strong>
                          </p>

                        </div>

                        {/* Sous-total */}
                        {quantite > 1 && (
                          <p className="panier-sous-total">
                            Sous-total :
                            <strong>
                              {formaterPrix(sousTotalArticle)}
                            </strong>
                          </p>
                        )}

                      </div>

                    </article>
                  );
                })}

              </div>

              {/* Continuer les achats */}
              <button
                type="button"
                className="panier-back-menu"
                onClick={continuerAchats}
              >
                <ArrowLeft size={17} />
                Continuer mes achats
              </button>

            </section>

            {/* Résumé de la commande */}
            <aside className="panier-summary">

              <div className="panier-summary-heading">
                <ReceiptText size={22} />
                <h2>Résumé de la commande</h2>
              </div>

              <div className="panier-summary-line">
                <span>Nombre d'articles</span>
                <strong>{nombreArticles}</strong>
              </div>

              <div className="panier-summary-line">
                <span>Sous-total</span>
                <strong>{formaterPrix(total)}</strong>
              </div>

              <div className="panier-summary-line">
                <span>Livraison</span>
                <strong>À confirmer</strong>
              </div>

              <div className="panier-summary-divider"></div>

              <div className="panier-summary-total">
                <span>Total</span>
                <strong>{formaterPrix(total)}</strong>
              </div>

              <button
                type="button"
                className="panier-checkout-button"
                onClick={passerCommande}
              >
                Passer à la commande
              </button>

              <p className="panier-summary-note">
                Vérifiez vos pizzas avant de confirmer votre commande.
              </p>

            </aside>

          </div>

        )}

      </main>

      <Footer />

    </div>
  );
}

export default Panier;
