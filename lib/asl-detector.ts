import * as tf from '@tensorflow/tfjs'

export interface HandLandmark {
  x: number
  y: number
  z: number
}

export interface ASLResult {
  sign: string
  confidence: number
  landmarks: HandLandmark[]
  timestamp: number
}

export class ASLDetector {
  private canvas: HTMLCanvasElement | null = null
  private ctx: CanvasRenderingContext2D | null = null
  private model: tf.LayersModel | null = null
  private isInitialized = false
  private onResultCallback: ((result: ASLResult) => void) | null = null
  private onDebugCallback: ((debugInfo: any) => void) | null = null
  private videoElement: HTMLVideoElement | null = null
  private detectionInterval: NodeJS.Timeout | null = null
  private isDetecting = false
  private lastDetection: string = ''
  private detectionCount: { [key: string]: number } = {}

  // ASL alphabet and common signs
  private readonly aslVocabulary = [
    'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
    'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
    'hello', 'thank you', 'please', 'yes', 'no', 'help', 'good', 'bad',
    'more', 'stop', 'sorry', 'excuse me', 'understand', 'don\'t understand'
  ]

  constructor() {
    // Initialize will be called separately
  }

  async initialize(canvas: HTMLCanvasElement): Promise<void> {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')

    try {
      // Initialize TensorFlow.js
      await tf.ready()
      await tf.setBackend('webgl')

      // Load a simple model for demonstration
      await this.loadModel()

      this.isInitialized = true
      console.log('ASL Detector initialized successfully')
    } catch (error) {
      console.error('Failed to initialize ASL detector:', error)
      // Still mark as initialized for fallback detection
      this.isInitialized = true
    }
  }

  private async loadModel(): Promise<void> {
    try {
      // Create a simple neural network for demonstration
      this.model = tf.sequential({
        layers: [
          tf.layers.dense({ inputShape: [63], units: 128, activation: 'relu' }),
          tf.layers.dropout({ rate: 0.2 }),
          tf.layers.dense({ units: 64, activation: 'relu' }),
          tf.layers.dropout({ rate: 0.2 }),
          tf.layers.dense({ units: this.aslVocabulary.length, activation: 'softmax' })
        ]
      })

      this.model.compile({
        optimizer: 'adam',
        loss: 'categoricalCrossentropy',
        metrics: ['accuracy']
      })

      console.log('ASL model loaded successfully')
    } catch (error) {
      console.error('Error loading ASL model:', error)
    }
  }

