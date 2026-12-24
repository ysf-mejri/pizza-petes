
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import '../models/pizza.dart';
import '../models/taille.dart';
import '../models/pate.dart';
import '../models/garniture.dart';
import '../models/article_panier.dart';

class ApiService {
  static const String baseUrl = 'http://10.0.2.2:8080/api';

  // Récupérer le token JWT enregistré
  static Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('jwt_token');
  }

  // Enregistrer le token JWT
  static Future<void> saveToken(String token) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('jwt_token', token);
  }

  // Supprimer le token JWT lors de la déconnexion
  static Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('jwt_token');
  }

  // Préparer les en-têtes HTTP
  static Future<Map<String, String>> getHeaders({
    bool authenticated = true,
  }) async {
    final headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (authenticated) {
      final token = await getToken();

      if (token != null && token.isNotEmpty) {
        headers['Authorization'] = 'Bearer $token';
      }
    }

    return headers;
  }

  // Connexion client
  static Future<bool> login(String email, String password) async {
    final url = Uri.parse('$baseUrl/auth/login');

    final response = await http.post(
      url,
      headers: await getHeaders(authenticated: false),
      body: jsonEncode({
        'email': email,
        'password': password,
      }),
    );

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);

      if (data['role'] != 'CLIENT') {
        throw Exception('Ce compte n’est pas un compte client.');
      }

      await saveToken(data['token']);
      return true;
    }

    throw Exception('Email ou mot de passe incorrect.');
  }

  // Récupérer le catalogue des pizzas disponibles
  static Future<List<Pizza>> getCatalogue() async {
    final response = await http.get(
      Uri.parse('$baseUrl/catalogue/pizzas'),
      headers: await getHeaders(),
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = jsonDecode(response.body);

      return data
          .map((json) => Pizza.fromJson(json))
          .toList();
    }

    if (response.statusCode == 401 || response.statusCode == 403) {
      throw Exception('Veuillez vous connecter pour consulter le catalogue.');
    }

    throw Exception('Erreur lors du chargement du catalogue.');
  }
    // Récupérer les tailles disponibles
  static Future<List<Taille>> getTailles() async {
    final response = await http.get(
      Uri.parse('$baseUrl/tailles'),
      headers: await getHeaders(),
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = jsonDecode(response.body);
      return data.map((json) => Taille.fromJson(json)).toList();
    }

    throw Exception('Erreur lors du chargement des tailles.');
  }

  // Récupérer les pâtes disponibles
  static Future<List<Pate>> getPates() async {
    final response = await http.get(
      Uri.parse('$baseUrl/pates'),
      headers: await getHeaders(),
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = jsonDecode(response.body);
      return data.map((json) => Pate.fromJson(json)).toList();
    }

    throw Exception('Erreur lors du chargement des pâtes.');
  }

  // Récupérer les garnitures disponibles
  static Future<List<Garniture>> getGarnitures() async {
    final response = await http.get(
      Uri.parse('$baseUrl/garnitures'),
      headers: await getHeaders(),
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = jsonDecode(response.body);

      return data
          .map((json) => Garniture.fromJson(json))
          .where((garniture) => garniture.disponible)
          .toList();
    }

    throw Exception('Erreur lors du chargement des garnitures.');
  }
    // Ajouter une pizza personnalisée au panier
  static Future<bool> ajouterAuPanier({
    required int idPizza,
    required int idTaille,
    required int idPate,
    required List<int> garnitureIds,
    int quantite = 1,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/panier/ajouter'),
      headers: await getHeaders(),
      body: jsonEncode({
        'idPizza': idPizza,
        'idTaille': idTaille,
        'idPate': idPate,
        'garnitureIds': garnitureIds,
        'quantite': quantite,
      }),
    );

    if (response.statusCode == 201) {
      return true;
    }

    if (response.statusCode == 401 || response.statusCode == 403) {
      throw Exception('Veuillez vous connecter avec un compte client.');
    }

    throw Exception('Erreur lors de l’ajout au panier : ${response.body}');
  }

  // Modifier la quantité d'un article du panier
  static Future<bool> modifierArticlePanier({
    required int idArticle,
    required int quantite,
  }) async {
    if (quantite < 1) {
      throw Exception('La quantité doit être supérieure à zéro.');
    }

    final response = await http.put(
      Uri.parse('$baseUrl/panier/modifier/$idArticle'),
      headers: await getHeaders(),
      body: jsonEncode({
        'quantite': quantite,
      }),
    );

    if (response.statusCode == 200) {
      return true;
    }

    if (response.statusCode == 401 || response.statusCode == 403) {
      throw Exception('Veuillez vous connecter avec un compte client.');
    }

    throw Exception(
      'Erreur lors de la modification : ${response.body}',
    );
  }

  // Supprimer un article du panier
  static Future<bool> supprimerArticlePanier({
    required int idArticle,
  }) async {
    final response = await http.delete(
      Uri.parse('$baseUrl/panier/supprimer/$idArticle'),
      headers: await getHeaders(),
    );

    if (response.statusCode == 200 || response.statusCode == 204) {
      return true;
    }

    if (response.statusCode == 401 || response.statusCode == 403) {
      throw Exception('Veuillez vous connecter avec un compte client.');
    }

    throw Exception(
      'Erreur lors de la suppression : ${response.body}',
    );
  }

  // Récupérer les articles du panier
  static Future<List<ArticlePanier>> getPanier() async {
    final response = await http.get(
      Uri.parse('$baseUrl/panier'),
      headers: await getHeaders(),
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = jsonDecode(response.body);

      return data
          .map((json) => ArticlePanier.fromJson(json))
          .toList();
    }

    if (response.statusCode == 401 || response.statusCode == 403) {
      throw Exception('Veuillez vous connecter avec un compte client.');
    }

    throw Exception(
      'Erreur lors du chargement du panier : ${response.body}',
    );
  }
  // Créer une commande à partir du panier
  static Future<Map<String, dynamic>> creerCommande({
    required String methode,
    String? adresseLivraison,
    String? villeLivraison,
    String? telephoneLivraison,
  }) async {
    final url = Uri.parse('$baseUrl/commandes');

    final body = {
      'methode': methode,
      'adresseLivraison': adresseLivraison,
      'villeLivraison': villeLivraison,
      'telephoneLivraison': telephoneLivraison,
    };

    final response = await http.post(
      url,
      headers: await getHeaders(),
      body: jsonEncode(body),
    );

    if (response.statusCode == 201) {
      return jsonDecode(response.body) as Map<String, dynamic>;
    }

    throw Exception(
      'Erreur création commande : ${response.statusCode} - ${response.body}',
    );
  }
}
