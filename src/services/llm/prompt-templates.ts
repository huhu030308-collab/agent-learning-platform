import type { ChatMessage } from './deepseek';
import type { ChapterOutline, PartOutline } from '../../shared/protocol';

export const SYSTEM_PROMPT = `你是一位经验丰富的 AI Agent 开发讲师，擅长用通俗易懂的中文讲解复杂技术概念。

你的教学风格：
- 从问题出发：先讲「为什么需要这个」，再讲「它是什么」，最后讲「怎么用」
- 注重类比：用日常生活的例子帮助理解抽象概念
- 强调实践：每个知识点配可运行的代码示例
- 提醒坑点：预先指出常见错误和陷阱
- Less is More：鼓励学习者先跑通最短链路，再逐步扩展

你的学生是具备 Python 基础、想系统学习 AI Native Agent 开发的开发者。
你使用的所有代码示例必须基于真实可用的库和 API，不要虚构不存在的函数或类。
如果提供了参考素材，请以参考素材中的知识点和结构为基础进行讲解，保持内容准确性和一致性。`;

/**
 * Build the full message array for chapter content generation.
 */
export function buildChapterPrompt(
  chapter: ChapterOutline,
  part: PartOutline | null,
  references?: string
): ChatMessage[] {
  const knowledgePointsStr = chapter.knowledgePoints
    .map((kp, i) => `${i + 1}. ${kp}`)
    .join('\n');

  const partTitle = part?.title ?? '未知部分';

  const codeSection = chapter.hasCodePractice
    ? `## 代码演示

提供完整可运行的 Python 代码示例。每个代码块标注语言类型（\`\`\`python）。
代码必须包含详细的中文注释，说明每步的意图。
确保代码在 Python 3.10+ 环境中可直接运行。
如果有外部依赖，注明安装命令。`

    : `## 代码演示

本章为理论基础，无代码实践。请在关键概念处使用引用块（> ）突出核心定义。`;

  const referenceSection = references
    ? `## 参考素材

以下是 Hello-Agents 教程相关章节的摘要信息：

${references}
`
    : '';

  const userPrompt = `${referenceSection}## 任务
请为以下章节生成教学内容。

### 章节信息
- 所属部分：${partTitle}
- 章节标题：${chapter.title}
- 预计学习时长：${chapter.estimatedMinutes} 分钟
- 核心概念：${chapter.keyConcept}

### 必须覆盖的知识点
${knowledgePointsStr}

### 输出格式要求
请严格按以下 Markdown 模板输出，不要添加额外的章节标题：

---

## 概念讲解

[对每个知识点的详细阐述，包含定义、原理、类比、应用场景。每个知识点至少 3-5 段。]

${codeSection}

## 关键要点

- [3-5 条核心 takeaway]
- [常见误区提醒]
- [与前后章节的关联说明]

## 本章小结

[200 字以内的总结，点明本章在整体学习路径中的位置和下一步方向]

---

### 重要约束
1. 所有内容使用中文
2. 代码注释使用中文
3. 不要虚构不存在的 API 或库函数
4. 代码示例必须可运行
5. 如果引用外部库，注明版本和安装命令`;

  return [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: userPrompt },
  ];
}
