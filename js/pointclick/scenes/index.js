/* Registre des chapitres (une scène = un chapitre). Pour ajouter une scène : créer scenes/<id>.js, puis ajouter une ligne ici et les clés
   `ch.<id>` dans lang/fr.js et lang/en.js. `flags` et `inv` : l'état du héros à l'entrée de la scène quand on la choisit depuis le menu. */
export const CHAPTERS = [
  { id: 'rue', flags: {}, inv: [] },
  { id: 'mill', flags: {}, inv: [] },
  { id: 'meadow', flags: { hasCarrot: true, friend: true, cheese: true }, inv: ['cheese'] },
  { id: 'market', flags: {}, inv: [] },
  { id: 'gate', flags: { cartGone: true }, inv: [] },
  { id: 'house', flags: { guardGone: true }, inv: ['arrow'] },
  { id: 'ford', flags: { armorMoved: true }, inv: ['arrow'] },
  { id: 'wood', flags: { horsemanHappy: true }, inv: ['arrow'] },
  { id: 'hall', flags: {}, inv: ['arrow'] },
  { id: 'party', flags: { followerGone: true }, inv: ['arrow'] },
  /* bonus à part : ouvert quand la saison 1 est finie (français seulement), jamais « chapitre suivant » */
  { id: 'cercle_nuit', extra: 's1', flags: {}, inv: [] }
];
/* Saison 2 (crossover, scènes `hd` 960 × 540) : un chapitre par monde, musique propre ; `inv` : Wabbajack et meules des mondes précédents. `lang` : épisode de rechange selon la langue du jeu
   (17 = Kaamelott en français, Sacré Graal en anglais ; l'autre version jouable en bonus). `built` : scène écrite (scenes/<id>.js). */
