'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Copy, Download, Loader2, CheckCircle } from 'lucide-react'
import parseLLMJson from '@/utils/jsonParser'

const MOODS = ['Joyful', 'Melancholic', 'Reflective', 'Romantic', 'Inspirational', 'Contemplative', 'Playful', 'Somber']
const STYLES = ['Haiku', 'Sonnet', 'Acrostic', 'Free Verse', 'Limerick', 'Ballad', 'Villanelle', 'Blank Verse']

interface PoemResponse {
  poem: string
  style_used: string
  mood_applied: string
  line_count: number
  confidence: number
  metadata: {
    generation_time: string
    style_adherence: string
    mood_reflection: string
  }
}

interface FeedbackState {
  show: boolean
  message: string
  type: 'copy' | 'export' | 'generate'
}

export default function PoemGeneratorPage() {
  const [prompt, setPrompt] = useState('')
  const [mood, setMood] = useState('')
  const [style, setStyle] = useState('')
  const [loading, setLoading] = useState(false)
  const [poem, setPoem] = useState<PoemResponse | null>(null)
  const [feedback, setFeedback] = useState<FeedbackState>({ show: false, message: '', type: 'copy' })

  const showFeedback = (message: string, type: FeedbackState['type']) => {
    setFeedback({ show: true, message, type })
    setTimeout(() => setFeedback({ ...feedback, show: false }), 3000)
  }

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim()) return

    setLoading(true)
    try {
      const message = `Generate a poem with the following requirements:\nPrompt/Theme: ${prompt}\nMood: ${mood || 'any'}\nPoetic Style: ${style || 'any'}`

      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          agent_id: '68fbe59f058210757bf63ba9',
        }),
      })

      const result = await response.json()
      if (result.success) {
        const poemData = parseLLMJson(result.response, null)
        if (poemData) {
          setPoem(poemData)
          showFeedback('Poem generated successfully!', 'generate')
        }
      }
    } catch (error) {
      console.error('Error:', error)
      showFeedback('Failed to generate poem', 'generate')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    if (poem) {
      navigator.clipboard.writeText(poem.poem)
      showFeedback('Poem copied to clipboard!', 'copy')
    }
  }

  const handleExportTxt = () => {
    if (poem) {
      const element = document.createElement('a')
      const file = new Blob([poem.poem], { type: 'text/plain' })
      element.href = URL.createObjectURL(file)
      element.download = 'poem.txt'
      document.body.appendChild(element)
      element.click()
      document.body.removeChild(element)
      showFeedback('Poem exported as .txt', 'export')
    }
  }

  const handleExportPdf = () => {
    if (poem) {
      showFeedback('PDF export feature coming soon', 'export')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header Banner */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-2">Poem Generator</h1>
          <p className="text-gray-600 text-lg">Create beautiful poems tailored to your mood and style</p>
        </div>

        {/* Input Card */}
        <Card className="mb-8 border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">Create Your Poem</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGenerate} className="space-y-5">
              {/* Prompt Textarea */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Your Poem Idea or Theme</label>
                <Textarea
                  placeholder="Enter your poem idea or theme…"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="min-h-32 resize-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Mood and Style Dropdowns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Mood (Optional)</label>
                  <Select value={mood} onValueChange={setMood}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a mood" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Any Mood</SelectItem>
                      {MOODS.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Poetic Style (Optional)</label>
                  <Select value={style} onValueChange={setStyle}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a style" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Any Style</SelectItem>
                      {STYLES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Generate Button */}
              <Button
                type="submit"
                disabled={!prompt.trim() || loading}
                className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Generate Poem'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Poem Display Card */}
        {poem && (
          <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-gray-50">
            <CardHeader className="pb-4 border-b border-gray-200">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <CardTitle className="text-2xl mb-2">Your Poem</CardTitle>
                  <div className="flex gap-4 text-sm text-gray-600">
                    <span>Style: {poem.style_used}</span>
                    <span>Mood: {poem.mood_applied}</span>
                    <span>Lines: {poem.line_count}</span>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-6">
              {/* Poem Text */}
              <div className="bg-gray-50 rounded-lg p-6 mb-6 border border-gray-200 whitespace-pre-wrap font-serif text-gray-800 leading-relaxed">
                {poem.poem}
              </div>

              {/* Metadata */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-blue-50 rounded-lg">
                <div>
                  <p className="text-xs font-semibold text-gray-600 uppercase">Generation Time</p>
                  <p className="text-sm text-gray-800 mt-1">{poem.metadata.generation_time}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-600 uppercase">Style Adherence</p>
                  <p className="text-sm text-gray-800 mt-1">{poem.metadata.style_adherence}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-600 uppercase">Mood Reflection</p>
                  <p className="text-sm text-gray-800 mt-1">{poem.metadata.mood_reflection}</p>
                </div>
              </div>

              {/* Confidence Score */}
              <div className="mb-6">
                <p className="text-sm font-medium text-gray-700 mb-2">Confidence Score</p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all"
                    style={{ width: `${(poem.confidence / 1) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-gray-600 mt-1">{(poem.confidence * 100).toFixed(0)}%</p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={handleCopy}
                  variant="outline"
                  className="flex-1 border-gray-300 hover:bg-gray-100 transition-colors"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy
                </Button>

                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="flex-1 border-gray-300 hover:bg-gray-100 transition-colors">
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-40">
                    <div className="space-y-2">
                      <Button
                        onClick={handleExportTxt}
                        variant="ghost"
                        className="w-full justify-start hover:bg-gray-100"
                      >
                        Export as .txt
                      </Button>
                      <Button
                        onClick={handleExportPdf}
                        variant="ghost"
                        className="w-full justify-start hover:bg-gray-100"
                      >
                        Export as .pdf
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Feedback Popover */}
        {feedback.show && (
          <div className="fixed bottom-8 right-8 max-w-sm">
            <Card className="border-green-200 bg-green-50 shadow-lg">
              <CardContent className="pt-4 flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                <p className="text-sm text-green-800">{feedback.message}</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
