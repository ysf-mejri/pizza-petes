
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Heart,
  Package,
  ArrowLeft,
  ShoppingCart,
  SlidersHorizontal
} from "lucide-react";

import {
  favoriAPI,
  panierAPI,
  tailleAPI,
  pateAPI,
  garnitureAPI
} from "../services/api";

import ClientPageHeader from "../components/HeadersFooter/ClientPageHeader";
import Footer from "../components/HeadersFooter/Footer";
import Toast from "./Toast";
import "./Favoris.css";

const API_URL = "http://localhost:8080";

function Favoris() {
  const navigate = useNavigate();

  const [pizzas, setPizzas] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [nombreArticles, setNombreArticles] = useState(0);

  const [tailles, setTailles] = useState([]);
  const [pates, setPates] = useState([]);
  const [garnitures, setGarnitures] = useState([]);

  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  const [pizzaEnCours, setPizzaEnCours] = useState(null);
  const [suppressionEnCours, setSuppressionEnCours] = useState(null);

  // Construire l'adresse de l'image
  const obtenirImage = (imageUrl) => {
    if (!imageUrl) return "/Images/pizza-whole.png";

    if (imageUrl.startsWith("http")) {
      return imageUrl;
    }

    return `${API_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
  };

  // Actualiser le compteur du panier
  const actualiserCompteurPanier = async () => {
    try {
      const articles = await panierAPI.getAll();

      const total = (Array.isArray(articles) ? articles : []).reduce(
        (somme, article) => somme + Number(article.quantite || 0),
        0
      );

      setNombreArticles(total);
    } catch (error) {
      console.error("Erreur de récupération du panier :", error);
    }
  };

  // Charger les options de personnalisation
  const chargerOptions = async () => {
    try {
      const [taillesData, patesData, garnituresData] = await Promise.all([
        tailleAPI.getAll(),
        pateAPI.getAll(),
        garnitureAPI.getAll()
      ]);

      setTailles(Array.isArray(taillesData) ? taillesData : []);
      setPates(Array.isArray(patesData) ? patesData : []);
      setGarnitures(Array.isArray(garnituresData) ? garnituresData : []);
    } catch (error) {
      console.error("Erreur de chargement des options :", error);
    }
  };

  // Récupérer la taille moyenne
  const obtenirTailleMoyenne = () =>
    tailles.find(
      (taille) => taille.nom?.trim().toLowerCase() === "moyenne"
    );

  // Récupérer la pâte classique
  const obtenirPateClassique = () =>
    pates.find(
      (pate) => pate.nom?.trim().toLowerCase() === "classique"
    );

  // Calculer le prix total de la pizza
  const calculerPrixTotal = (pizza) => {
    const taille = obtenirTailleMoyenne();
    const pate = obtenirPateClassique();

    const supplementTaille = Number(taille?.supplement || 0);
    const supplementPate = Number(pate?.supplement || 0);

    const garnitureIds = Array.isArray(pizza.garnitureIds)
      ? pizza.garnitureIds
      : [];

    const supplementGarnitures = garnitureIds.reduce(
      (total, idGarniture) => {
        const garniture = garnitures.find(
          (g) => Number(g.idGarniture) === Number(idGarniture)
        );

        return total + Number(garniture?.prix || 0);
      },
      0
    );

    return (
      Number(pizza.prixBase || 0) +
      supplementTaille +
      supplementPate +
      supplementGarnitures
    );
  };

  // Charger les pizzas et commandes favorites
  const chargerFavoris = async () => {
    try {
      setChargement(true);
      setErreur("");

      const [pizzasData, commandesData] = await Promise.all([
        favoriAPI.getPizzas(),
        favoriAPI.getCommandes()
      ]);

      setPizzas(Array.isArray(pizzasData) ? pizzasData : []);
      setCommandes(Array.isArray(commandesData) ? commandesData : []);
    } catch (error) {
      console.error("Erreur chargement favoris :", error);
      setErreur("Impossible de charger vos favoris.");
    } finally {
      setChargement(false);
    }
  };

  // Chargement initial et synchronisation du panier
  useEffect(() => {
    chargerFavoris();
    chargerOptions();
    actualiserCompteurPanier();

    const synchroniserPanier = () => {
      actualiserCompteurPanier();
    };

    window.addEventListener("panierUpdated", synchroniserPanier);

    return () => {
      window.removeEventListener("panierUpdated", synchroniserPanier);
    };
  }, []);

  // Supprimer une pizza des favoris
  const supprimerPizza = async (idPizza) => {
    if (suppressionEnCours !== null) return;

    setSuppressionEnCours(idPizza);
    setErreur("");
    setMessage("");

    try {
      await favoriAPI.supprimerPizza(idPizza);

      setPizzas((anciennes) =>
        anciennes.filter(
          (pizza) => Number(pizza.idPizza) !== Number(idPizza)
        )
      );

      setMessage("Pizza retirée de vos favoris.");
    } catch (error) {
      console.error("Erreur suppression pizza favorite :", error);
      setErreur("Impossible de supprimer cette pizza des favoris.");
    } finally {
      setSuppressionEnCours(null);
    }
  };

  // Supprimer une commande des favoris
  const supprimerCommande = async (idCommande) => {
    if (suppressionEnCours !== null) return;

    setSuppressionEnCours(idCommande);
    setErreur("");
    setMessage("");

    try {
      await favoriAPI.supprimerCommande(idCommande);

      setCommandes((anciennes) =>
        anciennes.filter(
          (commande) =>
            Number(commande.idCommande) !== Number(idCommande)
        )
      );

      setMessage("Commande retirée de vos favoris.");
    } catch (error) {
      console.error("Erreur suppression commande favorite :", error);
      setErreur("Impossible de supprimer cette commande des favoris.");
    } finally {
      setSuppressionEnCours(null);
    }
  };

  // Ajouter une pizza favorite au panier
  const ajouterAuPanier = async (pizza) => {
    const id = Number(pizza.idPizza);

    if (!id || pizzaEnCours !== null) return;

    setPizzaEnCours(id);
    setErreur("");
    setMessage("");

    try {
      const tailleMoyenne = obtenirTailleMoyenne();
      const pateClassique = obtenirPateClassique();

      if (!tailleMoyenne || !pateClassique) {
        throw new Error(
          "La taille moyenne ou la pâte classique est introuvable."
        );
      }

      const garnitureIds = Array.isArray(pizza.garnitureIds)
        ? pizza.garnitureIds.map(Number)
        : [];

      await panierAPI.ajouter({
        idPizza: id,
        idTaille: tailleMoyenne.idTaille,
        idPate: pateClassique.idPate,
        garnitureIds,
        quantite: 1
      });

      await actualiserCompteurPanier();

      window.dispatchEvent(new Event("panierUpdated"));

      setMessage("Pizza ajoutée au panier avec succès !");
    } catch (error) {
      console.error("Erreur ajout panier :", error);
      setErreur(
        error.message || "Impossible d'ajouter cette pizza au panier."
      );
    } finally {
      setPizzaEnCours(null);
    }
  };

  return (
    <div className="favoris-page">
      <Toast
        message={message || erreur}
        title={erreur ? "Une erreur est survenue !" : "Opération réussie !"}
        type={erreur ? "error" : "success"}
      />

      {/* Nouveau header commun */}
      <ClientPageHeader nombreArticles={nombreArticles} />

      <main className="favoris-container">

        {/* Bouton retour */}
        <button
          type="button"
          className="retour-button"
          onClick={() => navigate("/client")}
        >
          <ArrowLeft size={17} />
          Retour
        </button>

        {/* Titre principal */}
        <section className="favoris-heading">
          <h1>Mes favoris</h1>
          <p>Retrouvez vos pizzas et commandes préférées.</p>
        </section>

        {chargement ? (
          <p className="favoris-loading">
            Chargement de vos favoris...
          </p>
        ) : (
          <>
            {/* SECTION DES PIZZAS FAVORITES */}
            <section className="favoris-section">
              <h2>Mes pizzas favorites</h2>

              {pizzas.length === 0 ? (
                <div className="favoris-empty-state">
                  <Heart size={35} />

                  <h3>Aucune pizza favorite</h3>

                  <p>
                    Ajoutez vos pizzas préférées depuis le menu.
                  </p>

                  <Link to="/menu" className="favoris-outline-button">
                    Découvrir le menu
                  </Link>
                </div>
              ) : (
                <div className="favoris-grid">
                  {pizzas.map((pizza) => {
                    const idPizza = Number(pizza.idPizza);

                    return (
                      <article
                        className="favoris-pizza-card"
                        key={pizza.idPizza}
                      >
                        <div className="favoris-pizza-image">
                          <img
                            src={obtenirImage(pizza.imageUrl)}
                            alt={pizza.nom}
                            onError={(e) => {
                              e.currentTarget.src =
                                "/Images/pizza-whole.png";
                            }}
                          />
                        </div>

                        <div className="favoris-pizza-heading">
                          <h3>{pizza.nom}</h3>

                          <button
                            type="button"
                            className="favoris-heart-button"
                            onClick={() => supprimerPizza(idPizza)}
                            disabled={
                              suppressionEnCours === idPizza
                            }
                            title="Retirer des favoris"
                            aria-label="Retirer des favoris"
                          >
                            <Heart size={23} fill="currentColor" />
                          </button>
                        </div>

                        <p className="favoris-pizza-description">
                          {pizza.description ||
                            "Une délicieuse pizza."}
                        </p>

                        <strong className="favoris-pizza-price">
                          {calculerPrixTotal(pizza).toFixed(2)} DT
                        </strong>

                        <div className="favoris-pizza-actions">
                          <button
                            type="button"
                            className="favoris-customize-button"
                            onClick={() =>
                              navigate(`/personnaliser/${idPizza}`)
                            }
                          >
                            <SlidersHorizontal size={16} />
                            Personnaliser
                          </button>

                          <button
                            type="button"
                            className="favoris-add-cart-button"
                            onClick={() => ajouterAuPanier(pizza)}
                            disabled={pizzaEnCours !== null}
                          >
                            <ShoppingCart size={16} />

                            {pizzaEnCours === idPizza
                              ? "Ajout..."
                              : "Ajouter au panier"}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* SECTION DES COMMANDES FAVORITES */}
            <section className="favoris-section">
              <h2>Mes commandes favorites</h2>

              {commandes.length === 0 ? (
                <div className="favoris-empty-state">
                  <Package size={35} />

                  <h3>Aucune commande favorite</h3>

                  <p>
                    Vos commandes préférées apparaîtront ici.
                  </p>
                </div>
              ) : (
                <div className="favoris-commandes-list">
                  {commandes.map((commande) => (
                    <article
                      className="favoris-commande-card"
                      key={commande.idCommande}
                    >
                      <div className="favoris-commande-info">
                        <h3>
                          Commande #{commande.idCommande}
                        </h3>

                        <p>
                          {commande.description ||
                            commande.dateCommande ||
                            "Commande enregistrée"}
                        </p>
                      </div>

                      <div className="favoris-commande-actions">
                        <strong className="favoris-price">
                          {Number(commande.total || 0).toFixed(2)} DT
                        </strong>

                        <button
                          type="button"
                          className="favoris-outline-button"
                          onClick={() =>
                            supprimerCommande(commande.idCommande)
                          }
                          disabled={
                            suppressionEnCours === commande.idCommande
                          }
                        >
                          Retirer des favoris
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* Nouveau footer commun */}
      <Footer />
    </div>
  );
}

export default Favoris;
