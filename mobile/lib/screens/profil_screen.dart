
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import 'connexion_screen.dart';

class ProfilScreen extends StatefulWidget {
  const ProfilScreen({super.key});

  @override
  State<ProfilScreen> createState() => _ProfilScreenState();
}

class _ProfilScreenState extends State<ProfilScreen> {
  static const Color rouge = Color(0xFFD62828);
  static const Color orange = Color(0xFFF4A300);
  static const Color creme = Color(0xFFFFF8F0);
  static const Color texte = Color(0xFF2B2B2B);
  static const Color bordure = Color(0xFFE5DDD3);

  static const String urlProfil =
      'http://10.0.2.2:8080/api/auth/profil';

  final _formKey = GlobalKey<FormState>();

  final Map<String, TextEditingController> _controllers = {
    'nom': TextEditingController(),
    'prenom': TextEditingController(),
    'email': TextEditingController(),
    'telephone': TextEditingController(),
    'adresse': TextEditingController(),
    'ville': TextEditingController(),
  };

  Map<String, dynamic> _profil = {};

  bool _chargement = true;
  bool _enregistrement = false;
  bool _modeModification = false;

  String _message = '';
  bool _messageSucces = false;

  @override
  void initState() {
    super.initState();
    _chargerProfil();
  }

  @override
  void dispose() {
    for (final controller in _controllers.values) {
      controller.dispose();
    }
    super.dispose();
  }

  // Récupération du token
  Future<String?> _recupererToken() async {
    final preferences = await SharedPreferences.getInstance();
    return preferences.getString('token');
  }

