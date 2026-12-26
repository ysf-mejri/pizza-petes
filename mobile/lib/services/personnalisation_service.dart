
import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class PersonnalisationService {
  static const String baseUrl = 'http://10.0.2.2:8080/api';

  Future<String?> _getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('token');
  }

  Future<Map<String, String>> _getHeaders() async {
    final token = await _getToken();

    return {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      if (token != null && token.isNotEmpty)
        'Authorization': 'Bearer $token',
    };
  }

  Future<List<dynamic>> _getList(String endpoint) async {
    final url = Uri.parse('$baseUrl$endpoint');

    try {
      final headers = await _getHeaders();

      print('========== REQUETE MOBILE ==========');
      print('URL : $url');
      print('TOKEN PRESENT : ${headers.containsKey('Authorization')}');

      final response = await http
          .get(url, headers: headers)
          .timeout(const Duration(seconds: 20));

      final contenu = utf8.decode(response.bodyBytes);

      print('STATUS HTTP : ${response.statusCode}');
      print('REPONSE BACKEND : $contenu');
      print('====================================');

      if (response.statusCode == 200) {
        final data = jsonDecode(contenu);

        if (data is List) {
          return data;
        }

        throw Exception(
          'Le backend ne retourne pas une liste pour $endpoint.',
        );
      }

      throw Exception(
        'Erreur HTTP ${response.statusCode} : $contenu',
      );
    } on SocketException catch (e) {
      print('ERREUR RESEAU : $e');
      throw Exception(
        'Connexion impossible au serveur. Vérifiez que Spring Boot est démarré.',
      );
    } on TimeoutException {
      throw Exception(
        'Le serveur ne répond pas après 20 secondes.',
      );
    } on FormatException catch (e) {
      print('ERREUR JSON : $e');
      throw Exception('La réponse du backend est invalide.');
    }
  }

  Future<List<dynamic>> getPizzas() async {
    final pizzas = await _getList('/admin/pizzas');

    final disponibles = pizzas.where((pizza) {
      return pizza is Map && pizza['disponible'] == true;
    }).toList();

    print('NOMBRE DE PIZZAS RECUES : ${pizzas.length}');
    print('NOMBRE DE PIZZAS DISPONIBLES : ${disponibles.length}');

    return disponibles;
  }

  Future<List<dynamic>> getTailles() {
    return _getList('/tailles');
  }

  Future<List<dynamic>> getPates() {
    return _getList('/pates');
  }

  Future<List<dynamic>> getGarnitures() async {
    final garnitures = await _getList('/garnitures');

    return garnitures.where((garniture) {
      return garniture is Map &&
          garniture['disponible'] == true;
    }).toList();
  }

  Future<Map<String, dynamic>> ajouterAuPanier({
    required int idPizza,
    required int idTaille,
    required int idPate,
    required List<int> garnitureIds,
    int quantite = 1,
    String commentaire = '',
    bool pizzaSurprise = false,
  }) async {
    final token = await _getToken();

    if (token == null || token.isEmpty) {
      throw Exception(
        'Votre session a expiré. Veuillez vous reconnecter.',
      );
    }

    final url = Uri.parse('$baseUrl/panier/ajouter');

    try {
      final response = await http
          .post(
            url,
            headers: {
              'Accept': 'application/json',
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
              'pizzaSurprise': pizzaSurprise,
            }),
          )
          .timeout(const Duration(seconds: 20));

      final contenu = utf8.decode(response.bodyBytes);

      print('========== AJOUT PANIER ==========');
      print('STATUS : ${response.statusCode}');
      print('REPONSE : $contenu');
      print('==================================');

      dynamic data;

      if (contenu.isNotEmpty) {
        try {
          data = jsonDecode(contenu);
        } catch (_) {
          data = null;
        }
      }

      if (response.statusCode == 200 ||
          response.statusCode == 201) {
        if (data is Map) {
          return Map<String, dynamic>.from(data);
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

      throw Exception(
        'Erreur HTTP ${response.statusCode} : $message',
      );
    } on SocketException catch (e) {
      print('ERREUR RESEAU PANIER : $e');
      throw Exception('Impossible de contacter le serveur.');
    } on TimeoutException {
      throw Exception('Le serveur ne répond pas.');
    }
  }
}

