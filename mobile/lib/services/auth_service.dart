
import 'dart:convert';
import 'package:http/http.dart' as http;

class AuthService {
  static const String baseUrl = 'http://10.0.2.2:8080/api/auth';

  // Inscription
  Future<AuthResult> inscrire({
    required String nom,
    required String prenom,
    required String email,
    required String password,
    required String adresse,
    required String ville,
    required String telephone,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/register'),
        headers: {
          'Content-Type': 'application/json',
        },
        body: jsonEncode({
          'nom': nom.trim(),
          'prenom': prenom.trim(),
          'email': email.trim(),
          'password': password,
          'adresse': adresse.trim(),
          'ville': ville.trim(),
          'telephone': telephone.trim(),
        }),
      );

      final message = utf8.decode(response.bodyBytes);

      if (response.statusCode == 201) {
        return AuthResult(
          success: true,
          message: message.isNotEmpty
              ? message
              : 'Compte créé avec succès.',
        );
      }

      return AuthResult(
        success: false,
        message: message.isNotEmpty
            ? message
            : 'Une erreur est survenue. Réessayez.',
      );
    } catch (e) {
      return AuthResult(
        success: false,
        message:
            'Impossible de contacter le serveur. Vérifiez votre connexion.',
      );
    }
  }

  // Connexion
  Future<AuthResult> connecter({
    required String email,
    required String password,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/login'),
        headers: {
          'Content-Type': 'application/json',
        },
        body: jsonEncode({
          'email': email.trim(),
          'password': password,
        }),
      );

      final data = jsonDecode(utf8.decode(response.bodyBytes));

      if (response.statusCode == 200) {
        return AuthResult(
          success: true,
          message: 'Connexion réussie.',
          token: data['token']?.toString(),
          role: data['role']?.toString(),
        );
      }

      return AuthResult(
        success: false,
        message: data['error']?.toString() ??
            'Email ou mot de passe incorrect.',
      );
    } catch (e) {
      return AuthResult(
        success: false,
        message:
            'Impossible de contacter le serveur. Vérifiez votre connexion.',
      );
    }
  }
}

class AuthResult {
  final bool success;
  final String message;
  final String? token;
  final String? role;

  AuthResult({
    required this.success,
    required this.message,
    this.token,
    this.role,
  });
}
