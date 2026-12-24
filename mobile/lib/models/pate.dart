class Pate {
  final int idPate;
  final String nom;
  final double supplement;

  Pate({
    required this.idPate,
    required this.nom,
    required this.supplement,
  });

  factory Pate.fromJson(Map<String, dynamic> json) {
    return Pate(
      idPate: (json['idPate'] as num).toInt(),
      nom: json['nom'] ?? '',
      supplement: (json['supplement'] as num).toDouble(),
    );
  }
}
