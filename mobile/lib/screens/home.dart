
import 'dart:async';
import 'package:flutter/material.dart';

import '../main.dart';
import 'connexion_screen.dart';
import 'inscription_screen.dart';

// Couleur sombre du design de Youssef.
// Elle est définie ici pour ne pas modifier main.dart.
const Color homeDarkBackground = Color(0xFF25201E);

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage>
    with TickerProviderStateMixin {
  final List<String> words = [
    'pizza',
    'margherita',
    '4 fromages',
    'pepperoni',
  ];

  int wordIndex = 0;
  bool showIntro = true;

  late AnimationController introController;
  late AnimationController scooterController;
  late AnimationController floatingController;

  Timer? wordTimer;

  @override
  void initState() {
    super.initState();

    introController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2500),
    );

    scooterController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 10),
    )..repeat();

    floatingController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 3),
    )..repeat(reverse: true);

    introController.forward().then((_) {
      if (mounted) {
        setState(() {
          showIntro = false;
        });
      }
    });

    wordTimer = Timer.periodic(
      const Duration(milliseconds: 2600),
      (_) {
        if (mounted) {
          setState(() {
            wordIndex = (wordIndex + 1) % words.length;
          });
        }
      },
    );
  }

  @override
  void dispose() {
    introController.dispose();
    scooterController.dispose();
    floatingController.dispose();
    wordTimer?.cancel();
    super.dispose();
  }

  // Ouvrir ton véritable écran de connexion.
  void _ouvrirConnexion() {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const ConnexionScreen(),
      ),
    );
  }

  // Ouvrir ton véritable écran d'inscription.
  void _ouvrirInscription() {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const InscriptionScreen(),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          Column(
            children: [
              HomeHeader(
                onConnexion: _ouvrirConnexion,
                onInscription: _ouvrirInscription,
              ),

              Expanded(
                child: HomeHero(
                  words: words,
                  wordIndex: wordIndex,
                  floatingAnimation: floatingController,
                  scooterAnimation: scooterController,
                  onInscription: _ouvrirInscription,
                ),
              ),

              const HomeFooter(),
            ],
          ),

          if (showIntro)
            AnimatedBuilder(
              animation: introController,
              builder: (context, child) {
                final progress = introController.value;

                return Opacity(
                  opacity: progress > 0.8
                      ? (1 - progress) / 0.2
                      : 1,
                  child: Container(
                    color: AppColors.cream,
                    width: double.infinity,
                    height: double.infinity,
                    child: Center(
                      child: Transform.rotate(
                        angle: -9.4 * (1 - progress),
                        child: Transform.scale(
                          scale: 0.2 + (progress * 0.8),
                          child: Image.asset(
                            'assets/pizza-whole.png',
                            width: 260,
                            height: 260,
                            fit: BoxFit.contain,
                          ),
                        ),
                      ),
                    ),
                  ),
                );
              },
            ),
        ],
      ),
    );
  }
}

// ======================================================
// HEADER
// ======================================================

class HomeHeader extends StatelessWidget {
  final VoidCallback onConnexion;
  final VoidCallback onInscription;

