
import { useEffect, useState } from "react";
import "./OptionFormModal.css";
import pizzaModalImage from "../images/pizza-modal.jpg";
function OptionFormModal({
  titre,
  fields,
  initialData,
  onSave,
  onClose,
  loading,
}) {
  const [formData, setFormData] = useState({});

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
  }, [fields, initialData]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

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
          return;
        }

        donnees[field.name] = Number(value);
      } else {
        donnees[field.name] = String(value).trim();
      }
    }

    const champTexteVide = fields.some(
      (field) =>
        field.type === "text" &&
        !String(formData[field.name] ?? "").trim()
    );

    if (champTexteVide) {
      return;
    }

    await onSave(donnees);
  };

  return (
    <div
      className="option-modal-overlay"
      onMouseDown={onClose}
    >
      <section
        className="option-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="option-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="option-modal-header">
          <div>
            <span className="option-modal-eyebrow">
              PIZZA PETE'S
            </span>

            <h2 id="option-modal-title">{titre}</h2>

            <p>
              Renseignez les informations de cet élément.
            </p>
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

        {/* Image décorative de la fenêtre modale */}
        <img
          src={pizzaModalImage}
          alt="Pizza fraîchement préparée"
          className="option-modal-image"
        />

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
                        field.type === "number"
                          ? "0"
                          : undefined
                      }
                      step={
                        field.type === "number"
                          ? "0.01"
                          : undefined
                      }
                      required
                    />
                  </>
                )}
              </div>
            ))}
          </div>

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
