
import 'package:flutter/material.dart';
import '../services/auth_service.dart';

class InscriptionScreen extends StatefulWidget {
  const InscriptionScreen({super.key});

  @override
  State<InscriptionScreen> createState() => _InscriptionScreenState();
}

class _InscriptionScreenState extends State<InscriptionScreen> {
  final _formKey = GlobalKey<FormState>();

  final _nomController = TextEditingController();
  final _prenomController = TextEditingController();
  final _adresseController = TextEditingController();
  final _villeController = TextEditingController();
  final _telephoneController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _confirmationController = TextEditingController();

  final AuthService _authService = AuthService();

  bool _obscurePassword = true;
  bool _obscureConfirmation = true;
  bool _loading = false;

  static const Color rouge = Color(0xFFD62828);
  static const Color orange = Color(0xFFF4A300);
  static const Color creme = Color(0xFFFFF8F0);
  static const Color texte = Color(0xFF2B2B2B);

  bool get _passwordLong => _passwordController.text.length >= 8;
  bool get _passwordLettre =>
      RegExp(r'[a-zA-Z]').hasMatch(_passwordController.text);
  bool get _passwordChiffre =>
      RegExp(r'[0-9]').hasMatch(_passwordController.text);

  @override
  void dispose() {
    _nomController.dispose();
    _prenomController.dispose();
    _adresseController.dispose();
    _villeController.dispose();
    _telephoneController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    _confirmationController.dispose();
    super.dispose();
  }

