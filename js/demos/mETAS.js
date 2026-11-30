/* Réplique interactive de mETAS : éditeur de métadonnées MP4 / M4V (affiche et champs, liste des films, recherche).
   Films, personnes, studios, fichiers et affiches entièrement fictifs ; tout est en mémoire, aucune requête n'est envoyée. */
import { h, css, wm, sfx, brand, icon, S as WS } from './kit.js';
import { lang } from '../i18n.js';
import { on } from '../core.js';

const CSS = 'css/demos/mETAS.css', ID = 'mETAS';
const LANGS = ['fr', 'en', 'es', 'it'];
/* Libellés repris de L10n.swift de l'appli, dans l'ordre fr, en, es, it. */
const STR = {
  "about.authors": ["Starbudweiser & Claude Code (Anthropic)", "Starbudweiser & Claude Code (Anthropic)", "Starbudweiser & Claude Code (Anthropic)", "Starbudweiser & Claude Code (Anthropic)"],
  "about.credit": ["Inspiré de MetaMovie (AppFacture), sans lien avec ses auteurs.\nDESKTOP MAC TOOLKIT", "Inspired by MetaMovie (AppFacture), not affiliated with its authors.\nDESKTOP MAC TOOLKIT", "Inspirado en MetaMovie (AppFacture), sin relación con sus autores.\nDESKTOP MAC TOOLKIT", "Ispirato a MetaMovie (AppFacture), senza legami con i suoi autori.\nDESKTOP MAC TOOLKIT"],
  "about.disclaimer": ["Fourni en l'état, sans garantie.", "Provided as is, without warranty.", "Se ofrece tal cual, sin garantía.", "Fornito così com'è, senza garanzia."],
  "about.license": ["Licence MIT. © 2026 Starbudweiser.", "MIT License. © 2026 Starbudweiser.", "Licencia MIT. © 2026 Starbudweiser.", "Licenza MIT. © 2026 Starbudweiser."],
  "about.menu": ["À propos de mETAS", "About mETAS", "Acerca de mETAS", "Informazioni su mETAS"],
  "about.support": ["Soutenir le projet", "Support the project", "Apoyar el proyecto", "Sostieni il progetto"],
  "about.tagline": ["Métadonnées, affiches, chapitres et sous-titres de vos fichiers MP4 et M4V.", "Metadata, covers, chapters and subtitles for your MP4 and M4V files.", "Metadatos, carátulas, capítulos y subtítulos de sus archivos MP4 y M4V.", "Metadati, copertine, capitoli e sottotitoli dei vostri file MP4 e M4V."],
  "about.version": ["Version %@ (%@)", "Version %@ (%@)", "Versión %@ (%@)", "Versione %@ (%@)"],
  "adv.account": ["Compte", "Account ID", "Cuenta", "Account"],
  "adv.atoms": ["Atomes iTunes / MP4 avancés", "Advanced iTunes / MP4 atoms", "Átomos avanzados iTunes / MP4", "Atomi iTunes / MP4 avanzati"],
  "adv.by": ["Encodé par", "Encoded by", "Codificado por", "Codificato da"],
  "adv.compilation": ["Compilation (cpil)", "Compilation (cpil)", "Recopilación (cpil)", "Compilation (cpil)"],
  "adv.copyright": ["Droits", "Copyright", "Derechos", "Copyright"],
  "adv.gapless": ["Sans blanc (pgap)", "Gapless (pgap)", "Sin pausas (pgap)", "Senza pause (pgap)"],
  "adv.kind": ["Type de média", "Media kind", "Tipo de medio", "Tipo di media"],
  "adv.purchase": ["Achat", "Purchase date", "Compra", "Acquisto"],
  "adv.sort": ["Tri", "Sort name", "Orden", "Ordinamento"],
  "adv.title": ["Balises avancées et réglages", "Advanced tags and settings", "Etiquetas avanzadas y ajustes", "Tag avanzati e impostazioni"],
  "adv.tool": ["Outil", "Encoding tool", "Herramienta", "Strumento"],
  "btn.close": ["Fermer", "Close", "Cerrar", "Chiudi"],
  "btn.ok": ["OK", "OK", "OK", "OK"],
  "busy.cover": ["Téléchargement de l'affiche et copie…", "Downloading the cover and copying…", "Descargando la carátula y copiando…", "Download della copertina e copia…"],
  "busy.details": ["Récupération des résumés et des affiches…", "Fetching descriptions and covers…", "Obteniendo descripciones y carátulas…", "Recupero di descrizioni e copertine…"],
  "busy.search": ["Recherche de films…", "Searching for movies…", "Buscando películas…", "Ricerca dei film…"],
  "busy.writing": ["Écriture des métadonnées MP4…", "Writing MP4 metadata…", "Escribiendo metadatos MP4…", "Scrittura dei metadati MP4…"],
  "ch.add": ["+ Ajouter un chapitre", "+ Add a chapter", "+ Añadir capítulo", "+ Aggiungi capitolo"],
  "ch.clear": ["Tout effacer", "Clear all", "Borrar todo", "Cancella tutto"],
  "ch.generate": ["Générer (%d min)", "Generate (%d min)", "Generar (%d min)", "Genera (%d min)"],
  "ch.import": ["Importer XML / TXT", "Import XML / TXT", "Importar XML / TXT", "Importa XML / TXT"],
  "ch.title": ["Titre du chapitre", "Chapter title", "Título del capítulo", "Titolo del capitolo"],
  "chapter.default": ["Chapitre %d", "Chapter %d", "Capítulo %d", "Capitolo %d"],
  "e.oskey": ["Clé API OpenSubtitles manquante. Ajoutez-la dans les réglages ou importez un fichier .srt.", "OpenSubtitles API key missing. Add it in Settings or import an .srt file.", "Falta la clave de OpenSubtitles. Añádala en Ajustes o importe un .srt.", "Manca la chiave OpenSubtitles. Aggiungetela nelle impostazioni o importate un .srt."],
  "ed.chapters": ["Chapitres", "Chapters", "Capítulos", "Capitoli"],
  "ed.chapters.help": ["Éditer ou importer les chapitres", "Edit or import chapters", "Editar o importar capítulos", "Modifica o importa capitoli"],
  "ed.choose": ["Choisir", "Choose", "Elegir", "Scegli"],
  "ed.cover": ["Affiche", "Cover", "Carátula", "Copertina"],
  "ed.dropcover": ["Déposer une affiche\nou cliquer", "Drop a cover\nor click", "Suelte una carátula\no haga clic", "Trascinate una copertina\no fate clic"],
  "ed.editchapters": ["Éditer les chapitres…", "Edit chapters…", "Editar capítulos…", "Modifica capitoli…"],
  "ed.generate": ["Générer toutes les %d min", "Generate every %d min", "Generar cada %d min", "Genera ogni %d min"],
  "ed.importchapters": ["Importer XML / TXT…", "Import XML / TXT…", "Importar XML / TXT…", "Importa XML / TXT…"],
  "ed.info": ["Informations du film", "Movie Information", "Información de la película", "Informazioni sul film"],
  "ed.long": ["Résumé long", "Long Description", "Descripción larga", "Descrizione estesa"],
  "ed.nchapters": ["%d chapitre(s)", "%d chapter(s)", "%d capítulo(s)", "%d capitolo/i"],
  "ed.nochapters": ["Aucun chapitre", "No chapters", "Sin capítulos", "Nessun capitolo"],
  "ed.removecover": ["Supprimer", "Delete", "Eliminar", "Elimina"],
  "ed.short": ["Résumé court", "Short Description", "Descripción corta", "Descrizione breve"],
  "ed.subs.help": ["Importer un .srt ou chercher sur OpenSubtitles", "Import an .srt or search OpenSubtitles", "Importar un .srt o buscar en OpenSubtitles", "Importa un .srt o cerca su OpenSubtitles"],
  "ed.subtitles": ["Sous-titres", "Subtitles", "Subtítulos", "Sottotitoli"],
  "explicit.clean": ["Édulcoré", "Clean", "Limpio", "Pulito"],
  "explicit.explicit": ["Explicite", "Explicit", "Explícito", "Esplicito"],
  "explicit.none": ["Aucun", "None", "Ninguno", "Nessuno"],
  "f.actors": ["Acteurs", "Actors", "Reparto", "Attori"],
  "f.date": ["AAAA-MM-JJ", "YYYY-MM-DD", "AAAA-MM-DD", "AAAA-MM-GG"],
  "f.director": ["Réalisation", "Director", "Dirección", "Regia"],
  "f.explicit": ["Contenu", "Explicit", "Contenido", "Contenuto"],
  "f.format": ["Format", "Format", "Formato", "Formato"],
  "f.genre": ["Genre", "Genre", "Género", "Genere"],
  "f.producer": ["Production", "Producer", "Producción", "Produzione"],
  "f.rating": ["Classement", "Rating", "Calificación", "Divieto"],
  "f.release": ["Sortie", "Release", "Estreno", "Uscita"],
  "f.studio": ["Studio", "Studio", "Estudio", "Studio"],
  "f.title": ["Titre", "Title", "Título", "Titolo"],
  "f.writer": ["Scénario", "Writer", "Guion", "Soggetto"],
  "footer.ready": ["Prêt. Glissez-déposez des fichiers MP4 ou M4V dans la liste.", "Ready. Drag and drop MP4 or M4V files onto the list.", "Listo. Arrastre archivos MP4 o M4V a la lista.", "Pronto. Trascinate file MP4 o M4V nella lista."],
  "kind.clip": ["Clip (6)", "Music video (6)", "Videoclip (6)", "Videoclip (6)"],
  "kind.movie": ["Film (9)", "Movie (9)", "Película (9)", "Film (9)"],
  "kind.tv": ["Série (10)", "TV show (10)", "Serie (10)", "Serie TV (10)"],
  "lang.original": ["Originale", "Original", "Original", "Originale"],
  "list.applyall": ["Appliquer à toute la liste", "Apply to the whole list", "Aplicar a toda la lista", "Applica a tutta la lista"],
  "list.copymenu": ["Copie", "Copy", "Copiar", "Copia"],
  "list.copymeta": ["Copier les métadonnées", "Copy metadata", "Copiar metadatos", "Copia metadati"],
  "list.cover": ["Image", "Art", "Foto", "Foto"],
  "list.empty": ["Aucun fichier dans la liste", "No file in the list", "Ningún archivo en la lista", "Nessun file nella lista"],
  "list.emptyhint": ["Glissez-déposez des fichiers .MP4 / .M4V\nou cliquez sur « Ouvrir ».", "Drag and drop .MP4 / .M4V files\nor click Open.", "Arrastre archivos .MP4 / .M4V\no pulse «Abrir».", "Trascinate file .MP4 / .M4V\no fate clic su «Apri»."],
  "list.h.clear": ["Effacer les tags", "Clear tags", "Borrar etiquetas", "Cancella i tag"],
  "list.h.open": ["Ouvrir des fichiers MP4 / M4V", "Open MP4 / M4V files", "Abrir archivos MP4 / M4V", "Apri file MP4 / M4V"],
  "list.h.remove": ["Retirer de la liste", "Remove from the list", "Quitar de la lista", "Rimuovi dalla lista"],
  "list.h.search": ["Rechercher le film", "Search for the movie", "Buscar la película", "Cerca il film"],
  "list.h.split": ["Isoler le titre depuis le nom de fichier", "Extract the title from the file name", "Extraer el título del nombre de archivo", "Estrai il titolo dal nome del file"],
  "list.h.tagall": ["Taguer tous les fichiers", "Tag all files", "Etiquetar todos los archivos", "Tagga tutti i file"],
  "list.nofile": ["Fiche sans fichier lié", "Entry with no linked file", "Ficha sin archivo", "Scheda senza file"],
  "list.paste": ["Coller sur la sélection", "Paste onto selection", "Pegar en la selección", "Incolla sulla selezione"],
  "list.status": ["État", "Status", "Estado", "Stato"],
  "list.title": ["Films", "Movie List", "Películas", "Film"],
  "m.applied": ["Métadonnées appliquées à toute la liste.", "Metadata applied to the whole list.", "Metadatos aplicados a toda la lista.", "Metadati applicati a tutta la lista."],
  "m.cleared": ["Métadonnées effacées pour %@.", "Metadata cleared for %@.", "Metadatos borrados de %@.", "Metadati cancellati per %@."],
  "m.copied": ["Métadonnées copiées depuis « %@ ».", "Metadata copied from “%@”.", "Metadatos copiados de «%@».", "Metadati copiati da «%@»."],
  "m.copy.fill": ["Informations copiées (champs vides seulement).", "Details copied (empty fields only).", "Datos copiados (solo campos vacíos).", "Dati copiati (solo campi vuoti)."],
  "m.copy.over": ["Informations copiées (remplacement).", "Details copied (overwrite).", "Datos copiados (reemplazo).", "Dati copiati (sovrascrittura)."],
  "m.draft": ["Nouvelle fiche vierge créée.", "Blank entry created.", "Ficha en blanco creada.", "Nuova scheda vuota creata."],
  "m.draftname": ["Film %d", "Movie %d", "Película %d", "Film %d"],
  "m.generated": ["%d chapitre(s) généré(s), un toutes les %d min.", "%d chapter(s) generated, one every %d min.", "%d capítulo(s) generado(s), uno cada %d min.", "%d capitoli generati, uno ogni %d min."],
  "m.imported": ["%d chapitre(s) importé(s).", "%d chapter(s) imported.", "%d capítulo(s) importado(s).", "%d capitoli importati."],
  "m.loaded": ["%d fichier(s) chargé(s).", "%d file(s) loaded.", "%d archivo(s) cargado(s).", "%d file caricati."],
  "m.nofiles": ["Aucun fichier MP4 / M4V dans la liste. Utilisez « Ouvrir » ou glissez-déposez un fichier.", "No MP4 / M4V file in the list. Use Open or drag and drop a file.", "No hay archivos MP4 / M4V en la lista. Use «Abrir» o arrastre un archivo.", "Nessun file MP4 / M4V nella lista. Usate «Apri» o trascinate un file."],
  "m.noquery": ["Saisissez un titre (suivi de #année si vous voulez) ou un identifiant IMDb.", "Enter a title (optionally followed by #year) or an IMDb ID.", "Escriba un título (con #año si quiere) o un ID de IMDb.", "Inserite un titolo (con #anno se volete) o un ID IMDb."],
  "m.openpanel": ["Sélectionnez des vidéos MP4 / M4V", "Select MP4 / M4V videos", "Seleccione vídeos MP4 / M4V", "Selezionate video MP4 / M4V"],
  "m.pasted": ["Métadonnées collées.", "Metadata pasted.", "Metadatos pegados.", "Metadati incollati."],
  "m.pickfirst": ["Sélectionnez d'abord un film dans les résultats.", "Select a movie in the results first.", "Seleccione primero una película en los resultados.", "Selezionate prima un film nei risultati."],
  "m.removed": ["« %@ » retiré de la liste.", "“%@” removed from the list.", "«%@» quitado de la lista.", "«%@» rimosso dalla lista."],
  "m.results": ["%d résultat(s) via %@.", "%d result(s) from %@.", "%d resultado(s) de %@.", "%d risultati da %@."],
  "m.savedas": ["Enregistré sous %@.", "Saved as %@.", "Guardado como %@.", "Salvato come %@."],
  "m.split": ["Titre extrait : « %@ »", "Extracted title: “%@”", "Título extraído: «%@»", "Titolo estratto: «%@»"],
  "m.subdownloaded": ["Sous-titre « %@ » téléchargé.", "Subtitle “%@” downloaded.", "Subtítulo «%@» descargado.", "Sottotitolo «%@» scaricato."],
  "m.subsadded": ["%d fichier(s) de sous-titres ajouté(s).", "%d subtitle file(s) added.", "%d archivo(s) de subtítulos añadido(s).", "%d file di sottotitoli aggiunti."],
  "m.tagged": ["%d/%d fichier(s) tagué(s).", "%d/%d file(s) tagged.", "%d/%d archivo(s) etiquetado(s).", "%d/%d file taggati."],
  "menu.saveas": ["Exporter sous…", "Save As…", "Guardar como…", "Salva come…"],
  "mode.dark": ["Sombre", "Dark", "Oscuro", "Scuro"],
  "mode.light": ["Clair", "Light", "Claro", "Chiaro"],
  "mode.system": ["Système", "System", "Sistema", "Sistema"],
  "s.copy": ["Copier", "Copy", "Copiar", "Copia"],
  "s.copying": ["Copie…", "Copying…", "Copiando…", "Copia…"],
  "s.covers": ["Recherche des affiches…", "Looking for covers…", "Buscando carátulas…", "Ricerca delle copertine…"],
  "s.fetching": ["Récupération des résumés et des crédits…", "Fetching descriptions and credits…", "Obteniendo descripciones y créditos…", "Recupero di descrizioni e crediti…"],
  "s.nocover": ["Aucune affiche disponible.", "No cover available.", "No hay carátulas.", "Nessuna copertina disponibile."],
  "s.nokey": ["IMDb • Wikidata (sans clé)", "IMDb • Wikidata (no key)", "IMDb • Wikidata (sin clave)", "IMDb • Wikidata (senza chiave)"],
  "s.noresult": ["Aucun résultat affiché", "No results to show", "Sin resultados", "Nessun risultato"],
  "s.overwrite": ["Remplacer", "Overwrite", "Reemplazar", "Sovrascrivi"],
  "s.pick": ["Sélectionnez un film dans « Résultats ».", "Select a movie in Results.", "Seleccione una película en «Resultados».", "Selezionate un film in «Risultati»."],
  "s.placeholder": ["Titre #année ou identifiant IMDb", "Title #year or IMDb ID", "Título #año o ID de IMDb", "Titolo #anno o ID IMDb"],
  "s.tab.cover": ["Affiches", "Covers", "Carátulas", "Copertine"],
  "s.tab.data": ["Données", "Data", "Datos", "Dati"],
  "s.tab.results": ["Résultats", "Results", "Resultados", "Risultati"],
  "s.title": ["Recherche de film", "Movie Search", "Buscar película", "Ricerca film"],
  "s.year": ["Année", "Year", "Año", "Anno"],
  "set.appearance": ["Apparence", "Appearance", "Apariencia", "Aspetto"],
  "set.appearance.hint": ["« Système » suit le thème de macOS.", "System follows the macOS theme.", "«Sistema» sigue el tema de macOS.", "«Sistema» segue il tema di macOS."],
  "set.keys": ["Clés API (facultatives)", "API keys (optional)", "Claves API (opcionales)", "Chiavi API (facoltative)"],
  "set.keys.hint": ["Sans clé TMDb, la recherche passe par IMDb, Wikidata et Wikipédia.", "Without a TMDb key, search uses IMDb, Wikidata and Wikipedia.", "Sin clave de TMDb, la búsqueda usa IMDb, Wikidata y Wikipedia.", "Senza chiave TMDb, la ricerca usa IMDb, Wikidata e Wikipedia."],
  "set.language": ["Langue", "Language", "Idioma", "Lingua"],
  "set.os": ["Facultatif : clé OpenSubtitles.com", "Optional: OpenSubtitles.com key", "Opcional: clave de OpenSubtitles.com", "Facoltativo: chiave OpenSubtitles.com"],
  "set.overwrite": ["Remplacer lors de la copie", "Overwrite when copying", "Reemplazar al copiar", "Sovrascrivi durante la copia"],
  "set.search": ["Recherche et copie", "Search and copy", "Búsqueda y copia", "Ricerca e copia"],
  "set.tmdb": ["Facultatif : clé v3 ou jeton TMDb", "Optional: TMDb v3 key or token", "Opcional: clave v3 o token de TMDb", "Facoltativo: chiave v3 o token TMDb"],
  "status.empty": ["Nouveau", "New", "Nuevo", "Nuovo"],
  "status.error": ["Erreur", "Error", "Error", "Errore"],
  "status.loaded": ["Chargé", "Loaded", "Cargado", "Caricato"],
  "status.modified": ["Modifié", "Edited", "Modificado", "Modificato"],
  "status.saved": ["Tagué", "Tagged", "Etiquetado", "Taggato"],
  "status.tagging": ["Écriture…", "Writing…", "Escritura…", "Scrittura…"],
  "sub.add": ["Ajouter", "Add", "Añadir", "Aggiungi"],
  "sub.addfile": ["+ Fichier .srt", "+ .srt file", "+ Archivo .srt", "+ File .srt"],
  "sub.attached": ["Pistes attachées", "Attached tracks", "Pistas adjuntas", "Tracce allegate"],
  "sub.downloads": ["%d téléchargements", "%d downloads", "%d descargas", "%d download"],
  "sub.none": ["Aucune piste de sous-titres attachée.", "No subtitle track attached.", "No hay pistas de subtítulos.", "Nessuna traccia di sottotitoli."],
  "sub.query": ["Titre du film…", "Movie title…", "Título de la película…", "Titolo del film…"],
  "sub.search": ["Rechercher sur OpenSubtitles", "Search OpenSubtitles", "Buscar en OpenSubtitles", "Cerca su OpenSubtitles"],
  "sub.title": ["Sous-titres et OpenSubtitles", "Subtitles and OpenSubtitles", "Subtítulos y OpenSubtitles", "Sottotitoli e OpenSubtitles"],
  "tb.advanced": ["Avancé", "Advanced", "Avanzado", "Avanzate"],
  "tb.clear": ["Effacer", "Clear", "Borrar", "Svuota"],
  "tb.delete": ["Retirer", "Remove", "Quitar", "Rimuovi"],
  "tb.new": ["Nouveau", "New", "Nuevo", "Nuovo"],
  "tb.open": ["Ouvrir", "Open", "Abrir", "Apri"],
  "tb.saveas": ["Exporter", "Save As", "Guardar como", "Salva come"],
  "tb.search": ["Rechercher", "Search", "Buscar", "Cerca"],
  "tb.split": ["Isoler titre", "Split Title", "Separar título", "Separa titolo"],
  "tb.tagall": ["Tout taguer", "Tag All", "Etiquetar todo", "Tagga tutto"],
  "upd.auto": ["Installer automatiquement les mises à jour", "Install updates automatically", "Instalar las actualizaciones automáticamente", "Installa automaticamente gli aggiornamenti"],
  "upd.check": ["Rechercher une mise à jour", "Check for updates", "Buscar actualizaciones", "Cerca aggiornamenti"],
  "upd.checking": ["Recherche en cours…", "Checking…", "Buscando…", "Ricerca in corso…"],
  "upd.title": ["Mises à jour", "Updates", "Actualizaciones", "Aggiornamenti"],
  "upd.uptodate": ["mETAS est à jour (version %@).", "mETAS is up to date (version %@).", "mETAS está actualizado (versión %@).", "mETAS è aggiornato (versione %@)."],
  "upd.version": ["Version installée : %@", "Installed version: %@", "Versión instalada: %@", "Versione installata: %@"]
};
/* Textes propres à la démo (même ordre). */
const DEMO = {
  note: ['Démo : catalogue fictif, aucune requête réseau.', 'Demo: fictional catalogue, no network requests.', 'Demo: catálogo ficticio, sin peticiones de red.', 'Demo: catalogo fittizio, nessuna richiesta di rete.'],
  settings: ['Réglages…', 'Settings…', 'Ajustes…', 'Impostazioni…'],
  settingsTitle: ['Réglages', 'Settings', 'Ajustes', 'Impostazioni'],
  cancel: ['Annuler', 'Cancel', 'Cancelar', 'Annulla'],
  allOpen: ['Tous les fichiers d’exemple sont déjà dans la liste.', 'All the sample files are already in the list.', 'Todos los archivos de ejemplo ya están en la lista.', 'Tutti i file di esempio sono già nella lista.'],
  sampleChap: ['Prologue|L’arrivée|La découverte|La tempête|Épilogue', 'Prologue|The arrival|The discovery|The storm|Epilogue', 'Prólogo|La llegada|El hallazgo|La tormenta|Epílogo', 'Prologo|L’arrivo|La scoperta|La tempesta|Epilogo']
};
/* Films inventés : titre, résumé court et résumé long dans les quatre langues ; le titre original est le français. */
const FILMS = {
  vireval: { year: '2021', date: '2021-10-13', id: 'tt9000101', res: [1920, 1080], dur: 6480, genre: 'Drama', rating: ['-12', 'PG-13', '-12', '-12'], art: 'lamp', c: ['#1f3f66', '#f2c76b', '#f3ead4'],
    t: ['La Lanterne de Vireval', 'The Vireval Lantern', 'La linterna de Vireval', 'La lanterna di Vireval'],
    actors: 'Maëlys Dorvanne, Ruben Calastre, Ilona Brisquet', director: 'Odile Varnet', writer: 'Odile Varnet', producer: 'Sacha Pallandre', studio: 'Studio Lanterne Bleue',
    s: ['Une veilleuse de nuit trouve une lanterne qui s’allume la veille de chaque orage.', 'A night warden finds a lantern that lights up the evening before every storm.', 'Una vigilante nocturna encuentra una linterna que se enciende la víspera de cada tormenta.', 'Una guardiana notturna trova una lanterna che si accende la sera prima di ogni temporale.'],
    l: ['Une veilleuse de nuit trouve une lanterne qui s’allume la veille de chaque orage. Le village veut s’en servir pour protéger les récoltes, jusqu’au soir où la lumière désigne une seule maison.', 'A night warden finds a lantern that lights up the evening before every storm. The village wants to use it to save the harvest, until the night the light points at a single house.', 'Una vigilante nocturna encuentra una linterna que se enciende la víspera de cada tormenta. El pueblo quiere usarla para salvar la cosecha, hasta la noche en que la luz señala una sola casa.', 'Una guardiana notturna trova una lanterna che si accende la sera prima di ogni temporale. Il paese vuole usarla per salvare il raccolto, finché una sera la luce indica una sola casa.'] },
  brumel: { year: '2019', date: '2019-03-27', id: 'tt9000102', res: [1280, 720], dur: 5760, genre: 'Mystery', rating: ['Tous publics', 'PG', 'Tous publics', 'Tous publics'], art: 'clock', c: ['#7a3b24', '#e8b36a', '#f6ecd9'],
    t: ['Les Horlogers de Brumel', 'The Clockmakers of Brumel', 'Los relojeros de Brumel', 'Gli orologiai di Brumel'],
    actors: 'Teodor Valmire, Camille Orvant, Noé Pallandre', director: 'Ariane Delcourbe', writer: 'Ariane Delcourbe, Milo Fressanges', producer: 'Léonie Haubrac', studio: 'Les Films du Cadran',
    s: ['À Brumel, toutes les horloges retardent de sept minutes et personne ne sait pourquoi.', 'In Brumel every clock runs seven minutes slow and nobody knows why.', 'En Brumel todos los relojes atrasan siete minutos y nadie sabe por qué.', 'A Brumel tutti gli orologi sono indietro di sette minuti e nessuno sa perché.'],
    l: ['À Brumel, toutes les horloges retardent de sept minutes et personne ne sait pourquoi. Deux apprentis horlogers remontent la piste jusqu’au clocher, fermé depuis l’hiver où leur maître a disparu.', 'In Brumel every clock runs seven minutes slow and nobody knows why. Two apprentices follow the trail to the bell tower, locked since the winter their master vanished.', 'En Brumel todos los relojes atrasan siete minutos y nadie sabe por qué. Dos aprendices siguen la pista hasta el campanario, cerrado desde el invierno en que desapareció su maestro.', 'A Brumel tutti gli orologi sono indietro di sette minuti e nessuno sa perché. Due apprendisti seguono la pista fino al campanile, chiuso dall’inverno in cui il loro maestro è scomparso.'] },
  calverone: { year: '2023', date: '2023-06-14', id: 'tt9000103', res: [3840, 2160], dur: 7320, genre: 'Sci-Fi & Fantasy', rating: ['-10', 'PG-13', '-10', '-10'], art: 'orbit', c: ['#33215c', '#ff8f5a', '#c9d4ff'],
    t: ['Orbite Calverone', 'Calverone Orbit', 'Órbita Calverone', 'Orbita Calverone'],
    actors: 'Ilona Brisquet, Basile Montreve, Sunniva Kerlan', director: 'Yannis Ostrevent', writer: 'Louison Aubépart', producer: 'Camille Orvant', studio: 'Quatorzième Orbite',
    s: ['Une station oubliée recommence à émettre le jour prévu pour sa destruction.', 'A forgotten station starts transmitting on the day it is due to be destroyed.', 'Una estación olvidada vuelve a emitir el día previsto para su destrucción.', 'Una stazione dimenticata ricomincia a trasmettere il giorno fissato per la sua distruzione.'],
    l: ['Une station oubliée recommence à émettre le jour prévu pour sa destruction. L’ingénieure chargée de la démolir a quarante heures pour découvrir qui parle dans le micro.', 'A forgotten station starts transmitting on the day it is due to be destroyed. The engineer in charge has forty hours to find out who is speaking into the microphone.', 'Una estación olvidada vuelve a emitir el día previsto para su destrucción. La ingeniera encargada de derribarla tiene cuarenta horas para saber quién habla por el micrófono.', 'Una stazione dimenticata ricomincia a trasmettere il giorno fissato per la sua distruzione. L’ingegnera incaricata di demolirla ha quaranta ore per scoprire chi parla al microfono.'] },
  quillebec: { year: '2020', date: '2020-09-02', id: 'tt9000104', res: [1920, 1080], dur: 5400, genre: 'Family', rating: ['Tous publics', 'G', 'Tous publics', 'Tous publics'], art: 'garden', c: ['#245244', '#e6d27a', '#eef3df'],
    t: ['Le Jardin de Quillebec', 'The Quillebec Garden', 'El jardín de Quillebec', 'Il giardino di Quillebec'],
    actors: 'Sunniva Kerlan, Teodor Valmire', director: 'Milo Fressanges', writer: 'Léonie Haubrac', producer: 'Sacha Pallandre', studio: 'Studio Lanterne Bleue',
    s: ['Un enfant plante des boutons de manteau et récolte des souvenirs.', 'A child plants coat buttons and harvests memories.', 'Un niño planta botones de abrigo y cosecha recuerdos.', 'Un bambino pianta bottoni di cappotto e raccoglie ricordi.'],
    l: ['Un enfant plante des boutons de manteau et récolte des souvenirs. Sa grand-mère reconnaît le premier, puis demande qu’on laisse le dernier en terre.', 'A child plants coat buttons and harvests memories. His grandmother recognises the first one, then asks for the last one to stay in the ground.', 'Un niño planta botones de abrigo y cosecha recuerdos. Su abuela reconoce el primero y luego pide que dejen el último bajo tierra.', 'Un bambino pianta bottoni di cappotto e raccoglie ricordi. La nonna riconosce il primo, poi chiede di lasciare l’ultimo sotto terra.'] },
  marouvel: { year: '2024', date: '2024-02-21', id: 'tt9000105', res: [1920, 1080], dur: 6060, genre: 'Thriller', rating: ['-12', 'R', '-12', '-14'], art: 'rail', c: ['#222b33', '#e5604d', '#d8dde2'],
    t: ['Station Marouvel', 'Marouvel Station', 'Estación Marouvel', 'Stazione Marouvel'],
    actors: 'Noé Pallandre, Maëlys Dorvanne', director: 'Louison Aubépart', writer: 'Louison Aubépart', producer: 'Léonie Haubrac', studio: 'Les Films du Cadran',
    s: ['Le dernier train de la nuit s’arrête dans une gare absente de toutes les cartes.', 'The last night train stops at a station that appears on no map.', 'El último tren de la noche para en una estación que no figura en ningún mapa.', 'L’ultimo treno della notte ferma in una stazione assente da ogni mappa.'],
    l: ['Le dernier train de la nuit s’arrête dans une gare absente de toutes les cartes. La conductrice descend vérifier le quai et le train repart sans elle.', 'The last night train stops at a station that appears on no map. The driver steps out to check the platform and the train leaves without her.', 'El último tren de la noche para en una estación que no figura en ningún mapa. La maquinista baja a revisar el andén y el tren se va sin ella.', 'L’ultimo treno della notte ferma in una stazione assente da ogni mappa. La macchinista scende a controllare il binario e il treno riparte senza di lei.'] },
  cadran: { year: '2022', date: '2022-11-09', id: 'tt9000106', res: [1920, 1080], dur: 3120, genre: 'Documentary', rating: ['Tous publics', 'G', 'Tous publics', 'Tous publics'], art: 'clock', c: ['#2f4a4f', '#d9c08a', '#eef0e6'],
    t: ['Brumel, l’envers du cadran', 'Brumel: Behind the Dial', 'Brumel, detrás de la esfera', 'Brumel, dietro il quadrante'],
    actors: 'Milo Fressanges', director: 'Camille Orvant', writer: 'Camille Orvant', producer: 'Léonie Haubrac', studio: 'Les Films du Cadran',
    s: ['Dans les ateliers qui ont inspiré le film, trois horlogers racontent leur métier.', 'In the workshops that inspired the film, three clockmakers talk about their craft.', 'En los talleres que inspiraron la película, tres relojeros hablan de su oficio.', 'Nelle botteghe che hanno ispirato il film, tre orologiai raccontano il loro mestiere.'],
    l: ['Dans les ateliers qui ont inspiré le film, trois horlogers racontent leur métier, les pièces introuvables et la patience qu’il faut pour régler un clocher.', 'In the workshops that inspired the film, three clockmakers talk about their craft, the parts nobody makes any more and the patience it takes to set a tower clock.', 'En los talleres que inspiraron la película, tres relojeros hablan de su oficio, de las piezas imposibles de encontrar y de la paciencia que exige un reloj de torre.', 'Nelle botteghe che hanno ispirato il film, tre orologiai raccontano il loro mestiere, i pezzi introvabili e la pazienza che serve per regolare un orologio da campanile.'] },
  escale: { year: '2024', date: '2024-12-04', id: 'tt9000107', res: [1920, 1080], dur: 6900, genre: 'Action & Adventure', rating: ['-10', 'PG-13', '-12', '-10'], art: 'orbit', c: ['#12343b', '#7fd1c4', '#f4f1d8'],
    t: ['Calverone, dernière escale', 'Calverone: Last Stop', 'Calverone, última escala', 'Calverone, ultimo scalo'],
    actors: 'Basile Montreve, Sunniva Kerlan', director: 'Yannis Ostrevent', writer: 'Louison Aubépart', producer: 'Camille Orvant', studio: 'Quatorzième Orbite',
    s: ['L’équipage de la station tente de rentrer avec une capsule prévue pour deux.', 'The station crew tries to get home in a capsule built for two.', 'La tripulación intenta volver en una cápsula pensada para dos.', 'L’equipaggio prova a tornare con una capsula fatta per due.'],
    l: ['L’équipage de la station tente de rentrer avec une capsule prévue pour deux. Ils sont quatre, et la radio en annonce un cinquième.', 'The station crew tries to get home in a capsule built for two. There are four of them, and the radio announces a fifth.', 'La tripulación intenta volver en una cápsula pensada para dos. Son cuatro y la radio anuncia a un quinto.', 'L’equipaggio prova a tornare con una capsula fatta per due. Sono in quattro e la radio ne annuncia un quinto.'] }
};
const VARIANTS = [{ d: [800, 1200] }, { d: [1000, 1500] }, { d: [1400, 2100] }];
const RATINGS = ['---', 'G', 'PG', 'PG-13', 'R', 'NC-17', 'Unrated', 'Tous publics', '-10', '-12', '-16', '-18'];
const GENRES = ['---', 'Action & Adventure', 'Animation', 'Anime', 'Classics', 'Comedy', 'Documentary', 'Drama', 'Family', 'Fantasy', 'Foreign', 'Horror', 'Independent', 'Kids & Family', 'Music', 'Musical', 'Mystery', 'Romance', 'Sci-Fi & Fantasy', 'Short Films', 'Sports', 'Thriller', 'Western'];
const FORMATS = ['SD 480p', 'HD 720p', 'HD 1080p', '4K UHD'];
const EXPL = ['explicit.none', 'explicit.clean', 'explicit.explicit'];
const SLANG = [['', 'lang.original'], ['fr-FR', 'Français'], ['en-US', 'English'], ['de-DE', 'Deutsch'], ['es-ES', 'Español'], ['it-IT', 'Italiano'], ['ja-JP', '日本語']];
const NOISE = new Set('480p 576p 720p 1080p 1080i 2160p 4k uhd hd sd bluray blu-ray bdrip brrip webrip web-dl webdl web hdrip dvdrip hdlight remux proper repack extended unrated directors cut theatrical imax x264 x265 h264 h265 hevc avc xvid divx 10bit 8bit hdr hdr10 dv dolby vision aac ac3 dts dts-hd truehd atmos dd5 ddp5 mp3 flac multi french truefrench vff vfq vf vostfr subfrench eng vo'.split(' '));

