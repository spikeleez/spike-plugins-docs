import { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import Lightbox, { type LightboxAction, type LightboxItem } from './Lightbox';

export interface FullscreenButtonProps {
  items: LightboxItem[];
  title: string;
  actions?: LightboxAction[];
  /** The whole positioned parent opens the viewer, not only the button */
  cover?: boolean;
}

/** Puts a card in full screen: its cover, captures and clips, with its links at hand. */
export default function FullscreenButton({ items, title, actions, cover = false }: FullscreenButtonProps) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  if (items.length === 0) return null;

  return (
    <>
      <button
        type="button"
        className="expand-btn"
        data-cover={cover ? '' : undefined}
        aria-label={`View ${title} in full screen`}
        onClick={() => {
          setIndex(0);
          setOpen(true);
        }}
      >
        <Maximize2 size="0.875rem" aria-hidden="true" />
        <span>Full screen</span>
      </button>
      {open && (
        <Lightbox
          items={items}
          index={index}
          onIndexChange={setIndex}
          onClose={() => setOpen(false)}
          title={title}
          actions={actions}
          startFullscreen
        />
      )}
    </>
  );
}
