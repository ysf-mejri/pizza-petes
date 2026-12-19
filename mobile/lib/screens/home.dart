
import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'connexion_screen.dart';
import 'inscription_screen.dart';

class AppColors {
  static const red = Color(0xFFD62828);
  static const darkRed = Color(0xFFA61E1E);
  static const orange = Color(0xFFF4A300);
  static const cream = Color(0xFFFFF8F0);
  static const text = Color(0xFF2B2B2B);
}

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage>
    with TickerProviderStateMixin {
  late AnimationController _introController;
  late AnimationController _floatingController;
  late AnimationController _pizzaController;
  late AnimationController _scooterController;

  late Animation<double> _fadeAnimation;
  late Animation<Offset> _slideAnimation;

  @override
  void initState() {
    super.initState();

    _introController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1600),
    );

    _fadeAnimation = CurvedAnimation(
      parent: _introController,
      curve: Curves.easeIn,
    );

    _slideAnimation = Tween<Offset>(
      begin: const Offset(0, 0.15),
      end: Offset.zero,
    ).animate(
      CurvedAnimation(
        parent: _introController,
        curve: Curves.easeOutCubic,
      ),
    );

    _floatingController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 4),
    )..repeat(reverse: true);

    _pizzaController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 12),
    )..repeat();

    _scooterController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 7),
    )..repeat();

    _introController.forward();
  }

  @override
  void dispose() {
    _introController.dispose();
    _floatingController.dispose();
    _pizzaController.dispose();
    _scooterController.dispose();
    super.dispose();
  }

  void _ouvrirConnexion() {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const ConnexionScreen(),
      ),
    );
  }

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
      backgroundColor: AppColors.cream,
      body: Column(
        children: [
          _buildHeader(),
          Expanded(
            child: _buildHero(),
          ),
          _buildFooter(),
        ],
      ),
    );
  }

  Widget _buildHeader() {
    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: 12,
        vertical: 8,
      ),
      decoration: const BoxDecoration(
        color: AppColors.cream,
        border: Border(
          bottom: BorderSide(color: Color(0xFFE8D9CC)),
        ),
      ),
      child: Row(
        children: [
          Image.asset(
            'assets/Logo.jpg',
            width: 85,
            height: 55,
            fit: BoxFit.contain,
          ),
          const Spacer(),
          Flexible(
            child: OutlinedButton(
              onPressed: _ouvrirConnexion,
              style: OutlinedButton.styleFrom(
                foregroundColor: AppColors.red,
                side: const BorderSide(
                  color: AppColors.red,
                  width: 1.5,
                ),
                padding: const EdgeInsets.symmetric(
                  horizontal: 10,
                  vertical: 12,
                ),
              ),
              child: const Text(
                'Connexion',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
            ),
          ),
          const SizedBox(width: 7),
          Flexible(
            child: ElevatedButton(
              onPressed: _ouvrirInscription,
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.red,
                foregroundColor: Colors.white,
                elevation: 0,
                padding: const EdgeInsets.symmetric(
                  horizontal: 10,
                  vertical: 13,
                ),
              ),
              child: const Text(
                'Inscription',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildHero() {
    return LayoutBuilder(
      builder: (context, constraints) {
        return Stack(
          fit: StackFit.expand,
          children: [
            Image.asset(
              'assets/pizza-background.png',
              fit: BoxFit.cover,
            ),

            Container(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [
                    Colors.black.withValues(alpha: 0.88),
                    Colors.black.withValues(alpha: 0.68),
                    Colors.black.withValues(alpha: 0.40),
                  ],
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                ),
              ),
            ),

            // Ingrédients flottants
            ..._buildFloatingIngredients(),

            // Pizza animée
            Positioned(
              top: 15,
              right: 20,
              child: AnimatedBuilder(
                animation: _pizzaController,
                builder: (context, child) {
                  return Transform.rotate(
                    angle: _pizzaController.value * 2 * math.pi,
                    child: child,
                  );
                },
                child: const Text(
                  '🍕',
                  style: TextStyle(fontSize: 65),
                ),
              ),
            ),

            // Contenu principal
            SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(
                24, 90, 24, 35,
              ),
              child: FadeTransition(
                opacity: _fadeAnimation,
                child: SlideTransition(
                  position: _slideAnimation,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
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

                      const SizedBox(height: 28),

                      const Text(
                        'Votre pizza préférée,\nsans bouger de chez vous !',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 35,
                          fontWeight: FontWeight.w900,
                          height: 1.2,
                        ),
                      ),

                      const SizedBox(height: 22),

                      const Text(
                        'Restez confortablement chez vous et profitez de nos délicieuses pizzas !',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 17,
                          fontWeight: FontWeight.w600,
                          height: 1.5,
                        ),
                      ),

                      const SizedBox(height: 15),

                      Text(
                        'Commandez en quelques clics, suivez votre commande, retrouvez votre historique et gardez vos pizzas favorites à portée de main.',
                        style: TextStyle(
                          color: Colors.white.withValues(alpha: 0.88),
                          fontSize: 14,
                          height: 1.8,
                        ),
                      ),

                      const SizedBox(height: 28),

                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 17,
                          vertical: 15,
                        ),
                        decoration: BoxDecoration(
                          color: AppColors.red,
                          borderRadius: BorderRadius.circular(10),
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withValues(alpha: 0.25),
                              blurRadius: 15,
                              offset: const Offset(0, 6),
                            ),
                          ],
                        ),
                        child: const Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              Icons.local_pizza,
                              color: Colors.white,
                              size: 22,
                            ),
                            SizedBox(width: 10),
                            Flexible(
                              child: Text(
                                "Pizza Pete's, la gourmandise à portée de clic !",
                                style: TextStyle(
                                  color: Colors.white,
                                  fontWeight: FontWeight.bold,
                                  fontSize: 13,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),

                      const SizedBox(height: 35),

                      // Scooter animé
                      SizedBox(
                        height: 65,
                        child: AnimatedBuilder(
                          animation: _scooterController,
                          builder: (context, child) {
                            final x = -30 +
                                _scooterController.value *
                                    (constraints.maxWidth - 20);

                            return Transform.translate(
                              offset: Offset(x, 0),
                              child: child,
                            );
                          },
                          child: Transform(
                            alignment: Alignment.center,
                            transform: Matrix4.rotationY(math.pi),
                            child: const Text(
                              '🛵',
                              style: TextStyle(fontSize: 48),
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        );
      },
    );
  }

  List<Widget> _buildFloatingIngredients() {
    final ingredients = [
      {'emoji': '🍅', 'left': 25.0, 'top': 45.0},
      {'emoji': '🫒', 'left': 165.0, 'top': 115.0},
      {'emoji': '🧀', 'left': 45.0, 'top': 260.0},
      {'emoji': '🌿', 'left': 270.0, 'top': 340.0},
    ];

    return ingredients.map((ingredient) {
      final left = ingredient['left'] as double;
      final top = ingredient['top'] as double;

      return Positioned(
        left: left,
        top: top,
        child: AnimatedBuilder(
          animation: _floatingController,
          builder: (context, child) {
            final dy = math.sin(
                  _floatingController.value * 2 * math.pi,
                ) *
                10;

            return Transform.translate(
              offset: Offset(0, dy),
              child: child,
            );
          },
          child: Opacity(
            opacity: 0.85,
            child: Text(
              ingredient['emoji'] as String,
              style: const TextStyle(fontSize: 25),
            ),
          ),
        ),
      );
    }).toList();
  }

  Widget _buildFooter() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(
        horizontal: 12,
        vertical: 13,
      ),
      decoration: const BoxDecoration(
        color: AppColors.cream,
        border: Border(
          top: BorderSide(color: Color(0xFFE8D9CC)),
        ),
      ),
      child: const Column(
        children: [
          Text(
            'Contact : pizzapetes@gmail.com',
            style: TextStyle(
              color: AppColors.red,
              fontWeight: FontWeight.w600,
              fontSize: 12,
            ),
          ),
          SizedBox(height: 6),
          Text(
            "© 2026 Pizza Pete's - Tous droits réservés.",
            style: TextStyle(
              color: AppColors.text,
              fontSize: 11,
            ),
          ),
        ],
      ),
    );
  }
}
