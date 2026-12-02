import { create } from 'zustand';

/** UI-only state shared between the header search and the pages it filters. */
interface UiState {
  q: string;
  loanQ: string;
  railOpen: boolean;
  setQ: (q: string) => void;
  setLoanQ: (q: string) => void;
  toggleRail: () => void;
}

export const useUi = create<UiState>()((set) => ({
  q: '',
  loanQ: '',
  railOpen: false,
  setQ: (q) => set({ q }),
  setLoanQ: (loanQ) => set({ loanQ }),
  toggleRail: () => set((s) => ({ railOpen: !s.railOpen })),
}));
