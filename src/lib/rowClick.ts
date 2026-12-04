import type { MouseEvent } from 'react';

/** Makes a whole table row clickable without double-firing the buttons and links inside it. Pair with the `clickable` row class. */
export const rowClick = (go: () => void) => (e: MouseEvent) => {
  if ((e.target as HTMLElement).closest('a,button,input,select,label')) return;
  go();
};
