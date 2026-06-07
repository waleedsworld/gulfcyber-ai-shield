import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AlertTriangle, Shield, Zap, Info } from "lucide-react"
import { Link } from "react-router-dom"
import heroImage from "@/assets/cyber-hero-bg.jpg"
const HeroSection = () => {
  return <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105" style={{
      backgroundImage: `url(${heroImage})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center'
    }} />
      <div className="absolute inset-0 bg-gradient-to-r from-cyber-dark/90 via-cyber-navy/80 to-cyber-dark/90" />
      {/* Animated grid + ambient glow orbs */}
      <div className="absolute inset-0 cyber-grid-bg opacity-70" />
      <div className="absolute -top-24 -left-24 w-[32rem] h-[32rem] rounded-full bg-cyber-purple/20 blur-[120px] animate-glow-pulse" />
      <div className="absolute -bottom-32 -right-24 w-[36rem] h-[36rem] rounded-full bg-cyber-teal/20 blur-[130px] animate-glow-pulse [animation-delay:2.5s]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyber-teal/50 to-transparent" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 rounded-full border border-cyber-teal/30 bg-cyber-teal/10 text-sm text-cyber-teal animate-fade-up backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-cyber-teal opacity-75 animate-pulse-ring" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cyber-teal" />
            </span>
            Live threat monitoring across the Gulf
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-cyber-light mb-6 leading-tight animate-fade-up delay-100 tracking-tight">
            The Future of
            <span className="text-gradient-cyber"> AI Cybersecurity</span>
            <br />for Saudi & Gulf Enterprises
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed animate-fade-up delay-200">
            AI-powered threat detection with real-time compliance for Saudi NCA ECC-1,
            SAMA, Aramco CCC, PCI DSS, and GDPR. Built for the evolving cyber landscape of the Gulf.
          </p>

          <div className="flex flex-wrap justify-center gap-4 mb-10 animate-fade-up delay-300">
            <Badge variant="secondary" className="px-4 py-2 text-sm bg-cyber-purple/20 text-cyber-purple border-cyber-purple/50 transition-all duration-300 hover:bg-cyber-purple/30 hover:border-cyber-purple hover:-translate-y-0.5 cursor-default">
              <Shield className="w-4 h-4 mr-2" aria-hidden="true" />
              AI Threat Detection
            </Badge>
            <Badge variant="secondary" className="px-4 py-2 text-sm bg-cyber-teal/20 text-cyber-teal border-cyber-teal/50 transition-all duration-300 hover:bg-cyber-teal/30 hover:border-cyber-teal hover:-translate-y-0.5 cursor-default">
              <Zap className="w-4 h-4 mr-2" aria-hidden="true" />
              Saudi & GCC Compliance
            </Badge>
            <Badge variant="secondary" className="px-4 py-2 text-sm bg-cyber-purple/20 text-cyber-purple border-cyber-purple/50 transition-all duration-300 hover:bg-cyber-purple/30 hover:border-cyber-purple hover:-translate-y-0.5 cursor-default">
              <AlertTriangle className="w-4 h-4 mr-2" aria-hidden="true" />
              Automated Incident Response
            </Badge>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-up delay-400">
            <div className="flex items-center gap-3 group relative">
              <Button variant="cyber" size="xl" className="px-12 py-4 text-xl" asChild>
                <Link to="/compliance-check">Try Cyber AI</Link>
              </Button>
              <button
                type="button"
                aria-label="This is a demonstration of our text compliance AI tool"
                className="text-muted-foreground group-hover:text-cyber-teal cursor-help transition-colors rounded-full"
              >
                <Info className="w-5 h-5" aria-hidden="true" />
              </button>
              <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 px-3 py-2 bg-popover border border-border rounded-md text-sm text-popover-foreground opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                This is a demonstration of our text compliance AI tool
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              ☎️ Call us: <span className="text-cyber-teal">+966 11 XXX-XXXX</span>
            </p>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-fade-in delay-700">
        <div className="w-6 h-10 rounded-full border-2 border-cyber-teal/40 flex items-start justify-center p-1.5">
          <div className="w-1 h-2 rounded-full bg-cyber-teal animate-float" />
        </div>
      </div>
    </section>;
};
export default HeroSection;
