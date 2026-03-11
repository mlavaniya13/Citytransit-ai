import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Papa from "papaparse";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useData, TransportRow } from "@/context/DataContext";
import { computeSummary, generateSampleData } from "@/lib/ml-engine";
import { Upload, FileSpreadsheet, AlertTriangle, CheckCircle, Database, ArrowRight } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const UploadPage = () => {
  const { setData, setSummary } = useData();
  const navigate = useNavigate();
  const [uploadedData, setUploadedData] = useState<TransportRow[]>([]);
  const [localSummary, setLocalSummary] = useState<ReturnType<typeof computeSummary> | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processData = useCallback((rows: TransportRow[]) => {
    // Add Hour column
    const processed = rows.map(r => ({
      ...r,
      Passenger_Count: Number(r.Passenger_Count) || 0,
      Hour: r.Hour ?? parseInt(r.Time?.split(":")[0] || "0"),
    }));
    setUploadedData(processed);
    const summary = computeSummary(processed);
    setLocalSummary(summary);
    toast.success(`Dataset loaded: ${processed.length} records`);
  }, []);

  const handleFile = (file: File) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => processData(result.data as TransportRow[]),
      error: () => toast.error("Failed to parse CSV"),
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file?.name.endsWith(".csv")) handleFile(file);
    else toast.error("Please upload a CSV file");
  };

  const handleSampleData = () => {
    const sample = generateSampleData();
    processData(sample);
  };

  const proceedToAnalysis = () => {
    setData(uploadedData);
    setSummary(localSummary);
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-background p-6 lg:p-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-display mb-2">Upload Dataset</h1>
          <p className="text-muted-foreground">Upload your public transport CSV data or use sample data to explore the system.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Upload Zone */}
          <Card className="card-shadow">
            <CardContent className="p-6">
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer ${isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
                onClick={() => document.getElementById("csv-upload")?.click()}
              >
                <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="font-medium mb-1">Drop your CSV file here</p>
                <p className="text-sm text-muted-foreground mb-4">or click to browse</p>
                <p className="text-xs text-muted-foreground">Expected columns: Route_ID, Passenger_Count, Date, Time, Day_of_Week, Location</p>
              </div>
              <input id="csv-upload" type="file" accept=".csv" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
              <div className="mt-4 flex justify-center">
                <Button variant="outline" onClick={handleSampleData}>
                  <Database className="mr-2 h-4 w-4" /> Load Sample Data (500 records)
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Summary Stats */}
          {localSummary && (
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-display">
                  <FileSpreadsheet className="h-5 w-5 text-primary" /> Data Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">Total Records</p>
                    <p className="text-2xl font-bold font-display">{localSummary.totalRows}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">Columns</p>
                    <p className="text-2xl font-bold font-display">{localSummary.columns.length}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">Routes</p>
                    <p className="text-2xl font-bold font-display">{localSummary.routes.length}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">Locations</p>
                    <p className="text-2xl font-bold font-display">{localSummary.locations.length}</p>
                  </div>
                </div>

                {/* Missing Values */}
                <div>
                  <p className="text-sm font-medium mb-2">Missing Values</p>
                  <div className="space-y-1">
                    {Object.entries(localSummary.missingValues).map(([col, count]) => (
                      <div key={col} className="flex items-center justify-between text-sm">
                        <span>{col}</span>
                        {count > 0 ? (
                          <Badge variant="destructive" className="text-xs"><AlertTriangle className="h-3 w-3 mr-1" />{count}</Badge>
                        ) : (
                          <Badge variant="secondary" className="text-xs bg-success/10 text-success"><CheckCircle className="h-3 w-3 mr-1" />0</Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Numeric Stats */}
                {Object.entries(localSummary.stats).map(([col, s]) => (
                  <div key={col} className="p-3 rounded-lg bg-muted">
                    <p className="text-sm font-medium mb-1">{col}</p>
                    <div className="grid grid-cols-4 gap-2 text-xs text-muted-foreground">
                      <div>Min: <span className="font-medium text-foreground">{s.min.toFixed(0)}</span></div>
                      <div>Max: <span className="font-medium text-foreground">{s.max.toFixed(0)}</span></div>
                      <div>Mean: <span className="font-medium text-foreground">{s.mean.toFixed(1)}</span></div>
                      <div>Std: <span className="font-medium text-foreground">{s.std.toFixed(1)}</span></div>
                    </div>
                  </div>
                ))}

                <Button onClick={proceedToAnalysis} className="w-full">
                  Proceed to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Data Preview */}
        {uploadedData.length > 0 && (
          <Card className="card-shadow">
            <CardHeader>
              <CardTitle className="font-display">Data Preview (first 20 rows)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {["Route_ID", "Passenger_Count", "Date", "Time", "Day_of_Week", "Location"].map(col => (
                        <TableHead key={col}>{col}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {uploadedData.slice(0, 20).map((row, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-mono text-sm">{row.Route_ID}</TableCell>
                        <TableCell>{row.Passenger_Count}</TableCell>
                        <TableCell>{row.Date}</TableCell>
                        <TableCell>{row.Time}</TableCell>
                        <TableCell>{row.Day_of_Week}</TableCell>
                        <TableCell>{row.Location}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>
    </div>
  );
};

export default UploadPage;