  InputDecoration _decoration(String label, IconData icon) {
    return InputDecoration(
      labelText: label,
      prefixIcon: Icon(icon, color: rouge),
      filled: true,
      fillColor: Colors.white,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide.none,
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: Colors.grey.shade300),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: rouge, width: 1.5),
      ),
      errorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: rouge),
      ),
    );
  }

  Widget _champ({
    required String label,
    required IconData icon,
    required TextEditingController controller,
    TextInputType keyboardType = TextInputType.text,
    String? Function(String?)? validator,
  }) {
    return TextFormField(
      controller: controller,
      keyboardType: keyboardType,
      decoration: _decoration(label, icon),
      validator: validator ??
          (value) {
            if (value == null || value.trim().isEmpty) {
              return 'Ce champ est obligatoire.';
            }
            return null;
          },
    );
  }

  Widget _regle(String label, bool valide) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 5),
      child: Row(
        children: [
          Icon(
            valide ? Icons.check_circle : Icons.circle_outlined,
            size: 17,
            color: valide ? Colors.green : Colors.grey,
          ),
          const SizedBox(width: 8),
          Text(
            label,
            style: TextStyle(
              color: valide ? Colors.green.shade700 : Colors.grey.shade700,
              fontSize: 13,
            ),
          ),
        ],
      ),
    );
  }

  Future<void> _inscrire() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() {
      _loading = true;
    });

    final telephone = _telephoneController.text
        .replaceAll(RegExp(r'[\s.-]'), '');

    final resultat = await _authService.inscrire(
      nom: _nomController.text,
      prenom: _prenomController.text,
      email: _emailController.text,
      password: _passwordController.text,
      adresse: _adresseController.text,
      ville: _villeController.text,
      telephone: telephone,
    );

    if (!mounted) return;

    setState(() {
      _loading = false;
    });

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(resultat.message),
        backgroundColor: resultat.success ? Colors.green : rouge,
      ),
    );

    if (resultat.success) {
      _formKey.currentState!.reset();

      _nomController.clear();
      _prenomController.clear();
      _adresseController.clear();
      _villeController.clear();
      _telephoneController.clear();
      _emailController.clear();
      _passwordController.clear();
      _confirmationController.clear();

      setState(() {});
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: creme,
      appBar: AppBar(
        backgroundColor: rouge,
        foregroundColor: Colors.white,
        title: const Text(
          "Créer un compte",
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
        centerTitle: true,
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 550),
              child: Card(
                color: Colors.white,
                elevation: 4,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Padding(
                  padding: const EdgeInsets.all(22),
                  child: Form(
                    key: _formKey,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        const Icon(
                          Icons.local_pizza,
                          color: rouge,
                          size: 55,
                        ),
                        const SizedBox(height: 10),
                        const Text(
                          "Bienvenue chez Pizza Pete's !",
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            fontSize: 21,
                            fontWeight: FontWeight.bold,
                            color: texte,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          "Rejoignez-nous et profitez de nos délicieuses pizzas !",
                          textAlign: TextAlign.center,
                          style: TextStyle(color: Colors.grey.shade600),
                        ),
                        const SizedBox(height: 25),

                        _champ(
                          label: "Nom",
                          icon: Icons.person_outline,
                          controller: _nomController,
                        ),
                        const SizedBox(height: 15),

                        _champ(
                          label: "Prénom",
                          icon: Icons.person,
                          controller: _prenomController,
                        ),
                        const SizedBox(height: 15),

                        _champ(
                          label: "Adresse",
                          icon: Icons.home_outlined,
                          controller: _adresseController,
                          validator: (_) => null,
                        ),
                        const SizedBox(height: 15),

                        DropdownButtonFormField<String>(
                          decoration: _decoration(
                            "Ville",
                            Icons.location_city,
                          ),
                          items: const [
                            "Tunis",
                            "Ariana",
                            "Bizerte",
                            "Sfax",
                            "Sousse",
                            "Nabeul",
                            "Monastir",
                          ].map((ville) {
                            return DropdownMenuItem(
                              value: ville,
                              child: Text(ville),
                            );
                          }).toList(),
                          onChanged: (value) {
                            _villeController.text = value ?? '';
                          },
                          validator: (value) {
                            if (value == null || value.isEmpty) {
                              return "Veuillez choisir une ville.";
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 15),

                        _champ(
                          label: "Téléphone",
                          icon: Icons.phone_outlined,
                          controller: _telephoneController,
                          keyboardType: TextInputType.phone,
                          validator: (value) {
                            if (value == null || value.trim().isEmpty) {
                              return "Le téléphone est obligatoire.";
                            }

                            final numero =
                                value.replaceAll(RegExp(r'[\s.-]'), '');

                            if (!RegExp(r'^(?:\+216)?[0-9]{8}$')
                                .hasMatch(numero)) {
                              return "Numéro tunisien invalide (8 chiffres).";
                            }

                            return null;
                          },
                        ),
                        const SizedBox(height: 15),

                        _champ(
                          label: "Adresse e-mail",
                          icon: Icons.email_outlined,
                          controller: _emailController,
                          keyboardType: TextInputType.emailAddress,
                          validator: (value) {
                            if (value == null || value.trim().isEmpty) {
                              return "L'e-mail est obligatoire.";
                            }

                            if (!RegExp(
                              r'^[^@\s]+@[^@\s]+\.[^@\s]+$',
                            ).hasMatch(value.trim())) {
                              return "Adresse e-mail invalide.";
                            }

                            return null;
                          },
                        ),
                        const SizedBox(height: 15),

                        TextFormField(
                          controller: _passwordController,
                          obscureText: _obscurePassword,
                          onChanged: (_) => setState(() {}),
                          decoration: _decoration(
                            "Mot de passe",
                            Icons.lock_outline,
                          ).copyWith(
                            suffixIcon: IconButton(
                              icon: Icon(
                                _obscurePassword
                                    ? Icons.visibility_off
                                    : Icons.visibility,
                                color: rouge,
                              ),
                              onPressed: () {
                                setState(() {
                                  _obscurePassword = !_obscurePassword;
                                });
                              },
                            ),
                          ),
                          validator: (value) {
                            if (value == null || value.isEmpty) {
                              return "Le mot de passe est obligatoire.";
                            }
                            if (value.length < 8) {
                              return "8 caractères minimum.";
                            }
                            if (!RegExp(r'[a-zA-Z]').hasMatch(value)) {
                              return "Ajoutez au moins une lettre.";
                            }
                            if (!RegExp(r'[0-9]').hasMatch(value)) {
                              return "Ajoutez au moins un chiffre.";
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 12),

                        _regle("8 caractères minimum", _passwordLong),
                        _regle("Au moins une lettre", _passwordLettre),
                        _regle("Au moins un chiffre", _passwordChiffre),

                        const SizedBox(height: 15),

                        TextFormField(
                          controller: _confirmationController,
                          obscureText: _obscureConfirmation,
                          decoration: _decoration(
                            "Confirmer le mot de passe",
                            Icons.lock,
                          ).copyWith(
                            suffixIcon: IconButton(
                              icon: Icon(
                                _obscureConfirmation
                                    ? Icons.visibility_off
                                    : Icons.visibility,
                                color: rouge,
                              ),
                              onPressed: () {
                                setState(() {
                                  _obscureConfirmation =
                                      !_obscureConfirmation;
                                });
                              },
                            ),
                          ),
                          validator: (value) {
                            if (value == null || value.isEmpty) {
                              return "Veuillez confirmer le mot de passe.";
                            }
                            if (value != _passwordController.text) {
                              return "Les mots de passe ne correspondent pas.";
                            }
                            return null;
                          },
                        ),

                        const SizedBox(height: 25),

                        SizedBox(
                          height: 52,
                          child: ElevatedButton(
                            onPressed: _loading ? null : _inscrire,
                            style: ElevatedButton.styleFrom(
                              backgroundColor: rouge,
                              foregroundColor: Colors.white,
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(12),
                              ),
                            ),
                            child: _loading
                                ? const SizedBox(
                                    height: 23,
                                    width: 23,
                                    child: CircularProgressIndicator(
                                      color: Colors.white,
                                      strokeWidth: 2,
                                    ),
                                  )
                                : const Text(
                                    "Créer mon compte",
                                    style: TextStyle(
                                      fontSize: 16,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                          ),
                        ),

                        const SizedBox(height: 15),

                        TextButton(
                          onPressed: () => Navigator.pop(context),
                          child: const Text(
                            "Retour",
                            style: TextStyle(color: rouge),
                          ),
                        ),

                        const SizedBox(height: 5),
                        const Text(
                          "Le goût du bonheur !",
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            color: orange,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
