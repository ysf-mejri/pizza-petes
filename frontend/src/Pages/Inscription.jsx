import './Inscription.css';

function Inscription() {
  return (
    <div className="inscription-container">

      <div className="inscription-card">

        <h1>Pizza Pete's</h1>
        <h2>Créer un compte</h2>
        <p>Rejoignez-nous et profitez de nos délicieuses pizzas !</p>

        <form>
          <div className="form-group">
            <label>Nom</label>
            <input type="text" placeholder="Entrez votre nom" />
          </div>

          <div className="form-group">
            <label>Prénom</label>
            <input type="text" placeholder="Entrez votre prénom" />
          </div>

          <div className="form-group">
            <label>Adresse e-mail</label>
            <input type="email" placeholder="exemple@email.com" />
          </div>

          <div className="form-group">
            <label>Mot de passe</label>
            <input type="password" placeholder="Entrez votre mot de passe" />
          </div>

          <div className="form-group">
            <label>Confirmer le mot de passe</label>
            <input type="password" placeholder="Confirmez votre mot de passe" />
          </div>

          <button type="submit">Créer mon compte</button>
        </form>

        <p className="login-link">
          Déjà un compte ? <a href="#">Se connecter</a>
        </p>

      </div>
    </div>
  );
}

export default Inscription;