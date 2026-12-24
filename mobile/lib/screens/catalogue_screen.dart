
import 'package:flutter/material.dart';

import '../models/pizza.dart';
import '../services/api_service.dart';
import 'personnalisation_pizza_screen.dart';
import 'panier_screen.dart';
class CatalogueScreen extends StatefulWidget {
  const CatalogueScreen({super.key});

  @override
  State<CatalogueScreen> createState() => _CatalogueScreenState();
}

class _CatalogueScreenState extends State<CatalogueScreen> {
  late Future<List<Pizza>> pizzasFuture;

  @override
  void initState() {
    super.initState();
    pizzasFuture = ApiService.getCatalogue();
  }

  String getImageUrl(String? imageUrl) {
    if (imageUrl == null || imageUrl.isEmpty) {
      return '';
    }

    if (imageUrl.startsWith('http')) {
      return imageUrl;
    }

    return 'http://10.0.2.2:8080$imageUrl';
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
  title: const Text(
    'Notre catalogue',
    style: TextStyle(fontWeight: FontWeight.bold),
  ),
  backgroundColor: const Color(0xFFB71C1C),
  foregroundColor: Colors.white,

  actions: [
    IconButton(
      icon: const Icon(Icons.shopping_cart),
      tooltip: 'Mon panier',
      onPressed: () {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (context) => const PanierScreen(),
          ),
        );
      },
    ),
  ],
),
      body: FutureBuilder<List<Pizza>>(
        future: pizzasFuture,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(
              child: CircularProgressIndicator(),
            );
          }

          if (snapshot.hasError) {
            return Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.error_outline,
                      size: 50, color: Colors.red),
                  const SizedBox(height: 12),
                  const Text('Impossible de charger le catalogue.'),
                  const SizedBox(height: 12),
                  ElevatedButton(
                    onPressed: () {
                      setState(() {
                        pizzasFuture = ApiService.getCatalogue();
                      });
                    },
                    child: const Text('Réessayer'),
                  ),
                ],
              ),
            );
          }

          final pizzas = snapshot.data ?? [];

          if (pizzas.isEmpty) {
            return const Center(
              child: Text('Aucune pizza disponible pour le moment.'),
            );
          }

          return ListView.builder(
            padding: const EdgeInsets.all(12),
            itemCount: pizzas.length,
            itemBuilder: (context, index) {
              final pizza = pizzas[index];
              final imageUrl = getImageUrl(pizza.imageUrl);

              return Card(
                margin: const EdgeInsets.only(bottom: 16),
                elevation: 3,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                ),
                clipBehavior: Clip.antiAlias,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    SizedBox(
                      height: 190,
                      width: double.infinity,
                      child: imageUrl.isEmpty
                          ? const Center(
                              child: Icon(Icons.local_pizza, size: 70),
                            )
                          : Image.network(
                              imageUrl,
                              fit: BoxFit.cover,
                              errorBuilder: (context, error, stackTrace) {
                                return const Center(
                                  child: Icon(
                                    Icons.broken_image,
                                    size: 60,
                                  ),
                                );
                              },
                            ),
                    ),
                    Padding(
                      padding: const EdgeInsets.all(14),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            pizza.nom,
                            style: const TextStyle(
                              fontSize: 20,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Text(
                            pizza.description ?? 'Délicieuse pizza',
                            style: const TextStyle(color: Colors.black54),
                          ),
                          const SizedBox(height: 12),
                          Row(
                            mainAxisAlignment:
                                MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                '${pizza.prixBase.toStringAsFixed(2)} DT',
                                style: const TextStyle(
                                  color: Color(0xFFB71C1C),
                                  fontSize: 18,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                              ElevatedButton(
  onPressed: () {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => PersonnalisationPizzaScreen(
          pizza: pizza,
        ),
      ),
    );
  },
  style: ElevatedButton.styleFrom(
    backgroundColor: const Color(0xFFB71C1C),
    foregroundColor: Colors.white,
  ),
  child: const Text('Choisir'),
),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              );
            },
          );
        },
      ),
    );
  }
}
