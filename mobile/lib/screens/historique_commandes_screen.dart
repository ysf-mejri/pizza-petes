
import 'package:flutter/material.dart';

import '../services/historique_service.dart';
import 'detail_commande_screen.dart';
import 'favoris_screen.dart';
import 'menu_screen.dart';
import 'panier_screen.dart';

class HistoriqueCommandesScreen extends StatefulWidget {
  const HistoriqueCommandesScreen({super.key});

  @override
  State<HistoriqueCommandesScreen> createState() =>
      _HistoriqueCommandesScreenState();
}

class _HistoriqueCommandesScreenState
    extends State<HistoriqueCommandesScreen> {
  static const Color rouge = Color(0xFFD62828);
  static const Color rougeFonce = Color(0xFFA91D1D);
  static const Color orange = Color(0xFFF4A300);
  static const Color creme = Color(0xFFFFF8F0);

  final HistoriqueService _service = HistoriqueService();
  final ScrollController navigationController = ScrollController();

  List<dynamic> commandes = [];
  bool chargement = true;
  String? erreur;

  @override
  void initState() {
    super.initState();
    PanierCompteurService.actualiser();
    chargerHistorique();
  }

  @override
  void dispose() {
    navigationController.dispose();
    super.dispose();
  }

  Future<void> ouvrirPanier() async {
    await PanierCompteurService.actualiser();

    if (!mounted) return;

    await Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => const PanierScreen(),
      ),
    );

    if (!mounted) return;

    await PanierCompteurService.actualiser();
  }

  Future<void> chargerHistorique() async {
    if (!mounted) return;

    setState(() {
      chargement = true;
      erreur = null;
    });

    try {
      final resultat = await _service.getHistorique();

      if (!mounted) return;

      setState(() {
        commandes = resultat;
        chargement = false;
      });
    } catch (e) {
      if (!mounted) return;

      setState(() {
        erreur = e.toString().replaceFirst('Exception: ', '');
        chargement = false;
      });
    }
  }

  double nombre(dynamic valeur) {
    return double.tryParse(valeur?.toString() ?? '') ?? 0;
  }

  String formaterPrix(dynamic prix) {
    return '${nombre(prix).toStringAsFixed(3)} DT';
  }

  String formaterDate(dynamic valeur) {
    if (valeur == null) return 'Date indisponible';

    final date = DateTime.tryParse(valeur.toString());

    if (date == null) return valeur.toString();

    final locale = date.toLocal();

    final jour = locale.day.toString().padLeft(2, '0');
    final mois = locale.month.toString().padLeft(2, '0');
    final annee = locale.year.toString();
    final heure = locale.hour.toString().padLeft(2, '0');
    final minute = locale.minute.toString().padLeft(2, '0');

    return '$jour/$mois/$annee à $heure:$minute';
  }

  String libelleStatut(String? statut) {
    switch (statut) {
      case 'EN_ATTENTE':
        return 'En attente';
      case 'EN_PREPARATION':
        return 'En préparation';
      case 'PRETE':
        return 'Prête';
      case 'LIVREE':
        return 'Livrée';
      case 'ANNULEE':
        return 'Annulée';
      default:
        return statut ?? 'Inconnu';
    }
  }

  Color couleurStatut(String? statut) {
    switch (statut) {
      case 'EN_ATTENTE':
        return const Color(0xFFFFF0C2);
      case 'EN_PREPARATION':
        return const Color(0xFFDCEBFF);
      case 'PRETE':
      case 'LIVREE':
        return const Color(0xFFDDF5E3);
      case 'ANNULEE':
        return const Color(0xFFFFE0E0);
      default:
        return const Color(0xFFEAEAEA);
    }
  }

  Color texteStatut(String? statut) {
    switch (statut) {
      case 'EN_ATTENTE':
        return const Color(0xFF946200);
      case 'EN_PREPARATION':
        return const Color(0xFF245DA8);
      case 'PRETE':
      case 'LIVREE':
        return const Color(0xFF24733B);
      case 'ANNULEE':
        return rouge;
      default:
        return Colors.black54;
    }
  }

  String libelleMethode(String? methode) {
    switch (methode) {
      case 'LIVRAISON':
        return 'Livraison';
      case 'EMPORTER':
        return 'À emporter';
      default:
        return methode ?? 'Non précisée';
    }
  }

  void afficherMessage(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: rouge,
      ),
    );
  }

  // Navigation identique à celle de PersonnaliserPizzaScreen.
  void naviguer(String destination) {
    switch (destination) {
      case 'Accueil':
        Navigator.of(context).popUntil((route) => route.isFirst);
        break;

      case 'Menu':
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(
            builder: (_) => const MenuScreen(),
          ),
        );
        break;

      case 'Favoris':
        Navigator.of(context).push(
          MaterialPageRoute(
            builder: (_) => const FavorisScreen(),
          ),
        );
        break;

      case 'Mes commandes':
        // L'utilisateur est déjà sur l'historique.
        break;

      case 'Suggestions':
        afficherMessage(
          'La page Suggestions sera disponible prochainement.',
        );
        break;
    }
  }

  void ouvrirDetails(dynamic commande) {
    final id = int.tryParse(
      commande['idCommande']?.toString() ?? '',
    );

    if (id == null) {
      afficherMessage('Identifiant de commande invalide.');
      return;
    }

    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => DetailCommandeScreen(
          idCommande: id,
        ),
      ),
    );
  }

  Widget _buildHeader() {
    return Container(
      width: double.infinity,
      decoration: const BoxDecoration(
        color: creme,
        border: Border(
          bottom: BorderSide(color: orange, width: 2),
        ),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: 14,
              vertical: 8,
            ),
            child: Row(
              children: [
                Image.asset(
                  'assets/Logo.jpg',
                  height: 52,
                  width: 82,
                  fit: BoxFit.contain,
                  errorBuilder: (context, error, stackTrace) {
                    return const Icon(
                      Icons.local_pizza,
                      color: rouge,
                      size: 42,
                    );
                  },
                ),
                const SizedBox(width: 8),
                const Expanded(
                  child: Text(
                    "Pizza Pete's",
                    style: TextStyle(
                      color: rouge,
                      fontSize: 19,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),

                // Icône panier avec compteur partagé.
                ValueListenableBuilder<int>(
                  valueListenable:
                      PanierCompteurService.nombreArticles,
                  builder: (context, nombreArticles, child) {
                    return IconButton(
                      tooltip: 'Mon panier ($nombreArticles)',
                      onPressed: ouvrirPanier,
                      icon: Stack(
                        clipBehavior: Clip.none,
                        children: [
                          const Icon(
                            Icons.shopping_cart_outlined,
                            color: rouge,
                            size: 27,
                          ),
                          if (nombreArticles > 0)
                            Positioned(
                              right: -9,
                              top: -7,
                              child: Container(
                                padding: const EdgeInsets.all(4),
                                constraints: const BoxConstraints(
                                  minWidth: 19,
                                  minHeight: 19,
                                ),
                                decoration: const BoxDecoration(
                                  color: orange,
                                  shape: BoxShape.circle,
                                ),
                                child: Text(
                                  nombreArticles > 99
                                      ? '99+'
                                      : '$nombreArticles',
                                  textAlign: TextAlign.center,
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 10,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ),
                            ),
                        ],
                      ),
                    );
                  },
                ),
              ],
            ),
          ),
          SizedBox(
            height: 52,
            width: double.infinity,
            child: Scrollbar(
              controller: navigationController,
              thumbVisibility: true,
              interactive: true,
              thickness: 3,
              radius: const Radius.circular(10),
              child: ListView(
                controller: navigationController,
                scrollDirection: Axis.horizontal,
                primary: false,
                physics: const BouncingScrollPhysics(
                  parent: AlwaysScrollableScrollPhysics(),
                ),
                padding: const EdgeInsets.symmetric(horizontal: 8),
                children: [
                  _elementNavigation('Accueil', Icons.home_outlined),
                  _elementNavigation(
                    'Menu',
                    Icons.menu_book_outlined,
                  ),
                  _elementNavigation(
                    'Suggestions',
                    Icons.auto_awesome_outlined,
                  ),
                  _elementNavigation(
                    'Favoris',
                    Icons.favorite_border,
                  ),
                  _elementNavigation(
                    'Mes commandes',
                    Icons.receipt_long_outlined,
                    actif: true,
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _elementNavigation(
    String titre,
    IconData icone, {
    bool actif = false,
  }) {
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: () => naviguer(titre),
      child: Container(
        padding: const EdgeInsets.symmetric(
          horizontal: 12,
          vertical: 10,
        ),
        decoration: BoxDecoration(
          border: actif
              ? const Border(
                  bottom: BorderSide(color: orange, width: 3),
                )
              : null,
        ),
        child: Row(
          children: [
            Icon(
              icone,
              size: 17,
              color: actif ? rouge : rougeFonce,
            ),
            const SizedBox(width: 5),
            Text(
              titre,
              style: TextStyle(
                color: actif ? rouge : rougeFonce,
                fontSize: 13,
                fontWeight: actif ? FontWeight.bold : FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: creme,
      body: SafeArea(
        child: Column(
          children: [
            _buildHeader(),
            Expanded(
              child: chargement
                  ? const Center(
                      child: CircularProgressIndicator(color: rouge),
                    )
                  : erreur != null
                      ? _buildErreur()
                      : _buildContenu(),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildErreur() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(
              Icons.error_outline,
              color: rouge,
              size: 55,
            ),
            const SizedBox(height: 12),
            Text(
              erreur!,
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: 15),
            ),
            const SizedBox(height: 18),
            ElevatedButton(
              onPressed: chargerHistorique,
              style: ElevatedButton.styleFrom(
                backgroundColor: rouge,
                foregroundColor: Colors.white,
              ),
              child: const Text('Réessayer'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildContenu() {
    return RefreshIndicator(
      color: rouge,
      onRefresh: chargerHistorique,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const Text(
            'Mon historique de commandes',
            style: TextStyle(
              color: rougeFonce,
              fontSize: 23,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 8),
          const Text(
            'Retrouvez toutes les commandes que vous avez déjà effectuées.',
            style: TextStyle(
              color: Colors.black87,
              fontSize: 14,
            ),
          ),
          const SizedBox(height: 22),
          _buildCarteCommandes(),
        ],
      ),
    );
  }

  Widget _buildCarteCommandes() {
    return Card(
      color: Colors.white,
      elevation: 3,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(15),
        side: const BorderSide(color: orange, width: 1),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Container(
            color: rouge,
            padding: const EdgeInsets.symmetric(
              horizontal: 16,
              vertical: 16,
            ),
            child: Row(
              children: [
                const Expanded(
                  child: Text(
                    'Mes commandes',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 11,
                    vertical: 5,
                  ),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    '${commandes.length}',
                    style: const TextStyle(
                      color: rouge,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
          ),
          if (commandes.isEmpty)
            const Padding(
              padding: EdgeInsets.all(28),
              child: Column(
                children: [
                  Icon(
                    Icons.receipt_long_outlined,
                    color: orange,
                    size: 55,
                  ),
                  SizedBox(height: 14),
                  Text(
                    'Vous n\'avez aucune commande pour le moment.',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      color: rougeFonce,
                      fontSize: 15,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ],
              ),
            )
          else
            Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                children: [
                  for (final commande in commandes)
                    _buildCommandeCard(commande),
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildCommandeCard(dynamic commande) {
    final id = commande['idCommande']?.toString() ?? '?';
    final statut = commande['statut']?.toString();

    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(bottom: 13),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: const Color(0xFFFFFCF8),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFFFFD99A)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Icon(
                Icons.receipt_long,
                color: rouge,
                size: 21,
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  'Commande #$id',
                  style: const TextStyle(
                    color: rougeFonce,
                    fontSize: 17,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
              _badgeStatut(statut),
            ],
          ),
          const Divider(height: 22, color: Color(0xFFFFD99A)),
          _ligneInformation(
            Icons.calendar_today_outlined,
            'Date',
            formaterDate(commande['dateCommande']),
          ),
          const SizedBox(height: 10),
          _ligneInformation(
            Icons.delivery_dining_outlined,
            'Méthode',
            libelleMethode(commande['methode']?.toString()),
          ),
          const SizedBox(height: 10),
          _ligneInformation(
            Icons.payments_outlined,
            'Total',
            formaterPrix(commande['total']),
            valeurRouge: true,
          ),
          const SizedBox(height: 15),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton.icon(
              onPressed: () => ouvrirDetails(commande),
              icon: const Icon(Icons.visibility_outlined, size: 19),
              label: const Text(
                'Voir les détails',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
              style: OutlinedButton.styleFrom(
                foregroundColor: rouge,
                side: const BorderSide(color: rouge),
                padding: const EdgeInsets.symmetric(vertical: 12),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(9),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _badgeStatut(String? statut) {
    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: 9,
        vertical: 6,
      ),
      decoration: BoxDecoration(
        color: couleurStatut(statut),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Text(
        libelleStatut(statut),
        style: TextStyle(
          color: texteStatut(statut),
          fontSize: 11,
          fontWeight: FontWeight.bold,
        ),
      ),
    );
  }

  Widget _ligneInformation(
    IconData icone,
    String titre,
    String valeur, {
    bool valeurRouge = false,
  }) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icone, color: orange, size: 18),
        const SizedBox(width: 9),
        SizedBox(
          width: 66,
          child: Text(
            '$titre :',
            style: const TextStyle(
              color: Colors.black54,
              fontSize: 13,
            ),
          ),
        ),
        Expanded(
          child: Text(
            valeur,
            textAlign: TextAlign.end,
            style: TextStyle(
              color: valeurRouge ? rouge : Colors.black87,
              fontSize: 13,
              fontWeight:
                  valeurRouge ? FontWeight.bold : FontWeight.w500,
            ),
          ),
        ),
      ],
    );
  }
}
