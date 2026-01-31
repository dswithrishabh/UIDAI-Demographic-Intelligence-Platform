"use client"

import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import { Upload, FileSpreadsheet, X, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button" 

interface FileUploadProps {
  onFileUpload: (file: File) => void
  uploadedFile: File | null
  onClearFile: () => void
}

export function FileUpload({ onFileUpload, uploadedFile, onClearFile }: FileUploadProps) {
  const [isDragActive, setIsDragActive] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileUpload(acceptedFiles[0])
    }
    setIsDragActive(false)
  }, [onFileUpload])

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv']
    },
    maxFiles: 1,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false)
  })

  if (uploadedFile) {
    return (
      <div className="glass-card rounded-2xl p-4 sm:p-6 border border-primary/30 fade-in-up">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground">{uploadedFile.name}</p>
              <p className="text-sm text-muted-foreground">
                {(uploadedFile.size / 1024).toFixed(2)} KB
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClearFile}
            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div
      {...getRootProps()}
      className={cn(
        "glass-card rounded-2xl p-6 sm:p-8 border-2 border-dashed cursor-pointer transition-all duration-300",
        "hover:border-primary/50 hover:bg-primary/5",
        isDragActive 
          ? "border-primary bg-primary/10 glow-cyan" 
          : "border-border"
      )}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center gap-4 text-center">
        <div className={cn(
          "w-16 h-16 rounded-2xl flex items-center justify-center transition-colors",
          isDragActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
        )}>
          {isDragActive ? (
            <FileSpreadsheet className="w-8 h-8" />
          ) : (
            <Upload className="w-8 h-8" />
          )}
        </div>
        <div>
          <p className="font-medium text-foreground">
            {isDragActive ? "Drop your CSV file here" : "Drag & drop your CSV file"}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            or click to browse from your computer
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <FileSpreadsheet className="w-4 h-4" />
          <span>Supports CSV files only</span>
        </div>
      </div>
    </div>
  )
}
