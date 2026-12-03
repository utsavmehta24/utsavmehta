import { create } from 'zustand';

export interface LoaderState {
  done: boolean;
  markDone: () => void;
}

export const useLoaderStore = create<LoaderState>()((set) => ({
  done: false,
  markDone: () => set((s) => (s.done ? s : { done: true })),
}));
