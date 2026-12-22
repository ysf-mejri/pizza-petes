
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  SlidersHorizontal,
  ArrowLeft,
  Heart
} from "lucide-react";

import {
  profilAPI,
  pizzaAPI,
  panierAPI,
  tailleAPI,
  pateAPI,
  garnitureAPI,
  favoriAPI
} from "../services/api";

import ClientPageHeader from "../components/HeadersFooter/ClientPageHeader";
import Footer from "../components/HeadersFooter/Footer";
import Toast from "./Toast";
import "./Menu.css";

const API_URL = "http://localhost:8080";

function Menu() {
  const navigate = useNavigate();

  const [profil, setProfil] = useState(null);
  const [pizzas, setPizzas] = useState([]);

  const [tailles, setTailles] = useState([]);
  const [pates, setPates] = useState([]);
  const [garnitures, setGarnitures] = useState([]);

  const [nombreArticles, setNombreArticles] = useState(0);
  const [favoris, setFavoris] = useState([]);

  const [chargement, setChargement] = useState(true);
  const [pizzaEnCours, setPizzaEnCours] = useState(null);
  const [favoriEnCours, setFavoriEnCours] = useState(null);

  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");

  // ACTUALISER LE COMPTEUR DU PANIER
  const actualiserCompteurPanier = async () => {
    try {
      const articles = await panierAPI.getAll();

      const total = (Array.isArray(articles) ? articles : []).reduce(
        (somme, article) =>
          somme + Number(article.quantite || 0),
        0
      );

      setNombreArticles(total);
    } catch (error) {
      console.error("Erreur de récupération du panier :", error);
    }
  };

  // OBTENIR L'IMAGE DE LA PIZZA
  const obtenirImage = (imageUrl) => {
    if (!imageUrl) return "/Images/pizza-whole.png";

    if (imageUrl.startsWith("http")) return imageUrl;

    return `${API_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
  };

  // CHARGER LES PIZZAS FAVORITES
  const chargerFavoris = async () => {
    try {
      const favorisData = await favoriAPI.getPizzas();

      const ids = (Array.isArray(favorisData) ? favorisData : [])
        .map((pizza) => Number(pizza.idPizza));

      setFavoris(ids);
    } catch (error) {
      console.error("Erreur de chargement des favoris :", error);
    }
  };

  // CHARGEMENT DU PROFIL ET DES PIZZAS
  useEffect(() => {
    const chargerDonnees = async () => {
      setChargement(true);
      setErreur("");

      try {
        const pizzasData = await pizzaAPI.getCatalogueClient();

        setPizzas(Array.isArray(pizzasData) ? pizzasData : []);
      } catch (error) {
        console.error("Erreur de chargement des pizzas :", error);

        setErreur(
          "Impossible de charger les pizzas. Vérifiez votre connexion."
        );
      }

      try {
        const profilData = await profilAPI.getProfil();
        setProfil(profilData);
      } catch (error) {
        console.error("Erreur de chargement du profil :", error);
      }

      setChargement(false);
    };

    chargerDonnees();
    chargerFavoris();
  }, []);

  // SYNCHRONISATION DU PANIER
  useEffect(() => {
    actualiserCompteurPanier();

    const synchroniserPanier = () => {
      actualiserCompteurPanier();
    };

    window.addEventListener("panierUpdated", synchroniserPanier);

    return () => {
      window.removeEventListener("panierUpdated", synchroniserPanier);
    };
  }, []);

  // CHARGEMENT DES OPTIONS
  useEffect(() => {
    const chargerOptions = async () => {
      try {
        const [taillesData, patesData, garnituresData] =
          await Promise.all([
            tailleAPI.getAll(),
            pateAPI.getAll(),
            garnitureAPI.getAll()
          ]);

        setTailles(Array.isArray(taillesData) ? taillesData : []);
        setPates(Array.isArray(patesData) ? patesData : []);
        setGarnitures(
          Array.isArray(garnituresData) ? garnituresData : []
        );
      } catch (error) {
        console.error("Erreur de chargement des options :", error);
      }
    };

    chargerOptions();
  }, []);

  // RÉCUPÉRER LA TAILLE MOYENNE
  const obtenirTailleMoyenne = () => {
    return tailles.find(
      (t) => t.nom?.trim().toLowerCase() === "moyenne"
    );
  };

  // RÉCUPÉRER LA PÂTE CLASSIQUE
  const obtenirPateClassique = () => {
    return pates.find(
      (p) => p.nom?.trim().toLowerCase() === "classique"
    );
  };

  // CALCUL DU PRIX TOTAL
  const calculerPrixTotal = (pizza) => {
    const tailleMoyenne = obtenirTailleMoyenne();
    const pateClassique = obtenirPateClassique();

    const supplementTaille = Number(
      tailleMoyenne?.supplement || 0
    );

    const supplementPate = Number(
      pateClassique?.supplement || 0
    );

    const garnitureIds = Array.isArray(pizza.garnitureIds)
      ? pizza.garnitureIds
      : [];

    const supplementGarnitures = garnitureIds.reduce(
      (total, idGarniture) => {
        const garniture = garnitures.find(
          (g) =>
            Number(g.idGarniture) === Number(idGarniture)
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

  // AJOUT OU SUPPRESSION D'UN FAVORI
  const basculerFavori = async (pizza) => {
    const idPizza = Number(pizza.idPizza);

    if (!idPizza || favoriEnCours !== null) return;

    const dejaFavori = favoris.includes(idPizza);

    setFavoriEnCours(idPizza);
    setMessage("");
    setErreur("");

    try {
      if (dejaFavori) {
        await favoriAPI.supprimerPizza(idPizza);

        setFavoris((anciens) =>
          anciens.filter((id) => id !== idPizza)
        );

        setMessage("Pizza retirée de vos favoris.");
      } else {
        await favoriAPI.ajouterPizza(idPizza);

        setFavoris((anciens) =>
          anciens.includes(idPizza)
            ? anciens
            : [...anciens, idPizza]
        );

        setMessage("Pizza ajoutée à vos favoris !");
      }
    } catch (error) {
      console.error("Erreur de gestion des favoris :", error);

      setErreur(
        error.message || "Impossible de modifier vos favoris."
      );
    } finally {
      setFavoriEnCours(null);
    }
  };

  // AJOUT AU PANIER AVEC OPTIONS PAR DÉFAUT
  const ajouterAuPanier = async (pizza) => {
    const id = Number(pizza.idPizza);

    if (!id || pizzaEnCours !== null) return;

    setPizzaEnCours(id);
    setMessage("");
    setErreur("");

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
        error.message ||
          "Impossible d'ajouter cette pizza au panier. Veuillez réessayer."
      );
    } finally {
      setPizzaEnCours(null);
    }
  };

  // PIZZAS DISPONIBLES
  const pizzasDisponibles = useMemo(
    () => pizzas.filter((pizza) => pizza.disponible === true),
    [pizzas]
  );

  // AFFICHAGE PENDANT LE CHARGEMENT
  if (chargement) {
    return (
      <div className="menu-page">
        <ClientPageHeader nombreArticles={nombreArticles} />
        <p className="menu-state-message">
          Chargement du menu...
        </p>
        <Footer />
      </div>
    );
  }

  return (
    <div className="menu-page">
      <Toast
        message={message || erreur}
        title={
          erreur
            ? "Une erreur est survenue !"
            : "Opération réussie !"
        }
        type={erreur ? "error" : "success"}
      />

      {/* HEADER COMMUN */}
      <ClientPageHeader nombreArticles={nombreArticles} />

      <main className="menu-main">
        <button
          type="button"
          className="retour-button"
          onClick={() => navigate("/client")}
        >
          <ArrowLeft size={17} />
          Retour
        </button>

        <section className="menu-welcome">
          <h1>Bonjour, {profil?.prenom || "Client"} !</h1>
          <p>Que voulez-vous manger aujourd’hui ?</p>
        </section>

        {/* PIZZA SURPRISE */}
        <section className="menu-surprise-banner">
          <div className="menu-surprise-content">
            <div className="menu-surprise-title">
              <span className="menu-surprise-badge">
                −50 %
              </span>
              <h2>Pizza surprise du jour</h2>
            </div>

            <p>
              Découvrez-la et profitez de la réduction.
            </p>
          </div>

          <Link
            to="/suggestions"
            className="menu-surprise-button"
          >
            Voir la surprise
          </Link>
        </section>

        {/* CATALOGUE */}
        <section className="menu-catalogue">
          {erreur && pizzas.length === 0 ? (
            <p className="menu-state-message menu-error">
              {erreur}
            </p>
          ) : pizzasDisponibles.length === 0 ? (
            <p className="menu-state-message">
              Aucune pizza disponible pour le moment.
            </p>
          ) : (
            <div className="menu-pizzas-grid">
              {pizzasDisponibles.map((pizza) => {
                const idPizza = Number(pizza.idPizza);
                const estFavori = favoris.includes(idPizza);

                return (
                  <article
                    className="menu-pizza-card"
                    key={pizza.idPizza}
                  >
                    <div className="menu-pizza-image">
                      <img
                        src={obtenirImage(pizza.imageUrl)}
                        alt={pizza.nom}
                        onError={(e) => {
                          e.currentTarget.src =
                            "/Images/pizza-whole.png";
                        }}
                      />
                    </div>

                    <div className="menu-pizza-heading">
                      <h2>{pizza.nom}</h2>

                      {/* BOUTON FAVORI : STYLE DE L'ANCIEN MENU */}
                      <button
                        type="button"
                        className={`menu-favorite-button ${
                          estFavori ? "is-favorite" : ""
                        }`}
                        onClick={() => basculerFavori(pizza)}
                        disabled={favoriEnCours === idPizza}
                        aria-label={
                          estFavori
                            ? "Retirer des favoris"
                            : "Ajouter aux favoris"
                        }
                        title={
                          estFavori
                            ? "Retirer des favoris"
                            : "Ajouter aux favoris"
                        }
                      >
                        <Heart
                          size={22}
                          fill={
                            estFavori
                              ? "currentColor"
                              : "none"
                          }
                        />
                      </button>
                    </div>

                    <p className="menu-pizza-description">
                      {pizza.description ||
                        "Une délicieuse pizza."}
                    </p>

                    <strong className="menu-pizza-price">
                      {calculerPrixTotal(pizza).toFixed(2)} DT
                    </strong>

                    <div className="menu-pizza-actions">
                      <button
                        type="button"
                        className="menu-customize-button"
                        onClick={() =>
                          navigate(
                            `/personnaliser/${pizza.idPizza}`
                          )
                        }
                      >
                        <SlidersHorizontal size={17} />
                        Personnaliser
                      </button>

                      <button
                        type="button"
                        className="menu-add-cart-button"
                        onClick={() => ajouterAuPanier(pizza)}
                        disabled={pizzaEnCours !== null}
                      >
                        <ShoppingCart size={17} />

                        {pizzaEnCours === idPizza
                          ? "Ajout en cours..."
                          : "Ajouter au panier"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* FOOTER COMMUN */}
      <Footer />
    </div>
  );
}

export default Menu;
