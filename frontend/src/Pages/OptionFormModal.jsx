
import { useEffect, useState } from "react";
import "./OptionFormModal.css";

function OptionFormModal({
  titre,
  categorie,
  fields,
  initialData,
  onSave,
  onClose,
  loading,
}) {
  const [formData, setFormData] = useState({});
  const [erreurFormulaire, setErreurFormulaire] = useState("");

  // Déterminer la catégorie concernée
  const categorieTexte = String(categorie || titre || "").toLowerCase();

  let description = "Renseignez les informations du nouvel élément.";

  if (categorieTexte.includes("taille")) {
    description = "Renseignez les informations de la nouvelle taille.";
  } else if (
    categorieTexte.includes("pâte") ||
    categorieTexte.includes("pate")
  ) {
    description = "Renseignez les informations de la nouvelle pâte.";
  } else if (categorieTexte.includes("garniture")) {
    description = "Renseignez les informations de la nouvelle garniture.";
  }

  useEffect(() => {
    const valeursInitiales = {};

    fields.forEach((field) => {
      if (field.type === "checkbox") {
        valeursInitiales[field.name] =
          initialData?.[field.name] ?? true;
      } else {
        valeursInitiales[field.name] =
          initialData?.[field.name] ?? "";
      }
    });

    setFormData(valeursInitiales);
    setErreurFormulaire("");
  }, [fields, initialData]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErreurFormulaire("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErreurFormulaire("");

    const donnees = {};

    for (const field of fields) {
      const value = formData[field.name];

      if (field.type === "checkbox") {
        donnees[field.name] = Boolean(value);
      } else if (field.type === "number") {
        if (
          value === "" ||
          Number(value) < 0 ||
          !Number.isFinite(Number(value))
        ) {
          setErreurFormulaire(
            `Veuillez saisir un ${field.label.toLowerCase()} valide.`
          );
          return;
        }

        donnees[field.name] = String(value).trim();
      } else {
        donnees[field.name] = String(value ?? "").trim();
      }
    }

    const champTexteVide = fields.some(
      (field) =>
        field.type === "text" &&
        !String(formData[field.name] ?? "").trim()
    );

    if (champTexteVide) {
      setErreurFormulaire(
        "Veuillez remplir tous les champs obligatoires."
      );
      return;
    }

    await onSave(donnees);
  };

  return (
    <div
      className="option-modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <section
        className="option-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="option-modal-title"
      >
        {/* HEADER */}
        <header className="option-modal-header">
          <div>
            <span className="option-modal-eyebrow">
              PIZZA PETE'S
            </span>

            <h2 id="option-modal-title">{titre}</h2>

            <div className="option-modal-title-line"></div>

            <p>{description}</p>
          </div>

          <button
            type="button"
            className="option-modal-close"
            onClick={onClose}
            disabled={loading}
            aria-label="Fermer"
          >
            ×
          </button>
        </header>

        {/* FORMULAIRE */}
        <form onSubmit={handleSubmit}>
          <div className="option-modal-fields">
            {fields.map((field) => (
              <div
                className="option-form-group"
                key={field.name}
              >
                {field.type === "checkbox" ? (
                  <label className="option-checkbox-label">
                    <input
                      type="checkbox"
                      name={field.name}
                      checked={Boolean(formData[field.name])}
                      onChange={handleChange}
                    />
                    <span>{field.label}</span>
                  </label>
                ) : (
                  <>
                    <label htmlFor={`option-${field.name}`}>
                      {field.label}
                    </label>

                    <input
                      id={`option-${field.name}`}
                      type={field.type}
                      name={field.name}
                      value={formData[field.name] ?? ""}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      min={
                        field.type === "number" ? "0" : undefined
                      }
                      step={
                        field.type === "number" ? "0.01" : undefined
                      }
                      required
                    />
                  </>
                )}
              </div>
            ))}
          </div>

          {/* MESSAGE D'ERREUR */}
          {erreurFormulaire && (
            <p className="option-form-error" role="alert">
              {erreurFormulaire}
            </p>
          )}

          {/* BOUTONS */}
          <footer className="option-modal-actions">
            <button
              type="button"
              className="option-cancel-button"
              onClick={onClose}
              disabled={loading}
            >
              Annuler
            </button>

            <button
              type="submit"
              className="option-save-button"
              disabled={loading}
            >
              {loading
                ? "Enregistrement..."
                : initialData
                  ? "Enregistrer les modifications"
                  : "Ajouter"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default OptionFormModal;
