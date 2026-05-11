import * as vscode from 'vscode';
import { SidebarProvider } from './sidebar/provider';
import { DeepSeekClient } from './services/llm/deepseek';
import { ContentGenerator } from './services/content-generator';
import { ContentCache } from './services/cache';
import { CurriculumService } from './services/curriculum';
import { ProgressService } from './services/progress';
import { NotesService } from './services/notes';

export function activate(context: vscode.ExtensionContext): void {
  const llmClient = new DeepSeekClient();
  const cache = new ContentCache(context.globalStorageUri);
  const generator = new ContentGenerator(llmClient, cache);
  const progressService = new ProgressService(context);
  const notesService = new NotesService(context);

  try {
    const defaultId = CurriculumService.getDefaultCourseId();
    if (defaultId) CurriculumService.loadOutline(defaultId);
    console.log('[AgentLearner] Curriculum loaded successfully');
  } catch (err) {
    console.error('[AgentLearner] Failed to load curriculum outline:', err);
    vscode.window.showErrorMessage('Agent 学习助手：无法加载课程大纲，请检查 curriculum/outline.json 文件。');
  }

  const provider = new SidebarProvider(context.extensionUri, generator, llmClient, progressService, notesService);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      'agentLearningAssistant.sidebar',
      provider,
      {
        webviewOptions: {
          retainContextWhenHidden: true,
        },
      }
    )
  );

  context.subscriptions.push(
    vscode.commands.registerCommand(
      'agentLearningAssistant.openPanel',
      () => vscode.commands.executeCommand('workbench.view.extension.agentLearningAssistant')
    )
  );

  // Listen for VS Code theme changes, notify webview
  context.subscriptions.push(
    vscode.window.onDidChangeActiveColorTheme((theme) => {
      const themeValue =
        theme.kind === vscode.ColorThemeKind.Light ||
        theme.kind === vscode.ColorThemeKind.HighContrastLight
          ? 'light'
          : 'dark';
      provider.postMessage({ type: 'themeChanged', theme: themeValue });
    })
  );

  console.log('[AgentLearner] Extension activated');
}

export function deactivate(): void {
  // Subscriptions auto-disposed by VS Code
}
