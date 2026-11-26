
import { useState } from 'react';
import GestionUtilisateurs from './Pages/GestionUtilisateurs';
import OptionsPersonnalisation from './Pages/OptionsPersonnalisation';
import CataloguePage from './Pages/CataloguePage';
import Login from './Pages/Login';
import Inscription from './Pages/Inscription';
import Profil from './Pages/Profil';
import './App.css';

function App() {
  const [pageActive, setPageActive] = useState('login');

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="app-brand">
          <h1>Pizza Pete's</h1>
          <span>Espace administration</span>
        </div>

        <nav className="app-nav">
          <button
            className={pageActive === 'login' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setPageActive('login')}
          >
            Connexion
          </button>

          <button
            className={pageActive === 'inscription' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setPageActive('inscription')}
          >
            Inscription
          </button>

          <button
            className={pageActive === 'profil' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setPageActive('profil')}
          >
            Profil
          </button>

          <button
            className={pageActive === 'utilisateurs' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setPageActive('utilisateurs')}
          >
            Gestion des utilisateurs
          </button>

          <button
            className={pageActive === 'options' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setPageActive('options')}
          >
            Personnalisation des pizzas
          </button>

          <button
            className={pageActive === 'catalogue' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setPageActive('catalogue')}
          >
            Catalogue des pizzas
          </button>
        </nav>
      </header>

      <main className="app-main">
        {pageActive === 'login' && <Login />}
        {pageActive === 'inscription' && <Inscription />}
        {pageActive === 'profil' && <Profil />}
        {pageActive === 'utilisateurs' && <GestionUtilisateurs />}
        {pageActive === 'options' && <OptionsPersonnalisation />}
        {pageActive === 'catalogue' && <CataloguePage />}
      </main>
    </div>
  );
}

export default App;
