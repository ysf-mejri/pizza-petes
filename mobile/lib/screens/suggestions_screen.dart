
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import 'accueil_client_screen.dart';
import 'menu_screen.dart';
import 'favoris_screen.dart';
import 'historique_commandes_screen.dart';
import 'personnaliser_pizza_screen.dart';
import 'panier_screen.dart';

// ---------------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------------

const String kBaseUrl = 'http://10.0.2.2:8080';

const Color kRouge = Color(0xFFD62828);
const Color kRougeFonce = Color(0xFFA61E1E);
const Color kOrange = Color(0xFFF4A300);
const Color kCreme = Color(0xFFFFF8F0);
const Color kBordure = Color(0xFFE5DDD3);
const Color kTexte = Color(0xFF2B2B2B);
const Color kGris = Color(0xFF777777);

String _dt(double valeur) => '${valeur.toStringAsFixed(2)} DT';

String? _urlImage(String? imageUrl) {
  if (imageUrl == null || imageUrl.isEmpty) return null;

  if (imageUrl.startsWith('http://') ||
      imageUrl.startsWith('https://')) {
    return imageUrl;
  }

  if (imageUrl.startsWith('/')) return '$kBaseUrl$imageUrl';

  return '$kBaseUrl/uploads/pizzas/$imageUrl';
}

// ---------------------------------------------------------------
// MODÈLES
// ---------------------------------------------------------------

class PizzaSuggestion {
  final int idPizza;
  final String nom;
  final String description;
  final String? imageUrl;
  final double prixBase;

  PizzaSuggestion({
    required this.idPizza,
    required this.nom,
    required this.description,
    required this.imageUrl,
    required this.prixBase,
  });

  factory PizzaSuggestion.fromJson(Map<String, dynamic> json) {
    return PizzaSuggestion(
      idPizza: (json['idPizza'] as num).toInt(),
      nom: (json['nom'] ?? '') as String,
      description: (json['description'] ?? '') as String,
      imageUrl: json['imageUrl'] as String?,
      prixBase: ((json['prixBase'] ?? 0) as num).toDouble(),
    );
  }
}

class SurpriseDuJour {
  final PizzaSuggestion pizza;
  final double prixOriginal;
  final double prixReduit;
  final int pourcentage;
  final bool acceptee;

  SurpriseDuJour({
    required this.pizza,
    required this.prixOriginal,
    required this.prixReduit,
    required this.pourcentage,
    required this.acceptee,
  });

  factory SurpriseDuJour.fromJson(Map<String, dynamic> json) {
    return SurpriseDuJour(
      pizza: PizzaSuggestion.fromJson(
        json['pizza'] as Map<String, dynamic>,
      ),
      prixOriginal: ((json['originalPrice'] ?? 0) as num).toDouble(),
      prixReduit: ((json['discountedPrice'] ?? 0) as num).toDouble(),
      pourcentage: ((json['discountPercentage'] ?? 50) as num).toInt(),
      acceptee: (json['acceptee'] ?? false) as bool,
    );
  }
}

class SuggestionsException implements Exception {
  final String message;

  SuggestionsException(this.message);
}

// ---------------------------------------------------------------
// API
// ---------------------------------------------------------------

class SuggestionsApi {
  SuggestionsApi(this.token);

  final String token;

  Map<String, String> get _headers => {
        'Authorization': 'Bearer $token',
        'Accept': 'application/json',
      };

  Future<List<PizzaSuggestion>> getSuggestions() async {
    final response = await http.get(
      Uri.parse('$kBaseUrl/api/client/suggestions'),
      headers: _headers,
    );

    final data = _lire(
      response,
      'Impossible de charger les suggestions.',
    );

    return (data as List)
        .map(
          (e) => PizzaSuggestion.fromJson(e as Map<String, dynamic>),
        )
        .toList();
  }

  Future<SurpriseDuJour> getSurprise() async {
    final response = await http.get(
      Uri.parse('$kBaseUrl/api/client/surprise'),
      headers: _headers,
    );

    final data = _lire(
      response,
      'Impossible de récupérer votre surprise.',
    );

    return SurpriseDuJour.fromJson(data as Map<String, dynamic>);
  }

  Future<int> accepterSurprise() async {
    final response = await http.post(
      Uri.parse('$kBaseUrl/api/client/surprise/accept'),
      headers: _headers,
    );

    final data = _lire(
      response,
      "Impossible d'accepter la surprise.",
    );

    return ((data as Map<String, dynamic>)['pizzaId'] as num).toInt();
  }

