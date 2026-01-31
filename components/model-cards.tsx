"use client"

import { useState } from "react"
import { FileUpload } from "@/components/file-upload"
import { LocationSelector } from "@/components/location-selector"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { 
  TrendingUp, 
  AlertTriangle, 
  Target, 
  Loader2,
  Sparkles,
  CheckCircle2,
  FileSpreadsheet,
  MapPin
} from "lucide-react"
import { cn } from "@/lib/utils"

interface ModelCardProps {
  modelId: string
}

type InputMode = "csv" | "location"

// Simulated prediction functions for CSV
function simulateAgeForecast(data: Record<string, unknown>[]) {
  return data.map(row => ({
    ...row,
    Next_Month_Prediction: Math.floor(Math.random() * 10000) + 1000
  }))
}

function simulateRiskDetection(data: Record<string, unknown>[]) {
  return data.map(row => ({
    ...row,
    Risk_Score: (Math.random() * 2 - 1).toFixed(3),
    Risk_Status: Math.random() > 0.7 ? "HIGH RISK" : "NORMAL"
  }))
}

function simulateLifeEvent(data: Record<string, unknown>[]) {
  const events = ["Birth", "Marriage", "Migration", "Death", "Address Change"]
  return data.map(row => ({
    ...row,
    Predicted_Event: events[Math.floor(Math.random() * events.length)],
    Confidence: (Math.random() * 0.4 + 0.6).toFixed(3)
  }))
}

// Simulated prediction functions for Location-based
function generateLocationAgeForecast(state: string, district: string) {
  const ageGroups = ["0-14", "15-24", "25-34", "35-44", "45-54", "55-64", "65+"]
  return ageGroups.map(age => ({
    State: state,
    District: district,
    Age_Group: age,
    Current_Population: Math.floor(Math.random() * 500000) + 100000,
    Next_Month_Prediction: Math.floor(Math.random() * 510000) + 100000,
    Growth_Rate: (Math.random() * 5 - 2).toFixed(2) + "%"
  }))
}

function generateLocationRiskDetection(state: string, district: string) {
  const categories = ["Birth Rate Anomaly", "Migration Pattern", "Death Rate", "Duplicate Detection", "Address Mismatch"]
  return categories.map(category => ({
    State: state,
    District: district,
    Risk_Category: category,
    Risk_Score: (Math.random() * 2 - 1).toFixed(3),
    Risk_Status: Math.random() > 0.7 ? "HIGH RISK" : "NORMAL",
    Affected_Records: Math.floor(Math.random() * 5000) + 100
  }))
}

function generateLocationLifeEvent(state: string, district: string) {
  const events = ["Birth", "Marriage", "Migration", "Death", "Address Change"]
  return events.map(event => ({
    State: state,
    District: district,
    Event_Type: event,
    Predicted_Count: Math.floor(Math.random() * 10000) + 500,
    Confidence: (Math.random() * 0.4 + 0.6).toFixed(3),
    YoY_Change: (Math.random() * 20 - 10).toFixed(1) + "%"
  }))
}

function parseCSV(text: string): Record<string, unknown>[] {
  const lines = text.trim().split('\n')
  if (lines.length < 2) return []
  
  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))
  
  return lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.trim().replace(/"/g, ''))
    const row: Record<string, unknown> = {}
    headers.forEach((header, i) => {
      const val = values[i]
      row[header] = isNaN(Number(val)) ? val : Number(val)
    })
    return row
  })
}

const modelConfig = {
  "age-forecast": {
    title: "Age-wise Next Month Forecast",
    subtitle: "Predict demographic trends for the upcoming month",
    icon: TrendingUp,
    color: "cyan",
    processCSV: simulateAgeForecast,
    processLocation: generateLocationAgeForecast
  },
  "early-warning": {
    title: "Demographic Risk Detection",
    subtitle: "Identify high-risk patterns and anomalies",
    icon: AlertTriangle,
    color: "amber",
    processCSV: simulateRiskDetection,
    processLocation: generateLocationRiskDetection
  },
  "life-event": {
    title: "Life Event Classification",
    subtitle: "Predict major life events from demographic data",
    icon: Target,
    color: "emerald",
    processCSV: simulateLifeEvent,
    processLocation: generateLocationLifeEvent
  }
}

