
import { Minus, Plus, Trash2 } from "lucide-react";
import { panierAPI } from "../services/api";
import "./PanierBoutons.css";

function PanierBoutons({ article, onChange }) {
  const changerQuantite = async (nouvelleQuantite) => {
    if (nouvelleQuantite < 1) return;

    try {
      await panierAPI.modifierQuantite(
        article.idArticle,
        nouvelleQuantite
      );
      onChange();
    } catch (error) {
      console.error(error);
      alert("Impossible de modifier la quantité.");
    }
  };

  const supprimer = async () => {
    if (!window.confirm("Supprimer cet article du panier ?")) return;

    try {
      await panierAPI.supprimerArticle(article.idArticle);
      onChange();
    } catch (error) {
      console.error(error);
      alert("Impossible de supprimer l'article.");
    }
  };

  return (
    <div className="panier-boutons">
      <button
        type="button"
        onClick={() => changerQuantite(Number(article.quantite) - 1)}
        disabled={Number(article.quantite) <= 1}
        aria-label="Diminuer la quantité"
      >
        <Minus size={16} />
      </button>

      <span>{article.quantite}</span>

      <button
        type="button"
        onClick={() => changerQuantite(Number(article.quantite) + 1)}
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
