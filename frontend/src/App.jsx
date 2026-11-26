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

function App() {

  return (

    <BrowserRouter>

      <Routes>

        {/* Page d'accueil principale */}
        <Route path="/" element={<Home />} />

        {/* Page de connexion */}
        <Route path="/login" element={<Login />} />

        {/* Page d'inscription */}
        <Route path="/inscription" element={<Inscription />} />

        {/* Page du profil client */}
        <Route path="/profil" element={<Profil />} />

        {/* Page d'accueil administrateur */}
        <Route path="/admin" element={<Admin />} />

        {/* Page d'accueil client */}
        <Route path="/client" element={<Client />} />

        {/* Redirection si la page demandée n'existe pas */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

    </BrowserRouter>

  );

}

export default App;