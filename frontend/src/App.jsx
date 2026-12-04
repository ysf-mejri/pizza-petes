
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
import GestionCommandes from './Pages/GestionCommandes';
import GestionPizzas from './Pages/GestionPizzas';
import OptionsPersonnalisation from './Pages/OptionsPersonnalisation';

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

        {/* Gestion des clients */}
        <Route
          path="/admin/clients"
          element={<GestionUtilisateurs />}
        />

        {/* Gestion des commandes - US19 */}
        <Route
          path="/admin/commandes"
          element={<GestionCommandes />}
        />

        {/* Gestion du catalogue des pizzas - US22 à US25 */}
        <Route
          path="/admin/catalogue"
          element={<GestionPizzas />}
        />

        {/* Gestion des options de personnalisation - US26 */}
        <Route
          path="/admin/options"
          element={<OptionsPersonnalisation />}
        />

        {/* Espace client */}
        <Route path="/client" element={<Client />} />

        {/* Redirection si la page n'existe pas */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
