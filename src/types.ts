export type NovelId = 'boite-merveilles' | 'antigone' | 'dernier-jour';

export type AppView =
  | 'library'
  | 'catalog'
  | 'novel'
  | 'audio'
  | 'quiz'
  | 'flashcards'
  | 'writing'
  | 'exams'
  | 'exports'
  | 'progress';

export type NovelTab = 'fiche' | 'chapters' | 'characters' | 'quiz';

export type CharacterCategory = 'Protagonistes' | 'Famille' | 'Autorité & Société';

export type AudioVoiceId = 'Kore' | 'Charon' | 'Zephyr' | 'Puck';

export type QuizCategory =
  | 'Contextualisation'
  | 'Compréhension'
  | 'Chronologie'
  | 'Personnages'
  | 'Figures de style'
  | 'Registres & Langue';

export type GlossaryCategory =
  | 'Examen Régional'
  | 'Figures de style'
  | 'Lexique du roman'
  | 'Théâtre & Tragédie'
  | 'Justice & Prison';

export interface ChapterItem {
  id: string;
  novelId: NovelId;
  indexLabel: string;
  sectionLabel: string;
  title: string;
  durationMin: number;
  situationEnAmont: string;
  summaryParagraphs: string[];
  aRetenir: string[];
  stylistique: {
    figures: string[];
    registre: string;
    champLexical: string;
  };
  audioScript: string;
  glossaryKeys: string[];
}

export interface CharacterProfile {
  id: string;
  name: string;
  role: string;
  category: CharacterCategory;
  actantialRole: string;
  bio: string;
  traits: string[];
  relationships: string;
  keyMoment: string;
  examNote: string;
}

export interface KeyQuote {
  id: string;
  text: string;
  source: string;
  stylisticNote: string;
  examUse: string;
}

export interface ProductionTopic {
  id: string;
  subject: string;
  planType: 'Plan dialectique' | 'Plan analytique' | 'Plan concessif' | 'Plan simple';
  outline: string[];
  usefulArguments: string;
}

export interface FicheDeLecture {
  auteur: string;
  datePublication: string;
  genre: string;
  mouvement: string;
  narrateur: string;
  cadreSpatioTemporel: string;
  structure: string;
  registresDominants: string;
  themesPrincipaux: string[];
  contextualisationTemplate: string;
}

export interface Novel {
  id: NovelId;
  title: string;
  shortTitle: string;
  author: string;
  year: string;
  genre: string;
  structureSummary: string;
  tagline: string;
  accentColor: string;
  coverImage: string;
  fullAudioDurationMin: number;
  fullAudioScript: string;
  fiche: FicheDeLecture;
  chapters: ChapterItem[];
  characters: CharacterProfile[];
  quotes: KeyQuote[];
  productionTopics: ProductionTopic[];
}

export interface QuizQuestion {
  id: string;
  novelId: NovelId;
  category: QuizCategory;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  glossaryKey?: string;
}

export interface GlossaryTerm {
  key: string;
  term: string;
  category: GlossaryCategory;
  definitionFr: string;
  arabic: string;
  english: string;
  novelTag: string;
}

export interface QuizAttempt {
  id: string;
  dateIso: string;
  novelId: NovelId | 'mixed';
  category: QuizCategory | 'Toutes';
  score: number;
  total: number;
  missedIds: string[];
}

export interface AudioTrack {
  id: string;
  novelId: NovelId;
  chapterId?: string;
  title: string;
  subtitle: string;
  script: string;
}

export interface StudentProgress {
  readChapters: Record<NovelId, string[]>;
  listenedAudio: Record<NovelId, string[]>;
  bookmarkedQuotes: string[];
  quizAttempts: QuizAttempt[];
  bestScores: Partial<Record<NovelId | 'mixed', number>>;
  studyDates: string[];
  lastVisited: {
    novelId: NovelId;
    chapterId?: string;
  } | null;
  speechRate: number;
  preferredVoiceURI: string;
  studioVoice: AudioVoiceId;
}
