import DOMPurify from 'dompurify'

export function guideHeadings(root: ParentNode) {
  return Array.from(root.querySelectorAll<HTMLElement>('h1, h2, h3'))
    .filter(heading => heading.textContent?.trim())
}

// 列表与正文使用相同的标题顺序，预览只取文字，不挂载文章或加载图片。
export function guidePreview(content: string) {
  if (!content) return []
  const fragment = DOMPurify.sanitize(content, { RETURN_DOM_FRAGMENT: true })
  if (!fragment) return []
  const headings = guideHeadings(fragment)
  return headings.length > 1 ? headings.slice(0, 3).map(heading => heading.textContent?.trim()) : []
}
