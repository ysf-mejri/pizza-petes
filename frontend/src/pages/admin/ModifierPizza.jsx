import { useState } from "react";
import { useParams } from "react-router-dom";
import { validatePizza } from "../../utils/validatePizza";

// Données fictives : à remplacer par l'API de Nasralah (ST-24.2)
const PIZZAS_MOCK = {
  1: { id: 1, nom: "Margherita", description: "Pizza classique", prix: 12.5, ingredients: ["tomate", "mozzarella"] },
  2: { id: 2, nom: "Reine", description: "Jambon et champignons", prix: 14, ingredients: ["tomate", "mozzarella", "jambon", "champignons"] },
};

// Transforme une pizza en valeurs de formulaire (tout en texte)
const versFormulaire = (p) => ({
  nom: p.nom,
  description: p.description || "",
  prix: String(p.prix),
  ingredients: p.ingredients.join(", "),
});

export default function ModifierPizza() {
  const { id } = useParams();
  const pizzaInitiale = PIZZAS_MOCK[id];

  const [form, setForm] = useState(pizzaInitiale ? versFormulaire(pizzaInitiale) : null);
  const [erreurs, setErreurs] = useState({});
  const [pizzaModifiee, setPizzaModifiee] = useState(null);

  if (!pizzaInitiale) {
    return (
      <div className="container">
        <div className="card">
          <h2>Pizza introuvable</h2>
          <p>Aucune pizza ne porte le numéro {id}.</p>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErreurs({ ...erreurs, [name]: undefined });
    setPizzaModifiee(null); // cache l'ancien message de succès
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const resultat = validatePizza(form);
    setErreurs(resultat);
    if (Object.keys(resultat).length > 0) return;

    const pizza = {
      id: pizzaInitiale.id,
      nom: form.nom.trim(),
      description: form.description.trim(),
      prix: Number(form.prix),
      ingredients: form.ingredients.split(",").map((i) => i.trim()).filter(Boolean),
    };

    // Plus tard (avec l'API de Nasralah) : PUT /api/admin/pizzas/:id
    console.log("Pizza modifiée :", pizza);
    setPizzaModifiee(pizza);
  };

  const handleCancel = () => {
    setForm(versFormulaire(pizzaInitiale));
    setErreurs({});
    setPizzaModifiee(null);
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Modifier la pizza n° {pizzaInitiale.id}</h2>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="nom">Nom de la pizza *</label>
            <input id="nom" name="nom" type="text" className="input"
              value={form.nom} onChange={handleChange} />
            {erreurs.nom && <p className="error-text">{erreurs.nom}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea id="description" name="description" rows="3" className="input"
              value={form.description} onChange={handleChange} />
            {erreurs.description && <p className="error-text">{erreurs.description}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="prix">Prix (TND) *</label>
            <input id="prix" name="prix" type="number" step="0.01" className="input"
              value={form.prix} onChange={handleChange} />
            {erreurs.prix && <p className="error-text">{erreurs.prix}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="ingredients">Ingrédients * (séparés par des virgules)</label>
            <input id="ingredients" name="ingredients" type="text" className="input"
              value={form.ingredients} onChange={handleChange} />
            {erreurs.ingredients && <p className="error-text">{erreurs.ingredients}</p>}
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={handleCancel}>
              Réinitialiser
            </button>
            <button type="submit" className="btn">
              Enregistrer
            </button>
          </div>
        </form>
      </div>

      {pizzaModifiee && (
        <div className="card" style={{ marginTop: "var(--space-4)" }}>
          <p className="success-text">✅ Pizza modifiée avec succès</p>
          <h3>{pizzaModifiee.nom}</h3>
          <p>{pizzaModifiee.description || "Aucune description"}</p>
          <p><strong>Prix :</strong> {pizzaModifiee.prix.toFixed(2)} TND</p>
          <p><strong>Ingrédients :</strong> {pizzaModifiee.ingredients.join(", ")}</p>
        </div>
      )}
    </div>
  );
}