import { Router, type Request, type Response } from 'express'
import * as csstree from 'css-tree'

const router = Router()

interface CssProperty {
  property: string
  value: string
  important: boolean
}

interface CssRule {
  selector: string
  properties: CssProperty[]
}

function extractRules(node: csstree.CssNode): CssRule[] {
  const rules: CssRule[] = []

  function processRule(ruleNode: any) {
    const selectors: string[] = []
    if (ruleNode.prelude && ruleNode.prelude.type === 'SelectorList') {
      csstree.walk(ruleNode.prelude, {
        visit: 'Selector',
        enter(selNode: any) {
          selectors.push(csstree.generate(selNode))
        },
      })
    }

    const properties: CssProperty[] = []
    if (ruleNode.block && ruleNode.block.type === 'Block') {
      for (const child of ruleNode.block.children) {
        if (child.type === 'Declaration') {
          const important = child.important
          const prop = child.property
          const value = csstree.generate(child.value)
          properties.push({ property: prop, value, important: !!important })
        }
      }
    }

    if (selectors.length > 0 && properties.length > 0) {
      rules.push({
        selector: selectors.join(', '),
        properties,
      })
    }
  }

  csstree.walk(node, {
    visit: 'Rule',
    enter(ruleNode: any) {
      processRule(ruleNode)
    },
  })

  return rules
}

function parseCssContent(content: string): CssRule[] {
  try {
    const ast = csstree.parse(content, {
      parseAtrulePrelude: false,
      parseRulePrelude: true,
      parseValue: false,
    })
    return extractRules(ast)
  } catch {
    // If CSS parsing fails, return empty rules
    return []
  }
}

router.post('/parse', (req: Request, res: Response) => {
  try {
    const { content } = req.body
    if (!content && content !== '') {
      res.status(400).json({ error: '请提供 CSS 内容' })
      return
    }
    const rules = parseCssContent(content)
    res.json({ rules })
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

router.post('/diff', (req: Request, res: Response) => {
  try {
    const { sourceRules, targetRules } = req.body as {
      sourceRules: CssRule[]
      targetRules: CssRule[]
    }

    const added: CssRule[] = []
    const removed: CssRule[] = []
    const modified: Array<{
      selector: string
      property: string
      oldValue: string
      newValue: string
    }> = []

    const sourceMap = new Map<string, Map<string, string>>()
    for (const rule of sourceRules) {
      const propMap = new Map<string, string>()
      for (const prop of rule.properties) {
        propMap.set(prop.property, prop.value)
      }
      sourceMap.set(rule.selector, propMap)
    }

    const targetMap = new Map<string, Map<string, string>>()
    for (const rule of targetRules) {
      const propMap = new Map<string, string>()
      for (const prop of rule.properties) {
        propMap.set(prop.property, prop.value)
      }
      targetMap.set(rule.selector, propMap)
    }

    for (const [selector, props] of targetMap) {
      if (!sourceMap.has(selector)) {
        added.push({
          selector,
          properties: Array.from(props.entries()).map(([p, v]) => ({
            property: p,
            value: v,
            important: false,
          })),
        })
        continue
      }
      const sourceProps = sourceMap.get(selector)!
      for (const [prop, value] of props) {
        if (!sourceProps.has(prop)) {
          added.push({
            selector,
            properties: [{ property: prop, value, important: false }],
          })
        } else if (sourceProps.get(prop) !== value) {
          modified.push({
            selector,
            property: prop,
            oldValue: sourceProps.get(prop)!,
            newValue: value,
          })
        }
      }
    }

    for (const [selector, props] of sourceMap) {
      if (!targetMap.has(selector)) {
        removed.push({
          selector,
          properties: Array.from(props.entries()).map(([p, v]) => ({
            property: p,
            value: v,
            important: false,
          })),
        })
        continue
      }
      const targetProps = targetMap.get(selector)!
      for (const [prop, value] of props) {
        if (!targetProps.has(prop)) {
          removed.push({
            selector,
            properties: [{ property: prop, value, important: false }],
          })
        }
      }
    }

    res.json({ added, removed, modified })
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

export default router
export { parseCssContent, type CssRule, type CssProperty }
