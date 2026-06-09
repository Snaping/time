import { useRef, useEffect, useCallback, useState } from 'react'
import { Play, Pause, SkipBack, SkipForward, Gauge } from 'lucide-react'
import { useAppStore } from '@/store'
import { useVersionLoader } from '@/hooks/useVersionLoader'
import type { CssRule } from '@/types'

export default function AnimationPlayer() {
  const commits = useAppStore((s) => s.commits)
  const currentCommitIndex = useAppStore((s) => s.currentCommitIndex)
  const setCurrentCommitIndex = useAppStore((s) => s.setCurrentCommitIndex)
  const animationState = useAppStore((s) => s.animationState)
  const setAnimationState = useAppStore((s) => s.setAnimationState)
  const versionContents = useAppStore((s) => s.versionContents)
  const versionRules = useAppStore((s) => s.versionRules)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const rafRef = useRef<number>(0)
  const startTimeRef = useRef<number>(0)
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false)

  const { playing, speed, fromIndex, toIndex, progress } = animationState

  const fromHash = commits[fromIndex]?.hash
  const toHash = commits[toIndex]?.hash
  useVersionLoader([fromHash, toHash])

  const interpolateRules = useCallback(
    (fromRules: CssRule[], toRules: CssRule[], t: number): string => {
      const fromMap = new Map<string, Map<string, string>>()
      for (const rule of fromRules) {
        const m = new Map<string, string>()
        for (const p of rule.properties) m.set(p.property, p.value)
        fromMap.set(rule.selector, m)
      }
      const toMap = new Map<string, Map<string, string>>()
      for (const rule of toRules) {
        const m = new Map<string, string>()
        for (const p of rule.properties) m.set(p.property, p.value)
        toMap.set(rule.selector, m)
      }

      const allSelectors = new Set([...fromMap.keys(), ...toMap.keys()])
      const output: string[] = []

      for (const selector of allSelectors) {
        const fp = fromMap.get(selector) || new Map()
        const tp = toMap.get(selector) || new Map()
        const allProps = new Set([...fp.keys(), ...tp.keys()])
        const props: string[] = []

        for (const prop of allProps) {
          const fv = fp.get(prop)
          const tv = tp.get(prop)
          if (fv === tv) {
            props.push(`  ${prop}: ${fv};`)
          } else if (fv !== undefined && tv !== undefined) {
            const fn = parseFloat(fv)
            const tn = parseFloat(tv)
            if (!isNaN(fn) && !isNaN(tn)) {
              const fUnit = fv.replace(/^-?[\d.]+/, '')
              const tUnit = tv.replace(/^-?[\d.]+/, '')
              const unit = fUnit || tUnit
              const val = (fn + (tn - fn) * t).toFixed(2)
              props.push(`  ${prop}: ${val}${unit};`)
            } else {
              props.push(`  ${prop}: ${t < 0.5 ? fv : tv};`)
            }
          } else if (fv !== undefined) {
            if (t < 0.5) props.push(`  ${prop}: ${fv};`)
          } else if (tv !== undefined) {
            if (t >= 0.5) props.push(`  ${prop}: ${tv};`)
          }
        }

        if (props.length > 0) {
          output.push(`${selector} {\n${props.join('\n')}\n}`)
        }
      }

      return output.join('\n')
    },
    []
  )

  const getCurrentAnimatedCss = useCallback(() => {
    if (!fromHash || !toHash) return ''
    const fromRules = versionRules.get(fromHash) || []
    const toRules = versionRules.get(toHash) || []
    if (fromRules.length === 0 && toRules.length === 0) {
      const fromCss = versionContents.get(fromHash) || ''
      const toCss = versionContents.get(toHash) || ''
      return progress < 0.5 ? fromCss : toCss
    }
    return interpolateRules(fromRules, toRules, progress)
  }, [fromHash, toHash, progress, versionRules, versionContents, interpolateRules])

  const buildPreviewHtml = useCallback(
    (css: string) => {
      return `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: -apple-system, sans-serif; background: #fff; color: #1a1a2e; padding: 24px; }
h1 { font-size: 2em; margin-bottom: 0.5em; }
p { line-height: 1.6; margin-bottom: 1em; color: #333; }
.container { max-width: 800px; margin: 0 auto; }
.card { background: #f8f9fa; border: 1px solid #e9ecef; border-radius: 8px; padding: 20px; margin-bottom: 16px; }
.btn { display: inline-block; padding: 10px 20px; background: #007bff; color: #fff; border-radius: 6px; border: none; cursor: pointer; font-size: 14px; }
${css}
</style></head>
<body>
<div class="container">
<h1>动画预览</h1>
<div class="card"><p>此页面展示样式变更动画效果</p><button class="btn">按钮</button></div>
<div class="card"><p>第二张卡片</p></div>
</div>
</body></html>`
    },
    []
  )

  useEffect(() => {
    if (!playing) return

    if (!fromHash || !toHash) return

    const duration = 3000 / speed

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp
      const elapsed = timestamp - startTimeRef.current
      const newProgress = Math.min(elapsed / duration, 1)
      setAnimationState({ progress: newProgress })

      if (newProgress < 1) {
        rafRef.current = requestAnimationFrame(animate)
      } else {
        setAnimationState({ playing: false, progress: 1 })
        setCurrentCommitIndex(toIndex)
      }
    }

    startTimeRef.current = 0
    rafRef.current = requestAnimationFrame(animate)

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [playing, speed, fromHash, toHash, fromIndex, toIndex, setAnimationState, setCurrentCommitIndex])

  useEffect(() => {
    if (!iframeRef.current) return
    const css = getCurrentAnimatedCss()
    const html = buildPreviewHtml(css)
    const doc = iframeRef.current.contentDocument
    if (doc) {
      doc.open()
      doc.write(html)
      doc.close()
    }
  }, [progress, fromIndex, toIndex, getCurrentAnimatedCss, buildPreviewHtml])

  const handlePlay = () => {
    if (playing) {
      setAnimationState({ playing: false })
    } else {
      const from = fromIndex
      const to = toIndex !== fromIndex ? toIndex : Math.min(currentCommitIndex + 1, commits.length - 1)
      if (from === to) return
      setAnimationState({
        playing: true,
        fromIndex: from,
        toIndex: to,
        progress: 0,
      })
    }
  }

  const handleFromTo = (type: 'from' | 'to') => {
    setAnimationState({
      playing: false,
      progress: 0,
      ...(type === 'from'
        ? { fromIndex: currentCommitIndex }
        : { toIndex: currentCommitIndex }),
    })
  }

  const speeds = [0.5, 1, 2, 4]

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-3 border-b border-[#30363d]">
        <h3 className="text-xs font-semibold text-[#8b949e] uppercase tracking-wider mb-3">
          变更动画
        </h3>
        <div className="flex items-center gap-2 mb-3">
          <button
            onClick={() => handleFromTo('from')}
            className="px-3 py-1.5 text-xs bg-[#0d1117] border border-[#30363d] rounded-lg text-[#8b949e] hover:border-[#00d4aa] hover:text-[#00d4aa] transition-all"
          >
            起始: {commits[fromIndex]?.hash.slice(0, 7) || '未设置'}
          </button>
          <span className="text-[#484f58]">→</span>
          <button
            onClick={() => handleFromTo('to')}
            className="px-3 py-1.5 text-xs bg-[#0d1117] border border-[#30363d] rounded-lg text-[#8b949e] hover:border-[#f0a030] hover:text-[#f0a030] transition-all"
          >
            结束: {commits[toIndex]?.hash.slice(0, 7) || '未设置'}
          </button>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setAnimationState({ playing: false, progress: 0 })
              setCurrentCommitIndex(fromIndex)
            }}
            className="p-1.5 rounded-lg hover:bg-[#1c2128] text-[#8b949e] hover:text-[#e6edf3] transition-all"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            onClick={handlePlay}
            className="p-2 rounded-xl bg-[#00d4aa] hover:bg-[#00eebb] text-[#0d1117] transition-all hover:shadow-lg hover:shadow-[#00d4aa]/20"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            onClick={() => {
              setAnimationState({ playing: false, progress: 1 })
              setCurrentCommitIndex(toIndex)
            }}
            className="p-1.5 rounded-lg hover:bg-[#1c2128] text-[#8b949e] hover:text-[#e6edf3] transition-all"
          >
            <SkipForward className="w-4 h-4" />
          </button>
          <div className="flex-1 mx-2">
            <div className="h-1.5 bg-[#21262d] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#00d4aa] to-[#f0a030] rounded-full transition-all"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          </div>
          <div className="relative">
            <button
              onClick={() => setSpeedMenuOpen(!speedMenuOpen)}
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-[#8b949e] hover:bg-[#1c2128] hover:text-[#e6edf3] transition-all"
            >
              <Gauge className="w-3.5 h-3.5" />
              {speed}x
            </button>
            {speedMenuOpen && (
              <div className="absolute bottom-full right-0 mb-1 bg-[#1c2128] border border-[#30363d] rounded-lg shadow-xl overflow-hidden z-10">
                {speeds.map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setAnimationState({ speed: s })
                      setSpeedMenuOpen(false)
                    }}
                    className={`block w-full px-4 py-1.5 text-xs text-left hover:bg-[#30363d] ${
                      speed === s ? 'text-[#00d4aa]' : 'text-[#8b949e]'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="flex-1 relative">
        <div className={`absolute inset-0 rounded-b-lg overflow-hidden ${playing ? 'animate-border-glow' : ''}`}>
          <iframe
            ref={iframeRef}
            title="Animation Preview"
            className="w-full h-full border-0 bg-white"
            sandbox="allow-same-origin"
          />
        </div>
      </div>
    </div>
  )
}
