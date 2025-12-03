"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BookOpen, Plus } from "lucide-react"

const vocabulary = [
  { word: "hello", confidence: 0.95 },
  { word: "thank you", confidence: 0.92 },
  { word: "please", confidence: 0.88 },
  { word: "yes", confidence: 0.94 },
  { word: "no", confidence: 0.91 },
  { word: "help", confidence: 0.87 },
  { word: "good", confidence: 0.89 },
  { word: "bad", confidence: 0.85 },
  { word: "more", confidence: 0.93 },
  { word: "stop", confidence: 0.9 },
]

export function VocabularyPanel() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center">
            <BookOpen className="w-5 h-5 mr-2" />
            ASL-10 Vocabulary
          </CardTitle>
          <Button variant="outline" size="sm">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {vocabulary.map((item, index) => (
            <div key={index} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
              <span className="text-sm font-medium capitalize">{item.word}</span>
              <Badge variant="outline" className="text-xs">
                {Math.round(item.confidence * 100)}%
              </Badge>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-3 border-t">
          <p className="text-xs text-muted-foreground">10 words loaded • Expand with /api/lexicon</p>
        </div>
      </CardContent>
    </Card>
  )
}
