export default function PizzaCard({ pizza }) {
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
    </div>
  );
}
