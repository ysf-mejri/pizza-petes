
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import 'menu_screen.dart';
import 'favoris_screen.dart';
import 'historique_commandes_screen.dart';
import 'accueil_client_screen.dart';
import 'reception_screen.dart';

import '../services/reception_service.dart';

// Compteur partagé entre les écrans.
class PanierCompteurService {
  static const String serveur = 'http://10.0.2.2:8080';

  static final ValueNotifier<int> nombreArticles =
      ValueNotifier<int>(0);

  static void mettreAJourDepuisArticles(List<dynamic> articles) {
    nombreArticles.value = articles.fold<int>(
      0,
      (total, article) =>
          total + ((article['quantite'] as num?)?.toInt() ?? 0),
    );
  }

  static Future<void> actualiser() async {
    try {
      final preferences = await SharedPreferences.getInstance();
      final token = preferences.getString('token');

      if (token == null || token.isEmpty) {
        nombreArticles.value = 0;
        return;
      }

      final response = await http.get(
        Uri.parse('$serveur/api/panier'),
        headers: {'Authorization': 'Bearer $token'},
      );

      if (response.statusCode == 200) {
        final List<dynamic> articles =
            jsonDecode(utf8.decode(response.bodyBytes));

        mettreAJourDepuisArticles(articles);
      }
    } catch (e) {
      debugPrint('ERREUR ACTUALISATION COMPTEUR : $e');
    }
  }
}

class PanierScreen extends StatefulWidget {
  const PanierScreen({super.key});

  @override
  State<PanierScreen> createState() => _PanierScreenState();
}

class _PanierScreenState extends State<PanierScreen> {
  static const Color rouge = Color(0xFFD62828);
  static const Color rougeFonce = Color(0xFFA91D1D);
  static const Color orange = Color(0xFFF4A300);
  static const Color creme = Color(0xFFFFF8F0);
  static const Color rose = Color(0xFFFCE5DF);
  static const Color texte = Color(0xFF2B2B2B);
  static const Color gris = Color(0xFF777777);

  static const String serveur = 'http://10.0.2.2:8080';

  List<dynamic> _articles = [];

  bool _chargement = true;
  bool _validationEnCours = false;

  final Set<int> _articlesEnCours = {};

  String? _erreur;

  @override
  void initState() {
    super.initState();
    _chargerPanier();
  }

  Future<String?> _recupererToken() async {
    final preferences = await SharedPreferences.getInstance();
    return preferences.getString('token');
  }

  Future<void> _chargerPanier() async {
    if (!mounted) return;

    setState(() {
      _chargement = true;
      _erreur = null;
    });

    try {
      final token = await _recupererToken();

      if (token == null || token.isEmpty) {
        _erreur = 'Veuillez vous connecter pour consulter votre panier.';
        PanierCompteurService.nombreArticles.value = 0;
      } else {
        final uri = Uri.parse('$serveur/api/panier');

        final response = await http.get(
          uri,
          headers: {'Authorization': 'Bearer $token'},
        );

        debugPrint('URL GET PANIER : $uri');
        debugPrint('STATUS GET PANIER : ${response.statusCode}');
        debugPrint('BODY GET PANIER : ${response.body}');

        if (!mounted) return;

        if (response.statusCode == 200) {
          final resultat =
              jsonDecode(utf8.decode(response.bodyBytes));

          if (resultat is List) {
            _articles = resultat;
            PanierCompteurService.mettreAJourDepuisArticles(_articles);
          } else {
            _erreur = 'Le format des données du panier est invalide.';
          }
        } else {
          _erreur =
              'Impossible de charger votre panier (${response.statusCode}).';
        }
      }
    } catch (e) {
      debugPrint('ERREUR GET PANIER : $e');
      _erreur = 'Impossible de contacter le serveur.';
    }

    if (!mounted) return;

    setState(() {
      _chargement = false;
    });
  }

  int get _nombreArticles => _articles.fold<int>(
        0,
        (somme, article) =>
            somme + ((article['quantite'] as num?)?.toInt() ?? 0),
      );

