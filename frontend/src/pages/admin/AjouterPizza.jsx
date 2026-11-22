import { useState } from "react";

const FORM_VIDE = { nom: "", description: "", prix: "", ingredients: "" };

export default function AjouterPizza() {
  const [form, setForm] = useState(FORM_VIDE);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Données du formulaire :", form); // temporaire (ST-23.2)
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Ajouter une pizza au catalogue</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="nom">Nom de la pizza *</label>
            <input
              id="nom" name="nom" type="text" className="input"
              placeholder="Ex : Margherita"
              value={form.nom} onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description" name="description" rows="3" className="input"
              placeholder="Ex : Pizza classique à la tomate et mozzarella"
              value={form.description} onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="prix">Prix (TND) *</label>
            <input
              id="prix" name="prix" type="number" step="0.01" min="0" className="input"
              placeholder="Ex : 12.50"
              value={form.prix} onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="ingredients">Ingrédients * (séparés par des virgules)</label>
            <input
              id="ingredients" name="ingredients" type="text" className="input"
              placeholder="Ex : tomate, mozzarella, basilic"
              value={form.ingredients} onChange={handleChange}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setForm(FORM_VIDE)}>
              Annuler
            </button>
            <button type="submit" className="btn">
              Ajouter
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}