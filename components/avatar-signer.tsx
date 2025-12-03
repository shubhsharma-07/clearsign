"use client"

import { useEffect, useRef } from "react"

interface AvatarSignerProps {
  text: string
}

export function AvatarSigner({ text }: AvatarSignerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!text || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Set canvas background
    ctx.fillStyle = "#f8f9fa"
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw simple avatar
    drawAvatar(ctx, text)
  }, [text])

  const drawAvatar = (ctx: CanvasRenderingContext2D, text: string) => {
    const centerX = ctx.canvas.width / 2
    const centerY = ctx.canvas.height / 2

    // Draw head
    ctx.fillStyle = "#fdbcb4"
    ctx.beginPath()
    ctx.arc(centerX, centerY - 60, 40, 0, Math.PI * 2)
    ctx.fill()

    // Draw body
    ctx.fillStyle = "#3b82f6"
    ctx.fillRect(centerX - 30, centerY - 20, 60, 80)

    // Draw arms (animated based on text)
    ctx.strokeStyle = "#fdbcb4"
    ctx.lineWidth = 8
    ctx.lineCap = "round"

    // Left arm
    ctx.beginPath()
    ctx.moveTo(centerX - 30, centerY - 10)
    const leftArmAngle = text.length * 0.3
    ctx.lineTo(centerX - 60 + Math.cos(leftArmAngle) * 20, centerY + 10 + Math.sin(leftArmAngle) * 20)
    ctx.stroke()

    // Right arm
    ctx.beginPath()
    ctx.moveTo(centerX + 30, centerY - 10)
    const rightArmAngle = -text.length * 0.3
    ctx.lineTo(centerX + 60 + Math.cos(rightArmAngle) * 20, centerY + 10 + Math.sin(rightArmAngle) * 20)
    ctx.stroke()

    // Draw text being signed
    if (text) {
      ctx.fillStyle = "#1f2937"
      ctx.font = "16px Inter"
      ctx.textAlign = "center"
      ctx.fillText(`Signing: "${text}"`, centerX, centerY + 120)
    }
  }

  return (
    <div className="flex flex-col items-center">
      <canvas ref={canvasRef} width={300} height={200} className="border rounded-lg bg-muted" />
      <p className="text-sm text-muted-foreground mt-2">Canvas-based finger-spelling avatar</p>
    </div>
  )
}
