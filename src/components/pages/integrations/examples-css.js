import { fonts } from 'theme'

export const examplesCss = `
  @keyframes ex-tool-in {
    from { transform: scaleX(1); }
    to   { transform: scaleX(1.04); }
  }
  @keyframes ex-card-in {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @media screen and (min-width: 768px) {
    .ex-tilt[data-span='2'] {
      grid-column: span 2;
    }
  }
  .ex-tilt {
    --tilt-return: 1000ms;
    --tilt-return-ease: cubic-bezier(0.22, 1, 0.36, 1);
    --tilt-follow: 400ms;
    --tilt-follow-ease: cubic-bezier(0.22, 1, 0.36, 1);
    --tilt-glare-fade: 300ms;
    perspective: 1000px;
    animation: ex-card-in 0.3s ease both;
  }
  .ex-card {
    position: relative;
    transform: rotateX(var(--tilt-rx, 0deg)) rotateY(var(--tilt-ry, 0deg));
    transform-style: preserve-3d;
    transition: box-shadow 0.25s ease,
      transform var(--tilt-return) var(--tilt-return-ease);
  }
  .ex-card.is-tilting {
    transition: box-shadow 0.25s ease,
      transform var(--tilt-follow) var(--tilt-follow-ease);
    will-change: transform;
  }
  .ex-card:hover {
    box-shadow: 0 2px 4px rgba(0,0,0,0.04), 0 12px 40px rgba(0,0,0,0.10), 0 24px 64px rgba(0,0,0,0.06);
  }
  .ex-glare {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(circle 200px at var(--tilt-gx, 50%) var(--tilt-gy, 50%),
      var(--card-accent), transparent 70%);
    transition: opacity var(--tilt-glare-fade) ease;
  }
  .ex-tilt.is-hover .ex-glare {
    opacity: 0.1;
  }
  .ex-copy {
    opacity: 0;
    transition: opacity 0.2s ease;
  }
  .ex-card:hover .ex-copy,
  .ex-card:focus-within .ex-copy {
    opacity: 1;
  }
  @media (hover: none) {
    .ex-copy {
      opacity: 1;
    }
  }
  .ex-open {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    min-height: 24px;
    opacity: 0.5;
    border-radius: 4px;
    transition: opacity 0.2s ease;
  }
  .ex-open:hover,
  .ex-open:focus-visible {
    opacity: 1;
  }
  .ex-open:focus-visible,
  .ex-pill:focus-visible {
    outline: 2px solid var(--card-accent, var(--pill-accent, rgba(6,125,247,0.9)));
    outline-offset: 2px;
  }
  .ex-ball {
    opacity: 0.35;
  }
  .ex-tool {
    transition: color 0.25s ease;
    transform-origin: left center;
  }
  .ex-card:hover .ex-tool {
    color: var(--card-accent);
    animation: ex-tool-in 0.3s ease forwards;
  }
  .ex-pill {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 7px 12px;
    width: 100%;
    border-radius: 999px;
    border: 1px solid rgba(0,0,0,0.1);
    background: white;
    cursor: pointer;
    font-family: ${fonts.mono};
    font-size: 13px;
    color: rgba(0,0,0,0.55);
    transition: border-color 0.2s ease, color 0.2s ease, background-color 0.2s ease;
    user-select: none;
    appearance: none;
    outline: none;
  }
  .ex-pill:hover {
    border-color: var(--pill-accent, rgba(0,0,0,0.3));
    color: var(--pill-accent, rgba(0,0,0,0.8));
  }
  .ex-pill[aria-pressed='true'] {
    border-color: var(--pill-accent, rgba(0,0,0,0.5));
    color: var(--pill-accent, rgba(0,0,0,0.8));
    background-color: var(--pill-bg, rgba(0,0,0,0.04));
  }
  .ex-pill-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
    background-color: var(--pill-accent, rgba(0,0,0,0.3));
    opacity: 0.4;
    transition: opacity 0.2s ease;
  }
  .ex-pill[aria-pressed='true'] .ex-pill-dot {
    opacity: 1;
  }
  @media (prefers-reduced-motion: reduce) {
    .ex-tilt,
    .ex-card,
    .ex-ball,
    .ex-tool,
    .ex-copy,
    .ex-open,
    .ex-pill,
    .ex-pill-dot {
      animation: none !important;
      transition: none !important;
    }
    .ex-card {
      transform: none !important;
    }
  }
`
