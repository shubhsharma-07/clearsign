import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Zap, Globe, Users, Shield, Accessibility } from "lucide-react"
import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Accessibility className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold">ClearSign</span>
        </div>
        <div className="flex items-center space-x-4">
          <ThemeToggle />
          <Link href="/room/demo">
            <Button>Try Demo</Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <Badge variant="secondary" className="mb-4">
          <Zap className="w-4 h-4 mr-1" />
          {"< 500ms latency"}
        </Badge>
        <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Real-Time Sign Language Captioning
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Next-gen video-call accessibility that runs entirely in your browser. Translate American Sign Language into
          live captions with WebAssembly-accelerated AI.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/room/demo">
            <Button size="lg" className="w-full sm:w-auto">
              Start Demo Room
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent">
            View Documentation
          </Button>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Why ClearSign?</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <Globe className="w-8 h-8 text-blue-600 mb-2" />
              <CardTitle>Edge-Native</CardTitle>
              <CardDescription>All inference happens client-side with zero backend dependencies</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• WebAssembly + TensorFlow.js</li>
                <li>• {"< 5MB payload"}</li>
                <li>• Works offline with PWA</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Users className="w-8 h-8 text-purple-600 mb-2" />
              <CardTitle>Component-First</CardTitle>
              <CardDescription>Built with shadcn/ui and Tailwind for maximum composability</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Isolated React components</li>
                <li>• Easy to remix and extend</li>
                <li>• TypeScript throughout</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Shield className="w-8 h-8 text-green-600 mb-2" />
              <CardTitle>Accessibility First</CardTitle>
              <CardDescription>Inclusive design with keyboard navigation and ARIA support</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• High contrast themes</li>
                <li>• Screen reader friendly</li>
                <li>• Bi-directional communication</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Technical Highlights */}
      <section className="container mx-auto px-4 py-20 bg-muted/30 rounded-3xl mx-4">
        <h2 className="text-3xl font-bold text-center mb-12">Technical Highlights</h2>
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-xl font-semibold mb-4">Real-Time Processing</h3>
            <ul className="space-y-2 text-muted-foreground">
              <li>• WebAssembly-accelerated TensorFlow.js model</li>
              <li>• Live caption overlay with 200ms refresh rate</li>
              <li>• Canvas-based finger-spelling avatar</li>
              <li>• Built-in performance monitoring</li>
            </ul>
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-4">Production Ready</h3>
            <ul className="space-y-2 text-muted-foreground">
              <li>• PWA with offline model caching</li>
              <li>• Vercel Edge Functions for scaling</li>
              <li>• Enterprise SSO integration ready</li>
              <li>• Turborepo monorepo structure</li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-bold mb-6">Ready to Deploy?</h2>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Clone, customize, and deploy ClearSign in minutes with v0 and Vercel's one-click deployment.
        </p>
        <Link href="/room/demo">
          <Button size="lg">
            Try the Demo
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 border-t">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
              <Accessibility className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold">ClearSign</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Built with v0, Next.js, and Vercel. Making video calls accessible for everyone.
          </p>
        </div>
      </footer>
    </div>
  )
}
