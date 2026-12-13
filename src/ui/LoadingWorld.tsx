import { useEffect, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import type { CategoryId } from '../types/content';
import { CATEGORY_STYLE } from '../content/categories';
import { useApp } from '../state/store';

/**
 * Wondoo by a doorway, with the light of the world behind it. It carries on
 * from the splash in index.html, which also holds the styles. The picture was
 * rendered from the game's own models.
 */
export function LoadingWorld({ warming }: { warming: boolean }) {
  const { t } = useTranslation();
  const scene = useApp((s) => s.scene);
  const wonder = useApp((s) => s.wonder);
  const [on, setOn] = useState(true);
  // it fades out instead of vanishing
  useEffect(() => {
    if (warming) return setOn(true);
    const id = window.setTimeout(() => setOn(false), 500);
    return () => window.clearTimeout(id);
  }, [warming]);
  if (!on && !warming) return null;

  const look = scene in CATEGORY_STYLE ? CATEGORY_STYLE[scene as CategoryId] : scene === 'mascot-room' ? { color: '#ffab45', glow: '#fff0c4' } : null;
  const name =
    scene in CATEGORY_STYLE
      ? t(`categories.${scene}`)
      : scene === 'mascot-room'
        ? t('hub.mascotRoom')
        : scene === 'wonder' && wonder?.kind === 'wiki'
          ? (wonder.question ?? wonder.title)
          : t('app.name');
  return (
    <div className={`splash${warming ? '' : ' leaving'}`} role="status" style={look ? ({ '--door': look.color, '--door-glow': look.glow } as CSSProperties) : undefined}>
      <div className="splash-set" aria-hidden>
        <div className="splash-light" />
        <div className="splash-swirl" />
        <img className="splash-door" src="/images/loading/door.webp" alt="" />
        <div className="splash-halo" />
        <div className="splash-shade" />
        <img className="splash-wondoo" src="/images/loading/wondoo.webp" alt="" />
      </div>
      <div className="splash-card">
        <p className="splash-name">{name}</p>
        <p className="splash-say">{t('app.loading')}</p>
        <div className="splash-bar" />
      </div>
    </div>
  );
}
