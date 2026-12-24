
import 'package:flutter/material.dart';

import '../models/pizza.dart';
import '../models/taille.dart';
import '../models/pate.dart';
import '../models/garniture.dart';
import '../services/api_service.dart';

class PersonnalisationPizzaScreen extends StatefulWidget {
  final Pizza pizza;

  const PersonnalisationPizzaScreen({
    super.key,
    required this.pizza,
  });

  @override
  State<PersonnalisationPizzaScreen> createState() =>
      _PersonnalisationPizzaScreenState();
}

class _PersonnalisationPizzaScreenState
    extends State<PersonnalisationPizzaScreen> {
  late Future<_OptionsPizza> optionsFuture;

  int? tailleSelectionnee;
  int? pateSelectionnee;
  final Set<int> garnituresSelectionnees = {};

  int quantite = 1;
  bool chargementAjout = false;

  @override
  void initState() {
    super.initState();
    optionsFuture = chargerOptions();
  }

  Future<_OptionsPizza> chargerOptions() async {
    final resultats = await Future.wait<Object>([
      ApiService.getTailles(),
      ApiService.getPates(),
      ApiService.getGarnitures(),
    ]);

    return _OptionsPizza(
      tailles: resultats[0] as List<Taille>,
      pates: resultats[1] as List<Pate>,
      garnitures: resultats[2] as List<Garniture>,
    );
  }

 Future<void> ajouterAuPanier(
  List<Taille> tailles,
  List<Pate> pates,
) async {
  // Vérifier que le client a choisi une taille
  if (tailleSelectionnee == null) {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Veuillez choisir une taille.'),
        backgroundColor: Colors.orange,
      ),
    );
    return;
  }

  // Vérifier que le client a choisi une pâte
  if (pateSelectionnee == null) {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Veuillez choisir une pâte.'),
        backgroundColor: Colors.orange,
      ),
    );
    return;
  }

  if (quantite < 1) {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('La quantité doit être au moins égale à 1.'),
      ),
    );
    return;
  }

  final tailleId = tailleSelectionnee!;
  final pateId = pateSelectionnee!;

  setState(() => chargementAjout = true);
    setState(() => chargementAjout = true);

    try {
      await ApiService.ajouterAuPanier(
        idPizza: widget.pizza.idPizza,
        idTaille: tailleId,
        idPate: pateId,
        garnitureIds: garnituresSelectionnees.toList(),
        quantite: quantite,
      );

      if (!mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Pizza ajoutée au panier avec succès !'),
          backgroundColor: Colors.green,
        ),
      );

      Navigator.pop(context, true);
    } catch (e) {
      if (!mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Erreur : $e'),
          backgroundColor: Colors.red,
        ),
      );
    } finally {
      if (mounted) {
        setState(() => chargementAjout = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Personnaliser ma pizza'),
        backgroundColor: const Color(0xFFB71C1C),
        foregroundColor: Colors.white,
      ),
      body: FutureBuilder<_OptionsPizza>(
        future: optionsFuture,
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
                  const Text('Impossible de charger les options.'),
                  const SizedBox(height: 12),
                  ElevatedButton(
                    onPressed: () {
                      setState(() {
                        optionsFuture = chargerOptions();
                      });
                    },
                    child: const Text('Réessayer'),
                  ),
                ],
              ),
            );
          }

          final options = snapshot.data!;

          final tailles = options.tailles;
          final pates = options.pates;
          final garnitures = options.garnitures;

          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Text(
                widget.pizza.nom,
                style: const TextStyle(
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 8),
              Text(widget.pizza.description ?? ''),
              const SizedBox(height: 8),
              Text(
                'Prix de base : ${widget.pizza.prixBase.toStringAsFixed(2)} DT',
                style: const TextStyle(
                  color: Color(0xFFB71C1C),
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                ),
              ),

              const SizedBox(height: 24),
              const Text(
                '1. Choisir la taille',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              if (tailles.isEmpty)
                const Text('Aucune taille disponible.')
              else
                DropdownButtonFormField<int>(
                  value: tailleSelectionnee,
                  decoration: const InputDecoration(
                    border: OutlineInputBorder(),
                    labelText: 'Taille',
                  ),
                  items: tailles.map((taille) {
                    return DropdownMenuItem<int>(
                      value: taille.idTaille,
                      child: Text(
                        '${taille.nom} (+${taille.supplement.toStringAsFixed(2)} DT)',
                      ),
                    );
                  }).toList(),
                  onChanged: (value) {
                    setState(() => tailleSelectionnee = value);
                  },
                ),

              const SizedBox(height: 24),
              const Text(
                '2. Choisir la pâte',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              if (pates.isEmpty)
                const Text('Aucune pâte disponible.')
              else
                DropdownButtonFormField<int>(
                 value: pateSelectionnee,
                  decoration: const InputDecoration(
                    border: OutlineInputBorder(),
                    labelText: 'Type de pâte',
                  ),
                  items: pates.map((pate) {
                    return DropdownMenuItem<int>(
                      value: pate.idPate,
                      child: Text(
                        '${pate.nom} (+${pate.supplement.toStringAsFixed(2)} DT)',
                      ),
                    );
                  }).toList(),
                  onChanged: (value) {
                    setState(() => pateSelectionnee = value);
                  },
                ),

              const SizedBox(height: 24),
              const Text(
                '3. Ajouter des garnitures',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              if (garnitures.isEmpty)
                const Text('Aucune garniture disponible.')
              else
                ...garnitures.map((garniture) {
                  return CheckboxListTile(
                    contentPadding: EdgeInsets.zero,
                    title: Text(garniture.nom),
                    subtitle: Text(
                      '${garniture.prix.toStringAsFixed(2)} DT',
                    ),
                    value: garnituresSelectionnees.contains(
                      garniture.idGarniture,
                    ),
                    onChanged: (checked) {
                      setState(() {
                        if (checked == true) {
                          garnituresSelectionnees.add(
                            garniture.idGarniture,
                          );
                        } else {
                          garnituresSelectionnees.remove(
                            garniture.idGarniture,
                          );
                        }
                      });
                    },
                  );
                }),

              const SizedBox(height: 24),
              const Text(
                '4. Quantité',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              Row(
                children: [
                  IconButton(
                    onPressed: quantite > 1
                        ? () => setState(() => quantite--)
                        : null,
                    icon: const Icon(Icons.remove_circle_outline),
                  ),
                  Text(
                    '$quantite',
                    style: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  IconButton(
                    onPressed: () => setState(() => quantite++),
                    icon: const Icon(Icons.add_circle_outline),
                  ),
                ],
              ),

              const SizedBox(height: 28),
              SizedBox(
                height: 52,
                child: ElevatedButton.icon(
                  onPressed: chargementAjout
                      ? null
                      : () => ajouterAuPanier(tailles, pates),
                  icon: chargementAjout
                      ? const SizedBox(
                          width: 20,
                          height: 20,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            color: Colors.white,
                          ),
                        )
                      : const Icon(Icons.shopping_cart),
                  label: Text(
                    chargementAjout
                        ? 'Ajout en cours...'
                        : 'Ajouter au panier',
                  ),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFFB71C1C),
                    foregroundColor: Colors.white,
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

class _OptionsPizza {
  final List<Taille> tailles;
  final List<Pate> pates;
  final List<Garniture> garnitures;

  _OptionsPizza({
    required this.tailles,
    required this.pates,
    required this.garnitures,
  });
}
