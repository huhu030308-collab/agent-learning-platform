import { useEffect, useRef } from 'react';
import type { ExtensionMessage } from '../types';

export function useMessageListener(
  handler: (message: ExtensionMessage) => void
): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const listener = (event: MessageEvent<ExtensionMessage>) => {
      handlerRef.current(event.data);
    };
    window.addEventListener('message', listener);
    return () => window.removeEventListener('message', listener);
  }, []);
}
