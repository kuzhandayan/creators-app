import { useEffect, useMemo, useState } from 'react'

/** Loads the exported site preview and applies the chosen accent colour and font to it. */
export function useThemedSite(color: string, font: string) {
  const [svg, setSvg] = useState('')

  useEffect(() => {
    let alive = true
    fetch('/figma/site-preview.svg')
      .then((r) => r.text())
      .then((t) => alive && setSvg(t))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  const themed = useMemo(
    () =>
      svg
        .replace(/#592EFF/gi, color)
        .replace(/font-family="Geist"/g, `font-family="${font}, Geist, sans-serif"`)
        .replace(/<svg /, '<svg style="display:block" '),
    [svg, color, font],
  )
  return { svg, themed }
}
