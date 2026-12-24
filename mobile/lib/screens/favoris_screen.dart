
import 'package:flutter/material.dart';

import '../services/favoris_service.dart';
import '../services/personnalisation_service.dart';
import 'menu_screen.dart';
import 'personnaliser_pizza_screen.dart';
import 'historique_commandes_screen.dart';
import 'panier_screen.dart';

class FavorisScreen extends StatefulWidget {
  const FavorisScreen({super.key});

  @override
  State<FavorisScreen> createState() => _FavorisScreenState();
}

class _FavorisScreenState extends State<FavorisScreen> {
  static const Color rouge = Color(0xFFD62828);
  static const Color rougeFonce = Color(0xFFA91D1D);
  static const Color orange = Color(0xFFF4A300);
  static const Color creme = Color(0xFFFFF8F0);

  final FavorisService _favorisService = FavorisService();
  final PersonnalisationService _pizzaService = PersonnalisationService();

  final ScrollController navigationController = ScrollController();

  List<dynamic> favoris = [];
  final Set<int> suppressionsEnCours = {};
  final Set<int> ajoutsEnCours = {};

  bool chargement = true;
  String? erreur;

  @override
  void initState() {
    super.initState();
    chargerFavoris();
    PanierCompteurService.actualiser();
  }

  @override
  void dispose() {
    navigationController.dispose();
    super.dispose();
  }

