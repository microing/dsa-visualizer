"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import {
  BarChart3,
  Search,
  Link2,
  Layers,
  List,
  GitBranch,
  Share2,
  ArrowRight,
  Sparkles,
  Zap,
  Eye,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const features = [
  {
    title: "Sorting Algorithms",
    description: "Visualize Bubble, Selection, Insertion, Merge & Quick Sort",
    icon: BarChart3,
    href: "/sorting",
    color: "from-neon-cyan to-neon-blue",
  },
  {
    title: "Searching Algorithms",
    description: "Watch Linear and Binary Search in action",
    icon: Search,
    href: "/searching",
    color: "from-neon-pink to-neon-orange",
  },
  {
    title: "Linked List",
    description: "Insert, delete, and traverse nodes with animations",
    icon: Link2,
    href: "/linked-list",
    color: "from-neon-green to-neon-cyan",
  },
  {
    title: "Stack",
    description: "Push, pop, and peek operations visualized",
    icon: Layers,
    href: "/stack",
    color: "from-neon-orange to-neon-pink",
  },
  {
    title: "Queue",
    description: "Enqueue and dequeue with front/rear indicators",
    icon: List,
    href: "/queue",
    color: "from-neon-blue to-neon-cyan",
  },
  {
    title: "Trees",
    description: "Binary Search Tree with traversal animations",
    icon: GitBranch,
    href: "/trees",
    color: "from-neon-cyan to-neon-green",
  },
  {
    title: "Graphs",
    description: "BFS & DFS with interactive draggable nodes",
    icon: Share2,
    href: "/graphs",
    color: "from-neon-pink to-neon-blue",
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
}

export default function HomePage() {
  return (
    <div className="min-h-screen p-4 lg:p-8">
      {/* Hero Section */}
      <motion.div
        className="mb-12 pt-16 lg:pt-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="relative">
          <motion.div
            className="absolute -top-4 -left-4 w-24 h-24 bg-neon-cyan/20 rounded-full blur-3xl"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 4, repeat: Infinity }}
          />
          <motion.div
            className="absolute top-10 right-10 w-32 h-32 bg-neon-pink/20 rounded-full blur-3xl"
            animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 5, repeat: Infinity, delay: 1 }}
          />
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-neon-cyan" />
              <span className="text-sm font-medium text-neon-cyan">Interactive Learning</span>
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold mb-4 text-balance">
              <span className="bg-gradient-to-r from-foreground via-foreground to-muted-foreground bg-clip-text text-transparent">
                Master Data Structures
              </span>
              <br />
              <span className="bg-gradient-to-r from-neon-cyan via-neon-pink to-neon-cyan bg-clip-text text-transparent">
                & Algorithms
              </span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl text-pretty">
              Watch algorithms come to life with beautiful visualizations. Understand complexity,
              see the code, and learn at your own pace.
            </p>
          </div>
        </div>

        {/* Stats */}
        <motion.div
          className="flex flex-wrap gap-8 mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-neon-cyan/10 flex items-center justify-center">
              <Zap className="w-5 h-5 text-neon-cyan" />
            </div>
            <div>
              <p className="font-semibold">7+ Algorithms</p>
              <p className="text-xs text-muted-foreground">Sorting & Searching</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-neon-pink/10 flex items-center justify-center">
              <Eye className="w-5 h-5 text-neon-pink" />
            </div>
            <div>
              <p className="font-semibold">5 Data Structures</p>
              <p className="text-xs text-muted-foreground">Interactive Visualizations</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-neon-green/10 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-neon-green" />
            </div>
            <div>
              <p className="font-semibold">4 Languages</p>
              <p className="text-xs text-muted-foreground">Code Examples</p>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Feature Cards Grid */}
      <motion.div
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {features.map((feature) => {
          const Icon = feature.icon
          return (
            <motion.div key={feature.href} variants={itemVariants}>
              <Link href={feature.href} className="block h-full">
                <Card className="glass-card h-full border-border/50 hover:border-primary/50 transition-all duration-300 group overflow-hidden">
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-4">
                      <motion.div
                        className={`relative w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center`}
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        transition={{ type: "spring", stiffness: 400 }}
                      >
                        <Icon className="w-6 h-6 text-background" />
                        <div className={`absolute inset-0 rounded-xl bg-gradient-to-br ${feature.color} blur-xl opacity-0 group-hover:opacity-50 transition-opacity duration-300`} />
                      </motion.div>
                      <div className="flex-1">
                        <CardTitle className="text-base group-hover:text-primary transition-colors">
                          {feature.title}
                        </CardTitle>
                      </div>
                      <motion.div
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        initial={{ x: -10 }}
                        whileHover={{ x: 0 }}
                      >
                        <ArrowRight className="w-5 h-5 text-primary" />
                      </motion.div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-muted-foreground">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          )
        })}
      </motion.div>

      {/* Bottom CTA */}
      <motion.div
        className="mt-12 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        <p className="text-muted-foreground text-sm">
          Select a topic from the sidebar or click a card above to get started
        </p>
      </motion.div>
    </div>
  )
}
