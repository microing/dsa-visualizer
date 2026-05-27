"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import {
  Code2,
  Github,
  Heart,
  Sparkles,
  Zap,
  Layers,
  GitBranch,
  ArrowRight,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const technologies = [
  { name: "Next.js 15", description: "React framework with App Router" },
  { name: "React 19", description: "UI library for building interfaces" },
  { name: "TypeScript", description: "Type-safe JavaScript" },
  { name: "Tailwind CSS", description: "Utility-first CSS framework" },
  { name: "Framer Motion", description: "Animation library for React" },
  { name: "shadcn/ui", description: "Beautifully designed components" },
]

const features = [
  {
    icon: Zap,
    title: "7+ Sorting & Searching Algorithms",
    description: "Bubble, Selection, Insertion, Merge, Quick Sort, Linear and Binary Search",
  },
  {
    icon: Layers,
    title: "5 Data Structures",
    description: "Linked List, Stack, Queue, Binary Search Tree, and Graph",
  },
  {
    icon: GitBranch,
    title: "Interactive Visualizations",
    description: "Step-by-step animations with adjustable speed controls",
  },
  {
    icon: Code2,
    title: "Code in 4 Languages",
    description: "Implementation examples in C++, Java, Python, and JavaScript",
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export default function AboutPage() {
  return (
    <div className="min-h-screen p-4 lg:p-8 pt-16 lg:pt-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-neon-cyan" />
          <span className="text-sm font-medium text-neon-cyan">About This Project</span>
        </div>
        <h1 className="text-4xl font-bold mb-4 text-balance">
          DSA Visualizer
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl text-pretty">
          An interactive educational tool designed to help you understand Data Structures 
          and Algorithms through beautiful visualizations and step-by-step animations.
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Features */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-4"
        >
          <h2 className="text-xl font-semibold mb-4">Features</h2>
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <motion.div key={index} variants={itemVariants}>
                <Card className="glass-card border-border/50">
                  <CardContent className="p-4 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-pink flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-background" />
                    </div>
                    <div>
                      <h3 className="font-medium">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Tech Stack & Info */}
        <div className="space-y-4">
          <Card className="glass-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Tech Stack</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {technologies.map((tech, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="glass p-3 rounded-lg"
                  >
                    <p className="font-medium text-sm">{tech.name}</p>
                    <p className="text-xs text-muted-foreground">{tech.description}</p>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">How to Use</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <Badge variant="outline" className="mt-0.5">1</Badge>
                <p className="text-sm text-muted-foreground">
                  Select a data structure or algorithm from the sidebar
                </p>
              </div>
              <div className="flex items-start gap-3">
                <Badge variant="outline" className="mt-0.5">2</Badge>
                <p className="text-sm text-muted-foreground">
                  Adjust the array size and animation speed using the sliders
                </p>
              </div>
              <div className="flex items-start gap-3">
                <Badge variant="outline" className="mt-0.5">3</Badge>
                <p className="text-sm text-muted-foreground">
                  Click Start/Run to watch the algorithm in action
                </p>
              </div>
              <div className="flex items-start gap-3">
                <Badge variant="outline" className="mt-0.5">4</Badge>
                <p className="text-sm text-muted-foreground">
                  Review the complexity analysis and code implementations
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Learning Resources</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                This visualizer is perfect for:
              </p>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-neon-cyan" />
                  Students learning DSA fundamentals
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-neon-pink" />
                  Interview preparation and practice
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-neon-green" />
                  Understanding algorithm complexity
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-neon-orange" />
                  Visual learners who prefer animations
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50 bg-gradient-to-br from-neon-cyan/5 to-neon-pink/5">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Heart className="w-5 h-5 text-neon-pink" />
                <span className="font-medium">Made with care</span>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Built using modern web technologies with a focus on 
                beautiful design and smooth animations.
              </p>
              <div className="flex gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href="/">
                    <ArrowRight className="w-4 h-4 mr-2" />
                    Start Learning
                  </Link>
                </Button>
                <Button asChild variant="ghost" size="sm">
                  <a href="https://github.com" target="_blank" rel="noopener noreferrer">
                    <Github className="w-4 h-4 mr-2" />
                    View Source
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-12 text-center text-sm text-muted-foreground"
      >
        <p>
          DSA Visualizer - An interactive learning tool for Data Structures & Algorithms
        </p>
      </motion.div>
    </div>
  )
}