  Future<void> chargerFavoris() async {
    if (!mounted) return;

    setState(() {
      chargement = true;
      erreur = null;
    });

    try {
      final resultat = await _favorisService.getFavoris();

      if (!mounted) return;

      setState(() {
        favoris = resultat;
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
    if (valeur is num) return valeur.toInt();
    return int.tryParse(valeur?.toString() ?? '') ?? 0;
  }

  int recupererIdPizza(Map pizza) {
    final champs = [
      'idPizza',
      'id',
      'pizzaId',
      'id_pizza',
    ];

    for (final champ in champs) {
      final id = identifiant(pizza[champ]);
      if (id > 0) return id;
    }

    return 0;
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

  int recupererIdOption(
    Map option,
    List<String> champs,
  ) {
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

      String nom = '';

      for (final champ in champsNom) {
        if (element[champ] != null) {
          nom = element[champ].toString();
          break;
        }
      }

      if (nom.toLowerCase().trim().contains(
            nomRecherche.toLowerCase(),
          )) {
        final id = recupererIdOption(element, champsId);
        if (id > 0) return id;
      }
    }

    return 0;
  }

  List<int> recupererGarnituresBase(Map pizza) {
    final resultat = <int>[];

    dynamic garnitures = pizza['garnitures'];

    if (garnitures is! List || garnitures.isEmpty) {
      garnitures = pizza['garnitureIds'];
    }

    if (garnitures is List) {
      for (final garniture in garnitures) {
        int id = 0;

        if (garniture is Map) {
          id = recupererIdOption(
            garniture,
            [
              'idGarniture',
              'id',
              'garnitureId',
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

  // Ajouter une pizza favorite directement au panier.
  Future<void> ajouterAuPanier(Map pizza) async {
    final idPizza = recupererIdPizza(pizza);

    if (idPizza <= 0) {
      afficherMessage(
        'Identifiant de pizza invalide. Vérifiez les données des favoris.',
      );
      return;
    }

    if (ajoutsEnCours.contains(idPizza)) return;

    setState(() {
      ajoutsEnCours.add(idPizza);
    });

    try {
      final tailles = await _pizzaService.getTailles();
      final pates = await _pizzaService.getPates();

      final idTaille = trouverOptionParNom(
        options: tailles,
        nomRecherche: 'Moyenne',
        champsId: ['idTaille', 'id'],
        champsNom: ['nom', 'nomTaille', 'libelle'],
      );

      final idPate = trouverOptionParNom(
        options: pates,
        nomRecherche: 'Classique',
        champsId: ['idPate', 'id'],
        champsNom: ['nom', 'nomPate', 'libelle'],
      );

      if (idTaille <= 0) {
        throw Exception(
          'La taille Moyenne est introuvable dans la liste des tailles.',
        );
      }

      if (idPate <= 0) {
        throw Exception(
          'La pâte Classique est introuvable dans la liste des pâtes.',
        );
      }

      final garnitureIds = recupererGarnituresBase(pizza);

      final resultat = await _pizzaService.ajouterAuPanier(
        idPizza: idPizza,
        idTaille: idTaille,
        idPate: idPate,
        garnitureIds: garnitureIds,
        quantite: 1,
        commentaire: '',
      );

      await PanierCompteurService.actualiser();

      if (!mounted) return;

      // Confirmation de l'ajout au panier.
      await showDialog<void>(
        context: context,
        barrierDismissible: false,
        builder: (dialogContext) {
          return AlertDialog(
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
            ),
            title: const Row(
              children: [
                Icon(
                  Icons.check_circle,
                  color: Colors.green,
                  size: 28,
                ),
                SizedBox(width: 10),
                Expanded(
                  child: Text('Ajout réussi'),
                ),
              ],
            ),
            content: Text(
              resultat['message']?.toString() ??
                  '${pizza['nom'] ?? 'Pizza'} a été ajoutée à votre panier.',
            ),
            actions: [
              TextButton(
                onPressed: () {
                  Navigator.pop(dialogContext);
                },
                child: const Text(
                  'Continuer',
                  style: TextStyle(color: rougeFonce),
                ),
              ),
              ElevatedButton.icon(
                onPressed: () {
                  Navigator.pop(dialogContext);
                  ouvrirPanier();
                },
                icon: const Icon(Icons.shopping_cart),
                label: const Text('Voir le panier'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: rouge,
                  foregroundColor: Colors.white,
                ),
              ),
            ],
          );
        },
      );
    } catch (e, stackTrace) {
      debugPrint('ERREUR AJOUT FAVORI AU PANIER : $e');
      debugPrint('DÉTAIL ERREUR : $stackTrace');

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

  void naviguer(String destination) {
    switch (destination) {
      case 'Accueil':
        Navigator.pushAndRemoveUntil(
          context,
          MaterialPageRoute(
            builder: (_) => const MenuScreen(),
          ),
          (route) => false,
        );
        break;

      case 'Menu':
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(
            builder: (_) => const MenuScreen(),
          ),
        );
        break;

      case 'Favoris':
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

  void personnaliserPizza(Map pizza) {
    final id = recupererIdPizza(pizza);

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

  Future<void> supprimerFavori(Map pizza) async {
    final id = recupererIdPizza(pizza);

    if (id <= 0 || suppressionsEnCours.contains(id)) {
      return;
    }

    setState(() {
      suppressionsEnCours.add(id);
    });

    try {
      await _favorisService.supprimerFavori(id);

      if (!mounted) return;

      setState(() {
        favoris.removeWhere(
          (element) =>
              element is Map && recupererIdPizza(element) == id,
        );
        suppressionsEnCours.remove(id);
      });

      afficherMessage('Pizza supprimée des favoris.');
    } catch (e) {
      if (!mounted) return;

      setState(() {
        suppressionsEnCours.remove(id);
      });

      afficherMessage(
        e.toString().replaceFirst('Exception: ', ''),
      );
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
                  ),
                  construireLienNavigation(
                    'Suggestions',
                    Icons.auto_awesome_outlined,
                  ),
                  construireLienNavigation(
                    'Favoris',
                    Icons.favorite,
                    actif: true,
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
    return InkWell(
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
    final id = recupererIdPizza(pizza);
    final url = imageUrl(pizza['imageUrl']);
    final suppressionEnCours = suppressionsEnCours.contains(id);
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
          SizedBox(
            height: 175,
            width: double.infinity,
            child: construireImage(url),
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
                const SizedBox(height: 14),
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
                const SizedBox(height: 9),
                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton.icon(
                    onPressed: suppressionEnCours
                        ? null
                        : () => supprimerFavori(pizza),
                    icon: suppressionEnCours
                        ? const SizedBox(
                            width: 17,
                            height: 17,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: rouge,
                            ),
                          )
                        : const Icon(Icons.delete_outline),
                    label: Text(
                      suppressionEnCours
                          ? 'Suppression...'
                          : 'Supprimer des favoris',
                      style: const TextStyle(
                        fontWeight: FontWeight.bold,
                      ),
                    ),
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
                  ),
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
              onPressed: chargerFavoris,
              child: const Text('Réessayer'),
            ),
          ),
        ],
      );
    }

    if (favoris.isEmpty) {
      return ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        children: const [
          SizedBox(height: 130),
          Icon(
            Icons.favorite_border,
            size: 60,
            color: orange,
          ),
          SizedBox(height: 12),
          Center(
            child: Text(
              'Vous n’avez aucune pizza dans vos favoris.',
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
          'Mes pizzas favorites',
          style: TextStyle(
            fontSize: 23,
            fontWeight: FontWeight.bold,
            color: rougeFonce,
          ),
        ),
        const SizedBox(height: 6),
        const Text(
          'Retrouvez et personnalisez vos pizzas préférées.',
          style: TextStyle(color: Colors.black54),
        ),
        const SizedBox(height: 18),
        ...favoris.map(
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
                onRefresh: chargerFavoris,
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
