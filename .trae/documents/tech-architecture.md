## 1. 架构设计

```mermaid
flowchart TB
    subgraph Frontend["前端 React"]
        A["仓库连接页"] --> B["时间线主页"]
        B --> C["Commit 时间线组件"]
        B --> D["版本预览组件"]
        B --> E["差异对比组件"]
        B --> F["动画播放组件"]
        B --> G["代码导出组件"]
    end
    subgraph Backend["后端 Express"]
        H["Git API 路由"]
        I["仓库验证服务"]
        J["文件扫描服务"]
        K["历史解析服务"]
        L["样式解析服务"]
        M["差异计算服务"]
    end
    subgraph External["外部依赖"]
        N["本地 Git CLI"]
        O["CSS 解析库 css-tree"]
    end
    Frontend -->|"HTTP API"| Backend
    Backend -->|"执行命令"| N
    Backend -->|"解析 CSS"| O
```

## 2. 技术说明

- **前端**：React@18 + TypeScript + Tailwind CSS + Vite
- **初始化工具**：vite-init（react-express-ts 模板）
- **后端**：Express@4 + TypeScript（ESM 格式）
- **数据库**：无，数据全部来自 Git 仓库实时查询
- **核心依赖**：
  - `css-tree`：CSS 解析与序列化
  - `diff`：文本/结构差异计算
  - `zustand`：前端状态管理

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 仓库连接页，输入路径和选择文件 |
| `/timeline` | 时间线主页，展示 commit 历史、预览、对比、动画、导出 |

## 4. API 定义

### 4.1 验证仓库路径

```typescript
// POST /api/repo/validate
interface ValidateRepoRequest {
  path: string;
}
interface ValidateRepoResponse {
  valid: boolean;
  branch?: string;
  error?: string;
}
```

### 4.2 获取 CSS/SCSS 文件列表

```typescript
// POST /api/repo/css-files
interface CssFilesRequest {
  repoPath: string;
}
interface CssFilesResponse {
  files: Array<{
    path: string;
    name: string;
  }>;
}
```

### 4.3 获取文件 commit 历史

```typescript
// POST /api/repo/file-history
interface FileHistoryRequest {
  repoPath: string;
  filePath: string;
}
interface FileHistoryResponse {
  commits: Array<{
    hash: string;
    author: string;
    date: string;
    message: string;
  }>;
}
```

### 4.4 获取某版本的文件内容

```typescript
// POST /api/repo/file-content
interface FileContentRequest {
  repoPath: string;
  filePath: string;
  commitHash: string;
}
interface FileContentResponse {
  content: string;
}
```

### 4.5 解析 CSS 为 JSON 样式对象

```typescript
// POST /api/css/parse
interface CssParseRequest {
  content: string;
}
interface CssParseResponse {
  rules: Array<{
    selector: string;
    properties: Array<{
      property: string;
      value: string;
      important: boolean;
    }>;
  }>;
}
```

### 4.6 计算两个版本的差异

```typescript
// POST /api/css/diff
interface CssDiffRequest {
  sourceRules: CssRule[];
  targetRules: CssRule[];
}
interface CssDiffResponse {
  added: CssRule[];
  removed: CssRule[];
  modified: Array<{
    selector: string;
    property: string;
    oldValue: string;
    newValue: string;
  }>;
}
```

## 5. 数据模型

### 5.1 前端状态模型（Zustand Store）

```typescript
interface AppStore {
  repoPath: string | null;
  selectedFile: string | null;
  commits: Commit[];
  currentCommitIndex: number;
  compareCommitIndexes: [number, number | null];
  animationState: {
    playing: boolean;
    speed: number;
    fromIndex: number;
    toIndex: number;
    progress: number;
  };
  parsedVersions: Map<string, CssRule[]>;
}
```

### 5.2 CSS 解析数据结构

```typescript
interface CssRule {
  selector: string;
  properties: CssProperty[];
}
interface CssProperty {
  property: string;
  value: string;
  important: boolean;
}
interface CssDiffItem {
  type: 'added' | 'removed' | 'modified';
  selector: string;
  property: string;
  oldValue?: string;
  newValue?: string;
}
```
