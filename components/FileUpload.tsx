"use client"

import type React from "react"
import { useState, useRef } from "react"
import { Button } from "../components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog"
import { Upload, CheckCircle, AlertCircle } from "lucide-react"
import type { UploadProgress } from "../types/filesystem"

interface FileUploadProps {
  onUpload: (files: FileList) => Promise<void>
  onClose: () => void
}

export function FileUpload({ onUpload, onClose }: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)

    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleUpload(files)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleUpload(files)
    }
  }

  const handleUpload = async (files: FileList) => {
    setIsUploading(true)

    // Initialize progress tracking
    const initialProgress: UploadProgress[] = Array.from(files).map((file) => ({
      fileName: file.name,
      progress: 0,
      status: "uploading",
    }))
    setUploadProgress(initialProgress)

    try {
      // Simulate upload progress
      for (let i = 0; i < files.length; i++) {
        const file = files[i]

        // Simulate progress updates
        for (let progress = 0; progress <= 100; progress += 20) {
          await new Promise((resolve) => setTimeout(resolve, 100))

          setUploadProgress((prev) => prev.map((item, index) => (index === i ? { ...item, progress } : item)))
        }

        // Mark as completed
        setUploadProgress((prev) => prev.map((item, index) => (index === i ? { ...item, status: "completed" } : item)))
      }

      // Actually upload the files
      await onUpload(files)

      // Close modal after a brief delay
      setTimeout(() => {
        onClose()
      }, 1000)
    } catch (error) {
      console.error("Upload failed:", error)
      setUploadProgress((prev) => prev.map((item) => ({ ...item, status: "error" })))
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Upload Files</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Upload Area */}
          <div
            className={`
              border-2 border-dashed rounded-lg p-8 text-center transition-colors
              ${isDragOver ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400"}
            `}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">Drag and drop files here, or</p>
            <Button variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
              Choose Files
            </Button>
          </div>

          {/* Upload Progress */}
          {uploadProgress.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Upload Progress</h4>
              {uploadProgress.map((item, index) => (
                <div key={index} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="truncate flex-1">{item.fileName}</span>
                    <div className="flex items-center gap-2">
                      {item.status === "completed" && <CheckCircle className="h-4 w-4 text-green-500" />}
                      {item.status === "error" && <AlertCircle className="h-4 w-4 text-red-500" />}
                      <span className="text-xs text-gray-500">{item.progress}%</span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        item.status === "completed"
                          ? "bg-green-500"
                          : item.status === "error"
                            ? "bg-red-500"
                            : "bg-blue-500"
                      }`}
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <input ref={fileInputRef} type="file" multiple className="hidden" onChange={handleFileSelect} />
      </DialogContent>
    </Dialog>
  )
}
