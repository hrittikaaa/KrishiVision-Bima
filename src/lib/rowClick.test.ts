import { describe, expect, it, vi } from 'vitest';
import type { MouseEvent } from 'react';
import { rowClick } from './rowClick';

/** Minimal stand-in for a click event whose target is (or is inside) the given element kind. */
const clickOn = (insideInteractive: boolean) => ({ target: { closest: (sel: string) => (insideInteractive && sel.includes('button') ? {} : null) } }) as unknown as MouseEvent;

describe('rowClick', () => {
  it('runs the row action when the click lands on plain cell content', () => {
    const go = vi.fn();
    rowClick(go)(clickOn(false));
    expect(go).toHaveBeenCalledTimes(1);
  });
  it('leaves clicks on buttons, links and form controls to those controls', () => {
    const go = vi.fn();
    rowClick(go)(clickOn(true));
    expect(go).not.toHaveBeenCalled();
  });
});
