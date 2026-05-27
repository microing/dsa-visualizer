"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  Home,
  BarChart3,
  Search,
  Link2,
  Layers,
  List,
  GitBranch,
  Share2,
  Info,
  Menu,
  X,
  Code2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useSidebar } from "@/components/sidebar-provider"

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/sorting", label: "Sorting", icon: BarChart3 },
  { href: "/searching", label: "Searching", icon: Search },
  { href: "/linked-list", label: "Linked List", icon: Link2 },
  { href: "/stack", label: "Stack", icon: Layers },
  { href: "/queue", label: "Queue", icon: List },
  { href: "/trees", label: "Trees", icon: GitBranch },
  { href: "/graphs", label: "Graphs", icon: Share2 },
  { href: "/about", label: "About", icon: Info },
]

export function AppSidebar() {
  const pathname = usePathname()
  const { isOpen, isMobile, toggle, close } = useSidebar()

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={toggle}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg glass hover:bg-secondary/50 transition-colors"
        aria-label="Toggle menu"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Mobile overlay */}
      <AnimatePresence>
        {isMobile && isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {(!isMobile || isOpen) && (
          <motion.aside
            initial={isMobile ? { x: -280 } : false}
            animate={{ x: 0 }}
            exit={isMobile ? { x: -280 } : undefined}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className={cn(
              "fixed lg:sticky top-0 left-0 z-40 h-screen w-64 glass-sidebar flex flex-col",
              "lg:translate-x-0"
            )}
          >
            {/* Logo */}
            <div className="flex items-center gap-3 p-6 border-b border-border/30">
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-pink flex items-center justify-center">
                  <Code2 className="w-5 h-5 text-background" />
                </div>
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-pink blur-lg opacity-50" />
              </div>
              <div>
                <h1 className="font-bold text-lg tracking-tight">DSA Visualizer</h1>
                <p className="text-xs text-muted-foreground">Learn by Watching</p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                const Icon = item.icon

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => isMobile && close()}
                    className="block"
                  >
                    <motion.div
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                        "hover:bg-secondary/50 group relative overflow-hidden",
                        isActive && "bg-primary/10 text-primary"
                      )}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="activeTab"
                          className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full"
                          initial={false}
                          transition={{ type: "spring", damping: 20, stiffness: 300 }}
                        />
                      )}
                      <Icon
                        className={cn(
                          "w-5 h-5 transition-colors",
                          isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                        )}
                      />
                      <span
                        className={cn(
                          "font-medium transition-colors",
                          isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                        )}
                      >
                        {item.label}
                      </span>
                      {isActive && (
                        <motion.div
                          className="absolute inset-0 bg-primary/5 rounded-lg"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.2 }}
                        />
                      )}
                    </motion.div>
                  </Link>
                )
              })}
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-border/30">
              <div className="glass-card rounded-lg p-4">
                <p className="text-xs text-muted-foreground text-center">
                  Built with Next.js, React & Framer Motion
                </p>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  )
}
