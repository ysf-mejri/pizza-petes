
import 'package:flutter/material.dart';

import '../services/suivi_commande_service.dart';

import 'accueil_client_screen.dart';
import 'menu_screen.dart';
import 'favoris_screen.dart';
import 'historique_commandes_screen.dart';
import 'panier_screen.dart';

class SuiviCommandeScreen extends StatefulWidget {
  final int? idCommande;

  const SuiviCommandeScreen({
    super.key,
    this.idCommande,
  });

  @override
  State<SuiviCommandeScreen> createState() =>
      _SuiviCommandeScreenState();
}

class _SuiviCommandeScreenState extends State<SuiviCommandeScreen> {
  static const Color rouge = Color(0xFFD62828);
  static const Color rougeFonce = Color(0xFFA91D1D);
  static const Color orange = Color(0xFFF4A300);
  static const Color creme = Color(0xFFFFF8F0);
  static const Color vert = Color(0xFF2E8B57);

  final ScrollController navigationController = ScrollController();

  List<dynamic> commandes = [];
  Map<String, dynamic>? commande;

  bool chargement = true;
  bool chargementDetail = false;
  bool annulationEnCours = false;

  String? erreur;

  static const List<String> etapes = [
    'Reçue',
    'En préparation',
    'En livraison',
    'Livrée',
  ];

  @override
  void initState() {
    super.initState();

    chargerCommandes();

    PanierCompteurService.actualiser();
  }

  @override
  void dispose() {
    navigationController.dispose();
    super.dispose();
  }

  // --------------------------------------------------
  // OUTILS
  // --------------------------------------------------

  int identifiant(dynamic valeur) {
    return int.tryParse(valeur?.toString() ?? '') ?? 0;
  }

  String formaterPrix(dynamic prix) {
    final valeur =
        double.tryParse(prix?.toString() ?? '') ?? 0;

    return '${valeur.toStringAsFixed(2)} DT';
  }

  String formaterDate(dynamic date) {
    if (date == null) return 'Date indisponible';

    try {
      final valeur = DateTime.parse(date.toString());

      final jour = valeur.day.toString().padLeft(2, '0');
      final mois = valeur.month.toString().padLeft(2, '0');
      final annee = valeur.year.toString();

      return '$jour/$mois/$annee';
    } catch (_) {
      return date.toString();
    }
  }

  String nomStatut(dynamic statut) {
    switch (statut?.toString().toUpperCase()) {
      case 'EN_ATTENTE':
        return 'Commande reçue';

      case 'EN_PREPARATION':
        return 'En préparation';

      case 'PRETE':
        return 'En livraison';

      case 'LIVREE':
        return 'Commande livrée';

      case 'ANNULEE':
        return 'Commande annulée';

      default:
        return statut?.toString() ?? 'Statut inconnu';
    }
  }

  int etapeActuelle(dynamic statut) {
    switch (statut?.toString().toUpperCase()) {
      case 'EN_ATTENTE':
        return 1;

      case 'EN_PREPARATION':
        return 2;

      case 'PRETE':
        return 3;

      case 'LIVREE':
        return 4;

      default:
        return 0;
    }
  }

