import { useState, useEffect, useCallback } from 'react'
import { ASLDetector, ASLResult } from '@/lib/asl-detector'

interface UseASLDetectionReturn {
  isInitialized: boolean
  isDetecting: boolean
  lastDetection: ASLResult | null
  confidence: number
  initialize: () => Promise<void>
  startDetection: () => Promise<void>
  stopDetection: () => void
  onSignDetected: (callback: (sign: string, confidence: number) => void) => void
}

export function useASLDetection(): UseASLDetectionReturn {
  const [detector, setDetector] = useState<ASLDetector | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)
  const [isDetecting, setIsDetecting] = useState(false)
  const [lastDetection, setLastDetection] = useState<ASLResult | null>(null)
  const [confidence, setConfidence] = useState(0)
  const [onSignCallback, setOnSignCallback] = useState<((sign: string, confidence: number) => void) | null>(null)

  const initialize = useCallback(async () => {
    if (detector || isInitialized) return

    try {
      const newDetector = new ASLDetector()
      setDetector(newDetector)
      setIsInitialized(true)
      console.log('ASL Detector created successfully')
    } catch (error) {
      console.error('Failed to create ASL detector:', error)
      setIsInitialized(false)
    }
  }, [detector, isInitialized])

  const startDetection = useCallback(async () => {
    if (!detector || isDetecting) return

    try {
      setIsDetecting(true)
      
      // Set up result callback
      detector.onResult((result: ASLResult) => {
        setLastDetection(result)
        setConfidence(result.confidence)
        
        if (onSignCallback) {
          onSignCallback(result.sign, result.confidence)
        }
      })

      console.log('ASL Detection started')
    } catch (error) {
      console.error('Failed to start ASL detection:', error)
      setIsDetecting(false)
    }
  }, [detector, isDetecting, onSignCallback])

  const stopDetection = useCallback(() => {
    if (!detector || !isDetecting) return

    try {
      detector.stopCamera()
      setIsDetecting(false)
      console.log('ASL Detection stopped')
    } catch (error) {
      console.error('Failed to stop ASL detection:', error)
    }
  }, [detector, isDetecting])

  const onSignDetected = useCallback((callback: (sign: string, confidence: number) => void) => {
    setOnSignCallback(() => callback)
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (detector) {
        detector.destroy()
      }
    }
  }, [detector])

  return {
    isInitialized,
    isDetecting,
    lastDetection,
    confidence,
    initialize,
    startDetection,
    stopDetection,
    onSignDetected
  }
} 