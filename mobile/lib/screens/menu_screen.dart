
import 'package:flutter/material.dart';

import '../services/personnalisation_service.dart';
import '../services/favoris_service.dart';
import 'personnaliser_pizza_screen.dart';
import 'favoris_screen.dart';
import 'accueil_client_screen.dart';
import 'historique_commandes_screen.dart';
import 'panier_screen.dart';

class MenuScreen extends StatefulWidget {
  const MenuScreen({super.key});

  @override
  State<MenuScreen> createState() => _MenuScreenState();
}

class _MenuScreenState extends State<MenuScreen> {
  static const Color rouge = Color(0xFFD62828);
  static const Color rougeFonce = Color(0xFFA91D1D);
  static const Color orange = Color(0xFFF4A300);
  static const Color creme = Color(0xFFFFF8F0);

  final PersonnalisationService _pizzaService =
      PersonnalisationService();
  final FavorisService _favorisService = FavorisService();
  final ScrollController navigationController = ScrollController();

  List<dynamic> pizzas = [];
  Set<int> favorisIds = {};
  final Set<int> favorisEnCours = {};
  final Set<int> ajoutsEnCours = {};

  bool chargement = true;
  String? erreur;

  @override
  void initState() {
    super.initState();
    chargerDonnees();
    PanierCompteurService.actualiser();
  }

  @override
  void dispose() {
    navigationController.dispose();
    super.dispose();
  }

  Future<void> chargerDonnees() async {
    if (!mounted) return;

    setState(() {
      chargement = true;
      erreur = null;
    });

    try {
      final resultat = await _pizzaService.getPizzas();
      final resultatFavoris = await _favorisService.getFavoris();

      if (!mounted) return;

      setState(() {
        pizzas = resultat;
        favorisIds = resultatFavoris
            .map<int>((pizza) => identifiant(pizza['idPizza']))
            .where((id) => id > 0)
            .toSet();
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

  int identifiant(dynamic valeur) {
    return int.tryParse(valeur?.toString() ?? '') ?? 0;
  }

  int identifiantPizza(Map pizza) {
    return identifiant(pizza['idPizza'] ?? pizza['id']);
  }

  String formaterPrix(dynamic prix) {
    final valeur = double.tryParse(prix?.toString() ?? '') ?? 0;
    return '${valeur.toStringAsFixed(2)} DT';
  }

  String imageUrl(dynamic chemin) {
    if (chemin == null || chemin.toString().isEmpty) {
      return '';
    }

    final valeur = chemin.toString();

    if (valeur.startsWith('http://') ||
        valeur.startsWith('https://')) {
      return valeur;
    }

    if (valeur.startsWith('/')) {
      return 'http://10.0.2.2:8080$valeur';
    }

    return 'http://10.0.2.2:8080/uploads/pizzas/$valeur';
  }

  void afficherMessage(String message) {
    if (!mounted) return;

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: rougeFonce,
      ),
    );
  }

  Future<void> ouvrirPanier() async {
    await PanierCompteurService.actualiser();

    if (!mounted) return;

    await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => const PanierScreen(),
      ),
    );

    if (!mounted) return;

    await PanierCompteurService.actualiser();
  }

  int recupererIdOption(Map option, List<String> champs) {
    for (final champ in champs) {
      final id = identifiant(option[champ]);
      if (id > 0) return id;
    }

    return 0;
  }

  int trouverOptionParNom({
    required List<dynamic> options,
    required String nomRecherche,
    required List<String> champsId,
    required List<String> champsNom,
  }) {
    for (final element in options) {
      if (element is! Map) continue;

      for (final champ in champsNom) {
        final valeur = element[champ];

        if (valeur == null) continue;

        final nom = valeur.toString().trim().toLowerCase();

        if (nom.contains(nomRecherche.toLowerCase())) {
          final id = recupererIdOption(element, champsId);
          if (id > 0) return id;
        }
      }
    }

    return 0;
  }

  List<int> recupererGarnituresBase(Map pizza) {
    dynamic garnitures = pizza['garnitures'];

    if (garnitures is! List || garnitures.isEmpty) {
      garnitures = pizza['garnitureIds'];
    }

    final resultat = <int>[];

    if (garnitures is List) {
      for (final garniture in garnitures) {
        int id = 0;

        if (garniture is Map) {
          id = recupererIdOption(
            garniture,
            [
              'idGarniture',
              'garnitureId',
              'id_garniture',
              'id',
            ],
          );
        } else {
          id = identifiant(garniture);
        }

        if (id > 0 && !resultat.contains(id)) {
          resultat.add(id);
        }
      }
    }

    return resultat;
  }

