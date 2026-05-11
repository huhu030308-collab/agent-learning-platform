import * as vscode from 'vscode';
import type { Note } from '../shared/protocol';

const STORAGE_KEY = 'agentLearningAssistant.notes';

export class NotesService {
  constructor(private readonly _context: vscode.ExtensionContext) {}

  getAll(): Note[] {
    return this._context.globalState.get<Note[]>(STORAGE_KEY) ?? [];
  }

  add(courseId: string, chapterId: string, chapterTitle: string, text: string): Note[] {
    const notes = this.getAll();
    const note: Note = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      courseId,
      chapterId,
      chapterTitle,
      text: text.trim(),
      createdAt: Date.now(),
    };
    notes.unshift(note);
    this._context.globalState.update(STORAGE_KEY, notes);
    return notes;
  }

  delete(noteId: string): Note[] {
    const notes = this.getAll().filter((n) => n.id !== noteId);
    this._context.globalState.update(STORAGE_KEY, notes);
    return notes;
  }
}
