"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"

interface CaptionOverlayProps {
  caption: string
}

export function CaptionOverlay({ caption }: CaptionOverlayProps) {
  const [displayCaption, setDisplayCaption] = useState("")
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (caption) {
      setDisplayCaption(caption)
      setIsVisible(true)

      // Auto-hide after 3 seconds
      const timer = setTimeout(() => {
        setIsVisible(false)
      }, 3000)

      return () => clearTimeout(timer)
    }
  }, [caption])

  if (!displayCaption) return null

  return (
    <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
      <Badge
        variant="default"
        className={`text-lg px-4 py-2 transition-opacity duration-300 ${isVisible ? "opacity-100" : "opacity-0"}`}
      >
        {displayCaption.toUpperCase()}
      </Badge>
    </div>
  )
}
