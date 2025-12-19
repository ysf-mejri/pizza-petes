
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Inscription from './pages/Inscription.jsx';
import Profil from './pages/Profil.jsx';
import Admin from './pages/Admin.jsx';
import Client from './pages/Client.jsx';
import Panier from "./pages/Panier.jsx";
import ValidationCommande from "./pages/ValidationCommande";
import GestionUtilisateurs from './pages/GestionUtilisateurs.jsx';
import GestionCommandes from './pages/GestionCommandes.jsx';
import GestionPizzas from './pages/GestionPizzas.jsx';
import CatalogueClient from "./pages/CatalogueClient.jsx";
import PersonnaliserPizza from "./pages/PersonnaliserPizza.jsx";
import OptionsPersonnalisation from './pages/OptionsPersonnalisation.jsx';

// Frontend protection
function ProtectedRoute({ children, allowedRole }) {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  return children;
}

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

        {/* Profil client - Protégé */}
        <Route
          path="/profil"
          element={
            <ProtectedRoute allowedRole="CLIENT">
              <Profil />
            </ProtectedRoute>
          }
        />

        {/* Espace administrateur - Protégé */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <Admin />
            </ProtectedRoute>
          }
        />

        {/* Gestion des clients - Protégée */}
        <Route
          path="/admin/clients"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <GestionUtilisateurs />
            </ProtectedRoute>
          }
        />

        {/* Gestion des commandes - Protégée */}
        <Route
          path="/admin/commandes"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <GestionCommandes />
            </ProtectedRoute>
          }
        />

        {/* Gestion du catalogue - Protégé */}
        <Route
          path="/admin/catalogue"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <GestionPizzas />
            </ProtectedRoute>
          }
        />

        {/* Gestion des options - Protégée */}
        <Route
          path="/admin/options"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <OptionsPersonnalisation />
            </ProtectedRoute>
          }
        />
        <Route
        path="/panier"
        element={
        <ProtectedRoute allowedRole="CLIENT">
        <Panier />
        </ProtectedRoute>
      }
      />

        {/* Espace client - Protégé */}
        <Route
          path="/client"
          element={
            <ProtectedRoute allowedRole="CLIENT">
              <Client />
            </ProtectedRoute>
          }
        />
        <Route
         path="/catalogue"
         element={
         <ProtectedRoute allowedRole="CLIENT">
         <CatalogueClient />
         </ProtectedRoute>
        }
        />
        <Route
    path="/personnaliser/:idPizza"
    element={
        <ProtectedRoute allowedRole="CLIENT">
            <PersonnaliserPizza />
        </ProtectedRoute>
    }
/>
<Route
  path="/validation-commande"
  element={
    <ProtectedRoute role="CLIENT">
      <ValidationCommande />
    </ProtectedRoute>
  }
/>
       

        {/* Redirection si la page n'existe pas */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
