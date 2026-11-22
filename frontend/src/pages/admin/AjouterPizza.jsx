import { useState } from "react";
import { validatePizza } from "../../utils/validatePizza";

const FORM_VIDE = { nom: "", description: "", prix: "", ingredients: "" };

export default function AjouterPizza() {
  const [form, setForm] = useState(FORM_VIDE);
  const [erreurs, setErreurs] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErreurs({ ...erreurs, [name]: undefined }); // efface l'erreur du champ modifié
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const resultat = validatePizza(form);
    setErreurs(resultat);

    if (Object.keys(resultat).length > 0) return; // il y a des erreurs : on s'arrête

    // Données prêtes pour l'API (ST-23.2)
    const pizza = {
      nom: form.nom.trim(),
      description: form.description.trim(),
      prix: Number(form.prix),
      ingredients: form.ingredients.split(",").map((i) => i.trim()).filter(Boolean),
    };
    console.log("Pizza valide :", pizza);
  };

  const handleCancel = () => {
    setForm(FORM_VIDE);
    setErreurs({});
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Ajouter une pizza au catalogue</h2>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="nom">Nom de la pizza *</label>
            <input
              id="nom" name="nom" type="text" className="input"
              placeholder="Ex : Margherita"
              value={form.nom} onChange={handleChange}
            />
            {erreurs.nom && <p className="error-text">{erreurs.nom}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description" name="description" rows="3" className="input"
              placeholder="Ex : Pizza classique à la tomate et mozzarella"
              value={form.description} onChange={handleChange}
            />
            {erreurs.description && <p className="error-text">{erreurs.description}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="prix">Prix (TND) *</label>
            <input
              id="prix" name="prix" type="number" step="0.01" className="input"
              placeholder="Ex : 12.50"
              value={form.prix} onChange={handleChange}
            />
            {erreurs.prix && <p className="error-text">{erreurs.prix}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="ingredients">Ingrédients * (séparés par des virgules)</label>
            <input
              id="ingredients" name="ingredients" type="text" className="input"
              placeholder="Ex : tomate, mozzarella, basilic"
              value={form.ingredients} onChange={handleChange}
            />
            {erreurs.ingredients && <p className="error-text">{erreurs.ingredients}</p>}
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={handleCancel}>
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