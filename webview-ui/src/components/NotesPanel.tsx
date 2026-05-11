import type { Note } from '../types';
import './NotesPanel.css';

interface NotesPanelProps {
  notes: Note[];
  onDeleteNote: (noteId: string) => void;
}

export function NotesPanel({ notes, onDeleteNote }: NotesPanelProps): JSX.Element {
  if (!notes || notes.length === 0) {
    return (
      <div className="panel placeholder-panel">
        <h3 className="panel-title">我的笔记</h3>
        <div className="empty-state">
          <span className="codicon codicon-note empty-icon" />
          <p className="empty-title">暂无笔记</p>
          <p className="empty-description">
            在课程内容中选中文字，点击「添加到笔记」按钮即可保存。
          </p>
        </div>
      </div>
    );
  }

  // Group notes by chapter
  const grouped: Record<string, Note[]> = {};
  for (const note of notes) {
    const key = note.chapterId;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(note);
  }

  const formatTime = (ts: number): string => {
    const d = new Date(ts);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <div className="notes-panel">
      <h3 className="panel-title">我的笔记</h3>
      {Object.entries(grouped).map(([chapterId, chapterNotes]) => (
        <div key={chapterId} className="notes-group">
          <div className="notes-group-title">{chapterNotes[0].chapterTitle}</div>
          {chapterNotes.map((note) => (
            <div key={note.id} className="note-item">
              <button
                className="note-delete-btn"
                onClick={() => onDeleteNote(note.id)}
                title="删除笔记"
              >
                ✕
              </button>
              <div>{note.text}</div>
              <span className="note-time">{formatTime(note.createdAt)}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
