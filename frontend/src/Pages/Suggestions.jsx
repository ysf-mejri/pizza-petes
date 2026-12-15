
import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Suggestions.css";

// Temporary images and data.
// Later, these will come from the database.
import pepperoniImage from "../Images/pepperoni.png";
import vegetarianImage from "../Images/mushroom.png";
import cheeseImage from "../Images/pizza-whole.png";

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

const surprisePizzas = [
  {
    id: 1,
    name: "Pizza Royale",
    description: "Une délicieuse combinaison de saveurs.",
    ingredients: "Mozzarella, jambon, champignons, olives.",
    price: 24,
    image: cheeseImage,
  },
  {
    id: 2,
    name: "Pizza Spéciale",
    description: "Une pizza généreuse et savoureuse.",
    ingredients: "Sauce tomate, mozzarella, pepperoni, poivrons.",
    price: 22,
    image: pepperoniImage,
  },
  {
    id: 3,
    name: "Pizza du Chef",
    description: "Une recette gourmande à découvrir.",
    ingredients: "Mozzarella, champignons, tomates, olives.",
    price: 20,
    image: vegetarianImage,
  },
];

function Suggestions() {
  const [surprise, setSurprise] = useState(null);
  const [surpriseView, setSurpriseView] = useState("hidden");
  const [message, setMessage] = useState("");

  const surprisePrice = surprise ? surprise.price : 0;
  const discountedPrice = surprisePrice * 0.5;

  // Frontend simulation only.
  // The backend will handle the real random selection and daily limit.
  const revealSurprise = () => {
    const today = new Date().toISOString().split("T")[0];
    const alreadyViewed = localStorage.getItem("surpriseViewedDate");

    if (alreadyViewed === today) {
      setMessage("Vous avez déjà découvert votre surprise aujourd'hui.");
      return;
    }

    const randomIndex = Math.floor(Math.random() * surprisePizzas.length);
    const selectedPizza = surprisePizzas[randomIndex];

    setSurprise(selectedPizza);
    setSurpriseView("details");
    setMessage("");

    localStorage.setItem("surpriseViewedDate", today);
  };

  const passSurprise = () => {
    setSurpriseView("hidden");
    setSurprise(null);
    setMessage("Vous avez passé votre surprise du jour.");
  };

  const orderSurprise = () => {
    setMessage("La pizza surprise est prête à être ajoutée au panier.");
    // Real cart integration will be added with the backend.
  };

  return (
    <div className="suggestions-page">

      {/* Client navigation header */}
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

        {/* Page heading */}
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
                >
                  Accéder à la surprise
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
                  <img src={surprise.image} alt={surprise.name} />
                </div>

                <div className="surprise-content">
                  <span className="surprise-badge">
                    Votre surprise · −50 %
                  </span>

                  <h2>{surprise.name}</h2>
                  <p>{surprise.description}</p>

                  <p className="surprise-ingredients">
                    <strong>Ingrédients :</strong> {surprise.ingredients}
                  </p>

                  <div className="surprise-prices">
                    <span className="old-price">
                      {surprise.price.toFixed(2)} DT
                    </span>
                    <span className="new-price">
                      {discountedPrice.toFixed(2)} DT
                    </span>
                  </div>

                  <div className="surprise-actions">
                    <button
                      className="accept-surprise"
                      onClick={orderSurprise}
                    >
                      Commander
                    </button>

                    <button
                      className="decline-surprise"
                      onClick={passSurprise}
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

        {/* Personalized suggestions */}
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
