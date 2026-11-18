
import { useState } from 'react';
import './Inscription.css';

function Inscription() {
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (password !== confirmation) {
      setMessage('Les mots de passe ne correspondent pas.');
      return;
    }

    try {
      const response = await fetch(
        'http://localhost:8080/api/auth/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            nom,
            prenom,
            email,
            password,
          }),
        }
      );

      const data = await response.text();

      if (response.ok) {
        setMessage('Compte créé avec succès !');
        setNom('');
        setPrenom('');
        setEmail('');
        setPassword('');
        setConfirmation('');
      } else {
        setMessage(data);
      }
    } catch (error) {
      setMessage('Impossible de contacter le serveur.');
    }
  };

  return (
    <div className="inscription-container">
      <div className="inscription-card">
        <h1>Pizza Pete's</h1>
        <h2>Créer un compte</h2>
        <p>Rejoignez-nous et profitez de nos délicieuses pizzas !</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nom</label>
            <input type="text" value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Entrez votre nom" required />
          </div>

          <div className="form-group">
            <label>Prénom</label>
            <input type="text" value={prenom}
              onChange={(e) => setPrenom(e.target.value)}
              placeholder="Entrez votre prénom" required />
          </div>

          <div className="form-group">
            <label>Adresse e-mail</label>
            <input type="email" value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemple@email.com" required />
          </div>

          <div className="form-group">
            <label>Mot de passe</label>
            <input type="password" value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Entrez votre mot de passe" required />
          </div>

          <div className="form-group">
            <label>Confirmer le mot de passe</label>
            <input type="password" value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              placeholder="Confirmez votre mot de passe" required />
          </div>

          <button type="submit">Créer mon compte</button>
        </form>

        {message && <p>{message}</p>}

        <p className="login-link">
          Déjà un compte ? <a href="#">Se connecter</a>
        </p>
      </div>
    </div>
  );
}

export default Inscription;