  void afficherMessage(String message) {
    if (!mounted) return;

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: rougeFonce,
      ),
    );
  }

  // --------------------------------------------------
  // CHARGEMENT DES COMMANDES
  // --------------------------------------------------

  Future<void> chargerCommandes() async {
    if (!mounted) return;

    setState(() {
      chargement = true;
      erreur = null;
    });

    try {
      final resultat =
          await SuiviCommandeService.getHistorique();

      if (!mounted) return;

      final liste = resultat is List
          ? resultat
          : <dynamic>[];

      final commandesActives = liste.where((element) {
        if (element is! Map) return false;

        final statut =
            element['statut']?.toString().toUpperCase();

        return statut != 'ANNULEE';
      }).toList();

      setState(() {
        commandes = commandesActives;
        chargement = false;
      });

      if (widget.idCommande != null) {
        await chargerDetail(widget.idCommande!);
      } else if (commandes.isNotEmpty && commande == null) {
        final id = identifiant(
          commandes.first['idCommande'],
        );

        if (id > 0) {
          await chargerDetail(id);
        }
      }
    } catch (e) {
      if (!mounted) return;

      setState(() {
        erreur = e
            .toString()
            .replaceFirst('Exception: ', '');
        chargement = false;
      });
    }
  }

  Future<void> chargerDetail(int id) async {
    if (id <= 0) {
      afficherMessage('Identifiant de commande invalide.');
      return;
    }

    if (!mounted) return;

    setState(() {
      chargementDetail = true;
    });

    try {
      final resultat =
          await SuiviCommandeService.getDetail(id);

      if (!mounted) return;

      if (resultat is Map) {
        setState(() {
          commande = Map<String, dynamic>.from(resultat);
          chargementDetail = false;
        });
      } else {
        throw Exception(
          'Les détails de cette commande sont indisponibles.',
        );
      }
    } catch (e) {
      if (!mounted) return;

      setState(() {
        chargementDetail = false;
      });

      afficherMessage(
        e.toString().replaceFirst('Exception: ', ''),
      );
    }
  }

  // --------------------------------------------------
  // ANNULATION
  // --------------------------------------------------

  Future<void> annulerCommande() async {
    if (commande == null) return;

    final id = identifiant(commande!['idCommande']);
    final statut =
        commande!['statut']?.toString().toUpperCase();

    if (id <= 0 || statut != 'EN_ATTENTE') {
      afficherMessage(
        'Cette commande ne peut plus être annulée.',
      );
      return;
    }

    final confirmation = await showDialog<bool>(
      context: context,
      builder: (dialogContext) {
        return AlertDialog(
          backgroundColor: creme,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(18),
          ),
          title: const Text(
            'Annuler la commande ?',
            style: TextStyle(
              color: rougeFonce,
              fontWeight: FontWeight.bold,
            ),
          ),
          content: const Text(
            'Voulez-vous vraiment annuler cette commande ?',
            style: TextStyle(height: 1.5),
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.pop(dialogContext, false);
              },
              child: const Text(
                'Retour',
                style: TextStyle(color: rougeFonce),
              ),
            ),
            ElevatedButton(
              onPressed: () {
                Navigator.pop(dialogContext, true);
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: rouge,
                foregroundColor: Colors.white,
              ),
              child: const Text('Confirmer'),
            ),
          ],
        );
      },
    );

    if (confirmation != true || !mounted) return;

    setState(() {
      annulationEnCours = true;
    });

    try {
      await SuiviCommandeService.annuler(id);

      if (!mounted) return;

      setState(() {
        annulationEnCours = false;
        commandes.removeWhere(
          (element) =>
              identifiant(element['idCommande']) == id,
        );
        commande = null;
      });

      afficherMessage('Votre commande a été annulée.');

      await chargerCommandes();
    } catch (e) {
      if (!mounted) return;

      setState(() {
        annulationEnCours = false;
      });

      afficherMessage(
        e.toString().replaceFirst('Exception: ', ''),
      );
    }
  }

  // --------------------------------------------------
  // NAVIGATION
  // --------------------------------------------------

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

  void naviguer(String destination) {
    switch (destination) {
      case 'Accueil':
        Navigator.pushAndRemoveUntil(
          context,
          MaterialPageRoute(
            builder: (_) => const AccueilClientScreen(),
          ),
          (route) => false,
        );
        break;

      case 'Menu':
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => const MenuScreen(),
          ),
        );
        break;

      case 'Suggestions':
        afficherMessage(
          'Suggestions sera bientôt disponible.',
        );
        break;

      case 'Favoris':
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => const FavorisScreen(),
          ),
        );
        break;

      case 'Mes commandes':
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => const HistoriqueCommandesScreen(),
          ),
        );
        break;

      case 'Suivi de commande':
        break;
    }
  }

  // --------------------------------------------------
  // HEADER
  // --------------------------------------------------

  Widget construireHeader() {
    return Container(
      width: double.infinity,
      color: creme,
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: 15,
              vertical: 8,
            ),
            child: Row(
              children: [
                Image.asset(
                  'assets/Logo.jpg',
                  width: 85,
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
                  builder: (context, nombre, child) {
                    return IconButton(
                      tooltip: 'Mon panier ($nombre)',
                      onPressed: ouvrirPanier,
                      icon: Stack(
                        clipBehavior: Clip.none,
                        children: [
                          const Icon(
                            Icons.shopping_cart_outlined,
                            color: rouge,
                            size: 27,
                          ),
                          if (nombre > 0)
                            Positioned(
                              right: -8,
                              top: -7,
                              child: Container(
                                constraints: const BoxConstraints(
                                  minWidth: 19,
                                  minHeight: 19,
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
                padding: const EdgeInsets.symmetric(
                  horizontal: 8,
                ),
                children: [
                  construireLienNavigation(
                    'Accueil',
                    Icons.home_outlined,
                  ),
                  construireLienNavigation(
                    'Menu',
                    Icons.menu_book_outlined,
                  ),
                  construireLienNavigation(
                    'Suggestions',
                    Icons.auto_awesome_outlined,
                  ),
                  construireLienNavigation(
                    'Favoris',
                    Icons.favorite_border,
                  ),
                  construireLienNavigation(
                    'Mes commandes',
                    Icons.receipt_long_outlined,
                  ),
                  construireLienNavigation(
                    'Suivi de commande',
                    Icons.local_shipping_outlined,
                    actif: true,
                  ),
                ],
              ),
            ),
          ),

          Container(
            height: 2,
            width: double.infinity,
            color: orange,
          ),
        ],
      ),
    );
  }

  Widget construireLienNavigation(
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
                  bottom: BorderSide(
                    color: orange,
                    width: 3,
                  ),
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
                fontWeight:
                    actif ? FontWeight.bold : FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }

  // --------------------------------------------------
  // PROGRESSION DE LA COMMANDE
  // --------------------------------------------------

  Widget construireProgression(dynamic statut) {
    final etape = etapeActuelle(statut);

    if (etape == 0) {
      return const SizedBox.shrink();
    }

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: orange.withValues(alpha: 0.6),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Avancement de votre commande',
            style: TextStyle(
              color: rougeFonce,
              fontSize: 16,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 22),
          Row(
            children: List.generate(etapes.length, (index) {
              final numero = index + 1;
              final terminee = numero <= etape;

              return Expanded(
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        children: [
                          Container(
                            width: 32,
                            height: 32,
                            decoration: BoxDecoration(
                              color: terminee
                                  ? rouge
                                  : Colors.grey.shade300,
                              shape: BoxShape.circle,
                            ),
                            child: Icon(
                              terminee
                                  ? Icons.check
                                  : Icons.circle_outlined,
                              color: terminee
                                  ? Colors.white
                                  : Colors.grey.shade600,
                              size: 17,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Text(
                            etapes[index],
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              color: terminee
                                  ? rougeFonce
                                  : Colors.grey.shade600,
                              fontSize: 10,
                              fontWeight: terminee
                                  ? FontWeight.bold
                                  : FontWeight.normal,
                            ),
                          ),
                        ],
                      ),
                    ),
                    if (index < etapes.length - 1)
                      Container(
                        height: 3,
                        width: 12,
                        margin: const EdgeInsets.only(
                          bottom: 22,
                        ),
                        color: numero < etape
                            ? rouge
                            : Colors.grey.shade300,
                      ),
                  ],
                ),
              );
            }),
          ),
          const SizedBox(height: 14),
          Center(
            child: Text(
              nomStatut(statut),
              style: const TextStyle(
                color: rouge,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
        ],
      ),
    );
  }

  // --------------------------------------------------
  // LISTE DES COMMANDES
  // --------------------------------------------------

  Widget construireListeCommandes() {
    if (commandes.isEmpty) {
      return Container(
        width: double.infinity,
        padding: const EdgeInsets.symmetric(
          horizontal: 20,
          vertical: 35,
        ),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(18),
        ),
        child: const Column(
          children: [
            Icon(
              Icons.receipt_long_outlined,
              size: 55,
              color: orange,
            ),
            SizedBox(height: 12),
            Text(
              'Aucune commande en cours.',
              textAlign: TextAlign.center,
              style: TextStyle(
                color: rougeFonce,
                fontWeight: FontWeight.bold,
                fontSize: 16,
              ),
            ),
            SizedBox(height: 6),
            Text(
              'Vos commandes apparaîtront ici.',
              textAlign: TextAlign.center,
              style: TextStyle(color: Colors.black54),
            ),
          ],
        ),
      );
    }

    return Column(
      children: commandes.map((element) {
        if (element is! Map) {
          return const SizedBox.shrink();
        }

        final c = Map<String, dynamic>.from(element);
        final id = identifiant(c['idCommande']);
        final selectionnee =
            identifiant(commande?['idCommande']) == id;

        return GestureDetector(
          onTap: () {
            if (id > 0) {
              chargerDetail(id);
            }
          },
          child: Container(
            margin: const EdgeInsets.only(bottom: 12),
            padding: const EdgeInsets.all(15),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(15),
              border: Border.all(
                color: selectionnee ? rouge : orange,
                width: selectionnee ? 2 : 0.7,
              ),
            ),
            child: Row(
              children: [
                Container(
                  width: 45,
                  height: 45,
                  decoration: const BoxDecoration(
                    color: Color(0xFFFFE3E3),
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(
                    Icons.receipt_long,
                    color: rouge,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Commande #$id',
                        style: const TextStyle(
                          color: rougeFonce,
                          fontWeight: FontWeight.bold,
                          fontSize: 15,
                        ),
                      ),
                      const SizedBox(height: 5),
                      Text(
                        formaterDate(c['dateCommande']),
                        style: const TextStyle(
                          color: Colors.black54,
                          fontSize: 12,
                        ),
                      ),
                      const SizedBox(height: 5),
                      Text(
                        nomStatut(c['statut']),
                        style: const TextStyle(
                          color: rouge,
                          fontWeight: FontWeight.w600,
                          fontSize: 12,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    Text(
                      formaterPrix(c['total']),
                      style: const TextStyle(
                        color: rougeFonce,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 5),
                    const Icon(
                      Icons.arrow_forward_ios,
                      color: orange,
                      size: 16,
                    ),
                  ],
                ),
              ],
            ),
          ),
        );
      }).toList(),
    );
  }

  // --------------------------------------------------
  // DETAILS DE LA COMMANDE
  // --------------------------------------------------

  Widget construireDetails() {
    if (chargementDetail) {
      return const Padding(
        padding: EdgeInsets.all(30),
        child: Center(
          child: CircularProgressIndicator(color: rouge),
        ),
      );
    }

    if (commande == null) {
      return const SizedBox.shrink();
    }

    final c = commande!;
    final statut = c['statut'];
    final lignes = c['lignes'] is List
        ? c['lignes'] as List
        : <dynamic>[];

    final statutNormalise =
        statut?.toString().toUpperCase();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const SizedBox(height: 22),

        const Text(
          'Détails de la commande',
          style: TextStyle(
            color: rougeFonce,
            fontSize: 20,
            fontWeight: FontWeight.bold,
          ),
        ),

        const SizedBox(height: 12),

        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: orange),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Commande #${c['idCommande'] ?? ''}',
                style: const TextStyle(
                  color: rougeFonce,
                  fontWeight: FontWeight.bold,
                  fontSize: 17,
                ),
              ),
              const SizedBox(height: 10),
              ligneInformation(
                'Date',
                formaterDate(c['dateCommande']),
              ),
              ligneInformation(
                'Méthode de réception',
                c['methode']?.toString() ?? 'Non précisée',
              ),
              ligneInformation(
                'Statut',
                nomStatut(statut),
              ),
              if (c['client'] != null)
                ligneInformation(
                  'Client',
                  c['client'].toString(),
                ),
              if (c['email'] != null)
                ligneInformation(
                  'E-mail',
                  c['email'].toString(),
                ),
            ],
          ),
        ),

        const SizedBox(height: 16),

        construireProgression(statut),

        const SizedBox(height: 18),

        const Text(
          'Articles commandés',
          style: TextStyle(
            color: rougeFonce,
            fontSize: 17,
            fontWeight: FontWeight.bold,
          ),
        ),

        const SizedBox(height: 10),

        if (lignes.isEmpty)
          const Text(
            'Aucun article disponible.',
            style: TextStyle(color: Colors.black54),
          ),

        ...lignes.map((element) {
          if (element is! Map) {
            return const SizedBox.shrink();
          }

          final ligne = element;
          final quantite = identifiant(ligne['quantite']);

          final pizza =
              ligne['pizza']?.toString() ?? 'Pizza';

          final taille =
              ligne['taille']?.toString() ?? '';

          final pate =
              ligne['pate']?.toString() ?? '';

          final prix = double.tryParse(
                ligne['prixUnitaire']?.toString() ?? '',
              ) ??
              0;

          final garnitures = ligne['garnitures'];

          return Container(
            width: double.infinity,
            margin: const EdgeInsets.only(bottom: 10),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(14),
              border: Border.all(
                color: orange.withValues(alpha: 0.5),
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Icon(
                      Icons.local_pizza,
                      color: rouge,
                      size: 25,
                    ),
                    const SizedBox(width: 9),
                    Expanded(
                      child: Text(
                        pizza,
                        style: const TextStyle(
                          color: rougeFonce,
                          fontWeight: FontWeight.bold,
                          fontSize: 15,
                        ),
                      ),
                    ),
                    Text(
                      'x${quantite > 0 ? quantite : 1}',
                      style: const TextStyle(
                        color: rouge,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 9),

                if (taille.isNotEmpty)
                  Text('Taille : $taille'),

                if (pate.isNotEmpty)
                  Text('Pâte : $pate'),

                if (garnitures is List &&
                    garnitures.isNotEmpty)
                  Text(
                    'Garnitures : ${garnitures.join(', ')}',
                  ),

                if (ligne['commentaire'] != null &&
                    ligne['commentaire']
                        .toString()
                        .trim()
                        .isNotEmpty)
                  Text(
                    'Commentaire : ${ligne['commentaire']}',
                  ),

                const SizedBox(height: 8),

                Align(
                  alignment: Alignment.centerRight,
                  child: Text(
                    formaterPrix(prix * (quantite > 0 ? quantite : 1)),
                    style: const TextStyle(
                      color: rouge,
                      fontWeight: FontWeight.bold,
                      fontSize: 15,
                    ),
                  ),
                ),
              ],
            ),
          );
        }),

        const SizedBox(height: 8),

        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(14),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'Total de la commande',
                style: TextStyle(
                  color: rougeFonce,
                  fontWeight: FontWeight.bold,
                  fontSize: 16,
                ),
              ),
              Text(
                formaterPrix(c['total']),
                style: const TextStyle(
                  color: rouge,
                  fontWeight: FontWeight.bold,
                  fontSize: 18,
                ),
              ),
            ],
          ),
        ),

        if (statutNormalise == 'EN_ATTENTE') ...[
          const SizedBox(height: 18),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              onPressed:
                  annulationEnCours ? null : annulerCommande,
              icon: annulationEnCours
                  ? const SizedBox(
                      width: 18,
                      height: 18,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        color: Colors.white,
                      ),
                    )
                  : const Icon(Icons.cancel_outlined),
              label: Text(
                annulationEnCours
                    ? 'Annulation...'
                    : 'Annuler la commande',
              ),
              style: ElevatedButton.styleFrom(
                backgroundColor: rouge,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(
                  vertical: 14,
                ),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
            ),
          ),
        ],

        if (statutNormalise == 'LIVREE') ...[
          const SizedBox(height: 14),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: const Color(0xFFE5F5EA),
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Row(
              children: [
                Icon(
                  Icons.check_circle,
                  color: vert,
                ),
                SizedBox(width: 10),
                Expanded(
                  child: Text(
                    'Votre commande a été livrée. Bon appétit !',
                    style: TextStyle(
                      color: vert,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ],
    );
  }

  Widget ligneInformation(String titre, String valeur) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 9),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            flex: 2,
            child: Text(
              titre,
              style: const TextStyle(
                color: Colors.black54,
                fontSize: 13,
              ),
            ),
          ),
          Expanded(
            flex: 3,
            child: Text(
              valeur,
              textAlign: TextAlign.end,
              style: const TextStyle(
                color: rougeFonce,
                fontWeight: FontWeight.w600,
                fontSize: 13,
              ),
            ),
          ),
        ],
      ),
    );
  }

  // --------------------------------------------------
  // FOOTER
  // --------------------------------------------------

  Widget construireFooter() {
    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(top: 25),
      padding: const EdgeInsets.symmetric(
        horizontal: 18,
        vertical: 22,
      ),
      decoration: const BoxDecoration(
        color: rougeFonce,
      ),
      child: const Column(
        children: [
          Text(
            "Pizza Pete's — Votre pizza, votre plaisir !",
            textAlign: TextAlign.center,
            style: TextStyle(
              color: Colors.white,
              fontWeight: FontWeight.bold,
              fontSize: 15,
            ),
          ),
          SizedBox(height: 10),
          Text(
            'Contact : pizzapetes@gmail.com',
            textAlign: TextAlign.center,
            style: TextStyle(
              color: Colors.white,
              fontSize: 13,
            ),
          ),
          SizedBox(height: 8),
          Text(
            "© 2026 Pizza Pete's - Tous droits réservés.",
            textAlign: TextAlign.center,
            style: TextStyle(
              color: Colors.white70,
              fontSize: 11,
            ),
          ),
        ],
      ),
    );
  }

  // --------------------------------------------------
  // CONTENU PRINCIPAL
  // --------------------------------------------------

  Widget construireContenu() {
    if (chargement) {
      return const Center(
        child: CircularProgressIndicator(color: rouge),
      );
    }

    if (erreur != null) {
      return ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(20),
        children: [
          const SizedBox(height: 100),
          const Icon(
            Icons.error_outline,
            color: rouge,
            size: 55,
          ),
          const SizedBox(height: 12),
          Text(
            erreur!,
            textAlign: TextAlign.center,
            style: const TextStyle(color: rougeFonce),
          ),
          const SizedBox(height: 18),
          Center(
            child: ElevatedButton.icon(
              onPressed: chargerCommandes,
              icon: const Icon(Icons.refresh),
              label: const Text('Réessayer'),
              style: ElevatedButton.styleFrom(
                backgroundColor: rouge,
                foregroundColor: Colors.white,
              ),
            ),
          ),
          construireFooter(),
        ],
      );
    }

    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(16, 20, 16, 0),
      children: [
        const Text(
          'Suivi de commande',
          style: TextStyle(
            color: rougeFonce,
            fontSize: 24,
            fontWeight: FontWeight.bold,
          ),
        ),

        const SizedBox(height: 7),

        const Text(
          'Consultez vos commandes et suivez leur avancement.',
          style: TextStyle(
            color: Colors.black54,
            fontSize: 13,
          ),
        ),

        const SizedBox(height: 22),

        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Text(
              'Mes commandes',
              style: TextStyle(
                color: rougeFonce,
                fontWeight: FontWeight.bold,
                fontSize: 18,
              ),
            ),
            IconButton(
              tooltip: 'Actualiser',
              onPressed: chargerCommandes,
              icon: const Icon(
                Icons.refresh,
                color: rouge,
              ),
            ),
          ],
        ),

        const SizedBox(height: 8),

        construireListeCommandes(),

        construireDetails(),

        construireFooter(),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: creme,
      body: SafeArea(
        child: Column(
          children: [
            construireHeader(),
            Expanded(
              child: RefreshIndicator(
                onRefresh: chargerCommandes,
                color: rouge,
                child: construireContenu(),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
