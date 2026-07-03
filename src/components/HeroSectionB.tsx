import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle2, ShieldCheck, ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"
import dashboardImage from "@/assets/cyber-dashboard.jpg"

/**
 * HeroSection variant B (?variant=b).
 * A distinct headline, an asymmetric split (copy left / product visual right)
 * layout, a compliance-proof checklist, and a conversion-focused dual CTA.
 * Kept as a separate component so variant A remains untouched.
 */
const HeroSectionB = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-cyber-dark">
      <div className="absolute inset-0 bg-gradient-to-br from-cyber-navy via-cyber-dark to-cyber-dark" />
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-cyber-purple/20 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-cyber-teal/20 blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 grid lg:grid-cols-2 gap-12 items-center">
        {/* Copy column */}
        <div className="text-left">
          <Badge
            variant="secondary"
            className="mb-6 px-4 py-2 text-sm bg-cyber-teal/20 text-cyber-teal border-cyber-teal/50"
          >
            <ShieldCheck className="w-4 h-4 mr-2" />
            Compliance-first AI security
          </Badge>

          <h1 className="text-5xl md:text-6xl font-bold text-cyber-light mb-6 leading-tight">
            Stop Gulf cyber threats
            <span className="bg-gradient-to-r from-cyber-purple to-cyber-teal bg-clip-text text-transparent">
              {" "}before they breach
            </span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl leading-relaxed">
            Real-time AI threat detection mapped to NCA ECC-1, SAMA, Aramco CCC,
            PCI DSS, and GDPR — so Saudi &amp; GCC enterprises stay audit-ready
            around the clock.
          </p>

          <ul className="space-y-3 mb-10">
            {[
              "Continuous NCA ECC-1 & SAMA control mapping",
              "Automated incident response in seconds",
              "Zero-config compliance evidence for auditors",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3 text-cyber-light/90">
                <CheckCircle2 className="w-5 h-5 text-cyber-teal shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button variant="cyber" size="xl" className="px-10 py-4 text-lg" asChild>
              <Link to="/compliance-check">
                Run a free compliance check
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
            <Button
              variant="outline"
              size="xl"
              className="px-10 py-4 text-lg border-cyber-purple/50 text-cyber-light hover:bg-cyber-purple/10"
              asChild
            >
              <Link to="/api-test">Explore the API</Link>
            </Button>
          </div>
        </div>

        {/* Visual column */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-tr from-cyber-purple/30 to-cyber-teal/30 blur-2xl rounded-3xl" />
          <img
            src={dashboardImage}
            alt="GulfCyber AI Shield compliance dashboard"
            className="relative rounded-3xl border border-cyber-purple/30 shadow-2xl"
          />
          <div className="absolute -bottom-6 -left-6 bg-cyber-navy/90 backdrop-blur border border-cyber-teal/40 rounded-xl px-5 py-4">
            <p className="text-2xl font-bold text-cyber-teal">99.9%</p>
            <p className="text-sm text-muted-foreground">threats blocked in real time</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSectionB
