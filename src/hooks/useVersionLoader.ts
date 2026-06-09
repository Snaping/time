import { useEffect, useRef } from 'react'
import { useAppStore } from '@/store'
import { getFileContent, parseCss } from '@/api'

/**
 * Ensures that version content and parsed rules are loaded for the given commit hashes.
 * This hook checks the store cache first and only fetches missing entries.
 */
export function useVersionLoader(hashes: (string | null | undefined)[]) {
  const repoPath = useAppStore((s) => s.repoPath)
  const selectedFile = useAppStore((s) => s.selectedFile)
  const versionContents = useAppStore((s) => s.versionContents)
  const setVersionContent = useAppStore((s) => s.setVersionContent)
  const setVersionRules = useAppStore((s) => s.setVersionRules)
  const loadingRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    if (!repoPath || !selectedFile) return

    const validHashes = hashes.filter((h): h is string => !!h)

    for (const hash of validHashes) {
      if (versionContents.has(hash)) continue
      if (loadingRef.current.has(hash)) continue

      loadingRef.current.add(hash)

      ;(async () => {
        try {
          const result = await getFileContent(repoPath, selectedFile, hash)
          const content = result.content || ''
          setVersionContent(hash, content)
          const parsed = await parseCss(content)
          setVersionRules(hash, parsed.rules || [])
        } catch {
          setVersionContent(hash, '')
          setVersionRules(hash, [])
        } finally {
          loadingRef.current.delete(hash)
        }
      })()
    }
  }, [hashes.join(','), repoPath, selectedFile, versionContents, setVersionContent, setVersionRules])
}
