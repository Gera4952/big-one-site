import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from '@phosphor-icons/react';

const assets = `${import.meta.env.BASE_URL}assets/`;

export function WorkshopVideo() {
  const video = useRef(null);
  const manual = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  function play() {
    const clip = video.current;
    clip.muted = true;
    clip.play()?.catch(error => {
      // A browser can require a tap even for a muted clip.
      if (error.name === 'NotAllowedError') manual.current = false;
      else if (error.name !== 'AbortError') setFailed(true);
    });
  }

  useEffect(() => {
    const clip = video.current;
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const connection = navigator.connection;
    let visible = !window.IntersectionObserver;
    function sync() {
      const enabled = manual.current ?? Boolean(motion && !motion.matches && !connection?.saveData);
      if (visible && !document.hidden && enabled) play();
      else clip.pause();
    }
    function preferencesChanged() {
      if (manual.current === true) manual.current = null;
      sync();
    }
    const observer = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer?.observe(clip);
    document.addEventListener('visibilitychange', sync);
    if (motion?.addEventListener) motion.addEventListener('change', preferencesChanged);
    else motion?.addListener?.(preferencesChanged);
    connection?.addEventListener?.('change', preferencesChanged);
    if (!observer) sync();
    return () => {
      observer?.disconnect();
      if (motion?.removeEventListener) motion.removeEventListener('change', preferencesChanged);
      else motion?.removeListener?.(preferencesChanged);
      connection?.removeEventListener?.('change', preferencesChanged);
      document.removeEventListener('visibilitychange', sync);
      clip.pause();
    };
  }, []);

  function toggle() {
    manual.current = video.current.paused;
    if (manual.current) play();
    else video.current.pause();
  }

  return <>
    <div className="hero-film" aria-hidden="true">
      <video ref={video} poster={`${assets}garage-poster.webp`} muted loop playsInline
        preload="none" disablePictureInPicture onError={() => setFailed(true)}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}>
        <source media="(max-width: 759px)" src={`${assets}garage-welding-small.mp4`} type="video/mp4" />
        <source src={`${assets}garage-welding.mp4`} type="video/mp4" />
      </video>
    </div>
    {!failed && <button type="button" className="hero-playback icon-button" onClick={toggle}
      aria-label={playing ? 'Приостановить фоновое видео' : 'Воспроизвести фоновое видео'}>
      {playing ? <Pause size={18} weight="fill" /> : <Play size={18} weight="fill" />}
    </button>}
  </>;
}
