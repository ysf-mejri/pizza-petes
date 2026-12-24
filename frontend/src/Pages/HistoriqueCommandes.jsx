
import './HistoriqueCommandes.css';
import './GestionCommandes.css';
import './GestionPizzas.css';

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { History, Eye, Package, Heart, X } from 'lucide-react';

import ClientPageHeader from '../components/HeadersFooter/ClientPageHeader';
import Footer from '../components/HeadersFooter/Footer';
import { favoriAPI, pizzaAPI } from '../services/api';

const API_URL = 'http://localhost:8080/api';
const UPLOADS_URL = 'http://localhost:8080';

function HistoriqueCommandes() {
    const navigate = useNavigate();

    const [commandes, setCommandes] = useState([]);
    const [favoris, setFavoris] = useState([]);
    const [catalogue, setCatalogue] = useState([]);

    const [selectedOrder, setSelectedOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [error, setError] = useState('');
    const [detailsError, setDetailsError] = useState('');

    const [favoriteEnCours, setFavoriteEnCours] = useState(null);
    const [toast, setToast] = useState(null);

    function getToken() {
        return (
            localStorage.getItem('token') ||
            localStorage.getItem('jwt') ||
            localStorage.getItem('accessToken') ||
            sessionStorage.getItem('token')
        );
    }

    function gererSessionExpiree() {
        localStorage.removeItem('token');
        localStorage.removeItem('jwt');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('role');

        sessionStorage.setItem(
            'welcomeToast',
            'Votre session a expiré. Veuillez vous reconnecter.'
        );

        navigate('/login');
    }

    function afficherToast(message, type = 'success') {
        setToast({ message, type });

        setTimeout(() => {
            setToast(null);
        }, 3000);
    }

    function obtenirIdCommande(commande) {
        return Number(
            commande?.idCommande ??
            commande?.id ??
            commande
        );
    }

    function obtenirNomPizza(ligne) {
        if (typeof ligne?.pizza === 'object' && ligne.pizza !== null) {
            return ligne.pizza.nom || ligne.pizza.nomPizza || 'Pizza';
        }

        return ligne?.pizza || ligne?.nomPizza || 'Pizza';
    }

    function obtenirPizzaCatalogue(ligne) {
        const pizzaLigne =
            typeof ligne?.pizza === 'object' ? ligne.pizza : null;

        const idPizza =
            ligne?.idPizza ??
            pizzaLigne?.idPizza ??
            pizzaLigne?.id;

        const nomPizza = obtenirNomPizza(ligne).toLowerCase();

        return catalogue.find(pizza => {
            const idCatalogue = pizza.idPizza ?? pizza.id;
            const nomCatalogue = (
                pizza.nom ??
                pizza.nomPizza ??
                ''
            ).toLowerCase();

            if (idPizza && Number(idCatalogue) === Number(idPizza)) {
                return true;
            }

            return nomCatalogue === nomPizza;
        });
    }

    function obtenirImagePizza(ligne) {
        const pizzaCatalogue = obtenirPizzaCatalogue(ligne);

        const pizzaLigne =
            typeof ligne?.pizza === 'object' ? ligne.pizza : null;

        const image =
            pizzaLigne?.imageUrl ||
            pizzaLigne?.image ||
            pizzaLigne?.photo ||
            pizzaLigne?.urlImage ||
            ligne?.imageUrl ||
            ligne?.image ||
            ligne?.photo ||
            pizzaCatalogue?.imageUrl ||
            pizzaCatalogue?.image ||
            pizzaCatalogue?.photo ||
            pizzaCatalogue?.urlImage;

        if (!image) {
            return '/images/pizza-placeholder.png';
        }

        if (
            image.startsWith('http://') ||
            image.startsWith('https://')
        ) {
            return image;
        }

        if (image.startsWith('/')) {
            return `${UPLOADS_URL}${image}`;
        }

        return `${UPLOADS_URL}/uploads/pizzas/${image}`;
    }

    function formaterDate(date) {
        if (!date) return '-';

        return new Date(date).toLocaleDateString('fr-FR');
    }

    function formaterPrix(prix) {
        return `${Number(prix || 0).toFixed(2)} DT`;
    }

    function obtenirClasseStatut(statut) {
        const valeur = (statut || '')
            .toLowerCase()
            .replaceAll('_', '-')
            .replaceAll(' ', '-');

        if (valeur.includes('attente')) return 'en-attente';
        if (valeur.includes('preparation')) return 'en-preparation';
        if (valeur.includes('prete')) return 'prete';
        if (valeur.includes('livree')) return 'livree';
        if (valeur.includes('annulee')) return 'annulee';

        return '';
    }

    function obtenirLibelleStatut(statut) {
        const libelles = {
            EN_ATTENTE: 'En attente',
            EN_PREPARATION: 'En préparation',
            PRETE: 'Prête',
            LIVREE: 'Livrée',
            ANNULEE: 'Annulée'
        };

        return libelles[statut] || statut || '-';
    }

    async function chargerDonnees() {
        try {
            setLoading(true);
            setError('');

            const token = getToken();

            if (!token) {
                gererSessionExpiree();
                return;
            }

            const headers = {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            };

            const [responseCommandes, responseCatalogue, responseFavoris] =
                await Promise.all([
                    fetch(`${API_URL}/client/commandes/historique`, {
                        headers
                    }),
                    pizzaAPI.getCatalogueClient().catch(() => []),
                    favoriAPI.getCommandes().catch(() => [])
                ]);

            if (
                responseCommandes.status === 401 ||
                responseCommandes.status === 403
            ) {
                gererSessionExpiree();
                return;
            }

            if (!responseCommandes.ok) {
                throw new Error(
                    'Impossible de charger votre historique de commandes.'
                );
            }

            const donneesCommandes = await responseCommandes.json();

            setCommandes(
                Array.isArray(donneesCommandes) ? donneesCommandes : []
            );

            setCatalogue(
                Array.isArray(responseCatalogue) ? responseCatalogue : []
            );

            const listeFavoris = Array.isArray(responseFavoris)
                ? responseFavoris
                : [];

            setFavoris(
                listeFavoris
                    .map(obtenirIdCommande)
                    .filter(id => Number.isFinite(id) && id > 0)
            );
        } catch (err) {
            console.error('Erreur historique :', err);

            if (err.message === 'SESSION_EXPIRED') {
                gererSessionExpiree();
                return;
            }

            setError(err.message || 'Une erreur est survenue.');
        } finally {
            setLoading(false);
        }
    }

    async function afficherDetails(idCommande) {
        try {
            setDetailsLoading(true);
            setDetailsError('');
            setSelectedOrder(null);

            const token = getToken();

            if (!token) {
                gererSessionExpiree();
                return;
            }

            const response = await fetch(
                `${API_URL}/client/commandes/${idCommande}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (response.status === 401 || response.status === 403) {
                gererSessionExpiree();
                return;
            }

            if (!response.ok) {
                throw new Error(
                    'Impossible de charger les détails de cette commande.'
                );
            }

            const details = await response.json();
            setSelectedOrder(details);
        } catch (err) {
            console.error('Erreur détails commande :', err);
            setDetailsError(err.message);
        } finally {
            setDetailsLoading(false);
        }
    }

    async function basculerFavori(commande) {
        const idCommande = obtenirIdCommande(commande);

        if (!idCommande || favoriteEnCours !== null) {
            return;
        }

        const dejaFavori = favoris.includes(idCommande);

        try {
            setFavoriteEnCours(idCommande);

            if (dejaFavori) {
                await favoriAPI.supprimerCommande(idCommande);

                setFavoris(previous =>
                    previous.filter(id => id !== idCommande)
                );

                afficherToast(
                    'Votre commande a été retirée des favoris !'
                );
            } else {
                await favoriAPI.ajouterCommande(idCommande);

                setFavoris(previous =>
                    previous.includes(idCommande)
                        ? previous
                        : [...previous, idCommande]
                );

                afficherToast(
                    'Votre commande a été ajoutée aux favoris !'
                );
            }
        } catch (err) {
            console.error('Erreur favoris :', err);
            afficherToast(
                'Impossible de modifier les favoris.',
                'error'
            );
        } finally {
            setFavoriteEnCours(null);
        }
    }

    useEffect(() => {
        chargerDonnees();
    }, []);

    return (
        <div className="historique-page">
            <ClientPageHeader />

            <main className="gestion-commandes-page">
                <div className="admin-orders-header">
                    <h1>
                        <History size={28} />
                        Mes commandes
                    </h1>

                    <p>
                        Retrouvez toutes vos commandes et consultez leurs détails.
                    </p>
                </div>

                <section className="orders-list-card">
                    <div className="orders-card-header">
                        <h2>Historique de mes commandes</h2>

                        <span className="orders-count">
                            {commandes.length} commande(s)
                        </span>
                    </div>

                    {loading && (
                        <div className="orders-loading">
                            Chargement de vos commandes...
                        </div>
                    )}

                    {!loading && error && (
                        <div className="orders-error">
                            {error}
                        </div>
                    )}

                    {!loading && !error && commandes.length === 0 && (
                        <div className="empty-orders">
                            <Package size={45} />
                            <p>Vous n'avez aucune commande pour le moment.</p>
                        </div>
                    )}

                    {!loading && !error && commandes.length > 0 && (
                        <div className="orders-table-container">
                            <table className="orders-table">
                                <thead>
                                    <tr>
                                        <th>Commande</th>
                                        <th>Date</th>
                                        <th>Méthode</th>
                                        <th>Statut</th>
                                        <th>Total</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {commandes.map(commande => {
                                        const idCommande =
                                            obtenirIdCommande(commande);

                                        const estFavorite =
                                            favoris.includes(idCommande);

                                        return (
                                            <tr key={idCommande}>
                                                <td>#{idCommande}</td>

                                                <td>
                                                    {formaterDate(
                                                        commande.dateCommande
                                                    )}
                                                </td>

                                                <td>
                                                    {commande.methode || '-'}
                                                </td>

                                                <td>
                                                    <span
                                                        className={`status-badge ${obtenirClasseStatut(commande.statut)}`}
                                                    >
                                                        {obtenirLibelleStatut(
                                                            commande.statut
                                                        )}
                                                    </span>
                                                </td>

                                                <td>
                                                    {formaterPrix(commande.total)}
                                                </td>

                                                <td>
                                                    <div className="order-actions">
                                                        <button
                                                            type="button"
                                                            className="details-button"
                                                            onClick={() =>
                                                                afficherDetails(idCommande)
                                                            }
                                                        >
                                                            <Eye size={16} />
                                                            Détails
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className={`favorite-order-button ${estFavorite ? 'active' : ''}`}
                                                            onClick={() =>
                                                                basculerFavori(commande)
                                                            }
                                                            disabled={
                                                                favoriteEnCours === idCommande
                                                            }
                                                            title={
                                                                estFavorite
                                                                    ? 'Retirer des favoris'
                                                                    : 'Ajouter aux favoris'
                                                            }
                                                            aria-label={
                                                                estFavorite
                                                                    ? 'Retirer des favoris'
                                                                    : 'Ajouter aux favoris'
                                                            }
                                                        >
                                                            <Heart size={20} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                {detailsError && (
                    <div className="orders-error">
                        {detailsError}
                    </div>
                )}
            </main>

            {selectedOrder && (
                <div
                    className="order-modal-overlay"
                    onClick={() => setSelectedOrder(null)}
                >
                    <div
                        className="order-modal"
                        onClick={event => event.stopPropagation()}
                    >
                        <div className="details-header">
                            <h2>
                                Détails de la commande #
                                {obtenirIdCommande(selectedOrder)}
                            </h2>

                            <button
                                type="button"
                                className="close-details-button"
                                onClick={() => setSelectedOrder(null)}
                            >
                                <X size={17} />
                            </button>
                        </div>

                        <div className="order-info-grid">
                            <div className="order-info-item">
                                <span>Date de commande</span>
                                <strong>
                                    {formaterDate(selectedOrder.dateCommande)}
                                </strong>
                            </div>

                            <div className="order-info-item">
                                <span>Méthode</span>
                                <strong>
                                    {selectedOrder.methode || '-'}
                                </strong>
                            </div>

                            <div className="order-info-item">
                                <span>Statut</span>
                                <strong>
                                    {obtenirLibelleStatut(selectedOrder.statut)}
                                </strong>
                            </div>

                            <div className="order-info-item">
                                <span>Total</span>
                                <strong>
                                    {formaterPrix(selectedOrder.total)}
                                </strong>
                            </div>
                        </div>

                        <h3>Articles commandés</h3>

                        {detailsLoading && (
                            <div className="orders-loading">
                                Chargement des détails...
                            </div>
                        )}

                        {!detailsLoading && (
                            <div className="order-items-list">
                                {(selectedOrder.lignes || []).map(
                                    (ligne, index) => (
                                        <div
                                            className="order-item-card"
                                            key={ligne.idLigne || index}
                                        >
                                            <img
                                                className="order-item-image"
                                                src={obtenirImagePizza(ligne)}
                                                alt={obtenirNomPizza(ligne)}
                                                onError={event => {
                                                    event.currentTarget.onerror = null;
                                                    event.currentTarget.src =
                                                        '/images/pizza-placeholder.png';
                                                }}
                                            />

                                            <div className="order-item-content">
                                                <h4>
                                                    {obtenirNomPizza(ligne)}
                                                </h4>

                                                <p>
                                                    <strong>Taille :</strong>{' '}
                                                    {ligne.taille || '-'}
                                                </p>

                                                <p>
                                                    <strong>Pâte :</strong>{' '}
                                                    {ligne.pate || '-'}
                                                </p>

                                                <p>
                                                    <strong>Garnitures :</strong>{' '}
                                                    {Array.isArray(ligne.garnitures)
                                                        ? ligne.garnitures.join(', ') || 'Aucune'
                                                        : ligne.garnitures || 'Aucune'}
                                                </p>

                                                {ligne.commentaire && (
                                                    <p className="commentaire-cell">
                                                        <strong>Commentaire :</strong>{' '}
                                                        <span className="commentaire-text">
                                                            {ligne.commentaire}
                                                        </span>
                                                    </p>
                                                )}

                                                <p>
                                                    <strong>Quantité :</strong>{' '}
                                                    {ligne.quantite || 1}
                                                </p>

                                                <p>
                                                    <strong>Prix unitaire :</strong>{' '}
                                                    {formaterPrix(ligne.prixUnitaire)}
                                                </p>
                                            </div>
                                        </div>
                                    )
                                )}
                            </div>
                        )}

                        <div className="order-total">
                            <span>Total de la commande</span>
                            <strong>
                                {formaterPrix(selectedOrder.total)}
                            </strong>
                        </div>
                    </div>
                </div>
            )}

            {toast && (
                <div className={`historique-toast ${toast.type}`}>
                    {toast.message}
                </div>
            )}

            <Footer />
        </div>
    );
}

export default HistoriqueCommandes;
