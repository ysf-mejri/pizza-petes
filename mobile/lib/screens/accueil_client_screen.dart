
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'profil_screen.dart';
import 'panier_screen.dart';

class AccueilClientScreen extends StatelessWidget {
  const AccueilClientScreen({super.key});

  static const Color rouge = Color(0xFFD62828);
  static const Color rougeFonce = Color(0xFFA91D1D);
  static const Color orange = Color(0xFFF4A300);
  static const Color creme = Color(0xFFFFF8F0);

  Future<void> _deconnecter(BuildContext context) async {
    final confirmer = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: const Text(
          'Confirmation',
          style: TextStyle(color: rouge, fontWeight: FontWeight.bold),
        ),
        content: const Text('Voulez-vous vraiment vous déconnecter ?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogContext, false),
            child: const Text('Annuler'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: rouge,
              foregroundColor: Colors.white,
            ),
            onPressed: () => Navigator.pop(dialogContext, true),
            child: const Text('Déconnexion'),
          ),
        ],
      ),
    );

    if (confirmer != true) return;

    final preferences = await SharedPreferences.getInstance();
    await preferences.remove('token');
    await preferences.remove('role');

    if (!context.mounted) return;

    // Retour à la page d'accueil de l'application.
    Navigator.of(context).popUntil((route) => route.isFirst);
  }

  void _ouvrirProfil(BuildContext context) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const ProfilScreen(),
      ),
    );
  }

  void _fonctionnaliteBientotDisponible(BuildContext context) {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Cette fonctionnalité sera bientôt disponible.'),
        backgroundColor: rouge,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: creme,
      body: Stack(
        children: [
          Positioned.fill(
            child: Image.asset(
              'assets/pizza-background.png',
              fit: BoxFit.cover,
            ),
          ),
          Positioned.fill(
            child: Container(
              color: creme.withValues(alpha: 0.86),
            ),
          ),
          SafeArea(
            child: Column(
              children: [
                _construireHeader(context),
                Expanded(
                  child: SingleChildScrollView(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 18,
                      vertical: 15,
                    ),
                    child: Column(
                      children: [
                        Align(
                          alignment: Alignment.centerRight,
                          child: ElevatedButton.icon(
                            onPressed: () => _ouvrirProfil(context),
                            icon: const Icon(Icons.person_outline),
                            label: const Text('Mon profil'),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: orange,
                              foregroundColor: Colors.white,
                              padding: const EdgeInsets.symmetric(
                                horizontal: 18,
                                vertical: 12,
                              ),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(8),
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(height: 22),

                        const Text(
                          "Bienvenue chez Pizza Pete's !",
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            color: rouge,
                            fontSize: 25,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 10),
                        const Text(
                          'Découvrez nos services et composez votre '
                          'expérience pizza selon vos envies.',
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            color: Color(0xFF555555),
                            fontSize: 15,
                            height: 1.5,
                          ),
                        ),
                        const SizedBox(height: 25),

                        _construireSectionServices(context),
                        const SizedBox(height: 20),

                        _construireCarte(
                          icone: Icons.shopping_cart_outlined,
                          titre: 'Mon panier',
                          description:
                              'Retrouvez vos pizzas, gérez votre panier '
                              'et validez votre commande.',
                          onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const PanierScreen())),
                        ),
                        const SizedBox(height: 18),

                        _construireCarte(
                          icone: Icons.inventory_2_outlined,
                          titre: 'Suivi de commande',
                          description:
                              "Suivez l'avancement de votre commande "
                              'et restez informé.',
                          onPressed: null,
                        ),
                        const SizedBox(height: 20),

                        _construireFooter(),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _construireHeader(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(
        horizontal: 15,
        vertical: 10,
      ),
      decoration: const BoxDecoration(
        color: creme,
        border: Border(
          bottom: BorderSide(color: orange, width: 2),
        ),
      ),
      child: Row(
        children: [
          Image.asset(
            'assets/Logo.jpg',
            width: 90,
            height: 55,
            fit: BoxFit.contain,
          ),
          const SizedBox(width: 10),
          const Expanded(
            child: Text(
              'Espace client',
              style: TextStyle(
                color: rouge,
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
          TextButton(
            onPressed: () => _deconnecter(context),
            style: TextButton.styleFrom(
              backgroundColor: rouge,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(
                horizontal: 10,
                vertical: 10,
              ),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(8),
              ),
            ),
            child: const Text(
              'Déconnexion',
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _construireSectionServices(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.96),
        borderRadius: BorderRadius.circular(15),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.10),
            blurRadius: 12,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        children: [
          const Text(
            'Nos services',
            style: TextStyle(
              color: rouge,
              fontSize: 23,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 10),
          const Text(
            'Laissez libre cours à votre créativité et découvrez '
            'toutes les possibilités gourmandes.',
            textAlign: TextAlign.center,
            style: TextStyle(
              color: Color(0xFF666666),
              fontSize: 14,
              height: 1.6,
            ),
          ),
          const SizedBox(height: 20),

          _construireCarte(
            icone: Icons.local_pizza_outlined,
            titre: 'Personnaliser',
            description:
                'Créez votre pizza idéale en choisissant vos '
                'ingrédients préférés.',
            onPressed: () => _fonctionnaliteBientotDisponible(context),
          ),
          const SizedBox(height: 15),

          _construireCarte(
            icone: Icons.favorite_border,
            titre: 'Favoris',
            description: 'Retrouvez facilement vos pizzas préférées.',
            onPressed: null,
          ),
          const SizedBox(height: 15),

          _construireCarte(
            icone: Icons.history,
            titre: 'Historique',
            description:
                'Consultez vos anciennes commandes et retrouvez '
                'vos choix.',
            onPressed: () => _fonctionnaliteBientotDisponible(context),
          ),
          const SizedBox(height: 15),

          _construireCarte(
            icone: Icons.auto_awesome,
            titre: 'Surprise Me!',
            description:
                'Découvrez une pizza surprise et profitez '
                "d'une offre spéciale.",
            onPressed: null,
          ),
        ],
      ),
    );
  }

  Widget _construireCarte({
    required IconData icone,
    required String titre,
    required String description,
    required VoidCallback? onPressed,
  }) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: creme,
        border: Border.all(color: orange, width: 2),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        children: [
          Icon(
            icone,
            color: rouge,
            size: 34,
          ),
          const SizedBox(height: 10),
          Text(
            titre,
            textAlign: TextAlign.center,
            style: const TextStyle(
              color: rouge,
              fontSize: 19,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 10),
          Text(
            description,
            textAlign: TextAlign.center,
            style: const TextStyle(
              color: Color(0xFF666666),
              fontSize: 14,
              height: 1.6,
            ),
          ),
          const SizedBox(height: 15),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: onPressed,
              style: ElevatedButton.styleFrom(
                backgroundColor: rouge,
                foregroundColor: Colors.white,
                disabledBackgroundColor: rouge,
                disabledForegroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 12),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(8),
                ),
              ),
              child: const Text(
                'Accéder',
                style: TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _construireFooter() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(
        horizontal: 15,
        vertical: 20,
      ),
      decoration: BoxDecoration(
        color: rouge,
        borderRadius: BorderRadius.circular(10),
      ),
      child: const Column(
        children: [
          Text(
            "Pizza Pete's — Votre pizza, votre plaisir !",
            textAlign: TextAlign.center,
            style: TextStyle(
              color: Colors.white,
              fontWeight: FontWeight.bold,
            ),
          ),
          SizedBox(height: 8),
          Text(
            "© 2026 Pizza Pete's - Tous droits réservés.",
            textAlign: TextAlign.center,
            style: TextStyle(color: Colors.white, fontSize: 12),
          ),
          SizedBox(height: 8),
          Text(
            'Contact : pizzapetes@gmail.com',
            textAlign: TextAlign.center,
            style: TextStyle(color: Colors.white, fontSize: 13),
          ),
        ],
      ),
    );
  }
}
