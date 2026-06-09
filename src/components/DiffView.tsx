import { useMemo } from 'react'
import { useAppStore } from '@/store'
import { useLoadVersion } from '@/hooks/useLoadVersion'
import type { CssRule, CssDiffModified } from '@/types'

interface DiffDisplay {
  selector: string
  type: 'added' | 'removed' | 'modified'
  property: string
  oldValue?: string
  newValue?: string
}

export default function DiffView() {
  const commits = useAppStore((s) => s.commits)
  const compareLeftIndex = useAppStore((s) => s.compareLeftIndex)
  const compareRightIndex = useAppStore((s) => s.compareRightIndex)
  const versionRules = useAppStore((s) => s.versionRules)
  const setCompareLeftIndex = useAppStore((s) => s.setCompareLeftIndex)
  const setCompareRightIndex = useAppStore((s) => s.setCompareRightIndex)

  const leftHash = compareLeftIndex !== null ? commits[compareLeftIndex]?.hash : null
  const rightHash = compareRightIndex !== null ? commits[compareRightIndex]?.hash : null

  useLoadVersion(leftHash)
  useLoadVersion(rightHash)

  const diffs = useMemo((): DiffDisplay[] => {
    if (!leftHash || !rightHash) return []
    const sourceRules = versionRules.get(leftHash) || []
    const targetRules = versionRules.get(rightHash) || []
    const result: DiffDisplay[] = []

    const sourceMap = new Map<string, Map<string, string>>()
    for (const rule of sourceRules) {
      const m = new Map<string, string>()
      for (const p of rule.properties) m.set(p.property, p.value)
      sourceMap.set(rule.selector, m)
    }
    const targetMap = new Map<string, Map<string, string>>()
    for (const rule of targetRules) {
      const m = new Map<string, string>()
      for (const p of rule.properties) m.set(p.property, p.value)
      targetMap.set(rule.selector, m)
    }

    for (const [sel, props] of targetMap) {
      if (!sourceMap.has(sel)) {
        for (const [p, v] of props) {
          result.push({ selector: sel, type: 'added', property: p, newValue: v })
        }
        continue
      }
      const sp = sourceMap.get(sel)!
      for (const [p, v] of props) {
        if (!sp.has(p)) {
          result.push({ selector: sel, type: 'added', property: p, newValue: v })
        } else if (sp.get(p) !== v) {
          result.push({ selector: sel, type: 'modified', property: p, oldValue: sp.get(p)!, newValue: v })
        }
      }
    }

    for (const [sel, props] of sourceMap) {
      if (!targetMap.has(sel)) {
        for (const [p, v] of props) {
          result.push({ selector: sel, type: 'removed', property: p, oldValue: v })
        }
        continue
      }
      const tp = targetMap.get(sel)!
      for (const [p, v] of props) {
        if (!tp.has(p)) {
          result.push({ selector: sel, type: 'removed', property: p, oldValue: v })
        }
      }
    }

    return result
  }, [leftHash, rightHash, versionRules])

  const typeColor: Record<string, string> = {
    added: 'text-[#3fb950] bg-[#3fb950]/10',
    removed: 'text-[#f85149] bg-[#f85149]/10',
    modified: 'text-[#f0a030] bg-[#f0a030]/10',
  }

  const typeLabel: Record<string, string> = {
    added: '新增',
    removed: '删除',
    modified: '修改',
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-3 border-b border-[#30363d]">
        <h3 className="text-xs font-semibold text-[#8b949e] uppercase tracking-wider mb-2">
          差异对比
        </h3>
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-xs text-[#484f58] mb-1 block">源版本</label>
            <select
              value={compareLeftIndex ?? ''}
              onChange={(e) => setCompareLeftIndex(e.target.value ? Number(e.target.value) : null)}
              className="w-full px-3 py-1.5 bg-[#0d1117] border border-[#30363d] rounded text-sm text-[#e6edf3] focus:outline-none focus:border-[#00d4aa]"
            >
              <option value="">选择版本</option>
              {commits.map((c, i) => (
                <option key={c.hash} value={i}>
                  {c.hash.slice(0, 7)} - {c.message.slice(0, 30)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="text-xs text-[#484f58] mb-1 block">目标版本</label>
            <select
              value={compareRightIndex ?? ''}
              onChange={(e) => setCompareRightIndex(e.target.value ? Number(e.target.value) : null)}
              className="w-full px-3 py-1.5 bg-[#0d1117] border border-[#30363d] rounded text-sm text-[#e6edf3] focus:outline-none focus:border-[#00d4aa]"
            >
              <option value="">选择版本</option>
              {commits.map((c, i) => (
                <option key={c.hash} value={i}>
                  {c.hash.slice(0, 7)} - {c.message.slice(0, 30)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
        {diffs.length === 0 && leftHash && rightHash && (
          <div className="text-center text-[#484f58] text-sm py-8">
            两个版本无差异
          </div>
        )}
        {diffs.length === 0 && (!leftHash || !rightHash) && (
          <div className="text-center text-[#484f58] text-sm py-8">
            请选择两个版本进行对比
          </div>
        )}
        <div className="space-y-1.5">
          {diffs.map((d, i) => (
            <div
              key={`${d.selector}-${d.property}-${d.type}-${i}`}
              className={`px-3 py-2 rounded-lg border ${d.type === 'added' ? 'border-[#3fb950]/20 bg-[#3fb950]/5' : d.type === 'removed' ? 'border-[#f85149]/20 bg-[#f85149]/5' : 'border-[#f0a030]/20 bg-[#f0a030]/5'}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-xs px-1.5 py-0.5 rounded ${typeColor[d.type]}`}>
                  {typeLabel[d.type]}
                </span>
                <span className="text-xs text-[#8b949e] font-mono">{d.selector}</span>
              </div>
              <div className="pl-4">
                <span className="text-xs text-[#e6edf3] font-mono">{d.property}</span>
                {d.oldValue && (
                  <span className="text-xs text-[#f85149] line-through ml-2 font-mono">{d.oldValue}</span>
                )}
                {d.newValue && (
                  <span className="text-xs text-[#3fb950] ml-2 font-mono">{d.newValue}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