/* Même découpage que FilenameSplitter de l'appli. */
function parseQuery(raw) {
  const s = raw.trim(), imdb = s.match(/tt\d{6,10}/);
  if (imdb) return { title: imdb[0], year: null, imdb: imdb[0] };
  const hash = s.match(/#(19\d{2}|20\d{2})/);
  if (hash) return { title: s.replace(hash[0], ' ').replace(/[._]/g, ' ').split(/\s+/).filter(Boolean).join(' '), year: hash[1] };
  const tokens = s.replace(/[._()[\]]/g, ' ').split(/\s+/).filter(Boolean), out = [];
  let year = null;
  for (let i = 0; i < tokens.length; i++) {
    const k = tokens[i];
    if (i > 0 && /^\d{4}$/.test(k) && +k >= 1910 && +k <= 2035) { year = k; break; }
    if (NOISE.has(k.toLowerCase()) || (k.startsWith('-') && k.length > 1)) break;
    out.push(k);
  }
  return { title: out.join(' ') || s, year };
}
const formatted = p => (p.imdb ? p.imdb : p.year ? `${p.title} #${p.year}` : p.title);
const stripExt = n => n.replace(/\.(mp4|m4v|mov)$/i, '');
const fold = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/* Affiches dessinées en SVG : trois variantes par film. */
let uid = 0;
function poster(film, v, li) {
  const f = FILMS[film], [a, b, c] = f.c, bg = v === 2 ? '#17171b' : v === 1 ? c : a, ink = v === 1 ? a : c, hi = v === 1 ? a : b;
  const art = {
    lamp: `<circle cx="100" cy="112" r="62" fill="${b}" opacity=".35"/><circle cx="100" cy="112" r="38" fill="${b}" opacity=".6"/><path d="M100 20v38" stroke="${ink}" stroke-width="3"/><path d="M76 72h48l-8-16H84z" fill="${ink}"/><path d="M78 74h44l8 74H70z" fill="none" stroke="${ink}" stroke-width="5"/><path d="M100 92c16 18 12 36 0 40-12-4-16-22 0-40z" fill="${v === 1 ? '#d9772f' : '#fff3cf'}"/><rect x="66" y="150" width="68" height="10" rx="3" fill="${ink}"/>`,
    clock: `<circle cx="100" cy="106" r="68" fill="${v === 1 ? '#fff8ea' : c}"/><circle cx="100" cy="106" r="68" fill="none" stroke="${b}" stroke-width="9"/>${Array.from({ length: 12 }, (_, i) => `<path d="M100 48v9" stroke="#2b2619" stroke-width="3" transform="rotate(${i * 30} 100 106)"/>`).join('')}<path d="M100 106V66M100 106l30 18" stroke="#2b2619" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="106" r="7" fill="${a}"/><circle cx="164" cy="180" r="18" fill="none" stroke="${hi}" stroke-width="7" stroke-dasharray="7 5"/>`,
    orbit: `<circle cx="100" cy="108" r="34" fill="${b}"/><ellipse cx="100" cy="108" rx="82" ry="30" fill="none" stroke="${ink}" stroke-width="3" transform="rotate(-24 100 108)"/><circle cx="175" cy="75" r="8" fill="${ink}"/><circle cx="40" cy="40" r="2.5" fill="${ink}"/><circle cx="154" cy="172" r="3" fill="${ink}"/><circle cx="26" cy="168" r="2" fill="${ink}"/><circle cx="132" cy="30" r="2" fill="${ink}"/>`,
    garden: `<path d="M40 196V108a60 60 0 01120 0v88" fill="none" stroke="${ink}" stroke-width="6"/><path d="M100 196v-92" stroke="${hi}" stroke-width="5"/>${[[78, 150, -35], [122, 134, 35], [80, 112, -30], [118, 96, 30]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="10" fill="${hi}" transform="rotate(${r} ${x} ${y})"/>`).join('')}<circle cx="100" cy="92" r="13" fill="${b}"/>`,
    rail: `<circle cx="100" cy="76" r="36" fill="${b}"/><path d="M0 128h200" stroke="${ink}" stroke-width="3"/><path d="M92 128L30 214M108 128l62 86" stroke="${ink}" stroke-width="5"/>${[140, 156, 176, 200].map((y, i) => `<path d="M${84 - i * 13} ${y}h${32 + i * 26}" stroke="${ink}" stroke-width="${3 + i}"/>`).join('')}`
  }[f.art];
  const words = f.t[li].toUpperCase().split(' '), lines = [];
  for (const wd of words) { const last = lines[lines.length - 1]; if (last && (last + ' ' + wd).length <= 15) lines[lines.length - 1] += ' ' + wd; else lines.push(wd); }
  const y0 = 258 - (lines.length - 1) * 10;
  return `<svg viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-p="${++uid}"><rect width="200" height="300" fill="${bg}"/>${art}<rect y="214" width="200" height="86" fill="#10131a" opacity=".92"/>${lines.map((l, i) => `<text x="100" y="${y0 + i * 21}" text-anchor="middle" font-family="Futura,'Avenir Next',sans-serif" font-size="16" letter-spacing="1" fill="#f3ead4"${l.length > 15 ? ' textLength="180" lengthAdjust="spacingAndGlyphs"' : ''}>${l.replace(/&/g, '&amp;')}</text>`).join('')}</svg>`;
}

/* Pictogrammes au trait, à la place des symboles SF. */
const P = {
  doc: 'M6 3h8l4 4v14H6zM14 3v4h4', open: 'M6 3h8l4 4v14H6zM14 3v4h4M12 17v-6M9.5 13.5L12 11l2.5 2.5', sync: 'M4.5 10a8 8 0 0114-3M19 3v4.5h-4.5M19.5 14a8 8 0 01-14 3M5 21v-4.5h4.5',
  save: 'M9 8H6v12h12V8h-3M12 3v12M8.5 11.5L12 15l3.5-3.5', search: 'M10.5 4a6.5 6.5 0 110 13 6.5 6.5 0 010-13zM15.5 15.5L20 20', split: 'M4 5h16v14H4zM7 12h10M9.5 9.5L7 12l2.5 2.5M14.5 9.5L17 12l-2.5 2.5',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', eraser: 'M4 15l9-9 7 7-6 6H8zM9 10l7 7M14 19h6', sliders: 'M4 7h16M4 12h16M4 17h16M9 5v4M15 10v4M8 15v4', film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4',
  gear: 'M12 8.5a3.5 3.5 0 110 7 3.5 3.5 0 010-7zM12 3l1 3 3-1 1 3 3 1-1.500 3 1.500 3-3 1-1 3-3-1-1 3-1-3-3 1-1-3-3-1 1.500-3L4 9l3-1 1-3 3 1z', cal: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h2M14 14h2', updown: 'M8 10l4-5 4 5M8 14l4 5 4-5', down: 'M6 9l6 6 6-6',
  plus: 'M12 5v14M5 12h14', photo: 'M4 5h16v14H4zM4 16l5-5 5 5 2.500-2.500L20 17M15.500 8.500v.100', check: 'M5 12.500l4.500 4.500L19 7.500', circle: 'M12 4.500a7.500 7.500 0 110 15 7.500 7.500 0 010-15z',
  pencil: 'M12 3.500a8.500 8.500 0 110 17 8.500 8.500 0 010-17zM8.500 15.500l1-3 4.500-4.500 2 2-4.500 4.500z', done: 'M12 3.500a8.500 8.500 0 110 17 8.500 8.500 0 010-17zM8 12.500l2.800 2.800L16.500 9.500', warn: 'M12 4l9 16H3zM12 10v4M12 17v.100', left: 'M14 6l-6 6 6 6', right: 'M10 6l6 6-6 6'
};
const ic = (n, cls = '') => h('span', { class: 'mts-i ' + cls, html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>` });

