# Fonctionnalités Kinex

## 🎯 Système de Grades

L'app utilise un système de grades basé sur le total de répétitions de tous les mouvements :

- **🌟 Débutant** : 0-50 répétitions totales
- **💪 Athlète** : 51-150 répétitions totales  
- **🔥 Maître** : 151-300 répétitions totales
- **👑 Légende** : 301+ répétitions totales

Le Dashboard affiche :
- Votre grade actuel avec icône et couleur
- Progression vers le prochain grade
- Nombre de répétitions restantes pour atteindre le niveau supérieur

## 🔔 Notifications

Les notifications sont automatiquement planifiées pour chaque séance d'entraînement :

- **Timing** : 1 heure avant chaque séance
- **Messages dynamiques** : 
  - "C'est l'heure de tes pompes ! Ta cible de 50 reps ne va pas s'atteindre toute seule ! 💪"
  - "Séance Volume prévue aujourd'hui ! Prêt à repousser tes limites ? 🔥"
  - Et plus encore...

Les notifications sont configurées automatiquement lors de la génération du programme.

### Permissions

L'app demande automatiquement les permissions de notification au premier lancement.

## 📊 Graphiques de Progression

Utilisation de `react-native-gifted-charts` pour afficher :

- **Courbes ascendantes** pour chaque mouvement (Pompes, Tractions, Dips, Squats)
- **Données basées sur les Tests Max** : Les graphiques utilisent les résultats des tests max toutes les 2 semaines
- **Progression simulée** : Si peu de données sont disponibles, une progression estimée est affichée
- **Design cohérent** : Couleur Electric Lime (#ccff00), fond sombre

### Affichage

Chaque graphique montre :
- La courbe de progression avec zone remplie
- Points de données par semaine
- Valeur de départ (baseline)
- Valeur actuelle
- Axes avec labels

## 🎨 Intégration Dashboard

Toutes ces fonctionnalités sont intégrées dans le Dashboard :

1. **Grade Card** en haut
2. **Message de motivation** dynamique
3. **Barres de progression** pour chaque mouvement
4. **Graphiques de progression** pour visualiser l'évolution
5. **Statistiques** (séances complétées, semaines, total)

## 🔄 Mise à jour automatique

- Les **max actuels** sont mis à jour après chaque séance
- Les **grades** sont recalculés automatiquement
- Les **graphiques** se mettent à jour avec les nouvelles données
- Les **notifications** sont planifiées pour toutes les séances futures

## 📱 Expérience Utilisateur

- **Design cohérent** : Dark Mode avec Electric Lime et Cyber Violet
- **Animations fluides** : Barres de progression animées
- **Feedback visuel** : Grades avec couleurs et icônes
- **Motivation continue** : Messages dynamiques et progression visible