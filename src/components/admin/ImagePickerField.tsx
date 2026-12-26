import { useState, type ChangeEvent } from 'react';
import { Upload } from 'lucide-react';
import { STORE_ASSET_LIBRARY } from '../../lib/format';
import { adminFetch } from './adminApi';
import { SafeImage } from '../SafeImage';

interface ImagePickerFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
}

export function ImagePickerField({ label, value, onChange }: ImagePickerFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Please select a PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError('Image must be smaller than 3 MB.');
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await adminFetch<{ url: string }>('/api/admin/uploads', {
          method: 'POST',
          body: JSON.stringify({ dataUrl: String(reader.result) }),
        });
        onChange(res.url);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Upload failed');
      } finally {
        setUploading(false);
        e.target.value = '';
      }
    };
    reader.onerror = () => {
      setError('Could not read file');
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-[#A5A19A]">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="w-24 h-20 rounded-sm overflow-hidden bg-[#101010] border border-[#F6F0E5]/12 shrink-0">
          <SafeImage src={value} alt={label} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 w-full space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/assets/aistudio/... or https://..."
            className="w-full h-9 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5] focus:border-[#C9A45C] focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#101010] bg-[#C9A45C] hover:bg-[#E5C98A] rounded-sm cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'Uploading...' : 'Upload Image'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFile}
                disabled={uploading}
                className="sr-only"
              />
            </label>
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) onChange(e.target.value);
              }}
              aria-label={`Choose ${label} from store photos`}
              className="h-8 px-2.5 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-xs text-[#F6F0E5] focus:border-[#C9A45C] focus:outline-none"
            >
              <option value="">Choose store photo...</option>
              {STORE_ASSET_LIBRARY.map((asset) => (
                <option key={asset.url} value={asset.url}>
                  {asset.label}
                </option>
              ))}
            </select>
          </div>
          {error && <p className="text-xs text-[#F2A6A6]">{error}</p>}
        </div>
      </div>
    </div>
  );
}
