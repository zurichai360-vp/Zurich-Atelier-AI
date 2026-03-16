import React, { useRef } from 'react';
import { Upload, X, ImageIcon } from 'lucide-react';
import { cn } from '../lib/utils';

interface ImageUploaderProps {
  label: string;
  value: string | null;
  onChange: (base64: string | null) => void;
  className?: string;
}

export function ImageUploader({ label, value, onChange, className }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{label}</label>
      <div 
        onClick={() => !value && inputRef.current?.click()}
        className={cn(
          "relative group cursor-pointer border-2 border-dashed rounded-xl transition-all duration-200 flex flex-col items-center justify-center aspect-square overflow-hidden bg-zinc-50/50",
          value ? "border-zinc-200" : "border-zinc-200 hover:border-zinc-400 hover:bg-zinc-50",
          !value && "p-4"
        )}
      >
        {value ? (
          <>
            <img src={value} alt={label} className="w-full h-full object-cover" />
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onChange(null);
              }}
              className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="w-4 h-4 text-zinc-600" />
            </button>
          </>
        ) : (
          <>
            <div className="p-3 bg-white rounded-full shadow-sm mb-3 group-hover:scale-110 transition-transform">
              <Upload className="w-5 h-5 text-zinc-400" />
            </div>
            <p className="text-xs text-zinc-400 font-medium text-center">Click to upload<br/>{label}</p>
          </>
        )}
        <input 
          ref={inputRef}
          type="file" 
          accept="image/*" 
          className="hidden" 
          onChange={handleFileChange} 
        />
      </div>
    </div>
  );
}
