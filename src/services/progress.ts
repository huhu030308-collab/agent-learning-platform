import * as vscode from 'vscode';
import type { ChapterProgressData } from '../shared/protocol';

export class ProgressService {
  constructor(private readonly _context: vscode.ExtensionContext) {}

  private _key(courseId: string): string {
    return `agentLearningAssistant.progress.${courseId}`;
  }

  load(courseId: string): ChapterProgressData {
    return this._context.globalState.get<ChapterProgressData>(this._key(courseId)) ?? {};
  }

  save(courseId: string, progress: ChapterProgressData): void {
    this._context.globalState.update(this._key(courseId), progress);
  }

  markInProgress(courseId: string, chapterId: string): ChapterProgressData {
    const progress = this.load(courseId);
    if (progress[chapterId]?.status === 'completed') return progress;
    progress[chapterId] = { status: 'in-progress', startedAt: Date.now() };
    this.save(courseId, progress);
    return progress;
  }

  markComplete(courseId: string, chapterId: string): ChapterProgressData {
    const progress = this.load(courseId);
    progress[chapterId] = { status: 'completed', completedAt: Date.now() };
    this.save(courseId, progress);
    return progress;
  }

  getProgress(courseId: string): ChapterProgressData {
    return this.load(courseId);
  }

  resetAll(courseId: string): ChapterProgressData {
    const empty: ChapterProgressData = {};
    this.save(courseId, empty);
    return empty;
  }
}
