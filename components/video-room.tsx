"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { VideoCapture } from "@/components/video-capture"
import { CaptionOverlay } from "@/components/caption-overlay"
import { AvatarSigner } from "@/components/avatar-signer"
import { PerformancePanel } from "@/components/performance-panel"
import { VocabularyPanel } from "@/components/vocabulary-panel"
import { ThemeToggle } from "@/components/theme-toggle"
import { Video, VideoOff, Mic, MicOff, Settings, Users, Accessibility, ArrowLeft, Brain } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { useASLDetection } from "@/hooks/use-asl-detection"

interface VideoRoomProps {
  roomId: string
}

export function VideoRoom({ roomId }: VideoRoomProps) {
  const [isVideoEnabled, setIsVideoEnabled] = useState(true)
  const [isAudioEnabled, setIsAudioEnabled] = useState(true)
  const [isModelLoaded, setIsModelLoaded] = useState(false)
  const [currentCaption, setCurrentCaption] = useState("")
  const [latency, setLatency] = useState(0)
  const { toast } = useToast()
  
  const {
    isInitialized,
    isDetecting,
    lastDetection,
    confidence,
    initialize,
    startDetection,
    stopDetection,
    onSignDetected
  } = useASLDetection()

  useEffect(() => {
    // Initialize ASL detection
    const initializeASL = async () => {
      toast({
        title: "Initializing ASL Detection",
        description: "Loading TensorFlow.js and AI models...",
      })

      try {
        await initialize()
        setIsModelLoaded(true)
        toast({
          title: "ASL Detection Ready",
          description: "Real-time sign language recognition is now available!",
        })
      } catch (error) {
        toast({
          title: "Initialization Failed",
          description: "Failed to load ASL detection model. Please refresh the page.",
          variant: "destructive",
        })
      }
    }

    initializeASL()
  }, [toast, initialize])

  const handleSignDetected = (sign: string, detectionLatency: number) => {
    setCurrentCaption(sign)
    setLatency(detectionLatency)
  }

  // Set up ASL detection callback
  useEffect(() => {
    onSignDetected((sign: string, conf: number) => {
      setCurrentCaption(sign)
      setLatency(200) // Approximate processing time
    })
  }, [onSignDetected])

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Accessibility className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">ClearSign Room</h1>
                <p className="text-sm text-muted-foreground">Room: {roomId}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant={isModelLoaded ? "default" : "secondary"}>
              {isModelLoaded ? (
                <div className="flex items-center space-x-1">
                  <Brain className="w-3 h-3" />
                  <span>AI Ready</span>
                </div>
              ) : (
                "Loading..."
              )}
            </Badge>
            <ThemeToggle />
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Video Section */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Video Feed</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant={isVideoEnabled ? "default" : "outline"}
                      size="sm"
                      onClick={() => setIsVideoEnabled(!isVideoEnabled)}
                    >
                      {isVideoEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                    </Button>
                    <Button
                      variant={isAudioEnabled ? "default" : "outline"}
                      size="sm"
                      onClick={() => setIsAudioEnabled(!isAudioEnabled)}
                    >
                      {isAudioEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                    </Button>
                    <Button 
                      variant={isDetecting ? "destructive" : "outline"}
                      size="sm"
                      onClick={isDetecting ? stopDetection : startDetection}
                      disabled={!isModelLoaded}
                    >
                      {isDetecting ? (
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                          <span>Stop AI</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-1">
                          <Brain className="w-4 h-4" />
                          <span>Start AI</span>
                        </div>
                      )}
                    </Button>
                    <Button variant="outline" size="sm">
                      <Settings className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="relative">
                  <VideoCapture
                    enabled={isVideoEnabled}
                    onSignDetected={handleSignDetected}
                    modelLoaded={isModelLoaded}
                  />
                  <CaptionOverlay caption={currentCaption} />
                </div>
              </CardContent>
            </Card>

            {/* Avatar Signer */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Avatar Response</CardTitle>
              </CardHeader>
              <CardContent>
                <AvatarSigner text={currentCaption} />
              </CardContent>
            </Card>
          </div>

          {/* Side Panel */}
          <div className="space-y-4">
            {/* Performance Panel */}
            <PerformancePanel latency={latency} modelLoaded={isModelLoaded} />

            {/* ASL Detection Status */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Brain className="w-5 h-5 mr-2" />
                  ASL Detection
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant={isDetecting ? "default" : "secondary"} className="text-xs">
                    {isDetecting ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Confidence</span>
                  <span className={confidence > 0.7 ? "text-green-600" : "text-yellow-600"}>
                    {Math.round(confidence * 100)}%
                  </span>
                </div>
                {lastDetection && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Last Detected</span>
                    <span className="font-medium">{lastDetection.sign}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Model</span>
                  <span>TensorFlow.js + CV</span>
                </div>
                <Button 
                  className="w-full" 
                  size="sm"
                  variant={isDetecting ? "destructive" : "default"}
                  onClick={isDetecting ? stopDetection : startDetection}
                  disabled={!isModelLoaded}
                >
                  {isDetecting ? "Stop Detection" : "Start Detection"}
                </Button>
              </CardContent>
            </Card>

            {/* Vocabulary Panel */}
            <VocabularyPanel />

            {/* Room Info */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Room Info
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Participants</span>
                  <span>1 / 8</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Quality</span>
                  <Badge variant="outline" className="text-xs">
                    HD
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Latency</span>
                  <span className={latency < 500 ? "text-green-600" : "text-yellow-600"}>{latency}ms</span>
                </div>
                <Button className="w-full" size="sm">
                  <Users className="w-4 h-4 mr-2" />
                  Invite Others
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
