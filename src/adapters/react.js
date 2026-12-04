// React adapter (no JSX). Usage: <LithaLoaderReact open={loading} progress={pct} drink="cappuccino" />
import { createElement, useEffect, useRef } from 'react';
import { registerLithaLoader } from 'litha-coffee-ps-coder';

registerLithaLoader();

export function LithaLoaderReact({ open = false, progress, drink, messages, readyMessage, colors, sound, volume, delay, onReady, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    ref.current?.configure({ drink, messages, readyMessage, colors, sound, volume, delay });
  }, [drink, messages, readyMessage, colors, sound, volume, delay]);

  useEffect(() => {
    if (progress != null) ref.current?.setProgress(progress);
  }, [progress]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open) {
      el.start();
      // start() resets to indeterminate: re-apply the prop so a static
      // progress value still renders (and is restored when reopening).
      if (progress != null) el.setProgress(progress);
    } else {
      el.stop();
    }
  }, [open, progress]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ready = (e) => onReady?.(e);
    const close = (e) => onClose?.(e);
    el.addEventListener('litha-ready', ready);
    el.addEventListener('litha-close', close);
    return () => { el.removeEventListener('litha-ready', ready); el.removeEventListener('litha-close', close); };
  }, [onReady, onClose]);

  return createElement('litha-loader', { ref });
}

export default LithaLoaderReact;
