import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiFetch } from "../../utils/api.js";
import { validatePizza } from "../../utils/validatePizza";

export default function ModifierPizza() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nom: "",
    description: "",
    prix: "",
  });

  const [erreurs, setErreurs] = useState({});
  const [chargement, setChargement] = useState(true);
  const [message, setMessage] = useState("");
  const [erreurApi, setErreurApi] = useState("");

  useEffect(() => {
    const chargerPizza = async () => {
      try {
        const reponse = await apiFetch(`/api/admin/pizzas/${id}`);

        if (!reponse.ok) {
          setErreurApi(reponse.data.message || "Impossible de charger la pizza.");
          return;
        }

        const pizza = reponse.data;

        setForm({
          nom: pizza.nom || "",
          description: pizza.description || "",
          prix: String(pizza.prix ?? pizza.prixBase ?? ""),
        });
      } catch (error) {
        setErreurApi("Erreur de connexion au serveur.");
      } finally {
        setChargement(false);
      }
    };

    chargerPizza();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((ancien) => ({ ...ancien, [name]: value }));
    setErreurs((anciennes) => ({ ...anciennes, [name]: undefined }));
    setMessage("");
    setErreurApi("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const resultat = validatePizza(form);
    setErreurs(resultat);

    if (Object.keys(resultat).length > 0) return;

    try {
      setErreurApi("");
      setMessage("");

      const reponse = await apiFetch(`/api/admin/pizzas/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          nom: form.nom.trim(),
          description: form.description.trim(),
          prix: Number(form.prix),
        }),
      });

      if (!reponse.ok) {
        setErreurApi(
          reponse.data.message || "La modification a échoué."
        );
        return;
      }

      setMessage("Pizza modifiée avec succès !");
    } catch (error) {
      setErreurApi("Erreur de connexion au serveur.");
    }
  };

  if (chargement) {
    return <div className="container"><p>Chargement de la pizza...</p></div>;
  }

  if (erreurApi && !form.nom) {
    return (
      <div className="container">
        <div className="card">
          <p className="error-text">{erreurApi}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Modifier la pizza n° {id}</h2>

        {erreurApi && <p className="error-text">{erreurApi}</p>}
        {message && <p className="success-text">✅ {message}</p>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="nom">Nom de la pizza *</label>
            <input
              id="nom"
              name="nom"
              type="text"
              className="input"
              value={form.nom}
              onChange={handleChange}
            />
            {erreurs.nom && <p className="error-text">{erreurs.nom}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              rows="3"
              className="input"
              value={form.description}
              onChange={handleChange}
            />
            {erreurs.description && (
              <p className="error-text">{erreurs.description}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="prix">Prix (TND) *</label>
            <input
              id="prix"
              name="prix"
              type="number"
              min="0.01"
              step="0.01"
              className="input"
              value={form.prix}
              onChange={handleChange}
            />
            {erreurs.prix && <p className="error-text">{erreurs.prix}</p>}
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate(-1)}
            >
              Retour
            </button>

            <button type="submit" className="btn">
              Enregistrer les modifications
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
