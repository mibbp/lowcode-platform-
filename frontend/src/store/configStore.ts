import { create } from 'zustand';

export type ComponentType = 'input' | 'button' | 'label' | 'table' | 'select';

export interface ComponentData {
  id: string;
  type: ComponentType;
  label: string;
  x: number;
  y: number;
  dataSourceId?: string; 
  // NEW: Logical bindings
  bindKey?: string;        // The page state variable name to sync with (for inputs)
  actionType?: 'RELOAD';   // The action to perform (for buttons)
  actionTargetId?: string; // ID of the component to refresh
}

interface ConfigState {
  components: ComponentData[];
  selectedId: string | null;
  addComponent: (comp: ComponentData) => void;
  updateComponent: (id: string, updates: Partial<ComponentData>) => void;
  selectComponent: (id: string | null) => void;
  setComponents: (comps: ComponentData[]) => void;
}

export const useConfigStore = create<ConfigState>((set) => ({
  components: [],
  selectedId: null,
  addComponent: (comp) => set((state) => ({ components: [...state.components, comp] })),
  updateComponent: (id, updates) => set((state) => ({
    components: state.components.map(c => c.id === id ? { ...c, ...updates } : c)
  })),
  selectComponent: (id) => set({ selectedId: id }),
  setComponents: (comps) => set({ components: comps }),
}));
