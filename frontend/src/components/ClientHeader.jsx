import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import './ClientHeader.css';

function ClientHeader({ active }) {
  const links = [
    { label: 'Menu', to: '/menu', key: 'menu' },
    { label: 'Suggestions', to: '/suggestions', key: 'suggestions' },
    { label: 'Favoris', to: '/favoris', key: 'favoris' },
    { label: 'Mes commandes', to: '/mes-commandes', key: 'commandes' },
  ];

  return (
    <header className="client-site-header">
      <Link to="/menu" className="client-site-brand">PIZZA PETE’S</Link>
      <nav className="client-site-nav" aria-label="Navigation principale">
        {links.map((link) => (
          <Link
            key={link.key}
            to={link.to}
            className={active === link.key ? 'active' : ''}
            aria-current={active === link.key ? 'page' : undefined}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <Link to="/client" className="client-site-cart" aria-label="Panier">
        <ShoppingCart size={17} /> <span>Panier</span>
      </Link>
    </header>
  );
}

export default ClientHeader;
