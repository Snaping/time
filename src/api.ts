import type { CssRule } from '@/types'

const BASE = '/api'

export async function validateRepo(path: string): Promise<{ valid: boolean; branch?: string; error?: string }> {
  const res = await fetch(`${BASE}/repo/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path }),
  })
  return res.json()
}

export async function getCssFiles(repoPath: string): Promise<{ files: Array<{ path: string; name: string }> }> {
  const res = await fetch(`${BASE}/repo/css-files`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ repoPath }),
  })
  return res.json()
}

export async function getFileHistory(repoPath: string, filePath: string) {
  const res = await fetch(`${BASE}/repo/file-history`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ repoPath, filePath }),
  })
  return res.json()
}

export async function getFileContent(repoPath: string, filePath: string, commitHash: string): Promise<{ content: string }> {
  const res = await fetch(`${BASE}/repo/file-content`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ repoPath, filePath, commitHash }),
  })
  return res.json()
}

export async function parseCss(content: string): Promise<{ rules: CssRule[] }> {
  const res = await fetch(`${BASE}/css/parse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  })
  return res.json()
}

export async function diffCss(
  sourceRules: CssRule[],
  targetRules: CssRule[]
) {
  const res = await fetch(`${BASE}/css/diff`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sourceRules, targetRules }),
  })
  return res.json()
}
