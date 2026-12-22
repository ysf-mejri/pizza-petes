
import 'package:flutter/material.dart';
import '../main.dart';

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final emailController = TextEditingController();
  final passwordController = TextEditingController();

  bool showPassword = false;
  bool loading = false;

  String? emailError;
  String? passwordError;
  String? serverError;

  void validate() {
    final email = emailController.text.trim();
    final password = passwordController.text;

    setState(() {
      emailError = null;
      passwordError = null;

      if (email.isEmpty) {
        emailError = "L'adresse e-mail est obligatoire.";
      } else if (!RegExp(r'^\S+@\S+\.\S+$').hasMatch(email)) {
        emailError = "Veuillez saisir une adresse e-mail valide.";
      }

      if (password.isEmpty) {
        passwordError = "Le mot de passe est obligatoire.";
      }
    });
  }

  @override
  void dispose() {
    emailController.dispose();
    passwordController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF1B0F0A),
      body: SafeArea(
        child: Column(
          children: [
            // HEADER
            Padding(
              padding: const EdgeInsets.symmetric(
                horizontal: 25,
                vertical: 12,
              ),
              child: Row(
                children: [
                  Image.asset(
                    'assets/PizzaIncrit.png',
                    width: 110,
                    height: 60,
                    fit: BoxFit.contain,
                  ),
                  const Spacer(),
                  OutlinedButton(
                    onPressed: () {
                      Navigator.pushReplacementNamed(context, '/');
                    },
                    style: OutlinedButton.styleFrom(
                      foregroundColor: Colors.white,
                      side: const BorderSide(color: Colors.white),
                      padding: const EdgeInsets.symmetric(
                        horizontal: 20,
                        vertical: 12,
                      ),
                    ),
                    child: const Text('Accueil'),
                  ),
                ],
              ),
            ),

            // MAIN CONTENT
            Expanded(
              child: LayoutBuilder(
                builder: (context, constraints) {
                  final isMobile = constraints.maxWidth < 768;

                  return SingleChildScrollView(
                    padding: const EdgeInsets.all(20),
                    child: Center(
                      child: ConstrainedBox(
                        constraints: const BoxConstraints(maxWidth: 1000),
                        child: Container(
                          decoration: BoxDecoration(
                            color: const Color(0xFFFFF8F0),
                            borderRadius: BorderRadius.circular(18),
                            boxShadow: [
                              BoxShadow(
                                color: Colors.black.withValues(alpha: 0.4),
                                blurRadius: 30,
                                offset: const Offset(0, 15),
                              ),
                            ],
                          ),
                          clipBehavior: Clip.antiAlias,
                          child: Flex(
                            direction: isMobile
                                ? Axis.vertical
                                : Axis.horizontal,
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              // LEFT VISUAL
                              SizedBox(
                                width: isMobile ? double.infinity : 490,
                                height: isMobile ? 250 : 580,
                                child: Stack(
                                  fit: StackFit.expand,
                                  children: [
                                    Image.asset(
                                      'assets/login-pizza.png',
                                      fit: BoxFit.cover,
                                      errorBuilder: (context, error, stack) {
                                        return Container(
                                          color: const Color(0xFF3A1B10),
                                          child: const Icon(
                                            Icons.local_pizza,
                                            size: 110,
                                            color: Color(0xFFF4A300),
                                          ),
                                        );
                                      },
                                    ),
                                    Container(
                                      decoration: const BoxDecoration(
                                        gradient: LinearGradient(
                                          begin: Alignment.topCenter,
                                          end: Alignment.bottomCenter,
                                          colors: [
                                            Color(0xCC140A06),
                                            Color(0x22140A06),
                                            Color(0x99140A06),
                                          ],
                                        ),
                                      ),
                                    ),
                                    const Padding(
                                      padding: EdgeInsets.all(35),
                                      child: Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            'La pizza qui rassemble !',
                                            style: TextStyle(
                                              color: Colors.white,
                                              fontSize: 27,
                                              fontWeight: FontWeight.bold,
                                            ),
                                          ),
                                          SizedBox(height: 12),
                                          Text(
                                            'Connectez-vous et retrouvez toutes vos pizzas préférées.',
                                            style: TextStyle(
                                              color: Color(0xFFFFF4E6),
                                              fontSize: 15,
                                              height: 1.6,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                              ),

                              // RIGHT LOGIN FORM
                              Expanded(
                                flex: isMobile ? 0 : 1,
                                child: Container(
                                  padding: const EdgeInsets.all(35),
                                  color: const Color(0xFFFFF8F0),
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.stretch,
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      const Text(
                                        'Bienvenue !',
                                        style: TextStyle(
                                          fontSize: 30,
                                          fontWeight: FontWeight.bold,
                                          color: Color(0xFF2B2B2B),
                                        ),
                                      ),
                                      const SizedBox(height: 10),
                                      const Text(
                                        'Connectez-vous pour profiter de vos pizzas préférées.',
                                        style: TextStyle(
                                          color: Color(0xFF777777),
                                          height: 1.5,
                                        ),
                                      ),
                                      const SizedBox(height: 35),

                                      const Text(
                                        'Adresse e-mail',
                                        style: TextStyle(
                                          fontWeight: FontWeight.w600,
                                          color: Color(0xFF2B2B2B),
                                        ),
                                      ),
                                      const SizedBox(height: 8),
                                      TextField(
                                        controller: emailController,
                                        keyboardType:
                                            TextInputType.emailAddress,
                                        decoration: _inputDecoration(
                                          'Saisissez votre adresse e-mail',
                                          error: emailError,
                                        ),
                                        onChanged: (_) {
                                          setState(() {
                                            emailError = null;
                                            serverError = null;
                                          });
                                        },
                                      ),

                                      const SizedBox(height: 22),

                                      const Text(
                                        'Mot de passe',
                                        style: TextStyle(
                                          fontWeight: FontWeight.w600,
                                          color: Color(0xFF2B2B2B),
                                        ),
                                      ),
                                      const SizedBox(height: 8),
                                      TextField(
                                        controller: passwordController,
                                        obscureText: !showPassword,
                                        decoration: _inputDecoration(
                                          'Saisissez votre mot de passe',
                                          error: passwordError,
                                        ).copyWith(
                                          suffixIcon: IconButton(
                                            icon: Icon(
                                              showPassword
                                                  ? Icons.visibility_off
                                                  : Icons.visibility,
                                              color: Colors.grey,
                                            ),
                                            onPressed: () {
                                              setState(() {
                                                showPassword = !showPassword;
                                              });
                                            },
                                          ),
                                        ),
                                        onChanged: (_) {
                                          setState(() {
                                            passwordError = null;
                                            serverError = null;
                                          });
                                        },
                                      ),

                                      if (serverError != null) ...[
                                        const SizedBox(height: 15),
                                        Container(
                                          padding: const EdgeInsets.all(12),
                                          decoration: BoxDecoration(
                                            color: Colors.red.withValues(
                                              alpha: 0.08,
                                            ),
                                            borderRadius:
                                                BorderRadius.circular(8),
                                            border: const Border(
                                              left: BorderSide(
                                                color: Colors.red,
                                                width: 4,
                                              ),
                                            ),
                                          ),
                                          child: Text(
                                            serverError!,
                                            style: const TextStyle(
                                              color: Colors.red,
                                            ),
                                          ),
                                        ),
                                      ],

                                      const SizedBox(height: 28),

                                      SizedBox(
                                        height: 50,
                                        child: ElevatedButton(
                                          onPressed: loading
                                              ? null
                                              : () {
                                                  validate();

                                                  if (emailError != null ||
                                                      passwordError != null) {
                                                    return;
                                                  }

                                                  // Backend connection next.
                                                },
                                          style: ElevatedButton.styleFrom(
                                            backgroundColor:
                                                const Color(0xFFD62828),
                                            foregroundColor: Colors.white,
                                            elevation: 5,
                                            shape: RoundedRectangleBorder(
                                              borderRadius:
                                                  BorderRadius.circular(10),
                                            ),
                                          ),
                                          child: Text(
                                            loading
                                                ? 'Connexion en cours...'
                                                : 'Se connecter',
                                            style: const TextStyle(
                                              fontSize: 16,
                                              fontWeight: FontWeight.w600,
                                            ),
                                          ),
                                        ),
                                      ),

                                      const SizedBox(height: 25),

                                      Center(
                                        child: Wrap(
                                          alignment: WrapAlignment.center,
                                          children: [
                                            const Text(
                                              "Vous n'avez pas de compte ? ",
                                              style: TextStyle(
                                                color: Color(0xFF777777),
                                              ),
                                            ),
                                            GestureDetector(
                                              onTap: () {
                                                Navigator.pushNamed(
                                                  context,
                                                  '/inscription',
                                                );
                                              },
                                              child: const Text(
                                                'Créer un compte',
                                                style: TextStyle(
                                                  color: Color(0xFFD62828),
                                                  fontWeight: FontWeight.bold,
                                                ),
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),

            // FOOTER
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(
                horizontal: 20,
                vertical: 16,
              ),
              decoration: const BoxDecoration(
                color: Color(0xFF1B0F0A),
                border: Border(
                  top: BorderSide(
                    color: Color(0xFFD62828),
                    width: 3,
                  ),
                ),
              ),
              child: const Text(
                "© 2026 Pizza Pete's - Tous droits réservés",
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: Color(0xBFFFEFE6),
                  fontSize: 13,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  InputDecoration _inputDecoration(
    String hint, {
    String? error,
  }) {
    return InputDecoration(
      hintText: hint,
      errorText: error,
      filled: true,
      fillColor: Colors.white,
      contentPadding: const EdgeInsets.symmetric(
        horizontal: 14,
        vertical: 15,
      ),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(10),
        borderSide: const BorderSide(color: Color(0xFFE5DDD3)),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(10),
        borderSide: const BorderSide(color: Color(0xFFE5DDD3)),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(10),
        borderSide: const BorderSide(
          color: Color(0xFFD62828),
          width: 2,
        ),
      ),
    );
  }
}
