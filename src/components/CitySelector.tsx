import { useState, useMemo } from "react";
import { useCity } from "@/context/CityContext";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin } from "lucide-react";

export function CitySelector() {
  const {
    selectedCity,
    selectCityByName,
    cityList,
    citiesLoading,
  } = useCity();

  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("");

  // memoise derived lists
  const states = useMemo(() => {
    const s = Array.from(new Set(cityList.map(c => c.state))).sort();
    return s;
  }, [cityList]);

  const filtered = useMemo(() => {
    let list = cityList;
    if (stateFilter) {
      list = list.filter(c => c.state === stateFilter);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(c => c.name.toLowerCase().includes(q));
    }
    return list;
  }, [cityList, search, stateFilter]);

  return (
    <Select
      value={selectedCity.name}
      onValueChange={(name) => selectCityByName(name)}
    >
      <SelectTrigger className="w-[180px] bg-secondary border-border">
        <MapPin className="h-3.5 w-3.5 mr-1.5 text-primary" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {/* filter controls */}
        <div className="p-2 space-y-2">
          <input
            type="text"
            placeholder="Search city..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full rounded border px-2 py-1 text-sm"
          />
          <div className="flex gap-2">
            <select
              value={stateFilter}
              onChange={e => setStateFilter(e.target.value)}
              className="flex-1 rounded border px-2 py-1 text-sm"
            >
              <option value="">All states</option>
              {states.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {citiesLoading && (
          <div className="p-2 text-sm text-muted-foreground">Loading cities…</div>
        )}

        {!citiesLoading && (
          filtered.length > 0 ? (
            // group by state for readability
            states
              .filter(s => !stateFilter || s === stateFilter)
              .map(s => {
                const items = filtered.filter(c => c.state === s);
                if (items.length === 0) return null;
                return (
                  <SelectGroup key={s}>
                    <SelectLabel>{s}</SelectLabel>
                    {items.map(c => (
                      <SelectItem key={c.name} value={c.name}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                );
              })
          ) : (
            <div className="p-2 text-sm text-muted-foreground">No cities match.</div>
          )
        )}
      </SelectContent>
    </Select>
  );
}
