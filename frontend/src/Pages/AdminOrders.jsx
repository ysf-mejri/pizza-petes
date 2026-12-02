
import { useEffect, useState } from 'react';
import './AdminOrders.css';

const API_URL = 'http://localhost:8081/api/admin/commandes';

const statuts = [
    { value: '', label: 'Tous les statuts' },
    { value: 'EN_ATTENTE', label: 'En attente' },
    { value: 'EN_PREPARATION', label: 'En préparation' },
    { value: 'PRETE', label: 'Prête' },
    { value: 'LIVREE', label: 'Livrée' },
    { value: 'ANNULEE', label: 'Annulée' }
];

function AdminOrders() {
    const [commandes, setCommandes] = useState([]);
    const [search, setSearch] = useState('');
    const [statut, setStatut] = useState('');

    const [selectedOrder, setSelectedOrder] = useState(null);

    const [loading, setLoading] = useState(true);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const [error, setError] = useState('');
    const [detailsError, setDetailsError] = useState('');

    // Récupérer le token JWT
    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');

        if (!token) {
            throw new Error('Session expirée. Veuillez vous reconnecter.');
        }

        return {
            Authorization: `Bearer ${token}`
        };
    };

    // Récupérer la liste des commandes
    useEffect(() => {
        const controller = new AbortController();

        const chargerCommandes = async () => {
            try {
                setLoading(true);
                setError('');

                const params = new URLSearchParams();

                if (search.trim()) {
                    params.append('search', search.trim());
                }

                if (statut) {
                    params.append('statut', statut);
                }

                const query = params.toString();
                const url = query ? `${API_URL}?${query}` : API_URL;

                const response = await fetch(url, {
                    method: 'GET',
                    headers: getAuthHeaders(),
                    signal: controller.signal
                });

                if (response.status === 401) {
                    throw new Error('Session expirée. Veuillez vous reconnecter.');
                }

                if (response.status === 403) {
                    throw new Error('Accès refusé. Réservé aux administrateurs.');
                }

                if (!response.ok) {
                    throw new Error('Impossible de récupérer les commandes.');
                }

                const data = await response.json();
                setCommandes(data);

            } catch (err) {
                if (err.name !== 'AbortError') {
                    setError(err.message || 'Erreur de connexion au Backend.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        chargerCommandes();

        return () => controller.abort();
    }, [search, statut]);

    // Afficher les détails d'une commande
    const afficherDetails = async (id) => {
        try {
            setDetailsLoading(true);
            setDetailsError('');
            setSelectedOrder(null);

            const response = await fetch(`${API_URL}/${id}`, {
                method: 'GET',
                headers: getAuthHeaders()
            });

            if (response.status === 401) {
                throw new Error('Session expirée. Veuillez vous reconnecter.');
            }

            if (response.status === 403) {
                throw new Error('Accès refusé. Réservé aux administrateurs.');
            }

            if (response.status === 404) {
                throw new Error('Commande introuvable.');
            }

            if (!response.ok) {
                throw new Error('Impossible de récupérer les détails.');
            }

            const data = await response.json();
            setSelectedOrder(data);

        } catch (err) {
            setDetailsError(err.message || 'Erreur de connexion au Backend.');
        } finally {
            setDetailsLoading(false);
        }
    };

    // Fermer les détails
    const fermerDetails = () => {
        setSelectedOrder(null);
        setDetailsError('');
    };

    // Formater la date
    const formatDate = (date) => {
        if (!date) return '-';

        return new Date(date).toLocaleString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Formater le prix
    const formatPrice = (price) => {
        if (price === null || price === undefined) return '0.000 DT';

        return `${Number(price).toFixed(3)} DT`;
    };

    // Traduire le statut
    const getStatusLabel = (status) => {
        const found = statuts.find(item => item.value === status);
        return found ? found.label : status;
    };

    // Classe CSS du statut
    const getStatusClass = (status) => {
        return status
            ? status.toLowerCase().replaceAll('_', '-')
            : '';
    };

    return (
        <div className="admin-orders-page">

            <div className="admin-orders-header">
                <div>
                    <h1>Gestion des commandes</h1>
                    <p>Consultez les commandes et leurs détails.</p>
                </div>
            </div>

            <div className="orders-list-card">

                <div className="orders-card-header">
                    <h2>Liste des commandes</h2>
                    <span className="orders-count">
                        {commandes.length} commande(s)
                    </span>
                </div>

                <div className="orders-filters">

                    <input
                        type="text"
                        placeholder="Rechercher par client ou email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <select
                        value={statut}
                        onChange={(e) => setStatut(e.target.value)}
                    >
                        {statuts.map(item => (
                            <option key={item.value} value={item.value}>
                                {item.label}
                            </option>
                        ))}
                    </select>

                </div>

                {loading && (
                    <p className="orders-loading">
                        Chargement des commandes...
                    </p>
                )}

                {error && (
                    <p className="orders-error">
                        {error}
                    </p>
                )}

                {!loading && !error && (
                    <div className="orders-table-container">
                        <table className="orders-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Client</th>
                                    <th>Email</th>
                                    <th>Date</th>
                                    <th>Méthode</th>
                                    <th>Statut</th>
                                    <th>Total</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {commandes.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="empty-orders">
                                            Aucune commande trouvée.
                                        </td>
                                    </tr>
                                ) : (
                                    commandes.map(commande => (
                                        <tr key={commande.idCommande}>
                                            <td>#{commande.idCommande}</td>
                                            <td>{commande.client}</td>
                                            <td>{commande.email}</td>
                                            <td>{formatDate(commande.dateCommande)}</td>
                                            <td>{commande.methode}</td>
                                            <td>
                                                <span className={`status-badge ${getStatusClass(commande.statut)}`}>
                                                    {getStatusLabel(commande.statut)}
                                                </span>
                                            </td>
                                            <td>{formatPrice(commande.total)}</td>
                                            <td>
                                                <button
                                                    className="details-button"
                                                    onClick={() => afficherDetails(commande.idCommande)}
                                                >
                                                    Détails
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {detailsLoading && (
                <div className="order-details-card">
                    <p>Chargement des détails...</p>
                </div>
            )}

            {detailsError && (
                <div className="order-details-card">
                    <p className="orders-error">{detailsError}</p>
                    <button
                        className="details-button"
                        onClick={fermerDetails}
                    >
                        Fermer
                    </button>
                </div>
            )}

            {selectedOrder && (
                <div className="order-details-card">

                    <div className="details-header">
                        <div>
                            <h2>
                                Détails de la commande #{selectedOrder.idCommande}
                            </h2>
                            <p>
                                {selectedOrder.client}
                            </p>
                        </div>

                        <button
                            className="close-details-button"
                            onClick={fermerDetails}
                        >
                            Fermer
                        </button>
                    </div>

                    <div className="order-info-grid">

                        <div className="order-info-item">
                            <span>Email</span>
                            <strong>{selectedOrder.email}</strong>
                        </div>

                        <div className="order-info-item">
                            <span>Date de commande</span>
                            <strong>{formatDate(selectedOrder.dateCommande)}</strong>
                        </div>

                        <div className="order-info-item">
                            <span>Méthode</span>
                            <strong>{selectedOrder.methode}</strong>
                        </div>

                        <div className="order-info-item">
                            <span>Statut</span>
                            <strong className={`status-badge ${getStatusClass(selectedOrder.statut)}`}>
                                {getStatusLabel(selectedOrder.statut)}
                            </strong>
                        </div>

                        <div className="order-info-item">
                            <span>Total</span>
                            <strong>{formatPrice(selectedOrder.total)}</strong>
                        </div>

                    </div>

                    <h3>Articles commandés</h3>

                    <div className="orders-table-container">
                        <table className="orders-table">
                            <thead>
                                <tr>
                                    <th>Pizza</th>
                                    <th>Taille</th>
                                    <th>Pâte</th>
                                    <th>Garnitures</th>
                                    <th>Quantité</th>
                                    <th>Prix unitaire</th>
                                </tr>
                            </thead>

                            <tbody>
                                {selectedOrder.lignes?.length > 0 ? (
                                    selectedOrder.lignes.map((ligne, index) => (
                                        <tr key={index}>
                                            <td>{ligne.pizza}</td>
                                            <td>{ligne.taille}</td>
                                            <td>{ligne.pate}</td>
                                            <td>
                                                {ligne.garnitures?.length > 0
                                                    ? ligne.garnitures.join(', ')
                                                    : 'Aucune'}
                                            </td>
                                            <td>{ligne.quantite}</td>
                                            <td>{formatPrice(ligne.prixUnitaire)}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="empty-orders">
                                            Aucun article dans cette commande.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="order-total">
                        <span>Total de la commande :</span>
                        <strong>{formatPrice(selectedOrder.total)}</strong>
                    </div>

                </div>
            )}

        </div>
    );
}

export default AdminOrders;
