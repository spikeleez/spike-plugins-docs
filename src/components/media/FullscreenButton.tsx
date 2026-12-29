import { useState } from 'react';
import { ArrowsOutSimpleIcon } from '@phosphor-icons/react/dist/ssr/ArrowsOutSimple';
import Lightbox, { type LightboxAction, type LightboxItem } from './Lightbox';

export interface FullscreenButtonProps {
  items: LightboxItem[];
  title: string;
  actions?: LightboxAction[];
}

/** Puts a card in full screen: its cover, captures and clips, with its links at hand. */
export default function FullscreenButton({ items, title, actions }: FullscreenButtonProps) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  if (items.length === 0) return null;

  return (
    <>
      <button
        type="button"
        className="expand-btn"
        aria-label={`View ${title} in full screen`}
        onClick={() => {
          setIndex(0);
          setOpen(true);
        }}
      >
        <ArrowsOutSimpleIcon size="1rem" aria-hidden="true" />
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
