import { Card, CardContent } from "@/components/ui/card"
import { Reveal } from "@/components/ui/reveal"
import { Shield, Eye, Mail, Zap, FileCheck, Bot, UserX, Radar, Target } from "lucide-react"
import dashboardImage from "@/assets/cyber-dashboard.jpg"

const FeaturesSection = () => {
  const features = [
    {
      icon: Shield,
      title: "AI Threat Detection",
      description: "Real-time anomaly detection for ransomware, zero-days, and advanced persistent threats targeting Gulf enterprises."
    },
    {
      icon: Eye,
      title: "Dark Web Intelligence",
      description: "Monitor Arabic & global forums, Telegram channels, and detect stolen data from Saudi and GCC organizations."
    },
    {
      icon: Mail,
      title: "Phishing & Fraud Defense",
      description: "AI-powered detection of Arabic phishing websites, emails, and logo impersonation attacks on Gulf brands."
    },
    {
      icon: Zap,
      title: "AI-Powered Incident Response",
      description: "Automated triage of false positives with integrated digital forensics for faster threat containment."
    },
    {
      icon: FileCheck,
      title: "Continuous Compliance with AI",
      description: "Automated checks for NCA ECC-1, SAMA Cybersecurity Framework, Aramco CCC, PCI DSS, and GDPR."
    },
    {
      icon: Bot,
      title: "SOC Copilot AI",
      description: "Bilingual Arabic & English LLM assistant for security analysts with Gulf-specific threat intelligence."
    },
    {
      icon: UserX,
      title: "Insider Threat Detection",
      description: "User behavior analytics (UEBA) detecting abnormal logins and privilege abuse in Gulf enterprises."
    },
    {
      icon: Radar,
      title: "Drone & IoT AI Security",
      description: "Specialized monitoring for unauthorized drones and IoT anomalies in Oil & Gas critical infrastructure."
    },
    {
      icon: Target,
      title: "Generative AI Threat Simulation",
      description: "Simulate phishing campaigns and deepfake attacks tailored for Gulf enterprise security training."
    }
  ]

  return (
    <section id="features" className="relative py-20 bg-muted/20 overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[40rem] h-[40rem] rounded-full bg-cyber-purple/5 blur-[140px] pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-6">
        <Reveal className="text-center mb-16">
          <span className="inline-block mb-4 text-sm font-semibold tracking-widest uppercase text-cyber-teal">Platform Capabilities</span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Building the Future of <span className="text-gradient-cyber">AI Cybersecurity</span> in the Gulf
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Cyber AI is under active development, with modules being tested by leading Saudi and GCC enterprises.
            Experience the next generation of AI-powered security designed for the Middle East.
          </p>
        </Reveal>

        <Reveal delay={100} className="mb-16 group">
          <div className="relative rounded-2xl overflow-hidden border border-border shadow-2xl">
            <img
              src={dashboardImage}
              alt="Cyber AI security operations dashboard showing real-time threat detection and compliance status"
              width={1200}
              height={800}
              loading="lazy"
              decoding="async"
              className="w-full h-auto transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-cyber-dark/40 via-transparent to-transparent pointer-events-none" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-cyber-teal/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-scan" />
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Reveal key={index} delay={(index % 3) * 90}>
              <Card className="glow-card h-full bg-card/50 backdrop-blur-sm border-border group">
                <CardContent className="p-8">
                  <div className="mb-6">
                    <div className="w-12 h-12 bg-gradient-to-r from-cyber-purple to-cyber-teal rounded-lg flex items-center justify-center mb-4 shadow-lg shadow-cyber-purple/20 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                      <feature.icon className="w-6 h-6 text-cyber-light" aria-hidden="true" />
                    </div>
                    <h3 className="text-xl font-semibold text-foreground mb-3 group-hover:text-cyber-teal transition-colors duration-300">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeaturesSection