
import { useEffect, useState } from "react";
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

import "./Panier.css";

const API_URL = "http://localhost:8080";

function Panier() {
  const navigate = useNavigate();

  const [articles, setArticles] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  // OBTENIR L'IMAGE DE LA PIZZA
  const obtenirImage = (imageUrl) => {
    if (!imageUrl) return "/Images/pizza-whole.png";

    if (imageUrl.startsWith("http")) return imageUrl;

    return `${API_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
  };

  // CHARGEMENT DU PANIER
  const chargerPanier = async () => {
    try {
      setChargement(true);
      setErreur("");

      const resultat = await panierAPI.getAll();

      setArticles(Array.isArray(resultat) ? resultat : []);
    } catch (error) {
      console.error("Erreur chargement panier :", error);
      setErreur("Impossible de charger votre panier.");
    } finally {
      setChargement(false);
    }
  };

  // CHARGEMENT INITIAL ET SYNCHRONISATION
  useEffect(() => {
    chargerPanier();

    const synchroniserPanier = () => {
      chargerPanier();
    };

    window.addEventListener("panierUpdated", synchroniserPanier);

    return () => {
      window.removeEventListener("panierUpdated", synchroniserPanier);
    };
  }, []);

  // CALCUL DU NOMBRE TOTAL D'ARTICLES
  const nombreArticles = articles.reduce(
    (total, article) => total + Number(article.quantite || 0),
    0
  );

  // CALCUL DU TOTAL : PRIX UNITAIRE × QUANTITÉ
  const total = articles.reduce(
    (somme, article) =>
      somme +
      Number(article.prixUnitaire || 0) *
      Number(article.quantite || 0),
    0
  );

  // FORMATAGE DU PRIX
  const formaterPrix = (prix) => {
    return `${Number(prix || 0).toFixed(2)} DT`;
  };

  // RETOUR AU MENU
  const continuerAchats = () => {
    navigate("/menu");
  };

  // PASSER À LA COMMANDE
  const passerCommande = () => {
    navigate("/validation-commande");
  };

  return (
    <div className="panier-page">

      {/* HEADER COMMUN */}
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

        {/* TITRE */}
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

          /* PANIER VIDE */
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

          /* PANIER AVEC ARTICLES */
          <div className="panier-content">

            {/* LISTE DES ARTICLES */}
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

                  const sousTotalArticle =
                    Number(article.prixUnitaire || 0) *
                    Number(article.quantite || 0);

                  return (
                    <article
                      className="panier-article"
                      key={article.idArticle}
                    >

                      {/* IMAGE */}
                      <div className="panier-article-image">
                        <img
                          src={obtenirImage(article.imageUrl)}
                          alt={article.nomPizza}
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = "/Images/pizza-whole.png";
                          }}
                        />
                      </div>

                      {/* INFORMATIONS */}
                      <div className="panier-article-infos">

                        <div className="panier-article-heading">
                          <h3>{article.nomPizza}</h3>

                          <strong className="panier-article-price">
                            {formaterPrix(article.prixUnitaire)}
                          </strong>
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

                        <div className="panier-article-footer">

                          <div className="panier-quantite">
                            Quantité :
                            <strong>{article.quantite}</strong>
                          </div>

                          <p className="panier-prix-unitaire">
                            Prix unitaire :
                            <strong>
                              {formaterPrix(article.prixUnitaire)}
                            </strong>
                          </p>

                        </div>

                        <p className="panier-sous-total">
                          Sous-total :
                          <strong>
                            {formaterPrix(sousTotalArticle)}
                          </strong>
                        </p>

                      </div>

                    </article>
                  );
                })}

              </div>

              {/* CONTINUER LES ACHATS */}
              <button
                type="button"
                className="panier-back-menu"
                onClick={continuerAchats}
              >
                <ArrowLeft size={17} />
                Continuer mes achats
              </button>

            </section>

            {/* RÉSUMÉ DE LA COMMANDE */}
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

      {/* FOOTER COMMUN */}
      <Footer />

    </div>
  );
}

export default Panier;