  Future<bool> confirmerAjoutPanier() async {
    final resultat = await showDialog<bool>(
      context: context,
      barrierDismissible: false,
      builder: (dialogContext) {
        return AlertDialog(
          backgroundColor: creme,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(22),
          ),
          contentPadding: const EdgeInsets.fromLTRB(
            22,
            24,
            22,
            20,
          ),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 65,
                height: 65,
                decoration: const BoxDecoration(
                  color: Color(0xFFFFE3E3),
                  shape: BoxShape.circle,
                ),
                child: const Icon(
                  Icons.shopping_cart_outlined,
                  color: rouge,
                  size: 32,
                ),
              ),
              const SizedBox(height: 18),
              const Text(
                'Confirmer votre choix',
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: rougeFonce,
                  fontSize: 19,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 12),
              const Text(
                'Cette pizza vous tente ? Souhaitez-vous '
                'l\'ajouter à votre panier ?',
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: Colors.black87,
                  fontSize: 14,
                  height: 1.5,
                ),
              ),
              const SizedBox(height: 24),
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton(
                      onPressed: () {
                        Navigator.pop(dialogContext, false);
                      },
                      style: OutlinedButton.styleFrom(
                        foregroundColor: rouge,
                        side: const BorderSide(color: rouge),
                        padding: const EdgeInsets.symmetric(
                          vertical: 12,
                        ),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      child: const Text(
                        'Annuler',
                        style: TextStyle(
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: ElevatedButton(
                      onPressed: () {
                        Navigator.pop(dialogContext, true);
                      },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: rouge,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(
                          vertical: 12,
                        ),
                        elevation: 0,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      child: const Text(
                        'Confirmer',
                        style: TextStyle(
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        );
      },
    );

    return resultat ?? false;
  }

  Future<void> ajouterAuPanier(Map pizza) async {
    final idPizza = identifiantPizza(pizza);

    if (idPizza <= 0) {
      afficherMessage('Identifiant de pizza invalide.');
      return;
    }

    // Empêcher les doubles clics, même pendant la confirmation.
    if (ajoutsEnCours.contains(idPizza)) return;

    setState(() {
      ajoutsEnCours.add(idPizza);
    });

    try {
      // Demander la confirmation avant toute requête POST.
      final confirmation = await confirmerAjoutPanier();

      if (!mounted || confirmation != true) return;

      // Récupérer les options depuis le backend.
      final tailles = await _pizzaService.getTailles();
      final pates = await _pizzaService.getPates();

      final idTaille = trouverOptionParNom(
        options: tailles,
        nomRecherche: 'Moyenne',
        champsId: ['idTaille', 'id_taille', 'id'],
        champsNom: ['nomTaille', 'nom', 'libelle', 'taille'],
      );

      final idPate = trouverOptionParNom(
        options: pates,
        nomRecherche: 'Classique',
        champsId: ['idPate', 'id_pate', 'id'],
        champsNom: ['nomPate', 'nom', 'libelle', 'pate'],
      );

      if (idTaille <= 0) {
        throw Exception('La taille Moyenne est introuvable.');
      }

      if (idPate <= 0) {
        throw Exception('La pâte Classique est introuvable.');
      }

      // Garder les garnitures de base de la pizza.
      final garnitureIds = recupererGarnituresBase(pizza);

      // Envoyer la requête uniquement après confirmation.
      await _pizzaService.ajouterAuPanier(
        idPizza: idPizza,
        idTaille: idTaille,
        idPate: idPate,
        garnitureIds: garnitureIds,
        quantite: 1,
        commentaire: '',
      );

      // Actualiser le compteur uniquement après réussite.
      await PanierCompteurService.actualiser();

      if (!mounted) return;

      afficherMessage(
        '${pizza['nom'] ?? 'Pizza'} ajoutée au panier avec succès.',
      );
    } catch (e) {
      if (!mounted) return;

      afficherMessage(
        e.toString().replaceFirst('Exception: ', ''),
      );
    } finally {
      if (mounted) {
        setState(() {
          ajoutsEnCours.remove(idPizza);
        });
      }
    }
  }

  Future<void> basculerFavori(Map pizza) async {
    final id = identifiantPizza(pizza);

    if (id <= 0 || favorisEnCours.contains(id)) return;

    final dejaFavori = favorisIds.contains(id);

    setState(() {
      favorisEnCours.add(id);
    });

    try {
      if (dejaFavori) {
        await _favorisService.supprimerFavori(id);
      } else {
        await _favorisService.ajouterFavori(id);
      }

      if (!mounted) return;

      setState(() {
        if (dejaFavori) {
          favorisIds.remove(id);
        } else {
          favorisIds.add(id);
        }

        favorisEnCours.remove(id);
      });

      afficherMessage(
        dejaFavori
            ? 'Pizza supprimée des favoris.'
            : 'Pizza ajoutée aux favoris.',
      );
    } catch (e) {
      if (!mounted) return;

      setState(() {
        favorisEnCours.remove(id);
      });

      afficherMessage(
        'Impossible de modifier les favoris. Réessayez.',
      );
    }
  }

  void personnaliserPizza(Map pizza) {
    final id = identifiantPizza(pizza);

    if (id <= 0) {
      afficherMessage('Identifiant de pizza invalide.');
      return;
    }

    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => PersonnaliserPizzaScreen(
          idPizzaInitiale: id,
        ),
      ),
    );
  }

  void naviguer(String destination) {
    switch (destination) {
      case 'Accueil':
        Navigator.pushAndRemoveUntil(
          context,
          MaterialPageRoute(
            builder: (_) => const AccueilClientScreen(),
          ),
          (route) => false,
        );
        break;

      case 'Menu':
        break;

      case 'Favoris':
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => const FavorisScreen(),
          ),
        );
        break;

      case 'Mes commandes':
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => const HistoriqueCommandesScreen(),
          ),
        );
        break;

