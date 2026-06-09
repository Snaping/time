import { create } from 'zustand'
import type { Commit, CssRule, CssFileInfo } from '@/types'

interface AnimationState {
  playing: boolean
  speed: number
  fromIndex: number
  toIndex: number
  progress: number
}

interface AppStore {
  repoPath: string | null
  branch: string | null
  selectedFile: string | null
  cssFiles: CssFileInfo[]
  commits: Commit[]
  currentCommitIndex: number
  compareLeftIndex: number | null
  compareRightIndex: number | null
  animationState: AnimationState
  versionContents: Map<string, string>
  versionRules: Map<string, CssRule[]>
  isLoading: boolean
  error: string | null

  setRepoPath: (path: string | null) => void
  setBranch: (branch: string | null) => void
  setSelectedFile: (file: string | null) => void
  setCssFiles: (files: CssFileInfo[]) => void
  setCommits: (commits: Commit[]) => void
  setCurrentCommitIndex: (index: number) => void
  setCompareLeftIndex: (index: number | null) => void
  setCompareRightIndex: (index: number | null) => void
  setAnimationState: (state: Partial<AnimationState>) => void
  setVersionContent: (hash: string, content: string) => void
  setVersionRules: (hash: string, rules: CssRule[]) => void
  setIsLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

const initialState = {
  repoPath: null,
  branch: null,
  selectedFile: null,
  cssFiles: [],
  commits: [],
  currentCommitIndex: 0,
  compareLeftIndex: null,
  compareRightIndex: null,
  animationState: {
    playing: false,
    speed: 1,
    fromIndex: 0,
    toIndex: 0,
    progress: 0,
  },
  versionContents: new Map<string, string>(),
  versionRules: new Map<string, CssRule[]>(),
  isLoading: false,
  error: null,
}

export const useAppStore = create<AppStore>((set) => ({
  ...initialState,

  setRepoPath: (path) => set({ repoPath: path }),
  setBranch: (branch) => set({ branch }),
  setSelectedFile: (file) => set({ selectedFile: file }),
  setCssFiles: (files) => set({ cssFiles: files }),
  setCommits: (commits) => set({ commits }),
  setCurrentCommitIndex: (index) => set({ currentCommitIndex: index }),
  setCompareLeftIndex: (index) => set({ compareLeftIndex: index }),
  setCompareRightIndex: (index) => set({ compareRightIndex: index }),
  setAnimationState: (state) =>
    set((s) => ({ animationState: { ...s.animationState, ...state } })),
  setVersionContent: (hash, content) =>
    set((s) => {
      const newMap = new Map(s.versionContents)
      newMap.set(hash, content)
      return { versionContents: newMap }
    }),
  setVersionRules: (hash, rules) =>
    set((s) => {
      const newMap = new Map(s.versionRules)
      newMap.set(hash, rules)
      return { versionRules: newMap }
    }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}))
