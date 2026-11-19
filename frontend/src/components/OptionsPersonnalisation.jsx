
import { useState } from 'react';
import '../styles/OptionsPersonnalisation.css';

function OptionsPersonnalisation() {
  const [categorie, setCategorie] = useState('tailles');

  const [options, setOptions] = useState({
    tailles: ['Petite', 'Moyenne', 'Grande'],
    pates: ['Fine', 'Classique', 'Épaisse'],
    garnitures: ['Mozzarella', 'Champignons', 'Olives', 'Pepperoni'],
  });

  const [nouvelleOption, setNouvelleOption] = useState('');

  const categories = [
    { id: 'tailles', nom: 'Tailles' },
    { id: 'pates', nom: 'Types de pâte' },
    { id: 'garnitures', nom: 'Garnitures' },
  ];

  const ajouterOption = (e) => {
    e.preventDefault();

    const valeur = nouvelleOption.trim();

    if (!valeur) {
      alert('Veuillez saisir une option.');
      return;
    }

    const existeDeja = options[categorie].some(
      (option) => option.toLowerCase() === valeur.toLowerCase()
    );

    if (existeDeja) {
      alert('Cette option existe déjà.');
      return;
    }

    setOptions((anciennesOptions) => ({
      ...anciennesOptions,
      [categorie]: [...anciennesOptions[categorie], valeur],
    }));

    setNouvelleOption('');
  };

  const supprimerOption = (optionASupprimer) => {
    const confirmation = window.confirm(
      `Voulez-vous supprimer "${optionASupprimer}" ?`
    );

    if (!confirmation) return;

    setOptions((anciennesOptions) => ({
      ...anciennesOptions,
      [categorie]: anciennesOptions[categorie].filter(
        (option) => option !== optionASupprimer
      ),
    }));
  };

  const categorieActive = categories.find(
    (cat) => cat.id === categorie
  );

  return (
    <section className="options-page">
      <div className="options-heading">
        <h2>Personnalisation des pizzas</h2>
        <p>Gérez les différentes options proposées aux clients.</p>
      </div>

      <div className="options-tabs">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={
              categorie === cat.id
                ? 'options-tab active'
                : 'options-tab'
            }
            onClick={() => {
              setCategorie(cat.id);
              setNouvelleOption('');
            }}
          >
            {cat.nom}
          </button>
        ))}
      </div>

      <div className="card options-card">
        <div className="options-card-heading">
          <div>
            <h3>{categorieActive.nom}</h3>
            <p>
              {options[categorie].length} option(s) disponible(s)
            </p>
          </div>
        </div>

        <form className="options-form" onSubmit={ajouterOption}>
          <input
            type="text"
            className="input"
            placeholder="Saisir une nouvelle option..."
            value={nouvelleOption}
            onChange={(e) => setNouvelleOption(e.target.value)}
          />

          <button type="submit" className="btn">
            + Ajouter
          </button>
        </form>

        <div className="options-list">
          {options[categorie].map((option, index) => (
            <div className="option-item" key={option}>
              <div className="option-name">
                <span className="option-number">{index + 1}</span>
                <span>{option}</span>
              </div>

              <button
                type="button"
                className="btn btn-danger option-delete-btn"
                onClick={() => supprimerOption(option)}
              >
                Supprimer
              </button>
            </div>
          ))}

          {options[categorie].length === 0 && (
            <p className="options-empty">
              Aucune option disponible dans cette catégorie.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default OptionsPersonnalisation;
