import { useAppStore } from '@/store'
import type { Commit } from '@/types'

export default function CommitTimeline() {
  const commits = useAppStore((s) => s.commits)
  const currentIndex = useAppStore((s) => s.currentCommitIndex)
  const setCurrentIndex = useAppStore((s) => s.setCurrentCommitIndex)

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr)
      return d.toLocaleDateString('zh-CN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return dateStr
    }
  }

  const shortenHash = (hash: string) => hash.slice(0, 7)

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-3 border-b border-[#30363d]">
        <h3 className="text-xs font-semibold text-[#8b949e] uppercase tracking-wider">
          Commit 历史
        </h3>
        <p className="text-xs text-[#484f58] mt-1">{commits.length} 个版本</p>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
        {commits.map((commit: Commit, idx: number) => {
          const isSelected = idx === currentIndex
          return (
            <button
              key={commit.hash}
              onClick={() => setCurrentIndex(idx)}
              className={`w-full text-left px-3 py-2.5 rounded-lg transition-all relative group ${
                isSelected
                  ? 'bg-[#00d4aa]/10 border border-[#00d4aa]/30'
                  : 'hover:bg-[#1c2128] border border-transparent'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="relative mt-1 flex-shrink-0">
                  <div
                    className={`w-3 h-3 rounded-full transition-all ${
                      isSelected
                        ? 'bg-[#00d4aa] shadow-[0_0_8px_#00d4aa60]'
                        : 'bg-[#30363d] group-hover:bg-[#484f58]'
                    }`}
                  />
                  {idx < commits.length - 1 && (
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 w-px h-[calc(100%+4px)] bg-[#21262d]" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm truncate ${isSelected ? 'text-[#00d4aa]' : 'text-[#e6edf3]'}`}>
                    {commit.message}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-[#484f58] font-mono">
                      {shortenHash(commit.hash)}
                    </span>
                    <span className="text-xs text-[#484f58]">·</span>
                    <span className="text-xs text-[#484f58]">
                      {commit.author}
                    </span>
                  </div>
                  <p className="text-xs text-[#30363d] mt-0.5">
                    {formatDate(commit.date)}
                  </p>
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
