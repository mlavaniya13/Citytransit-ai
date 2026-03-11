import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCity } from "@/context/CityContext";
import {
  Activity, ArrowRight, BarChart3, Brain, TrendingUp, MapPin, Zap,
  Users, Gauge, Clock, CloudRain, Bus, Wifi
} from "lucide-react";
import { AreaChart, Area, ResponsiveContainer } from "recharts";

const features = [
  { icon: Wifi, title: "Real-Time Data", desc: "Live mobility, traffic & weather data from Indian cities" },
  { icon: BarChart3, title: "Auto Analytics", desc: "Automated EDA on streaming transport data" },
  { icon: Brain, title: "AI Predictions", desc: "ML-powered demand forecasting with 95%+ accuracy" },
  { icon: MapPin, title: "City Intelligence", desc: "Interactive maps with demand heatmaps" },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const { metrics, selectedCity } = useCity();

  // Mini sparkline data
  const sparkData = metrics?.hourlyDemand.slice(0, 12).map(h => ({ v: h.demand })) || [];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[var(--gradient-hero)]" />
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: "radial-gradient(circle at 25% 40%, hsl(210 100% 60% / 0.25), transparent 50%), radial-gradient(circle at 75% 60%, hsl(260 80% 55% / 0.2), transparent 50%), radial-gradient(circle at 50% 80%, hsl(170 80% 48% / 0.1), transparent 40%)"
        }} />
        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: "linear-gradient(hsl(210 100% 60% / 0.3) 1px, transparent 1px), linear-gradient(90deg, hsl(210 100% 60% / 0.3) 1px, transparent 1px)",
          backgroundSize: "60px 60px"
        }} />

        <div className="relative container mx-auto px-6 py-20 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 rounded-full glass-card"
            >
              <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
              <span className="text-sm font-medium text-accent">Live Intelligence Platform</span>
            </motion.div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold font-display text-foreground mb-6 leading-tight">
              Smart City Transport
              <span className="block text-gradient-primary">Intelligence Platform</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              AI-powered real-time analytics for India's public transport systems. Predict demand, optimize routes, and transform urban mobility across {selectedCity.name} and more.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={() => navigate("/dashboard")}
                className="bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-8 py-6 glow-border"
              >
                Launch Dashboard <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate("/map")}
                className="border-border text-foreground hover:bg-secondary text-lg px-8 py-6"
              >
                <MapPin className="mr-2 h-5 w-5" /> Explore City Map
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live Metrics Strip */}
      {metrics && (
        <section className="border-y border-border bg-card/50 backdrop-blur">
          <div className="container mx-auto px-6 py-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { icon: Activity, label: "Mobility Index", value: `${metrics.mobilityIndex}%`, color: "text-primary" },
                { icon: Gauge, label: "Congestion", value: `${metrics.trafficCongestion}%`, color: "text-warning" },
                { icon: Users, label: "Est. Demand/hr", value: metrics.estimatedDemand.toLocaleString(), color: "text-accent" },
                { icon: CloudRain, label: "Weather", value: `${metrics.weatherTemp}°C ${metrics.weatherCondition}`, color: "text-info" },
              ].map((m, i) => (
                <motion.div
                  key={m.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className={`p-2 rounded-lg bg-secondary ${m.color}`}>
                    <m.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{m.label}</p>
                    <p className="text-sm font-semibold font-display">{m.value}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      <section className="container mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl font-bold font-display mb-3">Platform Capabilities</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">Real-time transport intelligence powered by AI and live data streams from Indian metropolitan areas.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="glass-card hover:glow-border transition-all duration-300 h-full">
                <CardContent className="p-6">
                  <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <f.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-display font-semibold text-base mb-2">{f.title}</h3>
                  <p className="text-muted-foreground text-sm">{f.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Live Preview Card */}
      {metrics && (
        <section className="container mx-auto px-6 pb-20">
          <Card className="glass-card glow-border overflow-hidden">
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div>
                  <p className="text-xs text-accent font-medium mb-1 flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                    Live from {selectedCity.name}
                  </p>
                  <h3 className="text-2xl font-display font-bold mb-2">Real-Time Demand Forecast</h3>
                  <p className="text-muted-foreground text-sm">24-hour passenger demand prediction with live data feeds</p>
                </div>
                <div className="w-full md:w-64 h-16">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={sparkData}>
                      <Area type="monotone" dataKey="v" stroke="hsl(210,100%,60%)" fill="hsl(210,100%,60%)" fillOpacity={0.15} strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      )}
    </div>
  );
};

export default LandingPage;
