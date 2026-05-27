"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Plus, Trash2, Play, RotateCcw, MousePointer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

interface GraphNode {
  id: string
  x: number
  y: number
  state: "default" | "current" | "visited" | "queued"
}

interface Edge {
  from: string
  to: string
}

type Algorithm = "bfs" | "dfs"

export default function GraphsPage() {
  const [nodes, setNodes] = React.useState<GraphNode[]>([])
  const [edges, setEdges] = React.useState<Edge[]>([])
  const [isDirected, setIsDirected] = React.useState(false)
  const [algorithm, setAlgorithm] = React.useState<Algorithm>("bfs")
  const [isAnimating, setIsAnimating] = React.useState(false)
  const [speed, setSpeed] = React.useState(50)
  const [selectedNode, setSelectedNode] = React.useState<string | null>(null)
  const [startNode, setStartNode] = React.useState<string | null>(null)
  const [traversalOrder, setTraversalOrder] = React.useState<string[]>([])
  const [inputFrom, setInputFrom] = React.useState("")
  const [inputTo, setInputTo] = React.useState("")
  const [draggingNode, setDraggingNode] = React.useState<string | null>(null)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const stopRef = React.useRef(false)

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
  const getDelay = () => Math.max(200, 800 - speed * 7)

  // Add a new node
  const addNode = () => {
    const id = String.fromCharCode(65 + nodes.length) // A, B, C, ...
    if (nodes.length >= 26) {
      toast.error("Maximum 26 nodes allowed")
      return
    }
    
    const x = 100 + Math.random() * 400
    const y = 100 + Math.random() * 200
    
    setNodes([...nodes, { id, x, y, state: "default" }])
    toast.success(`Added node ${id}`)
  }

  // Add an edge
  const addEdge = () => {
    const from = inputFrom.toUpperCase()
    const to = inputTo.toUpperCase()
    
    if (!from || !to) {
      toast.error("Please enter both nodes")
      return
    }
    
    if (from === to) {
      toast.error("Cannot create self-loop")
      return
    }
    
    const fromExists = nodes.some((n) => n.id === from)
    const toExists = nodes.some((n) => n.id === to)
    
    if (!fromExists || !toExists) {
      toast.error("One or both nodes do not exist")
      return
    }
    
    // Check if edge already exists
    const edgeExists = edges.some(
      (e) =>
        (e.from === from && e.to === to) ||
        (!isDirected && e.from === to && e.to === from)
    )
    
    if (edgeExists) {
      toast.error("Edge already exists")
      return
    }
    
    setEdges([...edges, { from, to }])
    setInputFrom("")
    setInputTo("")
    toast.success(`Added edge ${from} → ${to}`)
  }

  // Remove selected node
  const removeNode = () => {
    if (!selectedNode) {
      toast.error("Select a node to remove")
      return
    }
    
    setNodes(nodes.filter((n) => n.id !== selectedNode))
    setEdges(edges.filter((e) => e.from !== selectedNode && e.to !== selectedNode))
    setSelectedNode(null)
    toast.success(`Removed node ${selectedNode}`)
  }

  // Get adjacency list
  const getAdjacencyList = (): Map<string, string[]> => {
    const adj = new Map<string, string[]>()
    
    nodes.forEach((n) => adj.set(n.id, []))
    
    edges.forEach((e) => {
      adj.get(e.from)?.push(e.to)
      if (!isDirected) {
        adj.get(e.to)?.push(e.from)
      }
    })
    
    return adj
  }

  // BFS
  const bfs = async (start: string) => {
    const adj = getAdjacencyList()
    const visited = new Set<string>()
    const queue: string[] = [start]
    const order: string[] = []
    
    visited.add(start)
    updateNodeState(start, "queued")
    
    while (queue.length > 0 && !stopRef.current) {
      const current = queue.shift()!
      
      updateNodeState(current, "current")
      await sleep(getDelay())
      
      order.push(current)
      setTraversalOrder([...order])
      
      updateNodeState(current, "visited")
      
      const neighbors = adj.get(current) || []
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor) && !stopRef.current) {
          visited.add(neighbor)
          queue.push(neighbor)
          updateNodeState(neighbor, "queued")
          await sleep(getDelay() / 2)
        }
      }
    }
  }

  // DFS
  const dfs = async (start: string) => {
    const adj = getAdjacencyList()
    const visited = new Set<string>()
    const order: string[] = []
    
    const dfsHelper = async (node: string) => {
      if (visited.has(node) || stopRef.current) return
      
      visited.add(node)
      updateNodeState(node, "current")
      await sleep(getDelay())
      
      order.push(node)
      setTraversalOrder([...order])
      
      updateNodeState(node, "visited")
      
      const neighbors = adj.get(node) || []
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor) && !stopRef.current) {
          await dfsHelper(neighbor)
        }
      }
    }
    
    await dfsHelper(start)
  }

  const updateNodeState = (id: string, state: GraphNode["state"]) => {
    setNodes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, state } : n))
    )
  }

  const resetStates = () => {
    setNodes((prev) => prev.map((n) => ({ ...n, state: "default" })))
  }

  const runTraversal = async () => {
    if (nodes.length === 0) {
      toast.error("Add some nodes first")
      return
    }
    
    const start = startNode || nodes[0].id
    
    stopRef.current = false
    setIsAnimating(true)
    setTraversalOrder([])
    resetStates()
    
    if (algorithm === "bfs") {
      await bfs(start)
    } else {
      await dfs(start)
    }
    
    if (!stopRef.current) {
      toast.success(`${algorithm.toUpperCase()} traversal complete`)
    }
    
    setIsAnimating(false)
  }

  const reset = () => {
    stopRef.current = true
    setNodes([])
    setEdges([])
    setSelectedNode(null)
    setStartNode(null)
    setTraversalOrder([])
    setIsAnimating(false)
  }

  // Handle node drag
  const handleMouseDown = (e: React.MouseEvent, nodeId: string) => {
    if (isAnimating) return
    setDraggingNode(nodeId)
    setSelectedNode(nodeId)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggingNode || !containerRef.current) return
    
    const rect = containerRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    setNodes((prev) =>
      prev.map((n) =>
        n.id === draggingNode
          ? { ...n, x: Math.max(20, Math.min(x, rect.width - 20)), y: Math.max(20, Math.min(y, rect.height - 20)) }
          : n
      )
    )
  }

  const handleMouseUp = () => {
    setDraggingNode(null)
  }

  const getNodeColor = (state: GraphNode["state"], isSelected: boolean, isStart: boolean) => {
    if (isStart) return "bg-neon-orange/20 border-neon-orange"
    if (isSelected) return "bg-neon-pink/20 border-neon-pink"
    switch (state) {
      case "current":
        return "bg-neon-cyan/20 border-neon-cyan"
      case "visited":
        return "bg-neon-green/20 border-neon-green"
      case "queued":
        return "bg-neon-blue/20 border-neon-blue"
      default:
        return "bg-secondary border-border"
    }
  }

  return (
    <div className="min-h-screen p-4 lg:p-8 pt-16 lg:pt-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold mb-2">Graph Visualizer</h1>
        <p className="text-muted-foreground">
          Visualize BFS and DFS traversals with interactive draggable nodes
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {/* Visualization Area */}
          <Card className="glass-card border-border/50">
            <CardContent className="p-6">
              <div
                ref={containerRef}
                className="relative w-full h-[400px] bg-secondary/20 rounded-lg overflow-hidden cursor-crosshair"
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              >
                {/* Edges */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  <defs>
                    <marker
                      id="arrowhead"
                      markerWidth="10"
                      markerHeight="7"
                      refX="10"
                      refY="3.5"
                      orient="auto"
                    >
                      <polygon
                        points="0 0, 10 3.5, 0 7"
                        fill="currentColor"
                        className="text-primary"
                      />
                    </marker>
                  </defs>
                  {edges.map((edge, idx) => {
                    const fromNode = nodes.find((n) => n.id === edge.from)
                    const toNode = nodes.find((n) => n.id === edge.to)
                    if (!fromNode || !toNode) return null
                    
                    const dx = toNode.x - fromNode.x
                    const dy = toNode.y - fromNode.y
                    const distance = Math.sqrt(dx * dx + dy * dy)
                    const offsetX = (dx / distance) * 24
                    const offsetY = (dy / distance) * 24
                    
                    return (
                      <line
                        key={idx}
                        x1={fromNode.x + offsetX}
                        y1={fromNode.y + offsetY}
                        x2={toNode.x - offsetX}
                        y2={toNode.y - offsetY}
                        stroke="currentColor"
                        strokeWidth="2"
                        className="text-primary/50"
                        markerEnd={isDirected ? "url(#arrowhead)" : undefined}
                      />
                    )
                  })}
                </svg>

                {/* Nodes */}
                {nodes.map((node) => (
                  <motion.div
                    key={node.id}
                    className={`absolute w-12 h-12 rounded-full border-2 flex items-center justify-center font-mono font-bold cursor-grab active:cursor-grabbing transition-colors ${getNodeColor(node.state, selectedNode === node.id, startNode === node.id)}`}
                    style={{
                      left: node.x,
                      top: node.y,
                      transform: "translate(-50%, -50%)",
                    }}
                    onMouseDown={(e) => handleMouseDown(e, node.id)}
                    onDoubleClick={() => setStartNode(node.id === startNode ? null : node.id)}
                    whileHover={{ scale: 1.1 }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                  >
                    {node.id}
                  </motion.div>
                ))}

                {nodes.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <MousePointer className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>Click &quot;Add Node&quot; to create nodes</p>
                      <p className="text-xs mt-1">Double-click a node to set as start</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Traversal Result */}
              {traversalOrder.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-3 rounded-lg bg-secondary/50"
                >
                  <p className="text-sm text-muted-foreground mb-2">
                    {algorithm.toUpperCase()} Traversal Order:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {traversalOrder.map((node, idx) => (
                      <motion.span
                        key={idx}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="px-3 py-1 rounded-full bg-neon-green/20 border border-neon-green/50 text-neon-green font-mono text-sm"
                      >
                        {node}
                      </motion.span>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Legend */}
              <div className="flex flex-wrap gap-4 mt-4 justify-center text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-secondary border border-border" />
                  <span className="text-muted-foreground">Default</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-neon-orange/20 border border-neon-orange" />
                  <span className="text-muted-foreground">Start</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-neon-cyan/20 border border-neon-cyan" />
                  <span className="text-muted-foreground">Current</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-neon-blue/20 border border-neon-blue" />
                  <span className="text-muted-foreground">Queued</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-neon-green/20 border border-neon-green" />
                  <span className="text-muted-foreground">Visited</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Controls */}
          <Card className="glass-card border-border/50">
            <CardContent className="p-4 space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex gap-2">
                  <Button onClick={addNode} disabled={isAnimating}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Node
                  </Button>
                  <Button onClick={removeNode} disabled={isAnimating || !selectedNode} variant="destructive">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Remove
                  </Button>
                </div>
                <div className="flex gap-2 flex-1">
                  <Input
                    placeholder="From"
                    value={inputFrom}
                    onChange={(e) => setInputFrom(e.target.value)}
                    disabled={isAnimating}
                    className="w-20"
                    maxLength={1}
                  />
                  <Input
                    placeholder="To"
                    value={inputTo}
                    onChange={(e) => setInputTo(e.target.value)}
                    disabled={isAnimating}
                    className="w-20"
                    maxLength={1}
                  />
                  <Button onClick={addEdge} disabled={isAnimating} variant="outline">
                    Add Edge
                  </Button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="flex items-center gap-2">
                  <Switch
                    id="directed"
                    checked={isDirected}
                    onCheckedChange={setIsDirected}
                    disabled={isAnimating}
                  />
                  <Label htmlFor="directed" className="text-sm">Directed Graph</Label>
                </div>
                
                <Tabs value={algorithm} onValueChange={(v) => setAlgorithm(v as Algorithm)} className="flex-1">
                  <TabsList className="grid grid-cols-2 bg-secondary/50">
                    <TabsTrigger value="bfs" disabled={isAnimating}>BFS</TabsTrigger>
                    <TabsTrigger value="dfs" disabled={isAnimating}>DFS</TabsTrigger>
                  </TabsList>
                </Tabs>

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

              <div className="flex gap-2">
                <Button onClick={runTraversal} disabled={isAnimating} className="flex-1">
                  <Play className="w-4 h-4 mr-2" />
                  Run {algorithm.toUpperCase()}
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
              <CardTitle className="text-lg">Graph Traversals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Graph traversal is the process of visiting all nodes in a graph. 
                BFS and DFS are two fundamental approaches.
              </p>
              
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Time Complexity</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="glass p-2 rounded-lg">
                    <p className="text-muted-foreground">BFS</p>
                    <Badge variant="outline" className="mt-1 text-neon-cyan border-neon-cyan/50">
                      O(V + E)
                    </Badge>
                  </div>
                  <div className="glass p-2 rounded-lg">
                    <p className="text-muted-foreground">DFS</p>
                    <Badge variant="outline" className="mt-1 text-neon-cyan border-neon-cyan/50">
                      O(V + E)
                    </Badge>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-2">Space Complexity</h4>
                <Badge variant="outline" className="text-neon-orange border-neon-orange/50">
                  O(V)
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">BFS vs DFS</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div>
                  <strong className="text-neon-cyan">BFS (Breadth-First):</strong>
                  <p className="text-muted-foreground text-xs mt-1">
                    Explores neighbors level by level using a queue. Best for finding shortest paths.
                  </p>
                </div>
                <div>
                  <strong className="text-neon-pink">DFS (Depth-First):</strong>
                  <p className="text-muted-foreground text-xs mt-1">
                    Explores as deep as possible before backtracking using recursion/stack.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Instructions</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>Click &quot;Add Node&quot; to create nodes</li>
                <li>Drag nodes to reposition them</li>
                <li>Click a node to select it</li>
                <li>Double-click to set start node</li>
                <li>Enter node IDs to add edges</li>
                <li>Toggle directed/undirected mode</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
