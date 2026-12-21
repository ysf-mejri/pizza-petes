
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingCart, SlidersHorizontal, ArrowLeft } from "lucide-react";

import {
  profilAPI,
  pizzaAPI,
  favoriAPI,
  panierAPI,
  tailleAPI,
  pateAPI,
  garnitureAPI
} from "../services/api";

import Toast from "./Toast";
import "./Menu.css";

const API_URL = "http://localhost:8080";

function Menu() {
  const navigate = useNavigate();

  const [profil, setProfil] = useState(null);
  const [pizzas, setPizzas] = useState([]);
  const [favorisIds, setFavorisIds] = useState(new Set());
  const [categorieActive, setCategorieActive] = useState("Toutes");

  const [tailles, setTailles] = useState([]);
  const [pates, setPates] = useState([]);
  const [garnitures, setGarnitures] = useState([]);

  const [nombreArticles, setNombreArticles] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [pizzaEnCours, setPizzaEnCours] = useState(null);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");

  // ACTUALISER LE COMPTEUR DU PANIER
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

  // OBTENIR L'IMAGE DE LA PIZZA
  const obtenirImage = (imageUrl) => {
    if (!imageUrl) return "/Images/pizza-whole.png";
    if (imageUrl.startsWith("http")) return imageUrl;

    return `${API_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
  };

  // CHARGEMENT DES DONNÉES PRINCIPALES
  useEffect(() => {
    const chargerDonnees = async () => {
      setChargement(true);
      setErreur("");

      try {
        const [profilData, pizzasData, favorisData] = await Promise.all([
          profilAPI.getProfil(),
          pizzaAPI.getCatalogueClient(),
          favoriAPI.getPizzas()
        ]);

        setProfil(profilData);
        setPizzas(pizzasData || []);

        const ids = new Set(
          (favorisData || []).map((pizza) => Number(pizza.idPizza))
        );

        setFavorisIds(ids);
      } catch (error) {
        console.error("Erreur de chargement :", error);
        setErreur(
          "Impossible de charger le menu. Vérifiez votre connexion."
        );
      } finally {
        setChargement(false);
      }
    };

    chargerDonnees();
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
        const [taillesData, patesData, garnituresData] = await Promise.all([
          tailleAPI.getAll(),
          pateAPI.getAll(),
          garnitureAPI.getAll()
        ]);

        setTailles(taillesData || []);
        setPates(patesData || []);
        setGarnitures(garnituresData || []);
      } catch (error) {
        console.error("Erreur de chargement des options :", error);
      }
    };

    chargerOptions();
  }, []);

  // CALCUL DU PRIX TOTAL
  const calculerPrixTotal = (pizza) => {
    const taille = tailles.find(
      (t) => Number(t.idTaille) === Number(pizza.idTaille)
    );

    const pate = pates.find(
      (p) => Number(p.idPate) === Number(pizza.idPate)
    );

    const supplementTaille = Number(taille?.supplement || 0);
    const supplementPate = Number(pate?.supplement || 0);

    const supplementGarnitures = (pizza.garnitureIds || []).reduce(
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

  // AJOUT / SUPPRESSION DES FAVORIS
  const gererFavori = async (pizza) => {
    const id = Number(pizza.idPizza);

    if (!id || pizzaEnCours !== null) return;

    const dejaFavori = favorisIds.has(id);

    setPizzaEnCours(id);
    setMessage("");
    setErreur("");

    try {
      if (dejaFavori) {
        await favoriAPI.supprimerPizza(id);

        setFavorisIds((anciens) => {
          const nouveaux = new Set(anciens);
          nouveaux.delete(id);
          return nouveaux;
        });

        setMessage("Pizza retirée de vos favoris.");
      } else {
        await favoriAPI.ajouterPizza(id);

        setFavorisIds((anciens) => {
          const nouveaux = new Set(anciens);
          nouveaux.add(id);
          return nouveaux;
        });

        setMessage("Pizza ajoutée à vos favoris !");
      }
    } catch (error) {
      console.error("Erreur favoris :", error);
      setErreur(
        "Impossible de modifier vos favoris. Veuillez réessayer."
      );
    } finally {
      setPizzaEnCours(null);
    }
  };

  // AJOUT AU PANIER
  const ajouterAuPanier = async (pizza) => {
    const id = Number(pizza.idPizza);

    if (!id || pizzaEnCours !== null) return;

    setPizzaEnCours(id);
    setMessage("");
    setErreur("");

    try {
      await panierAPI.ajouter({
        idPizza: id,
        quantite: 1,
        garnitureIds: []
      });

      await actualiserCompteurPanier();
      window.dispatchEvent(new Event("panierUpdated"));

      setMessage("Pizza ajoutée au panier avec succès !");
    } catch (error) {
      console.error("Erreur ajout panier :", error);
      setErreur(
        "Impossible d'ajouter cette pizza au panier. Veuillez réessayer."
      );
    } finally {
      setPizzaEnCours(null);
    }
  };

  // FILTRAGE DES PIZZAS
  const pizzasDisponibles = useMemo(
    () => pizzas.filter((pizza) => pizza.disponible),
    [pizzas]
  );

  const pizzasFiltrees = useMemo(() => {
    if (categorieActive === "Toutes") return pizzasDisponibles;

    return pizzasDisponibles.filter((pizza) => {
      const categorie = pizza.categorie?.nom || pizza.categorie || "";
      return String(categorie).toLowerCase() === categorieActive.toLowerCase();
    });
  }, [pizzasDisponibles, categorieActive]);

  if (chargement) {
    return (
      <div className="menu-page">
        <p className="menu-state-message">Chargement du menu...</p>
      </div>
    );
  }

  return (
    <div className="menu-page">
      <Toast
        message={message || erreur}
        title={erreur ? "Une erreur est survenue !" : "Opération réussie !"}
        type={erreur ? "error" : "success"}
      />

      {/* HEADER */}
      <header className="menu-navbar">
        <Link to="/menu" className="menu-logo">
          <img src="/Logo.jpg" alt="Logo Pizza Pete's" />
        </Link>

        <nav className="menu-nav-links">
          <Link to="/menu" className="menu-nav-link active">
            Menu
          </Link>

          <Link to="/suggestions" className="menu-nav-link">
            Suggestions
          </Link>

          <Link to="/favoris" className="menu-nav-link">
            Favoris
          </Link>

          <Link to="/mes-commandes" className="menu-nav-link">
            Mes commandes
          </Link>
        </nav>

        <Link to="/panier" className="menu-cart-link">
          <ShoppingCart size={20} />
          Panier
          <span className="menu-cart-count">{nombreArticles}</span>
        </Link>
      </header>

      {/* CONTENU */}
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
              <span className="menu-surprise-badge">−50 %</span>
              <h2>Pizza surprise du jour</h2>
            </div>
            <p>Découvrez-la et profitez de la réduction.</p>
          </div>

          <Link to="/suggestions" className="menu-surprise-button">
            Voir la surprise
          </Link>
        </section>

        {/* FILTRES */}
        <div className="menu-category-filters" aria-label="Filtrer les pizzas">
          {["Toutes", "Pâte", "Garniture", "Taille"].map((categorie) => (
            <button
              key={categorie}
              type="button"
              className={`menu-category-filter ${
                categorieActive === categorie ? "active" : ""
              }`}
              onClick={() => setCategorieActive(categorie)}
              aria-pressed={categorieActive === categorie}
            >
              {categorie}
            </button>
          ))}
        </div>

        {/* CATALOGUE */}
        <section className="menu-catalogue">
          {pizzasDisponibles.length === 0 ? (
            <p className="menu-state-message">
              Aucune pizza disponible pour le moment.
            </p>
          ) : pizzasFiltrees.length === 0 ? (
            <p className="menu-state-message">
              Aucune pizza trouvée dans cette catégorie.
            </p>
          ) : (
            <div className="menu-pizzas-grid">
              {pizzasFiltrees.map((pizza) => {
                const idPizza = Number(pizza.idPizza);
                const estFavori = favorisIds.has(idPizza);

                return (
                  <article className="menu-pizza-card" key={pizza.idPizza}>
                    <div className="menu-pizza-image">
                      <img
                        src={obtenirImage(pizza.imageUrl)}
                        alt={pizza.nom}
                        onError={(e) => {
                          e.currentTarget.src = "/Images/pizza-whole.png";
                        }}
                      />
                    </div>

                    <div className="menu-pizza-heading">
                      <h2>{pizza.nom}</h2>

                      <button
                        type="button"
                        className={`menu-favorite-button ${
                          estFavori ? "is-favorite" : ""
                        }`}
                        onClick={() => gererFavori(pizza)}
                        disabled={pizzaEnCours === idPizza}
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
                          size={23}
                          fill={estFavori ? "currentColor" : "none"}
                        />
                      </button>
                    </div>

                    <p className="menu-pizza-description">
                      {pizza.description || "Une délicieuse pizza."}
                    </p>

                    <strong className="menu-pizza-price">
                      {calculerPrixTotal(pizza).toFixed(2)} DT
                    </strong>

                    <div className="menu-pizza-actions">
                      <button
                        type="button"
                        className="menu-customize-button"
                        onClick={() =>
                          navigate(`/personnaliser/${pizza.idPizza}`)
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

      {/* FOOTER */}
      <footer className="client-footer">
        <p>Pizza Pete's — Votre pizza, votre plaisir !</p>
        <p>© 2026 Pizza Pete's - Tous droits réservés.</p>
        <p>Contact : pizzapetes@gmail.com</p>
      </footer>
    </div>
  );
}

export default Menu;
