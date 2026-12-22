import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, ShoppingCart } from "lucide-react";

import {
  favoriAPI,
  tailleAPI,
  pateAPI,
  garnitureAPI
} from "../services/api";

import ClientPageHeader from "../components/HeadersFooter/ClientPageHeader";
import Footer from "../components/HeadersFooter/Footer";
import Toast from "./Toast";
import "./Favoris.css";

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

function Favoris() {
  const navigate = useNavigate();

  const [pizzas, setPizzas] = useState([]);
  const [commandes, setCommandes] = useState([]);

  const [tailles, setTailles] = useState([]);
  const [pates, setPates] = useState([]);
  const [garnitures, setGarnitures] = useState([]);

  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    chargerFavoris();
  }, []);

  async function chargerFavoris() {
    setChargement(true);
    setErreur("");

    try {
      const [resultatPizzas, resultatCommandes] =
        await Promise.all([
          favoriAPI.getPizzas(),
          favoriAPI.getCommandes()
        ]);

      setPizzas(
        Array.isArray(resultatPizzas)
          ? resultatPizzas
          : []
      );

      setCommandes(
        Array.isArray(resultatCommandes)
          ? resultatCommandes
          : []
      );

      const [resultatTailles, resultatPates, resultatGarnitures] =
        await Promise.all([
          tailleAPI.getAll(),
          pateAPI.getAll(),
          garnitureAPI.getAll()
        ]);

      setTailles(Array.isArray(resultatTailles) ? resultatTailles : []);
      setPates(Array.isArray(resultatPates) ? resultatPates : []);
      setGarnitures(
        Array.isArray(resultatGarnitures)
          ? resultatGarnitures
          : []
      );
    } catch (error) {
      console.error("Erreur chargement favoris :", error);
      setErreur("Impossible de charger vos favoris.");
    } finally {
      setChargement(false);
    }
  }

  async function supprimerFavori(idPizza) {
    try {
      await favoriAPI.supprimerPizza(idPizza);

      setPizzas((anciennes) =>
        anciennes.filter(
          (pizza) =>
            String(obtenirIdPizza(pizza)) !== String(idPizza)
        )
      );

      setMessage("Pizza retirée des favoris.");
    } catch (error) {
      console.error("Erreur suppression favori :", error);
      setErreur("Impossible de supprimer ce favori.");
    }
  }

  function personnaliserPizza(idPizza) {
    navigate("/client/personnaliser", {
      state: { idPizza }
    });
  }

  function afficherPrix(prix) {
    return Number(prix ?? 0).toFixed(2);
  }

  return (
    <>
      <ClientPageHeader />

      <main className="favoris-page">
        <section className="favoris-container">
          <div className="favoris-title">
            <h1>Mes Favoris</h1>
            <p>Retrouvez les pizzas que vous aimez.</p>
          </div>

          {chargement ? (
            <p className="favoris-message">
              Chargement de vos favoris...
            </p>
          ) : erreur ? (
            <p className="favoris-message erreur">{erreur}</p>
          ) : pizzas.length === 0 && commandes.length === 0 ? (
            <div className="favoris-vide">
              <Heart size={45} />
              <h2>Aucun favori pour le moment</h2>
              <p>Ajoutez vos pizzas préférées depuis le menu.</p>

              <button
                onClick={() => navigate("/client/menu")}
              >
                Découvrir le menu
              </button>
            </div>
          ) : (
            <>
              {pizzas.length > 0 && (
                <section className="favoris-section">
                  <h2>Mes pizzas favorites</h2>

                  <div className="favoris-grid">
                    {pizzas.map((pizza) => {
                      const idPizza = obtenirIdPizza(pizza);
                      const image = obtenirImage(
                        pizza.imageUrl || pizza.image || pizza.photo
                      );

                      return (
                        <article
                          className="favoris-card"
                          key={idPizza}
                        >
                          <div className="favoris-card-image">
                            {image && (
                              <img
                                src={image}
                                alt={pizza.nom}
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                              />
                            )}

                            <button
                              className="favoris-remove-btn"
                              onClick={() =>
                                supprimerFavori(idPizza)
                              }
                              aria-label="Retirer des favoris"
                            >
                              <Heart
                                size={21}
                                fill="currentColor"
                              />
                            </button>
                          </div>

                          <div className="favoris-card-content">
                            <h3>{pizza.nom}</h3>

                            <p>
                              {pizza.description ||
                                "Une délicieuse pizza."}
                            </p>

                            <div className="favoris-card-bottom">
                              <strong>
                                {afficherPrix(
                                  pizza.prixBase ?? pizza.prix
                                )} DT
                              </strong>

                              <button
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
                </section>
              )}

              {commandes.length > 0 && (
                <section className="favoris-section">
                  <h2>Mes commandes favorites</h2>

                  <div className="favoris-commandes">
                    {commandes.map((commande, index) => (
                      <article
                        className="favoris-commande-card"
                        key={
                          commande.idCommande ??
                          commande.id ??
                          index
                        }
                      >
                        <div>
                          <h3>
                            Commande #
                            {commande.idCommande ?? commande.id}
                          </h3>

                          <p>
                            {commande.dateCommande
                              ? new Date(
                                  commande.dateCommande
                                ).toLocaleDateString("fr-FR")
                              : "Date non disponible"}
                          </p>

                          <strong>
                            {afficherPrix(commande.total)} DT
                          </strong>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </>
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

export default Favoris;
