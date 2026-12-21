import { Minus, Plus, Trash2 } from 'lucide-react';
import './PanierBoutons.css';

const API = 'http://localhost:8080/api/panier/articles';

function PanierBoutons({ article, onChange }) {
  const entetes = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('token')}`
  });

  const changerQuantite = async (nouvelleQuantite) => {
    if (nouvelleQuantite < 1) return;

    try {
      const response = await fetch(`${API}/${article.idArticle}`, {
        method: 'PUT',
        headers: entetes(),
        body: JSON.stringify({ quantite: nouvelleQuantite })
      });

      if (response.ok) {
        onChange();
      } else {
        alert('Impossible de modifier la quantité.');
      }
    } catch {
      alert('Impossible de contacter le serveur.');
    }
  };

  const supprimer = async () => {
    if (!window.confirm('Supprimer cet article du panier ?')) return;

    try {
      const response = await fetch(`${API}/${article.idArticle}`, {
        method: 'DELETE',
        headers: entetes()
      });

      if (response.ok) {
        onChange();
      } else {
        alert("Impossible de supprimer l'article.");
      }
    } catch {
      alert('Impossible de contacter le serveur.');
    }
  };

  return (
    <div className="panier-boutons">
      <button
        type="button"
        onClick={() => changerQuantite(article.quantite - 1)}
        disabled={article.quantite <= 1}
        aria-label="Diminuer la quantité"
      >
        <Minus size={16} />
      </button>

      <span>{article.quantite}</span>

      <button
        type="button"
        onClick={() => changerQuantite(article.quantite + 1)}
        aria-label="Augmenter la quantité"
      >
        <Plus size={16} />
      </button>

      <button
        type="button"
        className="panier-supprimer"
        onClick={supprimer}
        aria-label="Supprimer l'article"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

export default PanierBoutons;