import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import 'reception_screen.dart';
import '../services/api_service.dart';
class PanierScreen extends StatefulWidget {
  const PanierScreen({super.key});

  @override
  State<PanierScreen> createState() => _PanierScreenState();
}

class _PanierScreenState extends State<PanierScreen> {
  static const Color rouge = Color(0xFFD62828);
  static const Color creme = Color(0xFFFFF8F0);
  static const Color rose = Color(0xFFFCE5DF);
  static const Color texte = Color(0xFF2B2B2B);
  static const Color gris = Color(0xFF777777);
  static const String serveur = 'http://10.0.2.2:8080';

  List<dynamic> _articles = [];
  bool _chargement = true;
  String? _erreur;

  @override
  void initState() {
    super.initState();
    _chargerPanier();
  }

  // Lire le panier depuis le backend
  Future<void> _chargerPanier() async {
    setState(() {
      _chargement = true;
      _erreur = null;
    });

    try {
      final preferences = await SharedPreferences.getInstance();
    final token = preferences.getString('jwt_token');

      final response = await http.get(
        Uri.parse('$serveur/api/panier'),
        headers: {'Authorization': 'Bearer $token'},
      );

      if (!mounted) return;

      if (response.statusCode == 200) {
        _articles = jsonDecode(utf8.decode(response.bodyBytes));
      } else {
        _erreur = 'Impossible de charger votre panier '
            '(${response.statusCode}).';
      }
    } catch (e) {
      _erreur = 'Impossible de contacter le serveur.';
    }

    if (!mounted) return;
    setState(() => _chargement = false);
  }

  int get _nombreArticles => _articles.fold(
        0,
        (somme, article) => somme + (article['quantite'] as num).toInt(),
      );

  double get _total => _articles.fold(
        0.0,
        (somme, article) =>
            somme +
            (article['prixUnitaire'] as num).toDouble() *
                (article['quantite'] as num).toInt(),
      );

String _prix(num valeur) => '${valeur.toStringAsFixed(2)} DT';
void _retour() => Navigator.pop(context);
Future<void> _passerCommande() async {
  // Ouvrir l'écran de réception
  final informations = await Navigator.push(
    context,
    MaterialPageRoute(
      builder: (context) => const ReceptionScreen(),
    ),
  );

  if (!mounted || informations == null) return;

  try {
    // Envoyer les informations au backend
    final resultat = await ApiService.creerCommande(
      methode: informations['methode'],
      adresseLivraison: informations['adresseLivraison'],
      villeLivraison: informations['villeLivraison'],
      telephoneLivraison: informations['telephoneLivraison'],
    );

    if (!mounted) return;

    // Récupérer le numéro de commande
    final idCommande = resultat['idCommande'];

    // Actualiser le panier après la commande
    await _chargerPanier();

    if (!mounted) return;

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          'Commande #$idCommande créée avec succès !',
        ),
        backgroundColor: Colors.green,
        duration: const Duration(seconds: 4),
      ),
    );
  } catch (e) {
    if (!mounted) return;

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Erreur lors de la commande : $e'),
        backgroundColor: rouge,
        duration: const Duration(seconds: 5),
      ),
    );
  }
}


