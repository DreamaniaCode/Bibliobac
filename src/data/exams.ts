import type {NovelId} from '../types';
import type {WritingFormatId} from './productionEcrite';
import {EXTRA_EXAM_PAPERS} from './examsExtra';

export type ExamQuestionType = 'table' | 'mcq' | 'truefalse' | 'open';

export interface ExamQuestion {
  id: string;
  number: number; // 1..10
  points: number;
  competency: string;
  prompt: string;
  type: ExamQuestionType;
  // For 'table' identification question (Q1)
  tableFields?: Array<{
    key: string;
    label: string;
    expected: string;
  }>;
  // For 'mcq' or 'truefalse'
  options?: string[];
  correctOptionIndex?: number;
  // Expected official answer / elements de reponse
  modelAnswer: string;
  tip?: string;
}

export interface ExamPaper {
  id: string;
  code: string;
  kind?: 'regional' | 'blanc';
  academyLabel?: string;
  novelId: NovelId;
  sessionLabel: string;
  title: string;
  subtitle: string;
  durationMin: number;
  difficulty: 'Accessible' | 'Standard Régional' | 'Approfondi';
  passageHeading: string;
  passageNote: string;
  passageParagraphs: string[];
  passageSource: string;
  questions: ExamQuestion[];
  writing: {
    format: WritingFormatId;
    formatLabel: string;
    subject: string;
    instructionNotes: string[];
    modelPlan: {
      introduction: string;
      axes: Array<{heading: string; points: string[]}>;
      conclusion: string;
    };
    modelDraftExcerpt: string;
    targetWordsMin: number;
    targetWordsMax: number;
  };
}

