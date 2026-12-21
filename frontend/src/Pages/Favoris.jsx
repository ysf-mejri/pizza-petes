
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

  // CONSTRUIRE L'ADRESSE DE L'IMAGE
  const obtenirImage = (imageUrl) => {
    if (!imageUrl) {
      return "/Images/pizza-whole.png";
    }

    if (imageUrl.startsWith("http")) {
      return imageUrl;
    }

    return `${API_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
  };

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

  // CHARGER LES OPTIONS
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

  // CALCULER LE PRIX TOTAL DE LA PIZZA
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

  // CHARGER LES FAVORIS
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

  // CHARGEMENT INITIAL ET SYNCHRONISATION DU PANIER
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

  // SUPPRIMER UNE PIZZA DES FAVORIS
  const supprimerPizza = async (idPizza) => {
    try {
      setErreur("");
      setMessage("");

      await favoriAPI.supprimerPizza(idPizza);

      setPizzas((anciens) =>
        anciens.filter(
          (pizza) => Number(pizza.idPizza) !== Number(idPizza)
        )
      );

      setMessage("Pizza retirée de vos favoris.");
    } catch (error) {
      console.error("Erreur suppression pizza favorite :", error);
      setErreur("Impossible de supprimer cette pizza des favoris.");
    }
  };

  // SUPPRIMER UNE COMMANDE DES FAVORIS
  const supprimerCommande = async (idCommande) => {
    try {
      setErreur("");
      setMessage("");

      await favoriAPI.supprimerCommande(idCommande);

      setCommandes((anciennes) =>
        anciennes.filter(
          (commande) => Number(commande.idCommande) !== Number(idCommande)
        )
      );

      setMessage("Commande retirée de vos favoris.");
    } catch (error) {
      console.error("Erreur suppression commande favorite :", error);
      setErreur("Impossible de supprimer cette commande des favoris.");
    }
  };

  // AJOUTER UNE PIZZA AU PANIER
  const ajouterAuPanier = async (pizza) => {
    const id = Number(pizza.idPizza);

    if (!id || pizzaEnCours !== null) {
      return;
    }

    setPizzaEnCours(id);
    setErreur("");
    setMessage("");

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
      setErreur("Impossible d'ajouter cette pizza au panier.");
    } finally {
      setPizzaEnCours(null);
    }
  };

  return (
    <div className="favoris-page">

      {/* NOTIFICATION */}
      <Toast
        message={message || erreur}
        title={
          erreur
            ? "Une erreur est survenue !"
            : "Opération réussie !"
        }
        type={erreur ? "error" : "success"}
      />

      {/* HEADER */}
      <header className="favoris-header">

        <Link to="/menu" className="favoris-brand">
          <img src="/Logo.jpg" alt="Logo Pizza Pete's" />
        </Link>

        <nav className="favoris-nav">
          <Link to="/menu">Menu</Link>
          <Link to="/suggestions">Suggestions</Link>
          <Link to="/favoris" className="active">Favoris</Link>
          <Link to="/mes-commandes">Mes commandes</Link>
        </nav>

        <Link to="/panier" className="favoris-cart-link">
          <ShoppingCart size={20} />
          <span>Panier</span>
          <span className="favoris-cart-count">
            {nombreArticles}
          </span>
        </Link>

      </header>

      {/* CONTENU */}
      <main className="favoris-container">

        <button
          type="button"
          className="retour-button"
          onClick={() => navigate("/client")}
        >
          <ArrowLeft size={17} />
          Retour
        </button>

        <section className="favoris-heading">
          <h1>Mes favoris</h1>
          <p>
            Retrouvez vos pizzas et commandes préférées.
          </p>
        </section>

        {chargement ? (
          <p className="favoris-loading">
            Chargement de vos favoris...
          </p>
        ) : (
          <>
            {/* SECTION PIZZAS FAVORITES */}
            <section className="favoris-section">

              <h2>Mes pizzas favorites</h2>

              {pizzas.length === 0 ? (
                <div className="favoris-empty-state">
                  <Heart size={35} />

                  <h3>Aucune pizza favorite</h3>

                  <p>
                    Ajoutez vos pizzas préférées depuis le menu.
                  </p>

                  <Link
                    to="/menu"
                    className="favoris-outline-button"
                  >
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
                            title="Retirer des favoris"
                            aria-label="Retirer des favoris"
                          >
                            <Heart
                              size={23}
                              fill="currentColor"
                            />
                          </button>
                        </div>

                        <p className="favoris-pizza-description">
                          {pizza.description || "Une délicieuse pizza."}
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

            {/* SECTION COMMANDES FAVORITES */}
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

      {/* FOOTER */}
      <footer className="client-footer">
        <p>Pizza Pete's — Votre pizza, votre plaisir !</p>
        <p>© 2026 Pizza Pete's - Tous droits réservés.</p>
        <p>Contact : pizzapetes@gmail.com</p>
      </footer>

    </div>
  );
}

export default Favoris;
