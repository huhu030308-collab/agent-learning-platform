import { useState, useEffect, useCallback } from 'react';
import type { TabId, PartOutline, ChapterContent, ChapterOutline, ExtensionMessage, ChatMessageItem, ProgressData, Note, CourseInfo } from './types';
import { useVSCodeAPI } from './hooks/useVSCodeAPI';
import { useMessageListener } from './hooks/useMessageListener';
import { TabBar } from './components/TabBar';
import { LearningPath } from './components/LearningPath';
import { CourseContent } from './components/CourseContent';
import { ChatPanel } from './components/ChatPanel';
import { NotesPanel } from './components/NotesPanel';
import { ProjectGuide } from './components/ProjectGuide';
import { SetupPage } from './components/SetupPage';
import './styles/global.css';

export function App(): JSX.Element {
  const [activeTab, setActiveTab] = useState<TabId>('learning-path');
  const [outline, setOutline] = useState<PartOutline[]>([]);
  const [chapterContent, setChapterContent] = useState<ChapterContent | null>(null);
  const [loadingChapterId, setLoadingChapterId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [progress, setProgress] = useState<ProgressData>({});
  const [notes, setNotes] = useState<Note[]>([]);
  const [requireSetup, setRequireSetup] = useState(false);
  const [courses, setCourses] = useState<CourseInfo[]>([]);
  const [courseId, setCourseId] = useState('');

  // Chat state
  const [chatStreaming, setChatStreaming] = useState(false);
  const [chatStreamChunk, setChatStreamChunk] = useState<string | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);

  // Project guide state
  const [projectChapter, setProjectChapter] = useState<ChapterContent | null>(null);
  const [projectStep, setProjectStep] = useState(1);
  const [projectStepContent, setProjectStepContent] = useState<string | null>(null);
  const [projectStepLoading, setProjectStepLoading] = useState(false);
  const [projectStepError, setProjectStepError] = useState<string | null>(null);

  const vscodeApi = useVSCodeAPI();

  // Find current chapter outline from the loaded outline
  const currentChapterOutline: ChapterOutline | undefined = chapterContent
    ? outline.flatMap(p => p.chapters).find(c => c.id === chapterContent.chapterId)
    : undefined;

  const currentProgressStatus = chapterContent?.chapterId
    ? progress[chapterContent.chapterId]?.status ?? 'not-started'
    : 'not-started';

  const handleMessage = useCallback((message: ExtensionMessage) => {
    switch (message.type) {
      case 'init':
        if (message.outline) setOutline(message.outline);
        if (message.progress) setProgress(message.progress);
        if (message.notes) setNotes(message.notes);
        setRequireSetup(message.requireSetup ?? false);
        if (message.courses) setCourses(message.courses);
        if (message.courseId) setCourseId(message.courseId);
        break;

      case 'contentLoading':
        setLoadingChapterId(message.chapterId);
        break;

      case 'contentLoaded':
        setLoadingChapterId(null);
        setChapterContent({ chapterId: message.chapterId, title: message.title, markdown: message.markdown });
        setActiveTab('course-content');
        break;

      case 'contentError':
        setLoadingChapterId(null);
        setErrorMessage(message.error);
        setActiveTab('course-content');
        break;

      case 'progressUpdate':
        setProgress(message.progress);
        break;

      case 'notesUpdate':
        setNotes(message.notes);
        break;

      case 'chatChunk':
        setChatStreamChunk(message.chunk);
        break;

      case 'chatDone':
        setChatStreaming(false);
        setChatStreamChunk(null);
        break;

      case 'chatError':
        setChatStreaming(false);
        setChatStreamChunk(null);
        setChatError(message.error);
        break;

      case 'projectStepLoading':
        setProjectStepLoading(true);
        setProjectStepContent(null);
        setProjectStepError(null);
        setProjectStep(message.step);
        break;

      case 'projectStepLoaded':
        setProjectStepLoading(false);
        setProjectStepContent(message.content);
        setProjectStep(message.step);
        break;

      case 'projectStepError':
        setProjectStepLoading(false);
        setProjectStepError(message.error);
        break;

      case 'navigate':
        setActiveTab(message.panel as TabId);
        break;

      case 'themeChanged':
        break;
    }
  }, []);

  useMessageListener(handleMessage);

  useEffect(() => {
    if (vscodeApi) {
      (window as any).__vscodePostMessage = (msg: Record<string, unknown>) => vscodeApi.postMessage(msg);
      vscodeApi.postMessage({ type: 'ready' });
    }
  }, [vscodeApi]);

  // Chapter click
  const handleChapterClick = useCallback((chapterId: string) => {
    setActiveTab('course-content');
    setLoadingChapterId(chapterId);
    setErrorMessage(null);
    setChapterContent(null);
    vscodeApi?.postMessage({ type: 'requestContent', chapterId });
  }, [vscodeApi]);

  const handleRegenerate = useCallback(() => {
    if (!chapterContent) return;
    setLoadingChapterId(chapterContent.chapterId);
    setErrorMessage(null);
    vscodeApi?.postMessage({ type: 'requestContentRefresh', chapterId: chapterContent.chapterId });
  }, [chapterContent, vscodeApi]);

  const handleDismissError = useCallback(() => setErrorMessage(null), []);
  const handleReset = useCallback(() => {
    setActiveTab('learning-path');
    setChapterContent(null);
    setLoadingChapterId(null);
    setErrorMessage(null);
  }, []);

  // Mark chapter complete
  const handleMarkComplete = useCallback(() => {
    if (!chapterContent) return;
    vscodeApi?.postMessage({ type: 'markComplete', chapterId: chapterContent.chapterId });
  }, [chapterContent, vscodeApi]);

  // Start project guide (close any existing first)
  const handleStartProject = useCallback(() => {
    if (!chapterContent) return;
    setProjectChapter(chapterContent);
    setProjectStep(1);
    setProjectStepContent(null);
    setProjectStepLoading(false);
    setProjectStepError(null);
  }, [chapterContent]);

  // Request a project guide step
  const handleRequestProjectStep = useCallback((step: number) => {
    if (!projectChapter) return;
    vscodeApi?.postMessage({ type: 'requestProjectGuide', chapterId: projectChapter.chapterId, step });
  }, [projectChapter, vscodeApi]);

  // Close project guide
  const handleCloseProject = useCallback(() => {
    setProjectChapter(null);
  }, []);

  // Notes
  const handleAddNote = useCallback((text: string) => {
    if (!chapterContent) return;
    vscodeApi?.postMessage({ type: 'addNote', chapterId: chapterContent.chapterId, chapterTitle: chapterContent.title, text });
  }, [chapterContent, vscodeApi]);

  const handleDeleteNote = useCallback((noteId: string) => {
    vscodeApi?.postMessage({ type: 'deleteNote', noteId });
  }, [vscodeApi]);

  const handleResetProgress = useCallback(() => {
    vscodeApi?.postMessage({ type: 'resetProgress' });
  }, [vscodeApi]);

  const handleSwitchCourse = useCallback((newCourseId: string) => {
    setCourseId(newCourseId);
    setChapterContent(null);
    setLoadingChapterId(null);
    setErrorMessage(null);
    setProgress({});
    vscodeApi?.postMessage({ type: 'switchCourse', courseId: newCourseId });
  }, [vscodeApi]);

  const handleSaveConfig = useCallback((apiKey: string, model: string, baseUrl: string) => {
    vscodeApi?.postMessage({ type: 'saveConfig', apiKey, model, baseUrl });
  }, [vscodeApi]);

  const handleTabChange = useCallback((tab: TabId) => {
    setActiveTab(tab);
    vscodeApi?.postMessage({ type: 'navigate', panel: tab });
  }, [vscodeApi]);

  // Chat
  const handleSendMessage = useCallback((messages: ChatMessageItem[], chapterContext?: string) => {
    setChatStreaming(true);
    setChatStreamChunk(null);
    setChatError(null);
    vscodeApi?.postMessage({ type: 'chatRequest', messages, chapterContext });
  }, [vscodeApi]);

  const renderActivePanel = (): JSX.Element => {
    switch (activeTab) {
      case 'learning-path':
        return (
          <LearningPath
            outline={outline}
            onChapterClick={handleChapterClick}
            loadingChapterId={loadingChapterId}
            progress={progress}
            onResetProgress={handleResetProgress}
            courses={courses}
            currentCourseId={courseId}
            onSwitchCourse={handleSwitchCourse}
          />
        );
      case 'course-content':
        return (
          <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <CourseContent
              chapterContent={chapterContent}
              loadingChapterId={loadingChapterId}
              errorMessage={errorMessage}
              progressStatus={currentProgressStatus}
              chapterOutline={currentChapterOutline}
              onRegenerate={handleRegenerate}
              onDismissError={handleDismissError}
              onReset={handleReset}
              onMarkComplete={handleMarkComplete}
              onStartProject={handleStartProject}
              onAddNote={handleAddNote}
            />
            {projectChapter && (
              <ProjectGuide
                chapter={projectChapter}
                currentStep={projectStep}
                stepContent={projectStepContent}
                stepLoading={projectStepLoading}
                stepError={projectStepError}
                onRequestStep={handleRequestProjectStep}
                onClose={handleCloseProject}
              />
            )}
          </div>
        );
      case 'chat':
        return (
          <ChatPanel
            chapterContext={chapterContent}
            onSendMessage={handleSendMessage}
            streaming={chatStreaming}
            streamChunk={chatStreamChunk}
            errorMessage={chatError}
          />
        );
      case 'notes':
        return <NotesPanel notes={notes} onDeleteNote={handleDeleteNote} />;
    }
  };

  // Show setup page when no API key configured
  if (requireSetup) {
    return (
      <>
        <TabBar activeTab={activeTab} onTabChange={handleTabChange} />
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <SetupPage onSave={handleSaveConfig} />
        </main>
      </>
    );
  }

  return (
    <>
      <TabBar activeTab={activeTab} onTabChange={handleTabChange} />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {renderActivePanel()}
      </main>
    </>
  );
}