const BASE_EXAM_PAPERS: ExamPaper[] = [
  {
    id: 'exam-boite-merveilles',
    code: 'Blanc 01',
    kind: 'blanc',
    academyLabel: 'Simulation nationale',
    novelId: 'boite-merveilles',
    sessionLabel: 'Sujet blanc · Programme 1ère Bac Maroc',
    title: 'La Boîte à Merveilles — Épreuve complète',
    subtitle: 'Solitude de l’enfant, univers de Dar Chouafa et force de l’imaginaire',
    durationMin: 120,
    difficulty: 'Accessible',
    passageHeading: 'Extrait d’étude (Chapitre I — Dar Chouafa)',
    passageNote:
      'Mise en situation et synthèse fidèle au texte d’Ahmed Sefrioui (extraits courts intégrés pour l’analyse).',
    passageParagraphs: [
      'À six ans, Sidi Mohammed vit dans la maison de Dar Chouafa, au cœur de la vieille médina de Fès. Tandis que le soir tombe sur les terrasses, le narrateur adulte évoque avec nostalgie la solitude qui habitait son enfance. Il ne se sent pas comme les autres enfants de la rue : il préfère le silence de la terrasse, la compagnie de ses rêves et le réconfort mystérieux que lui procurent les bruits familiers de la maison.',
      'Au rez-de-chaussée résonnent les chants et les tambourins de la voyante, tandis qu’au premier étage sa famille partage la vie quotidienne modeste avec les voisins. Mais dès que l’angoisse ou la tristesse l’envahissent, le petit garçon ouvre sa précieuse « Boîte à Merveilles » : un simple coffret rempli d’objets ordinaires — boutons de porcelaine, cabochons de verre, anneaux de cuivre — qui s’animent à ses yeux et deviennent des compagnons fidèles capables de le transporter loin du réel.',
      'Par ce récit à la première personne, l’enfant observe les femmes du quartier, leurs confidences et leurs croyances, avec un regard à la fois innocent, poétique et déjà lucide. Sa mémoire transforme la pauvreté quotidienne en un espace lumineux où l’imagination console de l’isolement.',
    ],
    passageSource: 'D’après Ahmed Sefrioui, La Boîte à Merveilles (1954), Chapitre I.',
    questions: [
      {
        id: 'bm-q1',
        number: 1,
        points: 1,
        competency: 'Contextualisation · Identification',
        prompt: 'Complétez le tableau d’identification de l’œuvre étudiée.',
        type: 'table',
        tableFields: [
          {key: 'titre', label: 'Titre de l’œuvre', expected: 'La Boîte à Merveilles'},
          {key: 'auteur', label: 'Auteur', expected: 'Ahmed Sefrioui'},
          {key: 'genre', label: 'Genre littéraire', expected: 'Roman autobiographique'},
          {key: 'date', label: 'Date de publication', expected: '1954'},
        ],
        modelAnswer:
          'Titre : La Boîte à Merveilles · Auteur : Ahmed Sefrioui · Genre : Roman autobiographique (littérature maghrébine d’expression française) · Date de publication : 1954.',
        tip: '0,25 pt par case exacte. Précisez bien « roman autobiographique » et non simplement « roman ».',
      },
      {
        id: 'bm-q2',
        number: 2,
        points: 1,
        competency: 'Situation du passage',
        prompt: 'D’après votre lecture de l’œuvre, où se situe cet extrait ?',
        type: 'mcq',
        options: [
          'Tout au début du roman (chapitre I) : le narrateur présente son enfance, sa solitude, Dar Chouafa et sa boîte.',
          'Au milieu du roman, juste après la ruine du père Maâlem Abdeslem au souk des bijoutiers.',
          'À la fin du roman, lors du retour du père et de la réconciliation familiale.',
          'Pendant les préparatifs religieux de la fête de l’Achoura au Msid.',
        ],
        correctOptionIndex: 0,
        modelAnswer:
          'Ce passage se situe à l’incipit (chapitre I) : le narrateur adulte évoque sa solitude à six ans, décrit la maison de Dar Chouafa et présente le rôle consolateur de sa Boîte à Merveilles.',
        tip: 'Toujours mentionner ce qui se passe dans le passage et ce qui vient juste après.',
      },
      {
        id: 'bm-q3',
        number: 3,
        points: 1,
        competency: 'Compréhension globale',
        prompt: 'Quel âge a Sidi Mohammed au début de son récit d’enfance et dans quelle ville vit-il ?',
        type: 'mcq',
        options: [
          'Six ans, à Fès (médina).',
          'Dix ans, à Marrakech.',
          'Huit ans, à Rabat.',
          'Douze ans, à Tanger.',
        ],
        correctOptionIndex: 0,
        modelAnswer: 'Le narrateur est âgé de six ans et vit avec sa famille dans la vieille médina de Fès (Dar Chouafa).',
      },
      {
        id: 'bm-q4',
        number: 4,
        points: 1,
        competency: 'Compréhension fine',
        prompt: 'Vrai ou Faux : les objets contenus dans la Boîte à Merveilles ont une grande valeur financière.',
        type: 'truefalse',
        options: ['Vrai', 'Faux'],
        correctOptionIndex: 1,
        modelAnswer:
          'Faux. Ce sont des objets ordinaires et sans valeur marchande (boutons, verre, anneaux de cuivre), mais ils possèdent une immense valeur affective et imaginaire pour l’enfant.',
      },
      {
        id: 'bm-q5',
        number: 5,
        points: 1,
        competency: 'Compréhension · Rôle de l’objet',
        prompt: 'Quelle fonction précise joue la Boîte à Merveilles pour Sidi Mohammed ?',
        type: 'open',
        modelAnswer:
          'La boîte joue un rôle de refuge imaginaire et de consolation : face à la solitude, à la peur ou à la tristesse, elle transforme des objets simples en amis fantastiques qui permettent à l’enfant de s’évader du réel.',
        tip: 'Citez au moins deux idées : « refuge / évasion » et « consolation face à la solitude ».',
      },
      {
        id: 'bm-q6',
        number: 6,
        points: 1,
        competency: 'Énonciation & Narration',
        prompt: 'Quelle est la particularité du narrateur dans ce passage ?',
        type: 'mcq',
        options: [
          'Un double narrateur : un adulte qui se souvient et un enfant qui ressent.',
          'Un narrateur omniscient totalement extérieur à l’histoire.',
          'Un narrateur témoin joué par un voisin de la famille.',
          'Un chœur dramatique annonçant le destin tragique des personnages.',
        ],
        correctOptionIndex: 0,
        modelAnswer:
          'On observe une narration à la 1ère personne mêlant la voix du narrateur adulte (regard nostalgique et distancié) et les perceptions sensibles de l’enfant de six ans.',
      },
      {
        id: 'bm-q7',
        number: 7,
        points: 1,
        competency: 'Champ lexical',
        prompt: 'Relevez dans le texte quatre mots appartenant au champ lexical de la solitude ou du réconfort intérieur.',
        type: 'open',
        modelAnswer:
          'Exemples valables : « solitude », « silence », « isolement », « nostalgie », « rêves », « réconfort », « compagnons fidèles », « console ».',
        tip: 'Un champ lexical réussi regroupe des mots de classes variées (noms, adjectifs, verbes) liés au même thème.',
      },
      {
        id: 'bm-q8',
        number: 8,
        points: 1,
        competency: 'Figure de style & Effet',
        prompt:
          'Identifiez la figure de style dans l’expression « des objets ordinaires qui s’animent […] et deviennent des compagnons fidèles » et précisez son effet.',
        type: 'mcq',
        options: [
          'Une personnification : elle rend les objets vivants et met en valeur la richesse de l’imagination enfantine.',
          'Une litote : elle atténue la gravité d’une dispute familiale.',
          'Une ironie : elle se moque cruellement de la pauvreté du quartier.',
          'Un euphémisme : elle remplace le mot mort par une expression douce.',
        ],
        correctOptionIndex: 0,
        modelAnswer:
          'Il s’agit d’une personnification : les objets inanimés reçoivent des qualités humaines (« compagnons fidèles »), ce qui souligne la force créatrice de l’imaginaire de Sidi Mohammed face à sa solitude.',
      },
      {
        id: 'bm-q9',
        number: 9,
        points: 1,
        competency: 'Registre littéraire',
        prompt: 'Quel registre domine dans l’évocation de cette enfance solitaire et lumineuse ? Justifiez.',
        type: 'open',
        modelAnswer:
          'Le registre lyrique (associé à une touche nostalgique et poétique) domine : le narrateur exprime ses sentiments intimes, sa solitude et sa tendresse pour les souvenirs d’enfance.',
      },
      {
        id: 'bm-q10',
        number: 10,
        points: 1,
        competency: 'Réaction personnelle argumentée',
        prompt:
          'Pensez-vous que l’imagination soit toujours une bonne manière de faire face aux difficultés ? Répondez en 2 à 3 phrases justifiées.',
        type: 'open',
        modelAnswer:
          'Réponse nuancée attendue : Oui, l’imagination aide à apaiser la tristesse et développe la créativité (comme pour Sidi Mohammed). Cependant, elle ne doit pas enfermer la personne dans l’isolement : le dialogue avec les autres et l’action concrète restent essentiels pour résoudre les vrais problèmes.',
      },
    ],
    writing: {
      format: 'argumentatif',
      formatLabel: 'Texte argumentatif',
      subject:
        'Certains adultes estiment que les enfants rêveurs et solitaires manquent de réalisme et risquent d’échouer dans la vie. Rédigez un texte argumentatif pour exprimer et justifier votre point de vue.',
      instructionNotes: [
        'Formulez clairement votre thèse dès la fin de l’introduction.',
        'Développez 3 arguments progressifs appuyés par des exemples (vie quotidienne / La Boîte à Merveilles).',
        'Soignez les connecteurs logiques, l’orthographe et la mise en page (200 à 280 mots).',
      ],
      modelPlan: {
        introduction:
          'L’enfance est un âge où l’imagination occupe une grande place. Pour ma part, je ne partage pas l’idée selon laquelle un enfant rêveur serait condamné à l’échec : bien accompagnée, la rêverie constitue au contraire une véritable richesse.',
        axes: [
          {
            heading: 'Argument 1 — Développement de la créativité',
            points: [
              'Imaginer des mondes prépare à innover dans les arts, les sciences et les études.',
              'De nombreux écrivains et inventeurs ont eu une enfance marquée par la lecture et la rêverie.',
            ],
          },
          {
            heading: 'Argument 2 — Équilibre émotionnel face aux difficultés',
            points: [
              'L’imaginaire protège l’enfant contre l’angoisse et nourrit sa sensibilité intérieure.',
              'Exemple littéraire : Sidi Mohammed trouve dans sa Boîte à Merveilles le réconfort qui l’aide à traverser ses peurs.',
            ],
          },
          {
            heading: 'Argument 3 — Nuance indispensable',
            points: [
              'Certes, un repli excessif peut isoler l’enfant ; mais avec le soutien de la famille et de l’école, l’imagination devient un atout majeur.',
            ],
          },
        ],
        conclusion:
          'En somme, loin d’être un défaut, le sens du rêve enrichit la personnalité de l’enfant, à condition de rester relié aux réalités et aux autres.',
      },
      modelDraftExcerpt:
        'Il arrive souvent que des adultes jugent sévèrement les enfants rêveurs, les accusant de fuir le monde réel. Pourtant, à mon avis, l’imagination ne freine nullement la réussite ; elle en est bien souvent le premier moteur…',
      targetWordsMin: 200,
      targetWordsMax: 300,
    },
  },
  {
    id: 'exam-antigone',
    code: 'Blanc 02',
    kind: 'blanc',
    academyLabel: 'Simulation nationale',
    novelId: 'antigone',
    sessionLabel: 'Sujet blanc · Programme 1ère Bac Maroc',
    title: 'Antigone — Épreuve complète',
    subtitle: 'L’affrontement tragique entre Antigone et Créon : ordre politique vs conscience',
    durationMin: 120,
    difficulty: 'Standard Régional',
    passageHeading: 'Extrait d’étude (Face-à-face Antigone / Créon)',
    passageNote:
      'Mise en situation fidèle à la scène centrale de la tragédie moderne de Jean Anouilh.',
    passageParagraphs: [
      'Arrêtée par les gardes alors qu’elle tentait de recouvrir de terre le corps de son frère Polynice, Antigone est amenée devant le roi Créon. Loin de crier colère immédiatement, le souverain essaie d’abord de la sauver : il lui explique que son métier de roi consiste à maintenir la paix dans Thèbes et à faire respecter un décret indispensable à l’ordre public, même si ce décret lui paraît cruel ou absurde.',
      'Pour Créon, dire « oui » signifie accepter les compromis du monde adulte afin de jouir d’un bonheur modeste auprès d’Hémon. Face à lui, Antigone oppose un refus absolu et tranchant : elle ne veut pas d’une vie achetée par le mensonge et la résignation. À ses yeux, la dignité et la fidélité fraternelle dépassent toute loi humaine et toute prudence politique.',
      'Le dialogue révèle ainsi deux conceptions inconciliables de l’existence : le pragmatisme du chef d’État et l’intransigeance tragique de la jeune fille qui sait déjà que son geste la conduira à la mort.',
    ],
    passageSource: 'D’après Jean Anouilh, Antigone (1944), scène du face-à-face central.',
    questions: [
      {
        id: 'an-q1',
        number: 1,
        points: 1,
        competency: 'Contextualisation · Identification',
        prompt: 'Complétez le tableau d’identification de la pièce étudiée.',
        type: 'table',
        tableFields: [
          {key: 'titre', label: 'Titre de l’œuvre', expected: 'Antigone'},
          {key: 'auteur', label: 'Auteur', expected: 'Jean Anouilh'},
          {key: 'genre', label: 'Genre littéraire', expected: 'Tragédie moderne'},
          {key: 'date', label: 'Année de représentation', expected: '1944'},
        ],
        modelAnswer:
          'Titre : Antigone · Auteur : Jean Anouilh · Genre : Tragédie moderne (pièce de théâtre) · Date : 1944 (reprise du mythe grec de Sophocle).',
      },
      {
        id: 'an-q2',
        number: 2,
        points: 1,
        competency: 'Situation du passage',
        prompt: 'Quel événement a déclenché la comparution d’Antigone devant Créon ?',
        type: 'mcq',
        options: [
          'Elle a été surprise par les gardes en train d’enterrer son frère Polynice malgré l’interdiction royale.',
          'Elle a refusé d’épouser son fiancé Hémon devant les citoyens de Thèbes.',
          'Elle a accusé sa sœur Ismène d’avoir trahi la ville.',
          'Elle a exigé que le chœur prononce son exil hors de la Grèce.',
        ],
        correctOptionIndex: 0,
        modelAnswer:
          'Antigone a été arrêtée par les gardes alors qu’elle accomplissait les rites funéraires pour son frère Polynice, bravant ainsi l’édit de Créon.',
      },
      {
        id: 'an-q3',
        number: 3,
        points: 1,
        competency: 'Compréhension fine',
        prompt: 'Quelle est l’attitude initiale de Créon envers sa nièce Antigone ?',
        type: 'mcq',
        options: [
          'Il tente d’abord de la sauver en la raisonnant et en lui proposant d’étouffer l’affaire.',
          'Il ordonne immédiatement son exécution sans écouter une seule parole.',
          'Il la félicite publiquement pour son courage moral.',
          'Il l’envoie discuter uniquement avec le garde Jonas.',
        ],
        correctOptionIndex: 0,
        modelAnswer:
          'Créon adopte d’abord une attitude protectrice et pragmatique : il veut la sauver et la convaincre de renoncer à son geste pour épouser Hémon.',
      },
      {
        id: 'an-q4',
        number: 4,
        points: 1,
        competency: 'Compréhension · Opposition',
        prompt: 'Vrai ou Faux : Antigone accepte le « bonheur modeste » que lui propose Créon à condition qu’il change sa loi.',
        type: 'truefalse',
        options: ['Vrai', 'Faux'],
        correctOptionIndex: 1,
        modelAnswer:
          'Faux. Antigone rejette catégoriquement la vie de compromis et le bonheur ordinaire défendus par Créon : elle refuse toute concession.',
      },
      {
        id: 'an-q5',
        number: 5,
        points: 1,
        competency: 'Compréhension · Valeurs',
        prompt: 'Relevez les deux visions du monde qui s’affrontent dans ce face-à-face.',
        type: 'open',
        modelAnswer:
          'D’un côté, le pragmatisme politique de Créon (ordre public, nécessité de gouverner, compromis, « dire oui »). De l’autre, l’idéalisme intransigeant d’Antigone (dignité morale, fidélité au frère, refus du mensonge, « dire non »).',
      },
      {
        id: 'an-q6',
        number: 6,
        points: 1,
        competency: 'Champ lexical',
        prompt: 'Relevez quatre mots appartenant au champ lexical du pouvoir et de la loi.',
        type: 'open',
        modelAnswer:
          'Exemples valables : « roi », « souverain », « décret », « ordre public », « loi humaine », « chef d’État », « gardes ».',
      },
      {
        id: 'an-q7',
        number: 7,
        points: 1,
        competency: 'Figure de style',
        prompt:
          'Quelle figure de style traduit l’opposition radicale entre le « dire oui » de Créon et le « refus absolu » d’Antigone ?',
        type: 'mcq',
        options: [
          'Une antithèse : elle met en relief le conflit tragique inconciliable entre deux conceptions de la vie.',
          'Une hyperbole : elle exagère les qualités physiques du roi.',
          'Une comparaison : elle rapproche la ville d’un bateau en mer.',
          'Une gradation ascendante : elle montre le rire croissant du public.',
        ],
        correctOptionIndex: 0,
        modelAnswer:
          'C’est une antithèse : l’opposition de termes contraires souligne la rupture définitive entre l’acceptation adulte (Créon) et la révolte tragique (Antigone).',
      },
      {
        id: 'an-q8',
        number: 8,
        points: 1,
        competency: 'Registre & Tragédie',
        prompt: 'Quel registre littéraire caractérise cette scène où Antigone marche lucidement vers la mort ?',
        type: 'mcq',
        options: [
          'Le registre tragique',
          'Le registre comique',
          'Le registre merveilleux',
          'Le registre épique uniquement',
        ],
        correctOptionIndex: 0,
        modelAnswer:
          'Le registre tragique domine : l’issue fatale (la mort d’Antigone) est inéluctable malgré les tentatives de Créon.',
      },
      {
        id: 'an-q9',
        number: 9,
        points: 1,
        competency: 'Structure théâtrale',
        prompt: 'Quelle différence distingue la tragédie moderne d’Anouilh d’une tragédie classique du XVIIe siècle ?',
        type: 'open',
        modelAnswer:
          'Anouilh conserve le mythe antique et la fatalité, mais introduit des anachronismes (cigarettes, café, cartes postales), un niveau de langue parfois familier et un Prologue qui annonce le destin des personnages dès l’ouverture.',
      },
      {
        id: 'an-q10',
        number: 10,
        points: 1,
        competency: 'Réaction personnelle argumentée',
        prompt:
          'Qui comprenez-vous le mieux dans cette scène : Créon qui pense à la paix de la ville, ou Antigone qui défend sa conscience ? Justifiez brièvement.',
        type: 'open',
        modelAnswer:
          'Réponse argumentée libre : les deux positions sont défendables si l’élève justifie clairement (Créon = responsabilité collective et stabilité ; Antigone = intégrité morale et courage face à l’injustice).',
      },
    ],
    writing: {
      format: 'dissertation',
      formatLabel: 'Dissertation (Plan dialectique)',
      subject:
        'Certains pensent qu’un citoyen doit obéir aveuglément à toutes les lois pour garantir la paix ; d’autres estiment qu’il faut parfois désobéir au nom de la conscience morale. Qu’en pensez-vous ?',
      instructionNotes: [
        'Adoptez un plan dialectique équilibré (Thèse / Antithèse / Synthèse en conclusion).',
        'Référez-vous avec précision à Antigone (Créon et Antigone) sans raconter toute la pièce.',
        'Respectez la longueur indicative (250 à 340 mots) et le registre courant à soutenu.',
      ],
      modelPlan: {
        introduction:
          'Le respect de la loi constitue le socle de toute société organisée. Toutefois, lorsque la règle écrite heurte la conscience morale, faut-il obéir malgré tout ou oser dire non ? Nous verrons d’abord pourquoi l’obéissance est nécessaire, avant d’examiner les limites de la soumission aveugle.',
        axes: [
          {
            heading: 'I. Nécessité d’obéir aux lois (Thèse)',
            points: [
              'Les lois protègent les citoyens, évitent l’anarchie et garantissent l’égalité.',
              'Dans Antigone, Créon incarne ce devoir d’ordre public indispensable après la guerre civile.',
            ],
          },
          {
            heading: 'II. Devoir de conscience face à la loi injuste (Antithèse)',
            points: [
              'L’histoire montre que des lois injustes ont été abolies grâce au courage moral de citoyens engagés.',
              'Antigone rappelle que la dignité humaine et les principes moraux supérieurs priment sur un décret arbitraire.',
            ],
          },
        ],
        conclusion:
          'En conclusion, la paix durable ne repose pas sur l’obéissance aveugle, mais sur le respect de lois justes allié à l’esprit critique et au dialogue citoyen.',
      },
      modelDraftExcerpt:
        'Depuis l’Antiquité, la relation entre la loi politique et la conscience individuelle nourrit de profonds débats. Si certains affirment que l’ordre exige une soumission totale, d’autres jugent légitime de résister face à une injustice…',
      targetWordsMin: 240,
      targetWordsMax: 350,
    },
  },
  {
    id: 'exam-dernier-jour',
    code: 'Blanc 03',
    kind: 'blanc',
    academyLabel: 'Simulation nationale',
    novelId: 'dernier-jour',
    sessionLabel: 'Sujet blanc · Programme 1ère Bac Maroc',
    title: 'Le Dernier Jour d’un Condamné — Épreuve complète',
    subtitle: 'L’angoisse de Bicêtre et le plaidoyer contre la peine de mort',
    durationMin: 120,
    difficulty: 'Approfondi',
    passageHeading: 'Extrait authentique (Chapitre I — Bicêtre)',
    passageNote: 'Passage court issu du texte de Victor Hugo (domaine public, 1829).',
    passageParagraphs: [
      '« Condamné à mort ! Voilà cinq semaines que j’habite avec cette pensée, toujours seul avec elle, toujours glacé de sa présence, toujours courbé sous son poids ! »',
      '« Autrefois, car il me semble qu’il y a plutôt des années que des semaines, j’étais un homme comme un autre homme. Chaque jour, chaque heure, chaque minute avait son idée. Mon esprit, jeune et riche, était plein de fantaisies. […] Maintenant je suis captif. Mon corps est aux fers dans un cachot, mon esprit est en prison dans une idée. Une horrible, une sanglante, une implacable idée ! »',
    ],
    passageSource: 'Victor Hugo, Le Dernier Jour d’un Condamné (1829), Chapitre I.',
    questions: [
      {
        id: 'dj-q1',
        number: 1,
        points: 1,
        competency: 'Contextualisation · Identification',
        prompt: 'Complétez le tableau d’identification du roman étudié.',
        type: 'table',
        tableFields: [
          {key: 'titre', label: 'Titre de l’œuvre', expected: "Le Dernier Jour d'un Condamné"},
          {key: 'auteur', label: 'Auteur', expected: 'Victor Hugo'},
          {key: 'genre', label: 'Genre littéraire', expected: 'Roman à thèse'},
          {key: 'date', label: 'Date de publication', expected: '1829'},
        ],
        modelAnswer:
          'Titre : Le Dernier Jour d’un Condamné · Auteur : Victor Hugo · Genre : Roman à thèse (monologue intérieur engagé) · Date : 1829.',
      },
      {
        id: 'dj-q2',
        number: 2,
        points: 1,
        competency: 'Situation du passage',
        prompt: 'À quel moment de l’œuvre cet extrait correspond-il ?',
        type: 'mcq',
        options: [
          'L’ouverture (chapitre I) : le narrateur enfermé à Bicêtre confie l’obsession de sa condamnation depuis cinq semaines.',
          'La scène de la visite de sa petite fille Marie (chapitre XLIII).',
          'La rencontre avec le friauche dans le cachot voisin.',
          'La montée finale sur l’échafaud place de Grève.',
        ],
        correctOptionIndex: 0,
        modelAnswer:
          'Il s’agit du chapitre I (incipit) : le condamné, détenu à Bicêtre depuis cinq semaines, oppose sa liberté passée à sa captivité physique et mentale actuelle.',
      },
      {
        id: 'dj-q3',
        number: 3,
        points: 1,
        competency: 'Compréhension globale',
        prompt: 'Depuis combien de temps le narrateur vit-il avec la pensée de sa condamnation à mort ?',
        type: 'mcq',
        options: ['Cinq semaines', 'Cinq jours', 'Cinq mois', 'Cinq ans'],
        correctOptionIndex: 0,
        modelAnswer: 'Le narrateur répète qu’il vit avec cette pensée depuis cinq semaines (« Voilà cinq semaines… »).',
      },
      {
        id: 'dj-q4',
        number: 4,
        points: 1,
        competency: 'Compréhension fine',
        prompt: 'Vrai ou Faux : le narrateur connaît encore des pensées libres et variées comme autrefois.',
        type: 'truefalse',
        options: ['Vrai', 'Faux'],
        correctOptionIndex: 1,
        modelAnswer:
          'Faux. Il affirme que son esprit est « en prison dans une idée » unique, sanglante et implacable.',
      },
      {
        id: 'dj-q5',
        number: 5,
        points: 1,
        competency: 'Composition & Temps',
        prompt: 'Quelle opposition temporelle structure le second paragraphe ?',
        type: 'open',
        modelAnswer:
          'L’opposition entre le passé (« Autrefois » + imparfait : homme libre, esprit jeune et varié) et le présent (« Maintenant » + présent : captivité physique et obsession mentale).',
      },
      {
        id: 'dj-q6',
        number: 6,
        points: 1,
        competency: 'Champ lexical',
        prompt: 'Relevez quatre mots ou expressions appartenant au champ lexical de l’enfermement et de la souffrance.',
        type: 'open',
        modelAnswer:
          'Exemples : « captif », « aux fers », « cachot », « en prison », « glacé », « courbé sous son poids », « horrible », « sanglante ».',
      },
      {
        id: 'dj-q7',
        number: 7,
        points: 1,
        competency: 'Figures de style (Anaphore & Gradation)',
        prompt:
          'Identifiez les deux procédés dominants dans « toujours seul avec elle, toujours glacé de sa présence, toujours courbé sous son poids ».',
        type: 'mcq',
        options: [
          'Anaphore (« toujours ») et gradation / rythme ternaire : ils traduisent le poids oppressant et continu de l’obsession.',
          'Oxymore et litote : ils montrent la légèreté de l’espoir.',
          'Périphrase et euphémisme : ils évitent de parler de la prison.',
          'Antiphrase comique : ils tournent la scène en plaisanterie.',
        ],
        correctOptionIndex: 0,
        modelAnswer:
          'On relève une anaphore (« toujours ») combinée à un rythme ternaire / gradation qui intensifie l’écrasement psychologique du condamné.',
      },
      {
        id: 'dj-q8',
        number: 8,
        points: 1,
        competency: 'Métaphore',
        prompt: 'Expliquez l’image « mon esprit est en prison dans une idée ».',
        type: 'open',
        modelAnswer:
          'C’est une métaphore : l’idée de la mort agit comme une seconde prison, encore plus cruelle que le cachot matériel, car elle prive le condamné de toute paix intérieure.',
      },
      {
        id: 'dj-q9',
        number: 9,
        points: 1,
        competency: 'Registre & Visée argumentative',
        prompt: 'Quel registre domine ici et quelle est la thèse défendue par Victor Hugo ?',
        type: 'open',
        modelAnswer:
          'Le registre pathétique domine pour susciter la pitié du lecteur et servir la visée abolitionniste de Victor Hugo : dénoncer la cruauté physique et morale de la peine de mort.',
      },
      {
        id: 'dj-q10',
        number: 10,
        points: 1,
        competency: 'Réaction personnelle argumentée',
        prompt:
          'Pourquoi, selon vous, Victor Hugo a-t-il choisi de ne jamais révéler le nom ni le crime exact du condamné ?',
        type: 'open',
        modelAnswer:
          'L’anonymat universalise le personnage : le condamné représente tout être humain exposé à la peine capitale, ce qui empêche le lecteur de se détourner par simple haine du crime et renforce le plaidoyer contre la peine de mort.',
      },
    ],
    writing: {
      format: 'plaidoyer',
      formatLabel: 'Plaidoyer',
      subject:
        'En vous inspirant du combat mené par Victor Hugo dans Le Dernier Jour d’un Condamné, rédigez un plaidoyer devant un jury lycéen en faveur de la dignité humaine et contre la peine de mort.',
      instructionNotes: [
        'Interpellez directement le destinataire dès l’exorde (« Mesdames et Messieurs… »).',
        'Associez arguments de raison (erreur judiciaire, absence de dissuasion) et argument pathétique (torture morale, famille innocente).',
        'Terminez par une réfutation brève et une péroraison solennelle (220 à 320 mots).',
      ],
      modelPlan: {
        introduction:
          'Exorde : Mesdames et Messieurs, une justice civilisée doit-elle répondre à la violence par la mort ? Aujourd’hui, je plaide pour le droit inaliénable à la vie et pour une justice ferme qui punit sans déshumaniser.',
        axes: [
          {
            heading: 'Argument de raison — Le risque irréversible',
            points: [
              'Aucune justice humaine n’est infaillible : une erreur judiciaire devient irréparable avec la peine capitale.',
              'De nombreuses études montrent qu’elle ne supprime pas la criminalité.',
            ],
          },
          {
            heading: 'Argument pathétique — La double torture',
            points: [
              'Avant même l’exécution, la condamnation inflige une agonie psychologique quotidienne (chapitre I de Hugo).',
              'Elle brise aussi des innocents, comme la petite Marie privée de son père.',
            ],
          },
          {
            heading: 'Réfutation courte',
            points: [
              'Certes, les victimes méritent justice et protection ; mais la détention perpétuelle protège la société sans abaisser la loi à une vengeance.',
            ],
          },
        ],
        conclusion:
          'Péroraison : Choisissons la dignité plutôt que la vengeance ! Défendre le respect de la vie humaine, c’est élever notre société tout entière.',
      },
      modelDraftExcerpt:
        'Mesdames et Messieurs, peut-on vraiment prétendre rendre la justice en ôtant une vie ? Derrière chaque jugement froid se cache une existence humaine, une conscience et parfois une famille innocente brisée à jamais…',
      targetWordsMin: 220,
      targetWordsMax: 320,
    },
  },
];

export const EXAM_PAPERS: ExamPaper[] = [...BASE_EXAM_PAPERS, ...EXTRA_EXAM_PAPERS];