export function ModelCard({ modelId }: ModelCardProps) {
  const [inputMode, setInputMode] = useState<InputMode>("csv")
  const [file, setFile] = useState<File | null>(null)
  const [selectedState, setSelectedState] = useState("")
  const [selectedDistrict, setSelectedDistrict] = useState("")
  const [data, setData] = useState<Record<string, unknown>[] | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isComplete, setIsComplete] = useState(false)

  const config = modelConfig[modelId as keyof typeof modelConfig]
  const Icon = config.icon

  const handleFileUpload = async (uploadedFile: File) => {
    setFile(uploadedFile)
    setData(null)
    setIsComplete(false)
  }

  const handleClearFile = () => {
    setFile(null)
    setData(null)
    setIsComplete(false)
  }

  const handleModeChange = (mode: InputMode) => {
    setInputMode(mode)
    setData(null)
    setIsComplete(false)
    setFile(null)
    setSelectedState("")
    setSelectedDistrict("")
  }

  const canProcess = inputMode === "csv" ? !!file : (!!selectedState && !!selectedDistrict)

  const handleProcess = async () => {
    if (!canProcess) return

    setIsProcessing(true)
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    if (inputMode === "csv" && file) {
      // Read and parse CSV
      const text = await file.text()
      const parsedData = parseCSV(text)
      const processedData = config.processCSV(parsedData)
      setData(processedData)
    } else if (inputMode === "location" && selectedState && selectedDistrict) {
      // Generate location-based predictions
      const processedData = config.processLocation(selectedState, selectedDistrict)
      setData(processedData)
    }
    
    setIsProcessing(false)
    setIsComplete(true)
  }

  return (
    <div className="space-y-6 fade-in-up">
      {/* Header */}
      <div className="glass-card rounded-2xl p-4 sm:p-6 border border-border">
        <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
          <div className="relative">
            <div className={cn(
              "w-14 h-14 rounded-2xl flex items-center justify-center",
              config.color === "cyan" && "bg-cyan-500/20 text-cyan-400",
              config.color === "amber" && "bg-amber-500/20 text-amber-400",
              config.color === "emerald" && "bg-emerald-500/20 text-emerald-400"
            )}>
              <Icon className="w-7 h-7" />
            </div>
            <div className={cn(
              "absolute -inset-1 rounded-2xl blur-lg opacity-50 pulse-ring",
              config.color === "cyan" && "bg-cyan-500/20",
              config.color === "amber" && "bg-amber-500/20",
              config.color === "emerald" && "bg-emerald-500/20"
            )} />
          </div>
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">{config.title}</h2>
            <p className="text-sm sm:text-base text-muted-foreground mt-1">{config.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Input Mode Toggle */}
      <div className="glass-card rounded-2xl p-2 border border-border">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleModeChange("csv")}
            className={cn(
              "flex items-center justify-center gap-3 p-4 rounded-xl transition-all duration-300",
              inputMode === "csv" 
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25" 
                : "hover:bg-muted/50 text-muted-foreground"
            )}
          >
            <FileSpreadsheet className="w-5 h-5" />
            <span className="font-medium">Upload CSV</span>
          </button>
          <button
            type="button"
            onClick={() => handleModeChange("location")}
            className={cn(
              "flex items-center justify-center gap-3 p-4 rounded-xl transition-all duration-300",
              inputMode === "location" 
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25" 
                : "hover:bg-muted/50 text-muted-foreground"
            )}
          >
            <MapPin className="w-5 h-5" />
            <span className="font-medium">Select Location</span>
          </button>
        </div>
      </div>

      {/* Input Section based on mode */}
      {inputMode === "csv" ? (
        <FileUpload 
          onFileUpload={handleFileUpload}
          uploadedFile={file}
          onClearFile={handleClearFile}
        />
      ) : (
        <div className="glass-card rounded-2xl p-4 sm:p-6 border border-border">
          <LocationSelector
            selectedState={selectedState}
            selectedDistrict={selectedDistrict}
            onStateChange={setSelectedState}
            onDistrictChange={setSelectedDistrict}
          />
        </div>
      )}

      {/* Process Button */}
      {canProcess && !data && (
        <Button
          onClick={handleProcess}
          disabled={isProcessing}
          className={cn(
            "w-full h-14 text-lg font-semibold rounded-xl transition-all",
            "bg-primary hover:bg-primary/90 text-primary-foreground",
            isProcessing && "opacity-80"
          )}
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Generating Predictions...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 mr-2" />
              Generate Predictions
            </>
          )}
        </Button>
      )}

      {/* Success Message */}
      {isComplete && (
        <div className="glass-card rounded-xl p-4 border border-emerald-500/30 bg-emerald-500/10 flex items-center gap-3 fade-in-up">
          <CheckCircle2 className="w-6 h-6 text-emerald-400" />
          <div className="flex flex-col">
            <span className="font-medium text-emerald-400">Prediction Generated Successfully!</span>
            {inputMode === "location" && (
              <span className="text-sm text-emerald-400/70">
                {selectedState} - {selectedDistrict}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Results Table */}
      {data && <DataTable data={data} />}
    </div>
  )
}
