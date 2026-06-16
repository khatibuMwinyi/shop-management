"use client";

import { useEffect, useRef, type RefObject } from "react";

type Options = {
  onBarcode: (code: string) => void;
  minLength?: number;
  maxInterval?: number;
  targetRef?: RefObject<HTMLInputElement | null>;
};

export function useBarcodeScanner({ onBarcode, minLength = 8, maxInterval = 80, targetRef }: Options) {
  const buffer = useRef("");
  const lastTime = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if (targetRef?.current && document.activeElement !== targetRef.current) {
        return;
      }

      const now = Date.now();

      if (e.key === "Enter") {
        const code = buffer.current.trim();
        if (code.length >= minLength) {
          onBarcode(code);
        }
        buffer.current = "";
        lastTime.current = 0;
        e.preventDefault();
        return;
      }

      if (e.key.length === 1) {
        if (now - lastTime.current > maxInterval && lastTime.current !== 0) {
          buffer.current = "";
        }
        buffer.current += e.key;
        lastTime.current = now;

        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          buffer.current = "";
        }, 300);
      }
    }

    document.addEventListener("keydown", handler);
    return () => {
      document.removeEventListener("keydown", handler);
      clearTimeout(timer.current);
    };
  }, [onBarcode, minLength, maxInterval, targetRef]);
}
