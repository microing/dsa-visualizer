"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Minus, Eye, RotateCcw, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

interface StackItem {
  id: string
  value: number
  state: "default" | "new" | "popping" | "peeking"
}

const MAX_SIZE = 8

export default function StackPage() {
  const [stack, setStack] = React.useState<StackItem[]>([])
  const [inputValue, setInputValue] = React.useState("")
  const [isAnimating, setIsAnimating] = React.useState(false)
  const [speed, setSpeed] = React.useState(50)
  const [peekValue, setPeekValue] = React.useState<number | null>(null)

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
  const getDelay = () => Math.max(100, 500 - speed * 4)
  const generateId = () => Math.random().toString(36).substr(2, 9)

  const push = async () => {
    const value = parseInt(inputValue)
    if (isNaN(value)) {
      toast.error("Please enter a valid number")
      return
    }

    if (stack.length >= MAX_SIZE) {
      toast.error("Stack Overflow! Maximum size reached.", {
        icon: <AlertTriangle className="w-4 h-4 text-neon-orange" />,
      })
      return
    }

    setIsAnimating(true)
    const newItem: StackItem = { id: generateId(), value, state: "new" }
    setStack([newItem, ...stack])
    await sleep(getDelay())
    
    setStack((prev) =>
      prev.map((item) => (item.id === newItem.id ? { ...item, state: "default" } : item))
    )
    setInputValue("")
    setIsAnimating(false)
    toast.success(`Pushed ${value} onto stack`)
  }

  const pop = async () => {
    if (stack.length === 0) {
      toast.error("Stack Underflow! Stack is empty.", {
        icon: <AlertTriangle className="w-4 h-4 text-neon-pink" />,
      })
      return
    }

    setIsAnimating(true)
    const poppedValue = stack[0].value
    
    setStack((prev) =>
      prev.map((item, i) => (i === 0 ? { ...item, state: "popping" } : item))
    )
    await sleep(getDelay())
    
    setStack((prev) => prev.slice(1))
    setIsAnimating(false)
    toast.success(`Popped ${poppedValue} from stack`)
  }

  const peek = async () => {
    if (stack.length === 0) {
      toast.error("Stack is empty!")
      return
    }

    setIsAnimating(true)
    setPeekValue(stack[0].value)
    
    setStack((prev) =>
      prev.map((item, i) => (i === 0 ? { ...item, state: "peeking" } : item))
    )
    await sleep(getDelay() * 2)
    
    setStack((prev) =>
      prev.map((item) => ({ ...item, state: "default" }))
    )
    setPeekValue(null)
    setIsAnimating(false)
    toast.info(`Top element: ${stack[0].value}`)
  }

  const reset = () => {
    setStack([])
    setInputValue("")
    setPeekValue(null)
    setIsAnimating(false)
  }

  const getItemColor = (state: StackItem["state"], index: number) => {
    if (state === "new") return "border-neon-green bg-neon-green/20"
    if (state === "popping") return "border-neon-pink bg-neon-pink/20"
    if (state === "peeking") return "border-neon-cyan bg-neon-cyan/20"
    if (index === 0) return "border-neon-orange bg-neon-orange/10"
    return "border-border bg-secondary/50"
  }

  return (
    <div className="min-h-screen p-4 lg:p-8 pt-16 lg:pt-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold mb-2">Stack Visualizer</h1>
        <p className="text-muted-foreground">
          Visualize LIFO (Last In, First Out) operations with Push, Pop, and Peek
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {/* Visualization Area */}
          <Card className="glass-card border-border/50">
            <CardContent className="p-6">
              <div className="flex justify-center">
                <div className="relative">
                  {/* Stack container */}
                  <div className="w-48 min-h-[400px] border-l-4 border-r-4 border-b-4 border-border rounded-b-lg flex flex-col-reverse items-center justify-start p-2 gap-2">
                    <AnimatePresence mode="popLayout">
                      {stack.slice().reverse().map((item, reverseIndex) => {
                        const index = stack.length - 1 - reverseIndex
                        return (
                          <motion.div
                            key={item.id}
                            layout
                            initial={{ y: -100, opacity: 0, scale: 0.8 }}
                            animate={{ y: 0, opacity: 1, scale: 1 }}
                            exit={{ y: -100, opacity: 0, scale: 0.8 }}
                            transition={{ type: "spring", damping: 20, stiffness: 300 }}
                            className={`w-full h-12 rounded-lg border-2 flex items-center justify-center font-mono font-bold text-lg transition-colors ${getItemColor(item.state, index)}`}
                          >
                            {item.value}
                          </motion.div>
                        )
                      })}
                    </AnimatePresence>
                    
                    {stack.length === 0 && (
                      <div className="text-muted-foreground text-sm">Empty Stack</div>
                    )}
                  </div>

                  {/* TOP indicator */}
                  {stack.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="absolute -right-16 top-2 flex items-center gap-2"
                    >
                      <div className="w-6 h-0.5 bg-neon-orange" />
                      <span className="text-neon-orange text-sm font-medium">TOP</span>
                    </motion.div>
                  )}

                  {/* Peek value display */}
                  {peekValue !== null && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="absolute -right-32 top-2 p-2 rounded-lg bg-neon-cyan/20 border border-neon-cyan"
                    >
                      <span className="text-neon-cyan font-mono">{peekValue}</span>
                    </motion.div>
                  )}

                  {/* Capacity indicator */}
                  <div className="mt-4 text-center text-sm text-muted-foreground">
                    Capacity: {stack.length} / {MAX_SIZE}
                  </div>
                </div>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-4 mt-6 justify-center text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-orange/10 border border-neon-orange" />
                  <span className="text-muted-foreground">Top Element</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-green/20 border border-neon-green" />
                  <span className="text-muted-foreground">Pushing</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-pink/20 border border-neon-pink" />
                  <span className="text-muted-foreground">Popping</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-cyan/20 border border-neon-cyan" />
                  <span className="text-muted-foreground">Peeking</span>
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
                    onKeyDown={(e) => e.key === "Enter" && push()}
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
                <Button onClick={push} disabled={isAnimating || !inputValue} className="bg-neon-green/20 hover:bg-neon-green/30 text-neon-green border border-neon-green/50">
                  <Plus className="w-4 h-4 mr-2" />
                  Push
                </Button>
                <Button onClick={pop} disabled={isAnimating} variant="destructive">
                  <Minus className="w-4 h-4 mr-2" />
                  Pop
                </Button>
                <Button onClick={peek} disabled={isAnimating} variant="outline" className="border-neon-cyan/50 text-neon-cyan hover:bg-neon-cyan/10">
                  <Eye className="w-4 h-4 mr-2" />
                  Peek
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
              <CardTitle className="text-lg">Stack (LIFO)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                A stack is a linear data structure that follows the Last In First Out (LIFO) principle.
                The last element added is the first one to be removed.
              </p>
              
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Time Complexity</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="glass p-2 rounded-lg">
                    <p className="text-muted-foreground">Push</p>
                    <Badge variant="outline" className="mt-1 text-neon-green border-neon-green/50">
                      O(1)
                    </Badge>
                  </div>
                  <div className="glass p-2 rounded-lg">
                    <p className="text-muted-foreground">Pop</p>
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
                <li><strong className="text-neon-green">Push:</strong> Add element to top of stack</li>
                <li><strong className="text-neon-pink">Pop:</strong> Remove element from top of stack</li>
                <li><strong className="text-neon-cyan">Peek:</strong> View top element without removing</li>
                <li><strong className="text-neon-orange">Overflow:</strong> Stack is full (max capacity)</li>
                <li><strong className="text-muted-foreground">Underflow:</strong> Stack is empty</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Applications</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>Function call stack</li>
                <li>Undo/Redo operations</li>
                <li>Expression evaluation</li>
                <li>Backtracking algorithms</li>
                <li>Browser history</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
