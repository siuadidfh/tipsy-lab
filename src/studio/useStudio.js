import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { attachStudio } from './controller';

// In React a child's layout effect may publish the first scene before the
// parent's effect has created a context. Retain it and replay on attachment.
export function useStudio() {
  const host = useRef(null);
  const engine = useRef(null);
  const latest = useRef(null);
  const [fallback, setFallback] = useState(false);
  const update = useCallback((frame, element) => {
    if (!element) return;
    latest.current = [frame, element];
    engine.current?.update(frame, element);
  }, []);
  useLayoutEffect(() => {
    const renderer = attachStudio(host.current, setFallback);
    engine.current = renderer;
    if (renderer && latest.current) renderer.update(...latest.current);
    return () => {
      renderer?.dispose();
      engine.current = null;
    };
  }, []);
  return { host, update, fallback };
}
