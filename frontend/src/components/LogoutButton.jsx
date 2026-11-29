export default function LogoutButton() {
  const handleLogout = async () => {
    try {
      await fetch("http://localhost:8080/api/auth/logout", { method: "POST" });
    } catch (e) {
      // on déconnecte quand même côté client
    }
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <button className="logout-btn" onClick={handleLogout}>
      Déconnexion
    </button>
  );
}
