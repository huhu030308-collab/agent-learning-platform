import * as vscode from 'vscode';

export interface DeepSeekConfig {
  apiKey: string;
  model: string;
  baseUrl: string;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatOptions {
  temperature?: number;
  maxTokens?: number;
}

const DEFAULT_BASE_URL = 'https://api.deepseek.com';
const DEFAULT_MODEL = 'deepseek-chat';

/**
 * Read LLM configuration from VS Code settings.
 */
export function getDeepSeekConfig(): DeepSeekConfig {
  const config = vscode.workspace.getConfiguration('agentLearningAssistant');
  return {
    apiKey: config.get<string>('apiKey') || process.env.DEEPSEEK_API_KEY || '',
    model: config.get<string>('model') || DEFAULT_MODEL,
    baseUrl: config.get<string>('baseUrl') || DEFAULT_BASE_URL,
  };
}

export class DeepSeekError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
    public readonly rawError?: unknown
  ) {
    super(message);
    this.name = 'DeepSeekError';
  }
}

export class AuthError extends DeepSeekError {
  constructor() {
    super('API Key 无效或未配置。请在 VS Code 设置中配置 agentLearningAssistant.apiKey，或在环境变量中设置 DEEPSEEK_API_KEY。');
    this.name = 'AuthError';
  }
}

export class RateLimitError extends DeepSeekError {
  constructor() {
    super('API 请求频率超限，请稍后重试。');
    this.name = 'RateLimitError';
  }
}

export class NetworkError extends DeepSeekError {
  constructor(message: string) {
    super(`网络请求失败：${message}。请检查网络连接和 API Base URL 配置。`);
    this.name = 'NetworkError';
  }
}

/**
 * OpenAI-compatible client for DeepSeek V4.
 * Reads config dynamically on every call, so API key changes take effect immediately.
 */
export class DeepSeekClient {
  private _getConfig(): DeepSeekConfig {
    return getDeepSeekConfig();
  }

  /**
   * Non-streaming chat completion. Used for content generation.
   */
  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<string> {
    const config = this._getConfig();
    if (!config.apiKey) {
      throw new AuthError();
    }

    const url = `${config.baseUrl}/v1/chat/completions`;

    const body = JSON.stringify({
      model: config.model,
      messages,
      temperature: options?.temperature ?? 0.3,
      max_tokens: options?.maxTokens ?? 4096,
      stream: false,
    });

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`,
        },
        body,
      });

      if (response.status === 401) {
        throw new AuthError();
      }
      if (response.status === 429) {
        throw new RateLimitError();
      }
      if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        throw new DeepSeekError(
          `API 返回错误 (${response.status})：${errorText.slice(0, 200)}`,
          response.status
        );
      }

      const data = await response.json();
      return data.choices?.[0]?.message?.content ?? '';
    } catch (err) {
      if (err instanceof DeepSeekError) {
        throw err;
      }
      throw new NetworkError((err as Error).message || '未知错误');
    }
  }

  /**
   * Streaming chat completion. Used by chat panel (Sprint 3+).
   */
  async chatStream(
    messages: ChatMessage[],
    onChunk: (chunk: string) => void,
    options?: ChatOptions
  ): Promise<string> {
    const config = this._getConfig();
    if (!config.apiKey) {
      throw new AuthError();
    }

    const url = `${config.baseUrl}/v1/chat/completions`;

    const body = JSON.stringify({
      model: config.model,
      messages,
      temperature: options?.temperature ?? 0.3,
      max_tokens: options?.maxTokens ?? 4096,
      stream: true,
    });

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`,
        },
        body,
      });

      if (response.status === 401) {
        throw new AuthError();
      }
      if (response.status === 429) {
        throw new RateLimitError();
      }
      if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        throw new DeepSeekError(
          `API 返回错误 (${response.status})：${errorText.slice(0, 200)}`,
          response.status
        );
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new DeepSeekError('无法读取流式响应');
      }

      const decoder = new TextDecoder();
      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter((line) => line.trim().startsWith('data:'));

        for (const line of lines) {
          const data = line.replace('data:', '').trim();
          if (data === '[DONE]') {
            continue;
          }
          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              fullContent += content;
              onChunk(content);
            }
          } catch {
            // Skip malformed SSE chunks
          }
        }
      }

      return fullContent;
    } catch (err) {
      if (err instanceof DeepSeekError) {
        throw err;
      }
      throw new NetworkError((err as Error).message || '未知错误');
    }
  }
}