  const HomeHeader({
    super.key,
    required this.onConnexion,
    required this.onInscription,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(
        horizontal: 14,
        vertical: 12,
      ),
      decoration: const BoxDecoration(
        color: homeDarkBackground,
      ),
      child: LayoutBuilder(
        builder: (context, constraints) {
          final bool petitEcran = constraints.maxWidth < 400;

          return Row(
            children: [
              Image.asset(
                'assets/Logo.jpg',
                width: petitEcran ? 65 : 90,
                height: 65,
                fit: BoxFit.contain,
              ),

              const Spacer(),

              OutlinedButton(
                onPressed: onConnexion,
                style: OutlinedButton.styleFrom(
                  foregroundColor: Colors.white,
                  side: const BorderSide(color: Colors.white),
                  padding: EdgeInsets.symmetric(
                    horizontal: petitEcran ? 8 : 12,
                    vertical: 12,
                  ),
                ),
                child: Text(
                  petitEcran ? 'Connexion' : 'Se connecter',
                  style: TextStyle(
                    fontSize: petitEcran ? 11 : 13,
                  ),
                ),
              ),

              const SizedBox(width: 7),

              ElevatedButton(
                onPressed: onInscription,
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.red,
                  foregroundColor: Colors.white,
                  padding: EdgeInsets.symmetric(
                    horizontal: petitEcran ? 8 : 12,
                    vertical: 12,
                  ),
                ),
                child: Text(
                  petitEcran ? 'Inscription' : 'Créer un compte',
                  style: TextStyle(
                    fontSize: petitEcran ? 11 : 13,
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}

// ======================================================
// HERO
// ======================================================

class HomeHero extends StatelessWidget {
  final List<String> words;
  final int wordIndex;
  final AnimationController floatingAnimation;
  final AnimationController scooterAnimation;
  final VoidCallback onInscription;

  const HomeHero({
    super.key,
    required this.words,
    required this.wordIndex,
    required this.floatingAnimation,
    required this.scooterAnimation,
    required this.onInscription,
  });

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        return Stack(
          clipBehavior: Clip.hardEdge,
          children: [
            // Image de fond
            Positioned.fill(
              child: Image.asset(
                'assets/pizza-background.png',
                fit: BoxFit.cover,
              ),
            ),

            // Dégradé sombre
            Positioned.fill(
              child: Container(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    colors: [
                      Colors.black.withValues(alpha: 0.92),
                      Colors.black.withValues(alpha: 0.75),
                      Colors.black.withValues(alpha: 0.35),
                    ],
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                  ),
                ),
              ),
            ),

            // Ingrédients flottants
            ..._buildFloatingIngredients(constraints),

            // Contenu principal
            SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(
                22,
                45,
                22,
                100,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 13,
                      vertical: 9,
                    ),
                    decoration: BoxDecoration(
                      color: AppColors.orange.withValues(alpha: 0.16),
                      borderRadius: BorderRadius.circular(30),
                      border: Border.all(
                        color: AppColors.orange,
                      ),
                    ),
                    child: const Text(
                      "BIENVENUE CHEZ PIZZA PETE'S",
                      style: TextStyle(
                        color: AppColors.orange,
                        fontSize: 11,
                        fontWeight: FontWeight.bold,
                        letterSpacing: 1.2,
                      ),
                    ),
                  ),

                  const SizedBox(height: 30),

                  // Texte animé
                  AnimatedSwitcher(
                    duration: const Duration(milliseconds: 350),
                    transitionBuilder: (child, animation) {
                      return FadeTransition(
                        opacity: animation,
                        child: SlideTransition(
                          position: Tween<Offset>(
                            begin: const Offset(0, 0.15),
                            end: Offset.zero,
                          ).animate(animation),
                          child: child,
                        ),
                      );
                    },
                    child: Text.rich(
                      key: ValueKey(wordIndex),
                      TextSpan(
                        children: [
                          const TextSpan(
                            text: 'Votre ',
                            style: TextStyle(
                              color: Colors.white,
                            ),
                          ),
                          TextSpan(
                            text: words[wordIndex],
                            style: const TextStyle(
                              color: AppColors.orange,
                              decoration: TextDecoration.underline,
                              decorationColor: AppColors.red,
                              decorationThickness: 3,
                            ),
                          ),
                          const TextSpan(
                            text: ' préférée,\n',
                            style: TextStyle(
                              color: Colors.white,
                            ),
                          ),
                          const TextSpan(
                            text: 'sans bouger de chez vous !',
                            style: TextStyle(
                              color: AppColors.orange,
                            ),
                          ),
                        ],
                      ),
                      style: const TextStyle(
                        fontSize: 32,
                        fontWeight: FontWeight.w900,
                        height: 1.3,
                      ),
                    ),
                  ),

                  const SizedBox(height: 25),

                  const Text(
                    'Restez confortablement chez vous et profitez de nos délicieuses pizzas !',
                    style: TextStyle(
                      color: Color(0xFFFFE9CF),
                      fontSize: 18,
                      fontWeight: FontWeight.w600,
                      height: 1.5,
                    ),
                  ),

                  const SizedBox(height: 18),

                  Text(
                    'Commandez en quelques clics, suivez votre commande, '
                    'retrouvez votre historique et gardez vos pizzas '
                    'favorites à portée de main.',
                    style: TextStyle(
                      color: Colors.white.withValues(alpha: 0.9),
                      fontSize: 15,
                      height: 1.8,
                    ),
                  ),

                  const SizedBox(height: 30),

                  // Bouton principal : inscription
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      onPressed: onInscription,
                      icon: const Icon(
                        Icons.local_pizza,
                        color: Colors.white,
                      ),
                      label: const Text(
                        "Pizza Pete's, la gourmandise à portée de clic !",
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.bold,
                          fontSize: 14,
                        ),
                      ),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.red,
                        padding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 17,
                        ),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(10),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),

            // SCOOTER ANIMÉ
            Positioned(
              bottom: 8,
              left: 0,
              child: AnimatedBuilder(
                animation: scooterAnimation,
                builder: (context, child) {
                  final position =
                      (constraints.maxWidth + 180) *
                          scooterAnimation.value -
                      180;

                  return Transform.translate(
                    offset: Offset(position, 0),
                    child: child,
                  );
                },
                child: Image.asset(
                  'assets/scooter.png',
                  width: 140,
                  fit: BoxFit.contain,
                ),
              ),
            ),
          ],
        );
      },
    );
  }

  // ====================================================
  // INGRÉDIENTS FLOTTANTS
  // ====================================================

  List<Widget> _buildFloatingIngredients(
    BoxConstraints constraints,
  ) {
    final ingredients = [
      {
        'image': 'assets/basil.png',
        'left': 0.04,
        'top': 0.08,
        'size': 48.0,
      },
      {
        'image': 'assets/tomato-slice.png',
        'left': 0.78,
        'top': 0.10,
        'size': 48.0,
      },
      {
        'image': 'assets/olive.png',
        'left': 0.85,
        'top': 0.38,
        'size': 35.0,
      },
      {
        'image': 'assets/mushroom.png',
        'left': 0.76,
        'top': 0.65,
        'size': 48.0,
      },
      {
        'image': 'assets/pepperoni.png',
        'left': 0.05,
        'top': 0.67,
        'size': 48.0,
      },
      {
        'image': 'assets/pizza-slice.png',
        'left': 0.58,
        'top': 0.03,
        'size': 60.0,
      },
    ];

    return ingredients.map((item) {
      return Positioned(
        left: constraints.maxWidth *
            (item['left'] as double),
        top: constraints.maxHeight *
            (item['top'] as double),
        child: AnimatedBuilder(
          animation: floatingAnimation,
          builder: (context, child) {
            final movement = floatingAnimation.value * 12;

            return Transform.translate(
              offset: Offset(0, movement),
              child: child,
            );
          },
          child: Image.asset(
            item['image'] as String,
            width: item['size'] as double,
            fit: BoxFit.contain,
          ),
        ),
      );
    }).toList();
  }
}

// ======================================================
// FOOTER
// ======================================================

class HomeFooter extends StatelessWidget {
  const HomeFooter({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(
        horizontal: 12,
        vertical: 14,
      ),
      decoration: const BoxDecoration(
        color: homeDarkBackground,
        border: Border(
          top: BorderSide(
            color: AppColors.red,
            width: 3,
          ),
        ),
      ),
      child: const Column(
        children: [
          Text(
            'pizzapetes@gmail.com',
            style: TextStyle(
              color: AppColors.orange,
              fontWeight: FontWeight.w600,
              fontSize: 13,
            ),
          ),
          SizedBox(height: 7),
          Text(
            "© 2026 Pizza Pete's - Tous droits réservés.",
            textAlign: TextAlign.center,
            style: TextStyle(
              color: Color(0xBFFFEFE6),
              fontSize: 11,
            ),
          ),
        ],
      ),
    );
  }
}
