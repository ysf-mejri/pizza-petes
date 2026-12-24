
class ArticlePanier {
  final int idArticle;
  final String nomPizza;
  final String nomTaille;
  final String nomPate;
  final List<String> garnitures;
  final int quantite;
  final double prixUnitaire;
  final double sousTotal;

  ArticlePanier({
    required this.idArticle,
    required this.nomPizza,
    required this.nomTaille,
    required this.nomPate,
    required this.garnitures,
    required this.quantite,
    required this.prixUnitaire,
    required this.sousTotal,
  });

  factory ArticlePanier.fromJson(Map<String, dynamic> json) {
    return ArticlePanier(
      idArticle: (json['idArticle'] as num).toInt(),
      nomPizza: json['nomPizza'] ?? '',
      nomTaille: json['nomTaille'] ?? '',
      nomPate: json['nomPate'] ?? '',
      garnitures: (json['garnitures'] as List<dynamic>? ?? [])
          .map((item) => item.toString())
          .toList(),
      quantite: (json['quantite'] as num).toInt(),
      prixUnitaire: (json['prixUnitaire'] as num).toDouble(),
      sousTotal: (json['sousTotal'] as num).toDouble(),
    );
  }
}
