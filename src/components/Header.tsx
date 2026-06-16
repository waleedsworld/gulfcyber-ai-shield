import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Info, Menu, Shield } from "lucide-react"
import { Link } from "react-router-dom"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const navLinks = [
  { label: "Features", href: "#features", type: "anchor" as const },
  { label: "Why Cyber AI", href: "#why", type: "anchor" as const },
  { label: "Testing", href: "#testing", type: "anchor" as const },
  { label: "Testimonials", href: "#testimonials", type: "anchor" as const },
  { label: "Readiness Check", href: "/readiness", type: "route" as const },
  { label: "Compliance Check", href: "/compliance-check", type: "route" as const },
  { label: "Dashboard", href: "/dashboard", type: "route" as const },
  { label: "API Test", href: "/api-test", type: "route" as const },
]

const Header = () => {
  const [open, setOpen] = useState(false)

  return (
    <header className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2" aria-label="Cyber AI home">
          <div className="w-8 h-8 bg-gradient-to-r from-cyber-purple to-cyber-teal rounded-lg flex items-center justify-center" aria-hidden="true">
            <span className="text-cyber-light font-bold text-lg">C</span>
          </div>
          <span className="text-2xl font-bold text-foreground">Cyber AI</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
          {navLinks.map((link) =>
            link.type === "anchor" ? (
              <a
                key={link.href}
                href={link.href}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.href}
                to={link.href}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        <div className="hidden md:flex items-center gap-2 group relative">
          <Button variant="cyber" size="lg" asChild>
            <Link to="/compliance-check">Try Cyber AI</Link>
          </Button>
          <button
            type="button"
            aria-label="This is a demonstration of our text compliance AI tool"
            className="text-muted-foreground group-hover:text-cyber-teal cursor-help transition-colors rounded-full"
          >
            <Info className="w-4 h-4" aria-hidden="true" />
          </button>
          <div className="absolute right-0 top-full mt-2 px-3 py-2 bg-popover border border-border rounded-md text-sm text-popover-foreground opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
            This is a demonstration of our text compliance AI tool
          </div>
        </div>

        {/* Mobile menu */}
        <div className="md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open menu">
                <Menu className="w-6 h-6" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-background border-border">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2 text-foreground">
                  <div className="w-7 h-7 bg-gradient-to-r from-cyber-purple to-cyber-teal rounded-lg flex items-center justify-center" aria-hidden="true">
                    <Shield className="w-4 h-4 text-cyber-light" />
                  </div>
                  Cyber AI
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-8 flex flex-col gap-4" aria-label="Mobile navigation">
                {navLinks.map((link) =>
                  link.type === "anchor" ? (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="text-lg text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      key={link.href}
                      to={link.href}
                      onClick={() => setOpen(false)}
                      className="text-lg text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  )
                )}
                <Button variant="cyber" size="lg" className="mt-4" asChild>
                  <Link to="/compliance-check" onClick={() => setOpen(false)}>
                    Try Cyber AI
                  </Link>
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

export default Header
