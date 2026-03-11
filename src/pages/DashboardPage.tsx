import { useMemo } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCity } from "@/context/CityContext";
import {
  BarChart, Bar, AreaChart, Area, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, RadialBarChart, RadialBar,
} from "recharts";
import {
  Users, TrendingUp, Gauge, Clock, Bus, Activity, Thermometer, Wind, AlertTriangle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const CHART_COLORS = [
  "hsl(210,100%,60%)", "hsl(170,80%,48%)", "hsl(35,95%,58%)",
  "hsl(280,70%,62%)", "hsl(350,75%,58%)", "hsl(190,70%,50%)",
  "hsl(140,60%,50%)", "hsl(50,90%,55%)"
];

const DashboardPage = () => {
  const { selectedCity, metrics, lastUpdated, isLoading } = useCity();

  const heatmapData = useMemo(() => {
    if (!metrics) return [];
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return days.flatMap((day, di) =>
      Array.from({ length: 24 }, (_, h) => {
        let factor = 1;
        if (h >= 7 && h <= 10) factor = 1.6;
        else if (h >= 17 && h <= 20) factor = 1.5;
        else if (h >= 22 || h <= 5) factor = 0.3;
        if (di >= 5) factor *= 0.65;
        return { day, hour: h, value: Math.round(factor * (60 + Math.random() * 40)) };
      })
    );
  }, [metrics]);

  if (!metrics) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <Activity className="h-8 w-8 text-primary animate-spin mx-auto mb-3" />
        <p className="text-muted-foreground">Loading real-time data...</p>
      </div>
    </div>
  );

  const congestionGauge = [{ name: "Congestion", value: metrics.trafficCongestion, fill: metrics.trafficCongestion > 70 ? "hsl(0,72%,55%)" : metrics.trafficCongestion > 40 ? "hsl(35,95%,58%)" : "hsl(170,80%,48%)" }];

  return (
    <div className="min-h-screen p-4 lg:p-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-[1400px] mx-auto space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold font-display">Demand Analytics — {selectedCity.name}</h1>
            <p className="text-muted-foreground text-xs">
              Last updated: {lastUpdated?.toLocaleTimeString()} · Auto-refreshing every 30s
            </p>
          </div>
          {metrics.alerts.length > 0 && (
            <Badge variant="destructive" className="self-start flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" />
              {metrics.alerts.length} alert{metrics.alerts.length > 1 ? "s" : ""}
            </Badge>
          )}
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Users, label: "Est. Demand/hr", value: metrics.estimatedDemand.toLocaleString(), sub: `${selectedCity.dailyRidership.toLocaleString()} daily`, color: "text-primary", glow: "glow-border" },
            { icon: Gauge, label: "Traffic Congestion", value: `${metrics.trafficCongestion}%`, sub: `Avg speed: ${metrics.avgSpeed} km/h`, color: "text-warning", glow: "" },
            { icon: Activity, label: "Mobility Index", value: `${metrics.mobilityIndex}%`, sub: `Peak factor: ${metrics.peakHourFactor.toFixed(1)}x`, color: "text-accent", glow: "glow-border-accent" },
            { icon: Bus, label: "Active Vehicles", value: metrics.activeVehicles.toString(), sub: `${selectedCity.busRoutes} total routes`, color: "text-chart-4", glow: "" },
          ].map((kpi, i) => (
            <motion.div key={kpi.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Card className={`glass-card ${kpi.glow}`}>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl bg-secondary ${kpi.color}`}>
                    <kpi.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground">{kpi.label}</p>
                    <p className="text-xl font-bold font-display">{kpi.value}</p>
                    <p className="text-[10px] text-muted-foreground">{kpi.sub}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Weather + Congestion Gauge */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="glass-card">
            <CardHeader className="pb-2"><CardTitle className="text-sm font-display flex items-center gap-2"><Thermometer className="h-4 w-4 text-warning" /> Weather Impact</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Temperature</span>
                <span className="font-display font-bold">{metrics.weatherTemp}°C</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Condition</span>
                <span className="font-display font-bold text-sm">{metrics.weatherCondition}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Humidity</span>
                <span className="font-display font-bold">{metrics.humidity}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">AQI</span>
                <Badge variant={metrics.airQualityIndex > 150 ? "destructive" : "secondary"} className="text-xs">
                  {metrics.airQualityIndex}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader className="pb-2"><CardTitle className="text-sm font-display">Traffic Congestion</CardTitle></CardHeader>
            <CardContent className="flex items-center justify-center">
              <div className="w-36 h-36">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart innerRadius="65%" outerRadius="95%" data={congestionGauge} startAngle={180} endAngle={0}>
                    <RadialBar dataKey="value" cornerRadius={10} background={{ fill: "hsl(230,20%,16%)" }} />
                  </RadialBarChart>
                </ResponsiveContainer>
              </div>
              <div className="text-center ml-2">
                <p className="text-3xl font-bold font-display">{metrics.trafficCongestion}%</p>
                <p className="text-xs text-muted-foreground">Congestion Level</p>
              </div>
            </CardContent>
          </Card>

          {/* Alerts */}
          <Card className="glass-card">
            <CardHeader className="pb-2"><CardTitle className="text-sm font-display flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-destructive" /> Live Alerts</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[150px] overflow-y-auto">
                {metrics.alerts.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No active alerts</p>
                ) : metrics.alerts.map((a, i) => (
                  <div key={i} className={`p-2.5 rounded-lg text-xs ${a.type === "critical" ? "bg-destructive/10 text-destructive" : a.type === "warning" ? "bg-warning/10 text-warning" : "bg-info/10 text-info"}`}>
                    <p className="font-medium">{a.message}</p>
                    <p className="text-[10px] opacity-70 mt-0.5">{a.time}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card className="glass-card">
            <CardHeader><CardTitle className="text-sm font-display">Real-Time Demand by Hour</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={metrics.hourlyDemand}>
                  <defs>
                    <linearGradient id="demandGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(210,100%,60%)" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="hsl(210,100%,60%)" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="predictedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(170,80%,48%)" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="hsl(170,80%,48%)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(230,20%,18%)" />
                  <XAxis dataKey="hour" tick={{ fontSize: 10, fill: "hsl(220,15%,55%)" }} tickFormatter={h => `${h}:00`} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(220,15%,55%)" }} />
                  <Tooltip contentStyle={{ background: "hsl(230,25%,11%)", border: "1px solid hsl(230,20%,20%)", borderRadius: "8px" }} />
                  <Area type="monotone" dataKey="demand" name="Current" stroke="hsl(210,100%,60%)" fill="url(#demandGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="predicted" name="Predicted" stroke="hsl(170,80%,48%)" fill="url(#predictedGrad)" strokeWidth={2} strokeDasharray="5 5" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader><CardTitle className="text-sm font-display">Route Demand Comparison</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={metrics.routeDemand}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(230,20%,18%)" />
                  <XAxis dataKey="route" tick={{ fontSize: 9, fill: "hsl(220,15%,55%)" }} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(220,15%,55%)" }} />
                  <Tooltip contentStyle={{ background: "hsl(230,25%,11%)", border: "1px solid hsl(230,20%,20%)", borderRadius: "8px" }} />
                  <Bar dataKey="current" name="Current" fill="hsl(210,100%,60%)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="predicted" name="Predicted" fill="hsl(170,80%,48%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="glass-card">
            <CardHeader><CardTitle className="text-sm font-display">Weekly Trend</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={metrics.weeklyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(230,20%,18%)" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "hsl(220,15%,55%)" }} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(220,15%,55%)" }} />
                  <Tooltip contentStyle={{ background: "hsl(230,25%,11%)", border: "1px solid hsl(230,20%,20%)", borderRadius: "8px" }} />
                  <Line type="monotone" dataKey="demand" stroke="hsl(210,100%,60%)" strokeWidth={2} dot={{ r: 3, fill: "hsl(210,100%,60%)" }} />
                  <Line type="monotone" dataKey="predicted" stroke="hsl(280,70%,62%)" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader><CardTitle className="text-sm font-display">Demand Distribution</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={metrics.routeDemand} dataKey="current" nameKey="route" cx="50%" cy="50%" outerRadius={75} label={({ route }) => route} labelLine={false}>
                    {metrics.routeDemand.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "hsl(230,25%,11%)", border: "1px solid hsl(230,20%,20%)", borderRadius: "8px" }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Heatmap */}
          <Card className="glass-card">
            <CardHeader><CardTitle className="text-sm font-display">Peak Hours Heatmap</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-1">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => {
                  const dayVals = heatmapData.filter(d => d.day === day);
                  const maxVal = Math.max(...heatmapData.map(d => d.value), 1);
                  return (
                    <div key={day} className="flex items-center gap-1">
                      <span className="w-8 text-[9px] text-muted-foreground">{day}</span>
                      <div className="flex gap-[1px] flex-1">
                        {dayVals.map(cell => {
                          const intensity = cell.value / maxVal;
                          return (
                            <div
                              key={cell.hour}
                              className="flex-1 h-4 rounded-[2px]"
                              style={{ backgroundColor: `hsl(210, 100%, ${75 - intensity * 55}%)`, opacity: 0.3 + intensity * 0.7 }}
                              title={`${day} ${cell.hour}:00 — intensity: ${cell.value}`}
                            />
                          );
                        })}
                      </div>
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

export default DashboardPage;
