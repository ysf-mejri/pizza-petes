
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { deconnecter } from "../utils/deconnexion";
import GestionCategorie from "./GestionCategorie";
import "./OptionsPersonnalisation.css";

// Images des catégories
import taillesImage from "../Images/tailles.jpg";
import patesImage from "../Images/pates.jpg";
import garnituresImage from "../Images/garnitures.jpg";

const categories = [
  {
    id: "tailles",
    titre: "Tailles",
    description:
      "Gérez les différentes dimensions et les suppléments de vos pizzas.",
    symbole: "01",
    image: taillesImage,
  },
  {
    id: "pates",
    titre: "Pâtes",
    description:
      "Gérez les différents types de pâtes proposés à vos clients.",
    symbole: "02",
    image: patesImage,
  },
  {
    id: "garnitures",
    titre: "Garnitures",
    description:
      "Gérez les ingrédients proposés et leur disponibilité.",
    symbole: "03",
    image: garnituresImage,
  },
];

function OptionsPersonnalisation() {
  const navigate = useNavigate();
  const [categorieActive, setCategorieActive] = useState(null);

  const handleLogout = () => {
    deconnecter();
    navigate("/login");
  };

  // Ouverture de la gestion d'une catégorie
  if (categorieActive) {
    return (
      <GestionCategorie
        categorie={categorieActive}
        onRetour={() => setCategorieActive(null)}
      />
    );
  }

  return (
    <div className="options-page">

      {/* HEADER */}
      <header className="options-header-bar">
        <div className="options-header-brand">
          <img
            src="/Logo.jpg"
            alt="Logo Pizza Pete's"
            className="options-logo"
          />

          <h2>Espace administratif</h2>
        </div>

        <button
          type="button"
          className="options-logout"
          onClick={handleLogout}
        >
          Déconnexion
        </button>
      </header>

      {/* CONTENU PRINCIPAL */}
      <main className="options-container">

        <div className="options-page-header">
          <button
            type="button"
            className="options-back-button"
            onClick={() => window.history.back()}
          >
            ← Retour
          </button>

          <h1 className="options-title">
            Options personnalisées
          </h1>

          <div className="options-title-line"></div>

          <p>
            Gérez les choix proposés à vos clients pour
            personnaliser leurs pizzas.
          </p>
        </div>

        {/* CARTES DES CATÉGORIES */}
        <section className="options-grid">
          {categories.map((categorie) => (
            <article
              className="option-category-card"
              key={categorie.id}
            >
              <div className="option-card-image-container">
                <img
                  src={categorie.image}
                  alt={categorie.titre}
                  className="option-category-image"
                />

                <span className="option-card-number">
                  {categorie.symbole}
                </span>
              </div>

              <div className="option-card-content">
                <h2>{categorie.titre}</h2>

                <p>{categorie.description}</p>

                <button
                  type="button"
                  className="option-card-button"
                  onClick={() =>
                    setCategorieActive(categorie.id)
                  }
                >
                  Gérer cette catégorie
                  <span> →</span>
                </button>
              </div>
            </article>
          ))}
        </section>
      </main>

      {/* FOOTER */}
      <footer className="options-footer">
        <p>© 2026 Pizza Pete's - Tous droits réservés.</p>
        <p>Contact : pizzapetes@gmail.com</p>
      </footer>

    </div>
  );
}

export default OptionsPersonnalisation;
