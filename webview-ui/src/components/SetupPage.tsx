import { useState, useCallback } from 'react';
import './SetupPage.css';

interface SetupPageProps {
  onSave: (apiKey: string, model: string, baseUrl: string) => void;
}

export function SetupPage({ onSave }: SetupPageProps): JSX.Element {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('deepseek-chat');
  const [baseUrl, setBaseUrl] = useState('https://api.deepseek.com');

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      onSave(apiKey.trim(), model.trim(), baseUrl.trim());
    }
  }, [apiKey, model, baseUrl, onSave]);

  return (
    <div className="setup-page">
      <div className="setup-header">
        <div className="setup-icon">🤖</div>
        <h2 className="setup-title">欢迎使用 Agent 学习助手</h2>
        <p className="setup-subtitle">请配置 DeepSeek API Key 以开始学习</p>
      </div>

      <form className="setup-form" onSubmit={handleSubmit}>
        <div className="setup-field">
          <label htmlFor="apiKey">API Key *</label>
          <input
            id="apiKey"
            className="setup-input"
            type="password"
            placeholder="sk-..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            autoFocus
          />
          <p className="hint">
            <a href="https://platform.deepseek.com/api_keys" style={{ color: 'var(--vscode-textLink-foreground)' }}>
              获取 DeepSeek API Key
            </a>
          </p>
        </div>

        <div className="setup-field">
          <label htmlFor="model">模型</label>
          <input
            id="model"
            className="setup-input"
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          />
          <p className="hint">默认 deepseek-chat，也可使用其他 OpenAI 兼容模型</p>
        </div>

        <div className="setup-field">
          <label htmlFor="baseUrl">API 地址</label>
          <input
            id="baseUrl"
            className="setup-input"
            type="text"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
          />
          <p className="hint">默认 DeepSeek 官方地址，可切换为其他 OpenAI 兼容端点</p>
        </div>

        <button
          className="setup-submit"
          type="submit"
          disabled={!apiKey.trim()}
        >
          保存并开始学习
        </button>
      </form>
    </div>
  );
}
