import { useEffect, useRef, useMemo } from 'react';
import { MarkdownRenderer } from '../utils/markdown';
import type { ChapterContent } from '../types';
import './ProjectGuide.css';

interface ProjectGuideProps {
  chapter: ChapterContent;
  currentStep: number;
  stepContent: string | null;
  stepLoading: boolean;
  stepError: string | null;
  onRequestStep: (step: number) => void;
  onClose: () => void;
}

const STEP_TITLES = ['需求分析', '架构设计', '核心编码', '测试验证', '回顾总结'];

export function ProjectGuide({
  chapter,
  currentStep,
  stepContent,
  stepLoading,
  stepError,
  onRequestStep,
  onClose,
}: ProjectGuideProps): JSX.Element {
  const requestedRef = useRef(false);

  // Request first step on mount
  useEffect(() => {
    if (!requestedRef.current && !stepContent && !stepLoading) {
      requestedRef.current = true;
      onRequestStep(1);
    }
  }, [stepContent, stepLoading, onRequestStep]);

  const hasPrev = currentStep > 1;
  const hasNext = currentStep < 5;

  const navStyle = useMemo(() => ({
    display: 'flex',
    gap: '6px',
    justifyContent: hasPrev ? 'space-between' : 'flex-end' as const,
    width: '100%',
  }), [hasPrev]);

  return (
    <div className="project-guide-overlay">
      {/* Header */}
      <div className="project-guide-header">
        <span className="project-guide-title">
          项目实战：{chapter.title}
        </span>
        <button className="project-guide-close" onClick={onClose}>
          ✕ 关闭
        </button>
      </div>

      {/* Step indicators */}
      <div className="project-steps">
        {STEP_TITLES.map((title, i) => {
          const step = i + 1;
          let cls = 'project-step-indicator';
          if (step === currentStep && stepLoading) cls += ' active';
          else if (step === currentStep) cls += ' active';
          else if (step < currentStep) cls += ' done';
          return (
            <div key={step} className={cls}>
              <span className="project-step-num">步骤 {step}</span>
              <span className="project-step-label">{title}</span>
            </div>
          );
        })}
      </div>

      {/* Content */}
      <div className="project-guide-content">
        {stepLoading && (
          <div className="project-guide-loading">
            <span className="codicon codicon-loading codicon-modifier-spin" style={{ fontSize: '24px', color: 'var(--vscode-textLink-foreground)' }} />
            <span>AI 正在生成「{STEP_TITLES[currentStep - 1]}」引导内容...</span>
          </div>
        )}

        {stepError && (
          <div className="project-step-error">
            <p style={{ color: 'var(--vscode-errorForeground)', marginBottom: '8px', fontSize: '12px' }}>
              <span className="codicon codicon-error" /> {stepError}
            </p>
            <button className="vscode-button primary" onClick={() => onRequestStep(currentStep)}>
              <span className="codicon codicon-refresh" /> 重试
            </button>
          </div>
        )}

        {stepContent && !stepLoading && (
          <MarkdownRenderer markdown={stepContent} />
        )}
      </div>

      {/* Navigation */}
      <div className="project-guide-nav">
        <div style={navStyle}>
          {hasPrev && (
            <button className="project-nav-btn prev" onClick={() => onRequestStep(currentStep - 1)} disabled={stepLoading}>
              <span className="codicon codicon-chevron-left" /> 上一步
            </button>
          )}
          {hasNext && (
            <button className="project-nav-btn next" onClick={() => onRequestStep(currentStep + 1)} disabled={stepLoading}>
              下一步 <span className="codicon codicon-chevron-right" />
            </button>
          )}
        </div>
        <span style={{ fontSize: '11px', color: 'var(--vscode-descriptionForeground)' }}>
          {currentStep} / 5
        </span>
      </div>
    </div>
  );
}
