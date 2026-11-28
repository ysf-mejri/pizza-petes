import { useState } from "react";
import { validatePizza } from "../../utils/validatePizza";
import { apiFetch } from "../../utils/api";

const FORM_VIDE = { nom: "", description: "", prix: "" };

export default function AjouterPizza() {
  const [form, setForm] = useState(FORM_VIDE);
  const [erreurs, setErreurs] = useState({});
  const [succes, setSucces] = useState("");
  const [erreurGlobale, setErreurGlobale] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErreurs({ ...erreurs, [name]: undefined });
    setSucces("");
    setErreurGlobale("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSucces("");
    setErreurGlobale("");

    // 1. Validation côté navigateur (ST-23.3)
    const resultat = validatePizza(form);
    setErreurs(resultat);
    if (Object.keys(resultat).length > 0) return;

    // 2. Envoi au serveur (ST-23.2)
    try {
      const { ok, status, data } = await apiFetch("/api/admin/pizzas", {
        method: "POST",
        body: JSON.stringify({
          nom: form.nom.trim(),
          description: form.description.trim(),
          prix: Number(form.prix),
        }),
      });

      if (status === 400 && data.erreurs) { setErreurs(data.erreurs); return; }
      if (status === 409) { setErreurs({ nom: data.message }); return; }
      if (status === 401 || status === 403) {
        setErreurGlobale("Connectez-vous avec un compte administrateur.");
        return;
      }
      if (!ok) { setErreurGlobale(data.message || "Erreur du serveur."); return; }

      setSucces(`Pizza « ${data.nom} » ajoutée avec succès.`);
      setForm(FORM_VIDE);
    } catch {
      setErreurGlobale("Le serveur est injoignable. Vérifiez que le backend tourne sur le port 8080.");
    }
  };

  const handleCancel = () => {
    setForm(FORM_VIDE);
    setErreurs({});
    setSucces("");
    setErreurGlobale("");
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Ajouter une pizza au catalogue</h2>

        {succes && <p className="success-text">✅ {succes}</p>}
        {erreurGlobale && <p className="error-text">{erreurGlobale}</p>}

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