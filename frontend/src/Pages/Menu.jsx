
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, SlidersHorizontal } from "lucide-react";

import { pizzaAPI, favoriAPI } from "../services/api";
import ClientPageHeader from "../components/HeadersFooter/ClientPageHeader";
import Footer from "../components/HeadersFooter/Footer";
import Toast from "./Toast";
import "./Menu.css";

const API_URL = "http://localhost:8080";

function obtenirImage(imageUrl) {
  if (!imageUrl) return null;

  if (
    imageUrl.startsWith("http://") ||
    imageUrl.startsWith("https://")
  ) {
    return imageUrl;
  }

  if (imageUrl.startsWith("/")) {
    return `${API_URL}${imageUrl}`;
  }

  return `${API_URL}/uploads/pizzas/${imageUrl}`;
}

function obtenirIdPizza(pizza) {
  return pizza.idPizza ?? pizza.id ?? pizza.id_pizza;
}

function Menu() {
  const navigate = useNavigate();

  const [pizzas, setPizzas] = useState([]);
  const [favoris, setFavoris] = useState([]);
  const [categorieSelectionnee, setCategorieSelectionnee] =
    useState("Toutes");

  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    chargerDonnees();
  }, []);

  async function chargerDonnees() {
    setChargement(true);
    setErreur("");

    try {
      const resultatPizzas = await pizzaAPI.getCatalogueClient();

      const listePizzas = Array.isArray(resultatPizzas)
        ? resultatPizzas
        : [];

      setPizzas(
        listePizzas.filter((pizza) => pizza.disponible === true)
      );

      try {
        const resultatFavoris = await favoriAPI.getPizzas();

        setFavoris(
          Array.isArray(resultatFavoris)
            ? resultatFavoris
                .map((item) =>
                  typeof item === "object"
                    ? obtenirIdPizza(item)
                    : item
                )
                .filter((id) => id != null)
            : []
        );
      } catch (errorFavoris) {
        console.error("Erreur chargement favoris :", errorFavoris);
        setFavoris([]);
      }
    } catch (error) {
      console.error("Erreur chargement menu :", error);
      setErreur("Impossible de charger le menu.");
    } finally {
      setChargement(false);
    }
  }

  const categories = useMemo(() => {
    const resultat = pizzas
      .map((pizza) => {
        if (typeof pizza.categorie === "object") {
          return pizza.categorie?.nom;
        }

        return (
          pizza.nomCategorie ||
          pizza.categorie ||
          pizza.type
        );
      })
      .filter(Boolean);

    return ["Toutes", ...new Set(resultat)];
  }, [pizzas]);

  const pizzasFiltrees = useMemo(() => {
    if (categorieSelectionnee === "Toutes") {
      return pizzas;
    }

    return pizzas.filter((pizza) => {
      const categorie =
        typeof pizza.categorie === "object"
          ? pizza.categorie?.nom
          : pizza.nomCategorie ||
            pizza.categorie ||
            pizza.type;

      return categorie === categorieSelectionnee;
    });
  }, [pizzas, categorieSelectionnee]);

  function estFavori(idPizza) {
    return favoris.some(
      (id) => String(id) === String(idPizza)
    );
  }

  async function basculerFavori(idPizza) {
    if (!idPizza) return;

    try {
      if (estFavori(idPizza)) {
        await favoriAPI.supprimerPizza(idPizza);

        setFavoris((anciens) =>
          anciens.filter(
            (id) => String(id) !== String(idPizza)
          )
        );

        setMessage("Pizza retirée des favoris.");
      } else {
        await favoriAPI.ajouterPizza(idPizza);

        setFavoris((anciens) => [...anciens, idPizza]);

        setMessage("Pizza ajoutée aux favoris.");
      }
    } catch (error) {
      console.error("Erreur favoris :", error);
      setErreur("Impossible de modifier les favoris.");
    }
  }

  function personnaliserPizza(idPizza) {
    navigate("/client/personnaliser", {
      state: { idPizza }
    });
  }

  return (
    <>
      <ClientPageHeader />

      <main className="menu-page">
        <section className="menu-content">

          <div className="menu-heading">
            <span className="menu-subtitle">
              NOTRE SÉLECTION
            </span>

            <h1>Notre Menu</h1>

            <p>
              Découvrez nos délicieuses pizzas préparées
              avec soin et des ingrédients de qualité.
            </p>
          </div>

          <div className="menu-filters">
            <div className="menu-filter-title">
              <SlidersHorizontal size={20} />
              <span>Catégories :</span>
            </div>

            <div className="menu-categories">
              {categories.map((categorie) => (
                <button
                  key={categorie}
                  type="button"
                  className={
                    categorieSelectionnee === categorie
                      ? "menu-category active"
                      : "menu-category"
                  }
                  onClick={() =>
                    setCategorieSelectionnee(categorie)
                  }
                >
                  {categorie}
                </button>
              ))}
            </div>
          </div>

          {chargement ? (
            <p className="menu-message">
              Chargement du menu...
            </p>
          ) : erreur ? (
            <p className="menu-message menu-error">
              {erreur}
            </p>
          ) : pizzasFiltrees.length === 0 ? (
            <p className="menu-message">
              Aucune pizza disponible dans cette catégorie.
            </p>
          ) : (
            <div className="menu-grid">
              {pizzasFiltrees.map((pizza) => {
                const idPizza = obtenirIdPizza(pizza);

                const image = obtenirImage(
                  pizza.imageUrl || pizza.image || pizza.photo
                );

                const favoriActif = estFavori(idPizza);

                return (
                  <article
                    className="menu-card"
                    key={idPizza}
                  >
                    <div className="menu-card-image">
                      {image ? (
                        <img
                          src={image}
                          alt={pizza.nom || "Pizza"}
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="menu-no-image">
                          🍕
                        </div>
                      )}

                      <button
                        type="button"
                        className={
                          favoriActif
                            ? "menu-favorite active"
                            : "menu-favorite"
                        }
                        onClick={() => basculerFavori(idPizza)}
                        aria-label={
                          favoriActif
                            ? "Retirer des favoris"
                            : "Ajouter aux favoris"
                        }
                        title={
                          favoriActif
                            ? "Retirer des favoris"
                            : "Ajouter aux favoris"
                        }
                      >
                        <Heart
                          size={21}
                          fill={
                            favoriActif
                              ? "currentColor"
                              : "none"
                          }
                        />
                      </button>
                    </div>

                    <div className="menu-card-body">
                      <h2>{pizza.nom}</h2>

                      <p className="menu-description">
                        {pizza.description ||
                          "Une délicieuse pizza préparée avec soin."}
                      </p>

                      <div className="menu-card-bottom">
                        <strong>
                          {Number(
                            pizza.prixBase ?? pizza.prix ?? 0
                          ).toFixed(2)} DT
                        </strong>

                        <button
                          type="button"
                          className="menu-customize-button"
                          onClick={() =>
                            personnaliserPizza(idPizza)
                          }
                        >
                          Personnaliser
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

        </section>
      </main>

      <Footer />

      <Toast
        message={message || erreur}
        type={erreur ? "error" : "success"}
        onClose={() => {
          setMessage("");
          setErreur("");
        }}
      />
    </>
  );
}

export default Menu;
