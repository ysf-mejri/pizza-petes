
import 'package:flutter/material.dart';
import 'pages/home.dart';
import 'pages/login.dart';

void main() {
  runApp(const MyApp());
}

class AppColors {
  static const red = Color(0xFFD62828);
  static const darkRed = Color(0xFFA61E1E);
  static const orange = Color(0xFFF4A300);
  static const cream = Color(0xFFFFF8F0);
  static const text = Color(0xFF2B2B2B);
  static const darkBackground = Color(0xFF1B0F0A);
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

      initialRoute: '/',

      routes: {
        '/': (context) => const HomePage(),
        '/login': (context) => const LoginPage(),
        '/inscription': (context) =>
            const PlaceholderPage(title: 'Créer un compte'),
      },
    );
  }
}

class PlaceholderPage extends StatelessWidget {
  final String title;

  const PlaceholderPage({
    super.key,
    required this.title,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(title),
        backgroundColor: AppColors.red,
        foregroundColor: Colors.white,
      ),
      body: Center(
        child: Text(
          title,
          style: const TextStyle(
            fontSize: 24,
            fontWeight: FontWeight.bold,
          ),
        ),
      ),
    );
  }
}
