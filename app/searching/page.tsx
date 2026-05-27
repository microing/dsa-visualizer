"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Play, RotateCcw, Shuffle, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

type SearchAlgorithm = "linear" | "binary"
type CellState = "default" | "current" | "visited" | "found" | "eliminated"

interface ArrayCell {
  value: number
  state: CellState
}

const algorithmInfo = {
  linear: {
    name: "Linear Search",
    description: "Sequentially checks each element until the target is found or the list ends.",
    timeComplexity: { best: "O(1)", average: "O(n)", worst: "O(n)" },
    spaceComplexity: "O(1)",
    pseudocode: [
      "for i = 0 to n-1:",
      "  if arr[i] == target:",
      "    return i",
      "return -1",
    ],
    code: {
      cpp: `int linearSearch(int arr[], int n, int target) {
    for (int i = 0; i < n; i++) {
        if (arr[i] == target)
            return i;
    }
    return -1;
}`,
      java: `int linearSearch(int[] arr, int target) {
    for (int i = 0; i < arr.length; i++) {
        if (arr[i] == target)
            return i;
    }
    return -1;
}`,
      python: `def linear_search(arr, target):
    for i in range(len(arr)):
        if arr[i] == target:
            return i
    return -1`,
      javascript: `function linearSearch(arr, target) {
    for (let i = 0; i < arr.length; i++) {
        if (arr[i] === target)
            return i;
    }
    return -1;
}`,
    },
  },
  binary: {
    name: "Binary Search",
    description: "Efficiently finds elements in a sorted array by repeatedly dividing the search interval in half.",
    timeComplexity: { best: "O(1)", average: "O(log n)", worst: "O(log n)" },
    spaceComplexity: "O(1)",
    pseudocode: [
      "low = 0, high = n-1",
      "while low <= high:",
      "  mid = (low + high) / 2",
      "  if arr[mid] == target:",
      "    return mid",
      "  else if arr[mid] < target:",
      "    low = mid + 1",
      "  else:",
      "    high = mid - 1",
      "return -1",
    ],
    code: {
      cpp: `int binarySearch(int arr[], int n, int target) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target)
            return mid;
        else if (arr[mid] < target)
            low = mid + 1;
        else
            high = mid - 1;
    }
    return -1;
}`,
      java: `int binarySearch(int[] arr, int target) {
    int low = 0, high = arr.length - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target)
            return mid;
        else if (arr[mid] < target)
            low = mid + 1;
        else
            high = mid - 1;
    }
    return -1;
}`,
      python: `def binary_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
      javascript: `function binarySearch(arr, target) {
    let low = 0, high = arr.length - 1;
    while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        if (arr[mid] === target)
            return mid;
        else if (arr[mid] < target)
            low = mid + 1;
        else
            high = mid - 1;
    }
    return -1;
}`,
    },
  },
}

export default function SearchingPage() {
  const [array, setArray] = React.useState<ArrayCell[]>([])
  const [arraySize, setArraySize] = React.useState(20)
  const [speed, setSpeed] = React.useState(50)
  const [target, setTarget] = React.useState("")
  const [algorithm, setAlgorithm] = React.useState<SearchAlgorithm>("linear")
  const [isRunning, setIsRunning] = React.useState(false)
  const [codeLanguage, setCodeLanguage] = React.useState<"cpp" | "java" | "python" | "javascript">("javascript")
  const [foundIndex, setFoundIndex] = React.useState<number | null>(null)
  const stopRef = React.useRef(false)

  const generateArray = React.useCallback((sorted = false) => {
    const newArray: ArrayCell[] = []
    const values: number[] = []
    
    for (let i = 0; i < arraySize; i++) {
      values.push(Math.floor(Math.random() * 100) + 1)
    }
    
    if (sorted) {
      values.sort((a, b) => a - b)
    }
    
    for (const value of values) {
      newArray.push({ value, state: "default" })
    }
    
    setArray(newArray)
    setFoundIndex(null)
  }, [arraySize])

  React.useEffect(() => {
    generateArray(algorithm === "binary")
  }, [generateArray, algorithm])

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
  const getDelay = () => Math.max(50, 500 - speed * 5)

  const updateArray = (arr: ArrayCell[]) => {
    setArray([...arr])
  }

  const linearSearch = async (targetValue: number) => {
    const arr = [...array]
    
    for (let i = 0; i < arr.length; i++) {
      if (stopRef.current) return
      
      arr[i].state = "current"
      updateArray(arr)
      await sleep(getDelay())
      
      if (arr[i].value === targetValue) {
        arr[i].state = "found"
        updateArray(arr)
        setFoundIndex(i)
        toast.success(`Found ${targetValue} at index ${i}!`)
        return
      }
      
      arr[i].state = "visited"
      updateArray(arr)
    }
    
    toast.error(`${targetValue} not found in the array`)
  }

  const binarySearch = async (targetValue: number) => {
    const arr = [...array]
    let low = 0
    let high = arr.length - 1
    
    while (low <= high) {
      if (stopRef.current) return
      
      const mid = Math.floor((low + high) / 2)
      
      // Mark eliminated regions
      for (let i = 0; i < arr.length; i++) {
        if (i < low || i > high) {
          arr[i].state = "eliminated"
        }
      }
      
      arr[mid].state = "current"
      updateArray(arr)
      await sleep(getDelay())
      
      if (arr[mid].value === targetValue) {
        arr[mid].state = "found"
        updateArray(arr)
        setFoundIndex(mid)
        toast.success(`Found ${targetValue} at index ${mid}!`)
        return
      }
      
      arr[mid].state = "visited"
      
      if (arr[mid].value < targetValue) {
        // Eliminate left half
        for (let i = low; i <= mid; i++) {
          arr[i].state = "eliminated"
        }
        low = mid + 1
      } else {
        // Eliminate right half
        for (let i = mid; i <= high; i++) {
          arr[i].state = "eliminated"
        }
        high = mid - 1
      }
      
      updateArray(arr)
      await sleep(getDelay())
    }
    
    toast.error(`${targetValue} not found in the array`)
  }

  const runSearch = async () => {
    const targetValue = parseInt(target)
    
    if (isNaN(targetValue)) {
      toast.error("Please enter a valid number")
      return
    }
    
    stopRef.current = false
    setIsRunning(true)
    setFoundIndex(null)
    
    // Reset array states
    const arr = array.map((cell) => ({ ...cell, state: "default" as CellState }))
    setArray(arr)
    await sleep(100)
    
    if (algorithm === "linear") {
      await linearSearch(targetValue)
    } else {
      await binarySearch(targetValue)
    }
    
    setIsRunning(false)
  }

  const resetArray = () => {
    stopRef.current = true
    setIsRunning(false)
    setFoundIndex(null)
    generateArray(algorithm === "binary")
  }

  const getCellColor = (state: CellState) => {
    switch (state) {
      case "current":
        return "bg-neon-cyan border-neon-cyan"
      case "visited":
        return "bg-neon-orange/50 border-neon-orange"
      case "found":
        return "bg-neon-green border-neon-green"
      case "eliminated":
        return "bg-muted/30 border-muted text-muted-foreground"
      default:
        return "bg-secondary border-border"
    }
  }

  const info = algorithmInfo[algorithm]

  return (
    <div className="min-h-screen p-4 lg:p-8 pt-16 lg:pt-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold mb-2">Searching Visualizer</h1>
        <p className="text-muted-foreground">
          Watch how search algorithms find elements in arrays
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {/* Algorithm Selection */}
          <Card className="glass-card border-border/50">
            <CardContent className="p-4">
              <Tabs value={algorithm} onValueChange={(v) => !isRunning && setAlgorithm(v as SearchAlgorithm)}>
                <TabsList className="grid grid-cols-2 bg-secondary/50">
                  <TabsTrigger value="linear" disabled={isRunning}>Linear Search</TabsTrigger>
                  <TabsTrigger value="binary" disabled={isRunning}>Binary Search</TabsTrigger>
                </TabsList>
              </Tabs>
              {algorithm === "binary" && (
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  Note: Binary search requires a sorted array
                </p>
              )}
            </CardContent>
          </Card>

          {/* Visualization Area */}
          <Card className="glass-card border-border/50">
            <CardContent className="p-6">
              <div className="flex flex-wrap gap-2 justify-center min-h-[200px] items-center">
                {array.map((cell, idx) => (
                  <motion.div
                    key={idx}
                    className={`relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-lg border-2 font-mono text-sm font-bold transition-colors ${getCellColor(cell.state)}`}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: idx * 0.02 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    {cell.value}
                    <span className="absolute -bottom-5 text-xs text-muted-foreground">{idx}</span>
                  </motion.div>
                ))}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-4 mt-8 justify-center text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-secondary border border-border" />
                  <span className="text-muted-foreground">Default</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-cyan" />
                  <span className="text-muted-foreground">Current</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-orange/50" />
                  <span className="text-muted-foreground">Visited</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-muted/30" />
                  <span className="text-muted-foreground">Eliminated</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-green" />
                  <span className="text-muted-foreground">Found</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Controls */}
          <Card className="glass-card border-border/50">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex gap-2 flex-1">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="number"
                      placeholder="Enter target value..."
                      value={target}
                      onChange={(e) => setTarget(e.target.value)}
                      className="pl-10"
                      disabled={isRunning}
                    />
                  </div>
                  <Button onClick={runSearch} disabled={isRunning || !target}>
                    <Play className="w-4 h-4 mr-2" />
                    Search
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button onClick={resetArray} variant="outline" disabled={isRunning}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset
                  </Button>
                  <Button onClick={() => generateArray(algorithm === "binary")} variant="outline" disabled={isRunning}>
                    <Shuffle className="w-4 h-4 mr-2" />
                    New Array
                  </Button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mt-4">
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-sm text-muted-foreground whitespace-nowrap">Size: {arraySize}</span>
                  <Slider
                    value={[arraySize]}
                    onValueChange={([v]) => !isRunning && setArraySize(v)}
                    min={5}
                    max={30}
                    step={1}
                    disabled={isRunning}
                    className="flex-1"
                  />
                </div>
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-sm text-muted-foreground whitespace-nowrap">Speed: {speed}%</span>
                  <Slider
                    value={[speed]}
                    onValueChange={([v]) => setSpeed(v)}
                    min={1}
                    max={100}
                    step={1}
                    className="flex-1"
                  />
                </div>
              </div>

              {foundIndex !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-3 rounded-lg bg-neon-green/10 border border-neon-green/30 text-center"
                >
                  <span className="text-neon-green font-medium">
                    Found at index {foundIndex}!
                  </span>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Info Panel */}
        <div className="space-y-4">
          <Card className="glass-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">{info.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{info.description}</p>
              
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Time Complexity</h4>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="glass p-2 rounded-lg text-center">
                    <p className="text-muted-foreground">Best</p>
                    <Badge variant="outline" className="mt-1 text-neon-green border-neon-green/50">
                      {info.timeComplexity.best}
                    </Badge>
                  </div>
                  <div className="glass p-2 rounded-lg text-center">
                    <p className="text-muted-foreground">Average</p>
                    <Badge variant="outline" className="mt-1 text-neon-cyan border-neon-cyan/50">
                      {info.timeComplexity.average}
                    </Badge>
                  </div>
                  <div className="glass p-2 rounded-lg text-center">
                    <p className="text-muted-foreground">Worst</p>
                    <Badge variant="outline" className="mt-1 text-neon-pink border-neon-pink/50">
                      {info.timeComplexity.worst}
                    </Badge>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-2">Space Complexity</h4>
                <Badge variant="outline" className="text-neon-orange border-neon-orange/50">
                  {info.spaceComplexity}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Pseudocode</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-xs font-mono bg-secondary/30 p-3 rounded-lg overflow-x-auto">
                {info.pseudocode.map((line, i) => (
                  <div key={i} className="text-muted-foreground">
                    {line}
                  </div>
                ))}
              </pre>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Code</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={codeLanguage} onValueChange={(v) => setCodeLanguage(v as typeof codeLanguage)}>
                <TabsList className="grid grid-cols-4 bg-secondary/50 mb-3">
                  <TabsTrigger value="cpp" className="text-xs">C++</TabsTrigger>
                  <TabsTrigger value="java" className="text-xs">Java</TabsTrigger>
                  <TabsTrigger value="python" className="text-xs">Python</TabsTrigger>
                  <TabsTrigger value="javascript" className="text-xs">JS</TabsTrigger>
                </TabsList>
                {(["cpp", "java", "python", "javascript"] as const).map((lang) => (
                  <TabsContent key={lang} value={lang} className="mt-0">
                    <pre className="text-xs font-mono bg-secondary/30 p-3 rounded-lg overflow-x-auto max-h-64">
                      <code className="text-muted-foreground">{info.code[lang]}</code>
                    </pre>
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
