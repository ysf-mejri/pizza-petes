class Garniture {
  final int idGarniture;
  final String nom;
  final double prix;
  final bool disponible;

  Garniture({
    required this.idGarniture,
    required this.nom,
    required this.prix,
    required this.disponible,
  });

  factory Garniture.fromJson(Map<String, dynamic> json) {
    return Garniture(
      idGarniture: (json['idGarniture'] as num).toInt(),
      nom: json['nom'] ?? '',
      prix: (json['prix'] as num).toDouble(),
      disponible: json['disponible'] ?? false,
    );
  }
}
