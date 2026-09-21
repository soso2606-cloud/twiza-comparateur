# Référence de la base de données — 21 septembre 2026

Ce dossier est une **copie de secours** de la structure complète de ta base de
données Supabase (tables, fonctions, règles de sécurité, configuration du
stockage), telle qu'elle existe réellement en ligne aujourd'hui.

## Pourquoi ce dossier existe

Jusqu'à présent, le code sur GitHub ne contenait qu'une petite partie de ta
vraie base de données (quelques tables sur 32, 2 fonctions sur 42). Tout le
reste n'existait que "en direct" dans Supabase. Si un jour tu perds l'accès à
ce projet Supabase (bug, suppression accidentelle, changement de compte...),
tout ce qui n'était pas dans le code aurait été perdu définitivement.

Avec ce dossier, la structure de ta base est maintenant **sauvegardée dans le
code**, comme le reste de ton projet.

## Ce que contient chaque fichier

- `01_tables.sql` — la structure de toutes les tables (colonnes, types).
- `02_functions.sql` — toutes les fonctions métier (paiement, admin, etc.).
- `03_policies.sql` — toutes les règles de sécurité qui protègent tes données.
- `04_storage.sql` — la configuration des dossiers de fichiers (photos,
  documents) et qui a le droit d'y accéder.

## Important — ce que ce dossier N'EST PAS

Ce n'est **pas un bouton "restaurer en un clic"**. Si tu dois un jour
recréer un projet Supabase depuis zéro, ces fichiers donneront à un
développeur (ou à moi, dans une future session) une base solide pour tout
reconstruire rapidement — mais il faudra les exécuter dans l'ordre, et
certains détails fins (données existantes, séquences, extensions
Postgres) devront être vérifiés en plus.

Pour une vraie sauvegarde "prête à restaurer" de tes données (pas juste la
structure), Supabase propose aussi des sauvegardes automatiques dans
Project Settings → Database → Backups — c'est complémentaire à ce dossier,
pas remplacé par lui.

## Correctifs de sécurité appliqués le 21/09/2026

Ce dossier reflète aussi tous les correctifs faits aujourd'hui :
- Inscription/connexion client réparée (profil créé même après confirmation
  email).
- Environ 10 tables qui étaient accessibles publiquement sans protection ont
  été refermées (dont les pièces d'identité clients et les documents
  d'agences — les deux plus sensibles).
- Le dossier de documents d'agences (`agency-documents`), qui était public,
  est maintenant privé.
- Deux fonctions dangereuses et inutilisées ont été supprimées
  (`release_wallet_funds`, `client_lookup_bookings`).

## Point de vigilance restant (non bloquant)

La table `reviews` (avis clients) accepte encore l'ajout d'avis par
n'importe qui, sans vérification qu'un même client ne poste plusieurs avis
pour une même réservation. Ce n'est pas une faille de confidentialité (les
avis sont publics par nature), juste un risque de spam/faux avis à surveiller.