// Supprimer un article du panier
Future<void> _supprimerArticle(int idArticle) async {
  final confirmer = await showDialog<bool>(
    context: context,
    builder: (context) => AlertDialog(
      title: const Text('Supprimer cet article ?'),
      content: const Text(
        'Voulez-vous vraiment retirer cette pizza du panier ?',
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context, false),
          child: const Text('Annuler'),
        ),
        TextButton(
          onPressed: () => Navigator.pop(context, true),
          child: const Text(
            'Supprimer',
            style: TextStyle(color: rouge),
          ),
        ),
      ],
    ),
  );

  if (confirmer != true) return;

  try {
    final resultat = await ApiService.supprimerArticlePanier(
      idArticle: idArticle,
    );

    if (!mounted) return;

    if (resultat) {
      await _chargerPanier();

      if (!mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Article supprimé du panier avec succès !'),
          backgroundColor: Colors.green,
        ),
      );
    }
  } catch (e) {
    if (!mounted) return;

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Erreur de suppression : $e'),
        backgroundColor: rouge,
      ),
    );
  }
}
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: creme,
      body: SafeArea(
        child: RefreshIndicator(
          color: rouge,
          onRefresh: _chargerPanier,
          child: ListView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.all(16),
            children: [
              _barreHaut(),
              const SizedBox(height: 18),
              _titre(),
              const SizedBox(height: 22),
              ..._contenu(),
            ],
          ),
        ),
      ),
    );
  }

  Widget _barreHaut() {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        _boutonContour(Icons.arrow_back, 'Retour', _retour),
        IconButton(
          icon: const Icon(Icons.refresh, color: rouge),
          onPressed: _chargerPanier,
        ),
      ],
    );
  }

  Widget _boutonContour(IconData icone, String libelle, VoidCallback action) {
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
          child: const Icon(Icons.shopping_cart_outlined, color: rouge),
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
        Center(child: CircularProgressIndicator(color: rouge)),
      ];
    }

    if (_erreur != null) {
      return [
        const SizedBox(height: 60),
        Text(_erreur!, textAlign: TextAlign.center),
        const SizedBox(height: 16),
        Center(
          child: _boutonContour(Icons.refresh, 'Réessayer', _chargerPanier),
        ),
      ];
    }

    if (_articles.isEmpty) {
      return [
        const SizedBox(height: 50),
        const Icon(Icons.shopping_bag_outlined, size: 70, color: rouge),
        const SizedBox(height: 16),
        const Text(
          'Votre panier est vide',
          textAlign: TextAlign.center,
          style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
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
            _retour,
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
        child: _boutonContour(Icons.add, 'Ajouter une pizza', _retour),
      ),
      const SizedBox(height: 10),
      for (final article in _articles) _carteArticle(article),
      Align(
        alignment: Alignment.centerLeft,
        child: TextButton.icon(
          onPressed: _retour,
          icon: const Icon(Icons.arrow_back, size: 18),
          label: const Text('Continuer mes achats'),
          style: TextButton.styleFrom(foregroundColor: rouge),
        ),
      ),
      const SizedBox(height: 14),
      _resume(),
    ];
  }

  Widget _imagePizza(String? chemin) {
    // Image par défaut
    final secours = Image.asset(
      'assets/pizza-background.png',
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
    final quantite = (article['quantite'] as num).toInt();
    final prixUnitaire = article['prixUnitaire'] as num;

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
                child: _imagePizza(article['imageUrl'] as String?),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
  children: [
    Expanded(
      child: Text(
        '${article['nomPizza']}',
        style: const TextStyle(
          color: rouge,
          fontSize: 19,
          fontWeight: FontWeight.bold,
        ),
      ),
    ),
    IconButton(
      tooltip: 'Supprimer cet article',
      icon: const Icon(
        Icons.delete_outline,
        color: rouge,
      ),
      onPressed: () {
        final id = article['idArticle'];

        if (id != null) {
          _supprimerArticle((id as num).toInt());
        }
      },
    ),
  ],
),
                    const SizedBox(height: 6),
                    _detail('Taille', '${article['nomTaille']}'),
                    _detail('Pâte', '${article['nomPate']}'),
                    _detail(
                      'Garnitures',
                      garnitures.isEmpty ? 'Aucune' : garnitures.join(', '),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const Divider(height: 24, color: rose),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              _detail('Quantité', '$quantite'),
              _detail('Prix unitaire', _prix(prixUnitaire)),
            ],
          ),
          if (quantite > 1)
            Align(
              alignment: Alignment.centerRight,
              child: _detail('Sous-total', _prix(prixUnitaire * quantite)),
            ),
        ],
      ),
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
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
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
                style: TextStyle(fontSize: 19, fontWeight: FontWeight.bold),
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
            onPressed: _passerCommande,
            style: ElevatedButton.styleFrom(
              backgroundColor: rouge,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(vertical: 15),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(8),
              ),
            ),
            child: const Text('Passer à la commande'),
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
          Text(nom, style: const TextStyle(color: gris)),
          Text(valeur, style: const TextStyle(fontWeight: FontWeight.bold)),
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