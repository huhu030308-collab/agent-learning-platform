import { CurriculumService } from './curriculum';
import { DeepSeekClient } from './llm/deepseek';
import { buildChapterPrompt } from './llm/prompt-templates';
import { ContentCache, type CacheEntry } from './cache';
import { loadChapterReference } from './references';

export interface GenerateResult {
  chapterId: string;
  title: string;
  markdown: string;
  fromCache: boolean;
}

export class ContentGenerator {
  constructor(
    private llmClient: DeepSeekClient,
    private cache: ContentCache
  ) {}

  async generate(courseId: string, chapterId: string): Promise<GenerateResult> {
    const chapter = CurriculumService.getChapter(courseId, chapterId);
    if (!chapter) throw new Error(`未找到章节：${chapterId}`);

    const outlineVersion = CurriculumService.getVersion(courseId);

    const cached = this.cache.get(courseId, chapterId, outlineVersion);
    if (cached) {
      return { chapterId: cached.chapterId, title: cached.title, markdown: cached.markdown, fromCache: true };
    }

    const part = CurriculumService.getPart(courseId, chapter.partId);
    const reference = loadChapterReference(chapterId);
    const messages = buildChapterPrompt(chapter, part, reference ?? undefined);

    const markdown = await this.llmClient.chat(messages, { temperature: 0.3, maxTokens: 4096 });
    if (!markdown?.trim()) throw new Error('AI 生成的内容为空，请重试。');

    const entry: CacheEntry = { chapterId: chapter.id, title: chapter.title, markdown, generatedAt: Date.now(), outlineVersion };
    this.cache.set(courseId, entry);

    return { chapterId: chapter.id, title: chapter.title, markdown, fromCache: false };
  }

  async regenerate(courseId: string, chapterId: string): Promise<GenerateResult> {
    this.cache.invalidate(courseId, chapterId);
    return this.generate(courseId, chapterId);
  }
}
