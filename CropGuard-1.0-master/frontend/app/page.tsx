"use client"
import { motion } from "framer-motion"
import { Activity, Cloud, BarChart3, FlaskConical, Upload, Brain, Zap, ShieldCheck, CheckCircle2, TrendingUp } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/components/language-provider"

export default function LandingPage() {
  const { t } = useLanguage()

  return (
    <div>
      {/* Hero */}
      <section aria-labelledby="hero-title" className="relative overflow-hidden border-b">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div className="space-y-6">
            <h1 id="hero-title" className="text-pretty text-4xl font-bold md:text-5xl">
              PROTECT YOUR CROPS WITH AI POWER
            </h1>
            <p className="text-lg text-muted-foreground">Instant Disease Detection • 92% Accuracy</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/detect">{t("detectDiseaseNow")}</Link>
              </Button>
              <Button asChild variant="outline" className="border-green-600 text-green-600 hover:bg-green-50">
                <Link href="/crop-recommendation">Crop Recommendation</Link>
              </Button>
            </div>
            <p className="text-muted-foreground">38 Diseases | 50+ Crops | Real-time</p>
          </div>
          <div className="relative">
            <div className="hero-gradient absolute inset-0 rounded-xl opacity-20" aria-hidden />
            <div className="relative grid grid-cols-3 gap-4">
              {["🌾", "🍅", "🌽", "🥔", "🍇", "🍎"].map((emoji, i) => (
                <motion.div
                  key={i}
                  className="crop-icon grid h-20 place-items-center rounded-lg border bg-card text-3xl"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <span aria-hidden>{emoji}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section aria-labelledby="features-title" className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <div className="text-center mb-12">
          <h2 id="features-title" className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
            {t("features")}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Powerful AI-driven features to revolutionize your farming practices
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            { 
              icon: Brain, 
              title: "AI-Powered Detection", 
              desc: "Advanced neural networks analyze crop images with 92% accuracy",
              gradient: "from-purple-600 to-blue-600",
              bgGradient: "from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20"
            },
            { 
              icon: Cloud, 
              title: "Weather Insights", 
              desc: "Real-time disease risk assessment based on local weather conditions",
              gradient: "from-cyan-600 to-blue-600",
              bgGradient: "from-cyan-50 to-blue-50 dark:from-cyan-950/20 dark:to-blue-950/20"
            },
            { 
              icon: FlaskConical, 
              title: "Smart Fertilizers", 
              desc: "Get personalized fertilizer recommendations for optimal crop health",
              gradient: "from-green-600 to-emerald-600",
              bgGradient: "from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20"
            },
            { 
              icon: BarChart3, 
              title: "Analytics Dashboard", 
              desc: "Track detection history and monitor disease trends over time",
              gradient: "from-amber-600 to-orange-600",
              bgGradient: "from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20"
            },
          ].map(({ icon: Icon, title, desc, gradient, bgGradient }, i) => (
            <motion.div
              key={title}
              className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br ${bgGradient} p-6 shadow-lg hover:shadow-xl transition-all duration-300`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.02 }}
            >
              <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-5 transition-opacity duration-300"></div>
              <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${gradient} mb-4 shadow-lg`}>
                <Icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-bold mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it Works */}
      <section aria-labelledby="how-title" className="bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-green-950/10 dark:via-emerald-950/10 dark:to-teal-950/10">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
          <div className="text-center mb-12">
            <h2 id="how-title" className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
              {t("howItWorks")}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Simple steps to protect your crops with cutting-edge technology
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              { 
                step: "1", 
                title: "Upload Image", 
                desc: t("step1") || "Take or upload a photo of your crop leaf", 
                icon: Upload,
                gradient: "from-blue-600 to-cyan-600"
              },
              { 
                step: "2", 
                title: "AI Analysis", 
                desc: t("step2") || "Our AI analyzes the image in seconds", 
                icon: Zap,
                gradient: "from-purple-600 to-pink-600"
              },
              { 
                step: "3", 
                title: "Get Results", 
                desc: t("step3") || "Receive diagnosis and treatment recommendations", 
                icon: ShieldCheck,
                gradient: "from-green-600 to-emerald-600"
              },
            ].map(({ step, title, desc, icon: Icon, gradient }, i) => (
              <motion.div
                key={step}
                className="relative"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
              >
                {/* Step Indicator */}
                <div className="absolute -top-4 left-6 z-10">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br ${gradient} text-white shadow-lg`}>
                    <span className="text-xl font-bold">{step}</span>
                  </div>
                </div>

                {/* Card */}
                <div className="relative overflow-hidden rounded-2xl border bg-card p-8 shadow-lg hover:shadow-xl transition-all duration-300 pt-14">
                  <div className={`mb-4 inline-flex p-3 rounded-xl bg-gradient-to-br ${gradient} shadow-md`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{title}</h3>
                  <p className="text-muted-foreground">{desc}</p>

                  {/* Decorative element */}
                  <div className="absolute bottom-0 right-0 h-32 w-32 bg-gradient-to-tr from-transparent via-primary/5 to-primary/10 rounded-tl-full"></div>
                </div>

                {/* Connector line (hidden on last item) */}
                {i < 2 && (
                  <div className="hidden md:block absolute top-6 -right-4 z-0">
                    <svg width="40" height="2" viewBox="0 0 40 2" fill="none">
                      <path d="M0 1 L40 1" stroke="currentColor" strokeWidth="2" strokeDasharray="5,5" className="text-muted" />
                    </svg>
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {/* Trust indicators */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: CheckCircle2, text: "92% Accuracy", color: "text-green-600" },
              { icon: Zap, text: "Instant Results", color: "text-amber-600" },
              { icon: TrendingUp, text: "50+ Crops Supported", color: "text-blue-600" },
            ].map(({ icon: Icon, text, color }, i) => (
              <motion.div
                key={text}
                className="flex items-center justify-center gap-3 rounded-xl border bg-card p-4 shadow-md"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Icon className={`h-8 w-8 ${color}`} />
                <span className="text-lg font-semibold">{text}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials placeholder */}
      <section aria-labelledby="trust-title" className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <h2 id="trust-title" className="mb-6 text-2xl font-semibold">
          {t("trustedBy")}
        </h2>
        <div className="rounded-lg border bg-card p-6 text-muted-foreground">
          Carousel coming soon. Farmers love the speed and accuracy.
        </div>
      </section>
    </div>
  )
}
