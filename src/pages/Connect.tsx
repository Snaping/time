import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FolderOpen, Search, FileCode, ArrowRight, Loader2, AlertCircle, GitBranch, CheckCircle2 } from 'lucide-react'
import { useAppStore } from '@/store'
import { validateRepo, getCssFiles } from '@/api'

export default function Connect() {
  const navigate = useNavigate()
  const {
    setRepoPath,
    setBranch,
    setSelectedFile,
    setCssFiles,
    setIsLoading,
    setError,
    isLoading,
    error,
  } = useAppStore()

  const [pathInput, setPathInput] = useState('')
  const [validated, setValidated] = useState(false)
  const [fileFilter, setFileFilter] = useState('')
  const cssFiles = useAppStore((s) => s.cssFiles)
  const branch = useAppStore((s) => s.branch)
  const selectedFile = useAppStore((s) => s.selectedFile)

  const handleValidate = async () => {
    if (!pathInput.trim()) return
    setIsLoading(true)
    setError(null)
    try {
      const result = await validateRepo(pathInput.trim())
      if (result.valid) {
        setRepoPath(pathInput.trim())
        setBranch(result.branch || null)
        setValidated(true)
        const filesResult = await getCssFiles(pathInput.trim())
        setCssFiles(filesResult.files || [])
      } else {
        setError(result.error || '无效的 Git 仓库路径')
        setValidated(false)
      }
    } catch (e: any) {
      setError(e.message || '连接失败')
      setValidated(false)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSelectFile = (filePath: string) => {
    setSelectedFile(selectedFile === filePath ? null : filePath)
  }

  const handleProceed = () => {
    if (selectedFile) {
      navigate('/timeline')
    }
  }

  const filteredFiles = cssFiles.filter((f) =>
    f.path.toLowerCase().includes(fileFilter.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-[#0d1117] flex items-center justify-center p-8">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00d4aa] to-[#00a88a] flex items-center justify-center">
              <FileCode className="w-6 h-6 text-[#0d1117]" />
            </div>
            <h1 className="text-4xl font-bold text-white tracking-tight" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
              CSS Timeline
            </h1>
          </div>
          <p className="text-[#8b949e] text-lg">
            连接本地 Git 仓库，可视化探索 CSS 样式变更历史
          </p>
        </div>

        <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-8 shadow-2xl shadow-black/40">
          <div className="mb-6">
            <label className="block text-sm font-medium text-[#e6edf3] mb-2">
              Git 仓库路径
            </label>
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <FolderOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#484f58]" />
                <input
                  type="text"
                  value={pathInput}
                  onChange={(e) => {
                    setPathInput(e.target.value)
                    if (validated) setValidated(false)
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && handleValidate()}
                  placeholder="例如：D:\projects\my-app"
                  className="w-full pl-11 pr-4 py-3 bg-[#0d1117] border border-[#30363d] rounded-xl text-[#e6edf3] placeholder-[#484f58] focus:outline-none focus:border-[#00d4aa] focus:ring-1 focus:ring-[#00d4aa]/30 transition-all"
                />
              </div>
              <button
                onClick={handleValidate}
                disabled={isLoading || !pathInput.trim()}
                className="px-6 py-3 bg-[#00d4aa] hover:bg-[#00eebb] disabled:opacity-40 disabled:cursor-not-allowed text-[#0d1117] font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-[#00d4aa]/20 active:scale-95"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  '连接'
                )}
              </button>
            </div>
          </div>

          {validated && branch && (
            <div className="flex items-center gap-2 mb-6 px-1">
              <CheckCircle2 className="w-4 h-4 text-[#00d4aa]" />
              <span className="text-sm text-[#00d4aa]">仓库验证成功</span>
              <span className="text-[#30363d]">·</span>
              <GitBranch className="w-4 h-4 text-[#8b949e]" />
              <span className="text-sm text-[#8b949e]">{branch}</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 mb-6 px-1">
              <AlertCircle className="w-4 h-4 text-[#f85149]" />
              <span className="text-sm text-[#f85149]">{error}</span>
            </div>
          )}

          {validated && cssFiles.length > 0 && (
            <div className="border-t border-[#30363d] pt-6">
              <label className="block text-sm font-medium text-[#e6edf3] mb-3">
                选择目标样式文件
              </label>
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#484f58]" />
                <input
                  type="text"
                  value={fileFilter}
                  onChange={(e) => setFileFilter(e.target.value)}
                  placeholder="搜索文件..."
                  className="w-full pl-10 pr-4 py-2 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-[#e6edf3] placeholder-[#484f58] focus:outline-none focus:border-[#00d4aa] transition-all"
                />
              </div>
              <div className="max-h-64 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                {filteredFiles.map((file) => (
                  <button
                    key={file.path}
                    onClick={() => handleSelectFile(file.path)}
                    className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition-all group ${
                      selectedFile === file.path
                        ? 'bg-[#00d4aa]/10 border border-[#00d4aa]/30 text-[#00d4aa]'
                        : 'hover:bg-[#1c2128] border border-transparent text-[#8b949e] hover:text-[#e6edf3]'
                    }`}
                  >
                    <FileCode className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm truncate">{file.path}</span>
                  </button>
                ))}
                {filteredFiles.length === 0 && (
                  <p className="text-sm text-[#484f58] text-center py-4">
                    未找到匹配的文件
                  </p>
                )}
              </div>
            </div>
          )}

          {validated && cssFiles.length === 0 && (
            <div className="border-t border-[#30363d] pt-6">
              <p className="text-sm text-[#484f58] text-center py-4">
                该仓库中未找到 CSS/SCSS 文件
              </p>
            </div>
          )}

          {selectedFile && (
            <div className="mt-6 pt-6 border-t border-[#30363d]">
              <button
                onClick={handleProceed}
                className="w-full py-3 bg-[#00d4aa] hover:bg-[#00eebb] text-[#0d1117] font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-[#00d4aa]/20 active:scale-[0.98] flex items-center justify-center gap-2"
              >
                进入时间线
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-[#30363d] mt-6">
          CSS Timeline Viewer · Git 集成样式变更追踪工具
        </p>
      </div>
    </div>
  )
}
