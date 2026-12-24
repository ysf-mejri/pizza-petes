
import 'package:flutter/material.dart';
import 'screens/login_screen.dart';
import 'screens/catalogue_screen.dart';
void main() {
  runApp(const MyApp());
}

class AppColors {
  static const red = Color(0xFFD62828);
  static const darkRed = Color(0xFFA61E1E);
  static const orange = Color(0xFFF4A300);
  static const cream = Color(0xFFFFF8F0);
  static const text = Color(0xFF2B2B2B);
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: "Pizza Pete's",
      theme: ThemeData(
        fontFamily: 'Arial',
        scaffoldBackgroundColor: AppColors.cream,
        colorScheme: ColorScheme.fromSeed(
          seedColor: AppColors.red,
        ),
      ),
      home: const HomePage(),
    );
  }
}

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Column(
        children: [
          const HomeHeader(),
          Expanded(
            child: LayoutBuilder(
              builder: (context, constraints) {
                return const HomeHero();
              },
            ),
          ),
          const HomeFooter(),
        ],
      ),
    );
  }
}

class HomeHeader extends StatelessWidget {
  const HomeHeader({super.key});

  @override
  Widget build(BuildContext context) {
    final isSmall = MediaQuery.of(context).size.width < 600;

    return Container(
      padding: EdgeInsets.symmetric(
        horizontal: isSmall ? 16 : 65,
        vertical: 10,
      ),
      decoration: const BoxDecoration(
        color: AppColors.cream,
        border: Border(
          bottom: BorderSide(color: Color(0xFFE8D9CC)),
        ),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Image.asset(
            'assets/Logo.jpg',
            width: isSmall ? 105 : 145,
            height: 65,
            fit: BoxFit.contain,
          ),
          Row(
            children: [
              OutlinedButton(
                onPressed: () {
  Navigator.push(
    context,
    MaterialPageRoute(
      builder: (context) => const LoginScreen(),
    ),
  );
},
                style: OutlinedButton.styleFrom(
                  foregroundColor: AppColors.red,
                  side: const BorderSide(
                    color: AppColors.red,
                    width: 1.5,
                  ),
                  padding: EdgeInsets.symmetric(
                    horizontal: isSmall ? 12 : 22,
                    vertical: 15,
                  ),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(9),
                  ),
                ),
                child: Text(
                  isSmall ? 'Connexion' : 'Se connecter',
                  style: const TextStyle(fontWeight: FontWeight.bold),
                ),
              ),
              const SizedBox(width: 10),
              ElevatedButton(
                onPressed: () {},
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.red,
                  foregroundColor: Colors.white,
                  elevation: 0,
                  padding: EdgeInsets.symmetric(
                    horizontal: isSmall ? 12 : 22,
                    vertical: 16,
                  ),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(9),
                  ),
                ),
                child: Text(
                  isSmall ? 'Inscription' : 'Créer un compte',
                  style: const TextStyle(fontWeight: FontWeight.bold),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class HomeHero extends StatelessWidget {
  const HomeHero({super.key});

  @override
  Widget build(BuildContext context) {
    final width = MediaQuery.of(context).size.width;
    final isSmall = width < 700;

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
                Colors.black.withValues(alpha: 0.85),
                Colors.black.withValues(alpha: 0.58),
                Colors.black.withValues(alpha: 0.25),
              ],
              begin: Alignment.centerLeft,
              end: Alignment.centerRight,
            ),
          ),
        ),
        SingleChildScrollView(
          padding: EdgeInsets.symmetric(
            horizontal: isSmall ? 24 : 80,
            vertical: isSmall ? 55 : 80,
          ),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 850),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 9,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.orange.withValues(alpha: 0.16),
                    borderRadius: BorderRadius.circular(30),
                    border: Border.all(
                      color: AppColors.orange,
                      width: 1,
                    ),
                  ),
                  child: const Text(
                    "BIENVENUE CHEZ PIZZA PETE'S",
                    style: TextStyle(
                      color: AppColors.orange,
                      fontSize: 13,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 2,
                    ),
                  ),
                ),
                const SizedBox(height: 30),
                Text.rich(
                  TextSpan(
                    children: [
                      const TextSpan(
                        text: 'Votre pizza préférée,\n',
                        style: TextStyle(color: Colors.white),
                      ),
                      const TextSpan(
                        text: 'sans bouger de chez vous !',
                        style: TextStyle(color: AppColors.orange),
                      ),
                    ],
                  ),
                  style: TextStyle(
                    fontSize: isSmall ? 38 : 58,
                    fontWeight: FontWeight.w900,
                    height: 1.15,
                    letterSpacing: -1.5,
                  ),
                ),
                const SizedBox(height: 25),
                ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 650),
                  child: Text(
                    'Restez confortablement chez vous et profitez de nos délicieuses pizzas !',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: isSmall ? 19 : 24,
                      fontWeight: FontWeight.w600,
                      height: 1.5,
                    ),
                  ),
                ),
                const SizedBox(height: 15),
                ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 650),
                  child: Text(
                    'Commandez en quelques clics, suivez votre commande, retrouvez votre historique et gardez vos pizzas favorites à portée de main.',
                    style: TextStyle(
                      color: Colors.white.withValues(alpha: 0.88),
                      fontSize: isSmall ? 15 : 17,
                      height: 1.8,
                    ),
                  ),
                ),
                const SizedBox(height: 35),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 22,
                    vertical: 16,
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
                      SizedBox(width: 12),
                      Flexible(
                        child: Text(
                          "Pizza Pete's, la gourmandise à portée de clic !",
                          style: TextStyle(
                            color: Colors.white,
                            fontWeight: FontWeight.bold,
                            fontSize: 15,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 25),

ElevatedButton.icon(
  onPressed: () {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const CatalogueScreen(),
      ),
    );
  },
  icon: const Icon(Icons.restaurant_menu),
  label: const Text(
    'Découvrir nos pizzas',
    style: TextStyle(
      fontWeight: FontWeight.bold,
      fontSize: 16,
    ),
  ),
  style: ElevatedButton.styleFrom(
    backgroundColor: AppColors.orange,
    foregroundColor: Colors.white,
    padding: const EdgeInsets.symmetric(
      horizontal: 24,
      vertical: 17,
    ),
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(10),
    ),
  ),
),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class HomeFooter extends StatelessWidget {
  const HomeFooter({super.key});

  @override
  Widget build(BuildContext context) {
    final isSmall = MediaQuery.of(context).size.width < 600;

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(
        horizontal: 20,
        vertical: 18,
      ),
      decoration: const BoxDecoration(
        color: AppColors.cream,
        border: Border(
          top: BorderSide(color: Color(0xFFE8D9CC)),
        ),
      ),
      child: isSmall
          ? const Column(
              children: [
                Text(
                  'Contact : pizzapetes@gmail.com',
                  style: TextStyle(
                    color: AppColors.red,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                SizedBox(height: 7),
                Text(
                  "© 2026 Pizza Pete's - Tous droits réservés.",
                  style: TextStyle(
                    color: AppColors.text,
                    fontSize: 12,
                  ),
                ),
              ],
            )
          : const Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Contact : pizzapetes@gmail.com',
                  style: TextStyle(
                    color: AppColors.red,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                Text(
                  "© 2026 Pizza Pete's - Tous droits réservés.",
                  style: TextStyle(
                    color: AppColors.text,
                    fontSize: 13,
                  ),
                ),
              ],
            ),
    );
  }
}
