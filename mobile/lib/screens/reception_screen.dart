import 'package:flutter/material.dart';

class ReceptionScreen extends StatefulWidget {
  const ReceptionScreen({super.key});

  @override
  State<ReceptionScreen> createState() => _ReceptionScreenState();
}

class _ReceptionScreenState extends State<ReceptionScreen> {
  static const Color rouge = Color(0xFFD62828);
  static const Color creme = Color(0xFFFFF8F0);

  final _formKey = GlobalKey<FormState>();

  final TextEditingController _adresseController =
      TextEditingController();
  final TextEditingController _villeController =
      TextEditingController();
  final TextEditingController _telephoneController =
      TextEditingController();

  String _methode = 'LIVRAISON';

  @override
  void dispose() {
    _adresseController.dispose();
    _villeController.dispose();
    _telephoneController.dispose();
    super.dispose();
  }

  void _continuer() {
    if (_methode == 'LIVRAISON' &&
        !_formKey.currentState!.validate()) {
      return;
    }

    final informationsReception = {
      'methode': _methode,
      'adresseLivraison': _methode == 'LIVRAISON'
          ? _adresseController.text.trim()
          : null,
      'villeLivraison': _methode == 'LIVRAISON'
          ? _villeController.text.trim()
          : null,
      'telephoneLivraison': _methode == 'LIVRAISON'
          ? _telephoneController.text.trim()
          : null,
    };

    Navigator.pop(context, informationsReception);
  }

  Widget _champ({
    required String label,
    required TextEditingController controller,
    required IconData icone,
    TextInputType type = TextInputType.text,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: TextFormField(
        controller: controller,
        keyboardType: type,
        validator: (value) {
          if (value == null || value.trim().isEmpty) {
            return 'Ce champ est obligatoire';
          }
          return null;
        },
        decoration: InputDecoration(
          labelText: label,
          prefixIcon: Icon(icone, color: rouge),
          filled: true,
          fillColor: Colors.white,
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: const BorderSide(color: rouge, width: 2),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: creme,
      appBar: AppBar(
        title: const Text('Mode de réception'),
        backgroundColor: rouge,
        foregroundColor: Colors.white,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Comment souhaitez-vous recevoir votre commande ?',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 20),

              RadioListTile<String>(
                value: 'LIVRAISON',
                groupValue: _methode,
                activeColor: rouge,
                title: const Text('Livraison à domicile'),
                secondary: const Icon(
                  Icons.delivery_dining,
                  color: rouge,
                ),
                onChanged: (value) {
                  setState(() => _methode = value!);
                },
              ),

              RadioListTile<String>(
                value: 'EMPORTER',
                groupValue: _methode,
                activeColor: rouge,
                title: const Text('À emporter'),
                secondary: const Icon(
                  Icons.shopping_bag_outlined,
                  color: rouge,
                ),
                onChanged: (value) {
                  setState(() => _methode = value!);
                },
              ),

              const SizedBox(height: 20),

              if (_methode == 'LIVRAISON') ...[
                const Text(
                  'Adresse de livraison',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    color: rouge,
                  ),
                ),
                const SizedBox(height: 16),

                _champ(
                  label: 'Adresse complète',
                  controller: _adresseController,
                  icone: Icons.location_on_outlined,
                ),

                _champ(
                  label: 'Ville',
                  controller: _villeController,
                  icone: Icons.location_city,
                ),

                _champ(
                  label: 'Téléphone',
                  controller: _telephoneController,
                  icone: Icons.phone,
                  type: TextInputType.phone,
                ),
              ],

              const SizedBox(height: 25),

              SizedBox(
                width: double.infinity,
                child: ElevatedButton.icon(
                  onPressed: _continuer,
                  icon: const Icon(Icons.arrow_forward),
                  label: const Text('Continuer'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: rouge,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}