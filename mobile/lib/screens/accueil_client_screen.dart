
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'connexion_screen.dart';
import 'profil_screen.dart';
import 'personnaliser_pizza_screen.dart';
import 'menu_screen.dart';
import 'favoris_screen.dart';
import 'historique_commandes_screen.dart';
import 'panier_screen.dart';
import 'suggestions_screen.dart';
import 'suivi_commande_screen.dart';

class AccueilClientScreen extends StatelessWidget {
  const AccueilClientScreen({super.key});

  static const Color rouge = Color(0xFFD62828);
  static const Color rougeFonce = Color(0xFFA91D1D);
  static const Color orange = Color(0xFFF4A300);
  static const Color creme = Color(0xFFFFF8F0);

  Future<void> _deconnecter(BuildContext context) async {
    final confirmer = await showDialog<bool>(
      context: context,
      barrierDismissible: false,
      builder: (dialogContext) => AlertDialog(
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
        ),
        title: const Text(
          'Confirmation',
          style: TextStyle(
            color: rouge,
            fontWeight: FontWeight.bold,
          ),
        ),
        content: const Text(
          'Voulez-vous vraiment vous déconnecter ?',
        ),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(dialogContext, false);
            },
            child: const Text(
              'Annuler',
              style: TextStyle(color: Colors.grey),
            ),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: rouge,
              foregroundColor: Colors.white,
            ),
            onPressed: () {
              Navigator.pop(dialogContext, true);
            },
            child: const Text('Déconnexion'),
          ),
        ],
      ),
    );

    if (confirmer != true || !context.mounted) return;

    try {
      final preferences = await SharedPreferences.getInstance();

      await preferences.remove('token');
      await preferences.remove('role');

      PanierCompteurService.nombreArticles.value = 0;

      if (!context.mounted) return;

      Navigator.of(context).pushAndRemoveUntil(
        MaterialPageRoute(
          builder: (_) => const ConnexionScreen(),
        ),
        (route) => false,
      );
    } catch (e) {
      if (!context.mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            'Erreur lors de la déconnexion : $e',
          ),
          backgroundColor: rougeFonce,
        ),
      );
    }
  }

  void _ouvrirProfil(BuildContext context) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const ProfilScreen(),
      ),
    );
  }

  void _ouvrirCatalogue(BuildContext context) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const MenuScreen(),
      ),
    );
  }

  void _ouvrirFavoris(BuildContext context) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const FavorisScreen(),
      ),
    );
  }

  void _ouvrirHistorique(BuildContext context) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const HistoriqueCommandesScreen(),
      ),
    );
  }

  // Ouvrir l'écran de suivi des commandes.
  void _ouvrirSuiviCommande(BuildContext context) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const SuiviCommandeScreen(),
      ),
    );
  }

  Future<void> _ouvrirPanier(BuildContext context) async {
    await PanierCompteurService.actualiser();

    if (!context.mounted) return;

    await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const PanierScreen(),
      ),
    );

    if (!context.mounted) return;

    await PanierCompteurService.actualiser();
  }

  Future<void> _ouvrirSuggestions(BuildContext context) async {
    final preferences = await SharedPreferences.getInstance();
    final token = preferences.getString('token');

    if (!context.mounted) return;

    if (token == null || token.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text(
            'Veuillez vous reconnecter pour accéder aux suggestions.',
          ),
          backgroundColor: rouge,
        ),
      );
      return;
    }

    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => SuggestionsPage(
          token: token,
          onPersonnaliser: (idPizza, pizzaSurprise) {
            Navigator.push(
              context,
              MaterialPageRoute(
                builder: (context) => PersonnaliserPizzaScreen(
                  idPizzaInitiale: idPizza,
                  pizzaSurprise: pizzaSurprise,
                ),
              ),
            );
          },
        ),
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
              color: creme.withValues(alpha: 0.84),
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
                                horizontal: 22,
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
                        _construireSectionCommandes(context),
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
            errorBuilder: (context, error, stackTrace) {
              return const Icon(
                Icons.local_pizza,
                color: rouge,
                size: 42,
              );
            },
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
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.94),
        borderRadius: BorderRadius.circular(15),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.10),
            blurRadius: 15,
            offset: const Offset(0, 5),
          ),
        ],
      ),
      child: Column(
        children: [
          const Text(
            'Nos services',
            textAlign: TextAlign.center,
            style: TextStyle(
              color: rouge,
              fontSize: 24,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 12),
          const Text(
            'Découvrez notre menu et toutes les possibilités '
            'gourmandes que nous vous proposons.',
            textAlign: TextAlign.center,
            style: TextStyle(
              color: Color(0xFF666666),
              fontSize: 14,
              height: 1.7,
            ),
          ),
          const SizedBox(height: 25),
          _construireGrille(
            context,
            espacement: 15,
            largeurMax: 280,
            cartes: [
              _construireCarte(
                context: context,
                icone: Icons.menu_book_outlined,
                titre: 'Catalogue',
                description:
                    'Découvrez notre menu et choisissez parmi '
                    'nos délicieuses pizzas.',
                onPressed: () => _ouvrirCatalogue(context),
              ),
              _construireCarte(
                context: context,
                icone: Icons.favorite_border,
                titre: 'Favoris',
                description:
                    'Retrouvez facilement vos pizzas préférées.',
                onPressed: () => _ouvrirFavoris(context),
              ),
              _construireCarte(
                context: context,
                icone: Icons.auto_awesome,
                titre: 'Surprise Me!',
                description:
                    'Découvrez une pizza surprise et profitez '
                    "d'une offre spéciale.",
                onPressed: () => _ouvrirSuggestions(context),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _construireSectionCommandes(BuildContext context) {
    return _construireGrille(
      context,
      espacement: 15,
      largeurMax: 380,
      cartes: [
        _construireCarte(
          context: context,
          icone: Icons.shopping_cart_outlined,
          titre: 'Mon panier',
          description:
              'Retrouvez vos pizzas, gérez votre panier '
              'et validez votre commande.',
          onPressed: () => _ouvrirPanier(context),
          carteBlanche: true,
          afficherCompteur: true,
        ),
        _construireCarte(
          context: context,
          icone: Icons.history,
          titre: 'Historique',
          description:
              'Consultez vos anciennes commandes et retrouvez '
              'vos choix.',
          onPressed: () => _ouvrirHistorique(context),
          carteBlanche: true,
        ),
        _construireCarte(
          context: context,
          icone: Icons.inventory_2_outlined,
          titre: 'Suivi de commande',
          description:
              "Suivez l'avancement de votre commande "
              'et restez informé.',
          onPressed: () => _ouvrirSuiviCommande(context),
          carteBlanche: true,
        ),
      ],
    );
  }

  Widget _construireGrille(
    BuildContext context, {
    required List<Widget> cartes,
    required double largeurMax,
    required double espacement,
  }) {
    return LayoutBuilder(
      builder: (context, contraintes) {
        final largeur = contraintes.maxWidth;

        final nombreColonnes = largeur >= largeurMax * 4 + espacement * 3
            ? 4
            : largeur >= largeurMax * 2 + espacement
                ? 2
                : 1;

        final largeurCarte =
            (largeur - espacement * (nombreColonnes - 1)) /
                nombreColonnes;

        return Wrap(
          spacing: espacement,
          runSpacing: espacement,
          children: cartes.map((carte) {
            return SizedBox(
              width: largeurCarte,
              child: carte,
            );
          }).toList(),
        );
      },
    );
  }

  Widget _construireCarte({
    required BuildContext context,
    required IconData icone,
    required String titre,
    required String description,
    required VoidCallback? onPressed,
    bool carteBlanche = false,
    bool afficherCompteur = false,
  }) {
    Widget construireIcone() {
      return Icon(
        icone,
        color: rouge,
        size: 34,
      );
    }

    final Widget iconeWidget = afficherCompteur
        ? ValueListenableBuilder<int>(
            valueListenable: PanierCompteurService.nombreArticles,
            builder: (context, nombre, child) {
              return Stack(
                clipBehavior: Clip.none,
                children: [
                  construireIcone(),
                  if (nombre > 0)
                    Positioned(
                      right: -12,
                      top: -9,
                      child: Container(
                        constraints: const BoxConstraints(
                          minWidth: 20,
                          minHeight: 20,
                        ),
                        padding: const EdgeInsets.all(3),
                        decoration: const BoxDecoration(
                          color: orange,
                          shape: BoxShape.circle,
                        ),
                        child: Text(
                          nombre > 99 ? '99+' : '$nombre',
                          textAlign: TextAlign.center,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 10,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                    ),
                ],
              );
            },
          )
        : construireIcone();

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: carteBlanche ? Colors.white : creme,
        border: carteBlanche
            ? null
            : Border.all(color: orange, width: 2),
        borderRadius: BorderRadius.circular(12),
        boxShadow: carteBlanche
            ? [
                BoxShadow(
                  color: Colors.black.withValues(alpha: 0.10),
                  blurRadius: 12,
                  offset: const Offset(0, 4),
                ),
              ]
            : null,
      ),
      child: Column(
        children: [
          iconeWidget,
          const SizedBox(height: 12),
          Text(
            titre,
            textAlign: TextAlign.center,
            style: const TextStyle(
              color: rouge,
              fontSize: 19,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 12),
          Text(
            description,
            textAlign: TextAlign.center,
            style: const TextStyle(
              color: Color(0xFF666666),
              fontSize: 14,
              height: 1.6,
            ),
          ),
          const SizedBox(height: 20),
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
