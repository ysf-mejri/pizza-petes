
import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Suggestions.css";

import pepperoniImage from "../Images/pepperoni.png";
import vegetarianImage from "../Images/mushroom.png";
import cheeseImage from "../Images/pizza-whole.png";

const API_URL = "http://localhost:8080/api/client";

const suggestions = [
  {
    id: 1,
    name: "Pepperoni",
    reason: "Parce que vous aimez les garnitures épicées.",
    price: 18,
    image: pepperoniImage,
  },
  {
    id: 2,
    name: "Végétarienne",
    reason: "Parce que vous avez commandé des pizzas végétariennes.",
    price: 16,
    image: vegetarianImage,
  },
  {
    id: 3,
    name: "4 fromages",
    reason: "Parce que vous appréciez les pizzas au fromage.",
    price: 20,
    image: cheeseImage,
  },
];

function Suggestions() {
  const [surprise, setSurprise] = useState(null);
  const [surpriseView, setSurpriseView] = useState("hidden");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [ordering, setOrdering] = useState(false);

  const token = localStorage.getItem("token");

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
          "Content-Type": "application/json",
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
          "Content-Type": "application/json",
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

      // The returned data is ready for integration with the cart.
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
                  {loading
                    ? "Chargement..."
                    : "Accéder à la surprise"}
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
                    src={pizza?.imageUrl || cheeseImage}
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

        <section className="personalized-section">
          <h2>Suggérées pour vous</h2>

          <div className="suggestions-grid">
            {suggestions.map((pizza) => (
              <article className="suggestion-card" key={pizza.id}>
                <div className="suggestion-image">
                  <img src={pizza.image} alt={pizza.name} />
                </div>

                <div className="suggestion-info">
                  <h3>{pizza.name}</h3>
                  <p>{pizza.reason}</p>

                  <div className="suggestion-bottom">
                    <span className="suggestion-price">
                      {pizza.price.toFixed(2)} DT
                    </span>

                    <button className="add-to-cart-btn">
                      Ajouter au panier
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

      </main>
    </div>
  );
}

export default Suggestions;