      case 'Suggestions':
        afficherMessage(
          'Suggestions sera bientôt disponible.',
        );
        break;
    }
  }

  Widget construireHeader() {
    return Container(
      width: double.infinity,
      color: creme,
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: 15,
              vertical: 8,
            ),
            child: Row(
              children: [
                Image.asset(
                  'assets/Logo.jpg',
                  width: 85,
                  height: 55,
                  fit: BoxFit.contain,
                  errorBuilder: (context, error, stackTrace) {
                    return const Icon(
                      Icons.local_pizza,
                      color: rouge,
                      size: 42,
                    );
                  },
                ),
                const SizedBox(width: 10),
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
                ValueListenableBuilder<int>(
                  valueListenable:
                      PanierCompteurService.nombreArticles,
                  builder: (context, nombre, child) {
                    return IconButton(
                      tooltip: 'Mon panier ($nombre)',
                      onPressed: ouvrirPanier,
                      icon: Stack(
                        clipBehavior: Clip.none,
                        children: [
                          const Icon(
                            Icons.shopping_cart_outlined,
                            color: rouge,
                            size: 27,
                          ),
                          if (nombre > 0)
                            Positioned(
                              right: -8,
                              top: -7,
                              child: Container(
                                constraints: const BoxConstraints(
                                  minWidth: 19,
                                  minHeight: 19,
                                ),
                                padding: const EdgeInsets.all(3),
                                decoration: const BoxDecoration(
                                  color: orange,
                                  shape: BoxShape.circle,
                                ),
                                child: Text(
                                  nombre > 99 ? '99+' : '$nombre',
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
                  construireLienNavigation(
                    'Accueil',
                    Icons.home_outlined,
                  ),
                  construireLienNavigation(
                    'Menu',
                    Icons.menu_book_outlined,
                    actif: true,
                  ),
                  construireLienNavigation(
                    'Suggestions',
                    Icons.auto_awesome_outlined,
                  ),
                  construireLienNavigation(
                    'Favoris',
                    Icons.favorite_border,
                  ),
                  construireLienNavigation(
                    'Mes commandes',
                    Icons.receipt_long_outlined,
                  ),
                ],
              ),
            ),
          ),
          Container(
            height: 2,
            width: double.infinity,
            color: orange,
          ),
        ],
      ),
    );
  }

  Widget construireLienNavigation(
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
                  bottom: BorderSide(
                    color: orange,
                    width: 3,
                  ),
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
                fontWeight:
                    actif ? FontWeight.bold : FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget construireImage(String url) {
    if (url.isEmpty) {
      return Container(
        color: creme,
        child: const Icon(
          Icons.local_pizza,
          size: 65,
          color: orange,
        ),
      );
    }

    return Image.network(
      url,
      width: double.infinity,
      height: 175,
      fit: BoxFit.cover,
      errorBuilder: (context, error, stackTrace) {
        return Container(
          color: creme,
          child: const Icon(
            Icons.local_pizza,
            size: 65,
            color: orange,
          ),
        );
      },
    );
  }

  Widget construireCarte(Map pizza) {
    final id = identifiantPizza(pizza);
    final url = imageUrl(pizza['imageUrl']);
    final estFavori = favorisIds.contains(id);
    final enCours = favorisEnCours.contains(id);
    final ajoutEnCours = ajoutsEnCours.contains(id);

    return Card(
      color: Colors.white,
      elevation: 3,
      shadowColor: rouge.withValues(alpha: 0.15),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(18),
        side: const BorderSide(color: orange, width: 0.7),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Stack(
            children: [
              SizedBox(
                height: 175,
                width: double.infinity,
                child: construireImage(url),
              ),
              Positioned(
                top: 10,
                right: 10,
                child: Material(
                  color: Colors.white,
                  shape: const CircleBorder(),
                  elevation: 3,
                  child: IconButton(
                    tooltip: estFavori
                        ? 'Retirer des favoris'
                        : 'Ajouter aux favoris',
                    onPressed: enCours
                        ? null
                        : () => basculerFavori(pizza),
                    icon: enCours
                        ? const SizedBox(
                            width: 21,
                            height: 21,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: rouge,
                            ),
                          )
                        : Icon(
                            estFavori
                                ? Icons.favorite
                                : Icons.favorite_border,
                            color: rouge,
                            size: 25,
                          ),
                  ),
                ),
              ),
            ],
          ),
          Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  pizza['nom']?.toString() ?? 'Pizza',
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    color: rougeFonce,
                  ),
                ),
                const SizedBox(height: 7),
                Text(
                  pizza['description']?.toString() ??
                      'Aucune description disponible.',
                  maxLines: 3,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 13,
                    color: Colors.black87,
                  ),
                ),
                const SizedBox(height: 12),
                Text(
                  formaterPrix(pizza['prixBase']),
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    color: rouge,
                  ),
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: () => personnaliserPizza(pizza),
                        icon: const Icon(Icons.tune, size: 18),
                        label: const Text(
                          'Personnaliser',
                          style: TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 12,
                          ),
                        ),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: orange,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(
                            vertical: 12,
                            horizontal: 5,
                          ),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(12),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: ajoutEnCours
                            ? null
                            : () => ajouterAuPanier(pizza),
                        icon: ajoutEnCours
                            ? const SizedBox(
                                width: 18,
                                height: 18,
                                child: CircularProgressIndicator(
                                  strokeWidth: 2,
                                  color: Colors.white,
                                ),
                              )
                            : const Icon(
                                Icons.shopping_cart_outlined,
                                size: 18,
                              ),
                        label: Text(
                          ajoutEnCours
                              ? 'Ajout...'
                              : 'Ajouter au panier',
                          textAlign: TextAlign.center,
                          style: const TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 11,
                          ),
                        ),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: rouge,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(
                            vertical: 12,
                            horizontal: 5,
                          ),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(12),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget construireContenu() {
    if (chargement) {
      return const Center(
        child: CircularProgressIndicator(color: rouge),
      );
    }

    if (erreur != null) {
      return ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        children: [
          const SizedBox(height: 100),
          const Icon(
            Icons.error_outline,
            color: rouge,
            size: 55,
          ),
          const SizedBox(height: 12),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Text(
              erreur!,
              textAlign: TextAlign.center,
            ),
          ),
          Center(
            child: ElevatedButton(
              onPressed: chargerDonnees,
              child: const Text('Réessayer'),
            ),
          ),
        ],
      );
    }

    if (pizzas.isEmpty) {
      return ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        children: const [
          SizedBox(height: 130),
          Icon(
            Icons.local_pizza_outlined,
            size: 60,
            color: orange,
          ),
          SizedBox(height: 12),
          Center(
            child: Text(
              'Aucune pizza disponible pour le moment.',
              textAlign: TextAlign.center,
            ),
          ),
        ],
      );
    }

    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.all(16),
      children: [
        const Text(
          'Découvrez nos pizzas',
          style: TextStyle(
            fontSize: 23,
            fontWeight: FontWeight.bold,
            color: rougeFonce,
          ),
        ),
        const SizedBox(height: 6),
        const Text(
          'Choisissez votre pizza préférée.',
          style: TextStyle(color: Colors.black54),
        ),
        const SizedBox(height: 18),
        ...pizzas.map(
          (pizza) => Padding(
            padding: const EdgeInsets.only(bottom: 18),
            child: construireCarte(pizza as Map),
          ),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: creme,
      body: SafeArea(
        child: Column(
          children: [
            construireHeader(),
            Expanded(
              child: RefreshIndicator(
                onRefresh: chargerDonnees,
                color: rouge,
                child: construireContenu(),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