  dynamic _lire(http.Response response, String messageParDefaut) {
    dynamic corps;

    try {
      corps = response.bodyBytes.isEmpty
          ? null
          : jsonDecode(utf8.decode(response.bodyBytes));
    } on FormatException {
      corps = null;
    }

    if (response.statusCode >= 200 && response.statusCode < 300) {
      if (corps == null) {
        throw SuggestionsException(messageParDefaut);
      }
      return corps;
    }

    if (corps is Map && corps['message'] is String) {
      throw SuggestionsException(corps['message'] as String);
    }

    throw SuggestionsException(messageParDefaut);
  }
}

// ---------------------------------------------------------------
// ÉCRAN SUGGESTIONS
// ---------------------------------------------------------------

class SuggestionsPage extends StatefulWidget {
  const SuggestionsPage({
    super.key,
    required this.token,
    this.onPersonnaliser,
  });

  final String token;

  final void Function(int idPizza, bool pizzaSurprise)? onPersonnaliser;

  @override
  State<SuggestionsPage> createState() => _SuggestionsPageState();
}

class _SuggestionsPageState extends State<SuggestionsPage> {
  late final SuggestionsApi _api = SuggestionsApi(widget.token);

  List<PizzaSuggestion> _suggestions = [];

  bool _chargement = true;
  String? _erreurSuggestions;

  SurpriseDuJour? _surprise;
  bool _surpriseVisible = false;
  bool _chargementSurprise = false;
  bool _acceptation = false;
  String? _messageSurprise;

  final ScrollController _navigationController = ScrollController();

  @override
  void initState() {
    super.initState();
    _charger();
    PanierCompteurService.actualiser();
  }

  @override
  void dispose() {
    _navigationController.dispose();
    super.dispose();
  }

  // -------------------------------------------------------------
  // NAVIGATION
  // -------------------------------------------------------------

  Future<void> _naviguer(String destination) async {
    if (destination == 'Suggestions') return;

    if (destination == 'Accueil') {
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(
          builder: (_) => const AccueilClientScreen(),
        ),
      );
      return;
    }

