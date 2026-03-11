import { useEffect, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCity, INDIAN_CITIES } from "@/context/CityContext";
import { MapPin, Users, Bus, Activity } from "lucide-react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function MapUpdater({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lng], 11, { duration: 1.5 });
  }, [lat, lng, map]);
  return null;
}

const CityMapPage = () => {
  const { selectedCity, metrics } = useCity();

  const cityMarkers = useMemo(() => {
    const markers = INDIAN_CITIES.map(city => ({
      ...city,
      demand: city.dailyRidership,
      isSelected: city.name === selectedCity.name,
    }));
    // if user has chosen a city outside of the hardcoded list, add it
    if (!markers.find(m => m.name === selectedCity.name) && selectedCity.lat !== 0 && selectedCity.lng !== 0) {
      markers.push({
        ...selectedCity,
        demand: selectedCity.dailyRidership,
        isSelected: true,
      });
    }
    return markers;
  }, [selectedCity]);

  return (
    <div className="min-h-screen p-4 lg:p-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-[1400px] mx-auto space-y-5">
        <div>
          <h1 className="text-2xl font-bold font-display">City Intelligence Map — {selectedCity.name}</h1>
          <p className="text-muted-foreground text-xs">Interactive transport demand visualization across Indian cities</p>
        </div>

        {/* City Stats */}
        {metrics && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: MapPin, label: "Location", value: `${selectedCity.lat.toFixed(2)}°N, ${selectedCity.lng.toFixed(2)}°E`, color: "text-primary" },
              { icon: Users, label: "Population", value: `${(selectedCity.population / 1_000_000).toFixed(1)}M`, color: "text-accent" },
              { icon: Bus, label: "Bus Routes", value: selectedCity.busRoutes.toString(), color: "text-warning" },
              { icon: Activity, label: "Daily Ridership", value: `${(selectedCity.dailyRidership / 1_000_000).toFixed(1)}M`, color: "text-chart-4" },
            ].map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                <Card className="glass-card">
                  <CardContent className="p-3 flex items-center gap-3">
                    <div className={`p-2 rounded-lg bg-secondary ${s.color}`}><s.icon className="h-4 w-4" /></div>
                    <div>
                      <p className="text-[10px] text-muted-foreground">{s.label}</p>
                      <p className="text-sm font-bold font-display">{s.value}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Map */}
        <Card className="glass-card overflow-hidden">
          <CardContent className="p-0">
            <div className="h-[500px] lg:h-[600px]">
              <MapContainer
                center={[selectedCity.lat, selectedCity.lng]}
                zoom={11}
                className="h-full w-full"
                zoomControl={false}
              >
                <TileLayer
                  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                />
                <MapUpdater lat={selectedCity.lat} lng={selectedCity.lng} />

                {cityMarkers.map(city => (
                  <CircleMarker
                    key={city.name}
                    center={[city.lat, city.lng]}
                    radius={city.isSelected ? 18 : 10}
                    pathOptions={{
                      color: city.isSelected ? "hsl(210,100%,60%)" : "hsl(170,80%,48%)",
                      fillColor: city.isSelected ? "hsl(210,100%,60%)" : "hsl(170,80%,48%)",
                      fillOpacity: city.isSelected ? 0.4 : 0.25,
                      weight: city.isSelected ? 3 : 1.5,
                    }}
                  >
                    <Popup>
                      <div className="text-sm font-sans">
                        <p className="font-bold text-base">{city.name}</p>
                        <p>Population: {(city.population / 1_000_000).toFixed(1)}M</p>
                        <p>Daily ridership: {(city.dailyRidership / 1_000_000).toFixed(1)}M</p>
                        <p>Bus routes: {city.busRoutes}</p>
                        <p>Metro lines: {city.metroLines}</p>
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}

                {/* Demand zones around selected city */}
                {Array.from({ length: 6 }, (_, i) => {
                  const angle = (i / 6) * Math.PI * 2;
                  const dist = 0.04 + Math.random() * 0.03;
                  return (
                    <CircleMarker
                      key={`zone-${i}`}
                      center={[selectedCity.lat + Math.cos(angle) * dist, selectedCity.lng + Math.sin(angle) * dist]}
                      radius={8 + Math.random() * 8}
                      pathOptions={{
                        color: "hsl(350,75%,58%)",
                        fillColor: "hsl(350,75%,58%)",
                        fillOpacity: 0.15 + Math.random() * 0.2,
                        weight: 0,
                      }}
                    />
                  );
                })}
              </MapContainer>
            </div>
          </CardContent>
        </Card>

        {/* Route Details */}
        {metrics && (
          <Card className="glass-card">
            <CardHeader><CardTitle className="text-sm font-display">Route Capacity Analysis</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {metrics.routeDemand.map((r, i) => {
                  const util = Math.round((r.current / r.capacity) * 100);
                  return (
                    <div key={r.route} className="p-3 rounded-lg bg-secondary">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono font-medium">{r.route}</span>
                        <span className={`text-xs font-bold ${util > 85 ? "text-destructive" : util > 60 ? "text-warning" : "text-accent"}`}>{util}%</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${util > 85 ? "bg-destructive" : util > 60 ? "bg-warning" : "bg-accent"}`}
                          style={{ width: `${Math.min(util, 100)}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-1">{r.current.toLocaleString()} / {r.capacity.toLocaleString()}</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>
    </div>
  );
};

export default CityMapPage;
