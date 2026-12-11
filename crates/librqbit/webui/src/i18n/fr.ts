import type { TranslationKey } from "./en";

export const fr: Record<TranslationKey, string> = {
  // En-tête & Paramètres
  "settings.configure": "Configurer",
  "settings.viewLogs": "Voir les journaux",
  "settings.toggleDarkMode": "Basculer le mode sombre",
  "settings.switchToCardView": "Passer en vue cartes",
  "settings.switchToCompactView": "Passer en vue compacte",
  "settings.language": "Langue (FR / EN)",

  // Ajout de torrents
  "upload.torrentFile": "Ajouter un .torrent",
  "upload.magnetOrUrl": "Magnet / URL",
  "upload.magnetPrompt": "Entrez un lien magnet ou une URL",
  "upload.add": "Ajouter",
  "upload.cancel": "Annuler",

  // Filtres & Tri
  "filter.all": "Tous",
  "filter.downloading": "En cours",
  "filter.seeding": "Partage",
  "filter.paused": "En pause",
  "filter.error": "Erreur",
  "filter.searchPlaceholder": "Filtrer les torrents...",

  "sort.id": "ID",
  "sort.name": "Nom",
  "sort.size": "Taille",
  "sort.progress": "Progression",
  "sort.downSpeed": "Vitesse ↓",
  "sort.upSpeed": "Vitesse ↑",
  "sort.eta": "Temps restant",

  // En-têtes du tableau
  "table.id": "ID",
  "table.name": "Nom",
  "table.size": "Taille",
  "table.progress": "Progrès",
  "table.recv": "Reçu",
  "table.downSpeed": "↓ Vitesse",
  "table.upSpeed": "↑ Vitesse",
  "table.sent": "Envoyé",
  "table.eta": "Restant",
  "table.peers": "Pairs",

  // Actions
  "action.resume": "Reprendre",
  "action.pause": "Pause",
  "action.delete": "Supprimer",
  "action.deleteDots": "Supprimer…",
  "action.deleteCount": "Supprimer ({count})…",
  "action.detailsFiles": "Détails / Fichiers",
  "action.copyInfoHash": "Copier l'info hash",
  "action.selected": "{count} sélectionné(s)",

  // États & Vide
  "state.done": "Terminé",
  "state.loading": "Chargement...",
  "empty.noTorrents": "Aucun torrent",
  "empty.addToStart": "Ajoutez un torrent pour commencer",
  "empty.selectTorrent": "Sélectionnez un torrent pour voir les détails",

  // Onglets de détails
  "tab.overview": "Aperçu",
  "tab.files": "Fichiers",
  "tab.peers": "Pairs",

  // Modales
  "modal.close": "Fermer",
  "modal.ok": "OK",
  "modal.save": "Enregistrer",
  "modal.deleteTitle": "Supprimer le torrent",
  "modal.deleteConfirmSingle": "Voulez-vous vraiment supprimer {name} ?",
  "modal.deleteConfirmMulti": "Voulez-vous vraiment supprimer {count} torrents ?",
  "modal.deleteFiles": "Supprimer aussi les fichiers téléchargés du disque",
  "modal.deleting": "Suppression...",
  "modal.logsTitle": "Journaux",
  "modal.configTitle": "Configuration",
  "modal.rateLimits": "Limites de débit",
  "modal.detailsTitle": "Détails du torrent",
  "modal.selectFilesTitle": "Sélectionner les fichiers",
  "modal.outputFolder": "Dossier de destination",

  // Catégories & Déplacement
  "modal.categories": "Catégories",
  "category.label": "Catégorie",
  "category.none": "Aucune (personnalisé / défaut)",
  "category.name": "Nom de la catégorie",
  "category.folder": "Dossier de destination",
  "category.add": "Ajouter / Mettre à jour",
  "category.edit": "Modifier",
  "category.save": "Enregistrer",
  "category.moving": "Mise à jour et déplacement des torrents...",
  "category.empty": "Aucune catégorie configurée.",
  "action.moveFolder": "Changer de dossier / Déplacer…",
  "action.reannounce": "Relancer la recherche de pairs",
  "action.recheck": "Revérifier les données",
  "action.renameFiles": "Renommer les fichiers…",
  "modal.renameTitle": "Renommer les fichiers",
  "modal.renameOriginal": "Original",
  "modal.renameSubmit": "Renommer",
  "modal.renameReset": "Nom d'origine",
  "modal.renameTmdbFile": "Nom TMDb",
  "modal.renameTmdbFolder": "Dossier + nom TMDb",
  "modal.moveTitle": "Déplacer le torrent",
  "modal.moveTitleMulti": "Déplacer {count} torrents",
  "modal.moveMoving": "Déplacement des fichiers...",
  "modal.moveSubmit": "Déplacer",

  // Explorateur de dossiers
  "fs.browseTitle": "Choisir un dossier",
  "fs.drives": "Lecteurs",
  "fs.selectCurrent": "Sélectionner ce dossier",
  "fs.empty": "Aucun sous-dossier",
  "fs.browse": "Parcourir",

  // TMDb
  "modal.tmdb": "TMDb",
  "tmdb.apiKey": "Clé API TMDb (v3) ou Token Bearer (v4)",
  "tmdb.apiKeyPlaceholder": "Collez votre clé API TMDb...",
  "tmdb.language": "Langue",
  "tmdb.save": "Enregistrer",
  "tmdb.saved": "Configuration TMDb enregistrée.",
  "tmdb.configured": "Configurée ({preview})",
  "tmdb.help": "Permet d'afficher automatiquement l'affiche des films et séries dans Aperçu.",

  // Erreurs
  "error.dismiss": "Fermer",
};

