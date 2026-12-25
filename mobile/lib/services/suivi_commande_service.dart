
import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class SuiviCommandeService {
  static const String baseUrl = 'http://10.0.2.2:8080/api';

  static Future<String?> _getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('token');
  }

  static Future<Map<String, String>> _headers() async {
    final token = await _getToken();

    if (token == null || token.isEmpty) {
      throw Exception('Vous devez vous connecter.');
    }

    return {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer $token',
    };
  }

  static Future<dynamic> _request(
    String endpoint, {
    String method = 'GET',
  }) async {
    final uri = Uri.parse('$baseUrl$endpoint');
    final headers = await _headers();

    late http.Response response;

    switch (method) {
      case 'PUT':
        response = await http.put(uri, headers: headers);
        break;
      default:
        response = await http.get(uri, headers: headers);
    }

    if (response.statusCode < 200 ||
        response.statusCode >= 300) {
      throw Exception(
        'Erreur ${response.statusCode} : ${response.body}',
      );
    }

    if (response.statusCode == 204 ||
        response.body.isEmpty) {
      return null;
    }

    return jsonDecode(response.body);
  }

  // Historique des commandes du client
  static Future<List<dynamic>> getHistorique() async {
    final data = await _request(
      '/client/commandes/historique',
    );

    if (data is List) return data;

    return [];
  }

  // Détails d'une commande
  static Future<Map<String, dynamic>> getDetail(
    int idCommande,
  ) async {
    final data = await _request(
      '/client/commandes/$idCommande',
    );

    if (data is! Map) {
      throw Exception('Format des détails invalide.');
    }

    return Map<String, dynamic>.from(data);
  }

  // Statut d'une commande
  static Future<dynamic> getStatut(int idCommande) async {
    return await _request(
      '/commandes/$idCommande/statut',
    );
  }

  // Annulation d'une commande
  static Future<void> annuler(int idCommande) async {
    await _request(
      '/client/commandes/$idCommande/annuler',
      method: 'PUT',
    );
  }
}
