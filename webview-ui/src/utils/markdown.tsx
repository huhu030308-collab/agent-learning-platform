import React, { Suspense } from 'react';

let _markedInstance: any = null;

async function loadMarked() {
  const { marked } = await import('marked');
  marked.setOptions({ gfm: true, breaks: true });
  return marked;
}

function getMarked() {
  if (!_markedInstance) {
    _markedInstance = loadMarked();
  }
  return _markedInstance;
}

async function renderMarkdownAsync(markdown: string): Promise<string> {
  try {
    const marked = await getMarked();
    return marked.parse(markdown) as string;
  } catch {
    return `<pre>${markdown.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>`;
  }
}

function MarkdownContent({ markdown }: { markdown: string }): JSX.Element {
  const [html, setHtml] = React.useState<string | null>(null);
  const [error, setError] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    renderMarkdownAsync(markdown)
      .then((result) => { if (!cancelled) setHtml(result); })
      .catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, [markdown]);

  if (error) {
    return <pre style={{ whiteSpace: 'pre-wrap', fontSize: '12px' }}>{markdown}</pre>;
  }

  if (html === null) {
    return <p style={{ fontSize: '12px', color: 'var(--vscode-descriptionForeground)', padding: '8px' }}>正在渲染内容...</p>;
  }

  return <div className="markdown-body" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function MarkdownRenderer({ markdown }: { markdown: string }): JSX.Element {
  return (
    <Suspense fallback={<p style={{ fontSize: '12px', color: 'var(--vscode-descriptionForeground)', padding: '8px' }}>正在加载渲染器...</p>}>
      <MarkdownContent markdown={markdown} />
    </Suspense>
  );
}
