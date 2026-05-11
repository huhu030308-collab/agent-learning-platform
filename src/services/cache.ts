import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';

export interface CacheEntry {
  chapterId: string;
  title: string;
  markdown: string;
  generatedAt: number;
  outlineVersion: string;
}

interface CacheMeta {
  version: string;
  updatedAt: number;
}

export class ContentCache {
  private cacheDir: string;

  constructor(storageUri: vscode.Uri) {
    this.cacheDir = path.join(storageUri.fsPath, 'cache');
    this._ensureCacheDir();
  }

  private _ensureCacheDir(): void {
    if (!fs.existsSync(this.cacheDir)) {
      fs.mkdirSync(this.cacheDir, { recursive: true });
    }
  }

  private _courseDir(courseId: string): string {
    const dir = path.join(this.cacheDir, courseId);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    return dir;
  }

  get(courseId: string, chapterId: string, outlineVersion: string): CacheEntry | null {
    const dir = this._courseDir(courseId);
    const meta = this._readMeta(courseId);
    if (meta && meta.version !== outlineVersion) return null;

    const filePath = path.join(dir, `${chapterId}.json`);
    if (!fs.existsSync(filePath)) return null;

    try {
      const entry = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as CacheEntry;
      if (entry.outlineVersion !== outlineVersion) return null;
      return entry;
    } catch {
      return null;
    }
  }

  set(courseId: string, entry: CacheEntry): void {
    const dir = this._courseDir(courseId);
    fs.writeFileSync(path.join(dir, `${entry.chapterId}.json`), JSON.stringify(entry, null, 2), 'utf-8');
    this._writeMeta(courseId, { version: entry.outlineVersion, updatedAt: Date.now() });
  }

  invalidate(courseId: string, chapterId: string): void {
    const filePath = path.join(this._courseDir(courseId), `${chapterId}.json`);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }

  clearAll(courseId: string): void {
    const dir = this._courseDir(courseId);
    const files = fs.readdirSync(dir);
    for (const file of files) {
      if (file.endsWith('.json') && file !== '_meta.json') {
        fs.unlinkSync(path.join(dir, file));
      }
    }
    this._writeMeta(courseId, { version: '', updatedAt: Date.now() });
  }

  private _readMeta(courseId: string): CacheMeta | null {
    const metaPath = path.join(this._courseDir(courseId), '_meta.json');
    if (!fs.existsSync(metaPath)) return null;
    try { return JSON.parse(fs.readFileSync(metaPath, 'utf-8')) as CacheMeta; }
    catch { return null; }
  }

  private _writeMeta(courseId: string, meta: CacheMeta): void {
    fs.writeFileSync(path.join(this._courseDir(courseId), '_meta.json'), JSON.stringify(meta, null, 2), 'utf-8');
  }
}
