# Twiza Mobility — plan de remédiation sécurité et qualité

## État
Branche de travail : `security/full-site-corrections`
Branche de production présumée : `main`
Aucune modification de production effectuée.

## Corrections commencées dans cette branche

- [x] Calculer côté serveur les frais de réservation à partir des dates stockées en base, et ne pas accepter le montant envoyé par le navigateur.
- [x] Vérifier la réservation et le véhicule avant de créer une session Stripe.
- [x] Utiliser une URL de site configurée plutôt que l'en-tête Origin du client pour les retours Stripe.
- [x] Vérifier le statut Stripe, l'identifiant de réservation, la référence client, la devise et le montant exact avant de marquer la réservation payée.
- [x] Lier la session Stripe à la réservation et éviter les mises à jour concurrentes qui écraseraient un état non attendu.
- [x] Restreindre l'endpoint d'envoi d'e-mail de confirmation à un appel interne authentifié et échapper les champs dynamiques dans le HTML.

## Configuration requise avant test de bout en bout

Ajouter dans Vercel (Preview et Production) une variable d'environnement secrète nommée `TWIZA_INTERNAL_API_SECRET`, avec la même valeur secrète aléatoire forte dans les deux environnements concernés. Ne jamais mettre cette valeur dans le code, dans le navigateur ou dans GitHub. Si cette variable n'est pas définie, l'endpoint d'e-mail refuse volontairement les requêtes.

Vérifier également que `NEXT_PUBLIC_SITE_URL` est définie sur l'URL canonique prévue pour l'environnement de test. Pour la production, l'URL attendue est `https://www.twizamobility.com`, sauf si le domaine canonique du projet est différent.

## Correctifs restants — bloquants avant une mise en production

### Paiements et réservations
- [ ] Décider comment autoriser les réservations anonymes sans permettre à quiconque connaissant un UUID de payer ou consulter une réservation d'autrui.
- [ ] Ajouter un webhook Stripe signé pour traiter les événements de paiement de façon fiable même si le client ne revient pas sur la page de confirmation.
- [ ] Confirmer que le montant, la devise, le propriétaire et l'état de la réservation sont validés sur tous les chemins de paiement.
- [ ] Tester expiration, annulation, double clic, rafraîchissement, paiement dupliqué et échec d'envoi d'e-mail.
- [ ] Revoir les règles de disponibilité et empêcher deux réservations concurrentes pour le même véhicule et les mêmes dates.

### Authentification et autorisations
- [ ] Vérifier toutes les routes API : identité, rôle, propriété de la ressource, validation de schéma, limites de débit et réponses d'erreur.
- [ ] Faire appliquer les rôles d'administration et SAV dans les fonctions SQL, pas uniquement dans l'interface.
- [ ] Vérifier les règles RLS sur toutes les tables avec deux comptes clients, deux agences et un compte admin/SAV.
- [ ] Réviser les fonctions SQL SECURITY DEFINER, leur search_path et les droits EXECUTE accordés.
- [ ] Vérifier les parcours de récupération de mot de passe, confirmation d'e-mail et changement d'adresse e-mail.

### Fichiers et données personnelles
- [ ] Rendre privés les états des lieux si leur contenu peut servir de preuve, et vérifier la propriété pour lecture, création, modification et suppression.
- [ ] Restreindre les règles d'upload de documents d'agence et de pièces d'identité au chemin de l'agence ou du dossier concerné.
- [ ] Vérifier l'accès aux factures PDF, documents de vérification, CV et pièces d'identité.
- [ ] Vérifier la suppression, la conservation et l'accès aux données personnelles.

### Marketplace automobile
- [ ] Vérifier création, édition, publication, suspension et suppression d'annonces par propriétaire.
- [ ] Vérifier que les annonces publiques n'exposent que les champs prévus et que les annonces non disponibles ou non validées ne sont pas publiées.
- [ ] Vérifier les filtres, pagination, recherche, photos, prix, villes et affichage mobile.
- [ ] Vérifier que les messages, coordonnées et contacts ne permettent pas de lire ou modifier les données d'une autre agence.
- [ ] Tester les annonces dupliquées, contenus abusifs et processus de modération.

### E-mails et fonctions IA
- [ ] Protéger l'envoi de réponses SAV par authentification et rôle autorisé.
- [ ] Protéger les routes IA par authentification/autorisation, validation stricte, limite de taille et limite de fréquence.
- [ ] Échapper tous les contenus utilisateur dans les e-mails et les interfaces HTML.
- [ ] Éviter les journaux contenant des données personnelles ou des secrets.

### Qualité et livraison
- [ ] Vérifier le build, TypeScript, ESLint et les dépendances.
- [ ] Ajouter des tests automatisés pour les règles d'accès, les réservations et Stripe.
- [ ] Vérifier les sauvegardes Supabase et la procédure de restauration.
- [ ] Comparer les migrations avec le schéma réellement déployé avant toute migration.
- [ ] Vérifier les paramètres Vercel, domaines, variables d'environnement, logs et déploiement Preview.
- [ ] Faire une recette complète client/agence/admin/marketplace sur Preview.
- [ ] Déployer uniquement après revue du diff, validation des tests et sauvegarde.

## Scénarios minimums de recette

1. Un client ne peut pas lire les réservations d'un autre client.
2. Une agence ne peut pas consulter ou modifier les réservations, documents, véhicules, factures et états des lieux d'une autre agence.
3. Un agent SAV ne peut pas appeler les opérations réservées à un administrateur complet.
4. Un montant Stripe modifié côté navigateur ne modifie jamais le montant attendu en base.
5. Une session Stripe payée pour une autre réservation, un autre montant ou une autre devise ne confirme jamais cette réservation.
6. Une session annulée, expirée ou non payée ne marque jamais la réservation comme payée.
7. Un utilisateur non autorisé ne peut pas envoyer des e-mails au nom de Twiza ni consommer les fonctions IA.
8. Une photo d'état des lieux et un document privé ne sont pas accessibles publiquement.
9. Les véhicules et annonces publics n'exposent que les champs explicitement prévus.
10. Les parcours principaux fonctionnent sur mobile et desktop.

## Limites de cette revue

Ce document suit les constats du code source. Il ne prouve pas l'état de la configuration Supabase/Vercel en production et ne remplace pas un test d'intrusion ni une recette sur l'environnement Preview.
