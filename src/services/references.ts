import * as fs from 'fs';
import * as path from 'path';

/**
 * Map outline chapter IDs to Hello-Agents tutorial source files.
 * The base path points to the local Hello-Agents docs directory.
 */
const BASE_PATH = path.join('D:', 'Work', 'Claude code-demo', 'hello-agents', 'docs');

const CHAPTER_FILES: Record<string, string> = {
  ch1:  path.join(BASE_PATH, 'chapter1',  '第一章 初识智能体.md'),
  ch2:  path.join(BASE_PATH, 'chapter2',  '第二章 智能体发展史.md'),
  ch3:  path.join(BASE_PATH, 'chapter3',  '第三章 大语言模型基础.md'),
  ch4:  path.join(BASE_PATH, 'chapter4',  '第四章 智能体经典范式构建.md'),
  ch5:  path.join(BASE_PATH, 'chapter5',  '第五章 基于低代码平台的智能体搭建.md'),
  ch6:  path.join(BASE_PATH, 'chapter6',  '第六章 框架开发实践.md'),
  ch7:  path.join(BASE_PATH, 'chapter7',  '第七章 构建你的Agent框架.md'),
  ch8:  path.join(BASE_PATH, 'chapter8',  '第八章 记忆与检索.md'),
  ch9:  path.join(BASE_PATH, 'chapter9',  '第九章 上下文工程.md'),
  ch10: path.join(BASE_PATH, 'chapter10', '第十章 智能体通信协议.md'),
  ch11: path.join(BASE_PATH, 'chapter11', '第十一章 Agentic-RL.md'),
  ch12: path.join(BASE_PATH, 'chapter12', '第十二章 智能体性能评估.md'),
  ch13: path.join(BASE_PATH, 'chapter13', '第十三章 智能旅行助手.md'),
  ch14: path.join(BASE_PATH, 'chapter14', '第十四章 自动化深度研究智能体.md'),
  ch15: path.join(BASE_PATH, 'chapter15', '第十五章 构建赛博小镇.md'),
  ch16: path.join(BASE_PATH, 'chapter16', '第十六章 毕业设计.md'),
};

/**
 * Load reference text for a chapter from the Hello-Agents tutorial.
 * Extracts the first ~2500 characters + section headings as structured context.
 * Returns null if the source file is not found.
 */
export function loadChapterReference(chapterId: string): string | null {
  const filePath = CHAPTER_FILES[chapterId];
  if (!filePath) {
    console.log(`[References] No source file mapped for ${chapterId}`);
    return null;
  }

  if (!fs.existsSync(filePath)) {
    console.log(`[References] Source file not found: ${filePath}`);
    return null;
  }

  try {
    const raw = fs.readFileSync(filePath, 'utf-8');

    // Extract section headings for structure
    const headings: string[] = [];
    const headingRe = /^#{2,3}\s+(.+)$/gm;
    let match;
    while ((match = headingRe.exec(raw)) !== null) {
      if (headings.length < 20) {
        headings.push(match[1]);
      }
    }

    // Take the first ~2500 chars (intro + overview)
    // Strip image links and HTML tags for cleaner prompt injection
    const cleaned = raw
      .replace(/<div[^>]*>.*?<\/div>/gs, '')
      .replace(/<img[^>]*>/g, '')
      .replace(/<sup>.*?<\/sup>/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/^#\s+.*$/gm, '')
      .trim();

    const preview = cleaned.slice(0, 2500);
    const headingList = headings.slice(0, 10).map((h) => `  - ${h}`).join('\n');

    console.log(`[References] Loaded reference for ${chapterId}: ${preview.length} chars, ${headings.length} headings`);

    return `## 教程章节结构\n${headingList}\n\n## 教程核心内容（摘要）\n${preview}...`;
  } catch (err) {
    console.error(`[References] Failed to read ${filePath}:`, err);
    return null;
  }
}
