import type {NovelId} from '../types';

export type WritingFormatId = 'dissertation' | 'argumentatif' | 'plaidoyer';

export interface RubricCriterion {
  id: string;
  domain: 'discours' | 'langue';
  label: string;
  points: number;
  summary: string;
  expectations: string[];
  pitfalls: string[];
}

export interface PlanSectionStep {
  phase: string;
  objective: string;
  durationHint: string;
  elements: string[];
  modelStarters: string[];
  literaryTip?: string;
}

export interface PlanVariant {
  id: string;
  label: string;
  whenToUse: string;
  triggerWords: string[];
  steps: PlanSectionStep[];
  workedExample: {
    novelId: NovelId;
    subject: string;
    thesisHint: string;
    outlineSummary: string[];
  };
}

export interface WritingFormatGuide {
  id: WritingFormatId;
  shortTitle: string;
  title: string;
  subtitle: string;
  goal: string;
  officialWeightNote: string;
  toneAndRegister: string;
  recommendedLength: string;
  keySuccessRules: string[];
  variants: PlanVariant[];
  comparisonRows?: Array<{
    criterion: string;
    left: string;
    right: string;
  }>;
  comparisonHeaders?: [string, string];
}

export interface ConnectorGroup {
  category: string;
  purpose: string;
  items: string[];
}

export interface SampleWritingTopic {
  id: string;
  format: WritingFormatId;
  novelId: NovelId;
  planLabel: string;
  subject: string;
  problematic: string;
  introduction: string;
  bodyParts: Array<{
    heading: string;
    arguments: string[];
    novelExample: string;
  }>;
  conclusion: string;
  rubricFocus: string;
}

export interface SelfCheckItem {
  id: string;
  domain: 'discours' | 'langue';
  criterionLabel: string;
  points: number;
  question: string;
}

// Grille officielle de notation de la Production Écrite (Examen Régional 1ère Bac Maroc — /10 pts)
export const OFFICIAL_RUBRIC: RubricCriterion[] = [
  {
    id: 'conformite',
    domain: 'discours',
    label: 'Conformité de la production à la consigne d’écriture',
    points: 2,
    summary: 'Respect exact du sujet, du type de texte demandé et de la longueur attendue.',
    expectations: [
      'Traiter directement la problématique posée sans hors-sujet.',
      'Respecter le genre et la visée : dissertation équilibrée, texte argumentatif engagé ou plaidoyer / réquisitoire.',
      'Respecter le volume demandé (généralement entre 15 et 25 lignes / ~250 à 350 mots).',
    ],
    pitfalls: [
      'Raconter le résumé du roman au lieu d’argumenter.',
      'Oublier de répondre à la question finale ou confondre plaidoyer et simple récit.',
    ],
  },
  {
    id: 'coherence',
    domain: 'discours',
    label: 'Cohérence de l’argumentation',
    points: 2,
    summary: 'Pertinence des idées, progression logique et solidité des exemples.',
    expectations: [
      'Formuler une thèse claire et maintenir un fil conducteur sans contradiction.',
      'Enchaîner 2 à 3 arguments développés (idée + explication + exemple concret ou littéraire).',
      'Employer des connecteurs logiques justes pour guider le correcteur.',
    ],
    pitfalls: [
      'Aligner des exemples sans expliquer quel argument ils prouvent.',
      'Utiliser « donc » ou « cependant » à contresens.',
    ],
  },
  {
    id: 'structure',
    domain: 'discours',
    label: 'Structure et organisation du texte',
    points: 1,
    summary: 'Découpage visible en introduction, développement en paragraphes et conclusion.',
    expectations: [
      'Introduction en 3 temps : sujet amené, problématique, annonce du plan.',
      'Développement aéré : un paragraphe distinct par grande idée ou axe, avec alinéas.',
      'Conclusion en 2 temps : bilan nuancé (réponse à la question) et ouverture.',
    ],
    pitfalls: [
      'Rédiger un seul bloc compact sans sauts de ligne ni alinéas.',
      'Omettre la conclusion faute de gestion du temps.',
    ],
  },
  {
    id: 'syntaxe',
    domain: 'langue',
    label: 'Correction de la syntaxe et de la langue',
    points: 2,
    summary: 'Phrases correctement construites, maîtrise des temps et modes verbaux.',
    expectations: [
      'Varier phrases simples et phrases complexes bien ponctuées.',
      'Respecter la concordance des temps et le mode (subjonctif après « bien que », « il faut que »).',
      'Utiliser les pronoms relatifs (qui, que, dont, où) et compléments sans lourdeur.',
    ],
    pitfalls: [
      'Phrases interminables reliées uniquement par des virgules ou des « et ».',
      'Erreurs de mode : *« bien qu’il est » au lieu de « bien qu’il soit ».',
    ],
  },
  {
    id: 'vocabulaire',
    domain: 'langue',
    label: 'Précision et richesse du vocabulaire',
    points: 1,
    summary: 'Lexique adapté au thème, registre soutenu ou courant maîtrisé, sans répétitions.',
    expectations: [
      'Remplacer les verbes passe-partout (« faire », « dire », « montrer ») par des verbes précis.',
      'Maîtriser les verbes d’opinion et les modalisateurs selon le degré de certitude.',
      'Adapter le champ lexical au thème (justice, liberté, traditions, solidarité, éducation).',
    ],
    pitfalls: [
      'Employer des tournures familières (« truc », « c’est grave », « genre ») ou des calques.',
      'Répéter « de plus » ou « premièrement » à chaque phrase.',
    ],
  },
  {
    id: 'orthographe',
    domain: 'langue',
    label: 'Orthographe d’usage et grammaticale',
    points: 1,
    summary: 'Accords nominaux, accords des participes passés et homophones grammaticaux.',
    expectations: [
      'Vérifier tous les accords sujet-verbe (notamment quand le sujet est éloigné ou inversé).',
      'Contrôler les homophones courants : a/à, et/est, son/sont, ces/ses, ce/se, on/ont, ou/où.',
      'Soigner les terminaisons infinitif (-er) / participe passé (-é) et l’accord du participe avec « être » / « avoir ».',
    ],
    pitfalls: [
      'Rendre sa copie sans garder 5 à 7 minutes de relecture orthographique ciblée.',
    ],
  },
  {
    id: 'ponctuation',
    domain: 'langue',
    label: 'Ponctuation, lisibilité et présentation',
    points: 1,
    summary: 'Ponctuation expressive juste, écriture soignée et mise en page claire.',
    expectations: [
      'Mettre une majuscule après chaque point et distinguer virgule, point-virgule, deux-points.',
      'Utiliser les guillemets « ... » pour toute citation empruntée à une œuvre.',
      'Dans un plaidoyer, valoriser ponctuation oratoire (point d’interrogation rhétorique, point d’exclamation mesuré).',
    ],
    pitfalls: [
      'Oublier les points en fin de paragraphe ou abuser des points de suspension (...).',
    ],
  },
];

