import { useMemo } from 'react';

interface VSCodeAPI {
  postMessage(message: Record<string, unknown>): void;
  getState(): unknown;
  setState(state: unknown): void;
}

export function useVSCodeAPI(): VSCodeAPI | null {
  const api = useMemo(() => {
    try {
      return acquireVsCodeApi();
    } catch {
      // Not running inside VS Code webview (dev mode)
      return null;
    }
  }, []);

  return api;
}
