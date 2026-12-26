
import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class HistoriqueService {
  static const String baseUrl =
      'http://10.0.2.2:8080/api/client/commandes';

  Future<String> _getToken() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('token');

    if (token == null || token.isEmpty) {
      throw Exception(
        'Vous devez vous connecter pour consulter vos commandes.',
      );
    }

    return token;
  }

  Future<Map<String, String>> _getHeaders() async {
    final token = await _getToken();

    return {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'Authorization': 'Bearer $token',
    };
  }

  // Récupérer l'historique des commandes du client connecté.
  Future<List<dynamic>> getHistorique() async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/historique'),
        headers: await _getHeaders(),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(utf8.decode(response.bodyBytes));

        if (data is List) {
          return data;
        }

        throw Exception('Format de réponse invalide.');
      }

      if (response.statusCode == 401 || response.statusCode == 403) {
        throw Exception(
          'Session expirée ou accès non autorisé. Reconnectez-vous.',
        );
      }

      throw Exception(
        'Erreur ${response.statusCode} : ${response.body}',
      );
    } catch (e) {
      if (e is Exception) rethrow;

      throw Exception(
        'Impossible de contacter le serveur. Vérifiez votre connexion.',
      );
    }
  }

  // Récupérer les détails d'une commande.
  Future<Map<String, dynamic>> getDetailCommande(int idCommande) async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/$idCommande'),
        headers: await _getHeaders(),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(utf8.decode(response.bodyBytes));

        if (data is Map<String, dynamic>) {
          return data;
        }

        throw Exception('Format des détails de commande invalide.');
      }

      if (response.statusCode == 401 || response.statusCode == 403) {
        throw Exception(
          'Vous ne pouvez pas consulter cette commande. Reconnectez-vous.',
        );
      }

      if (response.statusCode == 404) {
        throw Exception('Commande introuvable.');
      }

      throw Exception(
        'Erreur ${response.statusCode} : ${response.body}',
      );
    } catch (e) {
      if (e is Exception) rethrow;

      throw Exception(
        'Impossible de contacter le serveur. Vérifiez votre connexion.',
      );
    }
  }
}
