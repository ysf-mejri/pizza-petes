import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import Home from './Pages/Home';
import Login from './Pages/Login';
import Inscription from './Pages/Inscription';
import Profil from './Pages/Profil';
import Admin from './Pages/Admin';
import Client from './Pages/Client';
import GestionUtilisateurs from './Pages/GestionUtilisateurs';
import AjouterPizza from "./pages/admin/AjouterPizza";
import ModifierPizza from "./pages/admin/ModifierPizza";
import AnnulerCommande from "./pages/admin/AnnulerCommande";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Page d'accueil */}
        <Route path="/" element={<Home />} />

        {/* Connexion */}
        <Route path="/login" element={<Login />} />

        {/* Inscription */}
        <Route path="/inscription" element={<Inscription />} />
        <Route path="/register" element={<Inscription />} />

        {/* Profil client */}
        <Route path="/profil" element={<Profil />} />

        {/* Espace administrateur */}
        <Route path="/admin" element={<Admin />} />
        <Route
          path="/admin/clients"
          element={<GestionUtilisateurs />}
        />

        {/* Espace client */}
        <Route path="/client" element={<Client />} />

        {/* Redirection si la page n'existe pas */}
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route path="/admin/pizzas/ajouter" element={<AjouterPizza />} />
        <Route path="/admin/pizzas/modifier/:id" element={<ModifierPizza />} />
        <Route path="/admin/commandes/annulation" element={<AnnulerCommande />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;


