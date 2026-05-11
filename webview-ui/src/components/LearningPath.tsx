import { useState, useMemo } from 'react';
import type { PartOutline, ProgressData, ChapterOutline } from '../types';
import './panel.css';

interface LearningPathProps {
  outline: PartOutline[];
  onChapterClick: (chapterId: string) => void;
  loadingChapterId: string | null;
  progress: ProgressData;
  onResetProgress: () => void;
  courses: { id: string; title: string; author: string }[];
  currentCourseId: string;
  onSwitchCourse: (courseId: string) => void;
}

function StatusIcon({ chapterId, loadingChapterId, progress }: {
  chapterId: string; loadingChapterId: string | null; progress: ProgressData;
}): JSX.Element {
  if (loadingChapterId === chapterId) {
    return <span className="codicon codicon-loading codicon-modifier-spin status-icon" style={{ color: 'var(--vscode-textLink-foreground)' }} />;
  }
  const status = progress[chapterId]?.status;
  if (status === 'completed') return <span style={iconStyles.completed}>✓</span>;
  if (status === 'in-progress') return <span style={iconStyles.inProgress}>●</span>;
  return <span style={iconStyles.notStarted}>○</span>;
}

const iconStyles: Record<string, React.CSSProperties> = {
  completed: { fontSize: '14px', color: '#4caf50', fontWeight: 'bold', width: '16px', flexShrink: 0 },
  inProgress: { fontSize: '14px', color: '#3794ff', width: '16px', flexShrink: 0 },
  notStarted: { fontSize: '14px', color: 'var(--vscode-descriptionForeground)', opacity: 0.4, width: '16px', flexShrink: 0 },
};

export function LearningPath({ outline, onChapterClick, loadingChapterId, progress, onResetProgress, courses, currentCourseId, onSwitchCourse }: LearningPathProps): JSX.Element {
  const [search, setSearch] = useState('');
  const [expandedParts, setExpandedParts] = useState<Set<string>>(() => {
    if (outline.length > 0) return new Set([outline[0].id]);
    return new Set<string>();
  });

  // Filter chapters by search keyword
  const filteredOutline = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return outline;
    return outline
      .map((part) => ({
        ...part,
        chapters: part.chapters.filter((ch) =>
          ch.title.toLowerCase().includes(q) ||
          ch.knowledgePoints.some((kp) => kp.toLowerCase().includes(q))
        ),
      }))
      .filter((part) => part.chapters.length > 0);
  }, [outline, search]);

  const togglePart = (partId: string) => {
    setExpandedParts((prev) => {
      const next = new Set(prev);
      if (next.has(partId)) next.delete(partId);
      else next.add(partId);
      return next;
    });
  };

  // Expand all matching parts when searching
  const allExpanded = search.trim() ? new Set(filteredOutline.map((p) => p.id)) : expandedParts;
  const currentExpanded = search.trim() ? allExpanded : expandedParts;

  const hasProgress = Object.keys(progress).length > 0;

  if (!outline || outline.length === 0) {
    return (
      <div className="panel placeholder-panel">
        <h3 className="panel-title">学习路径</h3>
        <p className="coming-soon">课程大纲加载中...</p>
      </div>
    );
  }

  return (
    <div className="panel placeholder-panel">
      <h3 className="panel-title">学习路径</h3>

      {/* Course selector */}
      {courses.length > 1 && (
        <select
          className="course-selector"
          value={currentCourseId}
          onChange={(e) => onSwitchCourse(e.target.value)}
        >
          {courses.map((c) => (
            <option key={c.id} value={c.id}>{c.title} — {c.author}</option>
          ))}
        </select>
      )}

      {/* Search */}
      <div className="search-box">
        <span className="codicon codicon-search search-icon" />
        <input
          className="search-input"
          type="text"
          placeholder="搜索章节或知识点..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button className="search-clear" onClick={() => setSearch('')}>
            <span className="codicon codicon-close" />
          </button>
        )}
      </div>

      {/* Search empty result */}
      {search && filteredOutline.length === 0 && (
        <p className="coming-soon">未找到匹配的章节</p>
      )}

      <div className="outline-list">
        {filteredOutline.map((part) => {
          const isExpanded = currentExpanded.has(part.id);
          return (
            <div key={part.id}>
              <div
                className="outline-part clickable"
                onClick={() => search ? undefined : togglePart(part.id)}
                role="button" tabIndex={0}
                onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !search) togglePart(part.id); }}
              >
                <span className={`codicon ${isExpanded ? 'codicon-chevron-down' : 'codicon-chevron-right'}`} />
                <strong>{part.title}</strong>
              </div>
              {isExpanded && (
                <ul className="outline-chapters">
                  {part.chapters.map((chapter) => (
                    <li
                      key={chapter.id}
                      className="outline-chapter-item"
                      onClick={() => onChapterClick(chapter.id)}
                      role="button" tabIndex={0}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onChapterClick(chapter.id); }}
                    >
                      <StatusIcon chapterId={chapter.id} loadingChapterId={loadingChapterId} progress={progress} />
                      <span className="chapter-title">第{chapter.order}章 {chapter.title}</span>
                      <span className="chapter-duration">{chapter.estimatedMinutes}分钟</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      {/* Reset button */}
      {hasProgress && (
        <div className="reset-section">
          <button className="reset-btn" onClick={onResetProgress}>
            <span className="codicon codicon-trash" /> 重置全部进度
          </button>
        </div>
      )}
    </div>
  );
}
