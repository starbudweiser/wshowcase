/* Réplique interactive de mTALKIE : extraction, écoute et export des répliques vocales des jeux d'aventure classiques.
   Jeux, répliques et voix entièrement inventés (repris du mode démo de l'appli) ; les voix sont synthétisées par Web Audio,
   aucun fichier n'est lu ni écrit et aucune requête n'est envoyée. */
import { h, css, wm, sfx, brand, icon, toast } from './kit.js';
import { lang } from '../i18n.js';
import { on } from '../core.js';

const CSS = 'css/demos/mTALKIE.css', ID = 'mTALKIE', BUILD = '21';
/* Textes repris de L10n.swift de l'appli (français et anglais). */
const STR = {"fr": {"about.authors": "Starbudweiser & Claude Code (Anthropic)", "about.collection": "Fait partie du DESKTOP MAC TOOLKIT", "about.credit": "Sans lien avec LucasArts, Lucasfilm Games ni le projet ScummVM.", "about.disclaimer": "Fourni en l'état, sans garantie. Utilisez-le avec vos propres copies des jeux.", "about.license": "Licence MIT. © 2026 Starbudweiser.", "about.menu": "À propos de mTALKIE", "about.support": "Soutenir le projet", "about.tagline": "Extrait, écoute et exporte les voix des jeux d'aventure classiques : LucasArts, Sierra, Revolution (Broken Sword), Flight of the Amazon Queen, Tales of Monkey Island, Star Trek: Judgment Rites, Leisure Suit Larry (CrazyBunch), Thimbleweed Park, Doom et Duke Nukem 3D.", "about.version": "Version %@ (%@)", "about.why": "Écrite pour un jeu de fan personnel, mTALKIE est gratuite. Elle lit vos propres copies des jeux et n'en distribue rien. Les voix restent la propriété de leurs auteurs et l'usage est privé.", "btn.cancel": "Annuler", "btn.choose": "Choisir un fichier…", "btn.close": "FERMER", "btn.exportAll": "Tout exporter", "btn.exportSel": "Exporter la sélection", "btn.finder": "Afficher dans le Finder", "btn.folder": "Choisir…", "btn.open": "Ouvrir…", "btn.selectAll": "Tout sélectionner", "btn.selectNone": "Tout désélectionner", "btn.texts": "Textes d'une autre langue…", "btn.texts.help": "Choisir le fichier .001 d'une autre édition du jeu (même voix, sous-titres traduits)", "btn.textsLang": "Langue des textes…", "cast.cancelled": "Envoi annulé.", "cast.g.child": "Enfant", "cast.g.creature": "Créature", "cast.g.man": "Homme", "cast.g.woman": "Femme", "cast.lines.all": "Tout le jeu (%d)", "cast.lines.audio": "Joindre l'audio (AAC, ≈ %d Mo)", "cast.lines.count": "Lignes", "cast.lines.game": "Jeu", "cast.lines.lang": "Langue des textes", "cast.lines.named": "Personnage reconnu", "cast.lines.nonames": "Ce jeu ne nomme pas ses répliques : le personnage restera inconnu (à corriger dans mCASTING).", "cast.lines.prefix": "Préfixe du fichier", "cast.lines.rights": "Textes et voix des jeux sont protégés : libres pour un usage privé et des essais. Pour une vidéo ou un jeu publié, mCASTING les réécrit (mode inspiration).", "cast.lines.scope": "Envoyer", "cast.lines.sel": "Sélection (%d)", "cast.lines.send": "Envoyer %d répliques", "cast.lines.sent": "%d répliques envoyées : elles apparaissent dans l'écran Répliques de mCASTING.", "cast.lines.speaker": "Personnage", "cast.lines.tags": "Étiqueter automatiquement (rire, cri, insulte, salut, question…)", "cast.lines.text": "Avec texte", "cast.lines.title": "Répliques vers la base de mCASTING", "cast.menu": "Envoyer à mCASTING", "cast.menu.help": "Envoie une voix à cloner ou des répliques à mCASTING (casting de voix IA)", "cast.menu.lines": "Répliques vers la base…", "cast.menu.voice": "Voix à cloner…", "cast.missing": "mCASTING n'est pas installé", "cast.rights": "Je certifie avoir le droit d'utiliser cette voix (usage privé, essais).", "cast.send": "Envoyer à mCASTING", "cast.voice.char": "Personnage", "cast.voice.char.ph": "ex. Guybrush Threepwood (facultatif)", "cast.voice.clip": "Extrait assemblé · %d répliques", "cast.voice.desc": "Description (facultative)", "cast.voice.desc.ph": "homme jeune, enjoué, naïf", "cast.voice.gender": "Genre", "cast.voice.lang": "Langue", "cast.voice.listen": "▶ Écouter l'extrait", "cast.voice.name": "Nom de la voix", "cast.voice.name.ph": "ex. Guybrush (MI2)", "cast.voice.notext": "Ces répliques n'ont pas de texte : il en faut pour le clonage.", "cast.voice.reftext": "Le texte de référence vient des sous-titres du jeu : pas de transcription à faire. Silence de 0,3 s entre deux répliques, volume égalisé, coupé à 25 s.", "cast.voice.sent": "Voix « %@ » envoyée : elle apparaît dans la bibliothèque de mCASTING.", "cast.voice.short": "Moins de 15 s : sélectionne d'autres répliques du même personnage.", "cast.voice.skipped": "%d répliques trop courtes (cris) laissées de côté.", "cast.voice.title": "Voix à cloner pour mCASTING", "col.duration": "Durée", "col.n": "N°", "col.name": "Nom", "col.offset": "Décalage", "col.rate": "Fréquence", "col.text": "Texte", "col.wave": "Forme d'onde", "count.lines": "%d répliques", "count.selected": "%d sélectionnées", "count.shown": "%d affichées sur %d", "drop.folder": "ou un dossier de jeu : MONSTER.* y est cherché tout seul", "drop.formats": ".SOU · .SO3 (MP3) · .SOG (Ogg) · .SOF (FLAC) · .XWB (SE) · .BUN (iMUSE) · .AUD (Sierra) · .M4B (GrimE) · .GGPACK (TWP) · .CLV (BS1) · .OSA / .DAT (BS Reforged, BS2 Remastered) · queen.1c (FOTAQ) · .TTARCH (Tales of MI) · STJR1.dat / .VCC (Star Trek JR) · englishvo (Larry WDDD/WDDT) · .WAD (Doom) · .GRP (Duke 3D, Redneck…)", "drop.games": "Indiana Jones and the Fate of Atlantis, Day of the Tentacle, Sam & Max Hit the Road (versions CD)", "drop.title": "Glissez un fichier de voix ici", "export.cancelled": "Export annulé", "export.done": "Export terminé", "export.end": "Fin :", "export.names": "Fichiers nommés", "export.ok": "✓ %d exportées", "export.remaining": "≈ %d s restantes", "export.skipped": "%d ignorées", "export.sub": "%d répliques en %@ vers", "export.title": "Export en cours", "filter.help": "Numéro, décalage, ou « > 3 » pour les répliques de plus de 3 s", "filter.placeholder": "Filtrer", "game.cd": "%@ · CD", "info.complete": "✓ complet", "info.decode": "Décodage", "info.dest": "Dossier", "info.duration": "Durée", "info.format": "Format", "info.lines": "Répliques", "info.partial": "%d non pris en charge", "info.pending": "calcul en cours…", "info.rate": "Fréquence", "info.size": "Taille", "info.texts": "Textes", "info.texts.help": "Textes lus dans %@ : %d répliques", "info.texts.none": "aucun", "info.texts.none.help": "Aucun fichier de scripts du jeu (.001) à côté des voix", "info.voc": "VOC 8 bits", "menu.play": "Écouter / pause", "open.message": "Choisissez un fichier .SOU, .SO3, .SOG, .SOF, .XWB, .BUN, .AUD ou .M4B, ou le dossier du jeu.", "open.texts": "Choisissez le fichier de scripts du jeu (.001, .LA1) de l'édition voulue.", "player.line": "Réplique %@", "player.none": "Double-cliquez une réplique ou appuyez sur Espace pour l'écouter.", "safe": "Aucun fichier d'origine n'est modifié.", "set.example": "Exemple : %@", "set.export": "Export", "set.folder": "Dossier d'export", "set.format": "Format par défaut", "set.format.help": "WAV 8 bits : copie exacte des voix d'origine. AIFF et FLAC : 16 bits.", "set.lang": "Langue : celle du système (FR, EN, ES, IT ; sinon anglais)", "set.pattern": "Nom des fichiers", "set.pattern.help": "{file} nom du fichier source · {n} numéro sur 4 chiffres · {offset} décalage dans le .SOU (référence ScummVM) · {text} phrase prononcée · {name} nom de la réplique (éditions spéciales)", "set.subfolder": "Sous-dossier par jeu", "set.title": "Réglages", "set.variant": "Variante", "set.variant.help": "Cliquez pour nommer les fichiers par numéro et décalage dans le .SOU", "set.variant.value": "%@ · %@ (référence ScummVM)", "side.export": "Export", "side.file": "Fichier", "side.none": "Aucun fichier récent", "side.recent": "Récents", "upd.auto": "Installer automatiquement", "upd.available": "La version %@ est disponible.", "upd.busy": "Un export est en cours : l'installation attendra sa fin.", "upd.check": "Rechercher maintenant", "upd.checking": "Recherche en cours…", "upd.downloading": "Téléchargement et installation… l'application va redémarrer.", "upd.err.download": "Téléchargement impossible.", "upd.err.none": "Aucune version publiée.", "upd.err.signature": "Signature de la mise à jour invalide.", "upd.err.version": "La mise à jour n'est pas plus récente que la version installée.", "upd.failed": "Échec de la mise à jour : %@", "upd.install": "Installer la version %@", "upd.title": "Mise à jour", "upd.uptodate": "mTALKIE est à jour (version %@).", "upd.uptodate.short": "Version %@ · à jour", "upd.version": "Version installée : %@", "upd.version.short": "Version %@"}, "en": {"about.authors": "Starbudweiser & Claude Code (Anthropic)", "about.collection": "Part of the DESKTOP MAC TOOLKIT", "about.credit": "Not affiliated with LucasArts, Lucasfilm Games or the ScummVM project.", "about.disclaimer": "Provided as is, without warranty. Use it with your own copies of the games.", "about.license": "MIT License. © 2026 Starbudweiser.", "about.menu": "About mTALKIE", "about.support": "Support the project", "about.tagline": "Extracts, plays and exports the voices of classic adventure games: LucasArts, Sierra, Revolution (Broken Sword), Flight of the Amazon Queen, Tales of Monkey Island, Star Trek: Judgment Rites, Leisure Suit Larry (CrazyBunch), Thimbleweed Park, Doom and Duke Nukem 3D.", "about.version": "Version %@ (%@)", "about.why": "Written for a personal fan game, mTALKIE is free. It reads your own copies of the games and distributes nothing from them. The voices still belong to their authors, and use is private.", "btn.cancel": "Cancel", "btn.choose": "Choose a File…", "btn.close": "CLOSE", "btn.exportAll": "Export All", "btn.exportSel": "Export Selection", "btn.finder": "Show in Finder", "btn.folder": "Choose…", "btn.open": "Open…", "btn.selectAll": "Select All", "btn.selectNone": "Deselect All", "btn.texts": "Texts in another language…", "btn.texts.help": "Choose the .001 file of another edition of the game (same voices, translated subtitles)", "btn.textsLang": "Text language…", "cast.cancelled": "Sending cancelled.", "cast.g.child": "Child", "cast.g.creature": "Creature", "cast.g.man": "Man", "cast.g.woman": "Woman", "cast.lines.all": "Whole game (%d)", "cast.lines.audio": "Attach the audio (AAC, ≈ %d MB)", "cast.lines.count": "Lines", "cast.lines.game": "Game", "cast.lines.lang": "Text language", "cast.lines.named": "Speaker known", "cast.lines.nonames": "This game doesn't name its lines: the speaker stays unknown (fix it in mCASTING).", "cast.lines.prefix": "File prefix", "cast.lines.rights": "Game lines and voices are copyrighted: fine for private use and tests. For a published video or game, mCASTING rewrites them (inspiration mode).", "cast.lines.scope": "Send", "cast.lines.sel": "Selection (%d)", "cast.lines.send": "Send %d lines", "cast.lines.sent": "%d lines sent: they appear in mCASTING's Lines screen.", "cast.lines.speaker": "Character", "cast.lines.tags": "Tag automatically (laugh, scream, insult, greeting, question…)", "cast.lines.text": "With text", "cast.lines.title": "Lines to mCASTING's database", "cast.menu": "Send to mCASTING", "cast.menu.help": "Send a voice to clone or lines to mCASTING (AI voice casting)", "cast.menu.lines": "Lines to the database…", "cast.menu.voice": "Voice to clone…", "cast.missing": "mCASTING is not installed", "cast.rights": "I certify I have the right to use this voice (private use, tests).", "cast.send": "Send to mCASTING", "cast.voice.char": "Character", "cast.voice.char.ph": "e.g. Guybrush Threepwood (optional)", "cast.voice.clip": "Assembled clip · %d lines", "cast.voice.desc": "Description (optional)", "cast.voice.desc.ph": "young man, cheerful, naive", "cast.voice.gender": "Gender", "cast.voice.lang": "Language", "cast.voice.listen": "▶ Listen to the clip", "cast.voice.name": "Voice name", "cast.voice.name.ph": "e.g. Guybrush (MI2)", "cast.voice.notext": "These lines have no text: cloning needs it.", "cast.voice.reftext": "The reference text comes from the game's subtitles: no transcription needed. 0.3 s of silence between lines, levels matched, cut at 25 s.", "cast.voice.sent": "Voice “%@” sent: it appears in mCASTING's library.", "cast.voice.short": "Under 15 s: select more lines of the same character.", "cast.voice.skipped": "%d lines too short (screams) left out.", "cast.voice.title": "Voice to clone for mCASTING", "col.duration": "Length", "col.n": "No.", "col.name": "Name", "col.offset": "Offset", "col.rate": "Rate", "col.text": "Text", "col.wave": "Waveform", "count.lines": "%d lines", "count.selected": "%d selected", "count.shown": "%d shown of %d", "drop.folder": "or a game folder: MONSTER.* is found automatically", "drop.formats": ".SOU · .SO3 (MP3) · .SOG (Ogg) · .SOF (FLAC) · .XWB (SE) · .BUN (iMUSE) · .AUD (Sierra) · .M4B (GrimE) · .GGPACK (TWP) · .CLV (BS1) · .OSA / .DAT (BS Reforged, BS2 Remastered) · queen.1c (FOTAQ) · .TTARCH (Tales of MI) · STJR1.dat / .VCC (Star Trek JR) · englishvo (Larry WDDD/WDDT) · .WAD (Doom) · .GRP (Duke 3D, Redneck…)", "drop.games": "Indiana Jones and the Fate of Atlantis, Day of the Tentacle, Sam & Max Hit the Road (CD versions)", "drop.title": "Drop a voice file here", "export.cancelled": "Export cancelled", "export.done": "Export finished", "export.end": "Done:", "export.names": "File names", "export.ok": "✓ %d exported", "export.remaining": "≈ %d s left", "export.skipped": "%d skipped", "export.sub": "%d lines as %@ to", "export.title": "Exporting", "filter.help": "Number, offset, or \"> 3\" for lines longer than 3 s", "filter.placeholder": "Filter", "game.cd": "%@ · CD", "info.complete": "✓ complete", "info.decode": "Decoding", "info.dest": "Folder", "info.duration": "Length", "info.format": "Format", "info.lines": "Lines", "info.partial": "%d unsupported", "info.pending": "computing…", "info.rate": "Sample rate", "info.size": "Size", "info.texts": "Texts", "info.texts.help": "Texts read from %@: %d lines", "info.texts.none": "none", "info.texts.none.help": "No game script file (.001) next to the voices", "info.voc": "8-bit VOC", "menu.play": "Play / Pause", "open.message": "Choose a .SOU, .SO3, .SOG, .SOF, .XWB, .BUN, .AUD or .M4B file, or the game folder.", "open.texts": "Choose the game script file (.001, .LA1) of the edition you want.", "player.line": "Line %@", "player.none": "Double-click a line or press Space to play it.", "safe": "Original files are never modified.", "set.example": "Example: %@", "set.export": "Export", "set.folder": "Export folder", "set.format": "Default format", "set.format.help": "8-bit WAV: exact copy of the original voices. AIFF and FLAC: 16-bit.", "set.lang": "Language: the system language (FR, EN, ES, IT; otherwise English)", "set.pattern": "File names", "set.pattern.help": "{file} source file name · {n} 4-digit number · {offset} offset in the .SOU (ScummVM reference) · {text} spoken line · {name} line name (Special Editions)", "set.subfolder": "Subfolder per game", "set.title": "Settings", "set.variant": "Variant", "set.variant.help": "Click to name files by number and offset in the .SOU", "set.variant.value": "%@ · %@ (ScummVM reference)", "side.export": "Export", "side.file": "File", "side.none": "No recent files", "side.recent": "Recent", "upd.auto": "Install automatically", "upd.available": "Version %@ is available.", "upd.busy": "An export is running: the installation will wait until it ends.", "upd.check": "Check now", "upd.checking": "Checking…", "upd.downloading": "Downloading and installing… the app will restart.", "upd.err.download": "Download failed.", "upd.err.none": "No published release.", "upd.err.signature": "Invalid update signature.", "upd.err.version": "The update is not newer than the installed version.", "upd.failed": "Update failed: %@", "upd.install": "Install version %@", "upd.title": "Update", "upd.uptodate": "mTALKIE is up to date (version %@).", "upd.uptodate.short": "Version %@ · up to date", "upd.version": "Installed version: %@", "upd.version.short": "Version %@"}};
/* Textes propres à la démo. */
const DEMO = {
  fr: { note: 'Démo : jeux inventés, voix synthétisées dans le navigateur.', settings: 'Réglages…', title: 'Réglages',
    finder: 'Démo : aucun fichier n’a été écrit sur votre Mac.', pick: 'Choisir un fichier de voix', pickTexts: 'Textes d’une autre édition',
    pickFolder: 'Dossier d’export', open: 'Ouvrir', dropDemo: 'Démo : le fichier déposé n’est pas lu, le jeu d’exemple s’ouvre à la place.' },
  en: { note: 'Demo: invented games, voices synthesized in the browser.', settings: 'Settings…', title: 'Settings',
    finder: 'Demo: no file was written on your Mac.', pick: 'Choose a voice file', pickTexts: 'Texts from another edition',
    pickFolder: 'Export folder', open: 'Open', dropDemo: 'Demo: the dropped file is not read, the sample game opens instead.' }
};

