import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  GitBranch,
  FileCode,
  Eye,
  GitCompare,
  Play,
  Code2,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  Loader2,
} from 'lucide-react'
import { useAppStore } from '@/store'
import { getFileHistory, getFileContent, parseCss } from '@/api'
import CommitTimeline from '@/components/CommitTimeline'
import VersionPreview from '@/components/VersionPreview'
import DiffView from '@/components/DiffView'
import AnimationPlayer from '@/components/AnimationPlayer'
import CodeExport from '@/components/CodeExport'

type Tab = 'preview' | 'diff' | 'animation' | 'code'

export default function Timeline() {
  const navigate = useNavigate()
  const repoPath = useAppStore((s) => s.repoPath)
  const selectedFile = useAppStore((s) => s.selectedFile)
  const commits = useAppStore((s) => s.commits)
  const currentCommitIndex = useAppStore((s) => s.currentCommitIndex)
  const setCurrentCommitIndex = useAppStore((s) => s.setCurrentCommitIndex)
  const setCommits = useAppStore((s) => s.setCommits)
  const setVersionContent = useAppStore((s) => s.setVersionContent)
  const setVersionRules = useAppStore((s) => s.setVersionRules)
  const versionContents = useAppStore((s) => s.versionContents)
  const isLoading = useAppStore((s) => s.isLoading)
  const setIsLoading = useAppStore((s) => s.setIsLoading)
  const setError = useAppStore((s) => s.setError)

  const [activeTab, setActiveTab] = useState<Tab>('preview')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  useEffect(() => {
    if (!repoPath || !selectedFile) {
      navigate('/')
      return
    }
    const load = async () => {
      setIsLoading(true)
      try {
        const result = await getFileHistory(repoPath, selectedFile)
        setCommits(result.commits || [])
        if (result.commits?.length > 0) {
          setCurrentCommitIndex(0)
        }
      } catch (e: any) {
        setError(e.message)
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [repoPath, selectedFile, navigate, setCommits, setCurrentCommitIndex, setIsLoading, setError])

  useEffect(() => {
    if (commits.length === 0 || !repoPath || !selectedFile) return
    const currentHash = commits[currentCommitIndex]?.hash
    if (!currentHash) return
    if (versionContents.has(currentHash)) return

    const loadContent = async () => {
      try {
        const result = await getFileContent(repoPath, selectedFile, currentHash)
        setVersionContent(currentHash, result.content || '')
        const parsed = await parseCss(result.content || '')
        setVersionRules(currentHash, parsed.rules || [])
      } catch {
        setVersionContent(currentHash, '')
        setVersionRules(currentHash, [])
      }
    }
    loadContent()
  }, [currentCommitIndex, commits, repoPath, selectedFile, versionContents, setVersionContent, setVersionRules])

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'preview', label: '预览', icon: <Eye className="w-4 h-4" /> },
    { key: 'diff', label: '差异', icon: <GitCompare className="w-4 h-4" /> },
    { key: 'animation', label: '动画', icon: <Play className="w-4 h-4" /> },
    { key: 'code', label: '代码', icon: <Code2 className="w-4 h-4" /> },
  ]

  if (!repoPath || !selectedFile) return null

  return (
    <div className="h-screen bg-[#0d1117] flex flex-col overflow-hidden">
      <header className="flex items-center gap-4 px-4 py-2.5 border-b border-[#30363d] bg-[#0d1117] flex-shrink-0">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 rounded-lg hover:bg-[#1c2128] text-[#8b949e] hover:text-[#e6edf3] transition-all"
        >
          {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
        </button>
        <div className="flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-[#00d4aa]" />
          <span className="text-sm text-[#e6edf3] font-mono truncate max-w-[200px]">
            {repoPath?.split(/[\\/]/).pop()}
          </span>
        </div>
        <div className="w-px h-4 bg-[#30363d]" />
        <div className="flex items-center gap-2">
          <FileCode className="w-4 h-4 text-[#f0a030]" />
          <span className="text-sm text-[#8b949e] truncate max-w-[300px]">
            {selectedFile}
          </span>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-1 bg-[#161b22] border border-[#30363d] rounded-xl p-0.5">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === tab.key
                  ? 'bg-[#00d4aa]/15 text-[#00d4aa] shadow-sm'
                  : 'text-[#8b949e] hover:text-[#e6edf3] hover:bg-[#1c2128]'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {isLoading && commits.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-8 h-8 text-[#00d4aa] animate-spin mx-auto mb-3" />
            <p className="text-sm text-[#8b949e]">加载 commit 历史中...</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          {sidebarOpen && (
            <div className="w-72 flex-shrink-0 border-r border-[#30363d] bg-[#0d1117] overflow-hidden">
              <CommitTimeline />
            </div>
          )}
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="px-4 py-2 border-b border-[#21262d] bg-[#0d1117] flex items-center gap-4 flex-shrink-0">
              <div className="flex-1">
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, commits.length - 1)}
                  value={currentCommitIndex}
                  onChange={(e) => setCurrentCommitIndex(Number(e.target.value))}
                  className="w-full accent-[#00d4aa] h-1.5 cursor-pointer"
                />
              </div>
              <span className="text-xs text-[#8b949e] font-mono whitespace-nowrap">
                {currentCommitIndex + 1} / {commits.length}
              </span>
            </div>
            <div className="flex-1 overflow-hidden">
              {activeTab === 'preview' && <VersionPreview />}
              {activeTab === 'diff' && <DiffView />}
              {activeTab === 'animation' && <AnimationPlayer />}
              {activeTab === 'code' && <CodeExport />}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
