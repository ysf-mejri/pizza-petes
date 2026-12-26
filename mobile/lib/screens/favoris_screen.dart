
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../services/favoris_service.dart';
import '../services/personnalisation_service.dart';
import '../services/historique_service.dart';

import 'accueil_client_screen.dart';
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

  static const String cleCommandesFavorites = 'commandes_favorites';

  final FavorisService _favorisService = FavorisService();
  final PersonnalisationService _pizzaService =
      PersonnalisationService();
  final HistoriqueService _historiqueService = HistoriqueService();

  final ScrollController navigationController = ScrollController();

  List<dynamic> favoris = [];
  List<Map<String, dynamic>> commandesFavorites = [];

  final Set<int> suppressionsEnCours = {};
  final Set<int> ajoutsEnCours = {};
  final Set<String> suppressionsCommandesEnCours = {};
  final Set<String> ajoutsCommandesEnCours = {};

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
      await chargerCommandesFavorites();

      if (!mounted) return;

      setState(() {
        favoris = resultat;
        chargement = false;
      });
    } catch (e) {
      await chargerCommandesFavorites();

      if (!mounted) return;

      setState(() {
        erreur = e.toString().replaceFirst('Exception: ', '');
        chargement = false;
      });
    }
  }

  Future<void> chargerCommandesFavorites() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final donnees =
          prefs.getStringList(cleCommandesFavorites) ?? [];

      final resultat = <Map<String, dynamic>>[];

      for (final element in donnees) {
        try {
          final decoded = jsonDecode(element);
          if (decoded is Map) {
            resultat.add(Map<String, dynamic>.from(decoded));
          }
        } catch (e) {
          debugPrint('Commande favorite invalide : $e');
        }
      }

      if (!mounted) return;

      setState(() {
        commandesFavorites = resultat;
      });
    } catch (e) {
      debugPrint('Erreur chargement commandes favorites : $e');
    }
  }

  Future<void> supprimerCommandeFavorite(
    Map<String, dynamic> commande,
  ) async {
    final id = commande['idCommande']?.toString();

    if (id == null || id.isEmpty) return;
    if (suppressionsCommandesEnCours.contains(id)) return;

    setState(() {
      suppressionsCommandesEnCours.add(id);
    });

    try {
      final prefs = await SharedPreferences.getInstance();
      final donnees =
          prefs.getStringList(cleCommandesFavorites) ?? [];

      donnees.removeWhere((element) {
        try {
          final decoded = jsonDecode(element);
          return decoded['idCommande']?.toString() == id;
        } catch (_) {
          return false;
        }
      });

      await prefs.setStringList(cleCommandesFavorites, donnees);

      if (!mounted) return;

      setState(() {
        commandesFavorites.removeWhere(
          (element) => element['idCommande']?.toString() == id,
        );
        suppressionsCommandesEnCours.remove(id);
      });

      afficherMessage('Commande supprimée des favoris.');
    } catch (e) {
      if (!mounted) return;

      setState(() {
        suppressionsCommandesEnCours.remove(id);
      });

      afficherMessage(
        'Impossible de supprimer cette commande des favoris.',
      );
    }
  }

  int identifiant(dynamic valeur) {
    if (valeur is num) return valeur.toInt();
    return int.tryParse(valeur?.toString() ?? '') ?? 0;
  }

  int recupererIdDepuisValeur(
    dynamic valeur,
    List<String> champs,
  ) {
    if (valeur is Map) {
      for (final champ in champs) {
        final id = identifiant(valeur[champ]);
        if (id > 0) return id;
      }
    }

    return identifiant(valeur);
  }

  int recupererIdPizza(Map pizza) {
    return recupererIdDepuisValeur(
      pizza,
      ['idPizza', 'id', 'pizzaId', 'id_pizza'],
    );
  }

  String formaterPrix(dynamic prix) {
    final valeur = double.tryParse(prix?.toString() ?? '') ?? 0;
    return '${valeur.toStringAsFixed(2)} DT';
  }

  String formaterDate(dynamic date) {
    if (date == null) return 'Date non disponible';

    try {
      final valeur = DateTime.parse(date.toString()).toLocal();

      final jour = valeur.day.toString().padLeft(2, '0');
      final mois = valeur.month.toString().padLeft(2, '0');

      return '$jour/$mois/${valeur.year}';
    } catch (_) {
      return date.toString();
    }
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
      MaterialPageRoute(builder: (_) => const PanierScreen()),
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
    final recherche = normaliserNom(nomRecherche);

    for (final element in options) {
      if (element is! Map) continue;

      String nom = '';

      for (final champ in champsNom) {
        if (element[champ] != null) {
          nom = element[champ].toString();
          break;
        }
      }

      if (normaliserNom(nom) == recherche) {
        final id = recupererIdOption(element, champsId);
        if (id > 0) return id;
      }
    }

    return 0;
  }

  String normaliserNom(dynamic valeur) {
    return valeur
        .toString()
        .trim()
        .toLowerCase()
        .replaceAll(RegExp(r'\s+'), ' ');
  }

  String obtenirNom(dynamic valeur, List<String> champs) {
    if (valeur is Map) {
      for (final champ in champs) {
        if (valeur[champ] != null) {
          return valeur[champ].toString();
        }
      }
    }

    return valeur?.toString() ?? '';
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
            ['idGarniture', 'id', 'garnitureId'],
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

  List<int> recupererIdsGarnituresCommande(dynamic valeur) {
    final ids = <int>[];

    if (valeur is List) {
      for (final element in valeur) {
        final id = recupererIdDepuisValeur(
          element,
          [
            'idGarniture',
            'id',
            'garnitureId',
            'id_garniture',
          ],
        );

        if (id > 0 && !ids.contains(id)) {
          ids.add(id);
        }
      }
    }

    return ids;
  }

  List<int> recupererGarnituresParNom(
    dynamic garnituresCommande,
    List<dynamic> garnituresDisponibles,
  ) {
    if (garnituresCommande == null) return [];

    if (garnituresCommande is! List) {
      throw Exception('Format des garnitures invalide.');
    }

    final ids = <int>[];

    for (final garniture in garnituresCommande) {
      if (garniture is num) {
        final id = garniture.toInt();
        if (id > 0 && !ids.contains(id)) ids.add(id);
        continue;
      }

      if (garniture is Map) {
        final id = recupererIdDepuisValeur(
          garniture,
          ['idGarniture', 'id', 'garnitureId', 'id_garniture'],
        );

        if (id > 0) {
          if (!ids.contains(id)) ids.add(id);
          continue;
        }
      }

      final nom = obtenirNom(
        garniture,
        ['nom', 'nomGarniture', 'libelle'],
      );

      final id = trouverOptionParNom(
        options: garnituresDisponibles,
        nomRecherche: nom,
        champsId: ['idGarniture', 'id', 'garnitureId'],
        champsNom: ['nom', 'nomGarniture', 'libelle'],
      );

      if (id <= 0) {
        throw Exception(
          'Garniture introuvable ou indisponible : $nom',
        );
      }

      if (!ids.contains(id)) ids.add(id);
    }

    return ids;
  }

  // AJOUT D'UNE PIZZA FAVORITE AU PANIER

  Future<void> ajouterAuPanier(Map pizza) async {
    final idPizza = recupererIdPizza(pizza);

    if (idPizza <= 0) {
      afficherMessage('Identifiant de pizza invalide.');
      return;
    }

    if (ajoutsEnCours.contains(idPizza)) return;

    setState(() {
      ajoutsEnCours.add(idPizza);
    });

    try {
      debugPrint('========== DIAGNOSTIC PANIER ==========');

      final prefs = await SharedPreferences.getInstance();
      final token = prefs.getString('token');

      debugPrint('TOKEN PRESENT : ${token != null && token.isNotEmpty}');
      debugPrint('ID PIZZA : $idPizza');

      if (token == null || token.isEmpty) {
        throw Exception(
          'Aucun token trouvé. Veuillez vous reconnecter.',
        );
      }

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

      if (idTaille <= 0 || idPate <= 0) {
        throw Exception(
          'Taille Moyenne ou pâte Classique introuvable.',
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
                Icon(Icons.check_circle, color: Colors.green, size: 28),
                SizedBox(width: 10),
                Expanded(child: Text('Ajout réussi')),
              ],
            ),
            content: Text(
              resultat['message']?.toString() ??
                  '${pizza['nom'] ?? 'Pizza'} a été ajoutée au panier.',
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(dialogContext),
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
      debugPrint('ERREUR AJOUT FAVORI : $e');
      debugPrint('STACK TRACE : $stackTrace');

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

  // RECOMMANDER UNE COMMANDE

  Future<void> recommanderCommande(
    Map<String, dynamic> commande,
  ) async {
    final idCommande = identifiant(commande['idCommande']);

    if (idCommande <= 0) {
      afficherMessage('Identifiant de commande invalide.');
      return;
    }

    final cleId = idCommande.toString();

    if (ajoutsCommandesEnCours.contains(cleId)) return;

    final confirmation = await showDialog<bool>(
      context: context,
      barrierDismissible: false,
      builder: (dialogContext) {
        return AlertDialog(
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
          ),
          title: const Text(
            'Confirmer la recommandation',
            style: TextStyle(
              color: rougeFonce,
              fontWeight: FontWeight.bold,
            ),
          ),
          content: const Text(
            'Vous voulez vraiment ajouter les pizzas de cette commande au panier ?',
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(dialogContext, false),
              child: const Text('Non, annuler'),
            ),
            ElevatedButton(
              onPressed: () => Navigator.pop(dialogContext, true),
              style: ElevatedButton.styleFrom(
                backgroundColor: rouge,
                foregroundColor: Colors.white,
              ),
              child: const Text('Oui, ajouter au panier'),
            ),
          ],
        );
      },
    );

    if (confirmation != true || !mounted) return;

    setState(() {
      ajoutsCommandesEnCours.add(cleId);
    });

    try {
      // Récupérer les détails de la commande.
      final details =
          await _historiqueService.getDetailCommande(idCommande);

      debugPrint('DETAIL COMMANDE : $details');

      final dynamic donneesLignes =
          details['lignes'] ??
          details['lignesCommande'] ??
          details['details'];

      if (donneesLignes is! List || donneesLignes.isEmpty) {
        throw Exception(
          'Aucune pizza trouvée dans cette commande.',
        );
      }

      // Récupérer les données actuelles.
      final resultats = await Future.wait([
        _pizzaService.getPizzas(),
        _pizzaService.getTailles(),
        _pizzaService.getPates(),
        _pizzaService.getGarnitures(),
      ]);

      final List<dynamic> pizzasDisponibles = resultats[0];
      final List<dynamic> taillesDisponibles = resultats[1];
      final List<dynamic> patesDisponibles = resultats[2];
      final List<dynamic> garnituresDisponibles = resultats[3];

      // Préparer toutes les lignes avant de commencer les ajouts.
      final articlesAPreparer = <Map<String, dynamic>>[];

      for (final element in donneesLignes) {
        if (element is! Map) continue;

        final ligne = Map<String, dynamic>.from(element);

        // PIZZA
        final nomPizza = obtenirNom(
          ligne['pizza'] ?? ligne['nomPizza'],
          ['nom', 'nomPizza'],
        );

        int idPizza = recupererIdDepuisValeur(
          ligne,
          ['idPizza', 'pizzaId', 'id_pizza'],
        );

        if (idPizza <= 0) {
          idPizza = recupererIdDepuisValeur(
            ligne['pizza'],
            ['idPizza', 'id', 'pizzaId', 'id_pizza'],
          );
        }

        if (idPizza <= 0) {
          idPizza = trouverOptionParNom(
            options: pizzasDisponibles,
            nomRecherche: nomPizza,
            champsId: ['idPizza', 'id', 'pizzaId'],
            champsNom: ['nom', 'nomPizza'],
          );
        }

        if (idPizza <= 0) {
          throw Exception(
            'Pizza introuvable ou indisponible : $nomPizza',
          );
        }

        // TAILLE
        final nomTaille = obtenirNom(
          ligne['taille'] ?? ligne['nomTaille'],
          ['nom', 'nomTaille', 'libelle'],
        );

        int idTaille = recupererIdDepuisValeur(
          ligne,
          ['idTaille', 'tailleId', 'id_taille'],
        );

        if (idTaille <= 0) {
          idTaille = recupererIdDepuisValeur(
            ligne['taille'],
            ['idTaille', 'id', 'tailleId', 'id_taille'],
          );
        }

        if (idTaille <= 0) {
          idTaille = trouverOptionParNom(
            options: taillesDisponibles,
            nomRecherche: nomTaille,
            champsId: ['idTaille', 'id'],
            champsNom: ['nom', 'nomTaille', 'libelle'],
          );
        }

        if (idTaille <= 0) {
          throw Exception(
            'Taille introuvable ou indisponible : $nomTaille',
          );
        }

        // PÂTE
        final nomPate = obtenirNom(
          ligne['pate'] ?? ligne['nomPate'],
          ['nom', 'nomPate', 'libelle'],
        );

        int idPate = recupererIdDepuisValeur(
          ligne,
          ['idPate', 'pateId', 'id_pate'],
        );

        if (idPate <= 0) {
          idPate = recupererIdDepuisValeur(
            ligne['pate'],
            ['idPate', 'id', 'pateId', 'id_pate'],
          );
        }

        if (idPate <= 0) {
          idPate = trouverOptionParNom(
            options: patesDisponibles,
            nomRecherche: nomPate,
            champsId: ['idPate', 'id'],
            champsNom: ['nom', 'nomPate', 'libelle'],
          );
        }

        if (idPate <= 0) {
          throw Exception(
            'Pâte introuvable ou indisponible : $nomPate',
          );
        }

        // GARNITURES
        final garnitureIds = recupererGarnituresParNom(
          ligne['garnitures'] ??
              ligne['garnitureIds'] ??
              ligne['garniture'],
          garnituresDisponibles,
        );

        // QUANTITÉ ET COMMENTAIRE
        final quantite = identifiant(ligne['quantite']);

        final commentaire =
            ligne['commentaire']?.toString() ?? '';

        articlesAPreparer.add({
          'idPizza': idPizza,
          'idTaille': idTaille,
          'idPate': idPate,
          'garnitureIds': garnitureIds,
          'quantite': quantite > 0 ? quantite : 1,
          'commentaire': commentaire,
        });
      }

      if (articlesAPreparer.isEmpty) {
        throw Exception('Aucune ligne valide à recommander.');
      }

      // Ajouter les articles au panier.
      int nombreAjoute = 0;

      for (final article in articlesAPreparer) {
        await _pizzaService.ajouterAuPanier(
          idPizza: article['idPizza'],
          idTaille: article['idTaille'],
          idPate: article['idPate'],
          garnitureIds: List<int>.from(
            article['garnitureIds'],
          ),
          quantite: article['quantite'],
          commentaire: article['commentaire'],
        );

        nombreAjoute++;
      }

      await PanierCompteurService.actualiser();

      if (!mounted) return;

      await showDialog<void>(
        context: context,
        builder: (dialogContext) {
          return AlertDialog(
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
            ),
            title: const Row(
              children: [
                Icon(Icons.check_circle, color: Colors.green, size: 28),
                SizedBox(width: 10),
                Expanded(child: Text('Ajout réussi')),
              ],
            ),
            content: Text(
              '$nombreAjoute ligne(s) de votre ancienne commande ont été ajoutées au panier.',
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(dialogContext),
                child: const Text('Continuer'),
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
      debugPrint('ERREUR RECOMMANDATION : $e');
      debugPrint('STACK TRACE : $stackTrace');

      if (!mounted) return;

      afficherMessage(
        e.toString().replaceFirst('Exception: ', ''),
      );
    } finally {
      if (mounted) {
        setState(() {
          ajoutsCommandesEnCours.remove(cleId);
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
            builder: (_) => const AccueilClientScreen(),
          ),
          (route) => false,
        );
        break;

      case 'Menu':
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(builder: (_) => const MenuScreen()),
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
        afficherMessage('Suggestions sera bientôt disponible.');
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

    if (id <= 0 || suppressionsEnCours.contains(id)) return;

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
                  errorBuilder: (_, __, ___) => const Icon(
                    Icons.local_pizza,
                    color: rouge,
                    size: 42,
                  ),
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
                  construireLienNavigation('Accueil', Icons.home_outlined),
                  construireLienNavigation('Menu', Icons.menu_book_outlined),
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
          Container(height: 2, width: double.infinity, color: orange),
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
      errorBuilder: (_, __, ___) => Container(
        color: creme,
        child: const Icon(
          Icons.local_pizza,
          size: 65,
          color: orange,
        ),
      ),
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
                          ajoutEnCours ? 'Ajout...' : 'Ajouter au panier',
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
                      style: const TextStyle(fontWeight: FontWeight.bold),
                    ),
                    style: OutlinedButton.styleFrom(
                      foregroundColor: rouge,
                      side: const BorderSide(color: rouge),
                      padding: const EdgeInsets.symmetric(vertical: 12),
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

  Widget construireCarteCommande(
    Map<String, dynamic> commande,
  ) {
    final id = commande['idCommande']?.toString() ?? '?';
    final statut =
        commande['statut']?.toString() ?? 'Statut indisponible';

    final suppressionEnCours =
        suppressionsCommandesEnCours.contains(id);
    final ajoutEnCours = ajoutsCommandesEnCours.contains(id);

    return Card(
      color: Colors.white,
      elevation: 3,
      shadowColor: rouge.withValues(alpha: 0.12),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: const BorderSide(color: orange, width: 0.7),
      ),
      child: Padding(
        padding: const EdgeInsets.all(15),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(Icons.receipt_long, color: rouge, size: 24),
                const SizedBox(width: 9),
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
                IconButton(
                  tooltip: 'Retirer des commandes favorites',
                  onPressed: suppressionEnCours
                      ? null
                      : () => supprimerCommandeFavorite(commande),
                  icon: suppressionEnCours
                      ? const SizedBox(
                          width: 20,
                          height: 20,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            color: rouge,
                          ),
                        )
                      : const Icon(Icons.favorite, color: rouge),
                ),
              ],
            ),
            const Divider(),
            ligneInformation(
              Icons.calendar_today_outlined,
              'Date',
              formaterDate(commande['dateCommande']),
            ),
            const SizedBox(height: 8),
            ligneInformation(Icons.info_outline, 'Statut', statut),
            const SizedBox(height: 8),
            ligneInformation(
              Icons.payments_outlined,
              'Total',
              formaterPrix(commande['total']),
            ),
            if (commande['methode'] != null) ...[
              const SizedBox(height: 8),
              ligneInformation(
                Icons.payment,
                'Paiement',
                commande['methode'].toString(),
              ),
            ],
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed: ajoutEnCours
                    ? null
                    : () => recommanderCommande(commande),
                icon: ajoutEnCours
                    ? const SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: Colors.white,
                        ),
                      )
                    : const Icon(Icons.shopping_cart_outlined),
                label: Text(
                  ajoutEnCours ? 'Ajout au panier...' : 'Recommander',
                  style: const TextStyle(fontWeight: FontWeight.bold),
                ),
                style: ElevatedButton.styleFrom(
                  backgroundColor: rouge,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 13),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 8),
            const Text(
              'Cette commande est enregistrée dans vos favoris.',
              style: TextStyle(color: Colors.black54, fontSize: 12),
            ),
          ],
        ),
      ),
    );
  }

  Widget ligneInformation(
    IconData icone,
    String titre,
    String valeur,
  ) {
    return Row(
      children: [
        Icon(icone, color: orange, size: 18),
        const SizedBox(width: 8),
        Text(
          '$titre : ',
          style: const TextStyle(
            fontWeight: FontWeight.w600,
            color: Colors.black87,
          ),
        ),
        Expanded(
          child: Text(
            valeur,
            style: const TextStyle(color: Colors.black87),
          ),
        ),
      ],
    );
  }

  Widget construireSectionCommandesFavorites() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Divider(color: orange, thickness: 1.2, height: 35),
        const Text(
          'Mes commandes favorites',
          style: TextStyle(
            fontSize: 23,
            fontWeight: FontWeight.bold,
            color: rougeFonce,
          ),
        ),
        const SizedBox(height: 6),
        const Text(
          'Retrouvez ici les commandes que vous avez enregistrées avec le cœur.',
          style: TextStyle(color: Colors.black54, fontSize: 13),
        ),
        const SizedBox(height: 16),
        if (commandesFavorites.isEmpty)
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(15),
              border: Border.all(color: orange.withValues(alpha: 0.6)),
            ),
            child: const Column(
              children: [
                Icon(Icons.favorite_border, size: 42, color: orange),
                SizedBox(height: 9),
                Text(
                  'Vous n’avez aucune commande favorite.',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: Colors.black54),
                ),
                SizedBox(height: 5),
                Text(
                  'Ouvrez Mes commandes et cliquez sur le cœur d’une commande.',
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 12, color: Colors.black45),
                ),
              ],
            ),
          )
        else
          ...commandesFavorites.map(
            (commande) => Padding(
              padding: const EdgeInsets.only(bottom: 14),
              child: construireCarteCommande(commande),
            ),
          ),
      ],
    );
  }

  Widget construireContenu() {
    if (chargement) {
      return const Center(
        child: CircularProgressIndicator(color: rouge),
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
        if (erreur != null) ...[
          const Icon(Icons.error_outline, color: rouge, size: 45),
          const SizedBox(height: 8),
          Text(erreur!, textAlign: TextAlign.center),
          Center(
            child: ElevatedButton(
              onPressed: chargerFavoris,
              child: const Text('Réessayer'),
            ),
          ),
        ] else if (favoris.isEmpty) ...[
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(15),
            ),
            child: const Column(
              children: [
                Icon(Icons.favorite_border, size: 45, color: orange),
                SizedBox(height: 9),
                Text(
                  'Vous n’avez aucune pizza dans vos favoris.',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: Colors.black54),
                ),
              ],
            ),
          ),
        ] else ...[
          ...favoris.map(
            (pizza) => Padding(
              padding: const EdgeInsets.only(bottom: 18),
              child: construireCarte(pizza as Map),
            ),
          ),
        ],
        construireSectionCommandesFavorites(),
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
