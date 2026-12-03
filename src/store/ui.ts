import { create } from 'zustand';

/** UI-only state shared between the header search and the pages it filters. */
interface UiState {
  q: string;
  loanQ: string;
  farmerQ: string;
  railOpen: boolean;
  setQ: (q: string) => void;
  setLoanQ: (q: string) => void;
  setFarmerQ: (q: string) => void;
  toggleRail: () => void;
}

export const useUi = create<UiState>()((set) => ({
  q: '',
  loanQ: '',
  farmerQ: '',
  railOpen: false,
  setQ: (q) => set({ q }),
  setLoanQ: (loanQ) => set({ loanQ }),
  setFarmerQ: (farmerQ) => set({ farmerQ }),
  toggleRail: () => set((s) => ({ railOpen: !s.railOpen })),
}));
