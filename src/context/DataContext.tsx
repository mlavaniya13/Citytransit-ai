import React, { createContext, useContext, useState, ReactNode } from "react";

export interface TransportRow {
  Route_ID: string;
  Passenger_Count: number;
  Date: string;
  Time: string;
  Day_of_Week: string;
  Location: string;
  Hour?: number;
  [key: string]: string | number | undefined;
}

export interface DataSummary {
  totalRows: number;
  columns: string[];
  missingValues: Record<string, number>;
  stats: Record<string, { min: number; max: number; mean: number; std: number }>;
  routes: string[];
  daysOfWeek: string[];
  locations: string[];
}

interface DataContextType {
  data: TransportRow[];
  setData: (d: TransportRow[]) => void;
  summary: DataSummary | null;
  setSummary: (s: DataSummary | null) => void;
  predictions: PredictionResult | null;
  setPredictions: (p: PredictionResult | null) => void;
  modelMetrics: ModelMetrics | null;
  setModelMetrics: (m: ModelMetrics | null) => void;
}

export interface PredictionResult {
  predictedDemand: number;
  route: string;
  hour: number;
  day: string;
  location: string;
  confidence: number;
}

export interface ModelMetrics {
  linearR2: number;
  rfR2: number;
  featureImportance: { feature: string; importance: number }[];
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const [data, setData] = useState<TransportRow[]>([]);
  const [summary, setSummary] = useState<DataSummary | null>(null);
  const [predictions, setPredictions] = useState<PredictionResult | null>(null);
  const [modelMetrics, setModelMetrics] = useState<ModelMetrics | null>(null);

  return (
    <DataContext.Provider value={{ data, setData, summary, setSummary, predictions, setPredictions, modelMetrics, setModelMetrics }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
};
