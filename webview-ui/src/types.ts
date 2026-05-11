export type TabId = 'learning-path' | 'course-content' | 'chat' | 'notes';

export interface Tab {
  id: TabId;
  label: string;
  icon: string;
}

// ============================================================
// Chapter/Outline data types
// ============================================================

export interface ChapterOutline {
  id: string;
  title: string;
  order: number;
  partId: string;
  estimatedMinutes: number;
  knowledgePoints: string[];
  keyConcept: string;
  hasCodePractice: boolean;
  hasProject: boolean;
  sourceRefs: string[];
}

export interface PartOutline {
  id: string;
  title: string;
  order: number;
  description: string;
  chapters: ChapterOutline[];
}

export interface ChapterContent {
  chapterId: string;
  title: string;
  markdown: string;
}

// ============================================================
// Messages FROM Extension TO Webview
// ============================================================

export interface CourseInfo {
  id: string;
  title: string;
  author: string;
  description: string;
}

export interface InitMessage {
  type: 'init';
  theme: 'light' | 'dark';
  panel: string;
  courseId: string;
  courses: CourseInfo[];
  outline: PartOutline[];
  progress: ProgressData;
  notes: Note[];
  requireSetup: boolean;
}

export interface Note {
  id: string;
  courseId: string;
  chapterId: string;
  chapterTitle: string;
  text: string;
  createdAt: number;
}

export interface ProgressData {
  [chapterId: string]: {
    status: ProgressStatus;
  };
}

export type ProgressStatus = 'not-started' | 'in-progress' | 'completed';

export interface ThemeChangedMessage {
  type: 'themeChanged';
  theme: 'light' | 'dark';
}

export interface NavigateMessage {
  type: 'navigate';
  panel: string;
}

export interface ContentLoadingMessage {
  type: 'contentLoading';
  chapterId: string;
}

export interface ContentLoadedMessage {
  type: 'contentLoaded';
  chapterId: string;
  title: string;
  markdown: string;
}

export interface ContentErrorMessage {
  type: 'contentError';
  chapterId: string;
  error: string;
}

// ============================================================
// Chat message types
// ============================================================

export interface ChatMessageItem {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

// Extension → Webview
export interface ChatChunkMessage {
  type: 'chatChunk';
  chunk: string;
}

export interface ChatDoneMessage {
  type: 'chatDone';
}

export interface ChatErrorMessage {
  type: 'chatError';
  error: string;
}

// Progress
export interface ProgressUpdateMessage {
  type: 'progressUpdate';
  progress: ProgressData;
}

// Project guide
export interface ProjectStepLoadingMessage {
  type: 'projectStepLoading';
  chapterId: string;
  step: number;
}

export interface ProjectStepLoadedMessage {
  type: 'projectStepLoaded';
  chapterId: string;
  step: number;
  content: string;
}

export interface ProjectStepErrorMessage {
  type: 'projectStepError';
  chapterId: string;
  step: number;
  error: string;
}

// Notes
export interface NotesUpdateMessage {
  type: 'notesUpdate';
  notes: Note[];
}

// Update the union type
export type ExtensionMessage =
  | InitMessage
  | ThemeChangedMessage
  | ContentLoadingMessage
  | ContentLoadedMessage
  | ContentErrorMessage
  | NavigateMessage
  | ChatChunkMessage
  | ChatDoneMessage
  | ChatErrorMessage
  | ProgressUpdateMessage
  | ProjectStepLoadingMessage
  | ProjectStepLoadedMessage
  | ProjectStepErrorMessage
  | NotesUpdateMessage;
