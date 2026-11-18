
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
  const [afficherFormulaire, setAfficherFormulaire] = useState(false);

  const categories = [
    { id: 'tailles', nom: 'Tailles' },
    { id: 'pates', nom: 'Types de pâte' },
    { id: 'garnitures', nom: 'Garnitures' },
  ];

  // Ajouter une option
  const ajouterOption = (e) => {
    e.preventDefault();

    const valeur = nouvelleOption.trim();

    if (valeur === '') {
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

    setOptions((prevOptions) => ({
      ...prevOptions,
      [categorie]: [...prevOptions[categorie], valeur],
    }));

    setNouvelleOption('');
    setAfficherFormulaire(false);
  };

  // Supprimer une option
  const supprimerOption = (optionASupprimer) => {
    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer "${optionASupprimer}" ?`
    );

    if (confirmation) {
      setOptions((prevOptions) => ({
        ...prevOptions,
        [categorie]: prevOptions[categorie].filter(
          (option) => option !== optionASupprimer
        ),
      }));
    }
  };

  // Changer de catégorie
  const changerCategorie = (id) => {
    setCategorie(id);
    setNouvelleOption('');
    setAfficherFormulaire(false);
  };

  return (
    <div className="options-container">

      {/* En-tête */}
      <header className="options-header">
        <h1>Pizza Pete's</h1>
        <span>Administration</span>
      </header>

      <main className="options-content">

        {/* Titre */}
        <div className="options-title">
          <h2>Personnalisation des pizzas</h2>
          <p>Gérez les différentes options proposées aux clients.</p>
        </div>

        {/* Catégories */}
        <div className="category-tabs">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={
                categorie === cat.id ? 'tab active-tab' : 'tab'
              }
              onClick={() => changerCategorie(cat.id)}
            >
              {cat.nom}
            </button>
          ))}
        </div>

        {/* Carte des options */}
        <section className="options-card">

          <div className="options-card-header">
            <div>
              <h3>
                {categories.find((cat) => cat.id === categorie).nom}
              </h3>

              <p>
                {options[categorie].length} option(s) disponible(s)
              </p>
            </div>
          </div>

          {/* Bouton d'affichage du formulaire */}
          {!afficherFormulaire && (
            <button
              type="button"
              className="add-option-btn"
              onClick={() => setAfficherFormulaire(true)}
            >
              + Ajouter une option
            </button>
          )}

          {/* Formulaire d'ajout */}
          {afficherFormulaire && (
            <form
              className="add-option-form"
              onSubmit={ajouterOption}
            >
              <input
                type="text"
                placeholder="Saisir une nouvelle option..."
                value={nouvelleOption}
                onChange={(e) => setNouvelleOption(e.target.value)}
                autoFocus
              />

              <button type="submit" className="add-option-btn">
                Valider
              </button>

              <button
                type="button"
                className="cancel-option-btn"
                onClick={() => {
                  setAfficherFormulaire(false);
                  setNouvelleOption('');
                }}
              >
                Annuler
              </button>
            </form>
          )}

          {/* Liste des options */}
          <div className="options-list">
            {options[categorie].map((option, index) => (
              <div className="option-item" key={option}>

                <div className="option-name">
                  <span className="option-number">
                    {index + 1}
                  </span>

                  <span>{option}</span>
                </div>

                <button
                  type="button"
                  className="delete-option-btn"
                  onClick={() => supprimerOption(option)}
                >
                  Supprimer
                </button>

              </div>
            ))}

            {options[categorie].length === 0 && (
              <p className="empty-options">
                Aucune option disponible dans cette catégorie.
              </p>
            )}
          </div>

        </section>
      </main>
    </div>
  );
}

export default OptionsPersonnalisation;
