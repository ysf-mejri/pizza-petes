
import 'package:flutter/material.dart';
import 'screens/home.dart';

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
