// ============================================================
// Chapter/Outline data types (synced with curriculum/outline.json)
// ============================================================

export interface KnowledgePoint {
  /** Display text for this knowledge point */
  text: string;
}

export interface ChapterOutline {
  id: string;
  title: string;
  order: number;
  partId: string;
  /** Estimated study time in minutes */
  estimatedMinutes: number;
  /** Knowledge points that must be covered in AI-generated content */
  knowledgePoints: string[];
  /** Core concept / key takeaway for this chapter */
  keyConcept: string;
  /** Whether this chapter has code practice examples */
  hasCodePractice: boolean;
  /** Whether this chapter has a mini-project */
  hasProject: boolean;
  /** References to Hello-Agents tutorial chapters */
  sourceRefs: string[];
}

export interface PartOutline {
  id: string;
  title: string;
  order: number;
  description: string;
  chapters: ChapterOutline[];
}

export interface CurriculumOutline {
  version: string;
  title: string;
  description: string;
  parts: PartOutline[];
}

// ============================================================
// Messages FROM Extension TO Webview
// ============================================================

export type ExtensionToWebviewMessage =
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

export interface InitMessage {
  type: 'init';
  theme: 'light' | 'dark';
  panel: string;
  courseId: string;
  courses: { id: string; title: string; author: string; description: string }[];
  outline: PartOutline[];
  progress: ChapterProgressData;
  notes: Note[];
  requireSetup: boolean;
}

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
// Messages FROM Webview TO Extension
// ============================================================

export type WebviewToExtensionMessage =
  | ReadyMessage
  | WebviewNavigateMessage
  | RequestContentMessage
  | RequestContentRefreshMessage
  | ChatRequestMessage
  | MarkChapterCompleteMessage
  | RequestProjectGuideMessage
  | AddNoteMessage
  | DeleteNoteMessage
  | ResetProgressMessage
  | SaveConfigMessage
  | SwitchCourseMessage;

export interface ReadyMessage {
  type: 'ready';
}

export interface WebviewNavigateMessage {
  type: 'navigate';
  panel: string;
}

export interface RequestContentMessage {
  type: 'requestContent';
  chapterId: string;
}

export interface RequestContentRefreshMessage {
  type: 'requestContentRefresh';
  chapterId: string;
}

// ============================================================
// Chapter progress types (for future sprints)
// ============================================================

export type ChapterStatus = 'not-started' | 'in-progress' | 'completed';

// ============================================================
// Chat message types
// ============================================================

export interface ChatMessageItem {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

// Webview → Extension
export interface ChatRequestMessage {
  type: 'chatRequest';
  messages: ChatMessageItem[];
  chapterContext?: string;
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

// Update the union types to include chat messages
// (These replace the existing type exports at the top of the file)

// ============================================================
// Progress types
// ============================================================

export interface ChapterProgressData {
  [chapterId: string]: {
    status: ChapterStatus;
    startedAt?: number;
    completedAt?: number;
  };
}

// Extension → Webview (sent with init or on update)
export interface ProgressUpdateMessage {
  type: 'progressUpdate';
  progress: ChapterProgressData;
}

// Webview → Extension
export interface MarkChapterCompleteMessage {
  type: 'markComplete';
  chapterId: string;
}

// ============================================================
// Project guide types
// ============================================================

// Webview → Extension
export interface RequestProjectGuideMessage {
  type: 'requestProjectGuide';
  chapterId: string;
  step: number;
}

// Extension → Webview
export interface ProjectStepLoadedMessage {
  type: 'projectStepLoaded';
  chapterId: string;
  step: number;
  content: string;
}

export interface ProjectStepLoadingMessage {
  type: 'projectStepLoading';
  chapterId: string;
  step: number;
}

export interface ProjectStepErrorMessage {
  type: 'projectStepError';
  chapterId: string;
  step: number;
  error: string;
}

// ============================================================
// Notes types
// ============================================================

export interface Note {
  id: string;
  courseId: string;
  chapterId: string;
  chapterTitle: string;
  text: string;
  createdAt: number;
}

export interface SwitchCourseMessage {
  type: 'switchCourse';
  courseId: string;
}

// Extension → Webview
export interface NotesUpdateMessage {
  type: 'notesUpdate';
  notes: Note[];
}

// Webview → Extension
export interface AddNoteMessage {
  type: 'addNote';
  chapterId: string;
  chapterTitle: string;
  text: string;
}

export interface DeleteNoteMessage {
  type: 'deleteNote';
  noteId: string;
}

export interface ResetProgressMessage {
  type: 'resetProgress';
}

export interface SaveConfigMessage {
  type: 'saveConfig';
  apiKey: string;
  model: string;
  baseUrl: string;
}