const C2 = (n, music, o = {}) => ({ id: 's2_' + n, music: 's2_' + music, flags: {}, inv: ['wabbajack', 'shout', 'septims'], ...o });
export const CHAPTERS2 = [
  C2(11, '11_pirates', { built: true }), C2(12, '12_detectives', { built: true, inv: ['wabbajack', 'shout', 'septims', 'cheese_nl'] }), C2(13, '13_blocs', { built: true, inv: ['wabbajack', 'shout', 'septims', 'cheese_nl', 'cheese12'] }), C2(14, '14_archeo', { built: true, inv: ['wabbajack', 'shout', 'septims', 'cheese_nl', 'cheese12', 'cheesecube'] }), C2(15, '15_voyage', { built: true, inv: ['wabbajack', 'shout', 'septims', 'cheese_nl', 'cheese12', 'cheesecube', 'cheese14'] }), C2(16, '16_sorciers', { built: true, inv: ['wabbajack', 'shout', 'septims', 'cheese_nl', 'cheese12', 'cheesecube', 'cheese14', 'cheese15'] }),
  C2('17k', '17_table_fr', { lang: 'fr', bonusOf: 's2_17g', built: true, inv: ['wabbajack', 'shout', 'septims', 'cheese_nl', 'cheese12', 'cheesecube', 'cheese14', 'cheese15', 'cheese16'] }), C2('17g', '17_table_en', { lang: 'en', bonusOf: 's2_17k', built: true, inv: ['wabbajack', 'shout', 'septims', 'cheese_nl', 'cheese12', 'cheesecube', 'cheese14', 'cheese15', 'cheese16', 'sweetroll', 'lavender'] }),
  C2(18, '18_barbare', { built: true, inv: ['wabbajack', 'shout', 'septims', 'cheese_nl', 'cheese12', 'cheesecube', 'cheese14', 'cheese15', 'cheese16', 'cheese17k'] }), C2(19, '19_hopital', { built: true, inv: ['wabbajack', 'shout', 'septims', 'cheese_nl', 'cheese12', 'cheesecube', 'cheese14', 'cheese15', 'cheese16', 'cheese17k', 'cheese18', 'potion19'] }), C2(20, '20_dinos', { built: true, inv: ['wabbajack', 'shout', 'septims', 'cheese_nl', 'cheese12', 'cheesecube', 'cheese14', 'cheese15', 'cheese16', 'cheese17k', 'cheese18', 'cheese19'] }), C2(21, '21_annees80', { built: true, inv: ['wabbajack', 'shout', 'septims', 'cheese_nl', 'cheese12', 'cheesecube', 'cheese14', 'cheese15', 'cheese16', 'cheese17k', 'cheese18', 'cheese19', 'cheese20', 'sweetroll'] }), C2(22, '22_foret', { built: true, inv: ['wabbajack', 'shout', 'septims', 'cheese_nl', 'cheese12', 'cheesecube', 'cheese14', 'cheese15', 'cheese16', 'cheese17k', 'cheese18', 'cheese19', 'cheese20', 'cheese21', 'sweetroll'] }), C2(23, '23_miami', { built: true, inv: ['wabbajack', 'shout', 'septims', 'cheese_nl', 'cheese12', 'cheesecube', 'cheese14', 'cheese15', 'cheese16', 'cheese17k', 'cheese18', 'cheese19', 'cheese20', 'cheese21', 'cheese22', 'sweetroll'] }), C2(24, '24_code', { built: true, inv: ['wabbajack', 'shout', 'septims', 'cheese_nl', 'cheese12', 'cheesecube', 'cheese14', 'cheese15', 'cheese16', 'cheese17k', 'cheese18', 'cheese19', 'cheese20', 'cheese21', 'cheese22', 'cheese23', 'sweetroll'] }),
  C2(25, '25_comte', { built: true, inv: ['wabbajack', 'shout', 'septims', 'cheese_nl', 'cheese12', 'cheesecube', 'cheese14', 'cheese15', 'cheese16', 'cheese17k', 'cheese18', 'cheese19', 'cheese20', 'cheese21', 'cheese22', 'cheese23', 'cheese24'] }), C2(26, '26_cafe', { built: true, inv: ['wabbajack', 'shout', 'septims', 'sweetroll', 'cheese_nl', 'cheese12', 'cheesecube', 'cheese14', 'cheese15', 'cheese16', 'cheese17k', 'cheese18', 'cheese19', 'cheese20', 'cheese21', 'cheese22', 'cheese23', 'cheese24', 'cheese25'] }), C2(27, '27_savant', { built: true, inv: ['wabbajack', 'shout', 'septims', 'cheese_nl', 'cheese12', 'cheesecube', 'cheese14', 'cheese15', 'cheese16', 'cheese17k', 'cheese18', 'cheese19', 'cheese20', 'cheese21', 'cheese22', 'cheese23', 'cheese24', 'cheese25', 'cheese26'] }), C2(28, '28_labo', { built: true, inv: ['wabbajack', 'shout', 'septims', 'portalbucket', 'cheese_nl', 'cheese12', 'cheesecube', 'cheese14', 'cheese15', 'cheese16', 'cheese17k', 'cheese18', 'cheese19', 'cheese20', 'cheese21', 'cheese22', 'cheese23', 'cheese24', 'cheese25', 'cheese26', 'cheese27'] }),
  /* bonus commun aux deux langues (`extra` : ouvert quand ce chapitre est atteint, jamais « chapitre suivant ») */
  C2('19h', '19h_hopital', { built: true, extra: 's2_19', inv: ['wabbajack', 'shout', 'septims', 'cheese_nl', 'cheese12', 'cheesecube', 'cheese14', 'cheese15', 'cheese16', 'cheese17k', 'cheese18', 'potion19'] })
];
/* suite du bonus (on y arrive en jouant) : état attendu à l’entrée, pour le vérificateur anti-blocage */
export const CERCLE = [{ id: 'cercle_jour', flags: {}, inv: ['cc_traceur', 'cc_ruban', 'cc_plan'] }, { id: 'cercle_colline', flags: {}, inv: ['cc_traceur', 'cc_ruban', 'cc_plan'] }];
