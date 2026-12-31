import {NOVELS} from './novels';
import type {NovelId} from '../types';

export type FlashcardCategory = 'personnages' | 'citations' | 'figures';

export interface FlashcardDetail {
  label: string;
  value: string;
}

export interface FlashcardItem {
  id: string;
  novelId: NovelId;
  category: FlashcardCategory;
  tag: string;
  frontPrompt: string;
  frontMain: string;
  frontSub?: string;
  backTitle: string;
  backSubtitle?: string;
  backDetails: FlashcardDetail[];
  arabic?: string;
  english?: string;
  glossaryKey?: string;
}

export const FLASHCARD_CATEGORY_META: Record<
  FlashcardCategory,
  {label: string; shortLabel: string; accent: string; badgeClass: string}
> = {
  personnages: {
    label: 'Personnages clés',
    shortLabel: 'Personnages',
    accent: '#1E3A5F',
    badgeClass: 'bg-[#1E3A5F]/10 text-[#1E3A5F] border-[#1E3A5F]/20',
  },
  citations: {
    label: 'Citations essentielles',
    shortLabel: 'Citations',
    accent: '#92400E',
    badgeClass: 'bg-[#92400E]/10 text-[#92400E] border-[#92400E]/20',
  },
  figures: {
    label: 'Figures de style',
    shortLabel: 'Figures',
    accent: '#9A3412',
    badgeClass: 'bg-[#9A3412]/10 text-[#9A3412] border-[#9A3412]/20',
  },
};

