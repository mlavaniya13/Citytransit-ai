import { useMemo } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCity } from "@/context/CityContext";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp, TrendingDown, Bus, Clock, Users, Lightbulb, AlertTriangle,
  CloudRain, Zap, ArrowUpRight, ArrowDownRight, Sparkles, Shield
} from "lucide-react";

const InsightsPage = () => {
  const { selectedCity, metrics } = useCity();

  const recommendations = useMemo(() => {
    if (!metrics) return [];
    const recs: { icon: typeof Bus; title: string; desc: string; priority: "high" | "medium" | "low" }[] = [];

    if (metrics.peakHourFactor > 1.4) {
      recs.push({ icon: Bus, title: "Increase Bus Frequency", desc: `Deploy additional buses during peak hours (7-10 AM, 5-8 PM) in ${selectedCity.name}. Current peak factor: ${metrics.peakHourFactor.toFixed(1)}x`, priority: "high" });
    }
    if (metrics.trafficCongestion > 60) {
      recs.push({ icon: AlertTriangle, title: "High Congestion Alert", desc: `Traffic congestion at ${metrics.trafficCongestion}%. Consider alternate routing for routes with >80% capacity utilization.`, priority: "high" });
    }
    if (metrics.weatherCondition.includes("Rain")) {
      recs.push({ icon: CloudRain, title: "Weather-Adjusted Scheduling", desc: `Rain conditions detected. Historical data shows 15-20% demand increase during rain. Pre-position additional vehicles.`, priority: "medium" });
    }

    const overloaded = metrics.routeDemand.filter(r => r.current / r.capacity > 0.8);
    if (overloaded.length > 0) {
      recs.push({ icon: Zap, title: "Route Capacity Optimization", desc: `${overloaded.length} route(s) operating above 80% capacity: ${overloaded.map(r => r.route).join(", ")}. Recommend capacity increase or express services.`, priority: "high" });
    }

    const underutilized = metrics.routeDemand.filter(r => r.current / r.capacity < 0.4);
    if (underutilized.length > 0) {
      recs.push({ icon: TrendingDown, title: "Reduce Low-Demand Services", desc: `${underutilized.length} route(s) below 40% utilization: ${underutilized.map(r => r.route).join(", ")}. Consider frequency reduction to optimize costs.`, priority: "low" });
    }

    recs.push({ icon: Shield, title: "Metro Integration", desc: `Connect high-demand bus routes with ${selectedCity.metroLines} metro line(s) for seamless last-mile connectivity. Estimated 12% demand shift potential.`, priority: "medium" });

    return recs;
  }, [metrics, selectedCity]);

  const peakHours = useMemo(() => {
    if (!metrics) return [];
    return metrics.hourlyDemand
      .sort((a, b) => b.demand - a.demand)
      .slice(0, 5)
      .map(h => ({ hour: `${h.hour}:00`, demand: h.demand }));
  }, [metrics]);

  const topRoutes = useMemo(() => {
    if (!metrics) return [];
    return [...metrics.routeDemand].sort((a, b) => b.current - a.current);
  }, [metrics]);

  if (!metrics) return null;

  return (
    <div className="min-h-screen p-4 lg:p-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-[1200px] mx-auto space-y-5">
        <div>
          <h1 className="text-2xl font-bold font-display">Smart Insights — {selectedCity.name}</h1>
          <p className="text-muted-foreground text-xs">AI-generated recommendations based on real-time analysis</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="glass-card glow-border">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-2">
                <Users className="h-5 w-5 text-primary" />
                <p className="text-xs text-muted-foreground">Daily Ridership</p>
              </div>
              <p className="text-3xl font-bold font-display">{(selectedCity.dailyRidership / 1_000_000).toFixed(1)}M</p>
              <p className="text-xs text-accent flex items-center gap-1 mt-1"><ArrowUpRight className="h-3 w-3" />+3.2% vs last week</p>
            </CardContent>
          </Card>
          <Card className="glass-card">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="h-5 w-5 text-accent" />
                <p className="text-xs text-muted-foreground">Peak Demand/hr</p>
              </div>
              <p className="text-3xl font-bold font-display">{peakHours[0]?.demand.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-1">Peak at {peakHours[0]?.hour}</p>
            </CardContent>
          </Card>
          <Card className="glass-card">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="h-5 w-5 text-warning" />
                <p className="text-xs text-muted-foreground">Avg Wait Time</p>
              </div>
              <p className="text-3xl font-bold font-display">{Math.round(5 + metrics.trafficCongestion * 0.1)}m</p>
              <p className="text-xs text-destructive flex items-center gap-1 mt-1"><ArrowDownRight className="h-3 w-3" />-1.5% improvement</p>
            </CardContent>
          </Card>
        </div>

        {/* AI Recommendations */}
        <div>
          <h2 className="text-lg font-display font-semibold mb-3 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" /> AI Recommendations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.map((rec, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                <Card className={`glass-card h-full ${rec.priority === "high" ? "glow-border" : ""}`}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3">
                      <div className={`p-2.5 rounded-xl ${rec.priority === "high" ? "bg-destructive/10" : rec.priority === "medium" ? "bg-warning/10" : "bg-secondary"}`}>
                        <rec.icon className={`h-5 w-5 ${rec.priority === "high" ? "text-destructive" : rec.priority === "medium" ? "text-warning" : "text-muted-foreground"}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-display font-semibold text-sm">{rec.title}</h3>
                          <Badge variant={rec.priority === "high" ? "destructive" : "secondary"} className="text-[10px]">{rec.priority}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{rec.desc}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Peak Hours + Top Routes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card className="glass-card">
            <CardHeader><CardTitle className="text-sm font-display flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> Peak Travel Hours</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {peakHours.map((ph, i) => (
                  <div key={ph.hour} className="flex items-center gap-3 p-2.5 rounded-lg bg-secondary">
                    <span className="text-xs font-bold text-primary w-5">#{i + 1}</span>
                    <span className="font-mono text-sm font-medium">{ph.hour}</span>
                    <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${(ph.demand / peakHours[0].demand) * 100}%` }} />
                    </div>
                    <span className="text-xs text-muted-foreground">{ph.demand.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader><CardTitle className="text-sm font-display flex items-center gap-2"><Bus className="h-4 w-4 text-accent" /> Route Rankings</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {topRoutes.slice(0, 5).map((r, i) => {
                  const util = Math.round((r.current / r.capacity) * 100);
                  return (
                    <div key={r.route} className="flex items-center gap-3 p-2.5 rounded-lg bg-secondary">
                      <span className="text-xs font-bold text-accent w-5">#{i + 1}</span>
                      <span className="font-mono text-sm font-medium">{r.route}</span>
                      <Badge variant={util > 80 ? "destructive" : "secondary"} className="text-[10px] ml-auto">{util}% capacity</Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </div>
  );
};

export default InsightsPage;
