
import { useState } from "react";
import GestionCategorie from "./GestionCategorie";
import "./OptionsPersonnalisation.css";

// Importation des images depuis src/images
import taillesImage from "../images/tailles.jpg";
import patesImage from "../images/pates.jpg";
import garnituresImage from "../images/garnitures.jpg";

const categories = [
  {
    id: "tailles",
    titre: "Tailles",
    description: "Gérez les dimensions et les suppléments de vos pizzas.",
    symbole: "01",
    image: taillesImage,
  },
  {
    id: "pates",
    titre: "Pâtes",
    description: "Gérez les différents types de pâtes proposés.",
    symbole: "02",
    image: patesImage,
  },
  {
    id: "garnitures",
    titre: "Garnitures",
    description: "Gérez les ingrédients et leur disponibilité.",
    symbole: "03",
    image: garnituresImage,
  },
];

function OptionsPersonnalisation() {
  const [categorieActive, setCategorieActive] = useState(null);

  if (categorieActive) {
    return (
      <GestionCategorie
        categorie={categorieActive}
        onRetour={() => setCategorieActive(null)}
      />
    );
  }

  return (
    <main className="options-page">
      <header className="options-header">
        <h1>Options personnalisées</h1>
        <p>
          Gérez les choix proposés à vos clients pour personnaliser leurs pizzas.
        </p>
      </header>

      <section className="options-grid">
        {categories.map((categorie) => (
          <article className="option-category-card" key={categorie.id}>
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
                onClick={() => setCategorieActive(categorie.id)}
              >
                Gérer cette catégorie →
              </button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

export default OptionsPersonnalisation;
