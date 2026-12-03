import { useStore, type Mode } from '@/state/store';

export const MODE_KEY = 'um-mode';
export const BANNER_KEY = 'um-mode-banner-dismissed';

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable (private mode): the choice just will not persist */
  }
}

function asMode(value: string | null): Mode | null {
  return value === 'recruiter' || value === 'immersive' ? value : null;
}

/** The URL param wins over storage. Returns null when the visitor has not chosen. */
export function readInitialMode(): Mode | null {
  if (typeof window === 'undefined') return null;
  return asMode(new URLSearchParams(window.location.search).get('mode')) ?? asMode(read(MODE_KEY));
}

export function hasChosenMode(): boolean {
  return readInitialMode() !== null;
}

/** Called once at module load so the heavy scene never mounts for recruiter visitors. */
export function applyInitialMode(): void {
  const initial = readInitialMode();
  if (initial) useStore.setState({ mode: initial });
}

/** A deliberate choice by the visitor: switch, remember it. */
export function chooseMode(mode: Mode): void {
  write(MODE_KEY, mode);
  useStore.getState().setMode(mode);
}

export function bannerDismissed(): boolean {
  return read(BANNER_KEY) === '1';
}

export function dismissBanner(): void {
  write(BANNER_KEY, '1');
}