export const WRITING_PLANS: WritingFormatGuide[] = [
  {
    id: 'dissertation',
    shortTitle: 'Dissertation',
    title: 'La Dissertation (Plan dialectique, analytique, concessif)',
    subtitle: 'Répondre de manière structurée, nuancée et objective à une question de réflexion liée aux thèmes du programme.',
    goal: 'Construire une réflexion équilibrée à partir d’une problématique, en confrontant ou en approfondissant plusieurs points de vue avant de conclure.',
    officialWeightNote: 'Format privilégié dès que la consigne comporte une question ouverte (« Pensez-vous que… ? », « Êtes-vous d’accord… ? ») ou un phénomène social à analyser.',
    toneAndRegister: 'Registre courant à soutenu · Énonciation distanciée (« nous », « on », tournures impersonnelles) puis position nuancée en conclusion.',
    recommendedLength: '250 à 350 mots (env. 20 à 28 lignes bien aérées).',
    keySuccessRules: [
      'Ne jamais commencer par « Oui, je suis d’accord » ou « Non, je refuse » dans l’introduction.',
      'Toujours relier les deux grandes parties par une phrase de transition qui reconnaît une limite avant d’ouvrir l’autre point de vue.',
      'Appuyer au moins un argument sur une œuvre officielle du programme (La Boîte à Merveilles, Antigone ou Le Dernier Jour d’un Condamné).',
      'Réserver la réponse personnelle tranchée ou la synthèse équilibrée pour la conclusion.',
    ],
    variants: [
      {
        id: 'dialectique',
        label: 'Plan dialectique',
        whenToUse: 'Lorsque le sujet invite à débattre deux positions opposées (pour / contre, avantages / limites).',
        triggerWords: ['Pensez-vous que… ?', 'Peut-on dire que… ?', 'Êtes-vous d’accord avec… ?', 'Dans quelle mesure… ?'],
        steps: [
          {
            phase: '1. Introduction',
            objective: 'Amener le sujet, formuler la problématique et annoncer le plan sans prendre parti.',
            durationHint: '4 à 5 lignes',
            elements: [
              'Sujet amené : constat général, référence culturelle ou rappel bref du thème dans la société / la littérature.',
              'Sujet posé : reformuler la thèse ou l’opinion évoquée dans l’énoncé.',
              'Problématique : transformer le sujet en une question claire et précise.',
              'Annonce du plan : annoncer les axes (thèse, limites / antithèse, synthèse).',
            ],
            modelStarters: [
              'Depuis toujours, la question de [...] suscite de vifs débats au sein de notre société.',
              'Si certains affirment que [...], d’autres estiment au contraire que [...].',
              'Dès lors, dans quelle mesure peut-on considérer que [...] ?',
              'Pour répondre à cette question, nous examinerons d’abord [...], avant de nuancer ce point de vue afin de [...].',
            ],
          },
          {
            phase: '2. Développement — Axe I : Thèse',
            objective: 'Présenter et illustrer la première position (souvent celle que vous souhaitez nuancer ensuite).',
            durationHint: '7 à 9 lignes',
            elements: [
              'Phrase d’ouverture du paragraphe (idée directrice claire).',
              'Argument 1 + explication + exemple concret (société ou vécu).',
              'Argument 2 + explication + exemple littéraire tiré du programme.',
              'Transition vers l’antithèse : reconnaître la validité partielle puis signaler une limite.',
            ],
            modelStarters: [
              'Dans un premier temps, il convient de reconnaître que [...].',
              'En effet, [...], comme en témoigne l’exemple de [...] dans [...].',
              'Cependant, cette approche présente certaines limites qu’il importe d’analyser.',
            ],
            literaryTip: 'Ex. : dans Antigone, Créon incarne l’argument de l’ordre public nécessaire à la stabilité de la cité.',
          },
          {
            phase: '3. Développement — Axe II : Antithèse',
            objective: 'Développer le point de vue opposé ou complémentaire avec des arguments plus solides.',
            durationHint: '7 à 9 lignes',
            elements: [
              'Connecteur d’opposition + nouvelle idée directrice.',
              'Argument 1 + explication logique.',
              'Argument 2 + exemple fort (réel ou issu des 3 romans).',
              'Micro-bilan préparant la synthèse.',
            ],
            modelStarters: [
              'Néanmoins, il serait réducteur de s’en tenir à ce seul point de vue, car [...].',
              'Par ailleurs, l’expérience humaine — et la littérature — montrent que [...].',
              'Ainsi, lorsque [...], c’est [...] qui se trouve menacé.',
            ],
            literaryTip: 'Ex. : face à la raison d’État de Créon, Antigone défend la dignité morale et les lois non écrites.',
          },
          {
            phase: '4. Développement — Axe III : Synthèse (optionnelle mais valorisée)',
            objective: 'Dépasser l’opposition brute en proposant une voie d’équilibre réaliste.',
            durationHint: '4 à 5 lignes',
            elements: [
              'Formuler une position médiane ou conditionnelle (« à condition que… »).',
              'Proposer un équilibre entre les deux valeurs en tension.',
            ],
            modelStarters: [
              'En définitive, plutôt que d’opposer radicalement [...] et [...], il semble plus juste de rechercher un équilibre.',
              'Tout dépend en réalité du cadre et des valeurs qui guident [...].',
            ],
          },
          {
            phase: '5. Conclusion',
            objective: 'Clore la réflexion en répondant nettement à la problématique et en ouvrant le débat.',
            durationHint: '3 à 4 lignes',
            elements: [
              'Bilan synthétique des deux axes (sans recopier mot pour mot).',
              'Réponse personnelle nuancée à la question de départ.',
              'Ouverture (question plus large sur l’éducation, la société ou une autre œuvre).',
            ],
            modelStarters: [
              'Au terme de cette réflexion, il apparaît clairement que [...].',
              'Pour ma part, j’estime que [...] demeure essentiel, pourvu que [...].',
              'Cette problématique nous invite d’ailleurs à nous interroger sur [...].',
            ],
          },
        ],
        workedExample: {
          novelId: 'antigone',
          subject: 'Certains pensent que l’obéissance absolue aux lois assure la paix sociale ; d’autres estiment que la désobéissance est parfois un devoir moral. Qu’en pensez-vous ?',
          thesisHint: 'Concilier le respect des lois justes avec le devoir de conscience lorsque la loi porte atteinte à la dignité humaine.',
          outlineSummary: [
            'Intro : tension loi / conscience individuelle → problématique : faut-il toujours obéir ?',
            'I. Nécessité de la loi (sécurité, vivre-ensemble, position pragmatique de Créon).',
            'II. Limites de l’obéissance aveugle (conscience morale, geste d’Antigone refusant l’injustice).',
            'III. Conclusion : défendre les lois justes tout en préservant l’esprit critique civique.',
          ],
        },
      },
      {
        id: 'analytique',
        label: 'Plan analytique',
        whenToUse: 'Pour analyser un problème de société ou un phénomène précis : causes, conséquences et solutions.',
        triggerWords: ['Quelles sont les causes… ?', 'Expliquez pourquoi…', 'Comment lutter contre… ?', 'Analysez le phénomène de…'],
        steps: [
          {
            phase: '1. Introduction',
            objective: 'Constater le phénomène, soulever la question et annoncer la démarche en 3 étapes.',
            durationHint: '4 à 5 lignes',
            elements: [
              'Constat d’actualité ou référence culturelle.',
              'Identification claire du problème à expliquer.',
              'Annonce explicite : causes, conséquences, puis solutions.',
            ],
            modelStarters: [
              'De nos jours, le phénomène de [...] occupe une place grandissante dans nos préoccupations.',
              'Quelles en sont les origines, quels effets produit-il et comment y remédier ?',
            ],
          },
          {
            phase: '2. Axe I : Les causes',
            objective: 'Identifier les racines profondes du problème (sociales, familiales, culturelles, économiques).',
            durationHint: '6 à 7 lignes',
            elements: [
              'Cause principale (ex. : poids des traditions, manque d’éducation ou isolement).',
              'Cause secondaire (ex. : environnement social ou préjugés).',
              'Illustration précise tirée du quotidien ou d’un roman du programme.',
            ],
            modelStarters: [
              'Tout d’abord, ce phénomène s’explique principalement par [...].',
              'À cela s’ajoute un second facteur non négligeable : [...].',
            ],
            literaryTip: 'Ex. : dans La Boîte à Merveilles, la superstition naît de l’angoisse, de l’isolement et du manque d’instruction.',
          },
          {
            phase: '3. Axe II : Les conséquences',
            objective: 'Montrer l’impact réel sur l’individu, la famille et la société.',
            durationHint: '6 à 7 lignes',
            elements: [
              'Conséquences individuelles (souffrance psychologique, perte d’autonomie ou marginalisation).',
              'Conséquences collectives (injustice, frein au progrès, tensions familiales).',
            ],
            modelStarters: [
              'Les répercussions d’une telle situation sont multiples et souvent préoccupantes.',
              'Non seulement l’individu se retrouve [...], mais la société tout entière en pâtit car [...].',
            ],
          },
          {
            phase: '4. Axe III : Les solutions / Perspectives',
            objective: 'Proposer des remèdes concrets, réalistes et hiérarchisés.',
            durationHint: '5 à 6 lignes',
            elements: [
              'Rôle de l’éducation et de la sensibilisation.',
              'Rôle de la famille, des institutions ou de la loi.',
            ],
            modelStarters: [
              'Face à ce constat, plusieurs pistes concrètes peuvent être envisagées.',
              'En premier lieu, l’école et la famille doivent [...] ; en second lieu, les autorités gagneraient à [...].',
            ],
          },
          {
            phase: '5. Conclusion',
            objective: 'Résumer l’enjeu global et lancer une réflexion positive ou citoyenne.',
            durationHint: '3 lignes',
            elements: [
              'Rappel synthétique de la gravité et de la possibilité d’agir.',
              'Ouverture sur la responsabilité collective.',
            ],
            modelStarters: [
              'En somme, combattre [...] exige une prise de conscience durable à tous les niveaux.',
            ],
          },
        ],
        workedExample: {
          novelId: 'boite-merveilles',
          subject: 'Dans de nombreuses familles, le recours aux superstitions et aux charlatans persiste encore. Analysez les causes, les conséquences et les solutions à ce phénomène.',
          thesisHint: 'Expliquer l’ancrage psychologique et social de la superstition pour mieux défendre l’éducation et le dialogue.',
          outlineSummary: [
            'Intro : persistance des pratiques superstitieuses malgré la modernité.',
            'I. Causes : peur de l’inconnu, analphabétisme, isolement affectif (Lalla Zoubida, Lalla Aïcha).',
            'II. Conséquences : dépenses inutiles, dépendance morale, retards de soins.',
            'III. Solutions : éducation scientifique, accès à la santé, écoute familiale et esprit critique.',
          ],
        },
      },
      {
        id: 'concessif',
        label: 'Plan concessif',
        whenToUse: 'Pour défendre une opinion forte tout en montrant de la nuance grâce à une concession initiale maîtrisée.',
        triggerWords: ['Certes…, mais…', 'Bien que…', 'Défendez votre point de vue en nuançant…'],
        steps: [
          {
            phase: '1. Introduction',
            objective: 'Poser le sujet et annoncer qu’on reconnaîtra un aspect valable avant de défendre fermement sa thèse.',
            durationHint: '4 lignes',
            elements: [
              'Contexte général et question centrale.',
              'Annonce de la concession suivie de la thèse principale.',
            ],
            modelStarters: [
              'Bien qu’il soit courant d’affirmer que [...], cette idée mérite d’être sérieusement nuancée.',
            ],
          },
          {
            phase: '2. Axe I : La concession (« Certes… »)',
            objective: 'Accorder brièvement et honnêtement ce qu’il y a de vrai dans la thèse adverse.',
            durationHint: '5 à 6 lignes',
            elements: [
              '1 ou 2 arguments adverses reconnus partiellement.',
              'Pivot de bascule très net (« Cependant… », « Toutefois… »).',
            ],
            modelStarters: [
              'Certes, on ne saurait nier que [...].',
              'Il est vrai que, dans certains cas, [...]. Toutefois, cet argument ne suffit pas à justifier [...].',
            ],
          },
          {
            phase: '3. Axe II : La réfutation & thèse défendue (« Mais… »)',
            objective: 'Démontrer pourquoi votre thèse l’emporte largement avec des arguments solides.',
            durationHint: '9 à 11 lignes',
            elements: [
              'Réfutation directe de la limite précédente.',
              '2 arguments forts + exemple littéraire ou historique probant.',
            ],
            modelStarters: [
              'En réalité, l’argument précédent néglige un point essentiel : [...].',
              'D’une part, [...]. D’autre part, comme l’illustre Victor Hugo dans Le Dernier Jour d’un Condamné, [...].',
            ],
          },
          {
            phase: '4. Conclusion',
            objective: 'Réaffirmer clairement la thèse enrichie par la nuance initiale.',
            durationHint: '3 lignes',
            elements: [
              'Synthèse rapide rappelant la limite de la concession.',
              'Ouverture brève.',
            ],
            modelStarters: [
              'Ainsi, même si [...] peut parfois sembler convaincant, il demeure incontestable que [...].',
            ],
          },
        ],
        workedExample: {
          novelId: 'dernier-jour',
          subject: 'Certains jugent que les sanctions extrêmes sont indispensables pour dissuader les criminels. Réfutez ce point de vue en commençant par une concession.',
          thesisHint: 'Reconnaître le besoin légitime de sécurité et de justice, tout en démontrant l’inefficacité et l’inhumanité de la peine capitale.',
          outlineSummary: [
            'Intro : la justice doit protéger la société, mais à quel prix ?',
            'I. Concession : besoin légitime de punir sévèrement et de rassurer les victimes.',
            'II. Réfutation : caractère irréversible (erreur judiciaire), absence d’effet dissuasif, torture morale décrite par Hugo.',
            'III. Conclusion : une justice ferme mais humaine vaut mieux qu’une vengeance d’État.',
          ],
        },
      },
    ],
  },
  {
    id: 'argumentatif',
    shortTitle: 'Texte argumentatif',
    title: 'Le Texte argumentatif (Plan simple / thématique)',
    subtitle: 'Exprimer et défendre clairement une prise de position personnelle à l’aide d’arguments classés et d’exemples probants.',
    goal: 'Convaincre le lecteur en développant une seule thèse assumée du début à la fin, appuyée sur 3 arguments progressifs et structurés.',
    officialWeightNote: 'Exigé lorsque l’énoncé demande explicitement : « Rédigez un texte argumentatif dans lequel vous exprimez votre point de vue… ».',
    toneAndRegister: 'Registre courant à soutenu · Implication maîtrisée (« je pense que », « à mon avis », « selon moi ») sans familiarité ni excès émotionnel.',
    recommendedLength: '200 à 300 mots (env. 15 à 22 lignes).',
    keySuccessRules: [
      'Formuler sa thèse dès la fin de l’introduction et ne jamais se contredire dans le développement.',
      'Ordonner les 3 arguments par force croissante : du plus évident au plus décisif.',
      'Structurer chaque paragraphe selon la formule : [Connecteur + Idée] → [Explication] → [Exemple concret].',
      'Soigner le lexique évaluatif et les verbes d’opinion variés pour valoriser la note de langue (5 pts).',
    ],
    variants: [
      {
        id: 'simple-progressif',
        label: 'Plan simple progressif',
        whenToUse: 'Quand vous défendez clairement une opinion (favorable ou défavorable) en accumulant 3 arguments solides.',
        triggerWords: ['Exprimez votre point de vue', 'Justifiez votre opinion', 'Rédigez un texte argumentatif pour…', 'Expliquez pourquoi vous approuvez / refusez…'],
        steps: [
          {
            phase: '1. Introduction (Thèse annoncée)',
            objective: 'Situer brièvement le thème et énoncer nettement votre position.',
            durationHint: '3 à 4 lignes',
            elements: [
              'Phrase d’accroche courte sur l’actualité ou l’expérience humaine.',
              'Reformulation du sujet.',
              'Prise de position claire (thèse personnelle).',
            ],
            modelStarters: [
              'La question de [...] occupe aujourd’hui une place centrale dans notre quotidien.',
              'Pour ma part, je suis fermement convaincu que [...], pour plusieurs raisons essentielles.',
            ],
          },
          {
            phase: '2. Paragraphe 1 — Argument pragmatique / concret',
            objective: 'Présenter un premier argument simple, immédiatement compréhensible par le lecteur.',
            durationHint: '4 à 5 lignes',
            elements: [
              'Connecteur d’ouverture (D’abord / En premier lieu).',
              'Idée + courte explication de cause à effet.',
              'Exemple tiré de la vie quotidienne ou scolaire.',
            ],
            modelStarters: [
              'Tout d’abord, il est indéniable que [...].',
              'En effet, lorsque [...], on constate concrètement que [...].',
            ],
          },
          {
            phase: '3. Paragraphe 2 — Argument moral ou psychologique',
            objective: 'Approfondir la réflexion sur le bien-être, la dignité ou les relations humaines.',
            durationHint: '5 à 6 lignes',
            elements: [
              'Connecteur d’addition (De plus / Par ailleurs / En outre).',
              'Idée centrée sur l’humain, les émotions ou l’équilibre familial.',
              'Exemple précis emprunté à l’un des 3 romans étudiés.',
            ],
            modelStarters: [
              'Par ailleurs, sur le plan humain et moral, [...] permet de [...].',
              'À titre d’illustration, dans [...], le personnage de [...] prouve que [...].',
            ],
            literaryTip: 'Ex. : la solidarité de voisinage à Dar Chouafa dans La Boîte à Merveilles (Lalla Zoubida soutenant Lalla Aïcha).',
          },
          {
            phase: '4. Paragraphe 3 — Argument majeur (société / avenir)',
            objective: 'Porter le coup décisif avec l’argument le plus fort ou une brève anticipation d’objection.',
            durationHint: '5 à 6 lignes',
            elements: [
              'Connecteur de gradation (Enfin / Surtout / Qui plus est).',
              'Réponse rapide à une critique possible (« même si certains… »).',
              'Conséquence positive durable pour la société.',
            ],
            modelStarters: [
              'Enfin, et c’est là l’argument le plus déterminant, [...].',
              'Même si d’aucuns craignent que [...], l’expérience démontre au contraire que [...].',
            ],
          },
          {
            phase: '5. Conclusion',
            objective: 'Réaffirmer la thèse en une formule mémorable et ouvrir légèrement.',
            durationHint: '2 à 3 lignes',
            elements: [
              'Reformulation synthétique de votre position.',
              'Ouverture sobre sous forme de souhait ou de question.',
            ],
            modelStarters: [
              'En conclusion, il apparaît incontestable que [...].',
              'À nous donc de cultiver [...] afin de préparer une société plus [...].',
            ],
          },
        ],
        workedExample: {
          novelId: 'boite-merveilles',
          subject: 'La solidarité entre voisins a-t-elle encore un rôle essentiel dans la société marocaine moderne ? Rédigez un texte argumentatif pour défendre votre point de vue.',
          thesisHint: 'Défendre la solidarité de voisinage comme rempart contre la solitude et pilier du vivre-ensemble.',
          outlineSummary: [
            'Intro : évolution urbaine rapide → thèse : la solidarité de voisinage reste indispensable.',
            'Arg. 1 (pratique) : entraide immédiate face aux imprévus du quotidien.',
            'Arg. 2 (psychologique) : lutte contre l’isolement (référence à Dar Chouafa et au soutien envers Lalla Aïcha).',
            'Arg. 3 (social) : transmission des valeurs de respect et cohésion des quartiers.',
            'Conclusion : préserver l’entraide sans renoncer à la discrétion et au respect de la vie privée.',
          ],
        },
      },
      {
        id: 'comparatif',
        label: 'Plan comparatif',
        whenToUse: 'Quand le sujet met face à face deux choix, deux époques ou deux modes de vie (tradition / modernité, dialogue / autorité).',
        triggerWords: ['Préférez-vous… ou… ?', 'Comparez…', 'Entre […] et […], que choisissez-vous ?'],
        steps: [
          {
            phase: '1. Introduction',
            objective: 'Présenter les deux options en présence et annoncer votre choix argumenté.',
            durationHint: '3 à 4 lignes',
            elements: [
              'Constat de la coexistence des deux approches.',
              'Question directe et choix clair (ou complémentarité).',
            ],
            modelStarters: [
              'Aujourd’hui encore, de nombreuses familles hésitent entre [...] et [...].',
              'Si chacune de ces deux approches comporte des atouts, j’estime personnellement que [...].',
            ],
          },
          {
            phase: '2. Axe I : Forces et limites de l’option A',
            objective: 'Examiner honnêtement la première option avant de marquer sa réserve.',
            durationHint: '6 lignes',
            elements: [
              'Ce qu’elle apporte de positif.',
              'Pourquoi elle s’avère insuffisante seule.',
            ],
            modelStarters: [
              'D’un côté, [...] séduit par [...], mais montre vite ses limites lorsque [...].',
            ],
          },
          {
            phase: '3. Axe II : Supériorité de l’option B',
            objective: 'Mettre en valeur l’option choisie à l’aide de 2 arguments comparatifs précis.',
            durationHint: '7 lignes',
            elements: [
              'Comparaison point par point (« alors que… », « tandis que… »).',
              'Exemple littéraire ou social concret.',
            ],
            modelStarters: [
              'D’un autre côté, [...] offre une réponse nettement plus juste, car alors que [...], elle favorise [...].',
            ],
          },
          {
            phase: '4. Conclusion',
            objective: 'Confirmer votre préférence et souligner la leçon à retenir.',
            durationHint: '3 lignes',
            elements: [
              'Bilan comparatif en une phrase claire.',
              'Ouverture.',
            ],
            modelStarters: [
              'En définitive, choisir [...] revient à privilégier [...] sur [...].',
            ],
          },
        ],
        workedExample: {
          novelId: 'antigone',
          subject: 'Dans l’éducation des jeunes, préférez-vous une autorité stricte ou le dialogue et la confiance ? Rédigez un texte argumentatif.',
          thesisHint: 'Privilégier le dialogue ferme et bienveillant face à l’autorité rigide qui mène souvent à la révolte.',
          outlineSummary: [
            'Intro : deux modèles éducatifs qui s’opposent souvent.',
            'I. Limites de l’autorité absolue (frustration, rupture illustrée par le conflit Créon / Antigone).',
            'II. Bienfaits du dialogue (responsabilisation, confiance, écoute mutuelle).',
            'Conclusion : combiner repères clairs et parole libre.',
          ],
        },
      },
    ],
  },
  {
    id: 'plaidoyer',
    shortTitle: 'Plaidoyer',
    title: 'Le Plaidoyer (défendre une cause avec force)',
    subtitle: 'Prendre résolument la défense d’une personne, d’une valeur ou d’une cause juste, sur le modèle engagé de Victor Hugo.',
    goal: 'Persuader ET émouvoir le destinataire afin de le rallier à une cause (ou d’obtenir une décision juste), en alliant rigueur logique et force oratoire.',
    officialWeightNote: 'Format très fréquent autour du Dernier Jour d’un Condamné : « Rédigez un plaidoyer en faveur de… » (abolition de la peine de mort, droit à l’éducation, protection de l’enfance, dignité humaine).',
    toneAndRegister: 'Registres pathétique, oratoire et parfois polémique · Énonciation engagée (« je », « nous » inclusif, interpellation directe « vous » / « Messieurs les juges » / « chers lecteurs »).',
    recommendedLength: '220 à 320 mots (env. 18 à 25 lignes).',
    keySuccessRules: [
      'Identifier clairement le destinataire (jury, autorités, lecteurs, opinion publique) et l’interpeller dès l’ouverture.',
      'Mêler les deux ressorts de la persuasion : convaincre par la raison (faits, logique) ET émouvoir par le cœur (exemples humains, lexique de la souffrance ou de la dignité).',
      'Insérer des procédés oratoires maîtrisés : questions rhétoriques, anaphores courtes, gradation, antithèse, sans tomber dans l’exagération.',
      'Réfuter brièvement le principal argument adverse pour renforcer votre crédibilité morale.',
      'Terminer par une péroraison mémorable (appel clair à la conscience ou à l’action).',
    ],
    comparisonHeaders: ['Plaidoyer (défendre)', 'Réquisitoire (accuser)'],
    comparisonRows: [
      {
        criterion: 'Objectif principal',
        left: 'Défendre une cause, une personne ou un droit menacé.',
        right: 'Dénoncer un fléau, une injustice ou condamner un comportement.',
      },
      {
        criterion: 'Lexique dominant',
        left: 'Mélioratif (dignité, espoir, justice, humanité, liberté).',
        right: 'Péjoratif (scandale, cruauté, barbarie, égoïsme, mépris).',
      },
      {
        criterion: 'Chute (péroraison)',
        left: 'Appel à protéger, soutenir, accorder ou réhabiliter.',
        right: 'Appel à abolir, sanctionner ou mettre fin immédiatement.',
      },
      {
        criterion: 'Lien avec le programme',
        left: 'Plaidoyer pour le droit à la vie (Hugo) ou la liberté morale (Antigone).',
        right: 'Réquisitoire contre la peine de mort (Hugo) ou la superstition (Sefrioui).',
      },
    ],
    variants: [
      {
        id: 'plaidoyer-classique',
        label: 'Structure oratoire complète',
        whenToUse: 'Pour tout sujet demandant de rédiger un plaidoyer, une lettre ouverte engagée ou une tribune en faveur d’une cause.',
        triggerWords: ['Rédigez un plaidoyer pour…', 'Défendez la cause de…', 'Prenez la défense de…', 'Convainquez un jury / les lecteurs…'],
        steps: [
          {
            phase: '1. Exorde (Accroche & présentation de la cause)',
            objective: 'Capter immédiatement l’attention du destinataire et annoncer votre engagement sans détour.',
            durationHint: '3 à 4 lignes',
            elements: [
              'Interpellation / apostrophe adaptée (Mesdames et Messieurs, Chers citoyens, Monsieur le Directeur…).',
              'Image frappante ou question rhétorique qui réveille la conscience.',
              'Annonce explicite de la cause défendue.',
            ],
            modelStarters: [
              'Mesdames et Messieurs, pouvons-nous détourner le regard plus longtemps face à [...] ?',
              'Aujourd’hui, je prends la parole pour défendre une cause qui nous concerne tous : [...].',
              'Il est temps d’ouvrir les yeux : derrière les chiffres et les discours, ce sont des vies humaines qui attendent notre justice.',
            ],
          },
          {
            phase: '2. Argument de raison (Faits & logique)',
            objective: 'Montrer objectivement que votre cause est fondée, juste et bénéfique pour tous.',
            durationHint: '4 à 5 lignes',
            elements: [
              'Un constat rationnel, juridique, éducatif ou social incontestable.',
              'Une conséquence logique claire si la cause est soutenue.',
            ],
            modelStarters: [
              'Avant tout, la raison elle-même nous commande d’agir. En effet, [...].',
              'Aucune société civilisée ne peut prétendre au progrès tant que [...].',
            ],
          },
          {
            phase: '3. Argument pathétique & moral (Cœur & dignité)',
            objective: 'Toucher la sensibilité du lecteur en rendant visible la réalité humaine concrète.',
            durationHint: '5 à 6 lignes',
            elements: [
              'Scène concrète ou destin individuel (ex. : la petite Marie dans Le Dernier Jour d’un Condamné).',
              'Figures de style maîtrisées : anaphore, gradation ou antithèse.',
            ],
            modelStarters: [
              'Mais au-delà des principes, pensez à [...]. Comment ne pas être bouleversé par [...] ?',
              'Comme l’écrivait déjà Victor Hugo pour dénoncer l’inhumanité du supplice, [...].',
            ],
            literaryTip: 'Dans Le Dernier Jour d’un Condamné (chap. 43), la visite de Marie qui ne reconnaît plus son père est un modèle d’argument pathétique.',
          },
          {
            phase: '4. Réfutation brève (Anticiper l’objection)',
            objective: 'Désamorcer le contre-argument majeur de vos opposants avec calme et fermeté.',
            durationHint: '4 lignes',
            elements: [
              'Rappeler honnêtement l’objection adverse (« On m’objectera peut-être que… »).',
              'La démonter par une réponse morale ou factuelle décisive.',
            ],
            modelStarters: [
              'On m’objectera sans doute que [...]. Certes, cette crainte peut se comprendre ; pourtant, [...].',
              'Répondre à la violence par la violence, est-ce vraiment rendre justice ?',
            ],
          },
          {
            phase: '5. Péroraison (Appel final solennel)',
            objective: 'Conclure avec énergie par un appel direct à l’action ou au vote en faveur de la cause.',
            durationHint: '3 à 4 lignes',
            elements: [
              'Utilisation du « nous » inclusif pour impliquer le lecteur.',
              'Impératif mesuré ou anaphore finale (« Défendons… », « Choisissons… »).',
              'Formule de clôture nette et digne.',
            ],
            modelStarters: [
              'C’est pourquoi je vous en conjure : choisissons la dignité plutôt que l’indifférence.',
              'Protéger [...], ce n’est pas un luxe ; c’est le devoir le plus élémentaire de notre humanité.',
            ],
          },
        ],
        workedExample: {
          novelId: 'dernier-jour',
          subject: 'À l’occasion d’un débat au lycée, rédigez un plaidoyer en faveur de l’abolition de la peine de mort en vous inspirant de Victor Hugo.',
          thesisHint: 'Défendre l’inviolabilité de la vie humaine et promouvoir une justice ferme qui punit sans tuer.',
          outlineSummary: [
            'Exorde : interpellation du jury + question rhétorique sur la légitimité de tuer au nom de la loi.',
            'Arg. de raison : le risque irréversible d’erreur judiciaire et l’absence d’effet dissuasif prouvé.',
            'Arg. pathétique : la torture morale du condamné et la souffrance des innocents (sa fille Marie).',
            'Réfutation : la prison à perpétuité protège déjà la société sans abaisser la justice à la vengeance.',
            'Péroraison : appel solennel à choisir la justice humaine et éclairée.',
          ],
        },
      },
    ],
  },
];

