"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Play, Square, Loader2, Eye, EyeOff } from "lucide-react"
import { ASLDetector, ASLResult } from "@/lib/asl-detector"

interface VideoCaptureProps {
  enabled: boolean
  onSignDetected: (sign: string, latency: number) => void
  modelLoaded: boolean
}

export function VideoCapture({ enabled, onSignDetected, modelLoaded }: VideoCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [isInitializing, setIsInitializing] = useState(false)
  const [detector, setDetector] = useState<ASLDetector | null>(null)
  const [lastDetection, setLastDetection] = useState<ASLResult | null>(null)
  const [showDebug, setShowDebug] = useState(false)
  const [debugInfo, setDebugInfo] = useState<any>(null)

  useEffect(() => {
    if (enabled) {
      initializeDetector()
    } else {
      cleanupDetector()
    }

    return () => {
      cleanupDetector()
    }
  }, [enabled])

  const initializeDetector = async () => {
    if (!canvasRef.current || detector) return

    setIsInitializing(true)
    try {
      const newDetector = new ASLDetector()
      await newDetector.initialize(canvasRef.current)
      
      newDetector.onResult((result: ASLResult) => {
        setLastDetection(result)
        const latency = Date.now() - result.timestamp
        onSignDetected(result.sign, latency)
      })

      newDetector.onDebug((debugInfo: any) => {
        setDebugInfo(debugInfo)
      })

      setDetector(newDetector)
      console.log('ASL Detector initialized successfully')
    } catch (error) {
      console.error('Failed to initialize ASL detector:', error)
      // Create a fallback detector
      const fallbackDetector = new ASLDetector()
      fallbackDetector.onResult((result: ASLResult) => {
        setLastDetection(result)
        const latency = Date.now() - result.timestamp
        onSignDetected(result.sign, latency)
      })
      setDetector(fallbackDetector)
    } finally {
      setIsInitializing(false)
    }
  }

  const cleanupDetector = () => {
    if (detector) {
      detector.destroy()
      setDetector(null)
    }
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setStream(null)
    }
  }

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: 640, 
          height: 480,
          facingMode: 'user'
        },
        audio: false,
      })

      setStream(mediaStream)

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        videoRef.current.play()
      }

      // Start ASL detection if detector is ready
      if (detector && videoRef.current) {
        await detector.startCamera(videoRef.current)
      }
    } catch (error) {
      console.error("Error accessing camera:", error)
    }
  }

  const stopCamera = () => {
    if (detector) {
      detector.stopCamera()
    }
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setStream(null)
    }
  }

  const startInference = async () => {
    if (!detector || !modelLoaded) return

    setIsRecording(true)
    await startCamera()
  }

  const stopInference = () => {
    setIsRecording(false)
    stopCamera()
  }

  // Debug overlay component
  const DebugOverlay = () => {
    if (!showDebug || !debugInfo) return null

    return (
      <div className="absolute top-4 right-4 bg-black/80 text-white p-4 rounded-lg text-xs font-mono max-w-64">
        <div className="font-bold mb-2">AI Debug Info</div>
        <div className="space-y-1">
          <div>Skin Ratio: {(debugInfo.skinRatio * 100).toFixed(1)}%</div>
          <div>Finger Count: {debugInfo.fingerCount}</div>
          <div>Aspect Ratio: {debugInfo.aspectRatio?.toFixed(2) || 'N/A'}</div>
          <div>Compactness: {debugInfo.compactness?.toFixed(2) || 'N/A'}</div>
          <div>Hand Detected: {debugInfo.hasHand ? 'Yes' : 'No'}</div>
          <div>Skin Pixels: {debugInfo.skinPixels || 0}</div>
          <div>Hand Regions: {debugInfo.handRegions?.length || 0}</div>
          {debugInfo.handLandmarks && (
            <div className="mt-2 pt-2 border-t border-gray-600">
              <div className="font-semibold">Hand Landmarks:</div>
              <div>Finger Tips: {debugInfo.handLandmarks.fingerTips?.length || 0}</div>
              <div>Hand Size: {debugInfo.handLandmarks.bbox?.width || 0}×{debugInfo.handLandmarks.bbox?.height || 0}</div>
              {debugInfo.handLandmarks.fingerTips && debugInfo.handLandmarks.fingerTips.length > 0 && (
                <div className="text-xs text-gray-300">
                  {debugInfo.handLandmarks.fingerTips.map((tip: any, i: number) => (
                    <div key={i}>{tip.finger}: {tip.distanceFromCenter?.toFixed(0) || 'N/A'}px</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="relative bg-black rounded-lg overflow-hidden">
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className="w-full aspect-video object-cover"
        style={{ display: enabled ? "block" : "none" }}
      />

      {/* Hidden canvas for processing */}
      <canvas 
        ref={canvasRef} 
        className="hidden" 
        width={640} 
        height={480} 
      />

      {!enabled && (
        <div className="w-full aspect-video bg-gray-900 flex items-center justify-center">
          <div className="text-center text-white">
            <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <Play className="w-8 h-8" />
            </div>
            <p>Camera is disabled</p>
          </div>
        </div>
      )}

      {/* Initialization indicator */}
      {isInitializing && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <div className="text-center text-white">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
            <p>Initializing ASL Detection...</p>
            <p className="text-sm text-gray-300">Loading TensorFlow.js and AI models</p>
          </div>
        </div>
      )}

      {/* Inference Controls */}
      {enabled && !isInitializing && (
        <div className="absolute bottom-4 left-4 right-4 flex justify-center space-x-2">
          <Button
            onClick={isRecording ? stopInference : startInference}
            disabled={!modelLoaded || !detector}
            variant={isRecording ? "destructive" : "default"}
            size="sm"
          >
            {isRecording ? (
              <>
                <Square className="w-4 h-4 mr-2" />
                Stop Detection
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Start Detection
              </>
            )}
          </Button>
          
          <Button
            onClick={() => setShowDebug(!showDebug)}
            variant="outline"
            size="sm"
          >
            {showDebug ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </Button>
        </div>
      )}

      {/* Processing indicator */}
      {isRecording && (
        <div className="absolute top-4 left-4">
          <div className="flex items-center space-x-2 bg-red-600 text-white px-3 py-1 rounded-full text-sm">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            <span>LIVE</span>
          </div>
        </div>
      )}

      {/* Detection status */}
      {lastDetection && (
        <div className="absolute top-4 left-4">
          <div className="bg-green-600 text-white px-3 py-1 rounded-full text-sm">
            <span>Detected: {lastDetection.sign} ({Math.round(lastDetection.confidence * 100)}%)</span>
          </div>
        </div>
      )}

      {/* Debug overlay */}
      <DebugOverlay />

                {/* Detection overlay */}
          {isRecording && (
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-4 left-4 bg-green-600 text-white px-3 py-1 rounded-full text-sm">
                <span>AI Detection Active</span>
              </div>
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-4 py-2 rounded-lg">
                <span>Hands detected anywhere on screen</span>
              </div>
              
              {/* Full screen detection indicator */}
              <div className="absolute inset-0 border-2 border-green-400 border-dashed opacity-30">
                <div className="absolute top-2 right-2 text-green-400 text-xs font-medium">
                  Full Screen Detection
                </div>
              </div>
            </div>
          )}
    </div>
  )
}
