import { useEffect } from "react"

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title === "Pixel Hills" ? title : `${title} · Pixel Hills`
  }, [title])
}