const FIGURE_CARDS: FlashcardItem[] = [
  // La Boîte à Merveilles (8 cartes)
  {
    id: 'fig-bm-1',
    novelId: 'boite-merveilles',
    category: 'figures',
    tag: 'Chapitre I · Dar Chouafa',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: '« Ma Boîte à Merveilles me parlait et partageait mes rêves. »',
    frontSub: 'Sidi Mohammed décrit son coffret d’objets ordinaires.',
    backTitle: 'Personnification',
    backSubtitle: 'Attribuer une action ou un sentiment humain à un objet inanimé.',
    backDetails: [
      {label: 'Effet produit', value: 'Transforme un simple coffret en ami fidèle et souligne la solitude de l’enfant.'},
      {label: 'À l’Examen Régional', value: 'Très fréquente dans les questions sur le rôle de l’imaginaire et du merveilleux.'},
    ],
    arabic: 'التشخيص',
    english: 'Personification',
    glossaryKey: 'personnification',
  },
  {
    id: 'fig-bm-2',
    novelId: 'boite-merveilles',
    category: 'figures',
    tag: 'Chapitre I · Le bain maure',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: 'Le hammam est décrit comme un « enfer » de vapeurs, de cris et de corps ruisselants.',
    frontSub: 'Perception effrayée du jeune narrateur de six ans.',
    backTitle: 'Métaphore',
    backSubtitle: 'Comparaison implicite sans outil de comparaison (comme, tel que).',
    backDetails: [
      {label: 'Effet produit', value: 'Amplifie la terreur, la chaleur étouffante et le chaos ressentis par l’enfant.'},
      {label: 'À l’Examen Régional', value: 'À distinguer de la comparaison (qui utilise un outil explicite).'},
    ],
    arabic: 'الاستعارة',
    english: 'Metaphor',
    glossaryKey: 'metaphore',
  },
  {
    id: 'fig-bm-3',
    novelId: 'boite-merveilles',
    category: 'figures',
    tag: 'Chapitre III · Disparition de Zineb',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: 'Les pleurs de Rahma montent en puissance : inquiétude, cris, lamentations, désespoir total.',
    frontSub: 'Progression de la panique dans la rue puis à Dar Chouafa.',
    backTitle: 'Gradation croissante',
    backSubtitle: 'Succession de termes rangés par intensité croissante.',
    backDetails: [
      {label: 'Effet produit', value: 'Fait sentir la montée de la tension dramatique et crée un registre pathétique.'},
      {label: 'À l’Examen Régional', value: 'Souvent couplée à l’hyperbole dans les scènes de crise familiale.'},
    ],
    arabic: 'التدرج التصاعدي',
    english: 'Gradation / climax',
    glossaryKey: 'gradation',
  },
  {
    id: 'fig-bm-4',
    novelId: 'boite-merveilles',
    category: 'figures',
    tag: 'Chapitre VI · Préparatifs d’Achoura',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: 'Longue liste de tissus brodés, babouches neuves, lanternes colorées, tambours et jouets.',
    frontSub: 'Évocation joyeuse de la Kissaria avant la fête.',
    backTitle: 'Énumération',
    backSubtitle: 'Accumulation de mots de même nature dans une phrase.',
    backDetails: [
      {label: 'Effet produit', value: 'Rend la scène vivante, abondante et renforce la dimension ethnographique de Fès.'},
      {label: 'À l’Examen Régional', value: 'Montre comment le regard de l’enfant s’émerveille devant les couleurs.'},
    ],
    arabic: 'التعداد / التراكم',
    english: 'Enumeration / listing',
  },
  {
    id: 'fig-bm-5',
    novelId: 'boite-merveilles',
    category: 'figures',
    tag: 'Chapitre VII · La nuit de fête',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: '« Les cierges brillaient comme des étoiles dans le ciel du Msid. »',
    frontSub: 'Scène nocturne lumineuse célébrée avec les élèves.',
    backTitle: 'Comparaison',
    backSubtitle: 'Rapprochement de deux éléments à l’aide d’un outil comparatif (« comme »).',
    backDetails: [
      {label: 'Effet produit', value: 'Poétise l’école coranique et transforme un moment religieux en spectacle féerique.'},
      {label: 'Repère', value: 'Comparé : les cierges · Comparant : les étoiles · Outil : comme.'},
    ],
    arabic: 'التشبيه',
    english: 'Simile',
  },
  {
    id: 'fig-bm-6',
    novelId: 'boite-merveilles',
    category: 'figures',
    tag: 'Chapitre VIII · Chagrin de Lalla Aïcha',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: 'Contraste marqué entre la chaleur étouffante de la pièce et la froideur du chagrin de Lalla Aïcha.',
    frontSub: 'Récit de l’humiliation causée par le second mariage de son mari.',
    backTitle: 'Antithèse',
    backSubtitle: 'Rapprochement de deux réalités ou idées opposées dans un même passage.',
    backDetails: [
      {label: 'Effet produit', value: 'Souligne le décalage violent entre le décor extérieur et la détresse morale.'},
      {label: 'À l’Examen Régional', value: 'Permet de justifier facilement une tonalité pathétique.'},
    ],
    arabic: 'الطباق / المقابلة',
    english: 'Antithesis',
    glossaryKey: 'antithese',
  },
  {
    id: 'fig-bm-7',
    novelId: 'boite-merveilles',
    category: 'figures',
    tag: 'Chapitre IX · Ruine de Maâlem Abdeslam',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: 'Le père annonce sobrement la perte de tout son capital : « Ce n’est pas une petite épreuve. »',
    frontSub: 'Retenue et dignité de Maâlem Abdeslam devant sa famille.',
    backTitle: 'Litote',
    backSubtitle: 'Dire moins pour faire entendre beaucoup plus.',
    backDetails: [
      {label: 'Effet produit', value: 'Met en valeur la pudeur, le courage et le sens de la dignité du père.'},
      {label: 'À l’Examen Régional', value: 'À opposer à l’hyperbole (qui exagère) et à l’euphémisme (qui atténue).'},
    ],
    arabic: 'التخفيف المعبر (قول القليل لإرادة الكثير)',
    english: 'Litotes / understatement',
  },
  {
    id: 'fig-bm-8',
    novelId: 'boite-merveilles',
    category: 'figures',
    tag: 'Chapitre XII · Fin du roman',
    frontPrompt: 'Quel procédé de composition clôt le roman ?',
    frontMain: 'Le dernier chapitre revient exactement à l’image d’ouverture : l’enfant rouvre sa Boîte à Merveilles.',
    frontSub: 'Le père est rentré, mais le narrateur se replie à nouveau dans son coffret.',
    backTitle: 'Effet de boucle (structure circulaire)',
    backSubtitle: 'Écho direct entre l’incipit (chapitre I) et l’excipit (chapitre XII).',
    backDetails: [
      {label: 'Effet produit', value: 'Montre que la solitude intérieure demeure la source permanente de l’imaginaire.'},
      {label: 'À l’Examen Régional', value: 'Argument précieux en conclusion d’étude de texte ou de dissertation.'},
    ],
    arabic: 'البنية الدائرية (التماثل بين البداية والنهاية)',
    english: 'Circular structure / framing echo',
  },

  // Antigone (8 cartes)
  {
    id: 'fig-an-1',
    novelId: 'antigone',
    category: 'figures',
    tag: 'Prologue · Portrait initial',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: 'Antigone est « maigre, noiraude et renfermée », face à Ismène « blonde, belle et heureuse ».',
    frontSub: 'Présentation des deux sœurs par le Prologue.',
    backTitle: 'Antithèse',
    backSubtitle: 'Opposition nette entre deux personnages ou deux visions du monde.',
    backDetails: [
      {label: 'Effet produit', value: 'Annonce dès l’ouverture le contraste moral : l’absolu d’Antigone contre le conformisme d’Ismène.'},
      {label: 'À l’Examen Régional', value: 'Clé d’analyse récurrente pour opposer Antigone/Ismène ou le oui/le non.'},
    ],
    arabic: 'الطباق / المقابلة',
    english: 'Antithesis',
    glossaryKey: 'antithese',
  },
  {
    id: 'fig-an-2',
    novelId: 'antigone',
    category: 'figures',
    tag: 'Prologue & Gardes',
    frontPrompt: 'Quel procédé consiste à mêler objets modernes et mythe antique ?',
    frontMain: 'Dans Thèbes antique, on trouve du café au lait, des cartes à jouer, des cigarettes et des uniformes.',
    frontSub: 'Choix esthétique volontaire de Jean Anouilh (1944).',
    backTitle: 'Anachronisme volontaire',
    backSubtitle: 'Introduction d’un élément d’une époque ultérieure dans un cadre antique.',
    backDetails: [
      {label: 'Effet produit', value: 'Actualise la tragédie : la révolte d’Antigone parle directement au spectateur moderne.'},
      {label: 'À l’Examen Régional', value: 'Question classique sur la réécriture moderne du mythe grec.'},
    ],
    arabic: 'المفارقة التاريخية المتعمدة',
    english: 'Deliberate anachronism',
  },
  {
    id: 'fig-an-3',
    novelId: 'antigone',
    category: 'figures',
    tag: 'Scène avec la Nourrice',
    frontPrompt: 'Identifiez le procédé dramatique :',
    frontMain: 'La Nourrice croit qu’Antigone sort voir un amoureux ; le public sait qu’elle va enterrer Polynice.',
    frontSub: 'Décalage de connaissance entre le spectateur et le personnage.',
    backTitle: 'Ironie tragique',
    backSubtitle: 'Le public en sait plus que le personnage sur le sort funeste qui se prépare.',
    backDetails: [
      {label: 'Effet produit', value: 'Crée un malaise poignant et accentue l’inévitable marche vers la mort.'},
      {label: 'Lien', value: 'Renforce la double énonciation propre au théâtre.'},
    ],
    arabic: 'السخرية التراجيدية',
    english: 'Tragic irony / dramatic irony',
    glossaryKey: 'ironie',
  },
  {
    id: 'fig-an-4',
    novelId: 'antigone',
    category: 'figures',
    tag: 'Face-à-face Antigone / Créon',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: '« Je ne veux pas comprendre ! Je ne veux pas de votre bonheur ! »',
    frontSub: 'Répétition martelée en début de réplique face à Créon.',
    backTitle: 'Anaphore',
    backSubtitle: 'Répétition d’un même groupe de mots en début de phrases successives.',
    backDetails: [
      {label: 'Effet produit', value: 'Exprime l’intransigeance, le refus catégorique du compromis et la détermination.'},
      {label: 'À l’Examen Régional', value: 'Montre que le dialogue devient un affrontement de volontés.'},
    ],
    arabic: 'التكرار الاستهلالي',
    english: 'Anaphora',
    glossaryKey: 'anaphore',
  },
  {
    id: 'fig-an-5',
    novelId: 'antigone',
    category: 'figures',
    tag: 'Intervention du Chœur',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: 'La tragédie est comparée sans outil à une « machine bien huilée » qui avance toute seule grâce à son ressort.',
    frontSub: 'Métaphore développée tout au long de la tirade du Chœur.',
    backTitle: 'Métaphore filée',
    backSubtitle: 'Série de métaphores appartenant au même champ lexical (mécanique, ressort, engrenage).',
    backDetails: [
      {label: 'Effet produit', value: 'Rend la fatalité froide, mécanique et totalement impossible à arrêter.'},
      {label: 'À l’Examen Régional', value: 'Sert à distinguer la tragédie (inévitable) du drame (évitable).'},
    ],
    arabic: 'الاستعارة الممتدة',
    english: 'Extended metaphor',
    glossaryKey: 'metaphore',
  },
  {
    id: 'fig-an-6',
    novelId: 'antigone',
    category: 'figures',
    tag: 'Duel verbal Antigone / Créon',
    frontPrompt: 'Quel procédé rythme l’échange très vif entre deux personnages ?',
    frontMain: 'Succession rapide de répliques courtes d’une seule ligne où chaque mot rebondit sur le précédent.',
    frontSub: 'Moment de tension maximale dans l’affrontement politique.',
    backTitle: 'Stichomythies',
    backSubtitle: 'Enchaînement vif de répliques brèves de longueur égale entre deux interlocuteurs.',
    backDetails: [
      {label: 'Effet produit', value: 'Transforme la conversation en duel à l’épée et accélère le rythme dramatique.'},
      {label: 'À l’Examen Régional', value: 'Preuve idéale de la tension conflictuelle d’une scène de théâtre.'},
    ],
    arabic: 'الحوار السريع المتقطع (الردود الخاطفة)',
    english: 'Stichomythia',
  },
  {
    id: 'fig-an-7',
    novelId: 'antigone',
    category: 'figures',
    tag: 'Tirade de Créon',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: 'Créon assimile le pouvoir à une « cuisine » politique et la cité à un bateau dans la tempête.',
    frontSub: 'Justification pragmatique du rôle de roi.',
    backTitle: 'Métaphores pragmatiques',
    backSubtitle: 'Images concrètes qui rabaissent le pouvoir à un travail ordinaire et difficile.',
    backDetails: [
      {label: 'Effet produit', value: 'Désacralise la royauté : Créon se présente comme un « ouvrier » de l’ordre public.'},
      {label: 'À l’Examen Régional', value: 'Contraste avec l’idéalisme pur et poétique d’Antigone.'},
    ],
    arabic: 'الاستعارة الواقعية (تبسيط الحكم)',
    english: 'Pragmatic metaphor',
    glossaryKey: 'metaphore',
  },
  {
    id: 'fig-an-8',
    novelId: 'antigone',
    category: 'figures',
    tag: 'Clôture de la pièce',
    frontPrompt: 'Identifiez la tonalité de la dernière image :',
    frontMain: 'Pendant que trois vies viennent d’être brisées, les gardes continuent tranquillement leur partie de cartes.',
    frontSub: 'Dernier commentaire du Chœur.',
    backTitle: 'Ironie amère / Chute absurde',
    backSubtitle: 'Contraste glacé entre la mort tragique des héros et l’indifférence du quotidien.',
    backDetails: [
      {label: 'Effet produit', value: 'Dénonce la banalité indifférente du monde qui continue sans se soucier des sacrifices.'},
      {label: 'À l’Examen Régional', value: 'Illustre parfaitement le tragique moderne d’Anouilh.'},
    ],
    arabic: 'السخرية المرّة / الخاتمة العبثية',
    english: 'Bitter irony / absurd ending',
    glossaryKey: 'ironie',
  },

  // Le Dernier Jour d'un Condamné (8 cartes)
  {
    id: 'fig-dj-1',
    novelId: 'dernier-jour',
    category: 'figures',
    tag: 'Chapitre I · L’obsession',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: '« Condamné à mort ! » revient comme un refrain obsessionnel en tête des paragraphes.',
    frontSub: 'Premières pages écrites dans le cachot de Bicêtre.',
    backTitle: 'Anaphore & obsession lexicale',
    backSubtitle: 'Répétition frappante de la sentence au début des séquences.',
    backDetails: [
      {label: 'Effet produit', value: 'Impose au lecteur la torture mentale permanente du narrateur.'},
      {label: 'À l’Examen Régional', value: 'Clé du plaidoyer humaniste de Victor Hugo contre la peine capitale.'},
    ],
    arabic: 'التكرار الاستهلالي / الهوس اللفظي',
    english: 'Anaphora / obsessive repetition',
    glossaryKey: 'anaphore',
  },
  {
    id: 'fig-dj-2',
    novelId: 'dernier-jour',
    category: 'figures',
    tag: 'Chapitre I · La pensée fatale',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: 'La pensée de la mort est décrite comme une présence vivante qui le tient et le glace en silence.',
    frontSub: 'Allégorie de l’idée fixe qui ne quitte jamais le condamné.',
    backTitle: 'Personnification',
    backSubtitle: 'Attribution de comportements humains à une idée abstraite (la mort, la pensée).',
    backDetails: [
      {label: 'Effet produit', value: 'Rend l’angoisse physique, oppressante et impossible à fuir.'},
      {label: 'À l’Examen Régional', value: 'Permet de qualifier l’écriture hugolienne de lyrique et pathétique.'},
    ],
    arabic: 'التشخيص',
    english: 'Personification',
    glossaryKey: 'personnification',
  },
  {
    id: 'fig-dj-3',
    novelId: 'dernier-jour',
    category: 'figures',
    tag: 'Chapitre II · Bicêtre',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: 'Le narrateur s’interroge dans le vide : « À quoi bon ? »',
    frontSub: 'Fausse question qui exprime son désespoir face au destin.',
    backTitle: 'Question rhétorique (fausse question)',
    backSubtitle: 'Question posée sans attendre de réponse, car la réponse est évidente.',
    backDetails: [
      {label: 'Effet produit', value: 'Implique le lecteur dans le réquisitoire contre l’inutilité cruelle de la peine de mort.'},
      {label: 'À l’Examen Régional', value: 'Très utile pour commenter le caractère argumentatif du monologue.'},
    ],
    arabic: 'السؤال البلاغي (الاستفهام الإنكاري)',
    english: 'Rhetorical question',
  },
  {
    id: 'fig-dj-4',
    novelId: 'dernier-jour',
    category: 'figures',
    tag: 'Chapitre XIII · Ferrage des forçats',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: 'Scène décrite avec tant de bruits, de chaînes, de pluie et de visages que le lecteur croit y assister.',
    frontSub: 'Cérémonie du ferrage de la chaîne des galériens.',
    backTitle: 'Hypotypose',
    backSubtitle: 'Description si vive et animée qu’elle place la scène sous les yeux du lecteur.',
    backDetails: [
      {label: 'Effet produit', value: 'Provoque le dégoût moral et dénonce la déshumanisation du système pénal.'},
      {label: 'À l’Examen Régional', value: 'Souvent associée aux comparaisons animales et à l’hyperbole.'},
    ],
    arabic: 'الوصف الحي المشهدي',
    english: 'Hypotyposis / vivid depiction',
  },
  {
    id: 'fig-dj-5',
    novelId: 'dernier-jour',
    category: 'figures',
    tag: 'Chapitre I · Passé / Présent',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: 'Opposition brutale entre la lumière dorée de la liberté passée et les ténèbres humides du cachot.',
    frontSub: 'Contrastes récurrents tout au long du journal du condamné.',
    backTitle: 'Antithèse',
    backSubtitle: 'Rapprochement de deux univers opposés (lumière / ombre, vie / mort).',
    backDetails: [
      {label: 'Effet produit', value: 'Souligne la violence de la chute du héros et éveille la compassion.'},
      {label: 'À l’Examen Régional', value: 'Figure majeure du romantisme engagé de Victor Hugo.'},
    ],
    arabic: 'الطباق / المقابلة',
    english: 'Antithesis',
    glossaryKey: 'antithese',
  },
  {
    id: 'fig-dj-6',
    novelId: 'dernier-jour',
    category: 'figures',
    tag: 'Récit du Friauche / Administration',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: 'Au lieu de nommer la décapitation, certains personnages évoquent « le fatal moment » ou « la chose ».',
    frontSub: 'Expressions adoucies pour désigner la guillotine.',
    backTitle: 'Euphémisme',
    backSubtitle: 'Atténuation d’une réalité brutale, violente ou effrayante.',
    backDetails: [
      {label: 'Effet produit', value: 'Paradoxalement, rend la menace plus sinistre et dénonce la froideur hypocrite du système.'},
      {label: 'À l’Examen Régional', value: 'À distinguer de la litote (dire moins pour dire plus).'},
    ],
    arabic: 'التلطيف / التعبير المخفف',
    english: 'Euphemism',
    glossaryKey: 'euphemisme',
  },
  {
    id: 'fig-dj-7',
    novelId: 'dernier-jour',
    category: 'figures',
    tag: 'Chapitre XLIII · Visite de Marie',
    frontPrompt: 'Identifiez la figure de style et son effet :',
    frontMain: '« Ma fille… ma petite Marie… » répété dans une suite d’exclamations brisées.',
    frontSub: 'Scène la plus déchirante : la fillette ne reconnaît plus son père.',
    backTitle: 'Anaphore & Gradation pathétique',
    backSubtitle: 'Répétition émouvante doublée d’une montée de la douleur paternelle.',
    backDetails: [
      {label: 'Effet produit', value: 'Atteint le sommet du registre pathétique : la peine de mort frappe aussi une enfant innocente.'},
      {label: 'À l’Examen Régional', value: 'Argument central de Hugo : les victimes collatérales.'},
    ],
    arabic: 'التكرار والتدرج المأساوي',
    english: 'Pathetic anaphora & gradation',
    glossaryKey: 'registre-pathetique',
  },
  {
    id: 'fig-dj-8',
    novelId: 'dernier-jour',
    category: 'figures',
    tag: 'Chapitre XLIX · Dénouement',
    frontPrompt: 'Identifiez le procédé et l’ironie finale :',
    frontMain: 'L’exécution n’est pas racontée directement : le récit s’arrête brutalement à « QUATRE HEURES » tandis que « le peuple est en fête ».',
    frontSub: 'Fin du roman (chapitre 49).',
    backTitle: 'Ellipse brutale & Ironie',
    backSubtitle: 'Silence volontaire sur l’acte de mise à mort, face à une foule insouciante.',
    backDetails: [
      {label: 'Effet produit', value: 'L’horreur suggérée frappe plus fort que le sang montré, et condamne le voyeurisme cruel de la foule.'},
      {label: 'À l’Examen Régional', value: 'Incontournable pour analyser la portée militante de la fin.'},
    ],
    arabic: 'الحذف المفاجئ والسخرية اللاذعة',
    english: 'Abrupt ellipsis & irony',
    glossaryKey: 'ironie',
  },
];

