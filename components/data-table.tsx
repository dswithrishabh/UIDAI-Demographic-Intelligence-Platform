"use client"

import { cn } from "@/lib/utils"

interface DataTableProps {
  data: Record<string, unknown>[]
  maxRows?: number
}

export function DataTable({ data, maxRows = 50 }: DataTableProps) {
  if (!data || data.length === 0) return null

  const displayData = data.slice(0, maxRows)
  const columns = Object.keys(data[0])

  return (
    <div className="glass-card rounded-2xl overflow-hidden border border-border fade-in-up">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              {columns.map((column) => (
                <th
                  key={column}
                  className="px-3 sm:px-4 py-2 sm:py-3 text-left text-[10px] sm:text-xs font-semibold text-primary uppercase tracking-wider whitespace-nowrap"
                >
                  {column.replace(/_/g, ' ')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {displayData.map((row, rowIndex) => (
              <tr 
                key={rowIndex}
                className="hover:bg-primary/5 transition-colors"
                style={{ animationDelay: `${rowIndex * 20}ms` }}
              >
                {columns.map((column) => {
                  const value = row[column]
                  const strValue = String(value)
                  const isRiskStatus = column === 'Risk_Status'
                  const isHighRisk = isRiskStatus && strValue.includes('HIGH RISK')
                  const isNormal = isRiskStatus && strValue.includes('NORMAL')
                  const isPositiveChange = strValue.includes('%') && !strValue.startsWith('-')
                  const isNegativeChange = strValue.includes('%') && strValue.startsWith('-')
                  
                  return (
                    <td
                      key={column}
                      className={cn(
                        "px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm whitespace-nowrap",
                        isHighRisk && "font-semibold",
                        isNormal && "font-semibold",
                        !isRiskStatus && "text-foreground"
                      )}
                    >
                      {isHighRisk ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-destructive/20 text-destructive text-xs font-semibold">
                          <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
                          HIGH RISK
                        </span>
                      ) : isNormal ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-semibold">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          NORMAL
                        </span>
                      ) : isPositiveChange ? (
                        <span className="text-emerald-400">{strValue}</span>
                      ) : isNegativeChange ? (
                        <span className="text-destructive">{strValue}</span>
                      ) : typeof value === 'number' ? (
                        value.toLocaleString(undefined, { maximumFractionDigits: 2 })
                      ) : (
                        strValue || '-'
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length > maxRows && (
        <div className="px-4 py-3 border-t border-border bg-secondary/20 text-center">
          <p className="text-sm text-muted-foreground">
            Showing {maxRows} of {data.length} rows
          </p>
        </div>
      )}
    </div>
  )
}