  // Gestion de l'expiration de la session
  Future<void> _gererSessionExpiree() async {
    final preferences = await SharedPreferences.getInstance();

    await preferences.remove('token');
    await preferences.remove('role');

    if (!mounted) return;

    Navigator.pushAndRemoveUntil(
      context,
      MaterialPageRoute(
        builder: (context) => const ConnexionScreen(),
      ),
      (route) => false,
    );

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text(
          'Votre session a expiré. Veuillez vous reconnecter.',
        ),
        backgroundColor: rouge,
      ),
    );
  }

  // Affichage des informations dans les champs
  void _remplirFormulaire(Map<String, dynamic> donnees) {
    _profil = donnees;

    for (final key in _controllers.keys) {
      _controllers[key]!.text = donnees[key]?.toString() ?? '';
    }
  }

  // Chargement du profil depuis le backend
  Future<void> _chargerProfil() async {
    setState(() {
      _chargement = true;
      _message = '';
    });

    final token = await _recupererToken();

    if (token == null || token.isEmpty) {
      await _gererSessionExpiree();
      return;
    }

    try {
      final response = await http.get(
        Uri.parse(urlProfil),
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
      );

      if (response.statusCode == 401) {
        await _gererSessionExpiree();
        return;
      }

      if (response.statusCode != 200) {
        throw Exception(
          'Impossible de récupérer votre profil.',
        );
      }

      final donnees = jsonDecode(
        utf8.decode(response.bodyBytes),
      );

      if (donnees is! Map<String, dynamic>) {
        throw Exception('Les données du profil sont invalides.');
      }

      if (!mounted) return;

      setState(() {
        _remplirFormulaire(donnees);
      });
    } catch (e) {
      if (!mounted) return;

      setState(() {
        _message = e.toString().replaceFirst('Exception: ', '');
        _messageSucces = false;
      });
    } finally {
      if (mounted) {
        setState(() {
          _chargement = false;
        });
      }
    }
  }

  // Activation du mode modification
  void _modifierProfil() {
    setState(() {
      for (final key in _controllers.keys) {
        _controllers[key]!.text =
            _profil[key]?.toString() ?? '';
      }

      _modeModification = true;
      _message = '';
    });
  }

  // Annulation des modifications
  void _annulerModification() {
    setState(() {
      for (final key in _controllers.keys) {
        _controllers[key]!.text =
            _profil[key]?.toString() ?? '';
      }

      _modeModification = false;
      _message = '';
    });
  }

  // Enregistrement du profil
  Future<void> _enregistrerProfil() async {
    if (!_formKey.currentState!.validate()) return;

    final token = await _recupererToken();

    if (token == null || token.isEmpty) {
      await _gererSessionExpiree();
      return;
    }

    final telephone = _controllers['telephone']!.text.trim();

    final profilModifie = {
      'nom': _controllers['nom']!.text.trim(),
      'prenom': _controllers['prenom']!.text.trim(),
      'telephone': telephone,
      'adresse': _controllers['adresse']!.text.trim(),
      'ville': _controllers['ville']!.text.trim(),
    };

    setState(() {
      _enregistrement = true;
      _message = '';
    });

    try {
      final response = await http.put(
        Uri.parse(urlProfil),
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
        body: jsonEncode(profilModifie),
      );

      if (response.statusCode == 401) {
        await _gererSessionExpiree();
        return;
      }

      if (response.statusCode != 200) {
        final erreur = utf8.decode(response.bodyBytes);

        throw Exception(
          erreur.isNotEmpty
              ? erreur
              : 'Erreur lors de la modification du profil.',
        );
      }

      final donnees = jsonDecode(
        utf8.decode(response.bodyBytes),
      );

      if (donnees is! Map<String, dynamic>) {
        throw Exception('Réponse invalide du serveur.');
      }

      if (!mounted) return;

      setState(() {
        _remplirFormulaire(donnees);
        _modeModification = false;
        _message = 'Votre profil a été modifié avec succès !';
        _messageSucces = true;
      });
    } catch (e) {
      if (!mounted) return;

      setState(() {
        _message = e.toString().replaceFirst('Exception: ', '');
        _messageSucces = false;
      });
    } finally {
      if (mounted) {
        setState(() {
          _enregistrement = false;
        });
      }
    }
  }

  // Champ d'information
  Widget _champInformation({
    required String label,
    required String cle,
    required IconData icone,
    String? hint,
    TextInputType type = TextInputType.text,
  }) {
    final controller = _controllers[cle]!;

    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: const Color(0xFFFFFAF5),
        border: Border.all(color: bordure),
        borderRadius: BorderRadius.circular(11),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icone, color: orange, size: 18),
              const SizedBox(width: 7),
              Expanded(
                child: Text(
                  label,
                  style: const TextStyle(
                    color: Colors.black54,
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),

          if (_modeModification && cle != 'email')
            TextFormField(
              controller: controller,
              keyboardType: type,
              maxLength: cle == 'telephone' ? 8 : null,
              decoration: InputDecoration(
                hintText: hint,
                counterText: '',
                filled: true,
                fillColor: Colors.white,
                contentPadding: const EdgeInsets.symmetric(
                  horizontal: 11,
                  vertical: 12,
                ),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(8),
                  borderSide: const BorderSide(color: bordure),
                ),
                focusedBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(8),
                  borderSide: const BorderSide(
                    color: orange,
                    width: 1.5,
                  ),
                ),
              ),
              validator: (value) {
                final valeur = value?.trim() ?? '';

                if (cle == 'nom' && valeur.isEmpty) {
                  return 'Veuillez saisir votre nom.';
                }

                if (cle == 'prenom' && valeur.isEmpty) {
                  return 'Veuillez saisir votre prénom.';
                }

                if (cle == 'telephone' &&
                    valeur.isNotEmpty &&
                    !RegExp(r'^\d{8}$').hasMatch(valeur)) {
                  return 'Le téléphone doit contenir 8 chiffres.';
                }

                return null;
              },
            )
          else
            Text(
              controller.text.isEmpty ? '—' : controller.text,
              style: const TextStyle(
                color: texte,
                fontSize: 15,
                fontWeight: FontWeight.w500,
              ),
            ),
        ],
      ),
    );
  }

  // Carte de bienvenue
  Widget _carteBienvenue() {
    return Container(
      width: double.infinity,
      constraints: const BoxConstraints(minHeight: 350),
      padding: const EdgeInsets.all(28),
      decoration: BoxDecoration(
        color: rouge,
        borderRadius: BorderRadius.circular(18),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.12),
            blurRadius: 12,
            offset: const Offset(0, 5),
          ),
        ],
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Text(
            "Pizza Pete's",
            textAlign: TextAlign.center,
            style: TextStyle(
              color: Colors.white,
              fontSize: 29,
              fontWeight: FontWeight.w800,
              letterSpacing: 1,
            ),
          ),
          const SizedBox(height: 17),

          Container(
            width: 90,
            height: 5,
            decoration: BoxDecoration(
              color: orange,
              borderRadius: BorderRadius.circular(10),
            ),
          ),
          const SizedBox(height: 30),

          const Text(
            'Bienvenue !',
            style: TextStyle(
              color: Colors.white,
              fontSize: 27,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 10),

          const Text(
            'Mon espace client',
            style: TextStyle(
              color: Color(0xFFFFD27A),
              fontSize: 20,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 18),

          const Text(
            'Ravis de vous retrouver chez Pizza Pete\'s. '
            'Consultez vos informations personnelles '
            'et gardez votre profil à jour.',
            textAlign: TextAlign.center,
            style: TextStyle(
              color: Color(0xFFFFE8E8),
              fontSize: 14,
              height: 1.8,
            ),
          ),
          const SizedBox(height: 25),

          Container(
            padding: const EdgeInsets.symmetric(
              horizontal: 28,
              vertical: 9,
            ),
            decoration: BoxDecoration(
              color: orange,
              borderRadius: BorderRadius.circular(20),
            ),
            child: const Text(
              'Client',
              style: TextStyle(
                color: texte,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
        ],
      ),
    );
  }

  // Carte des informations personnelles
  Widget _carteInformations() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.07),
            blurRadius: 12,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Wrap(
            alignment: WrapAlignment.spaceBetween,
            crossAxisAlignment: WrapCrossAlignment.center,
            spacing: 12,
            runSpacing: 12,
            children: [
              const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Informations personnelles',
                    style: TextStyle(
                      color: rouge,
                      fontSize: 21,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  SizedBox(height: 7),
                  Text(
                    'Consultez et gérez les informations de votre compte.',
                    style: TextStyle(
                      color: Colors.black54,
                      fontSize: 13,
                    ),
                  ),
                ],
              ),

              if (!_modeModification && !_chargement)
                ElevatedButton.icon(
                  onPressed: _modifierProfil,
                  icon: const Icon(Icons.edit, size: 17),
                  label: const Text('Modifier'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: rouge,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 15,
                      vertical: 12,
                    ),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(25),
                    ),
                  ),
                ),
            ],
          ),

          const SizedBox(height: 25),

          if (_chargement)
            const Center(
              child: Padding(
                padding: EdgeInsets.all(30),
                child: CircularProgressIndicator(color: rouge),
              ),
            )
          else if (_message.isNotEmpty &&
              _profil.isEmpty)
            Center(
              child: Column(
                children: [
                  Text(
                    _message,
                    textAlign: TextAlign.center,
                    style: const TextStyle(color: rouge),
                  ),
                  const SizedBox(height: 12),
                  ElevatedButton(
                    onPressed: _chargerProfil,
                    child: const Text('Réessayer'),
                  ),
                ],
              ),
            )
          else
            Form(
              key: _formKey,
              child: LayoutBuilder(
                builder: (context, constraints) {
                  final deuxColonnes = constraints.maxWidth >= 480;

                  final champs = [
                    _champInformation(
                      label: 'Nom',
                      cle: 'nom',
                      icone: Icons.person_outline,
                      hint: 'Entrez votre nom',
                    ),
                    _champInformation(
                      label: 'Prénom',
                      cle: 'prenom',
                      icone: Icons.person,
                      hint: 'Entrez votre prénom',
                    ),
                    _champInformation(
                      label: 'Adresse e-mail',
                      cle: 'email',
                      icone: Icons.email_outlined,
                    ),
                    _champInformation(
                      label: 'Téléphone',
                      cle: 'telephone',
                      icone: Icons.phone_outlined,
                      hint: 'Entrez votre téléphone',
                      type: TextInputType.phone,
                    ),
                    _champInformation(
                      label: 'Adresse',
                      cle: 'adresse',
                      icone: Icons.location_on_outlined,
                      hint: 'Entrez votre adresse',
                    ),
                    _champInformation(
                      label: 'Ville',
                      cle: 'ville',
                      icone: Icons.location_city,
                      hint: 'Entrez votre ville',
                    ),
                  ];

                  return Wrap(
                    spacing: 14,
                    runSpacing: 14,
                    children: champs.map((champ) {
                      return SizedBox(
                        width: deuxColonnes
                            ? (constraints.maxWidth - 14) / 2
                            : constraints.maxWidth,
                        child: champ,
                      );
                    }).toList(),
                  );
                },
              ),
            ),

          if (_modeModification && !_chargement) ...[
            const SizedBox(height: 22),
            Wrap(
              spacing: 12,
              runSpacing: 12,
              children: [
                ElevatedButton.icon(
                  onPressed: _enregistrement
                      ? null
                      : _enregistrerProfil,
                  icon: _enregistrement
                      ? const SizedBox(
                          height: 17,
                          width: 17,
                          child: CircularProgressIndicator(
                            color: Colors.white,
                            strokeWidth: 2,
                          ),
                        )
                      : const Icon(Icons.save_outlined),
                  label: Text(
                    _enregistrement
                        ? 'Enregistrement...'
                        : 'Enregistrer',
                  ),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: rouge,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 22,
                      vertical: 13,
                    ),
                  ),
                ),
                OutlinedButton.icon(
                  onPressed: _enregistrement
                      ? null
                      : _annulerModification,
                  icon: const Icon(Icons.close),
                  label: const Text('Annuler'),
                  style: OutlinedButton.styleFrom(
                    foregroundColor: texte,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 22,
                      vertical: 13,
                    ),
                  ),
                ),
              ],
            ),
          ],

          const SizedBox(height: 22),

          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: const Color(0xFFFFF8E8),
              borderRadius: BorderRadius.circular(10),
            ),
            child: const Text(
              'Vos informations personnelles sont associées '
              'à votre compte client Pizza Pete\'s.',
              style: TextStyle(
                color: Color(0xFF76551C),
                fontSize: 13,
                height: 1.6,
              ),
            ),
          ),

          if (_message.isNotEmpty &&
              (_profil.isNotEmpty || _modeModification)) ...[
            const SizedBox(height: 14),
            Text(
              _message,
              style: TextStyle(
                color: _messageSucces ? Colors.green : rouge,
                fontWeight: FontWeight.w600,
                fontSize: 13,
              ),
            ),
          ],
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: creme,
      appBar: AppBar(
        backgroundColor: creme,
        foregroundColor: rouge,
        elevation: 0,
        title: const Text(
          'Mon compte',
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
      ),
      body: SafeArea(
        child: RefreshIndicator(
          color: rouge,
          onRefresh: _chargerProfil,
          child: SingleChildScrollView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.symmetric(
              horizontal: 18,
              vertical: 20,
            ),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 1100),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // En-tête
                    Container(
                      padding: const EdgeInsets.only(bottom: 20),
                      decoration: const BoxDecoration(
                        border: Border(
                          bottom: BorderSide(color: bordure),
                        ),
                      ),
                      child: Row(
                        children: [
                          Image.asset(
                            'assets/Logo.jpg',
                            width: 110,
                            height: 75,
                            fit: BoxFit.contain,
                          ),
                          const SizedBox(width: 12),
                          const Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Une envie ? Une pizza !',
                                  style: TextStyle(
                                    color: rouge,
                                    fontSize: 16,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                                SizedBox(height: 5),
                                Text(
                                  'Pizza Pete\'s, votre rendez-vous gourmand',
                                  style: TextStyle(
                                    color: texte,
                                    fontSize: 12,
                                  ),
                                ),
                                SizedBox(height: 4),
                                Text(
                                  'Espace client',
                                  style: TextStyle(
                                    color: Colors.black54,
                                    fontSize: 11,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),

                    const SizedBox(height: 30),

                    const Text(
                      'ESPACE CLIENT',
                      style: TextStyle(
                        color: orange,
                        fontWeight: FontWeight.bold,
                        fontSize: 13,
                        letterSpacing: 2,
                      ),
                    ),
                    const SizedBox(height: 8),

                    const Text(
                      'Mon profil',
                      style: TextStyle(
                        color: rouge,
                        fontSize: 32,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 8),

                    const Text(
                      'Retrouvez et consultez vos informations personnelles.',
                      style: TextStyle(
                        color: Colors.black54,
                        fontSize: 14,
                      ),
                    ),

                    const SizedBox(height: 25),

                    LayoutBuilder(
                      builder: (context, constraints) {
                        if (constraints.maxWidth >= 750) {
                          return Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Expanded(
                                flex: 4,
                                child: _carteBienvenue(),
                              ),
                              const SizedBox(width: 20),
                              Expanded(
                                flex: 7,
                                child: _carteInformations(),
                              ),
                            ],
                          );
                        }

                        return Column(
                          children: [
                            _carteBienvenue(),
                            const SizedBox(height: 18),
                            _carteInformations(),
                          ],
                        );
                      },
                    ),

                    const SizedBox(height: 35),

                    const Center(
                      child: Text(
                        'Pizza Pete\'s - Tous droits réservés',
                        style: TextStyle(
                          color: Colors.black54,
                          fontSize: 12,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
