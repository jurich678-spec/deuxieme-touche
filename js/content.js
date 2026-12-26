/* Deuxième touche : contenus (sources, règles, tactiques, quiz, séances, santé, nutrition).
   Chaque bloc renvoie à ses sources par identifiant. Textes reformulés en mots simples. */
(function (global) {
  'use strict';
  const VU = '2026-12-19';
  const VCP = 'https://volleyball.ca/uploads/Development/Coach/Skills/One_page_desc./';

  const SOURCES = {
    'vc-manchette': { org: 'Volleyball Canada', titre: 'Fiche « Réception en manchette »', url: 'https://www.volleyball.ca/uploads/Development/Coach/Pathways/Basic_Passing_for_e_module_skill_description_FR_aml_FINAL_v2.pdf', sert: 'Points techniques de la manchette.' },
    'vc-touche': { org: 'Volleyball Canada', titre: 'Fiche « Passe d\'attaque haute »', url: VCP + 'DEV/French/Setting_Basic_High_Ball_for_e_module_skill_description_FR_aml_FINAL_v2.pdf', sert: 'Points techniques de la touche.' },
    'vc-arriere': { org: 'Volleyball Canada', titre: 'Fiche « Passes 12 et 72 », complétée par la fiche « Comparatif des passes 41, 31 et 61 » (lien direct de la seconde non conservé)', url: VCP + 'ADV_DEV/FR/Setting_the_12_and_72_for_e_module_skill_description_APaml_FINAL_v2.pdf', sert: 'Points techniques de la passe arrière ; même position des mains pour toutes les passes.' },
    'vc-service': { org: 'Volleyball Canada', titre: 'Fiche « Service flottant »', url: 'https://www.volleyball.ca/uploads/Development/Coach/Skills/One_page_desc./DEV/French/Serving_Standing_Float_FR_aml.pdf', sert: 'Points techniques du service.' },
    'vc-attaque': { org: 'Volleyball Canada', titre: 'Fiche « Attaque sur la diagonale, principes mécaniques de base »', url: 'https://www.volleyball.ca/uploads/Development/Coach/Skills/One_page_desc./DEV/French/Attacking_Basics_Basic_Mechanics_cross_court_for_e_module_skill_description_FR_aml_FINAL.pdf', sert: 'Points techniques de l\'attaque.' },
    'vc-finesse': { org: 'Volleyball Canada', titre: 'Fiche « Attaque enroulée »', url: VCP + 'ADV_DEV/FR/Hitting_-_The_Roll_Shot_for_e_module_apAML_FINAL_v2.pdf', sert: 'Jouer en finesse dans les zones libres.' },
    'vc-contre': { org: 'Volleyball Canada', titre: 'Fiche « Contre avec déplacement latéral court »', url: VCP + 'DEV/French/Blocking_Step_Block_Outside_movement_for_e_module_skill_description_FR_aml_FINAL_v2.pdf', sert: 'Points techniques du contre.' },
    'vc-defense': { org: 'Volleyball Canada', titre: 'Fiche « Défense »', url: VCP + 'DEV/French/Defense_Basic_for_e_module_skill_description_copy_FR_aml_FINAL_v2.pdf', sert: 'Points techniques de la défense.' },
    'vc-rtouche': { org: 'Volleyball Canada', titre: 'Fiche « Réception en touche » (note sur les 16 ans et moins)', url: VCP + 'ADV_DEV/FR/Passing_Overhand_for_e_module_skill_description_apAML_FINAL.pdf', sert: 'Réception de service en touche interdite chez les 16 ans et moins.' },
    'vc-matrice': { org: 'Volleyball Canada', titre: 'Matrice « S\'entraîner à s\'entraîner », 13-14 ans', url: 'https://volleyball.ca/uploads/Development/Coach/Skills/Skills_matrix/Train_to_Train_Matrix_13_14_FR.pdf', sert: 'Habiletés et tactiques attendues à 13-14 ans, filet à 2,15 m, deux sports, souplesse pendant la croissance.' },
    'vc-matrice-lecture': { org: 'Volleyball Canada', titre: 'Matrice des habiletés du stade de la compétition, 19-22 ans (préparation de l\'attaque par la passeuse)', url: 'https://volleyball.ca/uploads/Development/Coach/Skills/Skills_matrix/Train_to_Compete_Matrix_19_22_FR.pdf', sert: 'Ce que la passeuse regarde avant sa passe.' },
    'fivb-regles': { org: 'FIVB', titre: 'Règles officielles de volleyball 2025-2028', url: 'https://www.fivb.com/wp-content/uploads/2025/06/FIVB-Volleyball_Rules2025_2028-FR-v04.pdf', sert: 'Règles du jeu : points, rotation, touches, filet, service, joueuses arrière, contre.' },
    'fivb-double': { org: 'FIVB', titre: 'Décision sur l\'interprétation de la double touche (compétitions 2026)', url: 'https://www.fivb.com/fivb-board-of-administration-approves-rule-tests-for-2026-competitions/', sert: 'Double touche tolérée pendant la passe dans les compétitions de la FIVB.' },
    'rseq-ll': { org: 'RSEQ Laurentides-Lanaudière', titre: 'Réglementation spécifique de volleyball, édition 2023-2024', url: 'https://ll.rseq.ca/wp-content/uploads/2023/08/Reglementation-specifique_Volleyball_RSEQLL_2023-2024-1.pdf', sert: 'Benjamin : filet à 2,15 m, libéro interdit, 12 substitutions. Édition la plus récente trouvée pour ta région.' },
    'rseq-ce': { org: 'RSEQ Cantons-de-l\'Est', titre: 'Règlements spécifiques de volleyball 2026-2027', url: 'https://ce.rseq.ca/wp-content/uploads/2026/06/Reglements-specifiques-Volleyball-2026-2027.pdf', sert: 'Règles benjamines de l\'année en cours dans une autre région du RSEQ.' },
    'vq-equitable': { org: 'RSEQ Est-du-Québec', titre: 'Règlements spécifiques de la ligue de volleyball 2025-2026, annexe sur le jeu équitable en benjamin', url: 'https://www.rseq-eq.com/upload/kcfinder/files/Reglements%20specifiques%20de%20la%20ligue%20de%20volleyball%202025-2026%20au%2023-09-25.pdf', sert: 'Jeu équitable en benjamin.' },
    'vq-5points': { org: 'Séminaire de Sherbrooke, d\'après Volleyball Québec', titre: 'Règle de jeu équitable en benjamin', url: 'https://sites.google.com/seminaire-sherbrooke.qc.ca/baronsvolleyball/omnium-barons/r%C3%A8gle-de-jeu-%C3%A9quitable-en-benjamin', sert: 'Maximum de cinq points consécutifs au service.' },
    'scp-nutrition': { org: 'Société canadienne de pédiatrie', titre: 'La nutrition sportive des jeunes athlètes', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3805624/', sert: 'Quoi manger et boire, et quand.' },
    'scpe-force': { org: 'Société canadienne de physiologie de l\'exercice', titre: 'Prise de position : l\'entraînement en force chez les enfants et les adolescents', url: 'https://sfu.ca/~ryand/kin343/CSEPKids.pdf', sert: 'Fréquence, séries, répétitions, échauffement, sauts, supervision.' },
    'dir-24h': { org: 'Société canadienne de physiologie de l\'exercice', titre: 'Directives canadiennes en matière de mouvement sur 24 heures, 5 à 17 ans', url: 'https://csepguidelines.ca/wp-content/uploads/2021/09/Canadian24HourMovementGuidelines2016_2_FRE.pdf', sert: 'Sommeil, activité quotidienne, écrans.' },
    'emery': { org: 'Emery et collègues, Université de Calgary (CMAJ, 2005)', titre: 'Programme d\'équilibre à la maison chez des adolescents', url: 'https://search.pedro.org.au/search-results/record-detail/12335', sert: 'L\'entraînement de l\'équilibre améliore l\'équilibre et réduit les blessures.' },
    'isprint': { org: 'Emery et collègues, Université de Calgary', titre: 'Étude iSPRINT : échauffement neuromusculaire à l\'école', url: 'https://researchportal.bath.ac.uk/en/publications/implementing-a-junior-high-school-based-programme-to-reduce-sport/', sert: 'Un échauffement de 15 minutes réduit les blessures chez les adolescentes.' },
    'chusj-cheville': { org: 'CHU Sainte-Justine', titre: 'Protocole de réadaptation des entorses de cheville', url: 'https://chusj.org/getattachment/57092a35-e808-414f-a3a7-40014e64ba7c', sert: 'Étapes du retour après une entorse de cheville, exercices d\'équilibre et de sauts.' },
    'saglac-cheville': { org: 'CIUSSS du Saguenay–Lac-Saint-Jean', titre: 'Entorse de la cheville', url: 'https://santesaglac.gouv.qc.ca/medias/2023/03/Entorse-de-la-cheville.pdf', sert: 'Premiers jours après une entorse de cheville.' },
    'parachute': { org: 'Parachute', titre: 'Guide sur les commotions cérébrales à l\'intention des joueurs', url: 'https://parachute.ca/wp-content/uploads/2019/08/SH-ConcussionGuideforPlayers-2025-F-UA.pdf', sert: 'Signes d\'une commotion, quoi faire, retour au sport par étapes.' },
    'merck-pouce': { org: 'Manuel Merck, version canadienne', titre: 'Entorses du pouce', url: 'https://www.merckmanuals.com/fr-ca/accueil/l%C3%A9sions-et-intoxications/entorses-et-autres-l%C3%A9sions-des-tissus-mous/entorses-du-pouce', sert: 'Signes d\'une entorse du pouce et traitement.' },
    'general': { org: 'Deuxième touche', titre: 'Repères généraux d\'entraîneurs', url: '', sert: 'Conseils courants qui ne viennent pas d\'un document précis. À valider avec ton entraîneur.' }
  };
  Object.keys(SOURCES).forEach(k => { SOURCES[k].vu = VU; });

  /* ------------------------------------------------------------------ RÈGLES */
  const REGLES = [
    { id: 'points', titre: 'Marquer des points', src: ['fivb-regles'], points: [
      'Chaque échange donne un point à l\'équipe qui le gagne, qu\'elle soit au service ou non.',
      'Un set se gagne à 25 points, avec au moins 2 points d\'écart. À 24-24, on continue.',
      'Si ton équipe gagne l\'échange en réception, elle prend le service.'] },
    { id: 'touches', titre: 'Les touches', src: ['fivb-regles'], points: [
      'Trois touches au maximum par équipe. Le contre ne compte pas.',
      'Tu ne peux pas toucher le ballon deux fois de suite, sauf après ton contre.',
      'Le ballon ne doit être ni tenu ni lancé.',
      'Toute partie du corps peut toucher le ballon.'] },
    { id: 'double', titre: 'La double touche de la passeuse', src: ['fivb-double', 'fivb-regles'], points: [
      'Dans les compétitions de la FIVB, la double touche pendant la passe (la deuxième touche) est maintenant tolérée si le ballon reste de ton côté.',
      'Deux touches clairement séparées restent une faute.',
      'Ta ligue ne l\'applique pas forcément : demande à ton entraîneur comment c\'est arbitré chez toi. Dans le doute, vise un contact propre.'] },
    { id: 'rotation', titre: 'Positions et rotation', src: ['fivb-regles'], points: [
      'Les postes sont numérotés : 4, 3, 2 à l\'avant (de gauche à droite), 5, 6, 1 à l\'arrière.',
      'Quand ton équipe récupère le service, tout le monde tourne d\'un poste dans le sens des aiguilles d\'une montre.',
      'Au moment du service, l\'équipe en réception doit respecter son ordre de rotation.',
      'Depuis les règles 2025-2028, l\'équipe au service peut se placer où elle veut.',
      'Une fois le service frappé, tout le monde peut bouger.'] },
    { id: 'lignes', titre: 'Dedans ou dehors', src: ['fivb-regles'], points: [
      'Un ballon qui touche la ligne est dedans.',
      'Il est dehors s\'il touche l\'antenne, un poteau, le plafond ou une personne hors du jeu.'] },
    { id: 'filet', titre: 'Le filet', src: ['fivb-regles'], points: [
      'Toucher le filet entre les antennes pendant que tu joues le ballon est une faute.',
      'Le ballon, lui, peut toucher le filet en passant.',
      'Ton pied peut toucher la ligne centrale, mais pas se retrouver entièrement dans le camp adverse.'] },
    { id: 'service', titre: 'Le service', src: ['fivb-regles'], points: [
      'C\'est la joueuse du poste 1 (arrière droite) qui sert.',
      'Tu as 8 secondes après le coup de sifflet, et un seul lancer.',
      'Au moment de la frappe, tu ne touches ni la ligne de fond ni le terrain.',
      'On ne peut pas contrer un service.'] },
    { id: 'arriere', titre: 'Quand tu es joueuse arrière', src: ['fivb-regles'], points: [
      'Tu ne peux pas contrer.',
      'Dans la zone avant, tu ne peux pas envoyer de l\'autre côté un ballon qui est entièrement plus haut que le filet.',
      'Tu peux attaquer si tu sautes derrière la ligne de 3 mètres.',
      'Pour une passeuse, ça compte : en poste arrière, pas de contre et pas de deuxième main au-dessus du filet.'] },
    { id: 'contre', titre: 'Le contre', src: ['fivb-regles'], points: [
      'Seules les joueuses avant peuvent contrer.',
      'Après un contre, ton équipe a encore ses trois touches.',
      'Tes mains peuvent passer au-dessus du filet, sans gêner l\'adversaire avant son attaque.'] }
  ];
  const LIGUE = {
    titre: 'Dans ta catégorie (benjamine, RSEQ)', src: ['rseq-ll', 'rseq-ce', 'vq-equitable', 'vq-5points', 'vc-rtouche'],
    points: [
      'Filet à 2,15 m. En 2026-2027, dans les Cantons-de-l\'Est, la division 4 joue à 2,10 m.',
      'Pas de libéro en benjamin.',
      'Douze changements possibles par set.',
      'Jeu équitable : les joueuses qui étaient sur le banc au début de la première manche commencent la deuxième. La règle s\'applique en entier quand les deux équipes ont 10 joueuses ou plus.',
      'Une même joueuse peut marquer au maximum cinq points de suite au service.',
      'Selon le livre de règlements de Volleyball Canada, la réception de service en touche est interdite chez les 16 ans et moins : tu reçois en manchette.'],
    note: 'Les règlements changent d\'une région et d\'une année à l\'autre. L\'édition la plus récente trouvée pour Laurentides-Lanaudière est celle de 2023-2024. Demande à ton entraîneur celle de cette année.'
  };

  /* ------------------------------------------------------------------ TACTIQUES */
  const TACTIQUES = [
    { id: 'role', titre: 'Ton rôle de passeuse', src: ['vc-matrice-lecture', 'vc-arriere', 'general'], points: [
      'Tu joues la deuxième touche : tu décides qui attaque.',
      'Avant ta passe, tu regardes cinq choses : où tu es, comment bouge le ballon, où sont tes coéquipières et à quelle distance, ta distance du filet, et les contreuses et les défenseuses d\'en face.',
      'Tes mains sont placées de la même façon avant chaque passe : l\'autre équipe ne doit pas deviner.',
      'Après ta passe, tu te places pour le soutien : si le contre renvoie le ballon, tu es là.'],
      plus: 'Cette lecture vient d\'une matrice pour des athlètes plus âgées : elle s\'apprend petit à petit. Repère général : si la réception est loin du filet, joue simple et haut vers l\'aile.' },
    { id: 'reception', titre: 'La réception de service', src: ['vc-matrice', 'general'], schema: 'W', points: [
      'À 13-14 ans, deux formations sont au programme : en W à cinq réceptionneuses, en U à quatre.',
      'La passeuse ne reçoit pas : elle attend au filet, entre le poste 2 et le poste 3.',
      'La cible de la réception, c\'est elle.'] },
    { id: 'defense', titre: 'La défense de terrain', src: ['vc-matrice', 'general'], schema: 'D', points: [
      'Deux systèmes sont au programme à ton âge : le 6 avancé et le 6 reculé.',
      '6 avancé : la joueuse du poste 6 joue près, derrière le contre, pour les ballons courts.',
      '6 reculé : elle joue au fond, pour les attaques longues.',
      'Ton entraîneur choisit le système. Toi, tu connais ta zone.'] },
    { id: 'service', titre: 'Servir avec une idée', src: ['vc-matrice', 'general'], points: [
      'À ton âge, on apprend à servir vers des zones précises.',
      'Avant de servir, regarde la formation d\'en face et l\'attention des réceptionneuses.',
      'Décide où tu sers avant le coup de sifflet.'],
      plus: 'Repère général : entre deux joueuses, ou sur celle qui semble la moins à l\'aise.' },
    { id: 'taille', titre: 'Si tu n\'es pas la plus grande', src: ['vc-finesse', 'general'], points: [
      'Les jeunes aiment frapper fort, mais il faut aussi savoir jouer en finesse pour marquer partout.',
      'Une attaque plus lente et précise peut tomber devant les défenseuses, dans un coin ou dans une zone libre.',
      'Au contre, ton placement et ton moment de saut comptent plus que ta taille.'],
      plus: 'Repère général : la vitesse et les réflexes font les bonnes passeuses et les bonnes défenseuses.' },
    { id: 'parler', titre: 'Parler sur le terrain', src: ['general'], points: [
      'Appelle le ballon tôt et fort : « j\'ai ».',
      'Nomme ta passe ou ton attaquante avant l\'échange quand c\'est prévu.',
      'Après chaque point, un mot à ta réceptionneuse : c\'est elle qui te donne tes ballons.'] }
  ];

  /* ------------------------------------------------------------------ QUIZ */
  const QUIZ = [
    { q: 'À combien de points se gagne un set normal ?', r: ['21', '25, avec 2 points d\'écart', '25, même avec 1 point d\'écart'], ok: 1, pourquoi: 'Un set va à 25 points, et il faut 2 points d\'avance.', src: 'fivb-regles' },
    { q: 'Le ballon touche la ligne. Il est…', r: ['dedans', 'dehors', 'à rejouer'], ok: 0, pourquoi: 'La ligne fait partie du terrain.', src: 'fivb-regles' },
    { q: 'Dans quel sens tourne ton équipe quand elle récupère le service ?', r: ['Sens des aiguilles d\'une montre', 'Sens inverse', 'Elle ne tourne pas'], ok: 0, pourquoi: 'On tourne d\'un poste dans le sens des aiguilles d\'une montre.', src: 'fivb-regles' },
    { q: 'Combien de temps as-tu pour servir après le coup de sifflet ?', r: ['5 secondes', '8 secondes', '15 secondes'], ok: 1, pourquoi: 'Huit secondes, et un seul lancer.', src: 'fivb-regles' },
    { q: 'Ton contre touche le ballon. Combien de touches reste-t-il à ton équipe ?', r: ['Deux', 'Trois', 'Une'], ok: 1, pourquoi: 'Le contre ne compte pas : il reste trois touches.', src: 'fivb-regles' },
    { q: 'Tu es joueuse arrière. Peux-tu contrer ?', r: ['Oui', 'Non', 'Seulement au poste 1'], ok: 1, pourquoi: 'Seules les joueuses avant peuvent contrer.', src: 'fivb-regles' },
    { q: 'Quels postes sont à l\'avant ?', r: ['1, 6, 5', '4, 3, 2', '2, 1, 6'], ok: 1, pourquoi: 'Avant : 4, 3, 2. Arrière : 5, 6, 1.', src: 'fivb-regles' },
    { q: 'Peut-on contrer un service ?', r: ['Oui', 'Non'], ok: 1, pourquoi: 'Le contre du service est interdit.', src: 'fivb-regles' },
    { q: 'En benjamin, le libéro est…', r: ['permis', 'interdit', 'obligatoire'], ok: 1, pourquoi: 'Pas de libéro en benjamin au RSEQ.', src: 'rseq-ll' },
    { q: 'À quelle hauteur est le filet des benjamines (division 3) ?', r: ['2,05 m', '2,15 m', '2,24 m'], ok: 1, pourquoi: 'Le filet est à 2,15 m.', src: 'rseq-ll' },
    { q: 'À ton âge, peux-tu recevoir un service en touche ?', r: ['Oui', 'Non, seulement en manchette'], ok: 1, pourquoi: 'Chez les 16 ans et moins, la réception de service en touche est interdite.', src: 'vc-rtouche' },
    { q: 'En manchette, où le ballon doit-il toucher ?', r: ['Les mains', 'Les avant-bras, juste au-dessus des poignets', 'Les coudes'], ok: 1, pourquoi: 'Sur les deux avant-bras, juste au-dessus des poignets.', src: 'vc-manchette' },
    { q: 'En touche, où sont tes mains avant le contact ?', r: ['Devant le visage', 'Au-dessus du front', 'Derrière la tête'], ok: 1, pourquoi: 'Au-dessus du front, pouces et index en triangle.', src: 'vc-touche' },
    { q: 'En touche, qui pousse le ballon ?', r: ['Seulement les bras', 'Les bras et les jambes en même temps', 'Seulement les poignets'], ok: 1, pourquoi: 'L\'extension des bras et des jambes se fait en même temps.', src: 'vc-touche' },
    { q: 'Au service flottant, avec quoi frappes-tu ?', r: ['Le poing', 'La paume, main ouverte', 'Le bout des doigts'], ok: 1, pourquoi: 'Main ouverte, avec la paume, poignet solide.', src: 'vc-service' },
    { q: 'Au service, où est ton coude de frappe ?', r: ['Plus haut que l\'épaule', 'Collé au corps', 'Plus bas que l\'épaule'], ok: 0, pourquoi: 'Le coude reste plus haut que l\'épaule pendant tout le geste.', src: 'vc-service' },
    { q: 'Course d\'élan d\'une droitière en attaque : quel ordre ?', r: ['Droite, gauche, droite', 'Gauche, droite, gauche', 'Deux pieds joints'], ok: 1, pourquoi: 'Gauche, grand pas du droit, puis le gauche se pose devant.', src: 'vc-attaque' },
    { q: 'Après une attaque, tu retombes…', r: ['sur un pied', 'sur deux pieds', 'peu importe'], ok: 1, pourquoi: 'Sur deux pieds, épaules vers le filet.', src: 'vc-attaque' },
    { q: 'En défense, que se passe-t-il si tu lâches les bras tout de suite après le contact ?', r: ['Le ballon risque de repartir trop bas', 'Rien', 'Le ballon va toujours plus loin'], ok: 0, pourquoi: 'Sans accompagnement, la trajectoire pourrait être basse.', src: 'vc-defense' },
    { q: 'Au contre, qui regardes-tu pour savoir où ira la passe ?', r: ['L\'arbitre', 'La passeuse adverse', 'Ton entraîneur'], ok: 1, pourquoi: 'D\'abord la réception adverse, puis la passeuse pour la direction de la passe, puis l\'attaquante.', src: 'vc-contre' },
    { q: 'Combien d\'heures de sommeil sont recommandées entre 14 et 17 ans ?', r: ['6 à 8 heures', '8 à 10 heures', '10 à 12 heures'], ok: 1, pourquoi: 'De 8 à 10 heures par nuit, avec des heures régulières.', src: 'dir-24h' },
    { q: 'Ton repas complet avant un match, c\'est au moins…', r: ['30 minutes avant', '1 heure avant', '3 heures avant'], ok: 2, pourquoi: 'Au moins 3 heures avant. Une collation, c\'est 1 à 2 heures avant.', src: 'scp-nutrition' },
    { q: 'Après l\'effort, quand prendre ta première collation de récupération ?', r: ['Dans les 30 minutes', 'Le soir', 'Le lendemain'], ok: 0, pourquoi: 'Dans les 30 minutes, puis de nouveau 1 à 2 heures plus tard.', src: 'scp-nutrition' },
    { q: 'Ta pratique dure moins d\'une heure. Que boire ?', r: ['Une boisson pour sportifs', 'De l\'eau', 'Rien'], ok: 1, pourquoi: 'Sous une heure, l\'eau suffit.', src: 'scp-nutrition' },
    { q: 'Tu reçois un ballon à la tête et tu as mal à la tête. Tu…', r: ['continues le match', 'arrêtes de jouer et tu le dis à un adulte', 'attends la fin du set'], ok: 1, pourquoi: 'On arrête tout de suite, on le dit, et on ne rejoue pas le jour même.', src: 'parachute' },
    { q: 'Combien de fois par semaine au maximum fait-on du renforcement au début ?', r: ['Tous les jours', '2 à 3 fois, pas deux jours de suite', 'Une fois par mois'], ok: 1, pourquoi: 'Deux à trois fois par semaine, en jours non consécutifs.', src: 'scpe-force' },
    { q: 'Les étirements où tu tiens la position, c\'est plutôt…', r: ['avant l\'effort', 'après l\'effort'], ok: 1, pourquoi: 'Avant, un échauffement qui bouge. Les étirements tenus viennent après.', src: 'scpe-force' },
    { q: 'Après une entorse de cheville guérie, que garde-t-on dans son entraînement ?', r: ['Rien de spécial', 'Des exercices d\'équilibre et de sauts', 'Seulement du repos'], ok: 1, pourquoi: 'L\'équilibre et les sauts restent dans l\'entraînement pour éviter une nouvelle entorse.', src: 'chusj-cheville' }
  ];

  /* ------------------------------------------------------------------ SÉANCES */
  /* zones : cheville, genou, main (doigts, pouce, poignet), epaule, dos, saut */
  const EXOS = {
    e1: { nom: 'Pas chassés et course sur place', dose: '60 s', sec: 60, z: ['cheville', 'genou'], how: ['Alterne course sur place et pas chassés de côté.', 'Reste légère sur l\'avant des pieds.'] },
    e2: { nom: 'Cercles de bras', dose: '30 s', sec: 30, z: ['epaule'], how: ['Grands cercles vers l\'avant, puis vers l\'arrière.', 'Sans forcer.'] },
    e3: { nom: 'Squats', dose: '10 fois', rep: 10, z: ['genou'], how: ['Pieds à la largeur des épaules.', 'Descends comme pour t\'asseoir, genoux au-dessus des orteils.', 'Remonte sans bloquer les genoux.'] },
    e4: { nom: 'Fentes avant', dose: '8 par jambe', rep: 16, z: ['genou', 'cheville'], how: ['Un grand pas en avant, les deux genoux plient.', 'Le genou avant reste au-dessus du pied.', 'Reviens et change de jambe.'] },
    e5: { nom: 'Montées sur la pointe des pieds', dose: '12 fois', rep: 12, z: ['cheville'], how: ['Monte lentement sur la pointe des deux pieds.', 'Redescends en contrôle.'] },
    e6: { nom: 'Équilibre sur une jambe', dose: '20 s par jambe', sec: 40, z: ['cheville'], how: ['Mains sur les hanches, regarde un point devant toi.', 'Change de jambe à mi-temps.'] },
    e7: { nom: 'Petits sauts, atterrissage doux', dose: '10 fois', rep: 10, z: ['cheville', 'genou', 'saut'], how: ['Saute à deux pieds, pas haut.', 'Atterris en silence, genoux pliés, sur deux pieds.'] },
    c1: { nom: 'Équilibre, yeux ouverts', dose: '30 s par jambe', sec: 60, z: ['cheville'], how: ['Debout sur une jambe, genou un peu plié.', 'Change de jambe à mi-temps.'] },
    c2: { nom: 'Équilibre, yeux fermés', dose: '20 s par jambe', sec: 40, z: ['cheville'], how: ['Près d\'un mur, au cas où.', 'Ferme les yeux et tiens. Rouvre-les si tu perds l\'équilibre.'] },
    c3: { nom: 'L\'horloge', dose: '5 tours par jambe', rep: 10, z: ['cheville'], how: ['Debout sur une jambe, au centre d\'une horloge imaginaire.', 'L\'autre pied va toucher le sol à 12 h, 3 h, 6 h et 9 h, puis revient.', 'Le genou d\'appui reste au-dessus du pied.'] },
    c4: { nom: 'Arabesque', dose: '8 par jambe', rep: 16, z: ['cheville', 'dos'], how: ['Sur une jambe, penche le tronc vers l\'avant pendant que l\'autre jambe monte derrière.', 'Dos droit. Reviens lentement.'] },
    c5: { nom: 'Pointe du pied sur une jambe', dose: '10 par jambe', rep: 20, z: ['cheville'], how: ['Une main au mur pour l\'équilibre.', 'Monte sur la pointe d\'un seul pied, redescends lentement.'] },
    c6: { nom: 'Équilibre sur un coussin', dose: '30 s par jambe', sec: 60, z: ['cheville'], how: ['Debout sur une jambe, sur un coussin ou une serviette pliée.', 'Si c\'est facile, lance et attrape une petite balle en même temps.'] },
    c7: { nom: 'Sauts de côté, atterrissage stable', dose: '10 fois', rep: 10, z: ['cheville', 'genou', 'saut'], how: ['Saute de côté par-dessus une ligne.', 'Atterris sur deux pieds et tiens 2 secondes avant de repartir.'] },
    s1: { nom: 'Squat lent', dose: '10 fois', rep: 10, z: ['genou'], how: ['Trois secondes pour descendre, une pour remonter.', 'Genoux au-dessus des orteils.'] },
    s2: { nom: 'Saut sur place, atterrissage en silence', dose: '8 fois', rep: 8, z: ['cheville', 'genou', 'saut'], how: ['Saute à deux pieds, bras qui montent.', 'Atterris sur deux pieds, genoux pliés, le plus silencieusement possible.'] },
    s3: { nom: 'Saut vers l\'avant et tiens', dose: '6 fois', rep: 6, z: ['cheville', 'genou', 'saut'], how: ['Saute vers l\'avant à deux pieds.', 'Atterris et reste immobile 2 secondes.'] },
    s4: { nom: 'Saut de contre sans ballon', dose: '8 fois', rep: 8, z: ['cheville', 'genou', 'saut', 'epaule'], how: ['Mains à la hauteur des épaules, genoux pliés.', 'Saute droit, bras tendus vers le haut.', 'Retombe sur deux pieds.'] },
    g1: { nom: 'Planche sur les avant-bras', dose: '2 fois 20 à 30 s', sec: 60, z: ['epaule', 'dos'], how: ['Appui sur les avant-bras et les orteils.', 'Corps droit comme une planche : ni les fesses en l\'air, ni le ventre qui tombe.'] },
    g2: { nom: 'Planche de côté', dose: '15 à 20 s par côté', sec: 40, z: ['epaule'], how: ['Sur un avant-bras, corps en ligne droite.', 'Change de côté à mi-temps.'] },
    g3: { nom: 'Pont', dose: '12 fois', rep: 12, z: ['dos'], how: ['Sur le dos, pieds au sol, genoux pliés.', 'Monte les hanches, serre les fesses, redescends lentement.'] },
    g4: { nom: 'Bras et jambe opposés', dose: '8 par côté', rep: 16, z: ['main', 'dos'], how: ['À quatre pattes.', 'Allonge un bras devant et la jambe opposée derrière, sans creuser le dos.', 'Reviens, puis l\'autre côté.'] },
    g5: { nom: 'Insecte sur le dos', dose: '8 par côté', rep: 16, z: [], how: ['Sur le dos, bras vers le plafond, genoux pliés au-dessus des hanches.', 'Descends un bras derrière et la jambe opposée devant, sans décoller le bas du dos.'] },
    g6: { nom: 'Superman', dose: '10 fois', rep: 10, z: ['dos', 'epaule'], how: ['Sur le ventre, bras devant.', 'Décolle doucement bras et jambes, tiens une seconde, redescends.'] },
    h1: { nom: 'Pompes inclinées', dose: '8 à 10 fois', rep: 10, z: ['main', 'epaule'], how: ['Mains sur un comptoir ou un banc solide.', 'Corps droit, descends la poitrine vers le bord, repousse.'] },
    h2: { nom: 'Y, T, W', dose: '8 de chaque', rep: 24, z: ['epaule'], how: ['Sur le ventre, sans charge.', 'Lève les bras en Y, puis en T, puis en W, en serrant les omoplates.'] },
    h3: { nom: 'Planche et touche d\'épaule', dose: '8 par côté', rep: 16, z: ['main', 'epaule'], how: ['En position de pompe, pieds écartés.', 'Touche une épaule avec la main opposée, sans balancer les hanches.'] },
    b1: { nom: 'Touches au mur', dose: '30 fois', rep: 30, z: ['main', 'epaule'], need: 'ballon', how: ['À un mètre du mur, mains au-dessus du front.', 'Envoie le ballon au même point, sans arrêt.'] },
    b2: { nom: 'Touches au-dessus de toi', dose: '20 fois', rep: 20, z: ['main', 'epaule'], need: 'ballon', how: ['Le ballon monte droit, à un mètre au-dessus de tes mains.', 'Bouge tes pieds pour rester dessous.'] },
    b3: { nom: 'Manchettes au mur', dose: '30 fois', rep: 30, z: ['main'], need: 'ballon', how: ['À deux mètres du mur, bras tendus.', 'Vise le même point. Plie les genoux, pas les coudes.'] },
    b4: { nom: 'Touche, puis manchette', dose: '20 fois', rep: 20, z: ['main', 'epaule'], need: 'ballon', how: ['Une touche au mur, une manchette au mur, sans arrêt.', 'Tes pieds bougent entre chaque contact.'] },
    m1: { nom: 'Mollets', dose: '25 s par jambe', sec: 50, z: [], how: ['Mains au mur, une jambe derrière, talon au sol.', 'Tiens sans donner de coups.'] },
    m2: { nom: 'Arrière des cuisses', dose: '25 s par jambe', sec: 50, z: [], how: ['Assise, une jambe tendue, penche-toi vers l\'avant, dos long.'] },
    m3: { nom: 'Avant des cuisses', dose: '25 s par jambe', sec: 50, z: [], how: ['Debout, attrape ta cheville derrière toi, genoux côte à côte.'] },
    m4: { nom: 'Hanches', dose: '25 s par côté', sec: 50, z: [], how: ['En fente basse, genou arrière au sol, pousse doucement les hanches vers l\'avant.'] },
    m5: { nom: 'Fessiers', dose: '25 s par côté', sec: 50, z: [], how: ['Sur le dos, une cheville sur le genou opposé, tire la cuisse vers toi.'] },
    m6: { nom: 'Épaules', dose: '25 s par bras', sec: 50, z: [], how: ['Un bras croisé devant la poitrine, l\'autre le rapproche doucement.'] },
    r1: { nom: 'Marche tranquille', dose: '10 min', sec: 600, z: [], how: ['Une marche lente, dehors si tu peux.', 'Le but : bouger sans te fatiguer.'] },
    r2: { nom: 'Eau et collation', dose: 'à faire', rep: 1, z: [], how: ['Bois de l\'eau.', 'Mange une collation avec des glucides et des protéines : yogourt et fruit, par exemple.'] }
  };
  const SEANCES = [
    { id: 'ech', nom: 'Échauffement', min: 6, quand: 'Avant chaque pratique, chaque match et chaque séance.', src: ['scpe-force', 'isprint'],
      pourquoi: 'Un échauffement qui bouge, de 5 à 10 minutes. À Calgary, un échauffement de 15 minutes avec course, agilité, renforcement et équilibre a réduit les blessures chez les adolescentes.',
      exos: ['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7'] },
    { id: 'chv', nom: 'Chevilles solides', min: 10, quand: 'Deux ou trois fois par semaine.', src: ['emery', 'chusj-cheville'],
      pourquoi: 'L\'entraînement de l\'équilibre améliore l\'équilibre et réduit les blessures chez les adolescents. Après une entorse, ces exercices restent dans l\'entraînement pour éviter la récidive.',
      exos: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'] },
    { id: 'sau', nom: 'Sauts et atterrissages', min: 8, quand: 'Une ou deux fois par semaine, jamais le lendemain d\'un tournoi.', src: ['scpe-force'],
      pourquoi: 'Des sauts simples, pas plus de 10 répétitions par exercice, sur une surface qui amortit. Le but est d\'atterrir doucement sur deux pieds.',
      exos: ['s1', 's2', 's3', 'c7', 's4'] },
    { id: 'ctr', nom: 'Centre solide', min: 10, quand: 'Deux fois par semaine, pas deux jours de suite.', src: ['scpe-force'],
      pourquoi: 'Renforcer les hanches, les abdominaux et le bas du dos protège le dos. Une ou deux séries de 8 à 15 répétitions, charge légère : la technique passe avant tout.',
      exos: ['g1', 'g2', 'g3', 'g5', 'g4', 'g6'] },
    { id: 'hau', nom: 'Bras et épaules', min: 8, quand: 'Une ou deux fois par semaine.', src: ['scpe-force'],
      pourquoi: 'Au poids du corps seulement. On vise la technique, pas la fatigue.',
      exos: ['h2', 'h1', 'h3', 'g1'] },
    { id: 'bal', nom: 'Ballon au mur', min: 10, quand: 'Quand tu veux, si tes mains vont bien.', src: ['general'],
      pourquoi: 'Des répétitions de passeuse. Applique les points de la touche et de la manchette.',
      exos: ['b1', 'b2', 'b3', 'b4'] },
    { id: 'mob', nom: 'Souplesse', min: 6, quand: 'Après l\'effort, ou le soir.', src: ['scpe-force', 'vc-matrice'],
      pourquoi: 'Les étirements tenus se font après l\'effort. Pendant la croissance, les muscles et les tendons deviennent plus tendus : la souplesse compte.',
      exos: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'] },
    { id: 'rec', nom: 'Récupération', min: 15, quand: 'Le lendemain d\'un tournoi.', src: ['scp-nutrition', 'dir-24h'],
      pourquoi: 'On bouge un peu, on mange, on boit, on dort. Pas de sauts aujourd\'hui.',
      exos: ['r1', 'r2', 'm1', 'm2', 'm4', 'm6'] }
  ];
  const JOURS = ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam'];
  const JOURS_LONG = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const TYPES_JOUR = { pratique: 'Pratique', maison: 'Séance maison', sport: 'Autre sport', repos: 'Repos' };

  /* ------------------------------------------------------------------ SANTÉ */
  const ZONES = { cheville: 'Cheville', genou: 'Genou', main: 'Main, doigt ou pouce', epaule: 'Épaule', dos: 'Dos', tete: 'Tête', autre: 'Autre' };
  const BLESSURES = {
    cheville: { src: ['saglac-cheville', 'chusj-cheville', 'general'],
      tout: ['Les premiers jours : protège ta cheville, surélève-la, et mets un bandage élastique ou une chevillère.', 'La glace n\'est plus conseillée d\'office : seulement si la douleur reste forte.', 'Pour la douleur, on demande conseil au pharmacien.', 'Bouge doucement la cheville, sans douleur. La marche reprend peu à peu après un à trois jours pour une entorse légère ou moyenne.'],
      voir: ['Tu n\'arrives pas à mettre de poids dessus.', 'Elle est très enflée ou change de couleur.', 'La douleur ne diminue pas après quelques jours.', 'Tu t\'es déjà tordu cette cheville plusieurs fois.'],
      retour: ['Tu marches et tu montes les escaliers sans gêne : tu reprends les exercices de base et l\'équilibre.', 'Tu joggues et tu cours sans gêne : tu ajoutes les sauts.', 'Tu reprends le volley avec l\'accord de la personne qui te soigne, de papa et de ton entraîneur.', 'Tu gardes l\'équilibre et les sauts dans ta semaine : c\'est ce qui évite la prochaine entorse.'],
      note: 'Les entorses de cheville reviennent souvent quand on reprend trop vite. La liste « montre-la à un professionnel » est un repère de prudence de l\'appli.' },
    main: { src: ['merck-pouce'],
      tout: ['Arrête de jouer avec cette main.', 'Une entorse du pouce donne un pouce douloureux, enflé, parfois bleuté, et de la difficulté à pincer entre le pouce et l\'index.'],
      voir: ['Enflure ou bleu à la base du pouce ou du doigt.', 'Douleur quand tu pinces ou que tu serres : tenir un crayon, tourner une clé.', 'Doigt ou pouce qui semble lâche, faible ou déformé.', 'Pas de mieux net après deux ou trois jours.'],
      retour: ['Le médecin compare avec l\'autre main et peut demander une radiographie.', 'Le traitement habituel est une attelle pendant plusieurs semaines.', 'Tu reprends la touche seulement quand tu pinces et que tu serres sans douleur, et que la personne qui te soigne est d\'accord.'],
      note: 'Pour une passeuse, le pouce travaille à chaque touche : on ne le néglige pas.' },
    tete: { src: ['parachute'],
      tout: ['Arrête de jouer tout de suite.', 'Dis-le à ton entraîneur, à papa ou à un adulte de confiance.', 'Ne reste pas seule, et vois un médecin le plus tôt possible, le jour même.', 'Tu ne rejoues pas ce jour-là, même si tu te sens mieux.'],
      voir: ['Douleur au cou.', 'Vomissements répétés.', 'Confusion qui augmente.', 'Convulsions.', 'Faiblesse ou fourmillements dans les bras ou les jambes.', 'Perte de connaissance : un adulte appelle une ambulance.'],
      retour: ['Étape 1 : activités de tous les jours et repos relatif, pendant 24 à 48 heures.', 'Étape 2 : exercice léger, puis modéré, comme la marche ou le vélo stationnaire.', 'Étape 3 : exercices de volley seule, sans risque de coup à la tête. Il faut l\'accord écrit d\'un médecin pour aller plus loin.', 'Étape 4 : entraînement sans contact.', 'Étape 5 : entraînement complet, sans match.', 'Étape 6 : retour au jeu.', 'Chaque étape dure au moins 24 heures. Si les symptômes empirent, tu arrêtes et tu reprends la même étape le lendemain.'],
      note: 'Signes possibles : mal de tête, étourdissements, nausées, vision floue, sensibilité à la lumière ou au bruit, impression d\'être dans le brouillard, grande fatigue. On peut avoir une commotion sans perdre connaissance.', urgent: true },
    autre: { src: ['general'],
      tout: ['Arrête ce qui fait mal.', 'Note où, quand et comment c\'est arrivé : ça aidera la personne qui te soignera.'],
      voir: ['La douleur t\'empêche de jouer ou de bouger normalement.', 'Il y a une enflure, un blocage, ou l\'articulation semble lâcher.', 'Ça dure plus de quelques jours, ou ça revient à chaque pratique.'],
      retour: ['Tu reprends par étapes : d\'abord sans douleur au quotidien, puis les exercices, puis une partie de la pratique, puis tout.'],
      note: 'L\'appli n\'a pas de fiche précise pour cette zone. Dans le doute, Info-Santé 811 dit où aller.' }
  };
  ['genou', 'epaule', 'dos'].forEach(z => { BLESSURES[z] = BLESSURES.autre; });

  const NUTRITION = {
    src: ['scp-nutrition'],
    carburant: [
      { nom: 'Glucides', role: 'Ton carburant principal.', ou: 'Grains entiers, légumes, fruits, lait, yogourt.' },
      { nom: 'Protéines', role: 'Construisent et réparent les muscles.', ou: 'Viande maigre, volaille, poisson, œufs, produits laitiers, légumineuses, noix.' },
      { nom: 'Bons gras', role: 'Aident à absorber des vitamines et à tenir jusqu\'au prochain repas.', ou: 'Poisson, noix, graines, huile d\'olive ou de canola. À limiter : croustilles, friture, pâtisseries.' }
    ],
    cles: [
      { nom: 'Calcium', combien: '1 300 mg par jour de 9 à 18 ans', role: 'Des os solides et des muscles qui se contractent bien.', ou: 'Lait, yogourt, fromage, brocoli, épinards, céréales enrichies.' },
      { nom: 'Vitamine D', combien: '600 UI par jour', role: 'Aide ton corps à utiliser le calcium.', ou: 'Lait enrichi, soleil. Risque de manque plus grand quand on vit au nord et qu\'on s\'entraîne à l\'intérieur.' },
      { nom: 'Fer', combien: 'jusqu\'à 15 mg par jour pour les filles de 14 à 18 ans', role: 'Transporte l\'oxygène. Les besoins augmentent à l\'adolescence.', ou: 'Œufs, légumes verts feuillus, grains entiers enrichis, viande maigre. Les athlètes, surtout les filles, devraient faire vérifier leur fer de temps en temps.' }
    ],
    eau: ['Avant : 400 à 600 mL d\'eau, 2 à 3 heures avant l\'effort.', 'Pendant : 150 à 300 mL toutes les 15 à 20 minutes.', 'Moins d\'une heure d\'effort : l\'eau suffit.', 'Plus d\'une heure, ou chaleur et humidité : une boisson pour sportifs peut aider.', 'Après : bois assez pour remplacer ce que tu as perdu en sueur.'],
    quand: ['Repas complet : au moins 3 heures avant. Glucides, protéines et un peu de gras. Pas trop de fibres, pas de repas gras.', 'Collation : 1 à 2 heures avant. Un fruit, un bol de céréales avec du lait, un smoothie.', 'Match très tôt le matin : collation 1 à 2 heures avant, déjeuner complet après.', 'Après : une collation dans les 30 minutes, puis un repas 1 à 2 heures plus tard. Glucides et protéines.', 'Le jour d\'un tournoi, on ne teste pas un nouvel aliment.'],
    idees: ['Yogourt et fruit', 'Biscuits Graham, beurre d\'arachide et jus', 'Fruit et fromage', 'Céréales et lait', 'Smoothie aux fruits', 'Barre de fruits ou barre granola entre deux matchs'],
    assez: ['Tu grandis et tu fais du sport : ton corps a besoin de plus d\'énergie, pas de moins.', 'Ne pas manger assez peut causer de la fatigue, plus de blessures et de maladies, des règles irrégulières et un retard de croissance.', 'Si tu te reconnais là-dedans, parles-en à papa et à un médecin.'],
    non: 'Cette appli ne compte pas les calories et ne suit pas le poids. À ton âge, ce n\'est pas utile, et ça peut nuire.'
  };
  const SOMMEIL = { src: ['dir-24h'], points: ['De 8 à 10 heures de sommeil par nuit entre 14 et 17 ans.', 'Des heures de coucher et de lever régulières, même la fin de semaine.', 'Au moins 60 minutes d\'activité physique par jour, dont des activités vigoureuses et qui renforcent les muscles et les os au moins 3 jours par semaine.', 'Pas plus de 2 heures d\'écran de loisir par jour.'] };
  const ATHLETE = [
    { t: 'Deux sports valent mieux qu\'un', d: 'À ton âge, Volleyball Canada encourage à pratiquer deux sports. Ton ski compte.', src: 'vc-matrice' },
    { t: 'Plus de pratique que de matchs', d: 'Le repère à 13-14 ans : environ 60 % de pratique pour 40 % de compétition.', src: 'vc-matrice' },
    { t: 'La force s\'apprend', d: 'Chez les jeunes, on devient plus forte surtout parce que le corps apprend à mieux coordonner ses muscles. La technique d\'abord.', src: 'scpe-force' },
    { t: 'Encadrée, c\'est mieux', d: 'Le renforcement est sécuritaire quand il est supervisé et bien exécuté. Montre tes exercices à ton entraîneur ou à ton enseignant d\'éducation physique la première fois.', src: 'scpe-force' },
    { t: 'Sous-estime plutôt que surestime', d: 'Commence plus facile que ce que tu crois pouvoir faire, puis augmente peu à peu.', src: 'scpe-force' },
    { t: 'Le repos fait partie du plan', d: 'Pas de renforcement deux jours de suite. Et tu dors de 8 à 10 heures.', src: 'scpe-force' }
  ];

  /* ------------------------------------------------------------------ AJOUTS : exercices en solo, signaux, repères de championnes */
  const VU2 = '2026-12-26';
  const NOUVELLES = {
    'shred-vb': { org: 'Université de Calgary (SHRED Injuries), avec Volleyball Alberta', titre: 'Échauffement neuromusculaire de volleyball', url: 'https://ucalgary.ca/shred-injuries/all-sports/volleyball', sert: 'Course, équilibre, force et agilité : pas chassés, navettes, pas croisés, fentes en horloge.' },
    'vc-personne': { org: 'Volleyball Canada', titre: 'Cahier « Pilier personne »', url: 'https://volleyball.ca/uploads/About/LTAD/FR_Person_Pillar_Workbook.pdf', sert: 'Respirer pour se calmer, planter ses pieds, se parler, communiquer sans blâmer.' },
    'fivb-mhp': { org: 'FIVB', titre: 'Entrevue de Melissa Humana-Paredes sur les partenariats', url: 'https://www.fivb.com/melissa-humana-paredes-the-foundation-of-a-successful-partnership/', sert: 'Se connaître, demander ce qui aide, garder les commentaires constructifs, appeler le ballon.' },
    'usav-mental': { org: 'USA Volleyball', titre: '« Losing without losing it » : Karch Kiraly, Andrea Becker, Annie Drews', url: 'https://usavolleyball.org/resource/losing-without-losing-it/', sert: 'Après une erreur : suivre sa routine, pas de blâme, encourager pour le point suivant.' },
    'usav-positif': { org: 'USA Volleyball', titre: 'Dire quoi faire, pas quoi éviter (VolleyballUSA, 2016)', url: 'https://usavolleyball.org/?p=16225', sert: 'Des consignes positives et un langage du corps qui reste positif.' },
    'kiraly-pratique': { org: 'The Art of Coaching Volleyball, texte de Karch Kiraly', titre: 'S\'entraîner avec intention', url: 'https://www.theartofcoachingvolleyball.com/smarter-training-better-volleyball/', sert: 'La façon de pratiquer compte plus que la durée ; refaire le geste sans ballon.' },
    'focus': { org: 'USA Volleyball, résumé des recherches', titre: 'Porter l\'attention sur la cible plutôt que sur le corps', url: 'https://usavolleyball.org/?p=6058', sert: 'Les consignes sur la cible et le ballon aident mieux à apprendre que celles sur le corps.' },
    'zetou': { org: 'Zetou et collègues (2012), Journal of Human Sport and Exercise', titre: 'Se parler pour apprendre le service, joueuses d\'environ 13 ans', url: 'https://www.jhse.ua.es/article/view/2012-v7-n4-the-effect-of-self-talk-in-learning-the-volleyball-se', sert: 'Des mots-clés ont aidé à mieux apprendre le service et à prendre confiance.' },
    'mancini': { org: 'Mancini et collègues (2024), Journal of Functional Morphology and Kinesiology', titre: 'Signaux lumineux et temps de réaction chez des volleyeuses', url: 'https://doi.org/10.3390/jfmk9030147', sert: 'Des signaux lumineux pourraient améliorer la vitesse et la réaction.' },
    'rally': { org: 'Stanković et collègues (2017), revue Motricidade', titre: 'Durée des échanges (hommes de haut niveau)', url: 'https://doaj.org/article/8e9978b4fe4c4e9081dc5758a6b8633b', sert: 'La durée la plus fréquente d\'un échange : 5 à 10 secondes.' },
    'usav-habitudes': { org: 'USA Volleyball (VolleyballUSA, 2016)', titre: 'Conseils d\'entraîneurs : passe au centre, contre, être prête', url: 'https://usavolleyball.org/resource/good-habits-that-can-lead-to-great-results/', sert: 'Passer plutôt trop haut au centre, contrer d\'un seul bloc, être prête avant chaque jeu.' },
    'berg': { org: 'SportStars Magazine (2019), Lindsey Berg', titre: 'Perfectionner la connexion avec la centrale', url: 'https://sportstarsmag.com/?p=48927', sert: 'La passeuse regarde où est sa centrale et si elle est à temps.' },
    'fivb-chevilles': { org: 'FIVB, commission médicale', titre: 'Prévenir les blessures au volleyball', url: 'https://www.fivb.com/wp-content/uploads/2024/03/FIVB_Medical_Injury_Prevention.pdf', sert: 'Les entorses de cheville arrivent surtout au filet, quand on retombe sur le pied d\'une autre joueuse.' },
    'contact': { org: 'Kraus, Huang et Keltner (2010), revue Emotion', titre: 'Les contacts entre coéquipiers dans la NBA', url: 'https://pubmed.ncbi.nlm.nih.gov/21038960/', sert: 'Les équipes qui se touchaient plus en début de saison (tapes, accolades) ont mieux joué ensuite : un lien, pas une preuve de cause.' },
    'jssm': { org: 'Journal of Sports Science and Medicine, vol. 25', titre: 'Sprints répétés chez de jeunes volleyeurs', url: 'https://www.jssm.org/jssm-25-547.xml-Fulltext', sert: 'Efforts de 3 à 9 secondes, avec trois fois plus de repos.' }
  };
  Object.keys(NOUVELLES).forEach(k => { NOUVELLES[k].vu = VU2; SOURCES[k] = NOUVELLES[k]; });

  Object.assign(EXOS, {
    kr: { nom: 'Repos', dose: '30 s', sec: 30, z: [], repos: true, how: ['Marche sur place et expire longuement.'] },
    /* Jambes et hanches */
    j1: { nom: 'Fente de côté', dose: '8 par côté', rep: 16, z: ['genou', 'cheville'], how: ['Un grand pas de côté : plie la jambe qui a bougé, garde l\'autre tendue.', 'Les fesses vont vers l\'arrière, le dos reste droit.', 'Repousse pour revenir. C\'est le mouvement de la défense.'] },
    j2: { nom: 'Chaise au mur', dose: '30 s', sec: 30, z: ['genou'], how: ['Dos au mur, descends comme pour t\'asseoir, genoux au-dessus des chevilles.', 'Tiens en respirant. Remonte si un genou fait mal.'] },
    j3: { nom: 'Fentes en horloge', dose: '1 tour par jambe', rep: 6, z: ['genou', 'cheville'], how: ['Debout au centre d\'une horloge imaginaire.', 'Un grand pas à 12 h, reviens ; à 3 h, reviens ; à 6 h en reculant, reviens.', 'Puis l\'autre jambe : 12 h, 9 h, 6 h.'] },
    j4: { nom: 'Montées sur une marche', dose: '8 par jambe', rep: 16, z: ['genou', 'cheville'], need: 'marche', how: ['Un pied sur une marche solide : pousse avec ce pied pour monter.', 'Redescends lentement. Finis une jambe, puis l\'autre.'] },
    j5: { nom: 'Pont sur une jambe', dose: '6 par jambe', rep: 12, z: ['dos'], how: ['Sur le dos, un pied au sol, l\'autre jambe tendue.', 'Monte les hanches sans les laisser pencher, redescends lentement.'] },
    /* Endurance de match */
    k1: { nom: 'Genoux hauts sur place', dose: '10 s à fond', sec: 10, z: ['cheville', 'genou', 'saut'], how: ['Cours sur place en montant les genoux, les bras suivent.'] },
    k2: { nom: 'Pas chassés sur 3 mètres', dose: '10 s à fond', sec: 10, z: ['cheville', 'genou'], how: ['Deux marques à 3 mètres. Va et viens en pas chassés, basse sur tes jambes.', 'Les pieds ne se croisent pas.'] },
    k3: { nom: 'Navettes sur 4 mètres', dose: '10 s à fond', sec: 10, z: ['cheville', 'genou'], how: ['Cours d\'une marque à l\'autre, freine avec deux petits pas, touche la marque et repars.'] },
    k4: { nom: 'La patineuse', dose: '10 s', sec: 10, z: ['cheville', 'genou', 'saut'], how: ['Saute de côté d\'une jambe à l\'autre, sans aller loin.', 'Atterris doucement, genou plié au-dessus du pied.'] },
    k5: { nom: 'Sauts écartés', dose: '10 s à fond', sec: 10, z: ['cheville', 'saut', 'epaule'], how: ['Pieds écartés et mains en haut, puis pieds joints et mains en bas.', 'Reste légère.'] },
    k6: { nom: 'Corde à sauter', dose: '10 s à fond', sec: 10, z: ['cheville', 'genou', 'saut'], need: 'corde', how: ['Petits sauts sur l\'avant des pieds.', 'Sans corde : fais le même geste avec les poignets.'] },
    k9: { nom: 'Pas croisés', dose: '10 s à fond', sec: 10, z: ['cheville', 'genou'], how: ['Avance de côté en croisant un pied devant, puis derrière.', 'Commence lentement, puis accélère.'] },
    /* Pieds rapides */
    p1: { nom: 'Petits pas sur place', dose: '8 s à fond', sec: 8, z: ['cheville'], how: ['Sur l\'avant des pieds, des petits pas le plus vite possible.'] },
    p2: { nom: 'Le papillon', dose: '10 s à fond', sec: 10, z: ['cheville', 'genou'], how: ['Place quatre objets autour de toi, à deux grands pas.', 'Va en toucher un, reviens au centre, puis le suivant. Reste basse.'] },
    p3: { nom: 'Avance et recule', dose: '10 s à fond', sec: 10, z: ['cheville', 'genou'], how: ['Trois petits pas vers l\'avant, trois vers l\'arrière.', 'En reculant, reste sur l\'avant des pieds et regarde devant.'] },
    p4: { nom: 'Élan d\'attaque sans ballon', dose: '6 fois', rep: 6, z: ['cheville', 'genou', 'saut', 'epaule'], how: ['Gauche, droite, gauche (si tu es droitière), les deux bras montent, tu sautes.', 'Retombe sur deux pieds, sans bruit.'] },
    p5: { nom: 'Pas de côté et contre', dose: '4 par côté', rep: 8, z: ['cheville', 'genou', 'saut', 'epaule'], how: ['Un pas de côté, rassemble les pieds, saute, les mains devant toi.', 'Retombe sur deux pieds, puis repars de l\'autre côté.'] },
    p6: { nom: 'Départs sur 3 mètres', dose: '6 fois', rep: 6, z: ['cheville', 'genou'], how: ['Pars de ta position de défense, sprinte trois mètres et freine.', 'Reviens en marchant : c\'est ta pause.'] },
    /* Réflexes à l'écran */
    f1: { nom: 'Les flèches', dose: '30 s', sec: 30, z: ['cheville', 'genou'], signaux: 'fleches', how: ['En position basse, face à la tablette.', 'À chaque flèche : un pas rapide dans ce sens, puis reviens au centre.'] },
    f2: { nom: 'Les gestes à blanc', dose: '30 s', sec: 30, z: ['cheville', 'genou', 'epaule'], signaux: 'gestes', how: ['À chaque mot, fais le geste sans ballon : manchette, touche, contre ou défense.', 'Reviens en position après chaque geste.'] },
    f3: { nom: 'Vert tu pars, rouge tu restes', dose: '30 s', sec: 30, z: ['cheville', 'genou'], signaux: 'feu', how: ['Vert : pars dans le sens de la flèche. Rouge : ne bouge pas.', 'Ça entraîne à décider vite, pas seulement à courir.'] },
    f4: { nom: 'Choisis ta passe', dose: '30 s', sec: 30, z: ['epaule'], signaux: 'passe', how: ['Imagine le ballon qui arrive au-dessus de ton front.', 'Fais la passe à blanc là où l\'écran le dit, avec les mêmes mains jusqu\'à la dernière seconde.'] },
    f5: { nom: 'Les six postes', dose: '40 s', sec: 40, z: ['cheville', 'genou'], signaux: 'postes', how: ['Imagine que le filet est du côté de la tablette.', 'À chaque chiffre, va vers ce poste, puis reviens au centre.'] },
    /* Mains et yeux */
    y1: { nom: 'Lâche et attrape', dose: '10 par main', rep: 20, z: ['main'], need: 'tennis', how: ['Tiens la balle à la hauteur de l\'épaule, lâche-la et attrape-la après un seul bond.', 'Quand c\'est facile, attrape-la de plus en plus bas.'] },
    y2: { nom: 'Une main, puis l\'autre, au mur', dose: '30 s', sec: 30, z: ['main', 'epaule'], need: 'tennis', how: ['Lance par en dessous avec une main, attrape avec l\'autre.', 'Rapproche-toi du mur pour que ça aille plus vite.'] },
    y3: { nom: 'Deux balles', dose: '30 s', sec: 30, z: ['main'], need: 'tennis', how: ['Lance deux balles en l\'air, une après l\'autre, et attrape-les.', 'Regarde le haut de leur course, pas tes mains.'] },
    /* Souffle */
    a1: { nom: 'Cardio au choix', dose: '15 min', sec: 900, z: [], how: ['Vélo, natation, marche rapide ou course : choisis ce qui ne fait aucun mal.', 'Garde un rythme où tu peux encore dire des phrases complètes.'] },
    /* Dans ta tête */
    t1: { nom: 'Respirer 4 et 6', dose: '60 s', sec: 60, z: [], how: ['Inspire pendant 4 secondes, expire pendant 6.', 'Une expiration plus longue aide à se calmer.'] },
    t2: { nom: 'Les pieds au sol', dose: '30 s', sec: 30, z: [], how: ['Plante tes deux pieds et pense seulement à cette sensation.', 'C\'est ton geste pour revenir au moment présent.'] },
    t3: { nom: 'Vois cinq services', dose: '60 s', sec: 60, z: [], how: ['Ferme les yeux : vois ta cible, sens ton lancer, entends le contact.', 'Cinq services réussis, un à la fois.'] },
    t4: { nom: 'Tes mots de service', dose: 'à choisir', rep: 1, z: [], how: ['Choisis trois mots courts, par exemple « lance, avance, frappe ».', 'Dis-les avant chaque service, à la pratique comme en match.'] },
    t5: { nom: 'Trois réussites', dose: '3 réussites', rep: 3, z: [], how: ['Nomme trois choses qui ont bien marché à ta dernière pratique.', 'Puis une seule chose que tu ferais autrement.'] },
    /* Ballon seule */
    b5: { nom: 'Service au mur avec tes mots', dose: '10 fois', rep: 10, z: ['main', 'epaule'], need: 'ballon', how: ['Sers vers une marque sur le mur, à environ 2,15 m de haut. Commence près, puis recule.', 'Dis tes trois mots avant chaque service.'] },
    b6: { nom: 'Manchette, puis le geste seul', dose: '15 fois', rep: 15, z: ['main'], need: 'ballon', how: ['Une manchette au mur, attrape le ballon.', 'Refais aussitôt le même geste sans ballon, comme tu le voulais.'] },
    b7: { nom: 'Touches assise', dose: '20 fois', rep: 20, z: ['main', 'epaule'], need: 'ballon', how: ['Assise par terre, face au mur, des touches l\'une après l\'autre.', 'Sans les jambes, tes mains et tes bras font tout le travail.'] }
  });

  SEANCES.push(
    { id: 'ref', nom: 'Réflexes à l\'écran', min: 6, auto: true, quand: 'Quand tu veux, même avec une main à ménager.', src: ['mancini', 'general'],
      pourquoi: 'La tablette t\'envoie des signaux au hasard et tu réagis avec tes pieds et tes gestes, sans ballon. Une étude chez des volleyeuses suggère que des signaux lumineux peuvent aider la réaction ; l\'effet en match reste à prouver.',
      exos: ['f1', 'kr', 'f2', 'kr', 'f3', 'kr', 'f5', 'kr', 'f4'] },
    { id: 'mai', nom: 'Mains et yeux', min: 5, quand: 'Quand tes mains vont bien.', src: ['general'],
      pourquoi: 'Avec de petites balles, tes yeux et tes mains apprennent à réagir vite.',
      exos: ['y1', 'y2', 'y3'] },
    { id: 'car', nom: 'Endurance de match', min: 7, auto: true, quand: 'Une ou deux fois par semaine, après l\'échauffement.', src: ['rally', 'jssm', 'shred-vb'],
      pourquoi: 'Au haut niveau, un échange dure le plus souvent de 5 à 10 secondes, puis il y a une pause. On s\'entraîne pareil : des efforts courts à fond, puis trois fois plus de repos.',
      exos: ['k2', 'kr', 'k1', 'kr', 'k3', 'kr', 'k4', 'kr', 'k9', 'kr', 'k2', 'kr', 'k5', 'kr', 'k6'] },
    { id: 'pie', nom: 'Pieds rapides', min: 7, auto: true, quand: 'Une ou deux fois par semaine.', src: ['shred-vb', 'jssm'],
      pourquoi: 'Arriver tôt sous le ballon, ce sont les pieds qui le font. Des départs courts et vifs, avec des pauses pour rester rapide.',
      exos: ['p1', 'kr', 'p2', 'kr', 'p3', 'kr', 'p6', 'p4', 'p5'] },
    { id: 'sou', nom: 'Souffle', min: 16, quand: 'Une fois par semaine, un jour sans pratique.', src: ['vc-matrice'],
      pourquoi: 'Après la poussée de croissance, Volleyball Canada met l\'endurance en priorité.',
      exos: ['a1'] },
    { id: 'jam', nom: 'Jambes et hanches', min: 10, quand: 'Deux fois par semaine, pas deux jours de suite.', src: ['scpe-force', 'shred-vb'],
      pourquoi: 'Des jambes et des hanches fortes pour rester basse, partir vite et atterrir en contrôle. Au poids du corps, la technique d\'abord.',
      exos: ['e3', 'j1', 'j2', 'j3', 'j5', 'j4', 'c5'] },
    { id: 'men', nom: 'Dans ta tête', min: 5, quand: 'Avant un match, ou le soir.', src: ['vc-personne', 'zetou', 'usav-mental'],
      pourquoi: 'Se calmer, revenir au présent et bien se parler, ça se pratique comme le reste.',
      exos: ['t1', 't2', 't3', 't4', 't5'] }
  );
  const bal = SEANCES.filter(s => s.id === 'bal')[0];
  bal.exos = bal.exos.concat(['b6', 'b7', 'b5']); bal.min = 14; bal.src = ['general', 'kiraly-pratique', 'zetou'];

  const GROUPES = [
    { cle: 'reflexes', nom: 'Réflexes', ids: ['ref', 'mai'] },
    { cle: 'cardio', nom: 'Cardio et pieds', ids: ['car', 'pie', 'sou'] },
    { cle: 'force', nom: 'Force', ids: ['jam', 'ctr', 'hau'] },
    { cle: 'sauts', nom: 'Chevilles et sauts', ids: ['chv', 'sau'] },
    { cle: 'ballon', nom: 'Ballon', ids: ['bal'] },
    { cle: 'tete', nom: 'Dans ta tête', ids: ['men'] },
    { cle: 'avant', nom: 'Avant et après', ids: ['ech', 'mob', 'rec'] }
  ];

  const SIGNAUX = {
    fleches: { min: 1.5, max: 3, liste: [{ s: '←', t: 'gauche' }, { s: '→', t: 'droite' }, { s: '↑', t: 'avant' }, { s: '↓', t: 'arrière' }] },
    gestes: { min: 2.2, max: 3.8, liste: [{ t: 'manchette' }, { t: 'touche' }, { t: 'contre' }, { t: 'défense' }] },
    feu: { min: 1.6, max: 3, liste: [{ s: '←', t: 'pars', c: 'vert' }, { s: '→', t: 'pars', c: 'vert' }, { s: '↑', t: 'pars', c: 'vert' }, { s: '←', t: 'reste', c: 'rouge' }, { s: '→', t: 'reste', c: 'rouge' }] },
    passe: { min: 2.2, max: 3.8, liste: [{ s: '4', t: 'devant', d: 'haute, à gauche' }, { s: '3', t: 'courte', d: 'au centre' }, { s: '2', t: 'arrière', d: 'derrière toi' }] },
    postes: { min: 2, max: 3.4, grille: ['4', '3', '2', '5', '6', '1'], liste: [{ s: '4', t: 'avant gauche' }, { s: '3', t: 'avant centre' }, { s: '2', t: 'avant droite' }, { s: '5', t: 'arrière gauche' }, { s: '6', t: 'arrière centre' }, { s: '1', t: 'arrière droite' }] }
  };

  const CHAMPIONS = [
    { nom: 'Melissa Humana-Paredes', qui: 'Canadienne, championne du monde 2019 et médaillée d\'argent olympique en 2024, volleyball de plage', lecon: 'Se connaître et dire à sa partenaire ce qui l\'aide à bien jouer. Une partenaire qui réclame le ballon à voix haute donne confiance à l\'autre.', src: ['fivb-mhp'] },
    { nom: 'Karch Kiraly', qui: 'Trois médailles d\'or olympiques comme joueur, puis l\'or comme entraîneur des Américaines à Tokyo', lecon: 'La façon de pratiquer compte plus que la durée. Une erreur, c\'est de l\'information pour la suite.', src: ['kiraly-pratique', 'usav-mental'] },
    { nom: 'Lindsey Berg', qui: 'Passeuse de l\'équipe olympique américaine', lecon: 'Avec sa centrale, la passeuse regarde d\'abord si elle est à temps et à la bonne place, puis ajuste sa passe.', src: ['berg'] },
    { nom: 'Jordan Larson', qui: 'Olympienne américaine', lecon: 'Après une manchette, elle refait le mouvement sans ballon, à l\'entraînement.', src: ['kiraly-pratique'] },
    { nom: 'Annie Drews', qui: 'Équipe nationale des États-Unis', lecon: 'Mettre son énergie sur ce qu\'on contrôle : l\'effort, écouter l\'entraîneur, être une bonne coéquipière.', src: ['usav-mental'] }
  ];

  global.DT_CONTENT = { SOURCES, REGLES, LIGUE, TACTIQUES, QUIZ, EXOS, SEANCES, JOURS, JOURS_LONG, TYPES_JOUR, ZONES, BLESSURES, NUTRITION, SOMMEIL, ATHLETE, GROUPES, SIGNAUX, CHAMPIONS, VU };
})(window);
