
class Pizza {
  final int idPizza;
  final String nom;
  final String? description;
  final String? imageUrl;
  final double prixBase;
  final bool disponible;
  final List<int> garnitureIds;

  Pizza({
    required this.idPizza,
    required this.nom,
    this.description,
    this.imageUrl,
    required this.prixBase,
    required this.disponible,
    required this.garnitureIds,
  });

  factory Pizza.fromJson(Map<String, dynamic> json) {
    return Pizza(
      idPizza: (json['idPizza'] as num).toInt(),
      nom: json['nom'] ?? '',
      description: json['description'],
      imageUrl: json['imageUrl'],
      prixBase: (json['prixBase'] as num).toDouble(),
      disponible: json['disponible'] ?? false,
      garnitureIds: (json['garnitureIds'] as List<dynamic>? ?? [])
          .map((id) => (id as num).toInt())
          .toList(),
    );
  }
}
