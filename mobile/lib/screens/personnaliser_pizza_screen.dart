
import 'package:flutter/material.dart';

import '../services/personnalisation_service.dart';
import 'favoris_screen.dart';
import 'menu_screen.dart';
import 'historique_commandes_screen.dart';
import 'panier_screen.dart';

class PersonnaliserPizzaScreen extends StatefulWidget {
  final int? idPizzaInitiale;
  final bool pizzaSurprise;

  const PersonnaliserPizzaScreen({
    super.key,
    this.idPizzaInitiale,
    this.pizzaSurprise = false,
  });

  @override
  State<PersonnaliserPizzaScreen> createState() =>
      _PersonnaliserPizzaScreenState();
}

class _PersonnaliserPizzaScreenState
    extends State<PersonnaliserPizzaScreen> {
  static const Color rouge = Color(0xFFD62828);
  static const Color rougeFonce = Color(0xFFA91D1D);
  static const Color orange = Color(0xFFF4A300);
  static const Color creme = Color(0xFFFFF8F0);

  final PersonnalisationService _service = PersonnalisationService();
  final TextEditingController commentaireController =
      TextEditingController();
  final ScrollController navigationController = ScrollController();

  List<dynamic> pizzas = [];
  List<dynamic> tailles = [];
  List<dynamic> pates = [];
  List<dynamic> garnitures = [];

  dynamic pizzaSelectionnee;
  dynamic tailleSelectionnee;
  dynamic pateSelectionnee;

  Set<int> garnituresSelectionnees = {};

  bool chargement = true;
  bool chargementOptions = false;
  bool ajoutEnCours = false;

  String? erreur;
  String? erreurOptions;

  @override
  void initState() {
    super.initState();
    PanierCompteurService.actualiser();
    chargerPizzas();
  }

  @override
  void dispose() {
    commentaireController.dispose();
    navigationController.dispose();
    super.dispose();
  }

  int identifiant(dynamic valeur) {
    if (valeur is num) return valeur.toInt();
    return int.tryParse(valeur?.toString() ?? '') ?? 0;
  }

  double nombre(dynamic valeur) {
    return double.tryParse(valeur?.toString() ?? '') ?? 0;
  }

  String formaterPrix(dynamic prix) {
    return '${nombre(prix).toStringAsFixed(2)} DT';
  }

  // Ouvrir le panier et actualiser son compteur.
  Future<void> ouvrirPanier() async {
    await PanierCompteurService.actualiser();

    if (!mounted) return;

    await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => const PanierScreen(),
      ),
    );

    if (!mounted) return;

    await PanierCompteurService.actualiser();
  }

  Future<void> chargerPizzas() async {
    if (!mounted) return;

    setState(() {
      chargement = true;
      erreur = null;
    });

    try {
      final resultat = await _service.getPizzas();

      if (!mounted) return;

      setState(() {
        pizzas = resultat;
        chargement = false;
      });

      if (widget.idPizzaInitiale != null) {
        dynamic pizzaTrouvee;

        for (final pizza in resultat) {
          final id = identifiant(
            pizza['idPizza'] ?? pizza['id'],
          );

          if (id == widget.idPizzaInitiale) {
            pizzaTrouvee = pizza;
            break;
          }
        }

        if (pizzaTrouvee != null) {
          await selectionnerPizza(pizzaTrouvee);
        } else if (mounted) {
          setState(() {
            erreur = 'La pizza sélectionnée est introuvable.';
          });
        }
      }
    } catch (e) {
      if (!mounted) return;

      setState(() {
        erreur = e.toString().replaceFirst('Exception: ', '');
        chargement = false;
      });
    }
  }

  Future<void> selectionnerPizza(dynamic pizza) async {
    if (!mounted) return;

    setState(() {
      pizzaSelectionnee = pizza;
      tailleSelectionnee = null;
      pateSelectionnee = null;
      tailles = [];
      pates = [];
      garnitures = [];
      erreurOptions = null;
      chargementOptions = true;
      commentaireController.clear();

      final ids = pizza['garnitureIds'];

      garnituresSelectionnees = ids is List
          ? ids.map((id) => identifiant(id)).toSet()
          : {};
    });

    try {
      final resultats = await Future.wait([
        _service.getTailles(),
        _service.getPates(),
        _service.getGarnitures(),
      ]);

      if (!mounted) return;

      setState(() {
        tailles = resultats[0];
        pates = resultats[1];
        garnitures = resultats[2];
        chargementOptions = false;
      });
    } catch (e) {
      if (!mounted) return;

      setState(() {
        erreurOptions = e.toString().replaceFirst('Exception: ', '');
        chargementOptions = false;
      });
    }
  }

  void revenirAuCatalogue() {
    setState(() {
      pizzaSelectionnee = null;
      tailleSelectionnee = null;
      pateSelectionnee = null;
      garnituresSelectionnees.clear();
      commentaireController.clear();
      erreurOptions = null;
    });
  }

  String? getImageUrl(dynamic imageUrl) {
    if (imageUrl == null || imageUrl.toString().isEmpty) {
      return null;
    }

    final chemin = imageUrl.toString();

    if (chemin.startsWith('http://') ||
        chemin.startsWith('https://')) {
      return chemin;
    }

    if (chemin.startsWith('/')) {
      return 'http://10.0.2.2:8080$chemin';
    }

    return 'http://10.0.2.2:8080/uploads/pizzas/$chemin';
  }

  Set<int> get idsGarnituresBase {
    final ids = pizzaSelectionnee?['garnitureIds'];

    if (ids is! List) return {};

    return ids.map((id) => identifiant(id)).toSet();
  }

  double get prixTotal {
    if (pizzaSelectionnee == null) return 0;

    double total = nombre(pizzaSelectionnee['prixBase']);

    if (tailleSelectionnee != null) {
      total += nombre(tailleSelectionnee['supplement']);
    }

    if (pateSelectionnee != null) {
      total += nombre(pateSelectionnee['supplement']);
    }

    for (final garniture in garnitures) {
      final id = identifiant(garniture['idGarniture']);

      if (garnituresSelectionnees.contains(id) &&
          !idsGarnituresBase.contains(id)) {
        total += nombre(garniture['prix']);
      }
    }

    return total;
  }

  void afficherMessage(String message) {
    if (!mounted) return;

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: rouge,
      ),
    );
  }

  // Ajouter la pizza personnalisée au panier.
  Future<void> ajouterAuPanier() async {
    if (pizzaSelectionnee == null) {
      afficherMessage('Veuillez choisir une pizza.');
      return;
    }

    if (tailleSelectionnee == null || pateSelectionnee == null) {
      afficherMessage('Veuillez choisir une taille et une pâte.');
      return;
    }

    if (ajoutEnCours) return;

    final idPizza = identifiant(
      pizzaSelectionnee['idPizza'] ?? pizzaSelectionnee['id'],
    );

    final idTaille = identifiant(
      tailleSelectionnee['idTaille'] ?? tailleSelectionnee['id'],
    );

    final idPate = identifiant(
      pateSelectionnee['idPate'] ?? pateSelectionnee['id'],
    );

    if (idPizza <= 0 || idTaille <= 0 || idPate <= 0) {
      afficherMessage(
        'Les identifiants de votre sélection sont invalides.',
      );
      return;
    }

    setState(() {
      ajoutEnCours = true;
    });

    try {
      final resultat = await _service.ajouterAuPanier(
        idPizza: idPizza,
        idTaille: idTaille,
        idPate: idPate,
        garnitureIds: garnituresSelectionnees.toList(),
        quantite: 1,
        commentaire: commentaireController.text.trim(),
        pizzaSurprise: widget.pizzaSurprise,
      );

      await PanierCompteurService.actualiser();

      if (!mounted) return;

      // Afficher la confirmation uniquement après la réussite du backend.
      await showDialog<void>(
        context: context,
        barrierDismissible: false,
        builder: (dialogContext) {
          return AlertDialog(
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
            ),
            title: const Row(
              children: [
                Icon(
                  Icons.check_circle,
                  color: Colors.green,
                  size: 28,
                ),
                SizedBox(width: 10),
                Expanded(
                  child: Text('Ajout réussi'),
                ),
              ],
            ),
            content: Text(
              resultat['message']?.toString() ??
                  'Votre pizza personnalisée a été ajoutée au panier avec succès.',
            ),
            actions: [
              TextButton(
                onPressed: () {
                  Navigator.pop(dialogContext);
                },
                child: const Text(
                  'Continuer',
                  style: TextStyle(color: rougeFonce),
                ),
              ),
              ElevatedButton.icon(
                onPressed: () {
                  Navigator.pop(dialogContext);
                  ouvrirPanier();
                },
                icon: const Icon(Icons.shopping_cart),
                label: const Text('Voir le panier'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: rouge,
                  foregroundColor: Colors.white,
                ),
              ),
            ],
          );
        },
      );
    } catch (e) {
      if (!mounted) return;

      afficherMessage(
        e.toString().replaceFirst('Exception: ', ''),
      );
    } finally {
      if (mounted) {
        setState(() {
          ajoutEnCours = false;
        });
      }
    }
  }

  // Navigation entre les écrans du client.
  void naviguer(String destination) {
    switch (destination) {
      case 'Accueil':
        Navigator.of(context).popUntil((route) => route.isFirst);
        break;

      case 'Menu':
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(
            builder: (_) => const MenuScreen(),
          ),
        );
        break;

      case 'Favoris':
        Navigator.of(context).push(
          MaterialPageRoute(
            builder: (_) => const FavorisScreen(),
          ),
        );
        break;

      case 'Suggestions':
        afficherMessage(
          'La page Suggestions sera disponible prochainement.',
        );
        break;

      case 'Mes commandes':
        Navigator.of(context).push(
          MaterialPageRoute(
            builder: (_) => const HistoriqueCommandesScreen(),
          ),
        );
        break;
    }
  }

  // Header commun avec logo, panier et compteur.
  Widget _buildHeader() {
    return Container(
      width: double.infinity,
      decoration: const BoxDecoration(
        color: creme,
        border: Border(
          bottom: BorderSide(color: orange, width: 2),
        ),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: 14,
              vertical: 8,
            ),
            child: Row(
              children: [
                Image.asset(
                  'assets/Logo.jpg',
                  height: 52,
                  width: 82,
                  fit: BoxFit.contain,
                  errorBuilder: (context, error, stackTrace) {
                    return const Icon(
                      Icons.local_pizza,
                      color: rouge,
                      size: 42,
                    );
                  },
                ),
                const SizedBox(width: 8),
                const Expanded(
                  child: Text(
                    "Pizza Pete's",
                    style: TextStyle(
                      color: rouge,
                      fontSize: 19,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                ValueListenableBuilder<int>(
                  valueListenable:
                      PanierCompteurService.nombreArticles,
                  builder: (context, nombreArticles, child) {
                    return IconButton(
                      tooltip: 'Mon panier ($nombreArticles)',
                      onPressed: ouvrirPanier,
                      icon: Stack(
                        clipBehavior: Clip.none,
                        children: [
                          const Icon(
                            Icons.shopping_cart_outlined,
                            color: rouge,
                            size: 27,
                          ),
                          if (nombreArticles > 0)
                            Positioned(
                              right: -9,
                              top: -7,
                              child: Container(
                                padding: const EdgeInsets.all(4),
                                constraints: const BoxConstraints(
                                  minWidth: 19,
                                  minHeight: 19,
                                ),
                                decoration: const BoxDecoration(
                                  color: orange,
                                  shape: BoxShape.circle,
                                ),
                                child: Text(
                                  nombreArticles > 99
                                      ? '99+'
                                      : '$nombreArticles',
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
                      ),
                    );
                  },
                ),
              ],
            ),
          ),
          SizedBox(
            height: 52,
            width: double.infinity,
            child: Scrollbar(
              controller: navigationController,
              thumbVisibility: true,
              interactive: true,
              thickness: 3,
              radius: const Radius.circular(10),
              child: ListView(
                controller: navigationController,
                scrollDirection: Axis.horizontal,
                primary: false,
                physics: const BouncingScrollPhysics(
                  parent: AlwaysScrollableScrollPhysics(),
                ),
                padding: const EdgeInsets.symmetric(horizontal: 8),
                children: [
                  _elementNavigation(
                    'Accueil',
                    Icons.home_outlined,
                  ),
                  _elementNavigation(
                    'Menu',
                    Icons.menu_book_outlined,
                    actif: true,
                  ),
                  _elementNavigation(
                    'Suggestions',
                    Icons.auto_awesome_outlined,
                  ),
                  _elementNavigation(
                    'Favoris',
                    Icons.favorite_border,
                  ),
                  _elementNavigation(
                    'Mes commandes',
                    Icons.receipt_long_outlined,
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _elementNavigation(
    String titre,
    IconData icone, {
    bool actif = false,
  }) {
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: () => naviguer(titre),
      child: Container(
        padding: const EdgeInsets.symmetric(
          horizontal: 12,
          vertical: 10,
        ),
        decoration: BoxDecoration(
          border: actif
              ? const Border(
                  bottom: BorderSide(color: orange, width: 3),
                )
              : null,
        ),
        child: Row(
          children: [
            Icon(
              icone,
              size: 17,
              color: actif ? rouge : rougeFonce,
            ),
            const SizedBox(width: 5),
            Text(
              titre,
              style: TextStyle(
                color: actif ? rouge : rougeFonce,
                fontSize: 13,
                fontWeight: actif ? FontWeight.bold : FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: creme,
      body: SafeArea(
        child: Column(
          children: [
            _buildHeader(),
            Expanded(
              child: chargement
                  ? const Center(
                      child: CircularProgressIndicator(color: rouge),
                    )
                  : erreur != null
                      ? _buildErreur()
                      : pizzaSelectionnee == null
                          ? pizzas.isEmpty
                              ? _buildVide()
                              : _buildCatalogue()
                          : _buildPersonnalisation(),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildErreur() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(
              Icons.error_outline,
              color: rouge,
              size: 55,
            ),
            const SizedBox(height: 12),
            Text(
              erreur!,
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: 15),
            ),
            const SizedBox(height: 18),
            ElevatedButton(
              onPressed: chargerPizzas,
              style: ElevatedButton.styleFrom(
                backgroundColor: rouge,
                foregroundColor: Colors.white,
              ),
              child: const Text('Réessayer'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildVide() {
    return const Center(
      child: Padding(
        padding: EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              Icons.local_pizza_outlined,
              color: orange,
              size: 65,
            ),
            SizedBox(height: 15),
            Text(
              'Aucune pizza disponible pour le moment.',
              textAlign: TextAlign.center,
              style: TextStyle(
                color: rougeFonce,
                fontSize: 17,
                fontWeight: FontWeight.bold,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCatalogue() {
    return RefreshIndicator(
      color: rouge,
      onRefresh: chargerPizzas,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const Text(
            'Choisissez votre pizza',
            style: TextStyle(
              color: rougeFonce,
              fontSize: 23,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 8),
          const Text(
            'Sélectionnez une pizza pour commencer sa personnalisation.',
            style: TextStyle(
              color: Colors.black87,
              fontSize: 14,
            ),
          ),
          const SizedBox(height: 20),
          ...pizzas.map((pizza) => _buildPizzaCard(pizza)),
        ],
      ),
    );
  }

  Widget _buildPizzaCard(dynamic pizza) {
    final imageUrl = getImageUrl(pizza['imageUrl']);

    return Card(
      margin: const EdgeInsets.only(bottom: 18),
      color: Colors.white,
      elevation: 3,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(15),
        side: const BorderSide(color: orange, width: 1),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (imageUrl != null)
            Image.network(
              imageUrl,
              height: 185,
              fit: BoxFit.cover,
              errorBuilder: (context, error, stackTrace) {
                return _imageIndisponible();
              },
            )
          else
            _imageIndisponible(),
          Padding(
            padding: const EdgeInsets.all(15),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  pizza['nom']?.toString() ?? 'Pizza',
                  style: const TextStyle(
                    color: rougeFonce,
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 7),
                Text(
                  pizza['description']?.toString() ?? '',
                  style: const TextStyle(
                    color: Colors.black87,
                    fontSize: 14,
                  ),
                ),
                const SizedBox(height: 12),
                Text(
                  'À partir de ${formaterPrix(pizza['prixBase'])}',
                  style: const TextStyle(
                    color: rouge,
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 14),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () => selectionnerPizza(pizza),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: rouge,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 13),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(10),
                      ),
                    ),
                    child: const Text(
                      'Personnaliser',
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 15,
                      ),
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

  Widget _buildPersonnalisation() {
    if (chargementOptions) {
      return const Center(
        child: CircularProgressIndicator(color: rouge),
      );
    }

    if (erreurOptions != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(
                Icons.error_outline,
                color: rouge,
                size: 50,
              ),
              const SizedBox(height: 12),
              Text(
                erreurOptions!,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 15),
              ElevatedButton(
                onPressed: () => selectionnerPizza(pizzaSelectionnee),
                style: ElevatedButton.styleFrom(
                  backgroundColor: rouge,
                  foregroundColor: Colors.white,
                ),
                child: const Text('Réessayer'),
              ),
            ],
          ),
        ),
      );
    }

    final imageUrl = getImageUrl(pizzaSelectionnee['imageUrl']);

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        TextButton.icon(
          onPressed: revenirAuCatalogue,
          icon: const Icon(Icons.arrow_back, color: rouge),
          label: const Text(
            'Retour au catalogue',
            style: TextStyle(
              color: rouge,
              fontWeight: FontWeight.bold,
            ),
          ),
          style: TextButton.styleFrom(
            alignment: Alignment.centerLeft,
          ),
        ),
        Card(
          color: Colors.white,
          elevation: 3,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(15),
          ),
          clipBehavior: Clip.antiAlias,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (imageUrl != null)
                Image.network(
                  imageUrl,
                  height: 180,
                  fit: BoxFit.cover,
                  errorBuilder: (context, error, stackTrace) {
                    return _imageIndisponible();
                  },
                )
              else
                _imageIndisponible(),
              Padding(
                padding: const EdgeInsets.all(15),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      pizzaSelectionnee['nom']?.toString() ?? 'Pizza',
                      style: const TextStyle(
                        color: rougeFonce,
                        fontSize: 22,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      pizzaSelectionnee['description']?.toString() ?? '',
                      style: const TextStyle(fontSize: 14),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'Prix de base : ${formaterPrix(pizzaSelectionnee['prixBase'])}',
                      style: const TextStyle(
                        color: rouge,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    if (widget.pizzaSurprise) ...[
                      const SizedBox(height: 8),
                      const Text(
                        'Offre Surprise Me!',
                        style: TextStyle(
                          color: rouge,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 20),
        _titreSection('1. Choisissez une taille'),
        if (tailles.isEmpty)
          _messageVide('Aucune taille disponible.')
        else
          ...tailles.map((taille) {
            final supplement = nombre(taille['supplement']);

            return _optionRadio(
              nom: taille['nom']?.toString() ?? 'Taille',
              detail: supplement > 0
                  ? '+ ${formaterPrix(supplement)}'
                  : 'Inclus',
              selectionnee: tailleSelectionnee == taille,
              onTap: () {
                setState(() => tailleSelectionnee = taille);
              },
            );
          }),
        const SizedBox(height: 18),
        _titreSection('2. Choisissez une pâte'),
        if (pates.isEmpty)
          _messageVide('Aucune pâte disponible.')
        else
          ...pates.map((pate) {
            final supplement = nombre(pate['supplement']);

            return _optionRadio(
              nom: pate['nom']?.toString() ?? 'Pâte',
              detail: supplement > 0
                  ? '+ ${formaterPrix(supplement)}'
                  : 'Inclus',
              selectionnee: pateSelectionnee == pate,
              onTap: () {
                setState(() => pateSelectionnee = pate);
              },
            );
          }),
        const SizedBox(height: 18),
        _titreSection('3. Choisissez vos garnitures'),
        const Text(
          'Les garnitures de base sont déjà incluses dans le prix.',
          style: TextStyle(
            color: Colors.black87,
            fontSize: 13,
          ),
        ),
        const SizedBox(height: 8),
        if (garnitures.isEmpty)
          _messageVide('Aucune garniture disponible.')
        else
          ...garnitures.map((garniture) {
            final id = identifiant(garniture['idGarniture']);
            final estIncluse = idsGarnituresBase.contains(id);
            final estSelectionnee =
                garnituresSelectionnees.contains(id);

            return CheckboxListTile(
              value: estSelectionnee,
              activeColor: rouge,
              contentPadding: const EdgeInsets.symmetric(horizontal: 8),
              title: Text(
                garniture['nom']?.toString() ?? 'Garniture',
                style: const TextStyle(
                  color: rougeFonce,
                  fontWeight: FontWeight.w600,
                ),
              ),
              subtitle: Text(
                estIncluse
                    ? 'Incluse'
                    : '+ ${formaterPrix(garniture['prix'])}',
              ),
              onChanged: (valeur) {
                setState(() {
                  if (valeur == true) {
                    garnituresSelectionnees.add(id);
                  } else {
                    garnituresSelectionnees.remove(id);
                  }
                });
              },
            );
          }),
        const SizedBox(height: 20),
        _buildCommentaire(),
        const SizedBox(height: 20),
        _buildResumePrix(),
        const SizedBox(height: 18),
        SizedBox(
          width: double.infinity,
          child: ElevatedButton.icon(
            onPressed: ajoutEnCours ? null : ajouterAuPanier,
            icon: ajoutEnCours
                ? const SizedBox(
                    width: 20,
                    height: 20,
                    child: CircularProgressIndicator(
                      strokeWidth: 2,
                      color: Colors.white,
                    ),
                  )
                : const Icon(Icons.shopping_cart_outlined),
            label: Text(
              ajoutEnCours
                  ? 'Ajout en cours...'
                  : 'Ajouter au panier',
              style: const TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.bold,
              ),
            ),
            style: ElevatedButton.styleFrom(
              backgroundColor: rouge,
              foregroundColor: Colors.white,
              disabledBackgroundColor: rougeFonce,
              padding: const EdgeInsets.symmetric(vertical: 16),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(10),
              ),
            ),
          ),
        ),
        const SizedBox(height: 25),
      ],
    );
  }

  Widget _buildCommentaire() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Ajouter un commentaire',
          style: TextStyle(
            color: rouge,
            fontSize: 21,
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 10),
        const Text(
          'Vous avez une demande particulière ? Indiquez-la ici.',
          style: TextStyle(
            color: Colors.black87,
            fontSize: 14,
          ),
        ),
        const SizedBox(height: 12),
        TextField(
          controller: commentaireController,
          maxLength: 500,
          maxLines: 5,
          textCapitalization: TextCapitalization.sentences,
          onChanged: (_) => setState(() {}),
          decoration: InputDecoration(
            hintText: 'Ex : pâte bien cuite, peu d’olives, sans piments...',
            hintStyle: const TextStyle(
              color: Colors.black38,
              fontSize: 13,
            ),
            filled: true,
            fillColor: Colors.white,
            counterStyle: const TextStyle(color: Colors.black54),
            contentPadding: const EdgeInsets.all(15),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: Colors.black12),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: Colors.black12),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: orange, width: 1.5),
            ),
          ),
        ),
      ],
    );
  }

  Widget _titreSection(String titre) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Text(
        titre,
        style: const TextStyle(
          color: rougeFonce,
          fontSize: 19,
          fontWeight: FontWeight.bold,
        ),
      ),
    );
  }

  Widget _optionRadio({
    required String nom,
    required String detail,
    required bool selectionnee,
    required VoidCallback onTap,
  }) {
    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      color: selectionnee ? const Color(0xFFFFE8D6) : Colors.white,
      elevation: 1,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(10),
        side: BorderSide(
          color: selectionnee ? rouge : Colors.black12,
        ),
      ),
      child: ListTile(
        onTap: onTap,
        leading: Icon(
          selectionnee
              ? Icons.radio_button_checked
              : Icons.radio_button_unchecked,
          color: selectionnee ? rouge : Colors.grey,
        ),
        title: Text(
          nom,
          style: const TextStyle(
            fontWeight: FontWeight.bold,
            color: rougeFonce,
          ),
        ),
        trailing: Text(
          detail,
          style: const TextStyle(
            color: rouge,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
    );
  }

  Widget _messageVide(String message) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Text(
        message,
        style: const TextStyle(color: Colors.black54),
      ),
    );
  }

  Widget _buildResumePrix() {
    final nomsGarnitures = garnitures
        .where(
          (garniture) => garnituresSelectionnees.contains(
            identifiant(garniture['idGarniture']),
          ),
        )
        .map((garniture) => garniture['nom'].toString())
        .toList();

    return Card(
      color: Colors.white,
      elevation: 3,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(15),
        side: const BorderSide(color: orange, width: 1.5),
      ),
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Text(
              'Votre commande',
              textAlign: TextAlign.center,
              style: TextStyle(
                color: rouge,
                fontSize: 23,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 18),
            _ligneResume(
              'Pizza',
              pizzaSelectionnee['nom']?.toString() ?? '',
            ),
            _ligneResume(
              'Taille',
              tailleSelectionnee?['nom']?.toString() ?? 'Non choisie',
            ),
            _ligneResume(
              'Pâte',
              pateSelectionnee?['nom']?.toString() ?? 'Non choisie',
            ),
            const SizedBox(height: 12),
            const Text(
              'Garnitures sélectionnées',
              style: TextStyle(
                color: rouge,
                fontSize: 17,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              nomsGarnitures.isEmpty
                  ? 'Aucune garniture sélectionnée'
                  : nomsGarnitures.join(', '),
              style: const TextStyle(
                color: Colors.black87,
                fontSize: 14,
              ),
            ),
            if (commentaireController.text.trim().isNotEmpty) ...[
              const SizedBox(height: 14),
              const Text(
                'Commentaire',
                style: TextStyle(
                  color: rouge,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 5),
              Text(
                commentaireController.text,
                style: const TextStyle(fontSize: 14),
              ),
            ],
            const Divider(
              color: orange,
              thickness: 1.5,
              height: 30,
            ),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Total',
                  style: TextStyle(
                    color: rouge,
                    fontSize: 20,
                  ),
                ),
                Text(
                  '${prixTotal.toStringAsFixed(2)} DT',
                  style: const TextStyle(
                    color: rouge,
                    fontSize: 23,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _ligneResume(String titre, String valeur) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 9),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            titre,
            style: const TextStyle(
              color: Colors.black87,
              fontSize: 14,
            ),
          ),
          const SizedBox(width: 12),
          Flexible(
            child: Text(
              valeur,
              textAlign: TextAlign.end,
              style: const TextStyle(
                color: Colors.black87,
                fontSize: 14,
                fontWeight: FontWeight.w500,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _imageIndisponible() {
    return Container(
      height: 185,
      color: const Color(0xFFFFE8D6),
      child: const Icon(
        Icons.local_pizza,
        color: orange,
        size: 75,
      ),
    );
  }
}
