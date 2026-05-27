"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Trash2, Play, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

interface TreeNode {
  value: number
  left: TreeNode | null
  right: TreeNode | null
  x?: number
  y?: number
  state?: "default" | "current" | "visited" | "new"
}

type TraversalType = "inorder" | "preorder" | "postorder"

export default function TreesPage() {
  const [root, setRoot] = React.useState<TreeNode | null>(null)
  const [inputValue, setInputValue] = React.useState("")
  const [isAnimating, setIsAnimating] = React.useState(false)
  const [speed, setSpeed] = React.useState(50)
  const [traversalResult, setTraversalResult] = React.useState<number[]>([])
  const [traversalType, setTraversalType] = React.useState<TraversalType>("inorder")
  const stopRef = React.useRef(false)

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
  const getDelay = () => Math.max(200, 800 - speed * 7)

  // Calculate node positions for rendering
  const calculatePositions = (
    node: TreeNode | null,
    depth: number = 0,
    left: number = 0,
    right: number = 100,
    positions: Map<number, { x: number; y: number }> = new Map()
  ): Map<number, { x: number; y: number }> => {
    if (!node) return positions
    
    const x = (left + right) / 2
    const y = depth * 80 + 40
    positions.set(node.value, { x, y })
    
    calculatePositions(node.left, depth + 1, left, x, positions)
    calculatePositions(node.right, depth + 1, x, right, positions)
    
    return positions
  }

  // Insert into BST
  const insertNode = (node: TreeNode | null, value: number): TreeNode => {
    if (!node) {
      return { value, left: null, right: null, state: "new" }
    }
    
    if (value < node.value) {
      node.left = insertNode(node.left, value)
    } else if (value > node.value) {
      node.right = insertNode(node.right, value)
    }
    
    return node
  }

  // Find min value node (for deletion)
  const findMin = (node: TreeNode): TreeNode => {
    while (node.left) {
      node = node.left
    }
    return node
  }

  // Delete from BST
  const deleteNode = (node: TreeNode | null, value: number): TreeNode | null => {
    if (!node) return null
    
    if (value < node.value) {
      node.left = deleteNode(node.left, value)
    } else if (value > node.value) {
      node.right = deleteNode(node.right, value)
    } else {
      // Node found
      if (!node.left && !node.right) {
        return null
      } else if (!node.left) {
        return node.right
      } else if (!node.right) {
        return node.left
      } else {
        const minRight = findMin(node.right)
        node.value = minRight.value
        node.right = deleteNode(node.right, minRight.value)
      }
    }
    
    return node
  }

  // Deep clone tree
  const cloneTree = (node: TreeNode | null): TreeNode | null => {
    if (!node) return null
    return {
      value: node.value,
      left: cloneTree(node.left),
      right: cloneTree(node.right),
      state: node.state || "default",
    }
  }

  // Update node state in tree
  const updateNodeState = (
    node: TreeNode | null,
    targetValue: number,
    state: TreeNode["state"]
  ): TreeNode | null => {
    if (!node) return null
    
    const newNode = { ...node }
    if (newNode.value === targetValue) {
      newNode.state = state
    }
    newNode.left = updateNodeState(node.left, targetValue, state)
    newNode.right = updateNodeState(node.right, targetValue, state)
    
    return newNode
  }

  // Reset all states
  const resetStates = (node: TreeNode | null): TreeNode | null => {
    if (!node) return null
    return {
      value: node.value,
      left: resetStates(node.left),
      right: resetStates(node.right),
      state: "default",
    }
  }

  const insert = async () => {
    const value = parseInt(inputValue)
    if (isNaN(value)) {
      toast.error("Please enter a valid number")
      return
    }

    // Check for duplicate
    const findValue = (node: TreeNode | null, val: number): boolean => {
      if (!node) return false
      if (node.value === val) return true
      return findValue(node.left, val) || findValue(node.right, val)
    }

    if (findValue(root, value)) {
      toast.error("Value already exists in the tree")
      return
    }

    setIsAnimating(true)
    const newRoot = insertNode(cloneTree(root), value)
    setRoot(newRoot)
    
    await sleep(getDelay())
    
    setRoot((prev) => resetStates(prev))
    setInputValue("")
    setIsAnimating(false)
    toast.success(`Inserted ${value}`)
  }

  const remove = async () => {
    const value = parseInt(inputValue)
    if (isNaN(value)) {
      toast.error("Please enter a valid number")
      return
    }

    if (!root) {
      toast.error("Tree is empty")
      return
    }

    setIsAnimating(true)
    
    // Highlight the node being deleted
    setRoot((prev) => updateNodeState(prev, value, "current"))
    await sleep(getDelay())
    
    const newRoot = deleteNode(cloneTree(root), value)
    setRoot(newRoot)
    
    setInputValue("")
    setIsAnimating(false)
    toast.success(`Deleted ${value}`)
  }

  // Traversal functions
  const inorderTraversal = async (node: TreeNode | null, result: number[]) => {
    if (!node || stopRef.current) return
    
    await inorderTraversal(node.left, result)
    if (stopRef.current) return
    
    setRoot((prev) => updateNodeState(prev, node.value, "current"))
    await sleep(getDelay())
    result.push(node.value)
    setTraversalResult([...result])
    setRoot((prev) => updateNodeState(prev, node.value, "visited"))
    
    await inorderTraversal(node.right, result)
  }

  const preorderTraversal = async (node: TreeNode | null, result: number[]) => {
    if (!node || stopRef.current) return
    
    setRoot((prev) => updateNodeState(prev, node.value, "current"))
    await sleep(getDelay())
    result.push(node.value)
    setTraversalResult([...result])
    setRoot((prev) => updateNodeState(prev, node.value, "visited"))
    
    await preorderTraversal(node.left, result)
    await preorderTraversal(node.right, result)
  }

  const postorderTraversal = async (node: TreeNode | null, result: number[]) => {
    if (!node || stopRef.current) return
    
    await postorderTraversal(node.left, result)
    await postorderTraversal(node.right, result)
    if (stopRef.current) return
    
    setRoot((prev) => updateNodeState(prev, node.value, "current"))
    await sleep(getDelay())
    result.push(node.value)
    setTraversalResult([...result])
    setRoot((prev) => updateNodeState(prev, node.value, "visited"))
  }

  const runTraversal = async () => {
    if (!root) {
      toast.error("Tree is empty")
      return
    }

    stopRef.current = false
    setIsAnimating(true)
    setTraversalResult([])
    setRoot((prev) => resetStates(prev))
    
    const result: number[] = []
    
    switch (traversalType) {
      case "inorder":
        await inorderTraversal(root, result)
        break
      case "preorder":
        await preorderTraversal(root, result)
        break
      case "postorder":
        await postorderTraversal(root, result)
        break
    }
    
    if (!stopRef.current) {
      toast.success(`${traversalType.charAt(0).toUpperCase() + traversalType.slice(1)} traversal complete`)
    }
    
    setIsAnimating(false)
  }

  const reset = () => {
    stopRef.current = true
    setRoot(null)
    setInputValue("")
    setTraversalResult([])
    setIsAnimating(false)
  }

  // Render tree
  const renderTree = () => {
    if (!root) return null
    
    const positions = calculatePositions(root)
    const nodes: React.ReactNode[] = []
    const edges: React.ReactNode[] = []
    
    const traverse = (node: TreeNode | null, parentPos?: { x: number; y: number }) => {
      if (!node) return
      
      const pos = positions.get(node.value)
      if (!pos) return
      
      // Draw edge from parent
      if (parentPos) {
        edges.push(
          <motion.line
            key={`edge-${parentPos.x}-${pos.x}`}
            x1={`${parentPos.x}%`}
            y1={parentPos.y + 20}
            x2={`${pos.x}%`}
            y2={pos.y - 20}
            stroke="currentColor"
            strokeWidth="2"
            className="text-border"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.3 }}
          />
        )
      }
      
      // Draw node
      const nodeColor = {
        default: "bg-secondary border-border",
        current: "bg-neon-cyan/20 border-neon-cyan",
        visited: "bg-neon-green/20 border-neon-green",
        new: "bg-neon-pink/20 border-neon-pink",
      }[node.state || "default"]
      
      nodes.push(
        <motion.div
          key={node.value}
          className={`absolute w-12 h-12 rounded-full border-2 flex items-center justify-center font-mono font-bold transition-colors ${nodeColor}`}
          style={{
            left: `${pos.x}%`,
            top: pos.y,
            transform: "translate(-50%, -50%)",
          }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", damping: 20 }}
        >
          {node.value}
        </motion.div>
      )
      
      traverse(node.left, pos)
      traverse(node.right, pos)
    }
    
    traverse(root)
    
    return (
      <>
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {edges}
        </svg>
        {nodes}
      </>
    )
  }

  // Calculate tree height
  const getTreeHeight = (node: TreeNode | null): number => {
    if (!node) return 0
    return 1 + Math.max(getTreeHeight(node.left), getTreeHeight(node.right))
  }

  const treeHeight = getTreeHeight(root)
  const containerHeight = Math.max(300, treeHeight * 80 + 80)

  return (
    <div className="min-h-screen p-4 lg:p-8 pt-16 lg:pt-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold mb-2">Binary Search Tree Visualizer</h1>
        <p className="text-muted-foreground">
          Visualize BST operations with insert, delete, and tree traversals
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {/* Visualization Area */}
          <Card className="glass-card border-border/50">
            <CardContent className="p-6">
              <div
                className="relative w-full overflow-hidden"
                style={{ height: containerHeight }}
              >
                {root ? (
                  renderTree()
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                    <p>Empty tree. Insert some values to get started!</p>
                  </div>
                )}
              </div>

              {/* Traversal Result */}
              {traversalResult.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-3 rounded-lg bg-secondary/50"
                >
                  <p className="text-sm text-muted-foreground mb-2">
                    {traversalType.charAt(0).toUpperCase() + traversalType.slice(1)} Traversal:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {traversalResult.map((val, idx) => (
                      <motion.span
                        key={idx}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="px-3 py-1 rounded-full bg-neon-green/20 border border-neon-green/50 text-neon-green font-mono text-sm"
                      >
                        {val}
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
                  <div className="w-3 h-3 rounded-full bg-neon-cyan/20 border border-neon-cyan" />
                  <span className="text-muted-foreground">Current</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-neon-green/20 border border-neon-green" />
                  <span className="text-muted-foreground">Visited</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-neon-pink/20 border border-neon-pink" />
                  <span className="text-muted-foreground">New</span>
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
                  />
                  <Button onClick={insert} disabled={isAnimating || !inputValue}>
                    <Plus className="w-4 h-4 mr-2" />
                    Insert
                  </Button>
                  <Button onClick={remove} disabled={isAnimating || !inputValue} variant="destructive">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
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

              <div className="flex flex-col sm:flex-row gap-4">
                <Tabs value={traversalType} onValueChange={(v) => setTraversalType(v as TraversalType)} className="flex-1">
                  <TabsList className="grid grid-cols-3 bg-secondary/50">
                    <TabsTrigger value="inorder" disabled={isAnimating}>Inorder</TabsTrigger>
                    <TabsTrigger value="preorder" disabled={isAnimating}>Preorder</TabsTrigger>
                    <TabsTrigger value="postorder" disabled={isAnimating}>Postorder</TabsTrigger>
                  </TabsList>
                </Tabs>
                <div className="flex gap-2">
                  <Button onClick={runTraversal} disabled={isAnimating} variant="outline">
                    <Play className="w-4 h-4 mr-2" />
                    Run Traversal
                  </Button>
                  <Button onClick={reset} variant="outline">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Info Panel */}
        <div className="space-y-4">
          <Card className="glass-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Binary Search Tree</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                A BST is a binary tree where each node has at most two children.
                Left subtree contains values less than the node, right subtree contains values greater.
              </p>
              
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Time Complexity (Average)</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="glass p-2 rounded-lg">
                    <p className="text-muted-foreground">Search</p>
                    <Badge variant="outline" className="mt-1 text-neon-cyan border-neon-cyan/50">
                      O(log n)
                    </Badge>
                  </div>
                  <div className="glass p-2 rounded-lg">
                    <p className="text-muted-foreground">Insert</p>
                    <Badge variant="outline" className="mt-1 text-neon-cyan border-neon-cyan/50">
                      O(log n)
                    </Badge>
                  </div>
                  <div className="glass p-2 rounded-lg">
                    <p className="text-muted-foreground">Delete</p>
                    <Badge variant="outline" className="mt-1 text-neon-cyan border-neon-cyan/50">
                      O(log n)
                    </Badge>
                  </div>
                  <div className="glass p-2 rounded-lg">
                    <p className="text-muted-foreground">Traversal</p>
                    <Badge variant="outline" className="mt-1 text-neon-pink border-neon-pink/50">
                      O(n)
                    </Badge>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-2">Space Complexity</h4>
                <Badge variant="outline" className="text-neon-orange border-neon-orange/50">
                  O(n)
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Traversal Types</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>
                  <strong className="text-neon-cyan">Inorder:</strong> Left → Root → Right
                  <br />
                  <span className="text-xs">Returns sorted order</span>
                </li>
                <li>
                  <strong className="text-neon-green">Preorder:</strong> Root → Left → Right
                  <br />
                  <span className="text-xs">Used for copying tree</span>
                </li>
                <li>
                  <strong className="text-neon-pink">Postorder:</strong> Left → Right → Root
                  <br />
                  <span className="text-xs">Used for deleting tree</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">BST Property</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-xs font-mono bg-secondary/30 p-3 rounded-lg overflow-x-auto">
                <code className="text-muted-foreground">{`For any node N:
  • All values in left subtree < N
  • All values in right subtree > N
  
This enables efficient O(log n) 
search, insert, and delete
operations (on average).`}</code>
              </pre>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
