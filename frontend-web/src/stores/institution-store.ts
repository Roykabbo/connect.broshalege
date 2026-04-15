import { create } from "zustand";
import { persist } from "zustand/middleware";

interface InstitutionState {
  activeInstitutionId: string | null;
  activeInstitutionName: string | null;
  setActiveInstitution: (id: string, name: string) => void;
  clearActiveInstitution: () => void;
}

export const useInstitutionStore = create<InstitutionState>()(
  persist(
    (set) => ({
      activeInstitutionId: null,
      activeInstitutionName: null,
      setActiveInstitution: (id, name) =>
        set({ activeInstitutionId: id, activeInstitutionName: name }),
      clearActiveInstitution: () =>
        set({ activeInstitutionId: null, activeInstitutionName: null }),
    }),
    {
      name: "broshalege-institution",
    }
  )
);
