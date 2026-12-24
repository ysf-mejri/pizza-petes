
import 'package:flutter/material.dart';

import '../services/historique_service.dart';
import 'favoris_screen.dart';
import 'menu_screen.dart';

class DetailCommandeScreen extends StatefulWidget {
  final int idCommande;

  const DetailCommandeScreen({
    super.key,
    required this.idCommande,
  });

  @override
  State<DetailCommandeScreen> createState() =>
      _DetailCommandeScreenState();
}

class _DetailCommandeScreenState extends State<DetailCommandeScreen> {
  static const Color rouge = Color(0xFFD62828);
  static const Color rougeFonce = Color(0xFFA91D1D);
  static const Color orange = Color(0xFFF4A300);
  static const Color creme = Color(0xFFFFF8F0);

  final HistoriqueService _service = HistoriqueService();
  final ScrollController navigationController = ScrollController();

  Map<String, dynamic>? commande;
  bool chargement = true;
  String? erreur;

  @override
  void initState() {
    super.initState();
    chargerDetails();
  }

  @override
  void dispose() {
    navigationController.dispose();
    super.dispose();
  }

  Future<void> chargerDetails() async {
    if (!mounted) return;

    setState(() {
      chargement = true;
      erreur = null;
    });

    try {
      final resultat =
          await _service.getDetailCommande(widget.idCommande);

      if (!mounted) return;

      setState(() {
        commande = resultat;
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

  // Navigation de l'en-tête.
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
        // Retourner à la page historique déjà ouverte.
        Navigator.of(context).pop();
        break;

      case 'Suggestions':
        afficherMessage(
          'La page Suggestions sera disponible prochainement.',
        );
        break;
    }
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
                IconButton(
                  tooltip: 'Mon panier',
                  onPressed: () {
                    afficherMessage(
                      'Le panier sera disponible prochainement.',
                    );
                  },
                  icon: const Icon(
                    Icons.shopping_cart_outlined,
                    color: rouge,
                    size: 27,
                  ),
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
              onPressed: chargerDetails,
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
    final data = commande!;

    final lignes = data['lignes'] is List
        ? data['lignes'] as List
        : <dynamic>[];

    final statut = data['statut']?.toString();

    return RefreshIndicator(
      color: rouge,
      onRefresh: chargerDetails,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          TextButton.icon(
            onPressed: () => Navigator.of(context).pop(),
            icon: const Icon(Icons.arrow_back, color: rouge),
            label: const Text(
              'Retour à mon historique',
              style: TextStyle(
                color: rouge,
                fontWeight: FontWeight.bold,
              ),
            ),
            style: TextButton.styleFrom(
              alignment: Alignment.centerLeft,
            ),
          ),
          Text(
            'Commande #${data['idCommande'] ?? widget.idCommande}',
            style: const TextStyle(
              color: rougeFonce,
              fontSize: 23,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 18),
          _buildInformations(data, statut),
          const SizedBox(height: 22),
          _buildArticles(lignes),
          const SizedBox(height: 18),
          _buildTotal(data['total']),
          const SizedBox(height: 25),
        ],
      ),
    );
  }

  Widget _buildInformations(
    Map<String, dynamic> data,
    String? statut,
  ) {
    return Card(
      color: Colors.white,
      elevation: 3,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(15),
        side: const BorderSide(color: orange, width: 1),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Informations de la commande',
              style: TextStyle(
                color: rouge,
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const Divider(color: orange, height: 25),
            _ligneInformation(
              'Date',
              formaterDate(data['dateCommande']),
            ),
            _ligneInformation(
              'Méthode',
              libelleMethode(data['methode']?.toString()),
            ),
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 9),
              child: Row(
                children: [
                  const SizedBox(
                    width: 85,
                    child: Text(
                      'Statut',
                      style: TextStyle(color: Colors.black54),
                    ),
                  ),
                  Expanded(
                    child: Align(
                      alignment: Alignment.centerLeft,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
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
                            fontWeight: FontWeight.bold,
                            fontSize: 12,
                          ),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
            _ligneInformation(
              'Total',
              formaterPrix(data['total']),
              valeurRouge: true,
            ),
          ],
        ),
      ),
    );
  }

  Widget _ligneInformation(
    String titre,
    String valeur, {
    bool valeurRouge = false,
  }) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 9),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 85,
            child: Text(
              titre,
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
      ),
    );
  }

  Widget _buildArticles(List<dynamic> lignes) {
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
            padding: const EdgeInsets.all(16),
            child: const Text(
              'Articles commandés',
              style: TextStyle(
                color: Colors.white,
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
          if (lignes.isEmpty)
            const Padding(
              padding: EdgeInsets.all(20),
              child: Text(
                'Aucun article dans cette commande.',
                textAlign: TextAlign.center,
                style: TextStyle(color: Colors.black54),
              ),
            )
          else
            Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                children: [
                  for (int i = 0; i < lignes.length; i++) ...[
                    _buildArticle(lignes[i], i + 1),
                    if (i != lignes.length - 1)
                      const Divider(
                        height: 25,
                        color: Color(0xFFFFD99A),
                      ),
                  ],
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildArticle(dynamic ligne, int numero) {
    final garnitures = ligne['garnitures'] is List
        ? (ligne['garnitures'] as List)
            .map((element) => element.toString())
            .toList()
        : <String>[];

    final commentaire =
        ligne['commentaire']?.toString().trim() ?? '';

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(13),
      decoration: BoxDecoration(
        color: const Color(0xFFFFFCF8),
        borderRadius: BorderRadius.circular(11),
        border: Border.all(color: const Color(0xFFFFE2B3)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            '${ligne['pizza'] ?? 'Pizza'}',
            style: const TextStyle(
              color: rougeFonce,
              fontSize: 17,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 12),
          _detailArticle(
            'Taille',
            ligne['taille']?.toString() ?? 'Non précisée',
          ),
          _detailArticle(
            'Pâte',
            ligne['pate']?.toString() ?? 'Non précisée',
          ),
          _detailArticle(
            'Garnitures',
            garnitures.isEmpty ? 'Aucune' : garnitures.join(', '),
          ),
          _detailArticle(
            'Quantité',
            ligne['quantite']?.toString() ?? '0',
          ),
          _detailArticle(
            'Prix unitaire',
            formaterPrix(ligne['prixUnitaire']),
            valeurRouge: true,
          ),
          const SizedBox(height: 10),
          const Text(
            'Commentaire',
            style: TextStyle(
              color: rouge,
              fontWeight: FontWeight.bold,
              fontSize: 13,
            ),
          ),
          const SizedBox(height: 6),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(11),
            decoration: const BoxDecoration(
              color: Color(0xFFFFF3E2),
              border: Border(
                left: BorderSide(color: orange, width: 3),
              ),
            ),
            child: Text(
              commentaire.isEmpty ? 'Aucun' : commentaire,
              style: const TextStyle(
                color: Colors.black87,
                fontSize: 13,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _detailArticle(
    String titre,
    String valeur, {
    bool valeurRouge = false,
  }) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 5),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 105,
            child: Text(
              titre,
              style: const TextStyle(
                color: Colors.black54,
                fontSize: 12,
              ),
            ),
          ),
          Expanded(
            child: Text(
              valeur,
              textAlign: TextAlign.end,
              style: TextStyle(
                color: valeurRouge ? rouge : Colors.black87,
                fontSize: 12,
                fontWeight:
                    valeurRouge ? FontWeight.bold : FontWeight.w500,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTotal(dynamic total) {
    return Card(
      color: Colors.white,
      elevation: 3,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(13),
        side: const BorderSide(color: orange, width: 1.5),
      ),
      child: Padding(
        padding: const EdgeInsets.all(17),
        child: Row(
          children: [
            const Expanded(
              child: Text(
                'Total de la commande :',
                style: TextStyle(
                  color: rouge,
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
            Text(
              formaterPrix(total),
              style: const TextStyle(
                color: rouge,
                fontSize: 19,
                fontWeight: FontWeight.bold,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
