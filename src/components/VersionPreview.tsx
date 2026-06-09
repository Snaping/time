import { useRef, useEffect, useMemo } from 'react'
import { useAppStore } from '@/store'

export default function VersionPreview() {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const currentCommitIndex = useAppStore((s) => s.currentCommitIndex)
  const commits = useAppStore((s) => s.commits)
  const versionContents = useAppStore((s) => s.versionContents)

  const currentHash = commits[currentCommitIndex]?.hash
  const cssContent = currentHash ? versionContents.get(currentHash) || '' : ''

  const previewHtml = useMemo(() => {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: #ffffff;
    color: #1a1a2e;
    padding: 24px;
  }
  h1 { font-size: 2em; margin-bottom: 0.5em; }
  h2 { font-size: 1.5em; margin-bottom: 0.4em; color: #16213e; }
  p { font-size: 1em; line-height: 1.6; margin-bottom: 1em; color: #333; }
  a { color: #0066cc; text-decoration: none; }
  a:hover { text-decoration: underline; }
  .container { max-width: 800px; margin: 0 auto; }
  .card {
    background: #f8f9fa;
    border: 1px solid #e9ecef;
    border-radius: 8px;
    padding: 20px;
    margin-bottom: 16px;
  }
  .btn {
    display: inline-block;
    padding: 10px 20px;
    background: #007bff;
    color: #fff;
    border-radius: 6px;
    border: none;
    cursor: pointer;
    font-size: 14px;
    margin: 4px;
  }
  .btn:hover { background: #0056b3; }
  .btn-secondary {
    background: #6c757d;
  }
  .btn-secondary:hover { background: #545b62; }
  ul { padding-left: 20px; margin-bottom: 1em; }
  li { margin-bottom: 0.5em; line-height: 1.5; }
  .badge {
    display: inline-block;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    margin: 2px;
  }
  .badge-primary { background: #007bff; color: #fff; }
  .badge-success { background: #28a745; color: #fff; }
  .badge-warning { background: #ffc107; color: #333; }
  .badge-danger { background: #dc3545; color: #fff; }
  nav {
    background: #f8f9fa;
    border-bottom: 1px solid #dee2e6;
    padding: 12px 20px;
    margin: -24px -24px 24px -24px;
  }
  nav a { margin-right: 16px; font-weight: 500; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 1em; }
  th, td { padding: 8px 12px; border: 1px solid #dee2e6; text-align: left; }
  th { background: #f8f9fa; font-weight: 600; }
  input[type="text"], input[type="email"] {
    width: 100%;
    padding: 8px 12px;
    border: 1px solid #ced4da;
    border-radius: 4px;
    font-size: 14px;
    margin-bottom: 8px;
  }
  .alert {
    padding: 12px 16px;
    border-radius: 6px;
    margin-bottom: 16px;
  }
  .alert-info { background: #d1ecf1; color: #0c5460; border: 1px solid #bee5eb; }
  .alert-success { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
  .alert-warning { background: #fff3cd; color: #856404; border: 1px solid #ffeeba; }
  ${cssContent}
</style>
</head>
<body>
  <nav>
    <a href="#">首页</a>
    <a href="#">关于</a>
    <a href="#">服务</a>
    <a href="#">联系</a>
  </nav>
  <div class="container">
    <h1>样式预览页面</h1>
    <div class="alert alert-info">此页面用于预览 CSS 在真实 DOM 上的效果</div>
    <div class="card">
      <h2>卡片组件</h2>
      <p>这是一段示例文本，展示样式在常见元素上的效果。CSS 变更将实时反映在此预览中。</p>
      <button class="btn">主要按钮</button>
      <button class="btn btn-secondary">次要按钮</button>
    </div>
    <div class="card">
      <h2>表单元素</h2>
      <input type="text" placeholder="输入文本..." />
      <input type="email" placeholder="输入邮箱..." />
    </div>
    <div class="card">
      <h2>标签</h2>
      <span class="badge badge-primary">主要</span>
      <span class="badge badge-success">成功</span>
      <span class="badge badge-warning">警告</span>
      <span class="badge badge-danger">危险</span>
    </div>
    <table>
      <thead>
        <tr><th>属性</th><th>值</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td>color</td><td>#333</td><td>文本颜色</td></tr>
        <tr><td>background</td><td>#f8f9fa</td><td>背景色</td></tr>
        <tr><td>border-radius</td><td>8px</td><td>圆角</td></tr>
      </tbody>
    </table>
    <ul>
      <li>列表项 1</li>
      <li>列表项 2</li>
      <li>列表项 3</li>
    </ul>
    <p>查看更多 <a href="#">详细信息</a></p>
  </div>
</body>
</html>`
  }, [cssContent])

  useEffect(() => {
    if (iframeRef.current) {
      const doc = iframeRef.current.contentDocument
      if (doc) {
        doc.open()
        doc.write(previewHtml)
        doc.close()
      }
    }
  }, [previewHtml])

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-3 border-b border-[#30363d] flex items-center justify-between">
        <h3 className="text-xs font-semibold text-[#8b949e] uppercase tracking-wider">
          样式预览
        </h3>
        {currentHash && (
          <span className="text-xs text-[#484f58] font-mono">
            {currentHash.slice(0, 7)}
          </span>
        )}
      </div>
      <div className="flex-1 bg-white rounded-b-lg overflow-hidden">
        <iframe
          ref={iframeRef}
          title="CSS Preview"
          className="w-full h-full border-0"
          sandbox="allow-same-origin"
        />
      </div>
    </div>
  )
}
