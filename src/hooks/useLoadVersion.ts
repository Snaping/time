import { useEffect, useCallback } from 'react'
import { useAppStore } from '@/store'
import { getFileContent, parseCss } from '@/api'

export function useLoadVersion(commitHash: string | null | undefined) {
  const repoPath = useAppStore((s) => s.repoPath)
  const selectedFile = useAppStore((s) => s.selectedFile)
  const versionContents = useAppStore((s) => s.versionContents)
  const setVersionContent = useAppStore((s) => s.setVersionContent)
  const setVersionRules = useAppStore((s) => s.setVersionRules)

  useEffect(() => {
    if (!commitHash || !repoPath || !selectedFile) return
    if (versionContents.has(commitHash)) return

    let cancelled = false
    const load = async () => {
      try {
        const result = await getFileContent(repoPath, selectedFile, commitHash)
        if (cancelled) return
        const content = result.content || ''
        setVersionContent(commitHash, content)
        const parsed = await parseCss(content)
        if (cancelled) return
        setVersionRules(commitHash, parsed.rules || [])
      } catch {
        if (!cancelled) {
          setVersionContent(commitHash, '')
          setVersionRules(commitHash, [])
        }
      }
    }
    load()
    return () => { cancelled = true }
  }, [commitHash, repoPath, selectedFile, versionContents, setVersionContent, setVersionRules])
}
