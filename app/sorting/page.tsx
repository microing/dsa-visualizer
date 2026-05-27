"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Play, Pause, RotateCcw, Shuffle, Settings2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { algorithmData, type SortingAlgorithm } from "@/lib/sorting-algorithms"
import { toast } from "sonner"

interface ArrayBar {
  value: number
  state: "default" | "comparing" | "swapping" | "sorted" | "pivot"
}

export default function SortingPage() {
  const [array, setArray] = React.useState<ArrayBar[]>([])
  const [arraySize, setArraySize] = React.useState(30)
  const [speed, setSpeed] = React.useState(50)
  const [algorithm, setAlgorithm] = React.useState<SortingAlgorithm>("bubble")
  const [isRunning, setIsRunning] = React.useState(false)
  const [isPaused, setIsPaused] = React.useState(false)
  const [codeLanguage, setCodeLanguage] = React.useState<"cpp" | "java" | "python" | "javascript">("javascript")
  const stopRef = React.useRef(false)
  const pauseRef = React.useRef(false)

  const generateArray = React.useCallback(() => {
    const newArray: ArrayBar[] = []
    for (let i = 0; i < arraySize; i++) {
      newArray.push({
        value: Math.floor(Math.random() * 100) + 5,
        state: "default",
      })
    }
    setArray(newArray)
  }, [arraySize])

  React.useEffect(() => {
    generateArray()
  }, [generateArray])

  const sleep = (ms: number) => {
    return new Promise((resolve) => {
      const checkPause = () => {
        if (stopRef.current) {
          resolve(null)
          return
        }
        if (pauseRef.current) {
          setTimeout(checkPause, 50)
        } else {
          setTimeout(resolve, ms)
        }
      }
      checkPause()
    })
  }

  const getDelay = () => Math.max(5, 200 - speed * 2)

  const updateArray = (arr: ArrayBar[]) => {
    setArray([...arr])
  }

  // Bubble Sort
  const bubbleSort = async () => {
    const arr = [...array]
    const n = arr.length

    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        if (stopRef.current) return

        arr[j].state = "comparing"
        arr[j + 1].state = "comparing"
        updateArray(arr)
        await sleep(getDelay())

        if (arr[j].value > arr[j + 1].value) {
          arr[j].state = "swapping"
          arr[j + 1].state = "swapping"
          updateArray(arr)
          await sleep(getDelay())

          const temp = arr[j]
          arr[j] = arr[j + 1]
          arr[j + 1] = temp
        }

        arr[j].state = "default"
        arr[j + 1].state = "default"
      }
      arr[n - i - 1].state = "sorted"
      updateArray(arr)
    }
    arr[0].state = "sorted"
    updateArray(arr)
  }

  // Selection Sort
  const selectionSort = async () => {
    const arr = [...array]
    const n = arr.length

    for (let i = 0; i < n - 1; i++) {
      if (stopRef.current) return

      let minIdx = i
      arr[minIdx].state = "pivot"
      updateArray(arr)

      for (let j = i + 1; j < n; j++) {
        if (stopRef.current) return

        arr[j].state = "comparing"
        updateArray(arr)
        await sleep(getDelay())

        if (arr[j].value < arr[minIdx].value) {
          if (minIdx !== i) arr[minIdx].state = "default"
          minIdx = j
          arr[minIdx].state = "pivot"
        } else {
          arr[j].state = "default"
        }
        updateArray(arr)
      }

      if (minIdx !== i) {
        arr[i].state = "swapping"
        arr[minIdx].state = "swapping"
        updateArray(arr)
        await sleep(getDelay())

        const temp = arr[i]
        arr[i] = arr[minIdx]
        arr[minIdx] = temp
      }

      arr[i].state = "sorted"
      if (minIdx !== i) arr[minIdx].state = "default"
      updateArray(arr)
    }
    arr[n - 1].state = "sorted"
    updateArray(arr)
  }

  // Insertion Sort
  const insertionSort = async () => {
    const arr = [...array]
    const n = arr.length

    for (let i = 1; i < n; i++) {
      if (stopRef.current) return

      const key = arr[i]
      key.state = "pivot"
      updateArray(arr)
      await sleep(getDelay())

      let j = i - 1
      while (j >= 0 && arr[j].value > key.value) {
        if (stopRef.current) return

        arr[j].state = "comparing"
        updateArray(arr)
        await sleep(getDelay())

        arr[j + 1] = arr[j]
        arr[j].state = "default"
        j--
        updateArray(arr)
      }

      arr[j + 1] = key
      arr[j + 1].state = "sorted"
      updateArray(arr)
      await sleep(getDelay())
    }

    for (let i = 0; i < n; i++) {
      arr[i].state = "sorted"
    }
    updateArray(arr)
  }

  // Merge Sort
  const mergeSort = async () => {
    const arr = [...array]
    await mergeSortHelper(arr, 0, arr.length - 1)
    for (let i = 0; i < arr.length; i++) {
      arr[i].state = "sorted"
    }
    updateArray(arr)
  }

  const mergeSortHelper = async (arr: ArrayBar[], l: number, r: number) => {
    if (l < r && !stopRef.current) {
      const m = Math.floor((l + r) / 2)
      await mergeSortHelper(arr, l, m)
      await mergeSortHelper(arr, m + 1, r)
      await merge(arr, l, m, r)
    }
  }

  const merge = async (arr: ArrayBar[], l: number, m: number, r: number) => {
    const n1 = m - l + 1
    const n2 = r - m
    const L = arr.slice(l, m + 1)
    const R = arr.slice(m + 1, r + 1)

    let i = 0, j = 0, k = l

    while (i < n1 && j < n2 && !stopRef.current) {
      L[i].state = "comparing"
      R[j].state = "comparing"
      updateArray(arr)
      await sleep(getDelay())

      if (L[i].value <= R[j].value) {
        arr[k] = { ...L[i], state: "swapping" }
        i++
      } else {
        arr[k] = { ...R[j], state: "swapping" }
        j++
      }
      updateArray(arr)
      await sleep(getDelay())
      arr[k].state = "default"
      k++
    }

    while (i < n1 && !stopRef.current) {
      arr[k] = { ...L[i], state: "default" }
      i++
      k++
      updateArray(arr)
      await sleep(getDelay())
    }

    while (j < n2 && !stopRef.current) {
      arr[k] = { ...R[j], state: "default" }
      j++
      k++
      updateArray(arr)
      await sleep(getDelay())
    }
  }

  // Quick Sort
  const quickSort = async () => {
    const arr = [...array]
    await quickSortHelper(arr, 0, arr.length - 1)
    for (let i = 0; i < arr.length; i++) {
      arr[i].state = "sorted"
    }
    updateArray(arr)
  }

  const quickSortHelper = async (arr: ArrayBar[], low: number, high: number) => {
    if (low < high && !stopRef.current) {
      const pi = await partition(arr, low, high)
      await quickSortHelper(arr, low, pi - 1)
      await quickSortHelper(arr, pi + 1, high)
    }
  }

  const partition = async (arr: ArrayBar[], low: number, high: number) => {
    const pivot = arr[high]
    pivot.state = "pivot"
    updateArray(arr)
    let i = low - 1

    for (let j = low; j < high; j++) {
      if (stopRef.current) return low

      arr[j].state = "comparing"
      updateArray(arr)
      await sleep(getDelay())

      if (arr[j].value < pivot.value) {
        i++
        arr[i].state = "swapping"
        arr[j].state = "swapping"
        updateArray(arr)
        await sleep(getDelay())

        const temp = arr[i]
        arr[i] = arr[j]
        arr[j] = temp
      }
      arr[j].state = "default"
      if (i >= low) arr[i].state = "default"
      updateArray(arr)
    }

    arr[i + 1].state = "swapping"
    arr[high].state = "swapping"
    updateArray(arr)
    await sleep(getDelay())

    const temp = arr[i + 1]
    arr[i + 1] = arr[high]
    arr[high] = temp

    arr[i + 1].state = "sorted"
    arr[high].state = "default"
    updateArray(arr)

    return i + 1
  }

  const runAlgorithm = async () => {
    if (isRunning && !isPaused) {
      pauseRef.current = true
      setIsPaused(true)
      return
    }

    if (isPaused) {
      pauseRef.current = false
      setIsPaused(false)
      return
    }

    stopRef.current = false
    pauseRef.current = false
    setIsRunning(true)
    setIsPaused(false)

    switch (algorithm) {
      case "bubble":
        await bubbleSort()
        break
      case "selection":
        await selectionSort()
        break
      case "insertion":
        await insertionSort()
        break
      case "merge":
        await mergeSort()
        break
      case "quick":
        await quickSort()
        break
    }

    setIsRunning(false)
    setIsPaused(false)
    if (!stopRef.current) {
      toast.success("Sorting complete!")
    }
  }

  const resetArray = () => {
    stopRef.current = true
    pauseRef.current = false
    setIsRunning(false)
    setIsPaused(false)
    setTimeout(() => {
      generateArray()
    }, 100)
  }

  const getBarColor = (state: ArrayBar["state"]) => {
    switch (state) {
      case "comparing":
        return "bg-neon-cyan"
      case "swapping":
        return "bg-neon-pink"
      case "sorted":
        return "bg-neon-green"
      case "pivot":
        return "bg-neon-orange"
      default:
        return "bg-primary/60"
    }
  }

  const info = algorithmData[algorithm]

  return (
    <div className="min-h-screen p-4 lg:p-8 pt-16 lg:pt-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold mb-2">Sorting Visualizer</h1>
        <p className="text-muted-foreground">
          Watch sorting algorithms in action with step-by-step animations
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Visualization */}
        <div className="lg:col-span-2 space-y-4">
          {/* Algorithm Selection */}
          <Card className="glass-card border-border/50">
            <CardContent className="p-4">
              <Tabs value={algorithm} onValueChange={(v) => !isRunning && setAlgorithm(v as SortingAlgorithm)}>
                <TabsList className="grid grid-cols-5 bg-secondary/50">
                  <TabsTrigger value="bubble" disabled={isRunning}>Bubble</TabsTrigger>
                  <TabsTrigger value="selection" disabled={isRunning}>Selection</TabsTrigger>
                  <TabsTrigger value="insertion" disabled={isRunning}>Insertion</TabsTrigger>
                  <TabsTrigger value="merge" disabled={isRunning}>Merge</TabsTrigger>
                  <TabsTrigger value="quick" disabled={isRunning}>Quick</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>

          {/* Visualization Area */}
          <Card className="glass-card border-border/50">
            <CardContent className="p-6">
              <div className="flex items-end justify-center gap-[2px] h-64 sm:h-80">
                {array.map((bar, idx) => (
                  <motion.div
                    key={idx}
                    className={`${getBarColor(bar.state)} rounded-t-sm transition-colors duration-150`}
                    style={{
                      height: `${bar.value}%`,
                      width: `${Math.max(100 / array.length - 1, 2)}%`,
                    }}
                    initial={{ height: 0 }}
                    animate={{ height: `${bar.value}%` }}
                    transition={{ duration: 0.1 }}
                  />
                ))}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-4 mt-4 justify-center text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-primary/60" />
                  <span className="text-muted-foreground">Default</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-cyan" />
                  <span className="text-muted-foreground">Comparing</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-pink" />
                  <span className="text-muted-foreground">Swapping</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-orange" />
                  <span className="text-muted-foreground">Pivot</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-neon-green" />
                  <span className="text-muted-foreground">Sorted</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Controls */}
          <Card className="glass-card border-border/50">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex gap-2">
                  <Button
                    onClick={runAlgorithm}
                    className="flex-1 sm:flex-none"
                    variant={isRunning && !isPaused ? "secondary" : "default"}
                  >
                    {isRunning && !isPaused ? (
                      <>
                        <Pause className="w-4 h-4 mr-2" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        {isPaused ? "Resume" : "Start"}
                      </>
                    )}
                  </Button>
                  <Button onClick={resetArray} variant="outline">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset
                  </Button>
                  <Button onClick={generateArray} variant="outline" disabled={isRunning}>
                    <Shuffle className="w-4 h-4 mr-2" />
                    Randomize
                  </Button>
                </div>

                <div className="flex-1 flex flex-col sm:flex-row gap-4 sm:items-center">
                  <div className="flex items-center gap-2 flex-1">
                    <Settings2 className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground whitespace-nowrap">Size: {arraySize}</span>
                    <Slider
                      value={[arraySize]}
                      onValueChange={([v]) => !isRunning && setArraySize(v)}
                      min={10}
                      max={100}
                      step={5}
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
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Info Panel */}
        <div className="space-y-4">
          {/* Complexity */}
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

          {/* Pseudocode */}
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

          {/* Code */}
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