    if (destination == 'Personnaliser') {
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => const PersonnaliserPizzaScreen(),
        ),
      );
      return;
    }

    if (destination == 'Menu') {
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => const MenuScreen(),
        ),
      );
      return;
    }

    if (destination == 'Favoris') {
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => const FavorisScreen(),
        ),
      );
      return;
    }

    if (destination == 'Mes commandes') {
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => const HistoriqueCommandesScreen(),
        ),
      );
      return;
    }

    if (destination == 'Panier') {
      await PanierCompteurService.actualiser();

      if (!mounted) return;

      await Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => const PanierScreen(),
        ),
      );

      if (mounted) {
        await PanierCompteurService.actualiser();
      }
    }
  }

  Future<void> _ouvrirPersonnalisation(
    int idPizza,
    bool pizzaSurprise,
  ) async {
    final callback = widget.onPersonnaliser;

    if (callback != null) {
      callback(idPizza, pizzaSurprise);
      return;
    }

    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => PersonnaliserPizzaScreen(
          idPizzaInitiale: idPizza,
          pizzaSurprise: pizzaSurprise,
        ),
      ),
    );
  }

  // -------------------------------------------------------------
  // CHARGEMENT DES DONNÉES
  // -------------------------------------------------------------

  String _messageErreur(Object e) {
    if (e is SuggestionsException) return e.message;

    return 'Impossible de contacter le serveur. Vérifiez votre connexion.';
  }

  Future<void> _charger() async {
    setState(() {
      _chargement = true;
      _erreurSuggestions = null;
    });

    try {
      final liste = await _api.getSuggestions();

      if (!mounted) return;

      setState(() => _suggestions = liste);
    } catch (e) {
      if (!mounted) return;

      setState(() => _erreurSuggestions = _messageErreur(e));
    } finally {
      if (mounted) {
        setState(() => _chargement = false);
      }
    }
  }

  Future<void> _reveler() async {
    setState(() {
      _chargementSurprise = true;
      _messageSurprise = null;
    });

    try {
      final surprise = await _api.getSurprise();

      if (!mounted) return;

      setState(() {
        _surprise = surprise;
        _surpriseVisible = true;
      });
    } catch (e) {
      if (!mounted) return;

      setState(() => _messageSurprise = _messageErreur(e));
    } finally {
      if (mounted) {
        setState(() => _chargementSurprise = false);
      }
    }
  }

  Future<void> _accepter() async {
    final surprise = _surprise;

    if (surprise == null) return;

    setState(() {
      _acceptation = true;
      _messageSurprise = null;
    });

    try {
      final idPizza = await _api.accepterSurprise();

      if (!mounted) return;

      if (idPizza != surprise.pizza.idPizza) {
        throw SuggestionsException(
          'La pizza surprise reçue est incorrecte.',
        );
      }

      await _ouvrirPersonnalisation(idPizza, true);
    } catch (e) {
      if (!mounted) return;

      setState(() => _messageSurprise = _messageErreur(e));
    } finally {
      if (mounted) {
        setState(() => _acceptation = false);
      }
    }
  }

  void _passer() {
    setState(() {
      _surpriseVisible = false;
      _surprise = null;
      _messageSurprise = 'Vous avez passé votre surprise du jour.';
    });
  }

  // -------------------------------------------------------------
  // HEADER
  // -------------------------------------------------------------

  Widget _construireHeader() {
    const destinations = [
      'Accueil',
      'Menu',
      'Suggestions',
      'Favoris',
      'Mes commandes',
    ];

    return Container(
      width: double.infinity,
      decoration: const BoxDecoration(
        color: kCreme,
        border: Border(
          bottom: BorderSide(color: kOrange, width: 2),
        ),
      ),
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: 12,
              vertical: 8,
            ),
            child: Row(
              children: [
                Image.asset(
                  'assets/Logo.jpg',
                  width: 75,
                  height: 48,
                  fit: BoxFit.contain,
                ),
                const SizedBox(width: 8),
                const Expanded(
                  child: Text(
                    "Pizza Pete's",
                    style: TextStyle(
                      color: kRouge,
                      fontSize: 19,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                ValueListenableBuilder<int>(
                  valueListenable: PanierCompteurService.nombreArticles,
                  builder: (context, nombre, child) {
                    return InkWell(
                      onTap: () => _naviguer('Panier'),
                      borderRadius: BorderRadius.circular(30),
                      child: Padding(
                        padding: const EdgeInsets.all(8),
                        child: Stack(
                          clipBehavior: Clip.none,
                          children: [
                            const Icon(
                              Icons.shopping_cart_outlined,
                              color: kRouge,
                              size: 29,
                            ),
                            if (nombre > 0)
                              Positioned(
                                right: -9,
                                top: -8,
                                child: Container(
                                  padding: const EdgeInsets.all(4),
                                  constraints: const BoxConstraints(
                                    minWidth: 19,
                                    minHeight: 19,
                                  ),
                                  decoration: const BoxDecoration(
                                    color: kOrange,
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
                      ),
                    );
                  },
                ),
              ],
            ),
          ),
          SizedBox(
            height: 49,
            child: Scrollbar(
              controller: _navigationController,
              thumbVisibility: false,
              child: ListView(
                controller: _navigationController,
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 10),
                children: destinations.map((destination) {
                  final actif = destination == 'Suggestions';

                  return InkWell(
                    onTap: () => _naviguer(destination),
                    child: Container(
                      margin: const EdgeInsets.symmetric(horizontal: 9),
                      padding: const EdgeInsets.only(top: 12),
                      decoration: BoxDecoration(
                        border: Border(
                          bottom: BorderSide(
                            color: actif ? kRouge : Colors.transparent,
                            width: 3,
                          ),
                        ),
                      ),
                      child: Text(
                        destination,
                        style: TextStyle(
                          color: actif ? kRouge : kTexte,
                          fontWeight:
                              actif ? FontWeight.bold : FontWeight.w500,
                          fontSize: 14,
                        ),
                      ),
                    ),
                  );
                }).toList(),
              ),
            ),
          ),
        ],
      ),
    );
  }

  // -------------------------------------------------------------
  // FOOTER
  // -------------------------------------------------------------

  Widget _construireFooter() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(
        horizontal: 15,
        vertical: 22,
      ),
      decoration: BoxDecoration(
        color: kRouge,
        borderRadius: BorderRadius.circular(10),
      ),
      child: const Column(
        children: [
          Text(
            "Pizza Pete's — Votre pizza, votre plaisir !",
            textAlign: TextAlign.center,
            style: TextStyle(
              color: Colors.white,
              fontWeight: FontWeight.bold,
            ),
          ),
          SizedBox(height: 8),
          Text(
            "© 2026 Pizza Pete's - Tous droits réservés.",
            textAlign: TextAlign.center,
            style: TextStyle(
              color: Colors.white,
              fontSize: 12,
            ),
          ),
          SizedBox(height: 8),
          Text(
            'Contact : pizzapetes@gmail.com',
            textAlign: TextAlign.center,
            style: TextStyle(
              color: Colors.white,
              fontSize: 13,
            ),
          ),
        ],
      ),
    );
  }

  // -------------------------------------------------------------
  // INTERFACE PRINCIPALE
  // -------------------------------------------------------------

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: kCreme,
      body: SafeArea(
        child: Column(
          children: [
            _construireHeader(),
            Expanded(
              child: RefreshIndicator(
                color: kRouge,
                onRefresh: _charger,
                child: ListView(
                  physics: const AlwaysScrollableScrollPhysics(),
                  padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
                  children: [
                    const Text(
                      'Des idées de pizzas selon vos goûts, et la surprise du jour.',
                      style: TextStyle(
                        color: kGris,
                        fontSize: 14,
                      ),
                    ),
                    const SizedBox(height: 18),
                    _carteSurprise(),
                    const SizedBox(height: 28),
                    const Text(
                      'Suggérées pour vous',
                      style: TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w700,
                        color: kTexte,
                      ),
                    ),
                    const SizedBox(height: 14),
                    _blocSuggestions(),
                    const SizedBox(height: 20),
                    _construireFooter(),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  // -------------------------------------------------------------
  // COMPOSANTS
  // -------------------------------------------------------------

  Widget _badge(String texte) {
    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: 12,
        vertical: 6,
      ),
      decoration: BoxDecoration(
        color: const Color(0xFFFFF0DF),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Text(
        texte,
        style: const TextStyle(
          color: kRouge,
          fontSize: 12,
          fontWeight: FontWeight.w700,
        ),
      ),
    );
  }

  ButtonStyle get _styleBoutonRouge => ElevatedButton.styleFrom(
        backgroundColor: kRouge,
        foregroundColor: Colors.white,
        padding: const EdgeInsets.symmetric(
          horizontal: 18,
          vertical: 14,
        ),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(8),
        ),
        textStyle: const TextStyle(fontWeight: FontWeight.w600),
      );

  Widget _carteSurprise() {
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: kBordure),
      ),
      child: _surpriseVisible && _surprise != null
          ? _surpriseRevelee(_surprise!)
          : _surpriseCachee(),
    );
  }

  Widget _surpriseCachee() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          height: 150,
          width: double.infinity,
          decoration: BoxDecoration(
            color: const Color(0xFFFFF0DF),
            borderRadius: BorderRadius.circular(10),
            border: Border.all(
              color: const Color(0xFFE5BDA0),
              width: 2,
            ),
          ),
          child: const Center(
            child: CircleAvatar(
              radius: 38,
              backgroundColor: kRouge,
              child: Text(
                '?',
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 44,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
          ),
        ),
        const SizedBox(height: 16),
        _badge('Pizza surprise · −50 %'),
        const SizedBox(height: 10),
        const Text(
          'Une pizza choisie rien que pour vous',
          style: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.w700,
            color: kTexte,
          ),
        ),
        const SizedBox(height: 8),
        const Text(
          'Acceptez la surprise du jour sans connaître sa composition et '
          'profitez de 50 % de réduction. Une nouvelle surprise chaque jour.',
          style: TextStyle(
            color: kGris,
            height: 1.5,
            fontSize: 14,
          ),
        ),
        const SizedBox(height: 16),
        SizedBox(
          width: double.infinity,
          child: ElevatedButton(
            style: _styleBoutonRouge,
            onPressed: _chargementSurprise ? null : _reveler,
            child: Text(
              _chargementSurprise
                  ? 'Chargement...'
                  : 'Accéder à la surprise',
            ),
          ),
        ),
        if (_messageSurprise != null) _messageErreurSurprise(),
      ],
    );
  }

  Widget _surpriseRevelee(SurpriseDuJour surprise) {
    final pizza = surprise.pizza;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        TextButton.icon(
          onPressed: () => setState(() => _surpriseVisible = false),
          icon: const Icon(Icons.arrow_back, size: 18),
          label: const Text('Retour'),
          style: TextButton.styleFrom(foregroundColor: kGris),
        ),
        ClipRRect(
          borderRadius: BorderRadius.circular(10),
          child: _ImagePizza(
            url: _urlImage(pizza.imageUrl),
            hauteur: 190,
          ),
        ),
        const SizedBox(height: 14),
        _badge('Votre surprise · −${surprise.pourcentage} %'),
        const SizedBox(height: 10),
        Text(
          pizza.nom,
          style: const TextStyle(
            fontSize: 22,
            fontWeight: FontWeight.w700,
            color: kTexte,
          ),
        ),
        if (pizza.description.isNotEmpty) ...[
          const SizedBox(height: 6),
          Text(
            pizza.description,
            style: const TextStyle(
              color: kGris,
              height: 1.5,
              fontSize: 14,
            ),
          ),
        ],
        const SizedBox(height: 12),
        Row(
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            Text(
              _dt(surprise.prixOriginal),
              style: const TextStyle(
                color: Color(0xFF999999),
                decoration: TextDecoration.lineThrough,
                fontSize: 16,
              ),
            ),
            const SizedBox(width: 12),
            Text(
              _dt(surprise.prixReduit),
              style: const TextStyle(
                color: kRouge,
                fontSize: 24,
                fontWeight: FontWeight.w700,
              ),
            ),
          ],
        ),
        const SizedBox(height: 4),
        const Text(
          'La réduction s’applique au prix de base de la pizza. '
          'La taille, la pâte et les garnitures restent au prix normal.',
          style: TextStyle(
            color: kGris,
            fontSize: 12,
          ),
        ),
        const SizedBox(height: 16),
        SizedBox(
          width: double.infinity,
          child: ElevatedButton(
            style: _styleBoutonRouge,
            onPressed: _acceptation ? null : _accepter,
            child: Text(
              _acceptation
                  ? 'Chargement...'
                  : 'Personnaliser et commander',
            ),
          ),
        ),
        const SizedBox(height: 8),
        SizedBox(
          width: double.infinity,
          child: OutlinedButton(
            onPressed: _acceptation ? null : _passer,
            style: OutlinedButton.styleFrom(
              foregroundColor: kGris,
              padding: const EdgeInsets.symmetric(vertical: 14),
              side: const BorderSide(color: kBordure),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(8),
              ),
            ),
            child: const Text('Passer'),
          ),
        ),
        if (_messageSurprise != null) _messageErreurSurprise(),
      ],
    );
  }

  Widget _messageErreurSurprise() {
    return Padding(
      padding: const EdgeInsets.only(top: 12),
      child: Text(
        _messageSurprise!,
        style: const TextStyle(
          color: kRouge,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }

  // -------------------------------------------------------------
  // SUGGESTIONS
  // -------------------------------------------------------------

  Widget _blocSuggestions() {
    if (_chargement) {
      return const Padding(
        padding: EdgeInsets.symmetric(vertical: 24),
        child: Center(
          child: CircularProgressIndicator(color: kRouge),
        ),
      );
    }

    if (_erreurSuggestions != null) {
      return Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            _erreurSuggestions!,
            style: const TextStyle(color: kRouge),
          ),
          TextButton(
            onPressed: _charger,
            child: const Text('Réessayer'),
          ),
        ],
      );
    }

    if (_suggestions.isEmpty) {
      return const Text(
        'Aucune suggestion disponible pour le moment.',
        style: TextStyle(color: kGris),
      );
    }

    return Column(
      children: _suggestions.map(_carteSuggestion).toList(),
    );
  }

  Widget _carteSuggestion(PizzaSuggestion pizza) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: kBordure),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _ImagePizza(
            url: _urlImage(pizza.imageUrl),
            hauteur: 170,
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  pizza.nom,
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w700,
                    color: kTexte,
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  pizza.description.isEmpty
                      ? 'Une délicieuse pizza préparée avec soin.'
                      : pizza.description,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    color: kGris,
                    fontSize: 13,
                    height: 1.5,
                  ),
                ),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      _dt(pizza.prixBase),
                      style: const TextStyle(
                        color: kRouge,
                        fontSize: 18,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    ElevatedButton(
                      style: _styleBoutonRouge,
                      onPressed: () => _ouvrirPersonnalisation(
                        pizza.idPizza,
                        false,
                      ),
                      child: const Text('Personnaliser'),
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
}

// ---------------------------------------------------------------
// IMAGE PIZZA
// ---------------------------------------------------------------

class _ImagePizza extends StatelessWidget {
  const _ImagePizza({
    required this.url,
    required this.hauteur,
  });

  final String? url;
  final double hauteur;

  @override
  Widget build(BuildContext context) {
    final secours = Container(
      height: hauteur,
      width: double.infinity,
      color: const Color(0xFFF3E6DA),
      child: const Icon(
        Icons.local_pizza,
        size: 56,
        color: kRouge,
      ),
    );

    if (url == null) return secours;

    return Image.network(
      url!,
      height: hauteur,
      width: double.infinity,
      fit: BoxFit.cover,
      errorBuilder: (context, error, stackTrace) => secours,
    );
  }
}
