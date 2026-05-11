import { useState, useEffect, useCallback, useRef } from 'react';
import type { ChapterContent, ChapterOutline, ProgressStatus } from '../types';
import { MarkdownRenderer } from '../utils/markdown';
import './panel.css';
import './Markdown.css';

interface CourseContentProps {
  chapterContent: ChapterContent | null;
  loadingChapterId: string | null;
  errorMessage: string | null;
  progressStatus: ProgressStatus;
  chapterOutline?: ChapterOutline;
  onRegenerate: () => void;
  onDismissError: () => void;
  onReset: () => void;
  onMarkComplete: () => void;
  onStartProject: () => void;
  onAddNote: (text: string) => void;
}

const loadingStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '32px 16px',
  textAlign: 'center',
  gap: '8px',
  flex: 1,
};

export function CourseContent({
  chapterContent,
  loadingChapterId,
  errorMessage,
  progressStatus,
  chapterOutline,
  onRegenerate,
  onDismissError,
  onReset,
  onMarkComplete,
  onStartProject,
  onAddNote,
}: CourseContentProps): JSX.Element {
  const [selection, setSelection] = useState<{ text: string; x: number; y: number } | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Listen for text selection
  useEffect(() => {
    const handleMouseUp = () => {
      setTimeout(() => {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed || !sel.toString().trim()) {
          setSelection(null);
          return;
        }
        const text = sel.toString().trim();
        if (text.length < 5) {
          setSelection(null);
          return;
        }
        // Check if selection is inside this component
        if (contentRef.current && contentRef.current.contains(sel.anchorNode)) {
          const range = sel.getRangeAt(0);
          const rect = range.getBoundingClientRect();
          setSelection({ text, x: rect.left + rect.width / 2, y: rect.top });
        } else {
          setSelection(null);
        }
      }, 0);
    };

    document.addEventListener('mouseup', handleMouseUp);
    return () => document.removeEventListener('mouseup', handleMouseUp);
  }, []);

  const handleAddNote = useCallback(() => {
    if (selection) {
      onAddNote(selection.text);
      setSelection(null);
      window.getSelection()?.removeAllRanges();
    }
  }, [selection, onAddNote]);
  // Loading state
  if (loadingChapterId) {
    return (
      <div className="panel" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div className="content-header">
          <h3 className="panel-title">课程内容</h3>
        </div>
        <div style={loadingStyle}>
          <span className="codicon codicon-loading codicon-modifier-spin" style={{ fontSize: '28px', color: 'var(--vscode-textLink-foreground)' }} />
          <p style={{ fontSize: '13px', color: 'var(--vscode-foreground)' }}>正在生成课程内容...</p>
          <p style={{ fontSize: '11px', color: 'var(--vscode-descriptionForeground)' }}>AI 正在根据课程大纲生成教学内容，请稍候（约 20-60 秒）</p>
        </div>
      </div>
    );
  }

  // Error state
  if (errorMessage) {
    return (
      <div className="panel">
        <div className="content-header">
          <h3 className="panel-title">课程内容</h3>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button className="vscode-button small" onClick={onDismissError} title="关闭"><span className="codicon codicon-close" /></button>
            <button className="vscode-button small primary" onClick={onRegenerate} title="重试"><span className="codicon codicon-refresh" /></button>
          </div>
        </div>
        <div className="error-state">
          <span className="codicon codicon-error" />
          <p className="error-title">内容加载失败</p>
          <p className="error-message">{errorMessage}</p>
          <div className="error-actions">
            <button className="vscode-button" onClick={onDismissError}><span className="codicon codicon-close" /> 关闭</button>
            <button className="vscode-button primary" onClick={onRegenerate}><span className="codicon codicon-refresh" /> 重试</button>
          </div>
        </div>
      </div>
    );
  }

  // Content loaded
  if (chapterContent) {
    const isCompleted = progressStatus === 'completed';
    const hasProject = chapterOutline?.hasProject ?? false;

    return (
      <div className="panel" ref={contentRef}>
        <div className="content-header">
          <h3 className="panel-title">{chapterContent.title}</h3>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button className="vscode-button small" onClick={onRegenerate} title="重新生成内容"><span className="codicon codicon-refresh" /></button>
          </div>
        </div>
        <MarkdownRenderer markdown={chapterContent.markdown} />

        {/* Floating add-note button */}
        {selection && (
          <button
            className="note-float-btn"
            style={{ left: selection.x, top: selection.y }}
            onClick={handleAddNote}
          >
            💬 添加到笔记
          </button>
        )}

        {/* Complete button */}
        <div className="complete-section">
          <button
            className={`complete-btn${isCompleted ? ' completed' : ''}`}
            onClick={isCompleted ? undefined : onMarkComplete}
            disabled={isCompleted}
          >
            {isCompleted ? '✓ 已完成' : '标记为已完成'}
          </button>
        </div>

        {/* Project entry */}
        {hasProject && (
          <div className="project-entry">
            <button className="project-start-btn" onClick={onStartProject}>
              开始项目实战
            </button>
          </div>
        )}
      </div>
    );
  }

  // Empty state
  return (
    <div className="panel placeholder-panel">
      <div className="content-header">
        <h3 className="panel-title">课程内容</h3>
        <button className="vscode-button small" onClick={onReset} title="刷新面板"><span className="codicon codicon-refresh" /></button>
      </div>
      <div className="empty-state">
        <span className="codicon codicon-book empty-icon" />
        <p className="empty-title">请选择章节</p>
        <p className="empty-description">在左侧「学习路径」面板中点击章节标题，即可查看 AI 生成的课程内容。</p>
        <p className="empty-description">首次加载需要调用 AI 生成内容，后续访问将直接从缓存读取。</p>
      </div>
    </div>
  );
}
