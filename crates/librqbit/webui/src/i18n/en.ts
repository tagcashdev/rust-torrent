export const en = {
  // Header & Settings
  "settings.configure": "Configure",
  "settings.viewLogs": "View logs",
  "settings.toggleDarkMode": "Toggle dark mode",
  "settings.switchToCardView": "Switch to Card View",
  "settings.switchToCompactView": "Switch to Compact View",
  "settings.language": "Language (FR / EN)",

  // Upload / Add
  "upload.torrentFile": "Upload .torrent file",
  "upload.magnetOrUrl": "Magnet / URL",
  "upload.magnetPrompt": "Enter magnet link or URL",
  "upload.add": "Add",
  "upload.cancel": "Cancel",

  // Status filters & Sort
  "filter.all": "All",
  "filter.downloading": "Downloading",
  "filter.seeding": "Seeding",
  "filter.paused": "Paused",
  "filter.error": "Error",
  "filter.searchPlaceholder": "Filter torrents...",

  "sort.id": "ID",
  "sort.name": "Name",
  "sort.size": "Size",
  "sort.progress": "Progress",
  "sort.downSpeed": "Down Speed",
  "sort.upSpeed": "Up Speed",
  "sort.eta": "ETA",

  // Table headers
  "table.id": "ID",
  "table.name": "Name",
  "table.size": "Size",
  "table.progress": "Progress",
  "table.recv": "Recv",
  "table.downSpeed": "↓ Speed",
  "table.upSpeed": "↑ Speed",
  "table.sent": "Sent",
  "table.eta": "ETA",
  "table.peers": "Peers",

  // Actions
  "action.resume": "Resume",
  "action.pause": "Pause",
  "action.delete": "Delete",
  "action.deleteDots": "Delete…",
  "action.deleteCount": "Delete ({count})…",
  "action.detailsFiles": "Details / Files",
  "action.copyInfoHash": "Copy info hash",
  "action.selected": "{count} selected",

  // States & Empty
  "state.done": "Done",
  "state.loading": "Loading...",
  "empty.noTorrents": "No torrents",
  "empty.addToStart": "Add a torrent to get started",
  "empty.selectTorrent": "Select a torrent to view details",

  // Detail Pane Tabs
  "tab.overview": "Overview",
  "tab.files": "Files",
  "tab.peers": "Peers",

  // Modals
  "modal.close": "Close",
  "modal.ok": "OK",
  "modal.save": "Save",
  "modal.deleteTitle": "Delete torrent",
  "modal.deleteConfirmSingle": "Are you sure you want to delete {name}?",
  "modal.deleteConfirmMulti": "Are you sure you want to delete {count} torrents?",
  "modal.deleteFiles": "Also delete downloaded files from disk",
  "modal.deleting": "Deleting...",
  "modal.logsTitle": "Logs",
  "modal.configTitle": "Configuration",
  "modal.rateLimits": "Rate limits",
  "modal.detailsTitle": "Torrent details",
  "modal.selectFilesTitle": "Select files",
  "modal.outputFolder": "Output folder",

  // Categories & Move
  "modal.categories": "Categories",
  "category.label": "Category",
  "category.none": "None (custom / default)",
  "category.name": "Category name",
  "category.folder": "Output folder",
  "category.add": "Add / Update",
  "category.edit": "Edit",
  "category.save": "Save",
  "category.moving": "Updating and moving torrents...",
  "category.empty": "No categories configured.",
  "action.moveFolder": "Change folder / Move…",
  "action.reannounce": "Force re-announce / Find peers",
  "action.recheck": "Force recheck",
  "action.renameFiles": "Rename files…",
  "modal.renameTitle": "Rename files",
  "modal.renameOriginal": "Original",
  "modal.renameSubmit": "Rename",
  "modal.renameReset": "Reset to original",
  "modal.renameTmdbFile": "TMDb name",
  "modal.renameTmdbFolder": "TMDb folder + name",
  "modal.moveTitle": "Move torrent",
  "modal.moveTitleMulti": "Move {count} torrents",
  "modal.moveMoving": "Moving files...",
  "modal.moveSubmit": "Move",

  // Folder picker
  "fs.browseTitle": "Choose folder",
  "fs.drives": "Drives",
  "fs.selectCurrent": "Select this folder",
  "fs.empty": "No subfolders",
  "fs.browse": "Browse",

  // TMDb
  "modal.tmdb": "TMDb",
  "tmdb.apiKey": "TMDb API Key (v3) or Bearer Token (v4)",
  "tmdb.apiKeyPlaceholder": "Paste your TMDb API key...",
  "tmdb.language": "Language",
  "tmdb.save": "Save",
  "tmdb.saved": "TMDb configuration saved.",
  "tmdb.configured": "Configured ({preview})",
  "tmdb.help": "Used to fetch movie/TV posters automatically in Overview.",

  // Errors
  "error.dismiss": "Dismiss",
} as const;

export type TranslationKey = keyof typeof en;