export const CONNECTORS_BANK: ConnectorGroup[] = [
  {
    category: 'Introduire & annoncer',
    purpose: 'Ouvrir l’introduction ou lancer le premier axe.',
    items: ['D’abord', 'En premier lieu', 'Tout d’abord', 'Il convient d’examiner', 'Dans un premier temps', 'Avant tout'],
  },
  {
    category: 'Ajouter & renforcer',
    purpose: 'Enchaîner un nouvel argument plus fort que le précédent.',
    items: ['De plus', 'Par ailleurs', 'En outre', 'Qui plus est', 'Non seulement…, mais encore…', 'D’autant plus que'],
  },
  {
    category: 'Illustrer & prouver',
    purpose: 'Introduire un exemple précis ou une référence littéraire.',
    items: ['En effet', 'Ainsi', 'À titre d’illustration', 'Comme en témoigne', 'C’est notamment le cas de', 'Citons à cet égard'],
  },
  {
    category: 'Opposer & concéder',
    purpose: 'Nuancer une thèse, passer à l’antithèse ou réfuter une objection.',
    items: ['Certes…, mais…', 'Bien que (+ subj.)', 'Cependant', 'Néanmoins', 'Toutefois', 'En revanche', 'Au contraire', 'Malgré (+ nom)'],
  },
  {
    category: 'Exprimer la cause / conséquence',
    purpose: 'Construire un raisonnement logique rigoureux.',
    items: ['Car', 'Puisque', 'Étant donné que', 'En raison de', 'C’est pourquoi', 'Par conséquent', 'Dès lors', 'De sorte que'],
  },
  {
    category: 'Conclure & appeler (Plaidoyer)',
    purpose: 'Fermer l’essai ou conclure un plaidoyer avec force.',
    items: ['En somme', 'En définitive', 'Au terme de cette analyse', 'Pour ma part', 'Choisissons donc de…', 'Il est temps de…'],
  },
];