const live = new Set();
on('theme', () => live.forEach(f => f()));

export function open(app) {
  css(CSS);
  let ctl;
  return wm.open({
    id: 'app:' + ID, appId: app.id, title: ID, w: 1320, h: 740, minw: 1200, minh: 710, bare: true, cls: 'mts-win',
    x: Math.max(0, Math.round((WS.W - 1320) / 2)), y: 82,
    onclose: () => ctl && ctl.stop(), build: w => { ctl = build(app, w); return ctl.root; }
  });
}

function build(app, w) {
  const li = Math.max(0, LANGS.indexOf(LANGS.includes(lang()) ? lang() : 'en'));
  const tr = (row, args) => { let i = 0; return row[li].replace(/%[@d]/g, () => String(args[i++])); };
  const t = (k, ...a) => tr(STR[k], a);
  const d = k => DEMO[k][li];
  const version = app.version || '1.0.0';
  const root = h('div', { class: 'mts', tabindex: '0' });
  let alive = true, nid = 0, pop = null;

  const blankAdv = () => ({ mediaKind: 9, sortName: '', copyright: '', encodingTool: '', encodedBy: '', accountID: '', purchaseDate: '', contentID: '', artistID: '', genreID: '', storefrontID: '', gapless: false, compilation: false });
  const blank = format => ({ title: '', actors: '', director: '', writer: '', producer: '', studio: '', rating: '---', explicit: 0, genre: '---', format, releaseDate: '', shortDescription: '', longDescription: '', cover: null, chapters: [], subtitles: [], offset: 0, advanced: blankAdv() });
  const fmtOf = ([x]) => (x >= 3200 ? 3 : x >= 1600 ? 2 : x >= 1100 ? 1 : 0);
  const fileName = id => {
    const f = FILMS[id], n = f.t[li];
    if (id === 'brumel') return `${n.replace(/ /g, '.')}.${f.year}.720p.mp4`;
    if (id === 'calverone') return `${n.replace(/ /g, '_')}_${f.year}_2160p_HDR.m4v`;
    if (id === 'marouvel') return `${n.replace(/ /g, '.')}.${f.year}.1080p.mp4`;
    return `${n} (${f.year}) 1080p.mp4`;
  };
  const movie = id => ({ id: ++nid, film: id, file: true, name: fileName(id), res: FILMS[id].res, dur: FILMS[id].dur, status: 'loaded', meta: blank(fmtOf(FILMS[id].res)) });
  const detailsOf = (id, di) => {
    const f = FILMS[id];
    return { title: f.t[di], releaseDate: f.date, genre: f.genre, rating: f.rating[di], director: f.director, writer: f.writer, producer: f.producer, studio: f.studio, actors: f.actors, shortDescription: f.s[di], longDescription: f.l[di] };
  };

  const first = movie('vireval');
  Object.assign(first.meta, detailsOf('vireval', li), { cover: { film: 'vireval', v: 0 } });
  const st = {
    movies: [first, movie('brumel'), movie('calverone')], sel: first.id, query: first.meta.title, tab: 'results', hits: [], hit: null, details: null, poster: 0,
    searching: false, loading: false, copying: false, batch: false, slang: ['fr-FR', 'en-US', 'es-ES', 'it-IT'][li], overwrite: true, copied: null, interval: 10,
    look: 'system', tmdb: '', os: '', auto: true, upd: 'idle', banner: null, alert: null, sheet: null, subQ: '', subHits: [], subErr: false
  };
  st.banner = t('m.loaded', 3);

  const sel = () => st.movies.find(m => m.id === st.sel) || null;
  const title = m => m.meta.title.trim() || m.name;
  const busy = () => st.searching || st.loading || st.copying || st.batch;
  const pause = ms => new Promise(r => setTimeout(r, ms));
  const say = (k, ...a) => (st.banner = t(k, ...a));
  const alertBox = msg => { st.alert = msg; draw(); };
  const touch = m => { if (m.status !== 'tagging') m.status = 'modified'; };
  /* Les noms d'appli dans les textes de fenêtre prennent la couleur de marque ; jamais dans les menus. */
  const mark = text => { const s = h('span'); String(text).split('mETAS').forEach((part, i) => { if (i) s.append(h('b', { class: 'mts-brand', html: brand('mETAS', 'var(--ac)') })); s.append(part); }); return s; };

  /* ——— actions ——— */
  const select = id => { st.sel = id; const m = sel(); if (m) st.query = formatted(parseQuery(stripExt(title(m)))); };
  const addDraft = () => { const m = { id: ++nid, film: null, file: false, name: t('m.draftname', st.movies.length + 1) + '.mp4', res: [0, 0], dur: 0, status: 'empty', meta: blank(0) }; st.movies.push(m); st.sel = m.id; say('m.draft'); };
  const remove = () => { const i = st.movies.findIndex(m => m.id === st.sel); if (i < 0) return; const [m] = st.movies.splice(i, 1); st.sel = st.movies.length ? st.movies[Math.min(i, st.movies.length - 1)].id : null; say('m.removed', title(m)); };
  const clear = () => { const m = sel(); if (!m) return; m.meta = blank(m.meta.format); m.status = m.file ? 'modified' : 'empty'; say('m.cleared', m.name); };
  const split = () => {
    const m = sel(); if (!m) return;
    const p = parseQuery(m.file ? stripExt(m.name) : title(m));
    m.meta.title = p.title; if (p.year && !m.meta.releaseDate) m.meta.releaseDate = p.year + '-01-01';
    m.status = 'modified'; st.query = formatted(p); say('m.split', st.query);
  };
  async function tagAll() {
    if (st.batch) return;
    const targets = st.movies.filter(m => m.file);
    if (!targets.length) return alertBox(t('m.nofiles'));
    st.batch = true;
    for (const m of targets) {
      m.status = 'tagging'; draw(); await pause(750); if (!alive) return;
      m.status = 'saved'; m.meta.subtitles.forEach(s => (s.embedded = true)); draw();
    }
    st.batch = false; say('m.tagged', targets.length, targets.length); sfx.tick(); draw();
  }
  async function doSaveAs(name) {
    const m = sel(); st.sheet = null; if (!m) return draw();
    m.status = 'tagging'; draw(); await pause(800); if (!alive) return;
    m.name = name; m.status = 'saved'; say('m.savedas', name); draw();
  }
  async function search(useSelected) {
    let q = st.query.trim();
    if (!q && useSelected && sel()) { select(st.sel); q = st.query.trim(); }
    if (!q) return alertBox(t('m.noquery'));
    st.searching = true; draw(); await pause(750); if (!alive) return;
    const p = parseQuery(q), words = fold(p.title).split(/[^a-z0-9]+/).filter(x => x.length > 3);
    const di = dataLang();
    const found = Object.entries(FILMS).map(([id, f]) => {
      const hay = fold(f.t.join(' '));
      const score = p.imdb ? (f.id === p.imdb ? 1 : 0) : words.filter(x => hay.includes(x)).length;
      return { id, score: score ? score * 10 + (p.year === f.year ? 5 : 0) : 0 };
    }).filter(x => x.score).sort((a, b) => b.score - a.score);
    const best = found.length ? found[0].score : 0;
    st.hits = found.filter(x => x.score >= best - 15).map(x => ({ id: x.id, title: FILMS[x.id].t[di], original: FILMS[x.id].t[0], year: FILMS[x.id].year }));
    st.searching = false; st.tab = 'results'; say('m.results', st.hits.length, st.tmdb.trim() ? 'TMDb' : 'IMDb/Wikidata');
    if (st.hits.length) await load(st.hits[0].id); else { st.hit = null; st.details = null; draw(); }
  }
  const dataLang = () => ({ '': 0, 'fr-FR': 0, 'es-ES': 2, 'it-IT': 3 })[st.slang] ?? 1;
  let loadGen = 0;
  async function load(id) {
    const gen = ++loadGen; st.hit = id; st.loading = true; draw(); await pause(500); if (!alive || gen !== loadGen) return;
    st.details = { film: id, ...detailsOf(id, dataLang()) }; st.poster = 0; st.loading = false; draw();
  }
  async function copy() {
    const x = st.details; if (!x) return alertBox(t('m.pickfirst'));
    const m = sel(); if (!m || st.copying) return;
    const over = st.overwrite, v = st.poster;
    st.copying = true; draw(); await pause(700); if (!alive) return;
    const meta = m.meta;
    for (const k of ['title', 'actors', 'director', 'writer', 'producer', 'studio', 'genre', 'releaseDate', 'shortDescription', 'longDescription']) if (over || !meta[k].trim() || (k === 'genre' && meta[k] === '---')) meta[k] = x[k];
    if (over || meta.rating === '---') meta.rating = x.rating;
    if (over || !meta.cover) meta.cover = { film: x.film, v };
    touch(m); st.copying = false; say(over ? 'm.copy.over' : 'm.copy.fill'); sfx.tick(); draw();
  }
  const generate = () => {
    const m = sel(); if (!m) return;
    const step = Math.max(1, st.interval) * 60000, total = m.dur ? m.dur * 1000 : step * 10;
    m.meta.chapters = []; for (let ms = 0, i = 1; ms < total; ms += step, i++) m.meta.chapters.push({ ms, title: t('chapter.default', i) });
    touch(m); say('m.generated', m.meta.chapters.length, Math.max(1, st.interval));
  };
  const importChapters = () => { const m = sel(); if (!m) return; const names = d('sampleChap').split('|'), total = (m.dur || 6000) * 1000; m.meta.chapters = names.map((n, i) => ({ ms: Math.round(total * i / names.length), title: n })); touch(m); say('m.imported', names.length); };
  const addSrt = (name, code) => { const m = sel(); if (!m) return; const c = code || (st.slang === 'fr-FR' ? 'fre' : 'eng'); m.meta.subtitles.push({ title: name || `${stripExt(m.name)}.${c}${m.meta.subtitles.length ? '.' + (m.meta.subtitles.length + 1) : ''}.srt`, code: c, embedded: false }); touch(m); };
  const importSrt = () => { addSrt(); say('m.subsadded', 1); };
  async function checkUpdates() { st.upd = 'checking'; draw(); await pause(900); if (!alive) return; st.upd = 'ok'; draw(); }
  const openSheet = name => { st.sheet = name; if (name === 'subs') { const m = sel(); st.subQ = m ? title(m) : ''; st.subHits = []; st.subErr = false; } if (name === 'open') st.pick = new Set(); if (name === 'saveas') st.saveName = title(sel()).replace(/\//g, '-').replace(/\.(mp4|m4v)$/i, '') + '.m4v'; };

  /* ——— briques d'interface ——— */
  const act = fn => e => { e && e.stopPropagation(); closePop(); fn(e); sfx.tick(); draw(); };
  const btn = (label, fn, cls = '', attrs = {}) => h('button', { type: 'button', class: 'mts-btn ' + cls, onclick: act(fn), ...attrs }, label);
  const iconBtn = (name, label, fn, cls = '') => h('button', { type: 'button', class: 'mts-mini ' + cls, title: label, 'aria-label': label, onclick: act(fn) }, ic(name));
  const check = (label, on_, fn) => h('button', { type: 'button', class: 'mts-chk' + (on_ ? ' on' : ''), role: 'checkbox', 'aria-checked': String(!!on_), onclick: act(fn) }, h('i', {}, on_ ? ic('check') : null), h('span', {}, label));
  const input = (key, value, set, attrs = {}) => {
    const n = h(attrs.area ? 'textarea' : 'input', { class: 'mts-field', 'data-k': key, spellcheck: 'false', autocomplete: 'off', ...attrs, area: false, oninput: e => set(e.target.value) });
    n.value = value; return n;
  };
  const card = (cls, ...kids) => h('section', { class: 'mts-card ' + cls }, ...kids);
  const spinner = (cls = '') => h('span', { class: 'mts-spin ' + cls });
  function closePop() { if (pop) { pop.remove(); pop = null; } }
  function popAt(anchor, el) {
    closePop(); pop = el; root.append(el);
    const r = anchor.getBoundingClientRect(), b = root.getBoundingClientRect(), k = b.width / root.offsetWidth || 1;
    const x = (r.left - b.left) / k, y = (r.bottom - b.top) / k + 4, top = (r.top - b.top) / k - el.offsetHeight - 4;
    el.style.left = Math.max(8, Math.min(x, root.offsetWidth - el.offsetWidth - 8)) + 'px';
    el.style.top = (y + el.offsetHeight > root.offsetHeight - 8 ? Math.max(8, top) : y) + 'px';
  }
  const menu = (anchor, items) => popAt(anchor, h('div', { class: 'mts-pop mts-menu', role: 'menu' }, ...items.map(i => i === '-' ? h('hr') : h('button', { type: 'button', role: 'menuitem', disabled: !i.fn || i.dis, onclick: act(() => i.fn()) }, h('i', {}, i.on ? '✓' : ''), h('span', {}, i.l)))));
  const opener = (items, cls, label, kids) => h('button', { type: 'button', class: cls, 'data-k': 'op:' + label, 'aria-haspopup': 'menu', 'aria-label': label, onclick: e => { e.stopPropagation(); sfx.tick(); if (pop && pop.dataset.f === label) return closePop(); menu(e.currentTarget, items()); pop.dataset.f = label; } }, ...kids);
  const picker = (name, current, options, set, cls = '') => opener(() => options.map(([v, l]) => ({ l, on: v === current, fn: () => set(v) })), 'mts-pick ' + cls, name,
    [ic('updown'), h('span', {}, (options.find(o => o[0] === current) || [0, current])[1]), ic('down', 'end')]);
  const slangPicker = () => { const opts = SLANG.map(([v, l]) => [v, v ? l : t(l)]); return picker(t('set.language'), st.slang, opts, v => (st.slang = v), 'w110'); };

  /* ——— barre du haut ——— */
  const el = { top: h('header', { class: 'mts-top', 'data-drag': '', ondblclick: e => { if (!e.target.closest('button')) wm.toggleMax(w.id); } }), editor: h('div', { class: 'mts-editor' }), list: h('div', { class: 'mts-col list' }), search: h('div', { class: 'mts-col find' }), foot: h('footer', { class: 'mts-foot' }), over: h('div', { class: 'mts-over' }) };
  function drawTop() {
    const m = sel(), none = !m;
    const tool = (name, key, fn, dis, on_) => h('button', { type: 'button', class: 'mts-tool' + (on_ ? ' on' : ''), disabled: dis, onclick: act(fn) }, h('i', {}, ic(name)), h('span', {}, t(key)));
    el.top.replaceChildren(wm.lights(w), h('span', { class: 'mts-word', html: brand('mETAS', 'var(--ac)') }),
      m ? h('div', { class: 'mts-file' }, ic('film'), h('span', {}, m.name), m.res[0] ? h('small', {}, `${m.res[0]}×${m.res[1]}`) : null) : h('div', { class: 'mts-file' }),
      h('div', { class: 'mts-tools' },
        tool('doc', 'tb.new', addDraft), tool('open', 'tb.open', () => openSheet('open')), tool('sync', 'tb.tagall', tagAll, st.batch || !st.movies.some(x => x.file)),
        tool('save', 'tb.saveas', () => openSheet('saveas'), !m || !m.file), tool('search', 'tb.search', () => search(true)), tool('split', 'tb.split', split, none),
        tool('trash', 'tb.delete', remove, none), tool('eraser', 'tb.clear', clear, none), tool('sliders', 'tb.advanced', () => openSheet('adv'), false, st.sheet === 'adv')));
  }

  /* ——— éditeur ——— */
  function drawEditor() {
    const m = sel(), meta = m ? m.meta : blank(0);
    const edit = (k, after) => v => { if (!m) return; meta[k] = v; touch(m); drawList(); drawTop(); after && after(v); };
    const set = k => v => { meta[k] = v; touch(m); };
    const row = (label, ...kids) => h('div', { class: 'mts-row' }, h('label', {}, label), ...kids);
    const text = (k, label, area) => row(label, input(k, meta[k], edit(k), { 'aria-label': label, placeholder: label, ...(area ? { area: true, rows: '2' } : {}) }));
    const dims = meta.cover ? VARIANTS[meta.cover.v].d : [0, 0];
    const cover = card('mts-cover', h('div', { class: 'mts-h' }, h('h4', {}, t('ed.cover')), h('small', { class: 'mono' }, `${dims[0]} × ${dims[1]}`)),
      h('button', { type: 'button', class: 'mts-art', 'aria-label': t('ed.choose'), onclick: act(() => openSheet('cover')) }, meta.cover ? h('span', { html: poster(meta.cover.film, meta.cover.v, li) }) : h('span', { class: 'mts-drop' }, ic('photo'), h('small', {}, t('ed.dropcover')))),
      h('div', { class: 'mts-two' }, btn(t('ed.choose'), () => openSheet('cover'), 'subtle'), btn(t('ed.removecover'), () => { meta.cover = null; touch(m); }, '', { disabled: !meta.cover })));
    const genres = (GENRES.includes(meta.genre) || !meta.genre ? GENRES : [meta.genre, ...GENRES]).map(g => [g, g]);
    const info = card('mts-info', h('h4', {}, t('ed.info')), text('title', t('f.title')), text('actors', t('f.actors'), true), text('director', t('f.director')), text('writer', t('f.writer')), text('producer', t('f.producer')), text('studio', t('f.studio')),
      h('div', { class: 'mts-pair' }, row(t('f.rating'), picker(t('f.rating'), meta.rating, RATINGS.map(r => [r, r]), set('rating'))), h('div', { class: 'mts-row r' }, h('label', {}, t('f.explicit')), picker(t('f.explicit'), meta.explicit, EXPL.map((k, i) => [i, t(k)]), set('explicit'), 'w94'))),
      h('div', { class: 'mts-pair' }, row(t('f.genre'), picker(t('f.genre'), meta.genre, genres, set('genre'))), h('div', { class: 'mts-row r' }, h('label', {}, t('f.format')), picker(t('f.format'), meta.format, FORMATS.map((f, i) => [i, f]), set('format'), 'w94'))),
      row(t('f.release'), input('releaseDate', meta.releaseDate, edit('releaseDate'), { placeholder: t('f.date'), 'aria-label': t('f.release'), class: 'mts-field date' }),
        h('button', { type: 'button', class: 'mts-btn subtle sq', 'aria-label': t('f.release'), onclick: e => { e.stopPropagation(); sfx.tick(); calendar(e.currentTarget, m); } }, ic('cal'))));
    const chapMenu = () => [...(meta.chapters.length ? meta.chapters.map(c => ({ l: `${stamp(c.ms)} · ${c.title}` })) : [{ l: t('ed.nochapters') }]), '-',
      { l: t('ed.generate', st.interval), fn: generate }, { l: t('ed.importchapters'), fn: importChapters }, { l: t('ed.editchapters'), fn: () => openSheet('chapters') }];
    const step = n => () => (st.interval = Math.min(120, Math.max(1, st.interval + n)));
    const chapters = card('', h('div', { class: 'mts-h' }, h('h4', {}, t('ed.chapters')), btn(ic('gear'), () => openSheet('chapters'), 'subtle sq', { title: t('ed.chapters.help'), 'aria-label': t('ed.chapters.help') })),
      h('div', { class: 'mts-line' }, opener(chapMenu, 'mts-pick grow', t('ed.chapters'), [ic('updown'), h('span', {}, meta.chapters.length ? t('ed.nchapters', meta.chapters.length) : t('ed.nochapters')), ic('down', 'end')]),
        input('interval', st.interval, v => { st.interval = Math.min(120, Math.max(1, parseInt(v, 10) || 1)); }, { class: 'mts-field num', inputmode: 'numeric', 'aria-label': t('ed.generate', st.interval) }),
        h('span', { class: 'mts-stepper' }, h('button', { type: 'button', 'aria-label': '+1', onclick: act(step(1)) }, '▲'), h('button', { type: 'button', 'aria-label': '-1', onclick: act(step(-1)) }, '▼'))));
    const subs = card('', h('div', { class: 'mts-h' }, h('h4', {}, t('ed.subtitles'), meta.subtitles.length ? h('em', { class: 'mts-count' }, String(meta.subtitles.length)) : null), btn(ic('gear'), () => openSheet('subs'), 'subtle sq', { title: t('ed.subs.help'), 'aria-label': t('ed.subs.help') })),
      h('div', { class: 'mts-line' }, input('offset', meta.offset, v => { if (!m) return; meta.offset = parseInt(v, 10) || 0; touch(m); drawList(); }, { class: 'mts-field off', 'aria-label': 'ms' }), h('small', {}, 'ms'), h('span', { class: 'mts-grow' }), btn('+ .srt', importSrt, 'subtle')));
    const counter = h('small', { class: 'mono' + (meta.shortDescription.length > 255 ? ' over' : '') }, `${meta.shortDescription.length}/255`);
    const short = card('mts-desc', h('div', { class: 'mts-h' }, h('h4', {}, t('ed.short')), counter), input('shortDescription', meta.shortDescription, edit('shortDescription', v => { counter.textContent = v.length + '/255'; counter.classList.toggle('over', v.length > 255); }), { area: true, 'aria-label': t('ed.short') }));
    const long = card('mts-desc', h('h4', {}, t('ed.long')), input('longDescription', meta.longDescription, edit('longDescription'), { area: true, 'aria-label': t('ed.long') }));
    el.editor.classList.toggle('off', !m); el.editor.toggleAttribute('inert', !m);
    el.editor.replaceChildren(h('div', { class: 'mts-upper' }, cover, h('div', { class: 'mts-stack' }, info, h('div', { class: 'mts-two cards' }, chapters, subs))), h('div', { class: 'mts-lower' }, short, long));
  }
  function stamp(ms) { const p = (n, l = 2) => String(n).padStart(l, '0'), s = Math.floor(ms / 1000); return `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}.${p(ms % 1000, 3)}`; }
  function calendar(anchor, m) {
    if (!m) return;
    const loc = ['fr-FR', 'en-US', 'es-ES', 'it-IT'][li], cur = /^\d{4}-\d{2}-\d{2}$/.test(m.meta.releaseDate) ? new Date(m.meta.releaseDate + 'T12:00') : new Date();
    let y = cur.getFullYear(), mo = cur.getMonth();
    const box = h('div', { class: 'mts-pop mts-cal' });
    const paint = () => {
      const lead = (new Date(y, mo, 1).getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate();
      const move = k => e => { e.stopPropagation(); const x = new Date(y, mo + k, 1); y = x.getFullYear(); mo = x.getMonth(); paint(); };
      box.replaceChildren(h('div', { class: 'mts-h' }, h('button', { type: 'button', 'aria-label': '‹', onclick: move(-1) }, ic('left')), h('b', {}, new Date(y, mo, 1).toLocaleDateString(loc, { month: 'long', year: 'numeric' })), h('button', { type: 'button', 'aria-label': '›', onclick: move(1) }, ic('right'))),
        h('div', { class: 'days' }, ...Array.from({ length: 7 }, (_, i) => h('small', {}, new Date(2024, 0, 1 + i).toLocaleDateString(loc, { weekday: 'narrow' }))), ...Array.from({ length: lead }, () => h('span')),
          ...Array.from({ length: n }, (_, i) => { const iso = `${y}-${String(mo + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`; return h('button', { type: 'button', class: iso === m.meta.releaseDate ? 'on' : '', onclick: act(() => { m.meta.releaseDate = iso; touch(m); }) }, String(i + 1)); })));
    };
    paint(); popAt(anchor, box);
  }

  /* ——— liste des films ——— */
  const STAT = { empty: 'doc', loaded: 'circle', modified: 'pencil', tagging: 'sync', saved: 'done', error: 'warn' };
  function drawList() {
    const keep = el.list.querySelector('.mts-rows')?.scrollTop || 0;
    const copyMenu = () => [{ l: t('list.copymeta'), fn: () => { const m = sel(); if (!m) return; st.copied = structuredClone(m.meta); say('m.copied', title(m)); } },
      { l: t('list.paste'), dis: !st.copied, fn: () => { const m = sel(); if (!m) return; m.meta = structuredClone(st.copied); touch(m); say('m.pasted'); } }, '-',
      { l: t('list.applyall'), fn: () => { const m = sel(), src = m ? m.meta : st.copied; if (!src) return; st.movies.filter(x => x !== m).forEach(x => { x.meta = structuredClone(src); x.status = 'modified'; }); say('m.applied'); } }];
    const rows = st.movies.length ? st.movies.map(m => h('button', { type: 'button', class: 'mts-movie' + (m.id === st.sel ? ' on' : ''), 'data-k': 'm' + m.id, onclick: act(() => select(m.id)) },
      h('span', { class: 'mts-thumb', ...(m.meta.cover ? { html: poster(m.meta.cover.film, m.meta.cover.v, li) } : {}) }, m.meta.cover ? null : ic('film')),
      h('span', { class: 'mts-names' }, h('b', {}, title(m)), h('small', {}, m.file ? m.name : t('list.nofile'))),
      h('span', { class: 'mts-status ' + m.status }, ic(STAT[m.status]), h('small', {}, t('status.' + m.status)))))
      : [h('div', { class: 'mts-empty' }, ic('film', 'big'), h('b', {}, t('list.empty')), h('small', {}, t('list.emptyhint')))];
    el.list.replaceChildren(card('mts-full', h('div', { class: 'mts-h' }, h('h3', {}, t('list.title')), h('small', { class: 'mono mts-tally' }, String(st.movies.length))),
      h('div', { class: 'mts-table' }, h('div', { class: 'mts-th list' }, h('span', {}, t('list.cover')), h('span', {}, t('f.title')), h('span', {}, t('list.status'))), h('div', { class: 'mts-rows' }, ...rows)),
      h('div', { class: 'mts-bar' }, iconBtn('plus', t('list.h.open'), () => openSheet('open')), iconBtn('trash', t('list.h.remove'), remove), iconBtn('eraser', t('list.h.clear'), clear), iconBtn('split', t('list.h.split'), split), iconBtn('search', t('list.h.search'), () => search(true)), iconBtn('sync', t('list.h.tagall'), tagAll),
        h('span', { class: 'mts-grow' }), opener(copyMenu, 'mts-pick copy', t('list.copymenu'), [ic('down'), h('span', {}, t('list.copymenu')), ic('down', 'end')]))));
    const r = el.list.querySelector('.mts-rows'); if (r) r.scrollTop = keep;
  }

  /* ——— recherche ——— */
  function drawSearch() {
    const keep = el.search.querySelector('.mts-scroll')?.scrollTop || 0, working = st.searching || st.loading || st.copying;
    const tabs = h('div', { class: 'mts-seg' }, ...[['results', 's.tab.results'], ['data', 's.tab.data'], ['cover', 's.tab.cover']].map(([v, k]) => h('button', { type: 'button', class: st.tab === v ? 'on' : '', 'aria-pressed': String(st.tab === v), onclick: act(() => (st.tab = v)) }, t(k))));
    const wait = label => h('div', { class: 'mts-empty' }, spinner('big'), h('small', {}, t(label)));
    let content;
    if (st.tab === 'results') {
      content = [h('div', { class: 'mts-th res' }, h('span', {}, t('f.title')), h('span', {}, t('s.year'))), st.hits.length
        ? h('div', { class: 'mts-scroll' }, ...st.hits.map(x => h('button', { type: 'button', class: 'mts-hit' + (x.id === st.hit ? ' on' : ''), 'data-k': 'h' + x.id, onclick: e => { if (e.detail > 1) return; act(() => load(x.id))(e); }, ondblclick: async () => { await load(x.id); copy(); } },
          h('span', {}, h('b', {}, x.title), x.original !== x.title ? h('small', {}, x.original) : null), h('em', {}, x.year))))
        : h('div', { class: 'mts-empty' }, ic('search', 'big'), h('small', {}, t('s.noresult')))];
    } else if (st.tab === 'data') {
      const x = st.details, pv = (k, v) => h('div', { class: 'mts-pv' }, h('small', {}, t(k)), h('span', {}, v || '—'));
      content = [st.loading ? wait('s.fetching') : x ? h('div', { class: 'mts-scroll pad' }, pv('f.title', x.title), pv('f.release', x.releaseDate), pv('f.genre', x.genre), pv('f.rating', x.rating), pv('f.director', x.director), pv('f.writer', x.writer), pv('f.producer', x.producer), pv('f.studio', x.studio), pv('f.actors', x.actors), pv('ed.short', x.shortDescription), pv('ed.long', x.longDescription))
        : h('div', { class: 'mts-empty' }, h('small', {}, t('s.pick')))];
    } else {
      content = [st.loading ? wait('s.covers') : st.details ? h('div', { class: 'mts-scroll' }, h('div', { class: 'mts-posters' }, ...VARIANTS.map((v, i) => h('button', { type: 'button', class: st.poster === i ? 'on' : '', 'data-k': 'p' + i, onclick: act(() => (st.poster = i)) }, h('span', { html: poster(st.details.film, i, dataLang()) }), h('small', { class: 'mono' }, `${v.d[0]} × ${v.d[1]}`)))))
        : h('div', { class: 'mts-empty' }, h('small', {}, t('s.nocover')))];
    }
    el.search.replaceChildren(card('mts-full', h('div', { class: 'mts-h' }, h('h3', {}, t('s.title'), working ? spinner() : null), h('small', {}, st.tmdb.trim() ? 'powered by themoviedb.org' : t('s.nokey'))),
      h('div', { class: 'mts-line' }, input('query', st.query, v => (st.query = v), { class: 'mts-field grow', placeholder: t('s.placeholder'), 'aria-label': t('s.placeholder'), onkeydown: e => { if (e.key === 'Enter') search(); } }),
        h('button', { type: 'button', class: 'mts-btn pri go', 'aria-label': t('tb.search'), disabled: st.searching, onclick: act(() => search()) }, st.searching ? spinner('white') : ic('search'))),
      tabs, working ? h('div', { class: 'mts-activity' }, h('i')) : null, h('div', { class: 'mts-table' }, ...content),
      h('div', { class: 'mts-bar' }, slangPicker(), check(t('s.overwrite'), st.overwrite, () => (st.overwrite = !st.overwrite)), h('span', { class: 'mts-grow' }),
        btn(st.copying ? [spinner('white'), t('s.copying')] : t('s.copy'), copy, 'pri', { disabled: !st.details || st.copying }))));
    const sc = el.search.querySelector('.mts-scroll'); if (sc) sc.scrollTop = keep;
  }

  function drawFoot() {
    const msg = st.batch ? t('busy.writing') : st.copying ? t('busy.cover') : st.searching ? t('busy.search') : st.loading ? t('busy.details') : null;
    el.foot.replaceChildren(busy() ? spinner() : h('i', { class: 'mts-dot' }), h('span', { class: 'mts-msg' + (busy() ? ' busy' : ''), role: 'status' }, msg || st.banner || t('footer.ready')), h('span', { class: 'mts-grow' }),
      h('small', {}, d('note')), h('button', { type: 'button', onclick: act(() => openSheet('settings')) }, d('settings')), h('button', { type: 'button', onclick: act(() => openSheet('about')) }, t('about.menu')));
  }

  /* ——— feuilles, réglages, à propos et alertes ——— */
  const lookPicker = () => h('div', { class: 'mts-seg' }, ...['system', 'light', 'dark'].map(v => h('button', { type: 'button', class: st.look === v ? 'on' : '', 'aria-pressed': String(st.look === v), onclick: act(() => (st.look = v)) }, t('mode.' + v))));
  const close = () => (st.sheet = null);
  const head = (label, ...btns) => h('div', { class: 'mts-sh' }, h('h2', {}, label), h('span', { class: 'mts-grow' }), ...btns, btn(t('btn.close'), close, 'pri'));
  const lab = (label, ...kids) => h('div', { class: 'mts-row wide' }, h('label', {}, label), ...kids);
  const keys = () => card('', h('h4', {}, t('set.keys')), h('p', {}, t('set.keys.hint')),
    lab('TMDb', input('tmdb', st.tmdb, v => { st.tmdb = v; drawSearch(); }, { type: 'password', placeholder: t('set.tmdb'), 'aria-label': 'TMDb' })),
    lab('OpenSubtitles', input('os', st.os, v => (st.os = v), { type: 'password', placeholder: t('set.os'), 'aria-label': 'OpenSubtitles' })));
  const SHEETS = {
    adv: () => {
      const m = sel(), a = m ? m.meta.advanced : blankAdv();
      const set = k => v => { if (!m) return; a[k] = v; touch(m); drawList(); };
      const tx = (label, k, ph) => lab(label, input('adv' + k, a[k], set(k), { placeholder: ph, 'aria-label': label }));
      const kinds = [[9, t('kind.movie')], [10, t('kind.tv')], [6, t('kind.clip')]];
      return ['w480', head(t('adv.title')), card('', h('h4', {}, t('set.appearance')), lookPicker()), keys(),
        card('', h('h4', {}, t('adv.atoms')), lab(t('adv.kind'), picker(t('adv.kind'), a.mediaKind, kinds, v => set('mediaKind')(v), 'grow')),
          tx(t('adv.sort'), 'sortName', 'sonm'), tx(t('adv.copyright'), 'copyright', 'cprt'), tx(t('adv.tool'), 'encodingTool', '©too'), tx(t('adv.by'), 'encodedBy', '©enc'), tx(t('adv.account'), 'accountID', 'apID'), tx(t('adv.purchase'), 'purchaseDate', 'purd'),
          h('div', { class: 'mts-pair' }, tx('cnID', 'contentID', '0'), tx('atID', 'artistID', '0')), h('div', { class: 'mts-pair' }, tx('geID', 'genreID', '0'), tx('sfID', 'storefrontID', '0')),
          h('div', { class: 'mts-line gap' }, check(t('adv.gapless'), a.gapless, () => set('gapless')(!a.gapless)), check(t('adv.compilation'), a.compilation, () => set('compilation')(!a.compilation))))];
    },
    chapters: () => {
      const m = sel(); if (!m) return null; const list = m.meta.chapters;
      return ['w500', head(t('ed.chapters'), btn(t('ch.import'), importChapters), btn(t('ch.generate', st.interval), generate)),
        h('div', { class: 'mts-chaps', 'data-sc': 'ch' }, ...list.map((c, i) => h('div', { class: 'mts-line' }, h('small', { class: 'mono' }, stamp(c.ms)), input('ch' + i, c.title, v => { c.title = v; touch(m); drawList(); }, { class: 'mts-field grow', 'aria-label': t('ch.title') }), btn(ic('trash'), () => { list.splice(i, 1); touch(m); }, 'subtle sq', { 'aria-label': t('list.h.remove') })))),
        h('div', { class: 'mts-line' }, btn(t('ch.add'), () => { const ms = list.length ? list[list.length - 1].ms + 60000 : 0; list.push({ ms, title: t('chapter.default', list.length + 1) }); touch(m); }), btn(t('ch.clear'), () => { m.meta.chapters = []; touch(m); }, 'danger'))];
    },
    subs: () => {
      const m = sel(); if (!m) return null;
      const run = () => {
        const q = st.subQ.trim(); if (!q) return;
        st.subErr = !st.os.trim(); const base = q.replace(/ /g, '.'), c = ['fr', 'en', 'es', 'it'][li];
        st.subHits = st.subErr ? [] : [[`${base}.${c}.srt`, c, 842], [`${base}.${c}.sdh.srt`, c, 317], [`${base}.${c === 'en' ? 'fr' : 'en'}.srt`, c === 'en' ? 'fr' : 'en', 205]];
      };
      return ['w520', head(t('sub.title'), btn(t('sub.addfile'), importSrt)),
        card('', h('h4', {}, t('sub.attached')), m.meta.subtitles.length ? h('div', { class: 'mts-stack s' }, ...m.meta.subtitles.map(s => h('div', { class: 'mts-sub' }, ic(s.embedded ? 'done' : 'doc', s.embedded ? 'ok' : 'ac'), h('span', {}, s.title), h('small', { class: 'mono' }, s.code)))) : h('p', {}, t('sub.none'))),
        card('', h('h4', {}, t('sub.search')), h('div', { class: 'mts-line' }, input('subq', st.subQ, v => (st.subQ = v), { class: 'mts-field grow', placeholder: t('sub.query'), 'aria-label': t('sub.query'), onkeydown: e => { if (e.key === 'Enter') { run(); draw(); } } }), btn(t('tb.search'), run, 'pri')),
          st.subErr ? h('p', { class: 'mts-err' }, t('e.oskey')) : null,
          h('div', { class: 'mts-subs', 'data-sc': 'subs' }, ...st.subHits.map(([n, c, dl]) => h('div', { class: 'mts-sub hit' }, h('span', {}, h('b', {}, n), h('small', {}, `${c} • ` + t('sub.downloads', dl))), btn(t('sub.add'), () => { addSrt(n, c); say('m.subdownloaded', n); })))))];
    },
    cover: () => {
      const m = sel(); if (!m) return null;
      const own = st.details ? st.details.film : m.film;
      const ids = [...new Set([own, m.film, ...Object.keys(FILMS)])].filter(Boolean);
      return ['w520', head(t('ed.cover')), h('div', { class: 'mts-gallery', 'data-sc': 'gal' }, h('div', { class: 'mts-posters' }, ...ids.flatMap(id => VARIANTS.map((v, i) => h('button', { type: 'button', onclick: act(() => { m.meta.cover = { film: id, v: i }; touch(m); close(); }) }, h('span', { html: poster(id, i, li) }), h('small', { class: 'mono' }, `${v.d[0]} × ${v.d[1]}`))))))];
    },
    open: () => {
      const pool = ['quillebec', 'marouvel', 'vireval', 'brumel', 'calverone'].filter(id => !st.movies.some(m => m.film === id));
      const add = () => { const items = pool.filter(id => st.pick.has(id)).map(movie); st.movies.push(...items); if (items.length) { select(items[0].id); say('m.loaded', items.length); } close(); };
      return ['w480', h('div', { class: 'mts-sh' }, h('h2', {}, t('m.openpanel'))),
        card('', ...(pool.length ? pool.map(id => check(fileName(id), st.pick.has(id), () => (st.pick.has(id) ? st.pick.delete(id) : st.pick.add(id)))) : [h('p', {}, d('allOpen'))])),
        h('div', { class: 'mts-line end' }, btn(d('cancel'), close), btn(t('tb.open'), add, 'pri', { disabled: !st.pick.size }))];
    },
    saveas: () => ['w480', h('div', { class: 'mts-sh' }, h('h2', {}, t('menu.saveas'))), card('', input('savename', st.saveName, v => (st.saveName = v), { class: 'mts-field', 'aria-label': t('menu.saveas') })),
      h('div', { class: 'mts-line end' }, btn(d('cancel'), close), btn(t('tb.saveas'), () => doSaveAs(st.saveName.trim() || sel().name), 'pri'))],
    settings: () => ['w460 win', h('div', { class: 'mts-title' }, h('button', { type: 'button', class: 'mts-x', 'aria-label': t('btn.close'), onclick: act(close) }), h('b', {}, d('settingsTitle'))),
      card('', h('h4', {}, t('set.appearance')), lookPicker(), h('p', {}, t('set.appearance.hint'))), keys(),
      card('', h('h4', {}, t('set.search')), h('div', { class: 'mts-line' }, h('small', {}, t('set.language')), slangPicker(), h('span', { class: 'mts-grow' }), check(t('set.overwrite'), st.overwrite, () => (st.overwrite = !st.overwrite)))),
      card('mts-upd', h('h4', {}, t('upd.title')), check(t('upd.auto'), st.auto, () => (st.auto = !st.auto)), btn(t('upd.check'), checkUpdates, '', { disabled: st.upd === 'checking' }),
        h('p', {}, mark(st.upd === 'checking' ? t('upd.checking') : st.upd === 'ok' ? t('upd.uptodate', version) : t('upd.version', version))))],
    about: () => ['about win', h('div', { class: 'mts-title' }, h('button', { type: 'button', class: 'mts-x', 'aria-label': t('btn.close'), onclick: act(close) })),
      h('img', { src: icon(app.id), alt: '' }), h('h1', { html: brand('mETAS', 'var(--ac)') }), h('p', { class: 'dim' }, t('about.version', version, '1')), h('p', { class: 'gap' }, t('about.tagline')), h('p', {}, h('b', {}, t('about.authors'))), h('p', {}, t('about.license')), h('p', { class: 'dim' }, t('about.disclaimer')), h('p', { class: 'dim pre' }, t('about.credit')),
      h('a', { href: 'https://github.com/sponsors/starbudweiser', target: '_blank', rel: 'noopener' }, '♥ ' + t('about.support'))]
  };
  let shown = null;
  function drawOver() {
    /* L'animation d'arrivée ne joue qu'à l'ouverture, pas à chaque rafraîchissement de la feuille. */
    const fresh = st.sheet !== shown ? ' new' : ''; shown = st.sheet;
    const spec = st.sheet && SHEETS[st.sheet](), kids = [];
    if (st.sheet && !spec) st.sheet = null;
    if (spec) { const [cls, ...body] = spec; kids.push(h('div', { class: 'mts-veil', onclick: e => { if (e.target === e.currentTarget) { closePop(); close(); draw(); } } }, h('div', { class: 'mts-sheet ' + cls + fresh, role: 'dialog', 'aria-modal': 'true', 'data-sc': 'sheet:' + st.sheet }, ...body))); }
    if (st.alert) kids.push(h('div', { class: 'mts-veil', onclick: e => { if (e.target === e.currentTarget) { st.alert = null; draw(); } } }, h('div', { class: 'mts-sheet alert', role: 'alertdialog' }, h('h2', { html: brand('mETAS', 'var(--ac)') }), h('p', {}, mark(st.alert)), h('div', { class: 'mts-line end' }, btn(t('btn.ok'), () => (st.alert = null), 'pri ok')))));
    el.over.replaceChildren(...kids);
  }

  function theme() {
    const dark = st.look === 'dark' || (st.look === 'system' && document.documentElement.dataset.theme === 'dark');
    root.classList.toggle('dark', dark); w.el.classList.toggle('dark', dark);
  }
  function draw() {
    if (!alive) return;
    const a = document.activeElement, had = root.contains(a), key = had && a.dataset.k, pos = key && a.selectionStart != null ? [a.selectionStart, a.selectionEnd] : null;
    const scrolls = new Map([...root.querySelectorAll('[data-sc]')].map(n => [n.dataset.sc, n.scrollTop]));
    theme(); drawTop(); drawEditor(); drawList(); drawSearch(); drawFoot(); drawOver();
    root.querySelectorAll('[data-sc]').forEach(n => (n.scrollTop = scrolls.get(n.dataset.sc) || 0));
    // L'élément actif vient d'être remplacé : le focus reste dans la démo (saisie en cours, Échap, Suppr).
    if (had && !root.contains(document.activeElement)) {
      const n = key && root.querySelector(`[data-k="${CSS_escape(key)}"]`);
      (n || root).focus({ preventScroll: true }); if (n && pos) n.setSelectionRange(...pos);
    }
  }
  const CSS_escape = s => window.CSS.escape(s);

  root.addEventListener('pointerdown', e => { if (pop && !pop.contains(e.target) && !e.target.closest('[aria-haspopup]')) closePop(); });
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (pop) closePop(); else if (st.alert) st.alert = null; else if (st.sheet) st.sheet = null; else return; e.preventDefault(); e.stopPropagation(); draw(); return; }
    if ((e.key === 'Backspace' || e.key === 'Delete') && !st.sheet && !st.alert && st.sel && (e.metaKey || !e.target.closest('input, textarea'))) { e.preventDefault(); remove(); draw(); }
  });

  root.append(el.top, h('div', { class: 'mts-body' }, el.editor, el.list, el.search), el.foot, el.over);
  live.add(theme);
  draw();
  return { root, stop: () => { alive = false; live.delete(theme); } };
}
