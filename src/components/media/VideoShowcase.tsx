import { useEffect, useRef, useState } from 'react';
import { ArrowsOutSimpleIcon } from '@phosphor-icons/react/dist/ssr/ArrowsOutSimple';
import { PauseIcon } from '@phosphor-icons/react/dist/ssr/Pause';
import { PlayIcon } from '@phosphor-icons/react/dist/ssr/Play';
import { withBase } from '@utils/url';
import Lightbox from './Lightbox';

export interface VideoShowcaseProps {
  /** Local MP4 / WebM path inside `public/` (e.g. `/media/demo.mp4`) */
  src?: string;
  /** Optional YouTube video ID (loaded via privacy-enhanced youtube-nocookie facade) */
  youtubeId?: string;
  /** Optional Vimeo video ID (loaded on click via facade) */
  vimeoId?: string;
  /** Poster image shown before playback */
  poster?: string;
  title: string;
  caption?: string;
  windowTitle?: string;
  /** Ideal for short muted UE viewport loops replacing heavy GIFs */
  ambientLoop?: boolean;
}

/**
 * High-performance video showcase supporting:
 * 1. Local MP4/WebM files (auto-pauses when scrolled out of viewport).
 * 2. Privacy-enhanced YouTube / Vimeo click-to-load facades (zero third-party JS until play).
 */
export default function VideoShowcase({
  src,
  youtubeId,
  vimeoId,
  poster,
  title,
  caption,
  windowTitle,
  ambientLoop = false,
}: VideoShowcaseProps) {
  const [activated, setActivated] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  /** Reader pressed pause: scrolling back must not restart the loop */
  const userPaused = useRef(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const resolvedSrc = src ? withBase(src) : undefined;
  // No automatic YouTube thumbnail: fetching it would contact Google before the click
  const resolvedPoster = poster ? withBase(poster) : undefined;

  // Auto-pause local video when out of view to save GPU/battery
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !resolvedSrc) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // React does not serialize `muted`, and browsers block unmuted autoplay
    if (ambientLoop) video.muted = true;
    userPaused.current = reducedMotion;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        if (!visible && !video.paused) {
          video.pause();
        } else if (visible && ambientLoop && !userPaused.current) {
          video.play().catch(() => {});
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [resolvedSrc, ambientLoop]);

  const embedUrl = youtubeId
    ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?autoplay=1&rel=0`
    : vimeoId
      ? `https://player.vimeo.com/video/${encodeURIComponent(vimeoId)}?autoplay=1&dnt=1`
      : undefined;

  const toggleLoop = () => {
    const video = videoRef.current;
    if (!video) return;
    userPaused.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <figure className="frame kit-block">
      {windowTitle && (
        <div className="frame-head">
          <span className="frame-title">{windowTitle}</span>
          <span className="frame-note">{youtubeId ? 'YouTube' : vimeoId ? 'Vimeo' : 'Video'}</span>
        </div>
      )}

      <div className="video">
        {resolvedSrc ? (
          <>
          <video
            ref={videoRef}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            src={resolvedSrc}
            poster={resolvedPoster}
            controls={!ambientLoop}
            muted={ambientLoop}
            loop={ambientLoop}
            playsInline
            preload="metadata"
            aria-label={title}
          />
          {/* A video with controls brings its own fullscreen button */}
          {ambientLoop && (
            <div className="video-tools">
              <button
                type="button"
                className="video-toggle"
                onClick={toggleLoop}
                aria-label={playing ? 'Pause loop' : 'Play loop'}
              >
                {playing ? <PauseIcon size="0.9375rem" /> : <PlayIcon size="0.9375rem" />}
              </button>
              <button
                type="button"
                className="video-toggle"
                onClick={() => {
                  videoRef.current?.pause();
                  setZoomed(true);
                }}
                aria-label={`View in full screen: ${title}`}
              >
                <ArrowsOutSimpleIcon size="0.9375rem" />
              </button>
            </div>
          )}
          </>
        ) : embedUrl && activated ? (
          <iframe
            src={embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            className="video-facade"
            onClick={() => setActivated(true)}
            aria-label={`Play video: ${title}`}
          >
            {resolvedPoster && (
              <img src={resolvedPoster} alt="" loading="lazy" decoding="async" />
            )}
            <span className="video-play">
              <PlayIcon size="0.875rem" weight="fill" />
              {title}
            </span>
          </button>
        )}
      </div>

      {caption && <figcaption className="frame-caption">{caption}</figcaption>}
      {zoomed && src && (
        <Lightbox
          items={[{ src, alt: title, caption, poster }]}
          index={0}
          onIndexChange={() => {}}
          onClose={() => {
            setZoomed(false);
            if (!userPaused.current) videoRef.current?.play().catch(() => {});
          }}
          startFullscreen
        />
      )}
    </figure>
  );
}
