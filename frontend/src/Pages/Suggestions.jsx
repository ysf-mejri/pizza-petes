
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import ClientPageHeader from "../components/HeadersFooter/ClientPageHeader";
import Footer from "../components/HeadersFooter/Footer";
import "./Suggestions.css";

const API_URL = "http://localhost:8080/api/client";
const BACKEND_URL = "http://localhost:8080";

function obtenirImage(imageUrl) {
  if (!imageUrl) return null;

  if (
    imageUrl.startsWith("http://") ||
    imageUrl.startsWith("https://")
  ) {
    return imageUrl;
  }

  if (imageUrl.startsWith("/")) {
    return `${BACKEND_URL}${imageUrl}`;
  }

  return `${BACKEND_URL}/uploads/pizzas/${imageUrl}`;
}

function obtenirIdPizza(pizza) {
  return pizza.idPizza ?? pizza.id ?? pizza.id_pizza;
}

function Suggestions() {
  const navigate = useNavigate();

  const [surprise, setSurprise] = useState(null);
  const [surpriseView, setSurpriseView] = useState("hidden");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [ordering, setOrdering] = useState(false);

  const [suggestions, setSuggestions] = useState([]);
  const [chargementSuggestions, setChargementSuggestions] = useState(true);
  const [erreurSuggestions, setErreurSuggestions] = useState("");

  const token = localStorage.getItem("token");

  // Charger les suggestions personnalisées
  useEffect(() => {
    const loadSuggestions = async () => {
      if (!token) {
        setChargementSuggestions(false);
        return;
      }

      try {
        setErreurSuggestions("");

        const response = await fetch(`${API_URL}/suggestions`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Impossible de charger les suggestions.");
        }

        const data = await response.json();

        setSuggestions(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Suggestions error:", error);
        setErreurSuggestions(error.message);
      } finally {
        setChargementSuggestions(false);
      }
    };

    loadSuggestions();
  }, [token]);

  // Accéder à la surprise du jour
  const revealSurprise = async () => {
    if (!token) {
      setMessage("Veuillez vous connecter pour accéder à votre surprise.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/surprise`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Impossible de récupérer votre surprise.");
      }

      const data = await response.json();

      setSurprise(data);
      setSurpriseView("details");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Accepter la surprise et ouvrir la personnalisation
  const orderSurprise = async () => {
    if (!token) {
      setMessage("Veuillez vous connecter.");
      return;
    }

    const idPizza = obtenirIdPizza(surprise?.pizza);

    if (!idPizza) {
      setMessage("Impossible de récupérer la pizza surprise.");
      return;
    }

    setOrdering(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/surprise/accept`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        throw new Error(
          errorData?.message ||
          "Impossible d'accepter la surprise."
        );
      }

      const data = await response.json();

      // Vérifier que le backend confirme la même pizza
      if (Number(data.pizzaId) !== Number(idPizza)) {
        throw new Error("La pizza surprise reçue est incorrecte.");
      }

      // Ouvrir la page de personnalisation avec l'offre surprise
      navigate("/client/personnaliser", {
        state: {
          idPizza: data.pizzaId,
          pizzaSurprise: true,
          discountPercentage: data.discountPercentage,
        },
      });

    } catch (error) {
      setMessage(error.message);
    } finally {
      setOrdering(false);
    }
  };

  const passSurprise = () => {
    setSurpriseView("hidden");
    setSurprise(null);
    setMessage("Vous avez passé votre surprise du jour.");
  };

  // Personnaliser une pizza suggérée normalement
  const personnaliserPizza = (idPizza) => {
    if (!idPizza) {
      setMessage("Impossible de récupérer cette pizza.");
      return;
    }

    navigate("/client/personnaliser", {
      state: {
        idPizza,
        pizzaSurprise: false,
      },
    });
  };

  const pizza = surprise?.pizza;

  const originalPrice = pizza
    ? Number(pizza.prixBase ?? pizza.prix ?? 0)
    : 0;

  const discountedPrice = originalPrice * 0.5;

  return (
    <>
      <ClientPageHeader />

      <main className="suggestions-page">
        <div className="suggestions-container">

          <section className="suggestions-heading">
            <h1>Pour vous</h1>
            <p>
              Des idées de pizzas selon vos goûts, et la surprise du jour.
            </p>
          </section>

          {/* Surprise du jour */}
          <section className="surprise-card">

            {surpriseView === "hidden" ? (
              <>
                <div className="mystery-image">
                  <div className="mystery-question">?</div>
                </div>

                <div className="surprise-content">
                  <span className="surprise-badge">
                    Pizza surprise · −50 %
                  </span>

                  <h2>Une pizza choisie rien que pour vous</h2>

                  <p>
                    Acceptez la surprise du jour sans connaître sa composition
                    et profitez de 50 % de réduction. Une nouvelle surprise
                    chaque jour.
                  </p>

                  <button
                    className="accept-surprise"
                    onClick={revealSurprise}
                    disabled={loading}
                  >
                    {loading ? "Chargement..." : "Accéder à la surprise"}
                  </button>

                  {message && (
                    <p className="surprise-message">{message}</p>
                  )}
                </div>
              </>
            ) : (
              <div className="surprise-details">

                <button
                  className="back-surprise"
                  onClick={() => setSurpriseView("hidden")}
                >
                  ← Retour
                </button>

                <div className="surprise-detail-layout">

                  <div className="surprise-image">
                    {obtenirImage(pizza?.imageUrl) ? (
                      <img
                        src={obtenirImage(pizza.imageUrl)}
                        alt={pizza?.nom || "Pizza surprise"}
                      />
                    ) : (
                      <div className="mystery-question">🍕</div>
                    )}
                  </div>

                  <div className="surprise-content">
                    <span className="surprise-badge">
                      Votre surprise · −50 %
                    </span>

                    <h2>{pizza?.nom}</h2>

                    <p>{pizza?.description}</p>

                    <div className="surprise-prices">
                      <span className="old-price">
                        {originalPrice.toFixed(2)} DT
                      </span>

                      <span className="new-price">
                        {discountedPrice.toFixed(2)} DT
                      </span>
                    </div>

                    <div className="surprise-actions">
                      <button
                        className="accept-surprise"
                        onClick={orderSurprise}
                        disabled={ordering}
                      >
                        {ordering ? "Chargement..." : "Personnaliser et commander"}
                      </button>

                      <button
                        className="decline-surprise"
                        onClick={passSurprise}
                        disabled={ordering}
                      >
                        Passer
                      </button>
                    </div>

                    {message && (
                      <p className="surprise-message">{message}</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Suggestions personnalisées */}
          <section className="personalized-section">
            <h2>Suggérées pour vous</h2>

            {chargementSuggestions ? (
              <p>Chargement des suggestions...</p>
            ) : erreurSuggestions ? (
              <p>{erreurSuggestions}</p>
            ) : suggestions.length === 0 ? (
              <p>Aucune suggestion disponible pour le moment.</p>
            ) : (
              <div className="suggestions-grid">
                {suggestions.map((pizza) => {
                  const idPizza = obtenirIdPizza(pizza);
                  const image = obtenirImage(
                    pizza.imageUrl || pizza.image || pizza.photo
                  );

                  return (
                    <article
                      className="suggestion-card"
                      key={idPizza}
                    >
                      <div className="suggestion-image">
                        {image ? (
                          <img
                            src={image}
                            alt={pizza.nom || "Pizza"}
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="menu-no-image">🍕</div>
                        )}
                      </div>

                      <div className="suggestion-info">
                        <h3>{pizza.nom}</h3>

                        <p>
                          {pizza.description ||
                            "Une délicieuse pizza préparée avec soin."}
                        </p>

                        <div className="suggestion-bottom">
                          <span className="suggestion-price">
                            {Number(
                              pizza.prixBase ?? pizza.prix ?? 0
                            ).toFixed(2)} DT
                          </span>

                          <button
                            type="button"
                            className="add-to-cart-btn"
                            onClick={() => personnaliserPizza(idPizza)}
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

        </div>
      </main>

      <Footer />
    </>
  );
}

export default Suggestions;
