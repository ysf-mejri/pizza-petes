
import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class FavorisService {
  static const String baseUrl = 'http://10.0.2.2:8080/api';

  // Récupérer le token du client connecté.
  Future<String?> _getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('token');
  }

  // Préparer les en-têtes des requêtes.
  Future<Map<String, String>> _getHeaders() async {
    final token = await _getToken();

    return {
      'Content-Type': 'application/json',
      if (token != null && token.isNotEmpty)
        'Authorization': 'Bearer $token',
    };
  }

  // Consulter les pizzas favorites du client.
  Future<List<dynamic>> getFavoris() async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/favoris/pizzas'),
        headers: await _getHeaders(),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(utf8.decode(response.bodyBytes));

        if (data is List) {
          return data;
        }

        throw Exception('Format de réponse invalide.');
      }

      throw Exception(
        'Erreur ${response.statusCode} lors du chargement des favoris.',
      );
    } catch (e) {
      if (e is Exception) rethrow;

      throw Exception(
        'Impossible de contacter le serveur. Vérifiez votre connexion.',
      );
    }
  }

  // Ajouter une pizza aux favoris.
  Future<String> ajouterFavori(int idPizza) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/favoris/pizzas/$idPizza'),
        headers: await _getHeaders(),
      );

      if (response.statusCode == 201) {
        final data = jsonDecode(utf8.decode(response.bodyBytes));
        return data['message'] ?? 'Pizza ajoutée aux favoris.';
      }

      throw Exception(
        'Erreur ${response.statusCode} lors de l’ajout aux favoris.',
      );
    } catch (e) {
      if (e is Exception) rethrow;

      throw Exception(
        'Impossible de contacter le serveur. Vérifiez votre connexion.',
      );
    }
  }

  // Retirer une pizza des favoris.
  Future<String> supprimerFavori(int idPizza) async {
    try {
      final response = await http.delete(
        Uri.parse('$baseUrl/favoris/pizzas/$idPizza'),
        headers: await _getHeaders(),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(utf8.decode(response.bodyBytes));
        return data['message'] ?? 'Pizza retirée des favoris.';
      }

      throw Exception(
        'Erreur ${response.statusCode} lors de la suppression du favori.',
      );
    } catch (e) {
      if (e is Exception) rethrow;

      throw Exception(
        'Impossible de contacter le serveur. Vérifiez votre connexion.',
      );
    }
  }
}
