import { Router, type Request, type Response } from 'express'
import { execFile } from 'child_process'
import { promises as fs } from 'fs'
import path from 'path'

const router = Router()

function execGit(args: string[], cwd: string): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile('git', args, { cwd, maxBuffer: 50 * 1024 * 1024 }, (err, stdout) => {
      if (err) return reject(err)
      resolve(stdout.trim())
    })
  })
}

router.post('/validate', async (req: Request, res: Response) => {
  try {
    const { path: repoPath } = req.body
    if (!repoPath) {
      res.status(400).json({ valid: false, error: '请提供仓库路径' })
      return
    }
    const stat = await fs.stat(repoPath)
    if (!stat.isDirectory()) {
      res.status(400).json({ valid: false, error: '路径不是目录' })
      return
    }
    const branch = await execGit(['rev-parse', '--abbrev-ref', 'HEAD'], repoPath)
    res.json({ valid: true, branch })
  } catch (error: any) {
    res.json({ valid: false, error: error.message || '无效的 Git 仓库' })
  }
})

router.post('/css-files', async (req: Request, res: Response) => {
  try {
    const { repoPath } = req.body
    if (!repoPath) {
      res.status(400).json({ error: '请提供仓库路径' })
      return
    }
    const output = await execGit(
      ['ls-files', '--', '*.css', '*.scss', '*.sass', '*.less'],
      repoPath
    )
    const allFiles = output.split('\n').filter(Boolean)
    const cssExts = ['.css', '.scss', '.sass', '.less']
    const files = allFiles
      .filter((f) => cssExts.some((ext) => f.endsWith(ext)))
      .map((f) => ({
        path: f,
        name: path.basename(f),
      }))
    res.json({ files })
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

router.post('/file-history', async (req: Request, res: Response) => {
  try {
    const { repoPath, filePath } = req.body
    if (!repoPath || !filePath) {
      res.status(400).json({ error: '请提供仓库路径和文件路径' })
      return
    }
    const output = await execGit(
      [
        'log',
        '--pretty=format:%H|%an|%aI|%s',
        '--',
        filePath,
      ],
      repoPath
    )
    if (!output) {
      res.json({ commits: [] })
      return
    }
    const commits = output.split('\n').map((line) => {
      const parts = line.split('|')
      const hash = parts[0]
      const author = parts[1]
      const date = parts[2]
      const message = parts.slice(3).join('|')
      return { hash, author, date, message }
    })
    res.json({ commits })
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

router.post('/file-content', async (req: Request, res: Response) => {
  try {
    const { repoPath, filePath, commitHash } = req.body
    if (!repoPath || !filePath || !commitHash) {
      res.status(400).json({ error: '请提供仓库路径、文件路径和 commit hash' })
      return
    }
    const content = await execGit(
      ['show', `${commitHash}:${filePath}`],
      repoPath
    )
    res.json({ content })
  } catch (error: any) {
    res.json({ content: '', error: error.message })
  }
})

export default router