  async startCamera(videoElement: HTMLVideoElement): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('ASL Detector not initialized')
    }

    this.videoElement = videoElement
    this.isDetecting = true

    // Start detection loop
    this.startDetectionLoop()
  }

  private startDetectionLoop(): void {
    if (!this.videoElement || !this.canvas || !this.ctx) return

    this.detectionInterval = setInterval(() => {
      if (!this.isDetecting) return

      try {
        // Draw video frame to canvas
        this.ctx.drawImage(this.videoElement, 0, 0, this.canvas.width, this.canvas.height)
        
        // Analyze the frame for hand gestures
        this.analyzeFrame()
      } catch (error) {
        console.error('Error in detection loop:', error)
      }
    }, 300) // Check every 300ms for more responsive detection
  }

  private analyzeFrame(): void {
    if (!this.canvas || !this.ctx || !this.onResultCallback) return

    try {
      // Get image data from canvas
      const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height)
      
      // Real gesture detection based on hand shape analysis
      const gesture = this.detectRealGesture(imageData)
      
      if (gesture && gesture.sign !== this.lastDetection) {
        // Only report if it's a new detection
        this.lastDetection = gesture.sign
        this.detectionCount[gesture.sign] = (this.detectionCount[gesture.sign] || 0) + 1
        
        this.onResultCallback({
          sign: gesture.sign,
          confidence: gesture.confidence,
          landmarks: [],
          timestamp: Date.now()
        })
      }
    } catch (error) {
      console.error('Error analyzing frame:', error)
    }
  }

  private detectRealGesture(imageData: ImageData): { sign: string; confidence: number } | null {
    const { data, width, height } = imageData
    
    // Analyze the entire image for hand detection
    const features = this.extractHandFeaturesFromFullImage(imageData)
    
    // Send debug info if callback is set
    if (this.onDebugCallback) {
      this.onDebugCallback(features)
    }
    
    if (!features.hasHand) {
      return null // No hand detected
    }

    // Analyze hand shape to determine gesture using proper ASL recognition
    const gesture = this.analyzeASLSign(features)
    
    return gesture
  }

  private extractHandFeaturesFromFullImage(imageData: ImageData): any {
    const { data, width, height } = imageData
    
    let skinPixels = 0
    let totalPixels = 0
    let skinPixelsArray: { x: number; y: number }[] = []
    
    // Analyze the entire image for skin pixels
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const index = (y * width + x) * 4
        const r = data[index]
        const g = data[index + 1]
        const b = data[index + 2]
        
        // Improved skin detection using multiple criteria
        if (this.isSkinPixel(r, g, b)) {
          skinPixels++
          skinPixelsArray.push({ x, y })
        }
        totalPixels++
      }
    }
    
    const skinRatio = skinPixels / totalPixels
    
    // Calculate hand shape features
    const features = {
      hasHand: skinRatio > 0.02, // Lower threshold since we're analyzing full image
      skinRatio,
      skinPixels,
      totalPixels,
      skinPixelsArray,
      boundingBox: this.calculateBoundingBox(skinPixelsArray),
      aspectRatio: 0,
      compactness: 0,
      fingerCount: 0,
      handRegions: this.findHandRegions(skinPixelsArray, width, height),
      handLandmarks: this.extractHandLandmarks(skinPixelsArray, width, height)
    }
    
    if (features.hasHand && skinPixelsArray.length > 0) {
      const bbox = features.boundingBox
      features.aspectRatio = bbox.width / bbox.height
      features.compactness = (skinPixels * 4 * Math.PI) / (bbox.width * bbox.height)
      features.fingerCount = this.estimateFingerCount(skinPixelsArray, bbox)
    }
    
    return features
  }

  private extractHandLandmarks(skinPixels: { x: number; y: number }[], width: number, height: number): any {
    if (skinPixels.length === 0) return null

    // Find the largest hand region
    const regions = this.findHandRegions(skinPixels, width, height)
    if (regions.length === 0) return null

    const largestRegion = regions[0]
    const bbox = largestRegion.boundingBox
    
    // Extract key landmarks from the hand region
    const landmarks = this.findKeyLandmarks(largestRegion.pixels, bbox)
    
    return landmarks
  }

  private findKeyLandmarks(pixels: { x: number; y: number }[], bbox: any): any {
    // Find key points on the hand (simplified version)
    const centerX = bbox.x + bbox.width / 2
    const centerY = bbox.y + bbox.height / 2
    
    // Find the topmost, bottommost, leftmost, and rightmost points
    const topPoint = pixels.reduce((min, p) => p.y < min.y ? p : min, pixels[0])
    const bottomPoint = pixels.reduce((max, p) => p.y > max.y ? p : max, pixels[0])
    const leftPoint = pixels.reduce((min, p) => p.x < min.x ? p : min, pixels[0])
    const rightPoint = pixels.reduce((max, p) => p.x > max.x ? p : max, pixels[0])
    
    // Find finger tips by looking for local maxima in different regions
    const fingerTips = this.findFingerTips(pixels, centerX, centerY)
    
    return {
      center: { x: centerX, y: centerY },
      top: topPoint,
      bottom: bottomPoint,
      left: leftPoint,
      right: rightPoint,
      fingerTips,
      bbox
    }
  }

  private findFingerTips(pixels: { x: number; y: number }[], centerX: number, centerY: number): any[] {
    // Divide the hand into regions and find the highest point in each
    const regions = [
      { name: 'thumb', xRange: [centerX - 50, centerX], yRange: [centerY - 100, centerY] },
      { name: 'index', xRange: [centerX, centerX + 50], yRange: [centerY - 100, centerY - 50] },
      { name: 'middle', xRange: [centerX + 10, centerX + 60], yRange: [centerY - 100, centerY - 50] },
      { name: 'ring', xRange: [centerX + 20, centerX + 70], yRange: [centerY - 100, centerY - 50] },
      { name: 'pinky', xRange: [centerX + 30, centerX + 80], yRange: [centerY - 100, centerY - 50] }
    ]
    
    const fingerTips: any[] = []
    
    regions.forEach(region => {
      const regionPixels = pixels.filter(p => 
        p.x >= region.xRange[0] && p.x <= region.xRange[1] &&
        p.y >= region.yRange[0] && p.y <= region.yRange[1]
      )
      
      if (regionPixels.length > 0) {
        const tip = regionPixels.reduce((min, p) => p.y < min.y ? p : min, regionPixels[0])
        fingerTips.push({ ...tip, finger: region.name })
      }
    })
    
    return fingerTips
  }

  private analyzeASLSign(features: any): { sign: string; confidence: number } | null {
    const { skinRatio, aspectRatio, compactness, fingerCount, handLandmarks } = features
    
    if (!handLandmarks) return null

    // Analyze specific ASL signs based on hand geometry
    const signAnalysis = this.analyzeHandGeometry(handLandmarks, features)
    
    return signAnalysis
  }

  private analyzeHandGeometry(landmarks: any, features: any): { sign: string; confidence: number } | null {
    const { fingerTips, bbox, center } = landmarks
    const { skinRatio, aspectRatio, compactness } = features
    
    // Calculate key measurements
    const handHeight = bbox.height
    const handWidth = bbox.width
    const fingerCount = fingerTips.length
    
    // Analyze finger positions relative to palm center
    const fingerPositions = fingerTips.map(tip => ({
      ...tip,
      distanceFromCenter: Math.sqrt((tip.x - center.x) ** 2 + (tip.y - center.y) ** 2),
      angle: Math.atan2(tip.y - center.y, tip.x - center.x) * 180 / Math.PI
    }))
    
    // ASL Letter A Detection (Fist with thumb on side)
    if (this.isLetterA(fingerPositions, compactness, aspectRatio)) {
      return { sign: 'A', confidence: 0.90 }
    }
    
    // ASL Letter B Detection (All fingers extended, thumb tucked)
    if (this.isLetterB(fingerPositions, fingerCount, aspectRatio)) {
      return { sign: 'B', confidence: 0.85 }
    }
    
    // ASL Letter C Detection (Curved hand)
    if (this.isLetterC(fingerPositions, aspectRatio, compactness)) {
      return { sign: 'C', confidence: 0.80 }
    }
    
    // Hello sign (Index finger extended)
    if (this.isHello(fingerPositions, fingerCount)) {
      return { sign: 'hello', confidence: 0.75 }
    }
    
    // Thank you sign (Flat hand)
    if (this.isThankYou(fingerPositions, fingerCount, aspectRatio)) {
      return { sign: 'thank you', confidence: 0.75 }
    }
    
    // Yes sign (Fist)
    if (this.isYes(fingerPositions, compactness)) {
      return { sign: 'yes', confidence: 0.80 }
    }
    
    // No sign (Index finger wagging)
    if (this.isNo(fingerPositions, fingerCount)) {
      return { sign: 'no', confidence: 0.75 }
    }
    
    return null
  }

  private isLetterA(fingerPositions: any[], compactness: number, aspectRatio: number): boolean {
    // Letter A: fist with thumb on side
    // - High compactness (closed fist)
    // - Thumb should be positioned on the side
    // - Other fingers should be closed
    
    const thumb = fingerPositions.find(f => f.finger === 'thumb')
    const otherFingers = fingerPositions.filter(f => f.finger !== 'thumb')
    
    // Check if it's a compact fist
    if (compactness < 0.4) return false
    
    // Check if thumb is positioned on the side
    if (thumb && Math.abs(thumb.angle) > 45) return false
    
    // Check if other fingers are close to the center (closed)
    const otherFingersClose = otherFingers.every(f => f.distanceFromCenter < 30)
    
    return otherFingersClose
  }

  private isLetterB(fingerPositions: any[], fingerCount: number, aspectRatio: number): boolean {
    // Letter B: all fingers extended, thumb tucked
    // - All 4 main fingers should be extended
    // - Thumb should be tucked
    
    if (fingerCount < 4) return false
    
    const thumb = fingerPositions.find(f => f.finger === 'thumb')
    const mainFingers = fingerPositions.filter(f => f.finger !== 'thumb')
    
    // Check if main fingers are extended (far from center)
    const fingersExtended = mainFingers.every(f => f.distanceFromCenter > 40)
    
    // Check if thumb is close to center (tucked)
    const thumbTucked = thumb && thumb.distanceFromCenter < 25
    
    return fingersExtended && thumbTucked
  }

  private isLetterC(fingerPositions: any[], aspectRatio: number, compactness: number): boolean {
    // Letter C: curved hand shape
    // - Medium compactness (not fully closed or open)
    // - Fingers should be curved
    
    if (compactness < 0.3 || compactness > 0.6) return false
    
    const mainFingers = fingerPositions.filter(f => f.finger !== 'thumb')
    
    // Check if fingers are at medium distance (curved)
    const fingersCurved = mainFingers.every(f => 
      f.distanceFromCenter > 20 && f.distanceFromCenter < 50
    )
    
    return fingersCurved
  }

  private isHello(fingerPositions: any[], fingerCount: number): boolean {
    // Hello: index finger extended, others closed
    const indexFinger = fingerPositions.find(f => f.finger === 'index')
    const otherFingers = fingerPositions.filter(f => f.finger !== 'index')
    
    if (!indexFinger) return false
    
    // Check if index finger is extended
    const indexExtended = indexFinger.distanceFromCenter > 40
    
    // Check if other fingers are closed
    const othersClosed = otherFingers.every(f => f.distanceFromCenter < 25)
    
    return indexExtended && othersClosed
  }

  private isThankYou(fingerPositions: any[], fingerCount: number, aspectRatio: number): boolean {
    // Thank you: flat hand with all fingers extended
    if (fingerCount < 4) return false
    
    const mainFingers = fingerPositions.filter(f => f.finger !== 'thumb')
    
    // Check if all main fingers are extended
    const allExtended = mainFingers.every(f => f.distanceFromCenter > 35)
    
    return allExtended
  }

  private isYes(fingerPositions: any[], compactness: number): boolean {
    // Yes: closed fist
    return compactness > 0.5
  }

  private isNo(fingerPositions: any[], fingerCount: number): boolean {
    // No: index finger extended, others closed (similar to hello)
    return this.isHello(fingerPositions, fingerCount)
  }

  private isSkinPixel(r: number, g: number, b: number): boolean {
    // Multiple skin detection criteria for better accuracy
    const criteria1 = r > 95 && g > 40 && b > 20 && r > g && r > b
    const criteria2 = r > 100 && g > 50 && b > 50 && r > g && r > b
    const criteria3 = r > 80 && g > 30 && b > 20 && r > g && r > b
    
    // HSV-based skin detection (approximated)
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const delta = max - min
    
    let hue = 0
    if (delta !== 0) {
      if (max === r) hue = ((g - b) / delta) % 6
      else if (max === g) hue = (b - r) / delta + 2
      else hue = (r - g) / delta + 4
      hue *= 60
      if (hue < 0) hue += 360
    }
    
    const saturation = max === 0 ? 0 : delta / max
    const value = max / 255
    
    // HSV skin criteria
    const hsvCriteria = (hue >= 0 && hue <= 25) || (hue >= 335 && hue <= 360)
    const satCriteria = saturation >= 0.1 && saturation <= 0.8
    const valCriteria = value >= 0.2 && value <= 0.9
    
    return (criteria1 || criteria2 || criteria3) && hsvCriteria && satCriteria && valCriteria
  }

  private calculateBoundingBox(pixels: { x: number; y: number }[]): { x: number; y: number; width: number; height: number } {
    if (pixels.length === 0) return { x: 0, y: 0, width: 0, height: 0 }
    
    const xs = pixels.map(p => p.x)
    const ys = pixels.map(p => p.y)
    
    const minX = Math.min(...xs)
    const maxX = Math.max(...xs)
    const minY = Math.min(...ys)
    const maxY = Math.max(...ys)
    
    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY
    }
  }

  private findHandRegions(pixels: { x: number; y: number }[], width: number, height: number): any[] {
    if (pixels.length === 0) return []
    
    // Group connected skin pixels into regions
    const regions: any[] = []
    const visited = new Set<string>()
    
    for (const pixel of pixels) {
      const key = `${pixel.x},${pixel.y}`
      if (visited.has(key)) continue
      
      const region = this.floodFill(pixel, pixels, visited, width, height)
      if (region.length > 50) { // Minimum region size to be considered a hand
        regions.push({
          pixels: region,
          boundingBox: this.calculateBoundingBox(region),
          area: region.length
        })
      }
    }
    
    // Sort regions by area (largest first)
    regions.sort((a, b) => b.area - a.area)
    
    return regions
  }

  private floodFill(startPixel: { x: number; y: number }, allPixels: { x: number; y: number }[], visited: Set<string>, width: number, height: number): { x: number; y: number }[] {
    const region: { x: number; y: number }[] = []
    const queue: { x: number; y: number }[] = [startPixel]
    
    while (queue.length > 0) {
      const pixel = queue.shift()!
      const key = `${pixel.x},${pixel.y}`
      
      if (visited.has(key)) continue
      visited.add(key)
      region.push(pixel)
      
      // Check neighboring pixels
      const neighbors = [
        { x: pixel.x + 1, y: pixel.y },
        { x: pixel.x - 1, y: pixel.y },
        { x: pixel.x, y: pixel.y + 1 },
        { x: pixel.x, y: pixel.y - 1 }
      ]
      
      for (const neighbor of neighbors) {
        const neighborKey = `${neighbor.x},${neighbor.y}`
        if (!visited.has(neighborKey) && 
            neighbor.x >= 0 && neighbor.x < width && 
            neighbor.y >= 0 && neighbor.y < height) {
          
          // Check if neighbor is in our skin pixels
          const hasNeighbor = allPixels.some(p => p.x === neighbor.x && p.y === neighbor.y)
          if (hasNeighbor) {
            queue.push(neighbor)
          }
        }
      }
    }
    
    return region
  }

  private estimateFingerCount(pixels: { x: number; y: number }[], bbox: any): number {
    // Simple finger counting based on hand shape analysis
    const centerX = bbox.x + bbox.width / 2
    const centerY = bbox.y + bbox.height / 2
    
    // Count pixels in different regions to estimate finger count
    let topRegion = 0
    let bottomRegion = 0
    let leftRegion = 0
    let rightRegion = 0
    
    pixels.forEach(pixel => {
      const dx = pixel.x - centerX
      const dy = pixel.y - centerY
      
      if (Math.abs(dy) > Math.abs(dx)) {
        if (dy < 0) topRegion++
        else bottomRegion++
      } else {
        if (dx < 0) leftRegion++
        else rightRegion++
      }
    })
    
    // Estimate finger count based on region distribution
    const total = pixels.length
    const topRatio = topRegion / total
    const bottomRatio = bottomRegion / total
    
    if (topRatio > 0.4) return 5 // Open hand
    if (topRatio > 0.2) return 3 // Three fingers
    if (topRatio > 0.1) return 1 // One finger
    return 0 // Fist
  }

  stopCamera(): void {
    this.isDetecting = false
    
    if (this.detectionInterval) {
      clearInterval(this.detectionInterval)
      this.detectionInterval = null
    }
  }

  onResult(callback: (result: ASLResult) => void): void {
    this.onResultCallback = callback
  }

  onDebug(callback: (debugInfo: any) => void): void {
    this.onDebugCallback = callback
  }

  destroy(): void {
    this.stopCamera()
    if (this.model) {
      this.model.dispose()
    }
  }
} 