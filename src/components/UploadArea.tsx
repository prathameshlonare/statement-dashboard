import { useState, useRef } from 'react'
import { Upload } from 'lucide-react'

interface UploadAreaProps {
  onUpload: (file: File) => void
  loading: boolean
}

export function UploadArea({ onUpload, loading }: UploadAreaProps) {
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const isAllowedFile = (file: File) => {
    return file.type === 'application/pdf' || file.type === 'text/csv' || file.name.endsWith('.csv')
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file && isAllowedFile(file)) onUpload(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => setIsDragging(false)

  const handleClick = () => {
    inputRef.current?.click()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      inputRef.current?.click()
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) onUpload(file)
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Upload statement (PDF or CSV)"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={`
        group relative flex cursor-pointer flex-col items-center justify-center rounded-none
        p-10 transition-all duration-300 border
        ${isDragging
          ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.04)]'
          : 'border-border/60 bg-transparent hover:border-foreground/30 hover:bg-muted/20'}
        ${loading ? 'pointer-events-none opacity-50' : ''}
      `}
    >
      <div className={`
        mb-4 flex size-12 items-center justify-center rounded-none border border-border/30 bg-muted/30
        transition-all duration-300 group-hover:bg-[hsl(var(--primary)/0.06)]
        group-hover:border-[hsl(var(--primary)/0.15)]
        ${isDragging ? 'bg-[hsl(var(--primary)/0.08)] border-[hsl(var(--primary)/0.25)]' : ''}
      `}>
        <Upload className={`
          size-5 text-muted-foreground transition-all duration-300
          group-hover:text-[hsl(var(--primary))]
          ${isDragging ? 'text-[hsl(var(--primary))]' : ''}
        `} aria-hidden="true" />
      </div>

      <p className={`mb-1 text-base font-medium tracking-tight transition-colors ${loading ? 'text-muted-foreground' : 'text-foreground'}`}>
        {loading ? 'Parsing…' : 'Drop your statement here'}
      </p>
      <p className="text-xs text-muted-foreground/50">
        {loading ? 'Please wait…' : 'or click to browse'}
      </p>
      <p className="mt-2 text-[10px] text-muted-foreground/30 uppercase tracking-wider">Supports PDF &amp; CSV</p>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.csv"
        onChange={handleChange}
        className="hidden"
      />
    </div>
  )
}
