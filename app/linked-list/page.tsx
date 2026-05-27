"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Trash2, Play, RotateCcw, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

interface Node {
  id: string
  value: number
  state: "default" | "current" | "new" | "deleting"
}

export default function LinkedListPage() {
  const [nodes, setNodes] = React.useState<Node[]>([])
  const [inputValue, setInputValue] = React.useState("")
  const [inputIndex, setInputIndex] = React.useState("")
  const [isAnimating, setIsAnimating] = React.useState(false)
  const [speed, setSpeed] = React.useState(50)
  const [currentIndex, setCurrentIndex] = React.useState<number | null>(null)

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
  const getDelay = () => Math.max(100, 600 - speed * 5)

  const generateId = () => Math.random().toString(36).substr(2, 9)

  const insertAtHead = async () => {
    const value = parseInt(inputValue)
    if (isNaN(value)) {
      toast.error("Please enter a valid number")
      return
    }

    setIsAnimating(true)
    const newNode: Node = { id: generateId(), value, state: "new" }
    setNodes([newNode, ...nodes])
    await sleep(getDelay())
    
    setNodes((prev) =>
      prev.map((n) => (n.id === newNode.id ? { ...n, state: "default" } : n))
    )
    setInputValue("")
    setIsAnimating(false)
    toast.success(`Inserted ${value} at head`)
  }

  const insertAtTail = async () => {
    const value = parseInt(inputValue)
    if (isNaN(value)) {
      toast.error("Please enter a valid number")
      return
    }

    setIsAnimating(true)
    
    // Traverse to show the animation
    for (let i = 0; i < nodes.length; i++) {
      setCurrentIndex(i)
      await sleep(getDelay())
    }
    
    const newNode: Node = { id: generateId(), value, state: "new" }
    setNodes([...nodes, newNode])
    setCurrentIndex(null)
    await sleep(getDelay())
    
    setNodes((prev) =>
      prev.map((n) => (n.id === newNode.id ? { ...n, state: "default" } : n))
    )
    setInputValue("")
    setIsAnimating(false)
    toast.success(`Inserted ${value} at tail`)
  }

  const insertAtIndex = async () => {
    const value = parseInt(inputValue)
    const index = parseInt(inputIndex)
    
    if (isNaN(value)) {
      toast.error("Please enter a valid value")
      return
    }
    if (isNaN(index) || index < 0 || index > nodes.length) {
      toast.error(`Please enter a valid index (0-${nodes.length})`)
      return
    }

    setIsAnimating(true)
    
    // Traverse to the index
    for (let i = 0; i < index; i++) {
      setCurrentIndex(i)
      await sleep(getDelay())
    }
    
    const newNode: Node = { id: generateId(), value, state: "new" }
    const newNodes = [...nodes]
    newNodes.splice(index, 0, newNode)
    setNodes(newNodes)
    setCurrentIndex(null)
    await sleep(getDelay())
    
    setNodes((prev) =>
      prev.map((n) => (n.id === newNode.id ? { ...n, state: "default" } : n))
    )
    setInputValue("")
    setInputIndex("")
    setIsAnimating(false)
    toast.success(`Inserted ${value} at index ${index}`)
  }

  const deleteAtHead = async () => {
    if (nodes.length === 0) {
      toast.error("List is empty")
      return
    }

    setIsAnimating(true)
    setNodes((prev) =>
      prev.map((n, i) => (i === 0 ? { ...n, state: "deleting" } : n))
    )
    await sleep(getDelay())
    
    setNodes((prev) => prev.slice(1))
    setIsAnimating(false)
    toast.success("Deleted head node")
  }

  const deleteAtTail = async () => {
    if (nodes.length === 0) {
      toast.error("List is empty")
      return
    }

    setIsAnimating(true)
    
    // Traverse to show the animation
    for (let i = 0; i < nodes.length; i++) {
      setCurrentIndex(i)
      await sleep(getDelay())
    }
    
    setNodes((prev) =>
      prev.map((n, i) => (i === prev.length - 1 ? { ...n, state: "deleting" } : n))
    )
    setCurrentIndex(null)
    await sleep(getDelay())
    
    setNodes((prev) => prev.slice(0, -1))
    setIsAnimating(false)
    toast.success("Deleted tail node")
  }

  const deleteAtIndex = async () => {
    const index = parseInt(inputIndex)
    
    if (nodes.length === 0) {
      toast.error("List is empty")
      return
    }
    if (isNaN(index) || index < 0 || index >= nodes.length) {
      toast.error(`Please enter a valid index (0-${nodes.length - 1})`)
      return
    }

    setIsAnimating(true)
    
    // Traverse to the index
    for (let i = 0; i <= index; i++) {
      setCurrentIndex(i)
      await sleep(getDelay())
    }
    
    setNodes((prev) =>
      prev.map((n, i) => (i === index ? { ...n, state: "deleting" } : n))
    )
    setCurrentIndex(null)
    await sleep(getDelay())
    
    setNodes((prev) => prev.filter((_, i) => i !== index))
    setInputIndex("")
    setIsAnimating(false)
    toast.success(`Deleted node at index ${index}`)
  }

  const traverse = async () => {
    if (nodes.length === 0) {
      toast.error("List is empty")
      return
    }

    setIsAnimating(true)
    
    for (let i = 0; i < nodes.length; i++) {
      setCurrentIndex(i)
      await sleep(getDelay())
    }
    
    setCurrentIndex(null)
    setIsAnimating(false)
    toast.success("Traversal complete")
  }

  const reset = () => {
    setNodes([])
    setInputValue("")
    setInputIndex("")
    setCurrentIndex(null)
    setIsAnimating(false)
  }

  const getNodeColor = (state: Node["state"], index: number) => {
    if (currentIndex === index) return "border-neon-cyan bg-neon-cyan/20"
    switch (state) {
      case "new":
        return "border-neon-green bg-neon-green/20"
      case "deleting":
        return "border-neon-pink bg-neon-pink/20"
      default:
        return "border-border bg-secondary/50"
    }
  }

  return (
    <div className="min-h-screen p-4 lg:p-8 pt-16 lg:pt-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold mb-2">Linked List Visualizer</h1>
        <p className="text-muted-foreground">
          Visualize insert, delete, and traverse operations on a singly linked list
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {/* Visualization Area */}
          <Card className="glass-card border-border/50">
            <CardContent className="p-6">
              <div className="min-h-[200px] flex items-center overflow-x-auto pb-4">
                {nodes.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center text-muted-foreground">
                    <p>Empty list. Add some nodes to get started!</p>
                  </div>
                ) : (
                  <div className="flex items-center gap-1">
                    <div className="text-xs text-muted-foreground mr-2">HEAD</div>
                    <AnimatePresence mode="popLayout">
                      {nodes.map((node, index) => (
                        <motion.div
                          key={node.id}
                          layout
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{ type: "spring", damping: 20 }}
                          className="flex items-center"
                        >
                          <div
                            className={`relative flex items-center rounded-lg border-2 transition-colors ${getNodeColor(node.state, index)}`}
                          >
                            <div className="w-16 h-16 flex flex-col items-center justify-center">
                              <span className="font-mono font-bold text-lg">{node.value}</span>
                              <span className="text-xs text-muted-foreground">[{index}]</span>
                            </div>
                            <div className="w-8 h-16 border-l border-border/50 flex items-center justify-center">
                              {index < nodes.length - 1 ? (
                                <div className="w-2 h-2 rounded-full bg-primary" />
                              ) : (
                                <span className="text-xs text-muted-foreground">null</span>
                              )}
                            </div>
                          </div>
                          {index < nodes.length - 1 && (
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: "2rem" }}
                              className="flex items-center justify-center text-primary"
                            >
                              <ArrowRight className="w-6 h-6" />
                            </motion.div>
                          )}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    <div className="text-xs text-muted-foreground ml-2">NULL</div>
                  </div>
                )}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-4 mt-4 justify-center text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-secondary border border-border" />
                  <span className="text-muted-foreground">Default</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-cyan/20 border border-neon-cyan" />
                  <span className="text-muted-foreground">Current</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-green/20 border border-neon-green" />
                  <span className="text-muted-foreground">New</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-pink/20 border border-neon-pink" />
                  <span className="text-muted-foreground">Deleting</span>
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
                    placeholder="Value"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    disabled={isAnimating}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    placeholder="Index"
                    value={inputIndex}
                    onChange={(e) => setInputIndex(e.target.value)}
                    disabled={isAnimating}
                    className="w-24"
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
                <Button onClick={insertAtHead} disabled={isAnimating || !inputValue} size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  Insert Head
                </Button>
                <Button onClick={insertAtTail} disabled={isAnimating || !inputValue} size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  Insert Tail
                </Button>
                <Button onClick={insertAtIndex} disabled={isAnimating || !inputValue || !inputIndex} size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  Insert at Index
                </Button>
                <Button onClick={traverse} disabled={isAnimating} variant="outline" size="sm">
                  <Play className="w-4 h-4 mr-1" />
                  Traverse
                </Button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <Button onClick={deleteAtHead} disabled={isAnimating} variant="destructive" size="sm">
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete Head
                </Button>
                <Button onClick={deleteAtTail} disabled={isAnimating} variant="destructive" size="sm">
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete Tail
                </Button>
                <Button onClick={deleteAtIndex} disabled={isAnimating || !inputIndex} variant="destructive" size="sm">
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete at Index
                </Button>
                <Button onClick={reset} variant="outline" size="sm">
                  <RotateCcw className="w-4 h-4 mr-1" />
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
              <CardTitle className="text-lg">Singly Linked List</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                A linked list is a linear data structure where elements are stored in nodes.
                Each node contains data and a reference (pointer) to the next node.
              </p>
              
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Time Complexity</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="glass p-2 rounded-lg">
                    <p className="text-muted-foreground">Access</p>
                    <Badge variant="outline" className="mt-1 text-neon-pink border-neon-pink/50">
                      O(n)
                    </Badge>
                  </div>
                  <div className="glass p-2 rounded-lg">
                    <p className="text-muted-foreground">Search</p>
                    <Badge variant="outline" className="mt-1 text-neon-pink border-neon-pink/50">
                      O(n)
                    </Badge>
                  </div>
                  <div className="glass p-2 rounded-lg">
                    <p className="text-muted-foreground">Insert (Head)</p>
                    <Badge variant="outline" className="mt-1 text-neon-green border-neon-green/50">
                      O(1)
                    </Badge>
                  </div>
                  <div className="glass p-2 rounded-lg">
                    <p className="text-muted-foreground">Delete (Head)</p>
                    <Badge variant="outline" className="mt-1 text-neon-green border-neon-green/50">
                      O(1)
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
              <CardTitle className="text-lg">Node Structure</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-xs font-mono bg-secondary/30 p-3 rounded-lg overflow-x-auto">
                <code className="text-muted-foreground">{`class Node {
    int data;
    Node* next;
    
    Node(int val) {
        data = val;
        next = nullptr;
    }
};`}</code>
              </pre>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Operations</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li><strong className="text-foreground">Insert Head:</strong> Add node at the beginning</li>
                <li><strong className="text-foreground">Insert Tail:</strong> Add node at the end</li>
                <li><strong className="text-foreground">Insert at Index:</strong> Add node at specific position</li>
                <li><strong className="text-foreground">Delete Head:</strong> Remove first node</li>
                <li><strong className="text-foreground">Delete Tail:</strong> Remove last node</li>
                <li><strong className="text-foreground">Traverse:</strong> Visit all nodes sequentially</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
