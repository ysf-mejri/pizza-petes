
import { useEffect, useState } from "react";
import PizzaCard from "../components/PizzaCard";
import "./CataloguePage.css";

const API_URL = "http://localhost:8080/api/admin/pizzas";

export default function CataloguePage() {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Récupérer le token JWT
  function getToken() {
    const keys = ["token", "jwt", "accessToken"];

    for (const key of keys) {
      const token =
        localStorage.getItem(key) ||
        sessionStorage.getItem(key);

      if (token) return token;
    }

    return null;
  }

  // Charger le catalogue
  useEffect(() => {
    const token = getToken();

    fetch(API_URL, {
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {},
    })
      .then((res) => {
        if (!res.ok) throw new Error("Erreur " + res.status);
        return res.json();
      })
      .then((data) => setPizzas(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Supprimer une pizza
  async function handleDelete(id) {
    const confirmation = window.confirm(
      "Voulez-vous vraiment supprimer cette pizza ?"
    );

    if (!confirmation) return;

    const token = getToken();

    if (!token) {
      alert("Vous devez vous connecter en tant qu'administrateur.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Erreur lors de la suppression : " + response.status);
      }

      setPizzas((previousPizzas) =>
        previousPizzas.filter((pizza) => pizza.idPizza !== id)
      );

      alert("Pizza supprimée avec succès !");
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) return <p>Chargement...</p>;

  if (error) {
    return (
      <p className="error">
        Impossible de charger le catalogue : {error}
      </p>
    );
  }

  return (
    <div className="catalogue">
      <h1>Catalogue des pizzas</h1>

      {pizzas.length === 0 ? (
        <p>Aucune pizza pour le moment.</p>
      ) : (
        <div className="catalogue__grid">
          {pizzas.map((p) => (
            <PizzaCard
              key={p.idPizza}
              pizza={p}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
