
import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class ReceptionService {
  static const String baseUrl = 'http://10.0.2.2:8080/api';

  // Récupérer le token du client connecté.
  static Future<String?> _getToken() async {
    final preferences = await SharedPreferences.getInstance();
    return preferences.getString('token');
  }

  // Préparer les en-têtes de la requête.
  static Future<Map<String, String>> _getHeaders() async {
    final token = await _getToken();

    if (token == null || token.isEmpty) {
      throw Exception('Veuillez vous connecter pour passer une commande.');
    }

    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': 'Bearer $token',
    };
  }

  // Créer une commande à partir du panier.
  static Future<Map<String, dynamic>> creerCommande({
    required String methode,
    String? adresseLivraison,
    String? villeLivraison,
    String? telephoneLivraison,
  }) async {
    if (methode != 'LIVRAISON' && methode != 'EMPORTER') {
      throw Exception('Méthode de réception invalide.');
    }

    if (methode == 'LIVRAISON') {
      if (adresseLivraison == null ||
          adresseLivraison.trim().isEmpty ||
          villeLivraison == null ||
          villeLivraison.trim().isEmpty ||
          telephoneLivraison == null ||
          telephoneLivraison.trim().isEmpty) {
        throw Exception(
          'Veuillez renseigner toutes les informations de livraison.',
        );
      }
    }

    final url = Uri.parse('$baseUrl/commandes');

    final body = {
      'methode': methode,
      'adresseLivraison':
          methode == 'LIVRAISON' ? adresseLivraison!.trim() : null,
      'villeLivraison':
          methode == 'LIVRAISON' ? villeLivraison!.trim() : null,
      'telephoneLivraison':
          methode == 'LIVRAISON' ? telephoneLivraison!.trim() : null,
    };

    final response = await http.post(
      url,
      headers: await _getHeaders(),
      body: jsonEncode(body),
    );

    final contenu = utf8.decode(response.bodyBytes);

    if (response.statusCode == 201) {
      final resultat = jsonDecode(contenu);

      if (resultat is Map<String, dynamic>) {
        return resultat;
      }

      throw Exception('La réponse du serveur est invalide.');
    }

    if (response.statusCode == 401 || response.statusCode == 403) {
      throw Exception('Votre session a expiré. Veuillez vous reconnecter.');
    }

    String message = 'Erreur lors de la création de la commande.';

    try {
      final erreur = jsonDecode(contenu);

      if (erreur is Map<String, dynamic>) {
        message = erreur['message']?.toString() ??
            erreur['error']?.toString() ??
            message;
      }
    } catch (_) {
      if (contenu.isNotEmpty) {
        message = contenu;
      }
    }

    throw Exception('$message (HTTP ${response.statusCode})');
  }
}
