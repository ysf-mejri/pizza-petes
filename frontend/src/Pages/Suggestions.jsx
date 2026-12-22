
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Suggestions.css";

const API_URL = "http://localhost:8080/api/client";
const BACKEND_URL = "http://localhost:8080";

function Suggestions() {
  const [surprise, setSurprise] = useState(null);
  const [surpriseView, setSurpriseView] = useState("hidden");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  const token = localStorage.getItem("token");

  // Load personalized suggestions from the backend
  useEffect(() => {
    const loadSuggestions = async () => {
      if (!token) return;

      try {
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
        setSuggestions(data);
      } catch (error) {
        console.error("Suggestions error:", error);
      }
    };

    loadSuggestions();
  }, [token]);

  // Get today's surprise from the backend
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

  // Accept the surprise and confirm the discounted price
  const orderSurprise = async () => {
    if (!token) {
      setMessage("Veuillez vous connecter.");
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
        throw new Error("Impossible d'accepter la surprise.");
      }

      const data = await response.json();

      setMessage(
        `Surprise acceptée ! Prix confirmé : ${Number(
          data.discountedPrice
        ).toFixed(2)} DT.`
      );

      console.log("Accepted surprise:", data);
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

  const pizza = surprise?.pizza;
  const originalPrice = pizza ? Number(pizza.prixBase) : 0;
  const discountedPrice = originalPrice * 0.5;

  return (
    <div className="suggestions-page">

      <header className="client-header">
        <Link to="/" className="client-logo">
          PIZZA PETE'S
        </Link>

        <nav className="client-navigation">
          <Link to="/">Menu</Link>
          <Link to="/suggestions" className="active">
            Suggestions
          </Link>
          <a href="#favoris">Favoris</a>
          <a href="#commandes">Mes commandes</a>
        </nav>

        <a href="#panier" className="header-cart">
          <span>Panier</span>
          <span className="cart-icon">🛒</span>
        </a>
      </header>

      <main className="suggestions-container">

        <section className="suggestions-heading">
          <h1>Pour vous</h1>
          <p>
            Des idées de pizzas selon vos goûts, et la surprise du jour.
          </p>
        </section>

        {/* Daily surprise */}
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
                  <img
                    src={
                      pizza?.imageUrl
                        ? `${BACKEND_URL}${pizza.imageUrl}`
                        : ""
                    }
                    alt={pizza?.nom || "Pizza surprise"}
                  />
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
                      {ordering ? "Chargement..." : "Commander"}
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

        {/* Personalized suggestions from database */}
        <section className="personalized-section">
          <h2>Suggérées pour vous</h2>

          <div className="suggestions-grid">
            {suggestions.map((pizza) => (
              <article className="suggestion-card" key={pizza.idPizza}>

                <div className="suggestion-image">
                  <img
                    src={
                      pizza.imageUrl
                        ? `${BACKEND_URL}${pizza.imageUrl}`
                        : ""
                    }
                    alt={pizza.nom}
                  />
                </div>

                <div className="suggestion-info">
                  <h3>{pizza.nom}</h3>

                  <p>{pizza.description}</p>

                  <div className="suggestion-bottom">
                    <span className="suggestion-price">
                      {Number(pizza.prixBase).toFixed(2)} DT
                    </span>

                    <button className="add-to-cart-btn">
                      Ajouter au panier
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {suggestions.length === 0 && (
            <p>Aucune suggestion disponible pour le moment.</p>
          )}
        </section>

      </main>
    </div>
  );
}

export default Suggestions;
