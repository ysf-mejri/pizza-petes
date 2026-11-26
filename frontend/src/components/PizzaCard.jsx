
export default function PizzaCard({ pizza, onDelete }) {
  return (
    <div className="pizza-card">
      <div className="pizza-card__header">
        <h3>{pizza.nom}</h3>
        <span
          className={pizza.disponible ? "badge badge--ok" : "badge badge--off"}
        >
          {pizza.disponible ? "Disponible" : "Indisponible"}
        </span>
      </div>

      <p className="pizza-card__desc">{pizza.description}</p>

      <p className="pizza-card__price">
        {Number(pizza.prixBase).toFixed(2)} DT
      </p>

      <button
        type="button"
        className="pizza-card__delete"
        onClick={() => onDelete(pizza.idPizza)}
      >
        Supprimer
      </button>
    </div>
  );
}
