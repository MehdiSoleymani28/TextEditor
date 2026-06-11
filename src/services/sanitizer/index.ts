import DOMPurify from 'isomorphic-dompurify'

const ALLOWED_TAGS = [
  'div', 'p', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'blockquote', 'img', 'video', 'pre', 'code', 'ul', 'ol', 'li',
  'a', 'strong', 'em', 'u', 's', 'br', 'hr', 'mark', 'sub', 'sup',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
]

const ALLOWED_ATTR = [
  'class', 'id', 'dir', 'href', 'target', 'src', 'alt', 'width', 'height',
  'style', 'data-type', 'data-count', 'data-index', 'data-callout-type',
  'data-callout-title', 'data-ai-action', 'data-ai-provider', 'data-ai-status',
  'data-original-content',
]

const FORBIDDEN_TAGS = ['script', 'iframe', 'embed', 'object', 'form', 'input', 'textarea', 'button']

export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    FORBID_TAGS: FORBIDDEN_TAGS,
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover'],
    ALLOW_DATA_ATTR: true,
  })
}

export function sanitizeForRender(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    FORBID_TAGS: FORBIDDEN_TAGS,
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover'],
    ALLOW_DATA_ATTR: true,
    ADD_TAGS: ['iframe'],
    ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling'],
  })
}