  double get _total => _articles.fold<double>(
        0,
        (somme, article) =>
            somme +
            ((article['prixUnitaire'] as num?)?.toDouble() ?? 0) *
                ((article['quantite'] as num?)?.toInt() ?? 0),
      );

  String _prix(num valeur) => '${valeur.toStringAsFixed(2)} DT';

  // Modifier réellement la quantité dans le backend.
  Future<void> _modifierQuantite(
    dynamic article,
    int nouvelleQuantite,
  ) async {
    final idArticle = (article['idArticle'] as num?)?.toInt();

    if (idArticle == null) {
      _message("Identifiant de l'article introuvable.");
      return;
    }

    final quantiteActuelle =
        (article['quantite'] as num?)?.toInt() ?? 1;

    if (nouvelleQuantite < 1 ||
        nouvelleQuantite == quantiteActuelle) {
      return;
    }

    if (article['pizzaSurprise'] == true &&
        nouvelleQuantite != 1) {
      _message('Une pizza surprise doit rester à une seule unité.');
      return;
    }

    if (_articlesEnCours.contains(idArticle)) return;

    setState(() {
      _articlesEnCours.add(idArticle);
    });

    try {
      final token = await _recupererToken();

      if (token == null || token.isEmpty) {
        throw Exception('Veuillez vous reconnecter.');
      }

      final uri = Uri.parse(
        '$serveur/api/panier/$idArticle/quantite',
      ).replace(
        queryParameters: {'quantite': '$nouvelleQuantite'},
      );

      debugPrint('----------------------------------------');
      debugPrint('MODIFICATION QUANTITE');
      debugPrint('ID ARTICLE : $idArticle');
      debugPrint('NOUVELLE QUANTITE : $nouvelleQuantite');
      debugPrint('URL PATCH : $uri');

      final response = await http.patch(
        uri,
        headers: {'Authorization': 'Bearer $token'},
      );

      // INFORMATIONS DE DEBUG
      debugPrint('URL PATCH : ${response.request?.url}');
      debugPrint('STATUS PATCH : ${response.statusCode}');
      debugPrint('BODY PATCH : ${response.body}');
      debugPrint('----------------------------------------');

      if (!mounted) return;

      if (response.statusCode == 200) {
        await _chargerPanier();

        if (!mounted) return;

        _message('Quantité modifiée avec succès.');
      } else {
        _message(_messageErreur(response));
      }
    } catch (e) {
      debugPrint('ERREUR PATCH : $e');

      if (mounted) {
        _message('Erreur : $e');
      }
    } finally {
      if (mounted) {
        setState(() {
          _articlesEnCours.remove(idArticle);
        });
      }
    }
  }

  // Supprimer réellement l'article dans le backend.
  Future<void> _supprimerArticle(dynamic article) async {
    final idArticle = (article['idArticle'] as num?)?.toInt();

    if (idArticle == null) {
      _message("Identifiant de l'article introuvable.");
      return;
    }

    if (_articlesEnCours.contains(idArticle)) return;

    final confirmation = await showDialog<bool>(
      context: context,
      builder: (dialogContext) {
        return AlertDialog(
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(15),
          ),
          title: const Text('Supprimer cet article ?'),
          content: Text(
            'Voulez-vous vraiment retirer ${article['nomPizza']} '
            'de votre panier ?',
          ),
          actions: [
            TextButton(
              onPressed: () =>
                  Navigator.pop(dialogContext, false),
              child: const Text(
                'Annuler',
                style: TextStyle(color: gris),
              ),
            ),
            ElevatedButton(
              onPressed: () =>
                  Navigator.pop(dialogContext, true),
              style: ElevatedButton.styleFrom(
                backgroundColor: rouge,
                foregroundColor: Colors.white,
              ),
              child: const Text('Supprimer'),
            ),
          ],
        );
      },
    );

    if (confirmation != true || !mounted) return;

    setState(() {
      _articlesEnCours.add(idArticle);
    });

