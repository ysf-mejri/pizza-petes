
import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class PersonnalisationService {
  static const String baseUrl = 'http://10.0.2.2:8080/api';

  // Récupérer le token de connexion.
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

  // Récupérer une liste depuis le backend.
  Future<List<dynamic>> _getList(String endpoint) async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl$endpoint'),
        headers: await _getHeaders(),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(utf8.decode(response.bodyBytes));

        if (data is List) {
          return data;
        }

        throw Exception('Format de réponse invalide pour $endpoint.');
      }

      throw Exception(
        'Erreur ${response.statusCode} lors du chargement des données.',
      );
    } catch (e) {
      if (e is Exception) rethrow;

      throw Exception(
        'Impossible de contacter le serveur. Vérifiez votre connexion.',
      );
    }
  }

  // Récupérer les pizzas disponibles.
  Future<List<dynamic>> getPizzas() async {
    final pizzas = await _getList('/admin/pizzas');

    return pizzas.where((pizza) {
      return pizza is Map && pizza['disponible'] == true;
    }).toList();
  }

  // Récupérer les tailles.
  Future<List<dynamic>> getTailles() {
    return _getList('/tailles');
  }

  // Récupérer les pâtes.
  Future<List<dynamic>> getPates() {
    return _getList('/pates');
  }

  // Récupérer les garnitures disponibles.
  Future<List<dynamic>> getGarnitures() async {
    final garnitures = await _getList('/garnitures');

    return garnitures.where((garniture) {
      return garniture is Map && garniture['disponible'] == true;
    }).toList();
  }

  // Ajouter une pizza personnalisée au panier.
  Future<Map<String, dynamic>> ajouterAuPanier({
    required int idPizza,
    required int idTaille,
    required int idPate,
    required List<int> garnitureIds,
    int quantite = 1,
    String commentaire = '',
  }) async {
    try {
      final token = await _getToken();

      if (token == null || token.isEmpty) {
        throw Exception(
          'Votre session a expiré. Veuillez vous reconnecter.',
        );
      }

      final response = await http.post(
        Uri.parse('$baseUrl/panier/ajouter'),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $token',
        },
        body: jsonEncode({
          'idPizza': idPizza,
          'idTaille': idTaille,
          'idPate': idPate,
          'garnitureIds': garnitureIds,
          'quantite': quantite,
          'commentaire': commentaire.trim(),
        }),
      );

      final contenu = utf8.decode(response.bodyBytes);

      dynamic data;

      if (contenu.isNotEmpty) {
        try {
          data = jsonDecode(contenu);
        } catch (_) {
          data = null;
        }
      }

      if (response.statusCode == 201 || response.statusCode == 200) {
        if (data is Map<String, dynamic>) {
          return data;
        }

        return {
          'message': 'Pizza ajoutée au panier avec succès.',
        };
      }

      String message = 'Impossible d’ajouter la pizza au panier.';

      if (data is Map) {
        message = data['message']?.toString() ??
            data['error']?.toString() ??
            data['detail']?.toString() ??
            message;
      } else if (contenu.isNotEmpty) {
        message = contenu;
      }

      throw Exception(message);
    } catch (e) {
      if (e is Exception) rethrow;

      throw Exception(
        'Impossible de contacter le serveur. Vérifiez votre connexion.',
      );
    }
  }
}
