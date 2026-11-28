const [succes, setSucces] = useState("");

const handleSubmit = async (e) => {
  e.preventDefault();
  setSucces("");
  const resultat = validatePizza(form);
  setErreurs(resultat);
  if (Object.keys(resultat).length > 0) return;

  const pizza = {
    nom: form.nom.trim(),
    description: form.description.trim(),
    prix: Number(form.prix),
    ingredients: form.ingredients.split(",").map((i) => i.trim()).filter(Boolean),
  };

  try {
    const reponse = await fetch("http://localhost:8080/api/admin/pizzas", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(pizza),
    });
    const data = await reponse.json().catch(() => ({}));

    if (reponse.status === 400 && data.erreurs) { setErreurs(data.erreurs); return; }
    if (reponse.status === 409) { setErreurs({ nom: data.message }); return; }
    if (!reponse.ok) { setErreurs({ nom: data.message || "Erreur serveur." }); return; }

    setSucces(`Pizza « ${data.nom} » ajoutée avec succès.`);
    setForm(FORM_VIDE);
  } catch {
    setSucces("");
    alert("Le serveur est injoignable. Vérifie que le backend tourne sur le port 8080.");
  }
};