export const OPINION_VERBS: Array<{tone: string; verbs: string[]}> = [
  {
    tone: 'Exprimer une opinion',
    verbs: ['estimer que', 'considérer que', 'juger que', 'soutenir que', 'affirmer que', 'être convaincu que'],
  },
  {
    tone: 'Nuancer & concéder',
    verbs: ['reconnaître que', 'admettre que', 'nuancer', 'concéder que', 'il semble que (+ subj.)', 'sans doute'],
  },
  {
    tone: 'Réfuter & défendre (Plaidoyer)',
    verbs: ['contester', 'démentir', 's’opposer à', 'plaider en faveur de', 'revendiquer', 'dénoncer avec force'],
  },
];

export const SAMPLE_TOPICS_BY_TYPE: SampleWritingTopic[] = [
  {
    id: 'st-diss-1',
    format: 'dissertation',
    novelId: 'antigone',
    planLabel: 'Plan dialectique',
    subject: 'Le bonheur réside-t-il dans l’acceptation d’une vie ordinaire ou dans la fidélité absolue à ses idéaux ?',
    problematic: 'Vaut-il mieux accepter des compromis pour vivre paisiblement ou rester intransigeant au risque de tout perdre ?',
    introduction: 'La quête du bonheur anime tout être humain, mais chacun en conçoit les conditions différemment. Alors que certains prônent la sagesse du compromis, d’autres valorisent la fidélité totale à ses idéaux. Dès lors, le bonheur véritable exige-t-il la tranquillité ou l’exigence morale ?',
    bodyParts: [
      {
        heading: 'I. Le bonheur par l’acceptation et la mesure',
        arguments: [
          'La vie quotidienne offre des joies simples et accessibles (famille, stabilité, paix intérieure).',
          'Refuser tout compromis engendre l’isolement, le conflit permanent et parfois la tragédie.',
        ],
        novelExample: 'Dans Antigone, Créon et Ismène défendent le droit à une existence ordinaire et paisible.',
      },
      {
        heading: 'II. Le bonheur comme fidélité à soi-même',
        arguments: [
          'Une vie confortable mais dépourvue de sens ou marquée par la lâcheté peut devenir insupportable.',
          'Défendre ses convictions forge la dignité et la fierté intérieure.',
        ],
        novelExample: 'Antigone refuse le bonheur « médiocre » promis par Créon et choisit de mourir fidèle à son frère.',
      },
    ],
    conclusion: 'Le bonheur le plus durable semble résider dans un équilibre : savourer la vie réelle tout en refusant les compromissions qui détruisent notre dignité.',
    rubricFocus: 'Valorise la transition nuancée entre les deux visions et l’opposition précise Créon / Antigone.',
  },
  {
    id: 'st-diss-2',
    format: 'dissertation',
    novelId: 'boite-merveilles',
    planLabel: 'Plan analytique',
    subject: 'L’isolement des enfants peut-il nuire à leur épanouissement ? Analysez les causes, les effets et les solutions.',
    problematic: 'Pourquoi certains enfants se réfugient-ils dans la solitude, quelles en sont les conséquences et comment les accompagner ?',
    introduction: 'L’enfance est souvent associée aux jeux collectifs et à la découverte du monde. Pourtant, certains enfants vivent repliés sur eux-mêmes. Quelles sont les causes de cet isolement, quels risques comporte-t-il et comment aider ces jeunes à s’ouvrir ?',
    bodyParts: [
      {
        heading: 'I. Causes de l’isolement',
        arguments: [
          'Absence de camarades du même âge, timidité ou environnement familial trop fermé.',
          'Goût prononcé pour la rêverie ou incompréhension des adultes.',
        ],
        novelExample: 'Sidi Mohammed se sent différent des autres enfants du quartier et se réfugie dans sa Boîte à Merveilles.',
      },
      {
        heading: 'II. Conséquences',
        arguments: [
          'Sensation de mélancolie, difficulté à communiquer et peur excessive du monde extérieur.',
          'Mais aussi développement remarquable de l’imagination et de la sensibilité artistique.',
        ],
        novelExample: 'Les objets ordinaires de la boîte deviennent pour le narrateur un univers poétique protecteur.',
      },
      {
        heading: 'III. Solutions',
        arguments: [
          'Favoriser les activités culturelles, sportives et le dialogue bienveillant à la maison et à l’école.',
          'Valoriser la créativité de l’enfant sans le forcer brutalement.',
        ],
        novelExample: 'Un accompagnement équilibré permettrait à Sidi Mohammed de relier son imagination aux autres.',
      },
    ],
    conclusion: 'Si un temps de solitude nourrit la créativité, un accompagnement attentif est indispensable pour que l’enfant s’épanouisse pleinement parmi ses pairs.',
    rubricFocus: 'Clarté des 3 étapes (causes, effets, solutions) et exemples précis sans résumer tout le roman.',
  },
  {
    id: 'st-diss-3',
    format: 'dissertation',
    novelId: 'dernier-jour',
    planLabel: 'Plan concessif',
    subject: 'Certains estiment que la littérature n’est qu’un divertissement inutile face aux vrais problèmes. Réfutez cette opinion.',
    problematic: 'La littérature se limite-t-elle à distraire ou joue-t-elle un rôle décisif dans l’éveil des consciences ?',
    introduction: 'À l’ère des écrans et de la rentabilité immédiate, la lecture littéraire est parfois jugée secondaire. Pourtant, nombre d’œuvres majeures ont transformé la société. Dans quelle mesure la littérature dépasse-t-elle le simple divertissement ?',
    bodyParts: [
      {
        heading: 'I. Concession : le plaisir et l’évasion',
        arguments: [
          'Il est vrai qu’un roman offre d’abord détente, émotion et évasion loin du quotidien.',
        ],
        novelExample: 'La Boîte à Merveilles fait voyager le lecteur dans le Fès traditionnel des années 1920.',
      },
      {
        heading: 'II. Réfutation : une école de conscience et d’engagement',
        arguments: [
          'La littérature développe l’empathie en nous faisant vivre l’injustice de l’intérieur.',
          'Elle sert de tribune contre l’oppression et éclaire le débat citoyen.',
        ],
        novelExample: 'Le Dernier Jour d’un Condamné a marqué l’histoire du débat sur l’abolition de la peine capitale en France.',
      },
    ],
    conclusion: 'Loin d’être inutile, la littérature éclaire nos consciences : elle divertit pour mieux nous apprendre à réfléchir et à rester humains.',
    rubricFocus: 'Bascule nette entre la concession initiale et la réfutation appuyée sur Hugo.',
  },
  {
    id: 'st-arg-1',
    format: 'argumentatif',
    novelId: 'boite-merveilles',
    planLabel: 'Plan simple progressif',
    subject: 'Pensez-vous que la tradition et la modernité puissent coexister harmonieusement au Maroc ? Défendez votre point de vue.',
    problematic: 'Comment concilier respect du patrimoine culturel et ouverture au progrès ?',
    introduction: 'Au Maroc, les mutations contemporaines bousculent parfois les repères anciens. À mon sens, tradition et modernité ne sont pas ennemies : elles peuvent et doivent coexister harmonieusement pour enrichir notre société.',
    bodyParts: [
      {
        heading: 'Arg. 1 — Identité et mémoire',
        arguments: ['Les traditions préservent les valeurs d’hospitalité, de famille et de mémoire collective.'],
        novelExample: 'Les fêtes comme Achoura et le savoir-faire artisanal décrits par Ahmed Sefrioui forgent une identité vivante.',
      },
      {
        heading: 'Arg. 2 — Progrès et esprit critique',
        arguments: ['La modernité apporte éducation, sciences, droits et liberté de choix individuelle.'],
        novelExample: 'Elle permet notamment de dépasser les superstitions néfastes évoquées autour des voyantes.',
      },
      {
        heading: 'Arg. 3 — Complémentarité féconde',
        arguments: ['Associer racines et innovation crée des citoyens ouverts, équilibrés et créatifs.'],
        novelExample: 'Les arts, l’architecture et la littérature marocaine francophone illustrent cette alliance réussie.',
      },
    ],
    conclusion: 'En somme, choisir ce qui élève dans l’héritage tout en accueillant les avancées modernes constitue la voie la plus juste pour notre avenir.',
    rubricFocus: 'Progression claire des arguments et connecteurs logiques variés.',
  },
  {
    id: 'st-arg-2',
    format: 'argumentatif',
    novelId: 'antigone',
    planLabel: 'Plan comparatif',
    subject: 'Face à un désaccord majeur avec un adulte, vaut-il mieux garder le silence par respect ou exprimer calmement son désaccord ?',
    problematic: 'Le vrai respect consiste-t-il à se taire ou à dialoguer honnêtement ?',
    introduction: 'Entre générations, les désaccords sont inévitables. Même si le silence peut sembler plus prudent, je considère qu’exprimer son avis avec calme et respect est nettement préférable.',
    bodyParts: [
      {
        heading: 'I. Limites du silence forcé',
        arguments: ['Le silence étouffe le malentendu au lieu de le résoudre et nourrit le ressentiment.'],
        novelExample: 'L’incapacité de dialogue véritable entre Antigone et Créon enferme chaque personnage dans sa position.',
      },
      {
        heading: 'II. Supériorité du dialogue respectueux',
        arguments: ['La parole posée permet de comprendre les craintes de l’autre et de trouver des compromis durables.'],
        novelExample: 'Écouter avant de répondre renforce la confiance mutuelle au sein de la famille.',
      },
    ],
    conclusion: 'Oser dire sa vérité avec tact et écoute est la marque d’un respect mature et constructif.',
    rubricFocus: 'Emploi efficace des connecteurs de comparaison (alors que, tandis que, en revanche).',
  },
  {
    id: 'st-arg-3',
    format: 'argumentatif',
    novelId: 'dernier-jour',
    planLabel: 'Plan simple progressif',
    subject: 'Estimez-vous que l’école a pour rôle d’éduquer à la citoyenneté et aux droits humains ? Argumentez.',
    problematic: 'L’école doit-elle se contenter d’enseigner des savoirs académiques ou former aussi des consciences citoyennes ?',
    introduction: 'La réussite scolaire ne se mesure pas seulement aux notes d’examen. Je suis convaincu que l’école doit également éduquer les élèves à la citoyenneté et au respect de la dignité humaine.',
    bodyParts: [
      {
        heading: 'Arg. 1 — Prévention de la violence',
        arguments: ['Apprendre le débat et la tolérance réduit le harcèlement et les conflits quotidiens.'],
        novelExample: 'Les ateliers d’argumentation forment à convaincre par les idées plutôt que par la force.',
      },
      {
        heading: 'Arg. 2 — Compréhension de la justice',
        arguments: ['Étudier des textes engagés aide les jeunes à réfléchir au sens des lois et des sanctions.'],
        novelExample: 'La lecture de Victor Hugo développe l’esprit critique face aux injustices historiques et actuelles.',
      },
      {
        heading: 'Arg. 3 — Avenir démocratique',
        arguments: ['Une société solidaire a besoin de citoyens informés, responsables et empathiques.'],
        novelExample: 'L’engagement associatif et le bénévolat prolongent naturellement ces apprentissages.',
      },
    ],
    conclusion: 'Former à la fois des esprits instruits et des cœurs justes demeure la plus noble mission de l’éducation.',
    rubricFocus: 'Thèse constante, vocabulaire soutenu et chute concise.',
  },
  {
    id: 'st-plaid-1',
    format: 'plaidoyer',
    novelId: 'dernier-jour',
    planLabel: 'Structure oratoire complète',
    subject: 'Rédigez un plaidoyer en faveur du droit à une seconde chance et de la réinsertion des détenus.',
    problematic: 'Comment défendre l’idée qu’un condamné reste un être humain capable d’évolution ?',
    introduction: 'Mesdames et Messieurs, devons-nous définir définitivement un être humain par sa pire erreur ? Aujourd’hui, je prends la parole pour défendre le droit à la réinsertion et à une seconde chance.',
    bodyParts: [
      {
        heading: 'Exorde & Argument de raison',
        arguments: ['Une prison qui n’éduque pas prépare la récidive ; la formation et le travail réduisent au contraire la criminalité.'],
        novelExample: 'La justice moderne vise la protection durable de la société, pas seulement le châtiment.',
      },
      {
        heading: 'Argument pathétique & Réfutation',
        arguments: ['Derrière les barreaux, il y a des familles et des enfants innocents qui souffrent.', 'Réfuter : « accorder une seconde chance n’est pas oublier la victime, c’est construire l’avenir ».'],
        novelExample: 'Dans Le Dernier Jour d’un Condamné, l’isolement total et la condamnation sans appel brisent l’homme comme sa fille Marie.',
      },
    ],
    conclusion: 'Péroraison : Choisissons une justice ferme mais éclairée ! Investir dans l’éducation et la réinsertion, c’est parier sur la sécurité et sur la dignité de notre humanité.',
    rubricFocus: 'Interpellation directe, alliance raison + émotion, réfutation brève et péroraison forte.',
  },
  {
    id: 'st-plaid-2',
    format: 'plaidoyer',
    novelId: 'boite-merveilles',
    planLabel: 'Structure oratoire complète',
    subject: 'Rédigez un plaidoyer adressé aux parents pour défendre l’accès égal des filles et des garçons à l’éducation.',
    problematic: 'Comment convaincre et émouvoir en faveur de la scolarisation universelle des filles ?',
    introduction: 'Chers parents, chers concitoyens, comment une nation peut-elle avancer durablement si elle prive la moitié de ses enfants du savoir ? Je plaide aujourd’hui pour le droit absolu de chaque fille à s’instruire.',
    bodyParts: [
      {
        heading: 'Argument de raison',
        arguments: ['Une femme instruite améliore la santé, l’éducation et l’autonomie économique de toute sa famille.'],
        novelExample: 'L’instruction libère de la dépendance et des croyances aveugles qui enfermaient les femmes de Dar Chouafa.',
      },
      {
        heading: 'Argument moral & Réfutation',
        arguments: ['Refuser l’école à une jeune fille, c’est éteindre ses talents et briser ses rêves.', 'Réfuter : la scolarisation ne menace ni les valeurs familiales ni la tradition, elle les fortifie.'],
        novelExample: 'Chaque cahier ouvert est un rempart contre la précarité et l’injustice.',
      },
    ],
    conclusion: 'Péroraison : Offrons à nos filles les mêmes bancs, les mêmes livres et les mêmes ambitions qu’à nos fils. L’avenir du Maroc se construit grâce à eux tous.',
    rubricFocus: 'Registre oratoire digne, lexique mélioratif et conclusion impérative mesurée.',
  },
  {
    id: 'st-plaid-3',
    format: 'plaidoyer',
    novelId: 'antigone',
    planLabel: 'Structure oratoire complète',
    subject: 'Rédigez un plaidoyer en faveur de la liberté de conscience et du respect des jeunes générations.',
    problematic: 'Pourquoi la société doit-elle écouter et respecter la voix des jeunes ?',
    introduction: 'Mesdames et Messieurs, trop souvent la jeunesse est jugée excessive avant même d’être écoutée. Je veux aujourd’hui défendre la liberté de conscience et la place légitime des jeunes dans le débat public.',
    bodyParts: [
      {
        heading: 'Argument moral & littéraire',
        arguments: ['La jeunesse porte une exigence de justice indispensable pour éviter l’indifférence des sociétés installées.'],
        novelExample: 'Comme Antigone face à Créon, les jeunes rappellent parfois aux adultes la valeur des principes essentiels.',
      },
      {
        heading: 'Réfutation & Argument rationnel',
        arguments: ['Certes, l’expérience des aînés est précieuse ; toutefois, écouter la jeunesse ne détruit pas l’ordre : cela rend les décisions plus justes.'],
        novelExample: 'Le dialogue intergénérationnel transforme l’énergie rebelle en force citoyenne positive.',
      },
    ],
    conclusion: 'Péroraison : Accordons aux jeunes la confiance et la parole qu’ils méritent. Écouter leur conscience, c’est préparer un monde plus lucide et plus libre.',
    rubricFocus: 'Équilibre entre ton engagé, nuance respectueuse et référence pertinente à Antigone.',
  },
];

