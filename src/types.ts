export interface Commit {
  hash: string
  author: string
  date: string
  message: string
}

export interface CssProperty {
  property: string
  value: string
  important: boolean
}

export interface CssRule {
  selector: string
  properties: CssProperty[]
}

export interface CssDiffModified {
  selector: string
  property: string
  oldValue: string
  newValue: string
}

export interface CssDiffResult {
  added: CssRule[]
  removed: CssRule[]
  modified: CssDiffModified[]
}

export interface CssFileInfo {
  path: string
  name: string
}
