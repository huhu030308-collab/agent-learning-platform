import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import type { ChatMessageItem, ChapterContent } from '../types';
import './ChatPanel.css';

const MIN_INPUT_HEIGHT = 60;
const MAX_INPUT_RATIO = 0.55;

interface ChatPanelProps {
  chapterContext: ChapterContent | null;
  onSendMessage: (messages: ChatMessageItem[], chapterContext?: string) => void;
  streaming: boolean;
  streamChunk: string | null;
  errorMessage: string | null;
}

const WELCOME_EXAMPLES = [
  '什么是 ReAct Agent？它和 Plan-and-Solve 有什么区别？',
  'MCP 协议和 Agent Skills 是什么关系？',
  '帮我分析 RocketMQ 消费者实例信息',
];

export function ChatPanel({
  chapterContext,
  onSendMessage,
  streaming,
  streamChunk,
  errorMessage,
}: ChatPanelProps): JSX.Element {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [streamingContent, setStreamingContent] = useState('');
  const [inputHeight, setInputHeight] = useState(80);
  const [dragging, setDragging] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartY = useRef(0);
  const dragStartHeight = useRef(0);

  // Handle stream updates: append chunk to streamingContent
  useEffect(() => {
    if (streamChunk !== null) {
      setStreamingContent((prev) => prev + streamChunk);
    }
  }, [streamChunk]);

  // When streaming is done, finalize the assistant message
  useEffect(() => {
    if (!streaming && streamingContent) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: streamingContent },
      ]);
      setStreamingContent('');
    }
  }, [streaming, streamingContent]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, streamingContent]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Build chapter context string if available
  const getChapterContext = useCallback((): string | undefined => {
    if (!chapterContext) return undefined;
    // Send the title and first ~800 chars as context
    const summary = chapterContext.markdown.slice(0, 800);
    return `章节标题：${chapterContext.title}\n\n章节内容摘要：\n${summary}`;
  }, [chapterContext]);

  const handleSend = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed || streaming) return;

    const userMsg: ChatMessageItem = { role: 'user', content: trimmed };
    const updatedMessages = [...messages, userMsg];

    setMessages(updatedMessages);
    setInput('');
    setStreamingContent('');

    onSendMessage(updatedMessages, getChapterContext());
  }, [input, messages, streaming, onSendMessage, getChapterContext]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  const handleExampleClick = useCallback((example: string) => {
    setInput(example);
    inputRef.current?.focus();
  }, []);

  // Drag-to-resize divider handlers
  const handleDividerMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragStartY.current = e.clientY;
    dragStartHeight.current = inputHeight;
    setDragging(true);
  }, [inputHeight]);

  useEffect(() => {
    if (!dragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const delta = dragStartY.current - e.clientY;
      const containerH = containerRef.current?.clientHeight ?? 400;
      const maxH = Math.max(MIN_INPUT_HEIGHT, containerH * MAX_INPUT_RATIO);
      const newH = Math.min(maxH, Math.max(MIN_INPUT_HEIGHT, dragStartHeight.current + delta));
      setInputHeight(newH);
    };

    const handleMouseUp = () => setDragging(false);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragging]);

  const inputContainerStyle = useMemo(() => ({
    height: inputHeight,
  }), [inputHeight]);

  const hasHistory = messages.length > 0;
  const isStreamActive = streaming || streamingContent !== '';

  return (
    <div className="chat-container" ref={containerRef}>
      <div className="chat-message-list" ref={listRef}>
        {/* Welcome state */}
        {!hasHistory && !isStreamActive && (
          <div className="chat-welcome">
            <span className="codicon codicon-comment-discussion chat-welcome-icon" />
            <p className="chat-welcome-title">你好！我是你的 AI 学习助手</p>
            <p className="chat-welcome-text">
              由 DeepSeek V4 驱动。随时向我提问 Agent 开发相关问题：
            </p>
            <ul className="chat-welcome-examples">
              {WELCOME_EXAMPLES.map((ex, i) => (
                <li key={i} onClick={() => handleExampleClick(ex)}>
                  &quot;{ex}&quot;
                </li>
              ))}
            </ul>
            {chapterContext && (
              <p className="chat-welcome-text" style={{ marginTop: '8px' }}>
                💡 当前上下文：正在学习「{chapterContext.title}」，相关问题会结合章节内容回答。
              </p>
            )}
          </div>
        )}

        {/* Message history */}
        {messages.map((msg, i) => (
          <div key={i} className={`chat-bubble ${msg.role}`}>
            <div className="chat-bubble-content">{msg.content}</div>
          </div>
        ))}

        {/* Streaming message */}
        {isStreamActive && (
          <div className="chat-bubble assistant">
            <div className={`chat-bubble-content${streaming ? ' streaming' : ''}`}>
              {streamingContent || '...'}
            </div>
          </div>
        )}

        {/* Error message */}
        {errorMessage && (
          <div className="chat-error">
            <span className="codicon codicon-error" /> {errorMessage}
          </div>
        )}
      </div>

      {/* Resize divider */}
      <div
        className={`chat-divider${dragging ? ' active' : ''}`}
        onMouseDown={handleDividerMouseDown}
      />

      {/* Input area */}
      <div className="chat-input-container" style={inputContainerStyle}>
        <textarea
          ref={inputRef}
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入你的问题... (Enter 发送, Shift+Enter 换行)"
          disabled={streaming}
          rows={2}
        />
        <button
          className="chat-send-btn"
          onClick={handleSend}
          disabled={streaming || !input.trim()}
          title="发送"
        >
          <span className="codicon codicon-send" /> 发送
        </button>
      </div>
    </div>
  );
}
