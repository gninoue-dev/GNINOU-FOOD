# GNINOU_FOOD

Site de commande et de livraison de repas à Abidjan : plats ivoiriens, plats du monde, douceurs et boissons.
Site statique en HTML, CSS et JavaScript, sans framework et sans étape de build.

## Fonctionnalités

- 4 menus (plats ivoiriens, étrangers, douceurs, boissons) avec recherche, filtres (épicé, végétarien, 18+), tri et prix maximum.
- Recherche globale avec suggestions et fiche détaillée de chaque plat (quantité, précision pour la cuisine, plats similaires).
- Panier enregistré dans le navigateur, tiroir panier sur toutes les pages, code promo, frais de livraison par commune et livraison offerte à partir d'un montant.
- Commande en 3 étapes (livraison, paiement Mobile Money ou espèces, confirmation) avec une demande de paiement simulée sur un téléphone dessiné.
- Suivi sur une carte d'Abidjan dessinée : la moto avance par étapes, avec un bouton pour accélérer la démo.
- Écran cuisine (`Outils_site/cuisine.html`) : faire avancer un ticket fait avancer le suivi du client.
- Discussion de démonstration : réponses automatiques calculées avec les données du site.
- Note du repas de 1 à 5 piments, visible dans le compte et en cuisine.
- Comptes clients, favoris, historique de commandes et bouton « Recommander ».
- Commune choisie dès l'accueil : le délai et les frais affichés sont ceux de la commune.
- Quantités réglables sur les cartes, barre du panier sur téléphone, boisson conseillée avec chaque plat.
- Ouvert ou fermé selon l'heure d'Abidjan, heure d'arrivée estimée et ticket de maquis après la commande.
- Thème clair et sombre, version mobile, accessibilité au clavier.

C'est un site de démonstration, le restaurant est fictif : comptes et commandes sont enregistrés uniquement dans le navigateur, et aucun paiement n'est réellement débité.

## Lancer le site

```
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000.

## Avant d'envoyer une nouvelle version

`sh version.sh` ajoute un numéro de version aux fichiers CSS et JavaScript, pour que les visiteurs ne gardent pas l'ancienne copie.

## Modifier le contenu

Tout se règle dans `js/donnees.js` :

- **Plats :** nom, prix, description, photo, tags.
- **Communes livrées :** frais et délais.
- **Boissons conseillées :** la liste `ACCORDS`.
- **Réglages :** horaires et dernière commande, codes promo, seuil de la livraison offerte.

## Crédits

Les photos de `res/images/` viennent de Wikimedia Commons, sous licences libres ; la liste complète est sur la page `Outils_site/credits.html`.
Le logo appartient à DEV-GNINOUE. Les autres photos sont des images d'illustration.

© DEV-GNINOUE. Tous droits réservés.
