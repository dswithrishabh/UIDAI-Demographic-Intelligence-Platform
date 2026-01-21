"use client"

import { useState, useEffect } from "react"
import { MapPin, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { states, getDistricts } from "@/lib/india-data"

interface LocationSelectorProps {
  selectedState: string
  selectedDistrict: string
  onStateChange: (state: string) => void
  onDistrictChange: (district: string) => void
}

export function LocationSelector({
  selectedState,
  selectedDistrict,
  onStateChange,
  onDistrictChange,
}: LocationSelectorProps) {
  const [districts, setDistricts] = useState<string[]>([])
  const [isStateOpen, setIsStateOpen] = useState(false)
  const [isDistrictOpen, setIsDistrictOpen] = useState(false)

  useEffect(() => {
    if (selectedState) {
      setDistricts(getDistricts(selectedState))
      onDistrictChange("")
    } else {
      setDistricts([])
    }
  }, [selectedState, onDistrictChange])

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* State Selector */}
      <div className="relative">
        <label className="block text-sm font-medium text-muted-foreground mb-2">
          Select State
        </label>
        <button
          type="button"
          onClick={() => {
            setIsStateOpen(!isStateOpen)
            setIsDistrictOpen(false)
          }}


          
          className={cn(
            "w-full glass-card rounded-xl p-4 flex items-center justify-between",
            "border border-border hover:border-primary/50 transition-all duration-300",
            "text-left focus:outline-none focus:ring-2 focus:ring-primary/50",
            isStateOpen && "border-primary/50 ring-2 ring-primary/30"
          )}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-primary" />
            </div>
            <span className={cn(
              "font-medium",
              selectedState ? "text-foreground" : "text-muted-foreground"
            )}>
              {selectedState || "Choose a state"}
            </span>
          </div>
          <ChevronDown className={cn(
            "w-5 h-5 text-muted-foreground transition-transform duration-200",
            isStateOpen && "rotate-180"
          )} />
        </button>

        {isStateOpen && (
          <div className="absolute z-50 w-full mt-2 glass-card rounded-xl border border-border shadow-2xl max-h-64 overflow-y-auto">
            {states.map((state) => (
              <button
                key={state}
                type="button"
                onClick={() => {
                  onStateChange(state)
                  setIsStateOpen(false)
                }}
                className={cn(
                  "w-full px-4 py-3 text-left hover:bg-primary/10 transition-colors",
                  "first:rounded-t-xl last:rounded-b-xl",
                  selectedState === state && "bg-primary/20 text-primary"
                )}
              >
                {state}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* District Selector */}
      <div className="relative">
        <label className="block text-sm font-medium text-muted-foreground mb-2">
          Select District
        </label>
        <button
          type="button"
          onClick={() => {
            if (selectedState) {
              setIsDistrictOpen(!isDistrictOpen)
              setIsStateOpen(false)
            }
          }}
          disabled={!selectedState}
          className={cn(
            "w-full glass-card rounded-xl p-4 flex items-center justify-between",
            "border border-border transition-all duration-300",
            "text-left focus:outline-none focus:ring-2 focus:ring-primary/50",
            selectedState ? "hover:border-primary/50" : "opacity-50 cursor-not-allowed",
            isDistrictOpen && "border-primary/50 ring-2 ring-primary/30"
          )}
        >
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-10 h-10 rounded-lg flex items-center justify-center",
              selectedState ? "bg-primary/10" : "bg-muted/50"
            )}>
              <MapPin className={cn(
                "w-5 h-5",
                selectedState ? "text-primary" : "text-muted-foreground"
              )} />
            </div>
            <span className={cn(
              "font-medium",
              selectedDistrict ? "text-foreground" : "text-muted-foreground"
            )}>
              {selectedDistrict || (selectedState ? "Choose a district" : "Select state first")}
            </span>
          </div>
          <ChevronDown className={cn(
            "w-5 h-5 text-muted-foreground transition-transform duration-200",
            isDistrictOpen && "rotate-180"
          )} />
        </button>

        {isDistrictOpen && districts.length > 0 && (
          <div className="absolute z-50 w-full mt-2 glass-card rounded-xl border border-border shadow-2xl max-h-64 overflow-y-auto">
            {districts.map((district) => (
              <button
                key={district}
                type="button"
                onClick={() => {
                  onDistrictChange(district)
                  setIsDistrictOpen(false)
                }}
                className={cn(
                  "w-full px-4 py-3 text-left hover:bg-primary/10 transition-colors",
                  "first:rounded-t-xl last:rounded-b-xl",
                  selectedDistrict === district && "bg-primary/20 text-primary"
                )}
              >
                {district}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