/* Jeux inventés. Le Phare de Brumeval reprend les 30 répliques du mode démo de l'appli (Demo.swift). */
const GAMES = [
  { file: 'MONSTER.SOU', codec: 'voc', rate: 11111, title: { fr: 'Le Phare de Brumeval', en: 'The Brumeval Lighthouse' }, tf: { fr: 'PHARE.001', en: 'LIGHTHOUSE.001' },
    dur: [4.3, 1.7, 3.0, 2.2, 2.9, 0.8, 3.1, 2.1, 2.7, 3.0, 1.9, 2.7, 2.6, 2.5, 2.8, 1.5, 2.6, 2.3, 3.8, 3.0, 2.0, 3.2, 2.4, 2.5, 2.9, 2.4, 2.2, 2.6, 1.9, 2.4],
    off: [0x000008, 0x00BAB6, 0x01035C, 0x018641, 0x01E3F9, 0x02615F, 0x0282AD, 0x0307C4, 0x036237, 0x03D5EB, 0x045A47, 0x04AB4B, 0x051F48, 0x058E9E, 0x05FB62, 0x067695, 0x06B7EB, 0x0729E7, 0x078EC4, 0x0834C8, 0x08B5EC, 0x090EA6],
    fr: ["Bonsoir. Le phare est fermé depuis que la lampe a pris la mer.", "Pris la mer ? Une lampe ne nage pas.", "Celle-ci, si. Elle avait le mal du large.", "Je cherche le gardien du phare.", "C'est moi. Enfin, c'était moi avant la tempête.", "Qu'est-ce qui a changé ?", "J'ai perdu ma casquette. Sans elle, personne ne m'écoute.", "Et si je vous la rapportais ?", "Alors je vous dirais où dort la lampe.", "Une mouette m'a volé un sandwich. Ça compte comme indice ?", "Tout compte, à Brumeval.", "La clé du grenier est sous le paillasson. Comme toujours.", "Je n'ai jamais vu de paillasson aussi suspect.", "Ne touchez pas au cormoran empaillé. Il mord encore.", "Il y a une échelle, mais elle a le vertige.", "Je pourrais peut-être l'encourager.", "Allez, petite échelle. Un barreau après l'autre.", "La marée monte dans dix minutes. Dépêchez-vous.", "Ma grand-mère disait : un phare sans lumière, c'est une tour qui boude.", "Voilà votre casquette. Un peu salée, mais entière.", "Ma casquette ! Je me sens de nouveau écouté.", "La lampe dort dans la crique, sous le vieux canot.", "Prenez la lanterne. Elle connaît le chemin.", "Je ne parle pas aux lanternes. Pas avant le café.", "Le canot est retourné. Quelque chose ronfle dessous.", "Réveille-toi, la lampe. Le port t'attend.", "Encore cinq minutes. Il fait si doux dans l'eau.", "Les bateaux se perdent sans toi.", "Bon, d'accord. Mais je veux une ampoule neuve.", "Le phare de Brumeval brille de nouveau. Merci, voyageur."],
    en: ["Good evening. The lighthouse has been closed since the lamp ran off to sea.", "Ran off to sea? Lamps can't swim.", "This one can. It had a terrible case of wanderlust.", "I'm looking for the lighthouse keeper.", "That's me. Well, it was me before the storm.", "What changed?", "I lost my cap. Without it, nobody listens to me.", "What if I brought it back to you?", "Then I'd tell you where the lamp is sleeping.", "A seagull stole my sandwich. Does that count as a clue?", "Everything counts in Brumeval.", "The attic key is under the doormat. As always.", "I have never seen such a suspicious doormat.", "Don't touch the stuffed cormorant. It still bites.", "There's a ladder, but it's afraid of heights.", "Maybe I could cheer it on.", "Come on, little ladder. One rung at a time.", "The tide comes in ten minutes. Hurry up.", "My grandma used to say a dark lighthouse is just a sulking tower.", "Here's your cap. A bit salty, but in one piece.", "My cap! I feel listened to again.", "The lamp is sleeping in the cove, under the old rowboat.", "Take the lantern. It knows the way.", "I don't talk to lanterns. Not before coffee.", "The rowboat is upside down. Something is snoring under it.", "Wake up, lamp. The harbour is waiting for you.", "Five more minutes. The water is so warm.", "The boats get lost without you.", "Fine. But I want a new bulb.", "The Brumeval lighthouse shines again. Thank you, traveller."] },
  { file: 'MONSTER.SO3', codec: 'mp3', rate: 22050, title: { fr: 'La Malle du capitaine Gorgonzola', en: "Captain Gorgonzola's Trunk" }, tf: { fr: 'MALLE.001', en: 'TRUNK.001' },
    fr: ["Ohé ! Qui a fouillé dans ma malle ?", "Juste le fromage, capitaine. Rien d'autre.", "Ce fromage est plus vieux que mon navire.", "Alors il connaît le chemin du trésor.", "La carte est dessinée au dos d'un menu.", "Soupe du jour : or enterré.", "Hissez les voiles ! Et les serviettes !", "Le perroquet dit que la malle est une porte."],
    en: ["Ahoy! Who's been poking at my trunk?", "Only the cheese, Captain. Nothing else.", "That cheese is older than my ship.", "Then it knows the way to the treasure.", "The map is drawn on the back of a menu.", "Soup of the day: buried gold.", "Hoist the sails! And the napkins!", "The parrot says the trunk is a door."] },
  { file: 'MONSTER.SOG', codec: 'ogg', rate: 22050, title: { fr: 'Pique-nique sur Phobos', en: 'Picnic on Phobos' }, tf: { fr: 'PHOBOS.001', en: 'PHOBOS.001' },
    fr: ["Contrôle Phobos, les sandwiches ont atterri.", "Bien reçu. Attention à la gravité faible sur la limonade.", "Mes chips dérivent vers Mars.", "Laisse-les. Mars a bien droit à un en-cas.", "Qui a emporté la nappe ? Elle s'envole.", "Robot, rapporte la nappe, s'il te plaît.", "Je rapporte. Durée estimée : quatre jours.", "Meilleur pique-nique du système solaire."],
    en: ["Phobos control, the sandwiches have landed.", "Copy that. Mind the low gravity on the lemonade.", "My crisps are drifting toward Mars.", "Let them go. Mars could use a snack.", "Who packed the tablecloth? It's floating away.", "Robot, fetch the tablecloth, please.", "Fetching. Estimated time: four days.", "Best picnic in the solar system."] }
];
const F0 = [118, 196, 142, 230, 104];
const BINS = 44;

