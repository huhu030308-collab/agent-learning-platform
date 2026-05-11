import * as vscode from 'vscode';
import type { WebviewToExtensionMessage, ChatMessageItem } from '../shared/protocol';
import { CurriculumService } from '../services/curriculum';
import { ContentGenerator } from '../services/content-generator';
import { ProgressService } from '../services/progress';
import { NotesService } from '../services/notes';
import { DeepSeekClient, DeepSeekError, AuthError } from '../services/llm/deepseek';
import { SYSTEM_PROMPT } from '../services/llm/prompt-templates';

function buildChatSystemPrompt(chapterContext?: string): string {
  let prompt = SYSTEM_PROMPT;
  if (chapterContext) {
    prompt += `\n\n## 当前辅导上下文\n学生正在学习以下章节内容，请基于这些内容优先回答相关问题。${chapterContext}`;
  }
  return prompt;
}

const PROJECT_STEP_TITLES = ['需求分析', '架构设计', '核心编码', '测试验证', '回顾总结'];
const PROJECT_STEP_PROMPTS = [
  '请分析以下章节对应的项目需求，描述项目的背景、功能目标和验收标准。',
  '请设计项目的整体架构，包括组件结构、数据流和模块划分。',
  '请生成项目的核心代码实现。包含完整的、可运行的 Python 代码，带中文注释。',
  '请给出测试用例和验证方法。包含测试步骤、预期结果和验证要点。',
  '请总结本项目的核心收获，关联的章节知识点，以及后续扩展方向。',
];

export class SidebarProvider implements vscode.WebviewViewProvider {
  private _view?: vscode.WebviewView;
  private _courseId: string;

  constructor(
    private readonly _extensionUri: vscode.Uri,
    private readonly _generator: ContentGenerator,
    private readonly _llmClient: DeepSeekClient,
    private readonly _progress: ProgressService,
    private readonly _notes: NotesService
  ) {
    this._courseId = CurriculumService.getDefaultCourseId();
  }

  resolveWebviewView(
    webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ): void {
    this._view = webviewView;
    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [vscode.Uri.joinPath(this._extensionUri, 'dist')],
    };
    webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);
    webviewView.webview.onDidReceiveMessage(
      (message: WebviewToExtensionMessage) => this._handleMessage(message)
    );
  }

  private _sendInit(): void {
    const themeKind = vscode.window.activeColorTheme.kind;
    const theme = themeKind === vscode.ColorThemeKind.Light || themeKind === vscode.ColorThemeKind.HighContrastLight ? 'light' : 'dark';

    const courses = CurriculumService.getCourses().map((c) => ({
      id: c.id, title: c.title, author: c.author, description: c.description,
    }));
    const outline = CurriculumService.getParts(this._courseId);
    const progress = this._progress.getProgress(this._courseId);
    const notes = this._notes.getAll();
    const config = vscode.workspace.getConfiguration('agentLearningAssistant');
    const requireSetup = !config.get<string>('apiKey');

    this._view?.webview.postMessage({
      type: 'init', theme, panel: 'learning-path',
      courseId: this._courseId, courses, outline, progress, notes, requireSetup,
    });
  }

  private _getHtmlForWebview(webview: vscode.Webview): string {
    const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'dist', 'webview.js'));
    const cssUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'dist', 'webview.css'));
    const nonce = getNonce();
    return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}'; connect-src ${webview.cspSource}; font-src ${webview.cspSource}; img-src ${webview.cspSource} data:;">
<meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Agent 开发学习助手</title>
<link rel="stylesheet" href="${cssUri}"></head><body><div id="root"></div>
<script nonce="${nonce}" src="${scriptUri}"></script></body></html>`;
  }

  private async _handleMessage(message: WebviewToExtensionMessage): Promise<void> {
    switch (message.type) {
      case 'ready': this._sendInit(); break;
      case 'navigate': break;
      case 'requestContent': await this._generateContent(message.chapterId); break;
      case 'requestContentRefresh': await this._regenerateContent(message.chapterId); break;
      case 'chatRequest': await this._handleChat(message.messages, message.chapterContext); break;
      case 'markComplete': await this._handleMarkComplete(message.chapterId); break;
      case 'requestProjectGuide': await this._handleProjectGuide(message.chapterId, message.step); break;
      case 'addNote': await this._handleAddNote(message.chapterId, message.chapterTitle, message.text); break;
      case 'deleteNote': await this._handleDeleteNote(message.noteId); break;
      case 'resetProgress': await this._handleResetProgress(); break;
      case 'saveConfig': await this._handleSaveConfig(message.apiKey, message.model, message.baseUrl); break;
      case 'switchCourse': await this._handleSwitchCourse(message.courseId); break;
      default: console.warn('[AgentLearner] Unknown message type:', (message as any).type);
    }
  }

  private async _handleSwitchCourse(courseId: string): Promise<void> {
    this._courseId = courseId;
    this._sendInit();
  }

  private _handleAddNote(chapterId: string, chapterTitle: string, text: string): void {
    const notes = this._notes.add(this._courseId, chapterId, chapterTitle, text);
    this._view?.webview.postMessage({ type: 'notesUpdate', notes });
  }

  private _handleDeleteNote(noteId: string): void {
    const notes = this._notes.delete(noteId);
    this._view?.webview.postMessage({ type: 'notesUpdate', notes });
  }

  private _handleResetProgress(): void {
    const progress = this._progress.resetAll(this._courseId);
    this._view?.webview.postMessage({ type: 'progressUpdate', progress });
  }

  private async _handleSaveConfig(apiKey: string, model: string, baseUrl: string): Promise<void> {
    const config = vscode.workspace.getConfiguration('agentLearningAssistant');
    await config.update('apiKey', apiKey, vscode.ConfigurationTarget.Global);
    if (model) await config.update('model', model, vscode.ConfigurationTarget.Global);
    if (baseUrl) await config.update('baseUrl', baseUrl, vscode.ConfigurationTarget.Global);
    this._sendInit();
  }

  private async _handleMarkComplete(chapterId: string): Promise<void> {
    const progress = this._progress.markComplete(this._courseId, chapterId);
    this._view?.webview.postMessage({ type: 'progressUpdate', progress });
  }

  private async _handleProjectGuide(chapterId: string, step: number): Promise<void> {
    const chapter = CurriculumService.getChapter(this._courseId, chapterId);
    if (!chapter) return;
    this._view?.webview.postMessage({ type: 'projectStepLoading', chapterId, step });
    const stepTitle = PROJECT_STEP_TITLES[step - 1] || '';
    const stepPrompt = PROJECT_STEP_PROMPTS[step - 1] || '';
    const systemMsg = `你是一位资深 Agent 开发导师，正在辅导学生进行项目实战。当前项目：${chapter.title}。步骤 ${step}/5：${stepTitle}。${stepPrompt}`;
    try {
      const content = await this._llmClient.chat([
        { role: 'system', content: systemMsg },
        { role: 'user', content: `章节：${chapter.title}\n步骤 ${step}/5：${stepTitle}\n请生成详细的引导内容。` },
      ]);
      this._view?.webview.postMessage({ type: 'projectStepLoaded', chapterId, step, content });
    } catch (err) {
      this._view?.webview.postMessage({ type: 'projectStepError', chapterId, step, error: (err as Error).message || '项目引导生成失败' });
    }
  }

  private async _handleChat(messages: ChatMessageItem[], chapterContext?: string): Promise<void> {
    const systemPrompt = buildChatSystemPrompt(chapterContext);
    const fullMessages = [{ role: 'system' as const, content: systemPrompt }, ...messages];
    try {
      await this._llmClient.chatStream(fullMessages, (chunk: string) => {
        this._view?.webview.postMessage({ type: 'chatChunk', chunk });
      });
      this._view?.webview.postMessage({ type: 'chatDone' });
    } catch (err) {
      let em: string;
      if (err instanceof AuthError) em = err.message;
      else if (err instanceof DeepSeekError) em = err.message;
      else em = `对话失败：${(err as Error).message || '未知错误'}`;
      this._view?.webview.postMessage({ type: 'chatError', error: em });
    }
  }

  private async _generateContent(chapterId: string): Promise<void> {
    this._view?.webview.postMessage({ type: 'contentLoading', chapterId });
    try {
      const result = await this._generator.generate(this._courseId, chapterId);
      this._view?.webview.postMessage({ type: 'contentLoaded', chapterId: result.chapterId, title: result.title, markdown: result.markdown });
      const progress = this._progress.markInProgress(this._courseId, chapterId);
      this._view?.webview.postMessage({ type: 'progressUpdate', progress });
    } catch (err) {
      let em: string;
      if (err instanceof AuthError) em = err.message;
      else if (err instanceof DeepSeekError) em = err.message;
      else em = `内容生成失败：${(err as Error).message || '未知错误'}`;
      this._view?.webview.postMessage({ type: 'contentError', chapterId, error: em });
    }
  }

  private async _regenerateContent(chapterId: string): Promise<void> {
    this._view?.webview.postMessage({ type: 'contentLoading', chapterId });
    try {
      const result = await this._generator.regenerate(this._courseId, chapterId);
      this._view?.webview.postMessage({ type: 'contentLoaded', chapterId: result.chapterId, title: result.title, markdown: result.markdown });
    } catch (err) {
      this._view?.webview.postMessage({ type: 'contentError', chapterId, error: (err as Error).message || '内容重新生成失败' });
    }
  }

  postMessage(message: Record<string, unknown>): void {
    this._view?.webview.postMessage(message);
  }
}

function getNonce(): string {
  let text = '';
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 32; i++) text += possible.charAt(Math.floor(Math.random() * possible.length));
  return text;
}
