"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Minus, Eye, RotateCcw, AlertTriangle, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

interface QueueItem {
  id: string
  value: number
  state: "default" | "new" | "dequeuing" | "peeking"
}

const MAX_SIZE = 8

export default function QueuePage() {
  const [queue, setQueue] = React.useState<QueueItem[]>([])
  const [inputValue, setInputValue] = React.useState("")
  const [isAnimating, setIsAnimating] = React.useState(false)
  const [speed, setSpeed] = React.useState(50)
  const [peekValue, setPeekValue] = React.useState<number | null>(null)

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
  const getDelay = () => Math.max(100, 500 - speed * 4)
  const generateId = () => Math.random().toString(36).substr(2, 9)

  const enqueue = async () => {
    const value = parseInt(inputValue)
    if (isNaN(value)) {
      toast.error("Please enter a valid number")
      return
    }

    if (queue.length >= MAX_SIZE) {
      toast.error("Queue Overflow! Maximum size reached.", {
        icon: <AlertTriangle className="w-4 h-4 text-neon-orange" />,
      })
      return
    }

    setIsAnimating(true)
    const newItem: QueueItem = { id: generateId(), value, state: "new" }
    setQueue([...queue, newItem])
    await sleep(getDelay())
    
    setQueue((prev) =>
      prev.map((item) => (item.id === newItem.id ? { ...item, state: "default" } : item))
    )
    setInputValue("")
    setIsAnimating(false)
    toast.success(`Enqueued ${value}`)
  }

  const dequeue = async () => {
    if (queue.length === 0) {
      toast.error("Queue Underflow! Queue is empty.", {
        icon: <AlertTriangle className="w-4 h-4 text-neon-pink" />,
      })
      return
    }

    setIsAnimating(true)
    const dequeuedValue = queue[0].value
    
    setQueue((prev) =>
      prev.map((item, i) => (i === 0 ? { ...item, state: "dequeuing" } : item))
    )
    await sleep(getDelay())
    
    setQueue((prev) => prev.slice(1))
    setIsAnimating(false)
    toast.success(`Dequeued ${dequeuedValue}`)
  }

  const peek = async () => {
    if (queue.length === 0) {
      toast.error("Queue is empty!")
      return
    }

    setIsAnimating(true)
    setPeekValue(queue[0].value)
    
    setQueue((prev) =>
      prev.map((item, i) => (i === 0 ? { ...item, state: "peeking" } : item))
    )
    await sleep(getDelay() * 2)
    
    setQueue((prev) =>
      prev.map((item) => ({ ...item, state: "default" }))
    )
    setPeekValue(null)
    setIsAnimating(false)
    toast.info(`Front element: ${queue[0].value}`)
  }

  const reset = () => {
    setQueue([])
    setInputValue("")
    setPeekValue(null)
    setIsAnimating(false)
  }

  const getItemColor = (state: QueueItem["state"], index: number) => {
    if (state === "new") return "border-neon-green bg-neon-green/20"
    if (state === "dequeuing") return "border-neon-pink bg-neon-pink/20"
    if (state === "peeking") return "border-neon-cyan bg-neon-cyan/20"
    if (index === 0) return "border-neon-orange bg-neon-orange/10"
    if (index === queue.length - 1) return "border-neon-blue bg-neon-blue/10"
    return "border-border bg-secondary/50"
  }

  return (
    <div className="min-h-screen p-4 lg:p-8 pt-16 lg:pt-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold mb-2">Queue Visualizer</h1>
        <p className="text-muted-foreground">
          Visualize FIFO (First In, First Out) operations with Enqueue and Dequeue
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {/* Visualization Area */}
          <Card className="glass-card border-border/50">
            <CardContent className="p-6">
              <div className="flex flex-col items-center">
                {/* Direction indicator */}
                <div className="flex items-center gap-2 mb-4 text-sm text-muted-foreground">
                  <span>DEQUEUE</span>
                  <ArrowRight className="w-4 h-4" />
                  <span className="mx-4">Processing Direction</span>
                  <ArrowRight className="w-4 h-4" />
                  <span>ENQUEUE</span>
                </div>

                {/* Queue container */}
                <div className="relative w-full overflow-x-auto pb-4">
                  <div className="min-w-[600px] h-32 border-t-4 border-b-4 border-border rounded-lg flex items-center justify-start px-4 gap-2">
                    <AnimatePresence mode="popLayout">
                      {queue.map((item, index) => (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ x: 100, opacity: 0, scale: 0.8 }}
                          animate={{ x: 0, opacity: 1, scale: 1 }}
                          exit={{ x: -100, opacity: 0, scale: 0.8 }}
                          transition={{ type: "spring", damping: 20, stiffness: 300 }}
                          className={`relative w-16 h-16 rounded-lg border-2 flex items-center justify-center font-mono font-bold text-lg shrink-0 transition-colors ${getItemColor(item.state, index)}`}
                        >
                          {item.value}
                          <span className="absolute -bottom-6 text-xs text-muted-foreground">[{index}]</span>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    
                    {queue.length === 0 && (
                      <div className="flex-1 flex items-center justify-center text-muted-foreground">
                        <p>Empty Queue. Add some elements!</p>
                      </div>
                    )}
                  </div>

                  {/* Front/Rear indicators */}
                  {queue.length > 0 && (
                    <>
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute left-4 -top-6 text-neon-orange text-sm font-medium"
                      >
                        FRONT
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute -top-6 text-neon-blue text-sm font-medium"
                        style={{ left: `${4 + (queue.length - 1) * 72 + 8}px` }}
                      >
                        REAR
                      </motion.div>
                    </>
                  )}

                  {/* Peek value display */}
                  {peekValue !== null && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="absolute left-4 -bottom-4 p-2 rounded-lg bg-neon-cyan/20 border border-neon-cyan"
                    >
                      <span className="text-neon-cyan font-mono text-sm">Front: {peekValue}</span>
                    </motion.div>
                  )}
                </div>

                {/* Capacity indicator */}
                <div className="mt-8 text-center text-sm text-muted-foreground">
                  Capacity: {queue.length} / {MAX_SIZE}
                </div>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-4 mt-6 justify-center text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-orange/10 border border-neon-orange" />
                  <span className="text-muted-foreground">Front</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-blue/10 border border-neon-blue" />
                  <span className="text-muted-foreground">Rear</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-green/20 border border-neon-green" />
                  <span className="text-muted-foreground">Enqueuing</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-pink/20 border border-neon-pink" />
                  <span className="text-muted-foreground">Dequeuing</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Controls */}
          <Card className="glass-card border-border/50">
            <CardContent className="p-4 space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex gap-2 flex-1">
                  <Input
                    type="number"
                    placeholder="Enter value..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    disabled={isAnimating}
                    className="flex-1"
                    onKeyDown={(e) => e.key === "Enter" && enqueue()}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground whitespace-nowrap">Speed:</span>
                  <Slider
                    value={[speed]}
                    onValueChange={([v]) => setSpeed(v)}
                    min={1}
                    max={100}
                    className="w-24"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <Button onClick={enqueue} disabled={isAnimating || !inputValue} className="bg-neon-green/20 hover:bg-neon-green/30 text-neon-green border border-neon-green/50">
                  <Plus className="w-4 h-4 mr-2" />
                  Enqueue
                </Button>
                <Button onClick={dequeue} disabled={isAnimating} variant="destructive">
                  <Minus className="w-4 h-4 mr-2" />
                  Dequeue
                </Button>
                <Button onClick={peek} disabled={isAnimating} variant="outline" className="border-neon-cyan/50 text-neon-cyan hover:bg-neon-cyan/10">
                  <Eye className="w-4 h-4 mr-2" />
                  Peek Front
                </Button>
                <Button onClick={reset} variant="outline">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Info Panel */}
        <div className="space-y-4">
          <Card className="glass-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Queue (FIFO)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                A queue is a linear data structure that follows the First In First Out (FIFO) principle.
                The first element added is the first one to be removed.
              </p>
              
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Time Complexity</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="glass p-2 rounded-lg">
                    <p className="text-muted-foreground">Enqueue</p>
                    <Badge variant="outline" className="mt-1 text-neon-green border-neon-green/50">
                      O(1)
                    </Badge>
                  </div>
                  <div className="glass p-2 rounded-lg">
                    <p className="text-muted-foreground">Dequeue</p>
                    <Badge variant="outline" className="mt-1 text-neon-green border-neon-green/50">
                      O(1)
                    </Badge>
                  </div>
                  <div className="glass p-2 rounded-lg">
                    <p className="text-muted-foreground">Peek</p>
                    <Badge variant="outline" className="mt-1 text-neon-green border-neon-green/50">
                      O(1)
                    </Badge>
                  </div>
                  <div className="glass p-2 rounded-lg">
                    <p className="text-muted-foreground">Search</p>
                    <Badge variant="outline" className="mt-1 text-neon-pink border-neon-pink/50">
                      O(n)
                    </Badge>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-2">Space Complexity</h4>
                <Badge variant="outline" className="text-neon-cyan border-neon-cyan/50">
                  O(n)
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Operations</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li><strong className="text-neon-green">Enqueue:</strong> Add element to rear of queue</li>
                <li><strong className="text-neon-pink">Dequeue:</strong> Remove element from front of queue</li>
                <li><strong className="text-neon-cyan">Peek:</strong> View front element without removing</li>
                <li><strong className="text-neon-orange">Front:</strong> First element (next to dequeue)</li>
                <li><strong className="text-neon-blue">Rear:</strong> Last element (recently enqueued)</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Applications</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>Task scheduling</li>
                <li>Print job management</li>
                <li>BFS graph traversal</li>
                <li>Request handling</li>
                <li>Message queues</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
