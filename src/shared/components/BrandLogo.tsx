import { type ChangeEvent, type MouseEvent, useRef, useState } from 'react';

const LOGO_STORAGE_KEY = 'smart_pole_brand_logo';
const DEFAULT_LOGO = '/logo.png';

function getInitialLogo(): string {
  try {
    return localStorage.getItem(LOGO_STORAGE_KEY) || DEFAULT_LOGO;
  } catch {
    return DEFAULT_LOGO;
  }
}

export default function BrandLogo() {
  const [logoSrc, setLogoSrc] = useState<string>(getInitialLogo);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleMarkClick(event: MouseEvent<HTMLSpanElement>) {
    event.preventDefault();
    event.stopPropagation();
    inputRef.current?.click();
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoSrc(reader.result);
        try {
          localStorage.setItem(LOGO_STORAGE_KEY, reader.result);
        } catch {
          // Ignore storage quota errors
        }
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  }

  return (
    <span
      className="brand-mark has-image"
      onClick={handleMarkClick}
      title="Click to upload a new logo image"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          inputRef.current?.click();
        }
      }}
    >
      <img src={logoSrc} alt="ESAA Logo" className="brand-logo-img" />
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only-file"
        onChange={handleFileChange}
        aria-label="Upload logo image"
      />
    </span>
  );
}
