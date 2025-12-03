"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Activity, Zap, Cpu } from "lucide-react"

interface PerformancePanelProps {
  latency: number
  modelLoaded: boolean
}

export function PerformancePanel({ latency, modelLoaded }: PerformancePanelProps) {
  const getLatencyColor = (ms: number) => {
    if (ms < 200) return "text-green-600"
    if (ms < 500) return "text-yellow-600"
    return "text-red-600"
  }

  const getLatencyBadge = (ms: number) => {
    if (ms < 200) return "default"
    if (ms < 500) return "secondary"
    return "destructive"
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center">
          <Activity className="w-5 h-5 mr-2" />
          Performance
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Model Status */}
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Model Status</span>
          <Badge variant={modelLoaded ? "default" : "secondary"}>{modelLoaded ? "Loaded" : "Loading"}</Badge>
        </div>

        {/* Latency */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground flex items-center">
              <Zap className="w-4 h-4 mr-1" />
              End-to-End Latency
            </span>
            <Badge variant={getLatencyBadge(latency)} className={getLatencyColor(latency)}>
              {latency}ms
            </Badge>
          </div>
          <Progress value={Math.min((latency / 1000) * 100, 100)} className="h-2" />
          <p className="text-xs text-muted-foreground">
            Target: {"< 500ms"} • Current: {latency}ms
          </p>
        </div>

        {/* Memory Usage (simulated) */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground flex items-center">
              <Cpu className="w-4 h-4 mr-1" />
              Memory Usage
            </span>
            <span className="text-sm">4.2 MB</span>
          </div>
          <Progress value={42} className="h-2" />
          <p className="text-xs text-muted-foreground">Model size: 4.2 MB • Available: 10 MB</p>
        </div>

        {/* FPS */}
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Inference FPS</span>
          <span className="text-sm font-medium">5 fps</span>
        </div>
      </CardContent>
    </Card>
  )
}
