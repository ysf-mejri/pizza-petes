class Taille {
  final int idTaille;
  final String nom;
  final double supplement;

  Taille({
    required this.idTaille,
    required this.nom,
    required this.supplement,
  });

  factory Taille.fromJson(Map<String, dynamic> json) {
    return Taille(
      idTaille: (json['idTaille'] as num).toInt(),
      nom: json['nom'] ?? '',
      supplement: (json['supplement'] as num).toDouble(),
    );
  }
}