function buildCharacterCards(): FlashcardItem[] {
  const cards: FlashcardItem[] = [];
  for (const novel of NOVELS) {
    for (const c of novel.characters) {
      cards.push({
        id: `char-${novel.id}-${c.id}`,
        novelId: novel.id,
        category: 'personnages',
        tag: `${c.category} · ${novel.shortTitle}`,
        frontPrompt: 'Qui est ce personnage et quel est son rôle actantiel ?',
        frontMain: c.name,
        frontSub: `${c.role} · ${novel.title}`,
        backTitle: c.actantialRole,
        backSubtitle: c.traits.join(' · '),
        backDetails: [
          {label: 'Portrait', value: c.bio},
          {label: 'Moment clé', value: c.keyMoment},
          {label: 'À l’Examen Régional', value: c.examNote},
        ],
      });
    }
  }
  return cards;
}

function buildQuoteCards(): FlashcardItem[] {
  const cards: FlashcardItem[] = [];
  for (const novel of NOVELS) {
    for (const q of novel.quotes) {
      cards.push({
        id: `quote-${novel.id}-${q.id}`,
        novelId: novel.id,
        category: 'citations',
        tag: novel.shortTitle,
        frontPrompt: 'Situez cette citation et précisez sa valeur à l’examen :',
        frontMain: `« ${q.text} »`,
        frontSub: `${novel.title} · ${novel.author}`,
        backTitle: q.source,
        backSubtitle: q.stylisticNote,
        backDetails: [
          {label: 'Exploitation Examen Régional', value: q.examUse},
        ],
      });
    }
  }
  return cards;
}

export const ALL_FLASHCARDS: FlashcardItem[] = [
  ...buildCharacterCards(),
  ...buildQuoteCards(),
  ...FIGURE_CARDS,
];
