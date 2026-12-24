
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class ConfirmationCommandePage extends StatefulWidget {
  const ConfirmationCommandePage({super.key});

  @override
  State<ConfirmationCommandePage> createState() =>
      _ConfirmationCommandePageState();
}

class _ConfirmationCommandePageState
    extends State<ConfirmationCommandePage> {
  static const Color red = Color(0xFFD62828);
  static const Color orange = Color(0xFFF4A300);
  static const Color cream = Color(0xFFFFF8F0);

  static const String baseUrl = 'http://10.0.2.2:8081/api';

  String methode = 'LIVRAISON';

  final _formKey = GlobalKey<FormState>();

  final adresseController = TextEditingController();
  final villeController = TextEditingController();
  final telephoneController = TextEditingController();

  List<dynamic> articles = [];

  bool chargementPanier = true;
  bool chargement = false;
  String? erreurPanier;

  double get total {
    double somme = 0;

    for (var article in articles) {
      somme +=
          (article['sousTotal'] as num?)?.toDouble() ?? 0;
    }

    return somme;
  }

  @override
  void initState() {
    super.initState();
    chargerPanier();
  }

  @override
  void dispose() {
    adresseController.dispose();
    villeController.dispose();
    telephoneController.dispose();
    super.dispose();
  }

  Future<String> recupererToken() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('token');

    if (token == null || token.isEmpty) {
      throw Exception(
        'Vous devez vous connecter avant de continuer.',
      );
    }

    return token;
  }

  // Récupérer le panier réel du client
  Future<void> chargerPanier() async {
    setState(() {
      chargementPanier = true;
      erreurPanier = null;
    });

    try {
      final token = await recupererToken();

      final response = await http.get(
        Uri.parse('$baseUrl/panier'),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $token',
        },
      ).timeout(const Duration(seconds: 20));

      if (response.statusCode == 200) {
        final List<dynamic> donnees =
            jsonDecode(response.body);

        if (!mounted) return;

        setState(() {
          articles = donnees;
        });
      } else {
        throw Exception(
          'Erreur ${response.statusCode} lors du chargement du panier.',
        );
      }
    } catch (e) {
      if (!mounted) return;

      setState(() {
        erreurPanier = e.toString().replaceFirst(
          'Exception: ',
          '',
        );
      });
    } finally {
      if (mounted) {
        setState(() {
          chargementPanier = false;
        });
      }
    }
  }

  // Confirmer la commande
  Future<void> confirmerCommande() async {
    if (chargement || chargementPanier) return;

    if (articles.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Votre panier est vide.'),
        ),
      );
      return;
    }

    if (methode == 'LIVRAISON') {
      if (!_formKey.currentState!.validate()) {
        return;
      }
    }

    setState(() {
      chargement = true;
    });

    try {
      final token = await recupererToken();

      final Map<String, dynamic> body = {
        'methode': methode,
        'adresseLivraison': methode == 'LIVRAISON'
            ? adresseController.text.trim()
            : null,
        'villeLivraison': methode == 'LIVRAISON'
            ? villeController.text.trim()
            : null,
        'telephoneLivraison': methode == 'LIVRAISON'
            ? telephoneController.text.trim()
            : null,
        'lignes': [],
      };

      final response = await http.post(
        Uri.parse('$baseUrl/commandes'),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $token',
        },
        body: jsonEncode(body),
      ).timeout(const Duration(seconds: 20));

      dynamic responseData = {};

      if (response.body.isNotEmpty) {
        try {
          responseData = jsonDecode(response.body);
        } catch (_) {
          responseData = {};
        }
      }

      if (response.statusCode == 201 ||
          response.statusCode == 200) {
        if (!mounted) return;

        final message = responseData is Map
            ? responseData['message']?.toString() ??
                'Votre commande a été confirmée avec succès !'
            : 'Votre commande a été confirmée avec succès !';

        showDialog(
          context: context,
          barrierDismissible: false,
          builder: (dialogContext) {
            return AlertDialog(
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(15),
              ),
              icon: const Icon(
                Icons.check_circle,
                color: Colors.green,
                size: 55,
              ),
              title: const Text(
                'Commande confirmée !',
                textAlign: TextAlign.center,
              ),
              content: Text(
                message,
                textAlign: TextAlign.center,
              ),
              actions: [
                Center(
                  child: ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: red,
                      foregroundColor: Colors.white,
                    ),
                    onPressed: () {
                      Navigator.pop(dialogContext);
                      Navigator.pop(context);
                    },
                    child: const Text('Terminer'),
                  ),
                ),
              ],
            );
          },
        );
      } else {
        String message = 'Une erreur est survenue.';

        if (responseData is Map) {
          message = responseData['message']?.toString() ??
              responseData['error']?.toString() ??
              message;
        }

        throw Exception(
          'Erreur ${response.statusCode} : $message',
        );
      }
    } catch (e) {
      if (!mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            e.toString().replaceFirst('Exception: ', ''),
          ),
          backgroundColor: red,
          duration: const Duration(seconds: 5),
        ),
      );
    } finally {
      if (mounted) {
        setState(() {
          chargement = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: cream,
      appBar: AppBar(
        backgroundColor: cream,
        foregroundColor: red,
        elevation: 0,
        title: const Text(
          'Confirmation de commande',
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
      ),
      body: chargementPanier
          ? const Center(
              child: CircularProgressIndicator(color: red),
            )
          : erreurPanier != null
              ? _buildErreurPanier()
              : articles.isEmpty
                  ? _buildPanierVide()
                  : _buildContenu(),
    );
  }

  Widget _buildErreurPanier() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.error_outline,
              color: red,
              size: 55,
            ),
            const SizedBox(height: 15),
            Text(
              erreurPanier!,
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 15),
            ElevatedButton(
              onPressed: chargerPanier,
              style: ElevatedButton.styleFrom(
                backgroundColor: red,
                foregroundColor: Colors.white,
              ),
              child: const Text('Réessayer'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPanierVide() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.shopping_cart_outlined,
              color: red,
              size: 65,
            ),
            const SizedBox(height: 15),
            const Text(
              'Votre panier est vide.',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 10),
            const Text(
              'Ajoutez des pizzas avant de confirmer votre commande.',
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 20),
            ElevatedButton(
              onPressed: () => Navigator.pop(context),
              style: ElevatedButton.styleFrom(
                backgroundColor: red,
                foregroundColor: Colors.white,
              ),
              child: const Text('Retour'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildContenu() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Form(
        key: _formKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Récapitulatif de votre commande',
              style: TextStyle(
                fontSize: 22,
                fontWeight: FontWeight.bold,
                color: red,
              ),
            ),

            const SizedBox(height: 15),

            // Liste réelle des articles du panier
            ...articles.map((article) {
              return _buildArticleCard(article);
            }),

            const SizedBox(height: 25),

            const Text(
              'Mode de réception',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
                color: red,
              ),
            ),

            const SizedBox(height: 12),

            Row(
              children: [
                Expanded(
                  child: _modeCard(
                    value: 'LIVRAISON',
                    title: 'Livraison',
                    icon: Icons.delivery_dining,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _modeCard(
                    value: 'EMPORTER',
                    title: 'À emporter',
                    icon: Icons.shopping_bag,
                  ),
                ),
              ],
            ),

            const SizedBox(height: 20),

            if (methode == 'LIVRAISON') ...[
              const Text(
                'Informations de livraison',
                style: TextStyle(
                  fontSize: 19,
                  fontWeight: FontWeight.bold,
                  color: red,
                ),
              ),

              const SizedBox(height: 12),

              _buildField(
                controller: adresseController,
                label: 'Adresse de livraison',
                icon: Icons.location_on,
                hint: 'Exemple : Rue Habib Bourguiba',
              ),

              const SizedBox(height: 12),

              _buildField(
                controller: villeController,
                label: 'Ville',
                icon: Icons.location_city,
                hint: 'Exemple : Bizerte',
              ),

              const SizedBox(height: 12),

              _buildField(
                controller: telephoneController,
                label: 'Téléphone',
                icon: Icons.phone,
                hint: '8 chiffres',
                isPhone: true,
              ),
            ] else ...[
              Card(
                color: Colors.white,
                child: const ListTile(
                  leading: Icon(
                    Icons.store,
                    color: orange,
                    size: 30,
                  ),
                  title: Text(
                    'Récupération au restaurant',
                    style: TextStyle(fontWeight: FontWeight.bold),
                  ),
                  subtitle: Text(
                    'Vous récupérerez votre commande au restaurant.',
                  ),
                ),
              ),
            ],

            const SizedBox(height: 25),

            // Total calculé automatiquement
            Card(
              color: red,
              child: Padding(
                padding: const EdgeInsets.all(18),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'Total à payer',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 17,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    Text(
                      '${total.toStringAsFixed(3)} TND',
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
            ),

            const SizedBox(height: 25),

            SizedBox(
              width: double.infinity,
              height: 52,
              child: ElevatedButton(
                onPressed: chargement ? null : confirmerCommande,
                style: ElevatedButton.styleFrom(
                  backgroundColor: red,
                  foregroundColor: Colors.white,
                  disabledBackgroundColor: Colors.grey,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(10),
                  ),
                ),
                child: chargement
                    ? const SizedBox(
                        height: 24,
                        width: 24,
                        child: CircularProgressIndicator(
                          color: Colors.white,
                          strokeWidth: 2,
                        ),
                      )
                    : const Text(
                        'Confirmer ma commande',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
              ),
            ),

            const SizedBox(height: 15),
          ],
        ),
      ),
    );
  }

  Widget _buildArticleCard(dynamic article) {
    final String nomPizza =
        article['nomPizza']?.toString() ?? 'Pizza';

    final String taille =
        article['nomTaille']?.toString() ?? '';

    final String pate =
        article['nomPate']?.toString() ?? '';

    final List<dynamic> garnitures =
        article['garnitures'] is List
            ? article['garnitures']
            : [];

    final int quantite =
        (article['quantite'] as num?)?.toInt() ?? 0;

    final double prixUnitaire =
        (article['prixUnitaire'] as num?)?.toDouble() ?? 0;

    final double sousTotal =
        (article['sousTotal'] as num?)?.toDouble() ?? 0;

    return Card(
      color: Colors.white,
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              nomPizza,
              style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
                color: red,
              ),
            ),

            const SizedBox(height: 10),

            _infoRow('Taille', taille),
            _infoRow('Pâte', pate),
            _infoRow('Quantité', '$quantite'),
            _infoRow(
              'Prix unitaire',
              '${prixUnitaire.toStringAsFixed(3)} TND',
            ),

            if (garnitures.isNotEmpty) ...[
              const Divider(),
              const Text(
                'Garnitures :',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 5),
              Text(garnitures.join(', ')),
            ],

            const Divider(),

            _infoRow(
              'Sous-total',
              '${sousTotal.toStringAsFixed(3)} TND',
            ),
          ],
        ),
      ),
    );
  }

  Widget _modeCard({
    required String value,
    required String title,
    required IconData icon,
  }) {
    final selected = methode == value;

    return InkWell(
      onTap: chargement
          ? null
          : () {
              setState(() {
                methode = value;
              });
            },
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.symmetric(
          vertical: 18,
          horizontal: 8,
        ),
        decoration: BoxDecoration(
          color: selected
              ? red.withValues(alpha: 0.08)
              : Colors.white,
          border: Border.all(
            color: selected ? red : Colors.grey.shade300,
            width: selected ? 2 : 1,
          ),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Column(
          children: [
            Icon(
              icon,
              color: selected ? red : Colors.grey,
              size: 30,
            ),
            const SizedBox(height: 8),
            Text(
              title,
              style: TextStyle(
                fontWeight: FontWeight.bold,
                color: selected ? red : Colors.black87,
              ),
            ),
            if (selected)
              const Icon(
                Icons.check_circle,
                color: red,
                size: 18,
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildField({
    required TextEditingController controller,
    required String label,
    required IconData icon,
    required String hint,
    bool isPhone = false,
  }) {
    return TextFormField(
      controller: controller,
      keyboardType: isPhone
          ? TextInputType.phone
          : TextInputType.text,
      maxLength: isPhone ? 8 : null,
      decoration: InputDecoration(
        labelText: label,
        hintText: hint,
        prefixIcon: Icon(icon, color: red),
        counterText: '',
        filled: true,
        fillColor: Colors.white,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(
            color: red,
            width: 2,
          ),
        ),
      ),
      validator: (value) {
        if (value == null || value.trim().isEmpty) {
          return 'Ce champ est obligatoire';
        }

        if (isPhone &&
            !RegExp(r'^[0-9]{8}$').hasMatch(value.trim())) {
          return 'Le téléphone doit contenir 8 chiffres';
        }

        return null;
      },
    );
  }

  Widget _infoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label),
          Flexible(
            child: Text(
              value,
              textAlign: TextAlign.end,
              style: const TextStyle(
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
        ],
      ),
    );
  }
}