export const SELF_CHECK_ITEMS: SelfCheckItem[] = [
  {
    id: 'chk-conf-1',
    domain: 'discours',
    criterionLabel: 'Conformité (2 pts)',
    points: 1,
    question: 'Mon texte répond exactement au sujet posé et respecte le genre demandé (dissertation / argumentatif / plaidoyer).',
  },
  {
    id: 'chk-conf-2',
    domain: 'discours',
    criterionLabel: 'Conformité (2 pts)',
    points: 1,
    question: 'La longueur demandée est respectée (environ 15 à 28 lignes, sans simple résumé du roman).',
  },
  {
    id: 'chk-coh-1',
    domain: 'discours',
    criterionLabel: 'Cohérence (2 pts)',
    points: 1,
    question: 'Ma thèse est claire et mes 2 à 3 arguments sont expliqués puis illustrés par des exemples précis (dont une œuvre si pertinent).',
  },
  {
    id: 'chk-coh-2',
    domain: 'discours',
    criterionLabel: 'Cohérence (2 pts)',
    points: 1,
    question: 'Mes connecteurs logiques sont variés et employés sans contresens.',
  },
  {
    id: 'chk-str-1',
    domain: 'discours',
    criterionLabel: 'Structure (1 pt)',
    points: 1,
    question: 'Introduction, paragraphes du développement (avec alinéas) et conclusion sont nettement séparés.',
  },
  {
    id: 'chk-syn-1',
    domain: 'langue',
    criterionLabel: 'Syntaxe (2 pts)',
    points: 2,
    question: 'Mes phrases sont claires, correctement construites, et les modes / temps verbaux (subjonctif, concordance) sont justes.',
  },
  {
    id: 'chk-voc-1',
    domain: 'langue',
    criterionLabel: 'Vocabulaire (1 pt)',
    points: 1,
    question: 'Mon lexique est précis, sans termes familiers ni répétitions lourdes (« faire », « dire », « truc »).',
  },
  {
    id: 'chk-ort-1',
    domain: 'langue',
    criterionLabel: 'Orthographe (1 pt)',
    points: 1,
    question: 'J’ai relu les accords sujet-verbe, participes passés (-é / -er) et homophones (a/à, son/sont, ces/ses, et/est).',
  },
  {
    id: 'chk-pon-1',
    domain: 'langue',
    criterionLabel: 'Ponctuation (1 pt)',
    points: 1,
    question: 'Chaque phrase possède sa majuscule et sa ponctuation finale ; les citations sont entre guillemets « ... ».',
  },
];
