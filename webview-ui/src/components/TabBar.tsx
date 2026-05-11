import type { TabId, Tab } from '../types';
import './TabBar.css';

const TABS: Tab[] = [
  { id: 'learning-path', label: '学习路径', icon: 'list-tree' },
  { id: 'course-content', label: '课程', icon: 'book' },
  { id: 'chat', label: 'AI 对话', icon: 'comment-discussion' },
  { id: 'notes', label: '笔记', icon: 'note' },
];

interface TabBarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

export function TabBar({ activeTab, onTabChange }: TabBarProps): JSX.Element {
  return (
    <nav className="tab-bar" role="tablist">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
          role="tab"
          aria-selected={activeTab === tab.id}
          onClick={() => onTabChange(tab.id)}
        >
          <span className={`codicon codicon-${tab.icon}`} />
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
