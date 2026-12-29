import { useEffect, useRef, useState } from 'react';
import { ArrowsInIcon } from '@phosphor-icons/react/dist/ssr/ArrowsIn';
import { ArrowsOutIcon } from '@phosphor-icons/react/dist/ssr/ArrowsOut';
import { CaretLeftIcon } from '@phosphor-icons/react/dist/ssr/CaretLeft';
import { CaretRightIcon } from '@phosphor-icons/react/dist/ssr/CaretRight';
import { PlayIcon } from '@phosphor-icons/react/dist/ssr/Play';
import { XIcon } from '@phosphor-icons/react/dist/ssr/X';
import { withBase } from '@utils/url';

export interface LightboxItem {
  /** Image, or a `.mp4` / `.webm` clip */
  src: string;
  alt: string;
  caption?: string;
  meta?: string;
  /** Still of a clip, for the film strip and while it loads */
  poster?: string;
}

export interface LightboxAction {
  label: string;
  href: string;
  external?: boolean;
}

interface LightboxProps {
  items: LightboxItem[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  /** Heading of the viewer, e.g. the name of the plugin. Defaults to the current item. */
  title?: string;
  /** Links next to the caption, e.g. "Read the docs" */
  actions?: LightboxAction[];
  /** Cover the whole screen at once. Leaving fullscreen then closes the viewer too. */
  startFullscreen?: boolean;
}

const isVideo = (src: string) => /\.(mp4|webm)$/i.test(src);

/**
 * Fullscreen media viewer shared by every media block. Mount it to open it.
 * A native modal <dialog> provides the top layer, focus trap, focus return and Esc. The shell
 * inside it is what goes fullscreen: browsers refuse to do that with a <dialog> itself.
 */
export default function Lightbox({
  items,
  index,
  onIndexChange,
  onClose,
  title,
  actions = [],
  startFullscreen = false,
}: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const [actualSize, setActualSize] = useState(false);
  const [full, setFull] = useState(false);
  const [canFull, setCanFull] = useState(false);
  const item = items[index];
  const many = items.length > 1;
  const video = isVideo(item.src);

  useEffect(() => {
    const dialog = dialogRef.current;
    const shell = shellRef.current;
    if (!dialog || !shell) return;
    const opener = document.activeElement;
    if (!dialog.open) dialog.showModal();
    setCanFull(document.fullscreenEnabled);

    let wasFull = false;
    const sync = () => {
      const now = document.fullscreenElement === shell;
      setFull(now);
      // Esc leaves fullscreen first: when that is how the viewer opened, one press is enough
      if (wasFull && !now && startFullscreen) dialog.close();
      wasFull = now;
    };
    document.addEventListener('fullscreenchange', sync);
    // Refused without a click, on iPhones and in some embedded pages: the viewer still fills the window
    if (startFullscreen && !document.fullscreenElement) shell.requestFullscreen?.().catch(() => {});
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      if (document.fullscreenElement === shell) document.exitFullscreen().catch(() => {});
      // The dialog gives the focus back by itself, except when it closes while fullscreen
      setTimeout(() => {
        if (document.activeElement === document.body && opener instanceof HTMLElement) {
          opener.focus({ preventScroll: true });
        }
      });
    };
  }, [startFullscreen]);

  useEffect(() => setActualSize(false), [index]);

  const step = (delta: number) => onIndexChange((index + delta + items.length) % items.length);

  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else shellRef.current?.requestFullscreen?.().catch(() => {});
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    // The controls of a video use the arrow keys themselves
    if (event.target instanceof HTMLVideoElement || event.ctrlKey || event.metaKey || event.altKey) return;
    if (many && event.key === 'ArrowRight') step(1);
    else if (many && event.key === 'ArrowLeft') step(-1);
    else if (event.key === '1' && !video) setActualSize(true);
    else if (event.key === '0') setActualSize(false);
    else if (event.key.toLowerCase() === 'f' && canFull) toggleFull();
  };

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-label={title ?? item.alt}
      data-lenis-prevent
      data-pagefind-ignore
      onClose={onClose}
      onKeyDown={onKeyDown}
      // The viewer is mounted inside the card that opened it, which may react to clicks itself
      onClick={(event) => event.stopPropagation()}
    >
      <div ref={shellRef} className="lightbox-shell">
        <div className="lightbox-bar">
          <div className="lightbox-info">
            <strong>{title ?? item.alt}</strong>
            {many && (
              <span className="lightbox-count">
                {index + 1} / {items.length}
              </span>
            )}
            {item.meta && <span>{item.meta}</span>}
          </div>
          <div className="lightbox-tools">
            {!video && (
              <button type="button" aria-pressed={actualSize} onClick={() => setActualSize((value) => !value)}>
                {actualSize ? 'Fit screen' : 'Actual size'}
              </button>
            )}
            {canFull && (
              <button type="button" onClick={toggleFull} aria-label={full ? 'Exit full screen' : 'Full screen'}>
                {full ? <ArrowsInIcon size="0.9375rem" /> : <ArrowsOutIcon size="0.9375rem" />}
                <span>{full ? 'Exit full screen' : 'Full screen'}</span>
              </button>
            )}
            <button type="button" onClick={() => dialogRef.current?.close()}>
              <XIcon size="0.9375rem" />
              Close
            </button>
          </div>
        </div>

        <div className="lightbox-stage" data-actual={actualSize || undefined}>
          {video ? (
            <video
              key={item.src}
              src={withBase(item.src)}
              poster={item.poster ? withBase(item.poster) : undefined}
              aria-label={item.alt}
              controls
              autoPlay
              loop
              muted
              playsInline
            />
          ) : (
            <img
              key={item.src}
              src={withBase(item.src)}
              alt={item.alt}
              onClick={() => setActualSize((value) => !value)}
            />
          )}
        </div>

        {many && (
          <>
            <button type="button" className="lightbox-nav" data-dir="prev" aria-label="Previous" onClick={() => step(-1)}>
              <CaretLeftIcon size="1.375rem" />
            </button>
            <button type="button" className="lightbox-nav" data-dir="next" aria-label="Next" onClick={() => step(1)}>
              <CaretRightIcon size="1.375rem" />
            </button>
          </>
        )}

        <div className="lightbox-foot">
          <p aria-live="polite">{item.caption ?? item.alt}</p>
          {many && (
            <div className="lightbox-film">
              {items.map((thumb, idx) => (
                <button
                  key={`${thumb.src}-${idx}`}
                  type="button"
                  aria-label={`Show ${thumb.alt}`}
                  aria-current={idx === index || undefined}
                  onClick={() => onIndexChange(idx)}
                >
                  <img src={withBase(thumb.poster ?? thumb.src)} alt="" loading="lazy" />
                  {isVideo(thumb.src) && <PlayIcon size="0.875rem" weight="fill" aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
          {actions.length > 0 && (
            <div className="lightbox-actions">
              {actions.map((action, idx) => (
                <a
                  key={action.href}
                  href={withBase(action.href)}
                  className={idx === 0 ? 'btn btn-primary' : 'btn btn-secondary'}
                  target={action.external ? '_blank' : undefined}
                  rel={action.external ? 'noopener noreferrer' : undefined}
                >
                  {action.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
