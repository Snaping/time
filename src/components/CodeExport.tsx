import { useState } from 'react'
import { Copy, Download, Check } from 'lucide-react'
import { useAppStore } from '@/store'

export default function CodeExport() {
  const commits = useAppStore((s) => s.commits)
  const currentCommitIndex = useAppStore((s) => s.currentCommitIndex)
  const versionContents = useAppStore((s) => s.versionContents)
  const [copied, setCopied] = useState(false)

  const currentHash = commits[currentCommitIndex]?.hash
  const cssContent = currentHash ? versionContents.get(currentHash) || '' : ''
  const commitMsg = commits[currentCommitIndex]?.message || ''

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cssContent)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback
    }
  }

  const handleDownload = () => {
    const blob = new Blob([cssContent], { type: 'text/css' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${currentHash?.slice(0, 7) || 'style'}.css`
    a.click()
    URL.revokeObjectURL(url)
  }

  const highlightCss = (code: string): string => {
    return code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="text-[#6a737d]">$1</span>')
      .replace(/([.#@][\w-]+)/g, '<span class="text-[#d2a8ff]">$1</span>')
      .replace(/([\w-]+)(?=\s*:)/g, '<span class="text-[#79c0ff]">$1</span>')
      .replace(/(:\s*)([^;{}]+)(;)/g, '$1<span class="text-[#a5d6ff]">$2</span>$3')
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-3 border-b border-[#30363d] flex items-center justify-between">
        <div>
          <h3 className="text-xs font-semibold text-[#8b949e] uppercase tracking-wider">
            CSS 代码
          </h3>
          {currentHash && (
            <p className="text-xs text-[#484f58] mt-0.5 truncate max-w-[200px]">
              {currentHash.slice(0, 7)} · {commitMsg.slice(0, 30)}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#0d1117] border border-[#30363d] rounded-lg text-[#8b949e] hover:border-[#00d4aa] hover:text-[#00d4aa] transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? '已复制' : '复制'}
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#0d1117] border border-[#30363d] rounded-lg text-[#8b949e] hover:border-[#f0a030] hover:text-[#f0a030] transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            下载
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        {cssContent ? (
          <pre className="text-xs leading-5 font-mono whitespace-pre-wrap">
            <code dangerouslySetInnerHTML={{ __html: highlightCss(cssContent) }} />
          </pre>
        ) : (
          <p className="text-xs text-[#484f58] text-center py-8">
            无 CSS 内容
          </p>
        )}
      </div>
    </div>
  )
}