/* Générateur pseudo-aléatoire stable : mêmes formes d'onde et mêmes voix à chaque ouverture. */
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* Plan de la voix de synthèse (comme Demo.swift) : une syllabe par groupe de trois lettres, silence entre les mots. */
function plan(text, f0, seed, target) {
  const r = rng(seed), syl = [];
  let t = 0.08;
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const n = Math.max(1, Math.floor(word.replace(/[^\p{L}\p{N}']/gu, '').length / 3) || 1);
    for (let k = 0; k < n; k++) { const d = 0.11 + r() * 0.09; syl.push({ t, d, a: 0.35 + r() * 0.6, f: f0 * (0.9 + r() * 0.25) }); t += d; }
    t += 0.04 + r() * 0.08;
  }
  t += 0.12;
  const k = target ? target / t : 1;
  syl.forEach(s => { s.t *= k; s.d *= k; });
  return { syl, dur: target || t };
}
/* Crêtes de la forme d'onde, calculées à partir du plan (pas d'audio à décoder). */
function peaks(p) {
  const out = new Array(BINS).fill(0);
  for (let b = 0; b < BINS; b++) {
    const a = (b / BINS) * p.dur, z = ((b + 1) / BINS) * p.dur;
    for (const s of p.syl) {
      if (s.t + s.d < a || s.t > z) continue;
      const mid = Math.min(Math.max((a + z) / 2, s.t), s.t + s.d), e = Math.sin(Math.PI * (mid - s.t) / s.d) ** 2;
      out[b] = Math.max(out[b], s.a * (0.35 + 0.65 * e));
    }
  }
  return out;
}

function buildLines(g, base) {
  const texts = g[base];
  let off = 8;
  return texts.map((_, i) => {
    const p = plan(g.en[i], F0[i % 5], 7 + i * 131 + g.file.length, g.dur ? g.dur[i] : 0);
    const dur = Math.round(p.dur * 10) / 10;
    const o = g.off && g.off[i] != null ? g.off[i] : off;
    off = o + Math.round(dur * g.rate * (g.codec === 'voc' ? 1 : 0.18)) + 54;
    return { id: i + 1, dur, offset: o, plan: p, peaks: peaks(p) };
  });
}

let audioCtx = null;
const actx = () => { if (!audioCtx) { const C = window.AudioContext || window.webkitAudioContext; audioCtx = new C(); } if (audioCtx.state === 'suspended') audioCtx.resume(); return audioCtx; };
/* Rendu d'une réplique en échantillons : harmoniques, enveloppe douce, petit souffle, glissement de hauteur. */
function synth(ctx, plans, gap = 0) {
  const R = 22050, total = plans.reduce((s, p) => s + p.dur, 0) + gap * Math.max(0, plans.length - 1);
  const buf = ctx.createBuffer(1, Math.ceil(total * R) + 1, R), d = buf.getChannelData(0);
  let base = 0;
  plans.forEach((p, pi) => {
    const r = rng(99 + pi);
    for (const s of p.syl) {
      const i0 = Math.floor((base + s.t) * R), n = Math.floor(s.d * R);
      let ph = 0;
      for (let k = 0; k < n && i0 + k < d.length; k++) {
        const x = k / n, env = Math.sin(Math.PI * x) ** 2, f = s.f * (1.06 - 0.12 * x);
        ph += 2 * Math.PI * f / R;
        const v = Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.28 * Math.sin(3 * ph) + 0.12 * Math.sin(5 * ph) + 0.12 * (r() - 0.5);
        d[i0 + k] += 0.32 * s.a * env * v;
      }
    }
    base += p.dur + gap;
  });
  return buf;
}

export function open(app) {
  css(CSS);
  let ctl;
  return wm.open({ id: 'app:' + ID, appId: app.id, title: ID, w: 1180, h: 720, minw: 980, minh: 600, bare: true, cls: 'mtk-win',
    onclose: () => ctl && ctl.stop(), build: w => { ctl = build(app, w); return ctl.root; } });
}

function build(app, w) {
  const L = lang() === 'fr' ? 'fr' : 'en';
  const tx = STR[L], dm = DEMO[L];
  const t = (k, ...a) => { let i = 0; return (tx[k] ?? k).replace(/%[@d]/g, () => String(a[i++])); };
  const version = app.version || '2.2.2';
  const root = h('div', { class: 'mtk', tabindex: '0' });
  const S = { game: null, lines: [], texts: null, textLang: L, sel: new Set(), anchor: null, filter: '', sort: { k: 'id', asc: true },
    format: 'WAV', subfolder: true, folder: L === 'fr' ? '~/Musique' : '~/Music', pattern: L === 'fr' ? '{fichier}_{n°}' : '{file}_{n}',
    recents: [0, 1, 2], sheet: null, menu: false, hover: false, play: null, exp: null, cast: null, voice: null, upd: 'idle', auto: true };
  let alive = true, raf = 0, timer = 0;
  const live = () => alive && !w.dead;

  /* Formats d'affichage (Fmt de l'appli). */
  const dec = s => (L === 'en' ? s : s.replace('.', ','));
  const short = s => { const v = Math.max(0, s), m = Math.floor(v / 60); return dec(`${m}:${(v - m * 60).toFixed(1).padStart(4, '0')}`); };
  const long = s => { const v = Math.round(s); return `${Math.floor(v / 60)} min ${String(v % 60).padStart(2, '0')} s`; };
  const nf = n => n.toLocaleString(L === 'fr' ? 'fr-FR' : 'en-US');
  const n4 = n => String(n).padStart(4, '0');
  const hex = n => '0x' + n.toString(16).toUpperCase().padStart(6, '0');
  const langName = c => { try { const s = new Intl.DisplayNames([L], { type: 'language' }).of(c); return s.charAt(0).toUpperCase() + s.slice(1); } catch { return c; } };
  const mid = (s, n) => (s.length <= n ? s : s.slice(0, Math.ceil(n / 2) - 1) + '…' + s.slice(s.length - Math.floor(n / 2) + 1));
  const gameTitle = g => g.title[L];
  const finalFolder = () => S.folder + (S.subfolder && S.game ? '/' + gameTitle(S.game) : '');
  const text = l => (S.texts ? S.game[S.textLang][l.id - 1] : '');
  const ext = () => S.format.toLowerCase();
  const sampleName = () => { const tok = L === 'fr' ? ['{fichier}', '{n°}', '{décalage}'] : ['{file}', '{n}', '{offset}'];
    return S.pattern.replace(tok[0], 'MONSTER').replace(tok[1], '0001').replace(tok[2], '000008') + '.' + ext() + '…'; };

  /* Liste visible : filtre de l'appli (numéro, décalage, texte, « > 3 ») puis tri de la colonne. */
  const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function visible() {
    const f = S.filter.trim();
    let list = S.lines;
    if (f) {
      const m = f.match(/^>\s*([\d.,]+)$/);
      if (m) { const v = parseFloat(m[1].replace(',', '.')); list = list.filter(l => l.dur > v); }
      else { const lo = fold(f); list = list.filter(l => n4(l.id).includes(lo) || l.offset.toString(16).padStart(8, '0').includes(lo) || fold(text(l)).includes(lo)); }
    }
    const { k, asc } = S.sort, key = k === 'text' ? l => fold(text(l)) : k === 'dur' ? l => l.dur : k === 'offset' ? l => l.offset : l => l.id;
    return [...list].sort((a, b) => { const x = key(a), y = key(b); return x === y ? a.id - b.id : (x < y ? -1 : 1) * (asc ? 1 : -1); });
  }

  const act = fn => e => { fn(e); sfx.tick(); draw(); };
  const btn = (label, fn, cls = 'sec', attrs = {}) => h('button', { type: 'button', class: 'mtk-btn ' + cls, onclick: act(fn), ...attrs }, label);
  const seg = (opts, cur, set, cls = '') => h('div', { class: 'mtk-seg ' + cls, role: 'radiogroup' }, ...opts.map(([v, l]) =>
    h('button', { type: 'button', role: 'radio', 'aria-checked': String(cur === v), class: cur === v ? 'on' : '', onclick: act(() => set(v)) }, l)));
  const check = (on, label, fn) => h('button', { type: 'button', class: 'mtk-check' + (on ? ' on' : ''), role: 'checkbox', 'aria-checked': String(on), onclick: act(fn) }, h('i'), h('span', {}, label));
  const toggle = (on, fn, label) => h('button', { type: 'button', class: 'mtk-sw' + (on ? ' on' : ''), role: 'switch', 'aria-checked': String(on), 'aria-label': label, onclick: act(fn) }, h('i'));
  const kv = (k, v, cls = '') => h('div', { class: 'mtk-kv' }, h('span', {}, k), h('b', { class: cls }, v));
  const svgIco = d => h('span', { class: 'mtk-svg', html: `<svg viewBox="0 0 16 16" aria-hidden="true">${d}</svg>` });
  const PLAY = '<path d="M4 2.5v11l9-5.5z" fill="currentColor"/>', PAUSE = '<path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor"/>';

  /* Ouverture d'un jeu inventé. */
  function load(gi) {
    stopPlay();
    const g = GAMES[gi];
    S.game = g; S.lines = buildLines(g, L); S.texts = true; S.textLang = L; S.sel = new Set(); S.filter = ''; S.sort = { k: 'id', asc: true }; S.anchor = null;
    S.recents = [gi, ...S.recents.filter(x => x !== gi)];
    S.sheet = null; sfx.pop();
  }

  /* Lecture : la voix est synthétisée à la volée, la forme d'onde et le compteur suivent la tête de lecture. */
  function stopPlay() { if (S.play) { try { S.play.src.onended = null; S.play.src.stop(); } catch { /* déjà arrêtée */ } } S.play = null; cancelAnimationFrame(raf); }
  function startClip(plans, id, from = 0, gap = 0) {
    const ctx = actx(), buf = synth(ctx, plans, gap), src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = S.game && S.game.codec === 'voc' ? 3600 : 6800;
    const pk = ctx.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 1100; pk.Q.value = 1.4; pk.gain.value = 5;
    const g = ctx.createGain(); g.gain.value = 0.9;
    src.connect(pk).connect(lp).connect(g).connect(ctx.destination);
    src.start(0, from);
    S.play = { id, src, t0: ctx.currentTime - from, dur: buf.duration, paused: false, pos: from };
    src.onended = () => { if (!S.play || S.play.src !== src || S.play.paused) return; S.play = null; cancelAnimationFrame(raf); if (live()) draw(); };
    loop();
  }
  function play(id) {
    const l = S.lines.find(x => x.id === id); if (!l) return;
    if (S.play && S.play.id === id) return togglePause();
    stopPlay(); startClip([l.plan], id);
  }
  function togglePause() {
    const p = S.play; if (!p) return;
    if (p.paused) { const pos = p.pos; stopPlay(); if (p.id === 'clip') return; const l = S.lines.find(x => x.id === p.id); startClip([l.plan], p.id, Math.min(pos, l.plan.dur - 0.05)); }
    else { p.pos = actx().currentTime - p.t0; p.paused = true; try { p.src.onended = null; p.src.stop(); } catch { /* */ } cancelAnimationFrame(raf); }
  }
  function playSelection() {
    if (S.play) return togglePause();
    const v = visible(), first = v.find(l => S.sel.has(l.id)) || v[0];
    if (first) play(first.id);
  }
  function loop() {
    cancelAnimationFrame(raf);
    const step = () => {
      if (!live() || !S.play || S.play.paused) return;
      const pos = Math.min(S.play.dur, actx().currentTime - S.play.t0); S.play.pos = pos;
      paintPlay(); raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function paintPlay() {
    const p = S.play; if (!p) return;
    const pos = root.querySelector('[data-pos]');
    if (pos && p.id !== 'clip') { const l = S.lines.find(x => x.id === p.id); pos.textContent = `${n4(p.id)} · ${short(p.pos)} / ${short(l.dur)}`; }
    const row = root.querySelector(`.mtk-row[data-id="${p.id}"] .mtk-wave`);
    if (row) { const k = Math.floor((p.pos / p.dur) * BINS); row.querySelectorAll('rect').forEach((r, i) => r.classList.toggle('on', i <= k)); }
    const clip = root.querySelector('[data-clip]');
    if (clip && p.id === 'clip') clip.style.width = Math.min(100, (p.pos / p.dur) * 100) + '%';
  }

  /* Export simulé : même progression et même rapport que l'appli. */
  function exportLines(selOnly) {
    if (S.exp && !S.exp.report) return;
    const total = selOnly ? S.sel.size : S.lines.length; if (!total) return;
    stopPlay();
    S.exp = { total, done: 0, started: performance.now(), report: null, folder: finalFolder(), fmt: S.format }; S.sheet = 'export';
    clearInterval(timer);
    timer = setInterval(() => {
      if (!live()) return clearInterval(timer);
      const e = S.exp; e.done = Math.min(e.total, e.done + 1);
      if (e.done >= e.total) { clearInterval(timer); e.report = { ok: e.total, cancelled: false }; sfx.done(); draw(); return; }
      paintExport();
    }, 95);
  }
  function paintExport() {
    const e = S.exp, q = s => root.querySelector(s);
    if (q('[data-xbar]')) q('[data-xbar]').style.width = (e.done / e.total) * 100 + '%';
    if (q('[data-xn]')) q('[data-xn]').textContent = `${nf(e.done)} / ${nf(e.total)}`;
    if (q('[data-xr]') && e.done > 0) { const per = (performance.now() - e.started) / 1000 / e.done; q('[data-xr]').textContent = t('export.remaining', Math.ceil(per * (e.total - e.done))); }
  }
  function cancelExport() { clearInterval(timer); S.exp.report = { ok: S.exp.done, cancelled: true }; }

  /* Envoi simulé vers mCASTING. */
  function sendLines(n) {
    S.cast = { total: n, done: 0, result: null };
    clearInterval(timer);
    timer = setInterval(() => {
      if (!live()) return clearInterval(timer);
      const c = S.cast; c.done = Math.min(c.total, c.done + 1);
      if (c.done >= c.total) { clearInterval(timer); c.result = t('cast.lines.sent', c.total); sfx.done(); draw(); return; }
      const b = root.querySelector('[data-cbar]'); if (b) b.style.width = (c.done / c.total) * 100 + '%';
      const x = root.querySelector('[data-cn]'); if (x) x.textContent = `${c.done} / ${c.total}`;
    }, 70);
  }
  /* Extrait de clonage : répliques choisies dans l'ordre, cris trop courts écartés, 0,3 s entre deux, coupé à 25 s. */
  function clip() {
    const chosen = S.lines.filter(l => S.sel.has(l.id)), used = [];
    let skipped = 0, tot = 0;
    for (const l of chosen) {
      if (l.dur < 1) { skipped++; continue; }
      const add = (used.length ? 0.3 : 0) + l.dur;
      if (used.length && tot + add > 25) break;
      used.push(l); tot += add; if (tot >= 25) break;
    }
    return { used, skipped, secs: Math.min(25, tot), text: used.map(text).filter(Boolean).join(' ') };
  }

  /* --- Interface --- */
  function header() {
    return h('header', { class: 'mtk-top', 'data-drag': '', ondblclick: e => { if (!e.target.closest('button')) wm.toggleMax(w.id); } },
      wm.lights(w), h('span', { class: 'mtk-name', html: brand('mTALKIE', 'var(--brand)') }), h('span', { class: 'grow' }),
      S.game ? h('span', { class: 'mtk-game' }, t('game.cd', gameTitle(S.game))) : null,
      btn(t('btn.open'), () => (S.sheet = 'open'), 'sec sm'));
  }
  function sidebar() {
    const kids = [];
    if (S.game) {
      const total = S.lines.reduce((s, l) => s + l.dur, 0), g = S.game;
      kids.push(h('section', { class: 'mtk-card' },
        h('h4', {}, t('side.file')), h('div', { class: 'mtk-file', title: `~/${L === 'fr' ? 'Jeux' : 'Games'}/${gameTitle(g)}/${g.file}` }, g.file),
        kv(t('info.format'), g.codec === 'voc' ? t('info.voc') : g.codec === 'mp3' ? 'MP3' : 'Ogg Vorbis'),
        kv(t('info.lines'), nf(S.lines.length)), kv(t('info.duration'), long(total)), kv(t('info.rate'), nf(g.rate) + ' Hz'),
        kv(t('info.decode'), t('info.complete'), 'ok'),
        h('div', { class: 'mtk-kv', title: t('info.texts.help', g.tf[S.textLang], S.lines.length) }, h('span', {}, t('info.texts')), h('b', {}, `${langName(S.textLang)} · ${nf(S.lines.length)}`)),
        h('button', { type: 'button', class: 'mtk-link right', title: t('btn.texts.help'), onclick: act(() => (S.sheet = 'texts')) }, t('btn.texts'))));
      kids.push(h('section', { class: 'mtk-card' },
        h('h4', {}, t('side.export')), h('span', { class: 'dim' }, t('info.format')),
        seg(['WAV', 'AIFF', 'FLAC'].map(v => [v, v]), S.format, v => (S.format = v)),
        h('div', { class: 'mtk-kv dest' }, h('span', {}, t('info.dest')),
          h('button', { type: 'button', class: 'mtk-link path', title: finalFolder(), onclick: act(() => (S.sheet = 'folder')) }, h('bdi', {}, finalFolder())))));
    } else {
      kids.push(h('section', { class: 'mtk-card' }, h('h4', {}, t('side.recent')),
        S.recents.length ? null : h('span', { class: 'dim' }, t('side.none')),
        ...S.recents.map(i => h('button', { type: 'button', class: 'mtk-recent', title: `~/${L === 'fr' ? 'Jeux' : 'Games'}/${gameTitle(GAMES[i])}/${GAMES[i].file}`, onclick: act(() => load(i)) },
          h('span', {}, GAMES[i].file), h('span', { class: 'dim' }, mid(gameTitle(GAMES[i]), 19))))));
    }
    return h('aside', { class: 'mtk-side' }, h('div', { class: 'mtk-mark', 'aria-hidden': 'true' }, mark()), h('div', { class: 'mtk-scroll' }, ...kids),
      h('div', { class: 'mtk-demo' }, h('small', {}, dm.note), h('div', {},
        h('button', { type: 'button', class: 'mtk-link', onclick: act(() => (S.sheet = 'settings')) }, dm.settings),
        h('button', { type: 'button', class: 'mtk-link', onclick: act(() => (S.sheet = 'about')) }, t('about.menu')))));
  }
  /* Filigrane : bulle de dialogue traversée d'une forme d'onde (motif de l'icône). */
  function mark() {
    const bars = [0.18, 0.34, 0.5, 0.3, 0.44, 0.22, 0.12], bw = 6, gap = 3.5, tot = bars.length * bw + (bars.length - 1) * gap;
    let x = 50 - tot / 2, holes = '';
    for (const b of bars) { const hh = b * 100; holes += `<rect x="${x}" y="${43 - hh / 2}" width="${bw}" height="${hh}" rx="3" fill="#000"/>`; x += bw + gap; }
    return h('span', { html: `<svg viewBox="0 0 100 100"><defs><mask id="mtkm"><rect width="100" height="100" fill="#fff"/>${holes}</mask></defs><g mask="url(#mtkm)" fill="currentColor"><rect x="10" y="14" width="80" height="58" rx="16"/><path d="M30 67 24 88 46 67z"/></g></svg>` });
  }
  function dropZone() {
    const z = h('div', { class: 'mtk-drop' + (S.hover ? ' hover' : '') },
      svgIco('<path d="M8 1.5v10M3.8 7.5 8 11.7l4.2-4.2M2.5 14.5h11" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'),
      h('h2', {}, t('drop.title')), h('p', {}, t('drop.formats')), h('p', {}, t('drop.folder')),
      btn(t('btn.choose'), () => (S.sheet = 'open'), 'pri'));
    z.addEventListener('dragover', e => { e.preventDefault(); if (!S.hover) { S.hover = true; z.classList.add('hover'); } });
    z.addEventListener('dragleave', () => { S.hover = false; z.classList.remove('hover'); });
    z.addEventListener('drop', e => { e.preventDefault(); S.hover = false; load(0); draw(); toast({ icon: icon(app.id), title: 'mTALKIE', body: dm.dropDemo, ms: 4000 }); });
    return z;
  }
  function wave(l) {
    const p = S.play && S.play.id === l.id, k = p ? Math.floor((S.play.pos / S.play.dur) * BINS) : -1, W = 3;
    const rects = l.peaks.map((v, i) => { const hh = Math.max(1.5, Math.sqrt(v) * 16); return `<rect x="${i * W}" y="${(18 - hh) / 2}" width="1.8" height="${hh}" rx=".6"${p && i <= k ? ' class="on"' : ''}/>`; }).join('');
    return h('span', { class: 'mtk-wave' + (p ? ' playing' : ''), html: `<svg viewBox="0 0 ${BINS * W} 18" preserveAspectRatio="none" aria-hidden="true">${rects}</svg>` });
  }
  function table() {
    const v = visible(), allOn = S.sel.size > 0 && v.every(l => S.sel.has(l.id));
    const col = (k, label, cls) => { const on = S.sort.k === k;
      return h('button', { type: 'button', class: 'mtk-th ' + cls + (on ? ' on' : ''), onclick: act(() => (S.sort = { k, asc: on ? !S.sort.asc : true })) }, label, on ? h('i', { class: S.sort.asc ? 'up' : 'down' }) : null); };
    const tools = h('div', { class: 'mtk-tools' },
      h('label', { class: 'mtk-filter', title: t('filter.help') }, svgIco('<circle cx="6.8" cy="6.8" r="4.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.3 10.3 14 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'),
        h('input', { type: 'text', value: S.filter, placeholder: t('filter.placeholder'), 'aria-label': t('filter.placeholder'), spellcheck: 'false',
          oninput: e => { S.filter = e.target.value; drawRows(); } })),
      btn(allOn ? t('btn.selectNone') : t('btn.selectAll'), () => { if (allOn) v.forEach(l => S.sel.delete(l.id)); else v.forEach(l => S.sel.add(l.id)); }));
    const head = h('div', { class: 'mtk-head' }, h('span'), h('span'), col('id', t('col.n'), 'n'), col('text', t('col.text'), 'tx'), h('span', { class: 'mtk-th wv' }, t('col.wave')),
      col('dur', t('col.duration'), 'du'), col('offset', t('col.offset'), 'of'));
    const rows = h('div', { class: 'mtk-rows', role: 'grid', 'aria-label': t('col.text') });
    return h('div', { class: 'mtk-main' }, tools, h('div', { class: 'mtk-table' }, head, rows));
  }
  function rowsOf() {
    const v = visible();
    if (!v.length) return [h('div', { class: 'mtk-empty' }, t('count.shown', 0, S.lines.length))];
    return v.map(l => {
      const on = S.sel.has(l.id), cur = S.play && S.play.id === l.id && !S.play.paused, tt = text(l);
      const row = h('div', { class: 'mtk-row' + (on ? ' sel' : ''), 'data-id': l.id, role: 'row', 'aria-selected': String(on) },
        h('button', { type: 'button', class: 'mtk-box' + (on ? ' on' : ''), role: 'checkbox', 'aria-checked': String(on), 'aria-label': n4(l.id),
          onclick: e => { e.stopPropagation(); on ? S.sel.delete(l.id) : S.sel.add(l.id); S.anchor = l.id; sfx.tick(); draw(); } }),
        h('button', { type: 'button', class: 'mtk-play' + (S.play && S.play.id === l.id ? ' cur' : ''), 'aria-label': t('menu.play'),
          onclick: e => { e.stopPropagation(); play(l.id); draw(); } }, svgIco(cur ? PAUSE : PLAY)),
        h('span', { class: 'mono dim' }, n4(l.id)), h('span', { class: 'tx', title: tt }, tt || '—'), wave(l),
        h('span', { class: 'du' }, short(l.dur)), h('span', { class: 'mono dim of' }, hex(l.offset)));
      row.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey) on ? S.sel.delete(l.id) : S.sel.add(l.id);
        else if (e.shiftKey && S.anchor) { const ids = v.map(x => x.id), a = ids.indexOf(S.anchor), b = ids.indexOf(l.id); ids.slice(Math.min(a, b), Math.max(a, b) + 1).forEach(id => S.sel.add(id)); }
        else S.sel = new Set([l.id]);
        if (!e.shiftKey) S.anchor = l.id;
        sfx.tick(); draw();
      });
      row.addEventListener('dblclick', e => { if (e.target.closest('button')) return; play(l.id); draw(); });
      return row;
    });
  }
  function drawRows() {
    const r = root.querySelector('.mtk-rows'); if (!r) return;
    r.replaceChildren(...rowsOf());
    const sa = root.querySelector('.mtk-tools .mtk-btn');
    if (sa) { const v = visible(); sa.textContent = S.sel.size > 0 && v.length && v.every(l => S.sel.has(l.id)) ? t('btn.selectNone') : t('btn.selectAll'); }
  }
  function footer() {
    if (!S.game) return h('footer', { class: 'mtk-foot' }, h('span', { class: 'mono dim' }, t('safe')));
    const p = S.play && S.play.id !== 'clip' ? S.play : null, busy = S.exp && !S.exp.report;
    return h('footer', { class: 'mtk-foot' },
      h('button', { type: 'button', class: 'mtk-play cur', 'aria-label': t('menu.play'), onclick: act(playSelection) }, svgIco(p && !p.paused ? PAUSE : PLAY)),
      p ? h('span', { class: 'mono dim', 'data-pos': '' }, `${n4(p.id)} · ${short(p.pos)} / ${short(S.lines.find(x => x.id === p.id).dur)}`) : h('span', { class: 'mono dim ell' }, t('player.none')),
      h('span', { class: 'grow' }),
      h('span', { class: 'dim nowrap' }, S.sel.size ? t('count.selected', S.sel.size) : t('count.lines', S.lines.length)),
      h('div', { class: 'mtk-menu' }, btn(t('cast.menu'), () => (S.menu = !S.menu), 'cast', { title: t('cast.menu.help'), 'aria-haspopup': 'menu', 'aria-expanded': String(S.menu), disabled: busy ? '' : null }),
        S.menu ? h('div', { class: 'mtk-pop', role: 'menu' },
          h('button', { type: 'button', role: 'menuitem', disabled: S.sel.size ? null : '', onclick: act(() => { S.menu = false; S.voice = { name: '', char: '', lang: S.textLang.toUpperCase(), gender: 'man', desc: '', rights: false, result: null }; S.sheet = 'voice'; }) }, t('cast.menu.voice')),
          h('button', { type: 'button', role: 'menuitem', onclick: act(() => { S.menu = false; S.cast = { all: S.sel.size === 0, audio: true, tags: true, result: null, total: 0, done: 0 }; S.sheet = 'lines'; }) }, t('cast.menu.lines'))) : null),
      btn(t('btn.exportSel'), () => exportLines(true), 'sec', { disabled: !S.sel.size || busy ? '' : null }),
      btn(t('btn.exportAll'), () => exportLines(false), 'act', { disabled: busy ? '' : null }));
  }

  /* --- Feuilles --- */
  const close = () => { S.sheet = null; if (S.play && S.play.id === 'clip') stopPlay(); };
  function sheet() {
    const k = S.sheet, row = (...kids) => h('div', { class: 'mtk-row2' }, ...kids);
    let body, cls = '';
    if (k === 'open' || k === 'texts' || k === 'folder') {
      const items = k === 'open' ? GAMES.map((g, i) => [`~/${L === 'fr' ? 'Jeux' : 'Games'}/${gameTitle(g)}/${g.file}`, () => load(i)])
        : k === 'texts' ? ['fr', 'en'].map(c => [`${S.game.tf[c]} · ${langName(c)}`, () => { S.textLang = c; S.sheet = null; }, c === S.textLang])
          : [L === 'fr' ? '~/Musique' : '~/Music', L === 'fr' ? '~/Bureau/Voix' : '~/Desktop/Voices', L === 'fr' ? '~/Documents/Jeu de fan/Voix' : '~/Documents/Fan game/Voices'].map(f => [f, () => { S.folder = f; S.sheet = null; }, f === S.folder]);
      body = [h('h3', {}, k === 'open' ? dm.pick : k === 'texts' ? dm.pickTexts : dm.pickFolder),
        h('p', { class: 'dim small' }, k === 'open' ? t('open.message') : k === 'texts' ? t('open.texts') : t('set.folder')),
        h('div', { class: 'mtk-list' }, ...items.map(([label, fn, cur]) => h('button', { type: 'button', class: cur ? 'on' : '', onclick: act(fn) }, h('span', { class: 'mono' }, label), cur ? '✓' : ''))),
        row(h('span', { class: 'grow' }), btn(t('btn.cancel'), close))];
    } else if (k === 'export') {
      const e = S.exp, r = e.report;
      body = [h('h3', {}, r ? (r.cancelled ? t('export.cancelled') : t('export.done')) : t('export.title')),
        h('p', {}, h('span', { class: 'dim' }, t('export.sub', e.total, e.fmt) + ' '), h('span', { class: 'acc' }, e.folder)),
        h('div', { class: 'mtk-prog' }, h('i', { 'data-xbar': '', style: { width: ((r ? r.ok : e.done) / e.total) * 100 + '%' } })),
        row(h('span', { class: 'dim num', 'data-xn': '' }, `${nf(r ? r.ok : e.done)} / ${nf(e.total)}`), h('span', { class: 'grow' }), r ? null : h('b', { 'data-xr': '' }, '')),
        row(h('span', { class: 'dim' }, t('export.names')), h('span', { class: 'grow' }), h('span', { class: 'mono dim' }, sampleName())),
        h('div', { class: 'mtk-center' }, r ? btn(t('btn.close'), () => { S.sheet = null; S.exp = null; }, 'pri') : btn(t('btn.cancel'), cancelExport)),
        r ? h('div', { class: 'mtk-end' }, h('span', { class: 'dim' }, t('export.end')), h('span', { class: 'ok' }, t('export.ok', r.ok)), h('span', { class: 'dim' }, '·'),
          h('button', { type: 'button', class: 'mtk-link', onclick: () => toast({ icon: icon(app.id), title: t('btn.finder'), body: dm.finder, ms: 4000 }) }, t('btn.finder'))) : null];
      cls = 'w440';
    } else if (k === 'lines') {
      const c = S.cast, todo = c.all ? S.lines : S.lines.filter(l => S.sel.has(l.id)), withText = todo.filter(l => text(l)).length;
      const mb = Math.ceil(todo.reduce((s, l) => s + l.dur, 0) * 4200 / 1e6);
      body = [h('h3', {}, t('cast.lines.title'))];
      if (c.result) body.push(h('p', { class: 'ok' }, c.result), row(h('span', { class: 'grow' }), btn(t('btn.close'), close, 'pri')));
      else if (c.total) body.push(h('div', { class: 'mtk-prog' }, h('i', { 'data-cbar': '', style: { width: (c.done / c.total) * 100 + '%' } })),
        row(h('span', { class: 'dim num', 'data-cn': '' }, `${c.done} / ${c.total}`), h('span', { class: 'grow' }), btn(t('btn.cancel'), () => { clearInterval(timer); c.total = 0; c.result = t('cast.cancelled'); })));
      else body.push(
        row(h('span', { class: 'dim' }, t('cast.lines.scope')), seg([[false, t('cast.lines.sel', S.sel.size)], [true, t('cast.lines.all', S.lines.length)]], c.all, v => (c.all = v))),
        kv(t('cast.lines.game'), S.game.file.replace(/\.\w+$/, '')), kv(t('cast.lines.lang'), S.textLang.toUpperCase()),
        kv(t('cast.lines.text'), `${withText} (${todo.length ? Math.floor(withText * 100 / todo.length) : 0} %)`, withText * 10 >= todo.length * 9 && todo.length ? 'ok' : ''),
        h('p', { class: 'dim small' }, t('cast.lines.nonames')),
        check(c.audio, t('cast.lines.audio', mb), () => (c.audio = !c.audio)), check(c.tags, t('cast.lines.tags'), () => (c.tags = !c.tags)),
        h('p', { class: 'dim small' }, t('cast.lines.rights')),
        row(h('span', { class: 'grow' }), btn(t('btn.cancel'), close), btn(t('cast.lines.send', todo.length), () => sendLines(todo.length), 'pri', { disabled: todo.length ? null : '' })));
      cls = 'w500';
    } else if (k === 'voice') {
      const v = S.voice, cl = clip(), okLen = cl.secs >= 15;
      const field = (label, key, ph) => [h('span', { class: 'dim lab' }, label), h('input', { type: 'text', class: 'mtk-in', value: v[key], placeholder: ph, spellcheck: 'false',
        oninput: e => { v[key] = e.target.value; const s = root.querySelector('[data-vsend]'); if (s) s.disabled = !(v.rights && okLen && v.name.trim()); } })];
      body = [h('h3', {}, t('cast.voice.title'))];
      if (v.result) body.push(h('p', { class: 'ok' }, v.result), row(h('span', { class: 'grow' }), btn(t('btn.close'), close, 'pri')));
      else body.push(...field(t('cast.voice.name'), 'name', t('cast.voice.name.ph')), ...field(t('cast.voice.char'), 'char', t('cast.voice.char.ph')),
        h('span', { class: 'dim lab' }, t('cast.voice.lang')), seg(['FR', 'EN', 'ES', 'IT', 'DE'].map(x => [x, x]), v.lang, x => (v.lang = x), 'fit'),
        h('span', { class: 'dim lab' }, t('cast.voice.gender')), seg(['man', 'woman', 'child', 'creature'].map(x => [x, t('cast.g.' + x)]), v.gender, x => (v.gender = x), 'fit'),
        ...field(t('cast.voice.desc'), 'desc', t('cast.voice.desc.ph')),
        row(h('span', { class: 'dim' }, t('cast.voice.clip', cl.used.length)), h('span', { class: 'grow' }), h('b', { class: okLen ? 'ok' : 'warn' }, dec(cl.secs.toFixed(1)) + ' s' + (okLen ? ' ✓' : ''))),
        h('div', { class: 'mtk-clipbar' }, h('i', { style: { width: (cl.secs / 25) * 100 + '%' }, class: okLen ? 'ok' : 'warn' }, h('b', { 'data-clip': '' })), h('u', { style: { left: '60%' } })),
        !okLen ? h('p', { class: 'warn small' }, t('cast.voice.short')) : null,
        cl.skipped ? h('p', { class: 'dim small' }, t('cast.voice.skipped', cl.skipped)) : null,
        h('div', { class: 'mtk-ref mono' }, cl.text ? `« ${cl.text} »` : t('cast.voice.notext')),
        h('p', { class: 'dim small' }, t('cast.voice.reftext')),
        h('div', {}, btn(t('cast.voice.listen'), () => { if (S.play && S.play.id === 'clip') return stopPlay(); stopPlay(); if (cl.used.length) startClip(cl.used.map(l => l.plan), 'clip', 0, 0.3); }, 'sec', { disabled: cl.used.length ? null : '' })),
        check(v.rights, t('cast.rights'), () => (v.rights = !v.rights)),
        row(h('span', { class: 'grow' }), btn(t('btn.cancel'), close),
          btn(t('cast.send'), () => { stopPlay(); v.result = t('cast.voice.sent', v.name.trim()); sfx.done(); }, 'pri', { 'data-vsend': '', disabled: v.rights && okLen && v.name.trim() ? null : '' })));
      cls = 'w460';
    } else if (k === 'settings') {
      const tok = L === 'fr' ? ['{n°}', '{décalage}'] : ['{n}', '{offset}'];
      const srow = (label, ctl) => h('div', { class: 'mtk-srow' }, h('span', { class: 'dim' }, label), ctl);
      const updText = S.upd === 'checking' ? t('upd.checking') : S.upd === 'ok' ? t('upd.uptodate.short', version) : t('upd.version.short', version);
      body = [h('div', { class: 'mtk-stitle' }, h('button', { type: 'button', class: 'mtk-x', 'aria-label': t('btn.cancel'), onclick: act(close) }), h('span', {}, dm.title)),
        h('div', { class: 'mtk-sbody' },
          h('section', { class: 'mtk-scard' }, h('h4', {}, t('set.export')),
            srow(t('set.format'), seg(['WAV', 'AIFF', 'FLAC'].map(v => [v, v]), S.format, v => (S.format = v))),
            h('p', { class: 'dim small' }, t('set.format.help')),
            srow(t('set.pattern'), h('input', { type: 'text', class: 'mtk-in pat mono', value: S.pattern, spellcheck: 'false', 'aria-label': t('set.pattern'), title: t('set.pattern.help'), oninput: e => (S.pattern = e.target.value) })),
            srow(t('set.variant'), h('button', { type: 'button', class: 'mtk-link plain', title: t('set.variant.help'), onclick: act(() => (S.pattern = `${tok[0]}_${tok[1]}`)) }, t('set.variant.value', tok[0], tok[1]))),
            srow(t('set.subfolder'), toggle(S.subfolder, () => (S.subfolder = !S.subfolder), t('set.subfolder')))),
          h('section', { class: 'mtk-scard' }, h('h4', {}, t('upd.title')),
            srow(t('upd.auto'), toggle(S.auto, () => (S.auto = !S.auto), t('upd.auto'))),
            srow(updText, btn(t('upd.check'), () => { S.upd = 'checking'; setTimeout(() => { if (!live()) return; S.upd = 'ok'; draw(); }, 1100); }, 'sec sm', { disabled: S.upd === 'checking' ? '' : null })))),
        h('div', { class: 'mtk-sfoot mono dim' }, t('set.lang'))];
      cls = 'win600';
    } else if (k === 'about') {
      body = [h('div', { class: 'mtk-stitle' }, h('button', { type: 'button', class: 'mtk-x', 'aria-label': t('btn.cancel'), onclick: act(close) })),
        h('div', { class: 'mtk-about' }, h('img', { src: icon(app.id), alt: '' }), h('h2', { html: brand('mTALKIE', 'var(--brand)') }),
          h('p', { class: 'dim' }, t('about.version', version, BUILD)), h('p', { class: 'dim' }, t('about.collection')),
          h('p', { class: 'gap' }, t('about.tagline')), h('p', {}, h('b', {}, t('about.authors'))), h('p', {}, t('about.license')),
          h('p', { class: 'dim' }, t('about.disclaimer')), h('p', { class: 'dim' }, t('about.credit')),
          h('a', { href: 'https://github.com/sponsors/starbudweiser', target: '_blank', rel: 'noopener' }, '♥ ' + t('about.support')))];
      cls = 'winabout';
    }
    const panel = h('div', { class: 'mtk-sheet ' + cls, role: 'dialog', 'aria-modal': 'true' }, ...body);
    return h('div', { class: 'mtk-veil' + (cls.startsWith('win') ? ' center' : ''), onclick: e => { if (e.target === e.currentTarget && (k === 'settings' || k === 'about' || k === 'open' || k === 'texts' || k === 'folder')) { close(); sfx.tick(); draw(); } } }, panel);
  }

  function theme() {
    const dark = document.documentElement.dataset.theme !== 'light';
    root.dataset.theme = dark ? 'dark' : 'light'; w.el.classList.toggle('dark', dark);
  }
  function draw() {
    if (!live()) return;
    const had = root.contains(document.activeElement), sc = root.querySelector('.mtk-rows')?.scrollTop || 0;
    const fv = document.activeElement && document.activeElement.matches('.mtk-filter input') ? document.activeElement.selectionStart : null;
    theme();
    root.replaceChildren(header(), h('div', { class: 'mtk-body' }, sidebar(), h('main', {}, S.game ? table() : dropZone())), footer(), ...(S.sheet ? [sheet()] : []));
    if (S.game) { drawRows(); root.querySelector('.mtk-rows').scrollTop = sc; }
    if (fv != null) { const i = root.querySelector('.mtk-filter input'); i.focus({ preventScroll: true }); i.setSelectionRange(fv, fv); }
    else if (had && !root.contains(document.activeElement)) root.focus({ preventScroll: true });
    if (S.exp && !S.exp.report && S.sheet === 'export') paintExport();
  }

  root.addEventListener('keydown', e => {
    const inField = e.target.matches('input');
    const k = e.key.toLowerCase();
    if (e.key === 'Escape') { if (S.menu) S.menu = false; else if (S.sheet && S.sheet !== 'export' || S.exp?.report) { if (S.sheet === 'export') S.exp = null; close(); } else return; }
    else if (e.metaKey && k === 'o') S.sheet = 'open';
    else if (e.metaKey && k === ',') S.sheet = 'settings';
    else if (inField || S.sheet) return;
    else if (e.metaKey && k === 'a' && S.game) visible().forEach(l => S.sel.add(l.id));
    else if (e.metaKey || e.ctrlKey || e.altKey) return;
    else if (e.key === ' ' && S.game) playSelection();
    else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && S.game) {
      const v = visible(); if (!v.length) return;
      const i = v.findIndex(l => l.id === S.anchor), j = Math.max(0, Math.min(v.length - 1, i < 0 ? 0 : i + (e.key === 'ArrowDown' ? 1 : -1)));
      S.sel = new Set([v[j].id]); S.anchor = v[j].id;
      requestAnimationFrame(() => root.querySelector(`.mtk-row[data-id="${v[j].id}"]`)?.scrollIntoView({ block: 'nearest' }));
    } else return;
    e.preventDefault(); e.stopPropagation(); draw();
  });
  root.addEventListener('click', e => { if (S.menu && !e.target.closest('.mtk-menu')) { S.menu = false; draw(); } });
  const offTheme = on('theme', () => live() && draw());
  draw();
  return { root, stop: () => { alive = false; stopPlay(); clearInterval(timer); if (typeof offTheme === 'function') offTheme(); } };
}
