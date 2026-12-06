'use client';

import * as React from 'react';
import { Upload, X, File, Image, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FileUploadProps {
  accept?: string;
  maxSize?: number;
  multiple?: boolean;
  onFilesChange: (files: File[]) => void;
  value?: File[];
  onRemove?: (index: number) => void;
  disabled?: boolean;
  className?: string;
  label?: string;
  hint?: string;
  error?: string;
}

export function FileUpload({
  accept,
  maxSize = 10 * 1024 * 1024,
  multiple = false,
  onFilesChange,
  value = [],
  onRemove,
  disabled,
  className,
  label,
  hint,
  error,
}: FileUploadProps) {
  const [dragging, setDragging] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    if (file.size > maxSize) {
      return `O ficheiro "${file.name}" excede o tamanho máximo de ${Math.round(maxSize / 1024 / 1024)}MB`;
    }
    if (accept && !file.type.match(accept.replace('*', '.*'))) {
      return `O ficheiro "${file.name}" não é um tipo permitido`;
    }
    return null;
  };

  const handleFiles = (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const errors: string[] = [];
    const validFiles: File[] = [];

    for (const file of fileArray) {
      const error = validateFile(file);
      if (error) {
        errors.push(error);
      } else {
        validFiles.push(file);
      }
    }

    if (errors.length > 0) {
      // Show first error
      console.error(errors[0]);
    }

    if (validFiles.length > 0) {
      const newFiles = multiple ? [...value, ...validFiles] : validFiles;
      onFilesChange(newFiles);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    handleFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
  };

  const handleClick = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) handleFiles(e.target.files);
    e.target.value = '';
  };

  const handleRemove = (index: number) => {
    if (onRemove) {
      onRemove(index);
    } else {
      const newFiles = [...value];
      newFiles.splice(index, 1);
      onFilesChange(newFiles);
    }
  };

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label className="block text-body-sm font-medium text-foreground mb-1.5">
          {label}
        </label>
      )}
      <div
        className={cn(
          'relative flex flex-col items-center justify-center rounded-lg border-2 p-6 text-center transition-colors duration-150',
          'border-dashed',
          dragging && 'border-primary bg-primary/5',
          error && 'border-destructive bg-destructive/5',
          disabled && 'opacity-50 cursor-not-allowed',
          'border-border'
        )}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
        role="button"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
          }
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={disabled}
          aria-label="Carregar ficheiros"
        />
        <div className="flex flex-col items-center gap-3">
          {uploading ? (
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          ) : (
            <Upload className="h-8 w-8 text-muted-foreground" />
          )}
          <p className="text-body text-foreground">
            {dragging ? 'Largue os ficheiros aqui' : 'Clique ou arraste ficheiros para carregar'}
          </p>
          <p className="text-body-sm text-muted-foreground">
            {accept ? `Tipos permitidos: ${accept}` : 'Todos os tipos de ficheiro'}
            {maxSize && ` • Máx: ${Math.round(maxSize / 1024 / 1024)}MB`}
          </p>
        </div>
      </div>

      {value.length > 0 && (
        <div className="mt-4 space-y-2" role="list" aria-label="Ficheiros carregados">
          {value.map((file, index) => (
            <div
              key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
              className={cn(
                'flex items-center gap-3 rounded-lg border p-3',
                error && 'border-destructive bg-destructive/5',
                'border-border bg-card'
              )}
              role="listitem"
            >
              <div className="flex-shrink-0">
                {file.type.startsWith('image/') ? (
                  <Image className="h-5 w-5 text-primary" />
                ) : (
                  <File className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-body-sm font-medium text-foreground truncate">{file.name}</p>
                <p className="text-body-xs text-muted-foreground">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(index)}
                disabled={disabled || uploading}
                className="flex-shrink-0 p-1 rounded hover:bg-accent text-muted-foreground hover:text-destructive transition-colors"
                aria-label={`Remover ${file.name}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {hint && !error && (
        <p className="mt-1.5 text-body-sm text-muted-foreground">{hint}</p>
      )}
      {error && (
        <p className="mt-1.5 text-body-sm text-destructive" role="alert">{error}</p>
      )}
    </div>
  );
}