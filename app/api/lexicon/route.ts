import { NextResponse } from "next/server"

// Sample ASL vocabulary with confidence scores
const lexicon = [
  { word: "hello", category: "greetings", confidence: 0.95, description: "Common greeting sign" },
  { word: "thank you", category: "courtesy", confidence: 0.92, description: "Expression of gratitude" },
  { word: "please", category: "courtesy", confidence: 0.88, description: "Polite request" },
  { word: "yes", category: "responses", confidence: 0.94, description: "Affirmative response" },
  { word: "no", category: "responses", confidence: 0.91, description: "Negative response" },
  { word: "help", category: "actions", confidence: 0.87, description: "Request for assistance" },
  { word: "good", category: "descriptors", confidence: 0.89, description: "Positive descriptor" },
  { word: "bad", category: "descriptors", confidence: 0.85, description: "Negative descriptor" },
  { word: "more", category: "quantifiers", confidence: 0.93, description: "Request for additional" },
  { word: "stop", category: "actions", confidence: 0.9, description: "Cease action command" },
]

export async function GET() {
  return NextResponse.json({
    vocabulary: lexicon,
    count: lexicon.length,
    version: "1.0.0",
    model: "ASL-10-MVP",
  })
}

export async function POST(request: Request) {
  try {
    const { word, category, description } = await request.json()

    // In a real implementation, this would save to a database
    const newWord = {
      word,
      category,
      description,
      confidence: 0.0, // New words start with 0 confidence
      id: Date.now(),
    }

    return NextResponse.json({
      success: true,
      word: newWord,
      message: "Word added to vocabulary",
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Invalid request" }, { status: 400 })
  }
}