    try {
      final token = await _recupererToken();

      if (token == null || token.isEmpty) {
        throw Exception('Veuillez vous reconnecter.');
      }

      final uri = Uri.parse('$serveur/api/panier/$idArticle');

      debugPrint('----------------------------------------');
      debugPrint('SUPPRESSION ARTICLE');
      debugPrint('ID ARTICLE : $idArticle');
      debugPrint('URL DELETE : $uri');

      final response = await http.delete(
        uri,
        headers: {'Authorization': 'Bearer $token'},
      );

      // INFORMATIONS DE DEBUG
      debugPrint('URL DELETE : ${response.request?.url}');
      debugPrint('STATUS DELETE : ${response.statusCode}');
      debugPrint('BODY DELETE : ${response.body}');
      debugPrint('----------------------------------------');

      if (!mounted) return;

      if (response.statusCode == 200) {
        await _chargerPanier();

        if (!mounted) return;

        _message('Article supprimé du panier.');
      } else {
        _message(_messageErreur(response));
      }
    } catch (e) {
      debugPrint('ERREUR DELETE : $e');

      if (mounted) {
        _message('Erreur : $e');
      }
    } finally {
      if (mounted) {
        setState(() {
          _articlesEnCours.remove(idArticle);
        });
      }
    }
  }

  String _messageErreur(http.Response response) {
    try {
      final resultat = jsonDecode(
        utf8.decode(response.bodyBytes),
      );

      if (resultat is Map && resultat['message'] != null) {
        return resultat['message'].toString();
      }
    } catch (_) {}

    return 'Une erreur est survenue (${response.statusCode}).';
  }

  // Passer à la réception puis créer la commande.
  Future<void> _passerCommande() async {
    if (_articles.isEmpty) {
      _message('Votre panier est vide.');
      return;
    }

    if (_validationEnCours) return;

    setState(() {
      _validationEnCours = true;
    });

    try {
      final informations =
          await Navigator.push<Map<String, dynamic>>(
        context,
        MaterialPageRoute(
          builder: (_) => const ReceptionScreen(),
        ),
      );

      if (informations == null) return;

      final resultat = await ReceptionService.creerCommande(
        methode: informations['methode'] as String,
        adresseLivraison:
            informations['adresseLivraison'] as String?,
        villeLivraison:
            informations['villeLivraison'] as String?,
        telephoneLivraison:
            informations['telephoneLivraison'] as String?,
      );

      if (!mounted) return;

      await _chargerPanier();
      await PanierCompteurService.actualiser();

      if (!mounted) return;

      final idCommande = resultat['idCommande'];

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
                  size: 30,
                ),
                SizedBox(width: 10),
                Expanded(
                  child: Text('Commande confirmée !'),
                ),
              ],
            ),
            content: Text(
              'Votre commande a été créée avec succès.\n\n'
              'Numéro de commande : $idCommande',
            ),
            actions: [
              ElevatedButton(
                onPressed: () =>
                    Navigator.pop(dialogContext),
                style: ElevatedButton.styleFrom(
                  backgroundColor: rouge,
                  foregroundColor: Colors.white,
                ),
                child: const Text('Compris'),
              ),
            ],
          );
        },
      );
    } catch (e) {
      if (!mounted) return;
      _message('Erreur lors de la création de la commande : $e');
    } finally {
      if (mounted) {
        setState(() {
          _validationEnCours = false;
        });
      }
    }
  }

  void _ouvrirMenu() {
    Navigator.pushReplacement(
      context,
      MaterialPageRoute(builder: (_) => const MenuScreen()),
    );
  }

  void _ouvrirFavoris() {
    Navigator.pushReplacement(
      context,
      MaterialPageRoute(builder: (_) => const FavorisScreen()),
    );
  }

  void _ouvrirHistorique() {
    Navigator.pushReplacement(
      context,
      MaterialPageRoute(
        builder: (_) => const HistoriqueCommandesScreen(),
      ),
    );
  }

  void _accueil() {
    Navigator.pushAndRemoveUntil(
      context,
      MaterialPageRoute(
        builder: (_) => const AccueilClientScreen(),
      ),
      (route) => false,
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
              child: RefreshIndicator(
                color: rouge,
                onRefresh: _chargerPanier,
                child: ListView(
                  physics: const AlwaysScrollableScrollPhysics(),
                  padding: const EdgeInsets.all(16),
                  children: [
                    _titre(),
                    const SizedBox(height: 22),
                    ..._contenu(),
                  ],
                ),
              ),
            ),
          ],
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
                ValueListenableBuilder<int>(
                  valueListenable:
                      PanierCompteurService.nombreArticles,
                  builder: (context, nombre, child) {
                    return Stack(
                      clipBehavior: Clip.none,
                      children: [
                        IconButton(
                          tooltip: 'Actualiser mon panier',
                          onPressed: _chargerPanier,
                          icon: const Icon(
                            Icons.shopping_cart_outlined,
                            color: rouge,
                            size: 27,
                          ),
                        ),
                        if (nombre > 0)
                          Positioned(
                            right: 2,
                            top: 0,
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
                    );
                  },
                ),
              ],
            ),
          ),
          SizedBox(
            height: 52,
            width: double.infinity,
            child: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: [
                  _elementNavigation(
                    'Accueil',
                    Icons.home_outlined,
                    _accueil,
                  ),
                  _elementNavigation(
                    'Menu',
                    Icons.menu_book_outlined,
                    _ouvrirMenu,
                  ),
                  _elementNavigation(
                    'Suggestions',
                    Icons.auto_awesome_outlined,
                    () => _message(
                      'La page Suggestions sera disponible prochainement.',
                    ),
                  ),
                  _elementNavigation(
                    'Favoris',
                    Icons.favorite_border,
                    _ouvrirFavoris,
                  ),
                  _elementNavigation(
                    'Mes commandes',
                    Icons.receipt_long_outlined,
                    _ouvrirHistorique,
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
    IconData icone,
    VoidCallback action,
  ) {
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: action,
      child: Container(
        padding: const EdgeInsets.symmetric(
          horizontal: 12,
          vertical: 10,
        ),
        child: Row(
          children: [
            Icon(icone, size: 17, color: rougeFonce),
            const SizedBox(width: 5),
            Text(
              titre,
              style: const TextStyle(
                color: rougeFonce,
                fontSize: 13,
                fontWeight: FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _message(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: rouge,
      ),
    );
  }

  Widget _titre() {
    return Row(
      children: [
        Container(
          width: 54,
          height: 54,
          decoration: BoxDecoration(
            color: rose,
            borderRadius: BorderRadius.circular(14),
          ),
          child: const Icon(
            Icons.shopping_cart_outlined,
            color: rouge,
          ),
        ),
        const SizedBox(width: 14),
        const Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Mon panier',
                style: TextStyle(
                  color: texte,
                  fontSize: 27,
                  fontWeight: FontWeight.bold,
                ),
              ),
              Text(
                'Retrouvez vos pizzas et préparez votre commande.',
                style: TextStyle(color: gris, fontSize: 13),
              ),
            ],
          ),
        ),
      ],
    );
  }

  List<Widget> _contenu() {
    if (_chargement) {
      return const [
        SizedBox(height: 80),
        Center(
          child: CircularProgressIndicator(color: rouge),
        ),
      ];
    }

    if (_erreur != null) {
      return [
        const SizedBox(height: 60),
        Text(_erreur!, textAlign: TextAlign.center),
        const SizedBox(height: 16),
        Center(
          child: _boutonContour(
            Icons.refresh,
            'Réessayer',
            _chargerPanier,
          ),
        ),
      ];
    }

    if (_articles.isEmpty) {
      return [
        const SizedBox(height: 50),
        const Icon(
          Icons.shopping_bag_outlined,
          size: 70,
          color: rouge,
        ),
        const SizedBox(height: 16),
        const Text(
          'Votre panier est vide',
          textAlign: TextAlign.center,
          style: TextStyle(
            fontSize: 22,
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 8),
        const Text(
          "Vous n'avez pas encore ajouté de pizza.",
          textAlign: TextAlign.center,
          style: TextStyle(color: gris),
        ),
        const SizedBox(height: 20),
        Center(
          child: _boutonContour(
            Icons.local_pizza_outlined,
            'Découvrir nos pizzas',
            _ouvrirMenu,
          ),
        ),
      ];
    }

    return [
      const Text(
        'Votre sélection',
        style: TextStyle(
          color: texte,
          fontSize: 20,
          fontWeight: FontWeight.bold,
        ),
      ),
      Text(
        '$_nombreArticles article(s) dans votre panier',
        style: const TextStyle(color: gris, fontSize: 13),
      ),
      const SizedBox(height: 10),
      Align(
        alignment: Alignment.centerRight,
        child: _boutonContour(
          Icons.add,
          'Ajouter une pizza',
          _ouvrirMenu,
        ),
      ),
      const SizedBox(height: 10),
      for (final article in _articles)
        _carteArticle(article),
      Align(
        alignment: Alignment.centerLeft,
        child: TextButton.icon(
          onPressed: _ouvrirMenu,
          icon: const Icon(Icons.arrow_back, size: 18),
          label: const Text('Continuer mes achats'),
          style: TextButton.styleFrom(
            foregroundColor: rouge,
          ),
        ),
      ),
      const SizedBox(height: 14),
      _resume(),
    ];
  }

  Widget _boutonContour(
    IconData icone,
    String libelle,
    VoidCallback action,
  ) {
    return OutlinedButton.icon(
      onPressed: action,
      icon: Icon(icone, size: 18),
      label: Text(libelle),
      style: OutlinedButton.styleFrom(
        foregroundColor: rouge,
        backgroundColor: Colors.white,
        side: const BorderSide(color: rose),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(8),
        ),
      ),
    );
  }

  Widget _imagePizza(String? chemin) {
    final secours = Image.asset(
      'assets/pizza-whole.png',
      width: 95,
      height: 95,
      fit: BoxFit.cover,
    );

    if (chemin == null || chemin.isEmpty) return secours;

    final adresse = chemin.startsWith('http')
        ? chemin.replaceFirst('localhost', '10.0.2.2')
        : '$serveur${chemin.startsWith('/') ? '' : '/'}$chemin';

    return Image.network(
      adresse,
      width: 95,
      height: 95,
      fit: BoxFit.cover,
      errorBuilder: (context, error, stackTrace) => secours,
    );
  }

  Widget _carteArticle(dynamic article) {
    final garnitures = (article['garnitures'] as List?) ?? [];

    final quantite =
        (article['quantite'] as num?)?.toInt() ?? 1;

    final prixUnitaire =
        (article['prixUnitaire'] as num?)?.toDouble() ?? 0;

    final idArticle =
        (article['idArticle'] as num?)?.toInt();

    final enCours = idArticle != null &&
        _articlesEnCours.contains(idArticle);

    final surprise = article['pizzaSurprise'] == true;

    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      padding: const EdgeInsets.all(14),
      decoration: _decorationCarte(),
      child: Column(
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              ClipRRect(
                borderRadius: BorderRadius.circular(11),
                child: _imagePizza(
                  article['imageUrl'] as String?,
                ),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      '${article['nomPizza']}',
                      style: const TextStyle(
                        color: rouge,
                        fontSize: 19,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 6),
                    _detail('Taille', '${article['nomTaille']}'),
                    _detail('Pâte', '${article['nomPate']}'),
                    _detail(
                      'Garnitures',
                      garnitures.isEmpty
                          ? 'Aucune'
                          : garnitures.join(', '),
                    ),
                    if (surprise)
                      const Padding(
                        padding: EdgeInsets.only(top: 5),
                        child: Text(
                          'Offre surprise',
                          style: TextStyle(
                            color: orange,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                  ],
                ),
              ),
              IconButton(
                tooltip: 'Supprimer cet article',
                onPressed: enCours
                    ? null
                    : () => _supprimerArticle(article),
                icon: const Icon(
                  Icons.delete_outline,
                  color: rouge,
                  size: 25,
                ),
              ),
            ],
          ),
          const Divider(height: 24, color: rose),
          Row(
            children: [
              const Text(
                'Quantité',
                style: TextStyle(
                  color: gris,
                  fontSize: 13,
                ),
              ),
              const Spacer(),
              _boutonQuantite(
                icone: Icons.remove,
                actif: !enCours && !surprise && quantite > 1,
                action: () => _modifierQuantite(
                  article,
                  quantite - 1,
                ),
              ),
              Container(
                constraints: const BoxConstraints(minWidth: 38),
                alignment: Alignment.center,
                child: enCours
                    ? const SizedBox(
                        width: 17,
                        height: 17,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: rouge,
                        ),
                      )
                    : Text(
                        '$quantite',
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
              ),
              _boutonQuantite(
                icone: Icons.add,
                actif: !enCours && !surprise,
                action: () => _modifierQuantite(
                  article,
                  quantite + 1,
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'Prix unitaire',
                style: TextStyle(color: gris, fontSize: 13),
              ),
              Text(
                _prix(prixUnitaire),
                style: const TextStyle(
                  color: texte,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ],
          ),
          const SizedBox(height: 7),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'Sous-total',
                style: TextStyle(
                  color: texte,
                  fontWeight: FontWeight.bold,
                ),
              ),
              Text(
                _prix(prixUnitaire * quantite),
                style: const TextStyle(
                  color: rouge,
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _boutonQuantite({
    required IconData icone,
    required bool actif,
    required VoidCallback action,
  }) {
    return IconButton(
      onPressed: actif ? action : null,
      constraints: const BoxConstraints(
        minWidth: 34,
        minHeight: 34,
      ),
      padding: EdgeInsets.zero,
      style: IconButton.styleFrom(
        backgroundColor: actif ? rose : Colors.grey.shade200,
        foregroundColor: rouge,
        disabledForegroundColor: gris,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(8),
        ),
      ),
      icon: Icon(icone, size: 19),
    );
  }

  Widget _detail(String nom, String valeur) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 3),
      child: Text.rich(
        TextSpan(
          children: [
            TextSpan(
              text: '$nom : ',
              style: const TextStyle(color: gris),
            ),
            TextSpan(
              text: valeur,
              style: const TextStyle(
                color: texte,
                fontWeight: FontWeight.bold,
              ),
            ),
          ],
        ),
        style: const TextStyle(fontSize: 13),
      ),
    );
  }

  Widget _resume() {
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: _decorationCarte(),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const Row(
            children: [
              Icon(Icons.receipt_long_outlined, color: rouge),
              SizedBox(width: 8),
              Expanded(
                child: Text(
                  'Résumé de la commande',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          _ligne("Nombre d'articles", '$_nombreArticles'),
          _ligne('Sous-total', _prix(_total)),
          _ligne('Livraison', 'À confirmer'),
          const Divider(height: 24, color: rose),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'Total',
                style: TextStyle(
                  fontSize: 19,
                  fontWeight: FontWeight.bold,
                ),
              ),
              Text(
                _prix(_total),
                style: const TextStyle(
                  color: rouge,
                  fontSize: 22,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: _validationEnCours ||
                    _articlesEnCours.isNotEmpty
                ? null
                : _passerCommande,
            style: ElevatedButton.styleFrom(
              backgroundColor: rouge,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(vertical: 15),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(8),
              ),
            ),
            child: _validationEnCours
                ? const SizedBox(
                    height: 22,
                    width: 22,
                    child: CircularProgressIndicator(
                      color: Colors.white,
                      strokeWidth: 2,
                    ),
                  )
                : const Text('Passer à la commande'),
          ),
          const SizedBox(height: 10),
          const Text(
            'Vérifiez vos pizzas avant de confirmer votre commande.',
            textAlign: TextAlign.center,
            style: TextStyle(color: gris, fontSize: 12),
          ),
        ],
      ),
    );
  }

  Widget _ligne(String nom, String valeur) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            nom,
            style: const TextStyle(color: gris),
          ),
          Text(
            valeur,
            style: const TextStyle(
              fontWeight: FontWeight.bold,
            ),
          ),
        ],
      ),
    );
  }

  BoxDecoration _decorationCarte() {
    return BoxDecoration(
      color: Colors.white,
      borderRadius: BorderRadius.circular(13),
      boxShadow: [
        BoxShadow(
          color: Colors.black.withValues(alpha: 0.07),
          blurRadius: 10,
          offset: const Offset(0, 3),
        ),
      ],
    );
  }
}
