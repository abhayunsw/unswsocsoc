import { useState } from 'react'

/*
  Shared popup for events and team members: picture on one side, details on the other.
  The panel takes its size from the picture's own proportions, so the picture is never
  cropped and never has empty bars around it.

  Phone / tablet: stacked, picture full width, the whole panel scrolls.
  Desktop (lg):   side by side, the panel is exactly as tall as the picture and long
                  details scroll inside their own column.
*/
export default function MediaModal({ src, alt, label, fallback, ratio = 1, maxHeight = 560, onClose, children }) {
  const [ar, setAr] = useState(ratio)

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        style={{ '--ar': ar, '--mh': `${maxHeight}px` }}
        className="
          relative bg-[#080808] w-full h-full overflow-y-auto
          sm:h-auto sm:max-h-full sm:max-w-[560px]
          lg:w-auto lg:max-w-none lg:overflow-hidden lg:flex
        "
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="
            absolute top-4 right-4 z-20
            font-sans text-[10px] tracking-widest uppercase
            text-secondary/80 hover:text-secondary
            bg-black/80 border border-white/10 hover:border-secondary/30
            px-3 py-1.5 transition-all duration-200
          "
        >
          ✕
        </button>

        <div className="media-modal-picture">
          {src ? (
            <img
              src={src}
              alt={alt}
              onLoad={e => {
                const { naturalWidth: w, naturalHeight: h } = e.currentTarget
                if (w && h) setAr(w / h)
              }}
              className="block w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-shade2/40">
              <span className="font-serif text-8xl text-shade1/20 italic select-none">{fallback}</span>
            </div>
          )}
        </div>

        <div className="lg:relative lg:w-[420px] lg:flex-shrink-0">
          <div className="lg:absolute lg:inset-0 lg:overflow-y-auto">{children}</div>
        </div>
      </div>
    </div>
  )
}
