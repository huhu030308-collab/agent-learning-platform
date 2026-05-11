import * as fs from 'fs';
import * as path from 'path';
import type { CurriculumOutline, PartOutline, ChapterOutline } from '../shared/protocol';

export interface CourseMeta {
  id: string;
  title: string;
  author: string;
  description: string;
  language: string;
  version: string;
  chapters: number;
  outlinePath: string;
  tags: string[];
}

interface CoursesData {
  courses: CourseMeta[];
}

const _cache: Map<string, CurriculumOutline> = new Map();

function getCurriculumDir(): string {
  return path.join(__dirname, '..', 'curriculum');
}

export class CurriculumService {
  static getCourses(): CourseMeta[] {
    const coursesPath = path.join(getCurriculumDir(), 'courses.json');
    if (!fs.existsSync(coursesPath)) return [];
    const raw = fs.readFileSync(coursesPath, 'utf-8');
    const data = JSON.parse(raw) as CoursesData;
    return data.courses;
  }

  static getCourse(courseId: string): CourseMeta | null {
    return CurriculumService.getCourses().find((c) => c.id === courseId) ?? null;
  }

  static getDefaultCourseId(): string {
    const courses = CurriculumService.getCourses();
    return courses[0]?.id ?? '';
  }

  static loadOutline(courseId: string): CurriculumOutline {
    if (_cache.has(courseId)) {
      return _cache.get(courseId)!;
    }
    const course = CurriculumService.getCourse(courseId);
    if (!course) {
      throw new Error(`未找到课程：${courseId}`);
    }
    const outlinePath = path.join(getCurriculumDir(), course.outlinePath);
    const raw = fs.readFileSync(outlinePath, 'utf-8');
    const outline = JSON.parse(raw) as CurriculumOutline;
    _cache.set(courseId, outline);
    return outline;
  }

  static getChapter(courseId: string, chapterId: string): ChapterOutline | null {
    const outline = CurriculumService.loadOutline(courseId);
    for (const part of outline.parts) {
      const chapter = part.chapters.find((c) => c.id === chapterId);
      if (chapter) return chapter;
    }
    return null;
  }

  static getPart(courseId: string, partId: string): PartOutline | null {
    const outline = CurriculumService.loadOutline(courseId);
    return outline.parts.find((p) => p.id === partId) ?? null;
  }

  static getParts(courseId: string): PartOutline[] {
    return CurriculumService.loadOutline(courseId).parts;
  }

  static getVersion(courseId: string): string {
    return CurriculumService.loadOutline(courseId).version;
  }

  static reload(courseId: string): CurriculumOutline {
    _cache.delete(courseId);
    return CurriculumService.loadOutline(courseId);
  }
}
