/**
 * The one gesture the feed needs: a pointer that may become a swipe or a scrub.
 *
 * - Move far enough in a direction and release: a swipe (up and down travel through time,
 *   left and right open the two doors).
 * - Hold still past HOLD_MS without releasing: scrubbing begins, and from then on sideways
 *   movement runs time continuously until the pointer lifts. Parts of the screen can refuse
 *   to start a scrub — the ring has its own longer press, which opens Truth — and a swipe
 *   that begins there still travels as usual.
 *
 * Only one of the two can happen for a given pointer, so a scrub never also fires a swipe.
 */
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

export type Direction = 'up' | 'down' | 'left' | 'right';

/** Travel before a drag counts as a swipe, in CSS pixels. */
export const SWIPE_PX = 48;
/** A still press this long starts scrubbing. */
export const HOLD_MS = 450;
/** Pixels of sideways travel per hour of scrubbed time. */
export const SCRUB_PX_PER_HOUR = 24;

export interface GestureHandlers {
  onPointerDown(e: ReactPointerEvent): void;
  onPointerMove(e: ReactPointerEvent): void;
  onPointerUp(e: ReactPointerEvent): void;
  onPointerCancel(e: ReactPointerEvent): void;
  onContextMenu(e: { preventDefault(): void }): void;
}

export interface UseGestureOptions {
  onSwipe(direction: Direction): void;
  /** Called with hours offset from where the scrub began, while scrubbing. */
  onScrub?(hours: number): void;
  /** Called when a scrub ends, with the final offset. */
  onScrubEnd?(hours: number): void;
  /** Whether a press starting on this element may become a scrub. Default: anywhere. */
  scrubAllowed?(target: Element | null): boolean;
  disabled?: boolean;
}

export function useGesture({ onSwipe, onScrub, onScrubEnd, scrubAllowed, disabled }: UseGestureOptions): {
  handlers: GestureHandlers;
  scrubbing: boolean;
} {
  const origin = useRef<{ x: number; y: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mode = useRef<'pending' | 'swiping' | 'scrubbing'>('pending');
  const [scrubbing, setScrubbing] = useState(false);

  const clear = useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    origin.current = null;
    mode.current = 'pending';
  }, []);

  useEffect(() => clear, [clear]);

  const handlers: GestureHandlers = {
    onPointerDown(e) {
      if (disabled || e.button !== 0) return;
      clear();
      origin.current = { x: e.clientX, y: e.clientY };
      if (scrubAllowed && !scrubAllowed(e.target as Element | null)) return;
      timer.current = setTimeout(() => {
        if (mode.current !== 'pending') return;
        mode.current = 'scrubbing';
        setScrubbing(true);
        onScrub?.(0);
        if (navigator.vibrate) navigator.vibrate(8);
      }, HOLD_MS);
    },

    onPointerMove(e) {
      const o = origin.current;
      if (!o) return;
      const dx = e.clientX - o.x;
      const dy = e.clientY - o.y;

      if (mode.current === 'scrubbing') {
        onScrub?.(dx / SCRUB_PX_PER_HOUR);
        return;
      }
      // Moving before the hold elapses means this is a swipe, not a scrub.
      if (Math.hypot(dx, dy) > 10) {
        mode.current = 'swiping';
        if (timer.current !== null) clearTimeout(timer.current);
        timer.current = null;
      }
    },

    onPointerUp(e) {
      const o = origin.current;
      const was = mode.current;
      const dx = o ? e.clientX - o.x : 0;
      const dy = o ? e.clientY - o.y : 0;
      clear();

      if (was === 'scrubbing') {
        setScrubbing(false);
        onScrubEnd?.(dx / SCRUB_PX_PER_HOUR);
        return;
      }
      if (!o) return;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_PX) return;
      if (Math.abs(dy) >= Math.abs(dx)) onSwipe(dy < 0 ? 'up' : 'down');
      else onSwipe(dx < 0 ? 'left' : 'right');
    },

    onPointerCancel() {
      const was = mode.current;
      clear();
      if (was === 'scrubbing') {
        setScrubbing(false);
        onScrubEnd?.(0);
      }
    },

    onContextMenu(e) {
      e.preventDefault();
    },
  };

  return { handlers, scrubbing };
}
