import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class PanierScreen extends StatefulWidget {
  const PanierScreen({super.key});

  @override
  State<PanierScreen> createState() => _PanierScreenState();
}

class _PanierScreenState extends State<PanierScreen> {
  static const Color rouge = Color(0xFFD62828);
  static const Color creme = Color(0xFFFFF8F0);
  static const String url = 'http://10.0.2.2:8080/api/panier';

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
      final token = preferences.getString('token');

      final response = await http.get(
        Uri.parse(url),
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

  // Montant total du panier
  double get _total => _articles.fold(
        0.0,
        (somme, article) => somme + (article['sousTotal'] as num).toDouble(),
      );

  String _prix(num valeur) => '${valeur.toStringAsFixed(2)} TND';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: creme,
      appBar: AppBar(
        backgroundColor: rouge,
        foregroundColor: Colors.white,
        title: const Text('Mon panier'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _chargerPanier,
          ),
        ],
      ),
      body: _contenu(),
      bottomNavigationBar:
          _chargement || _erreur != null || _articles.isEmpty
              ? null
              : _barreTotal(),
    );
  }

  Widget _contenu() {
    if (_chargement) {
      return const Center(child: CircularProgressIndicator(color: rouge));
    }

    if (_erreur != null) {
      return Center(child: Text(_erreur!, textAlign: TextAlign.center));
    }

    if (_articles.isEmpty) {
      return const Center(child: Text('Votre panier est vide'));
    }

    return RefreshIndicator(
      onRefresh: _chargerPanier,
      child: ListView.builder(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        itemCount: _articles.length,
        itemBuilder: (context, index) => _carteArticle(_articles[index]),
      ),
    );
  }

  Widget _carteArticle(dynamic article) {
    final garnitures = (article['garnitures'] as List?) ?? [];

    return Card(
      color: Colors.white,
      margin: const EdgeInsets.only(bottom: 14),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              article['nomPizza'],
              style: const TextStyle(
                color: rouge,
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 8),
            Text('Taille : ${article['nomTaille']}'),
            Text('Pâte : ${article['nomPate']}'),
            Text(
              'Garnitures : '
              '${garnitures.isEmpty ? 'Aucune' : garnitures.join(', ')}',
            ),
            const SizedBox(height: 8),
            Text('Quantité : ${article['quantite']}'),
            Text('Prix unitaire : ${_prix(article['prixUnitaire'])}'),
            Align(
              alignment: Alignment.centerRight,
              child: Text(
                _prix(article['sousTotal']),
                style: const TextStyle(
                  fontSize: 17,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _barreTotal() {
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Text(
          'Total : ${_prix(_total)}',
          textAlign: TextAlign.center,
          style: const TextStyle(
            color: rouge,
            fontSize: 22,
            fontWeight: FontWeight.bold,
          ),
        ),
      ),
    );
  }
}