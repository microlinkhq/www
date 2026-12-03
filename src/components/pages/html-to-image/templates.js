const OPEN_GRAPH_CARD = `<style>
  body {
    margin: 0;
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    box-sizing: border-box;
    padding: 72px;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    color: #fff;
    background: linear-gradient(135deg, #0f172a, #312e81 55%, #db2777);
  }

  .tag {
    font-size: 28px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    opacity: 0.7;
  }

  h1 {
    margin: 0;
    max-width: 900px;
    font-size: 84px;
    line-height: 1.05;
  }

  footer {
    display: flex;
    justify-content: space-between;
    font-size: 30px;
    opacity: 0.85;
  }
</style>

<div class="tag">Engineering blog</div>

<h1>How we render 10 million images a month</h1>

<footer>
  <span>acme.dev/blog</span>
  <span>8 min read</span>
</footer>
`

const QUOTE_CARD = `<style>
  body {
    margin: 0;
    width: 100vw;
    height: 100vh;
    display: grid;
    place-items: center;
    background: #fef3c7;
    font-family: Georgia, 'Times New Roman', serif;
    color: #1c1917;
  }

  figure {
    margin: 0 120px;
  }

  blockquote {
    margin: 0;
    font-size: 64px;
    line-height: 1.25;
  }

  blockquote::before {
    content: '\\201C';
    display: block;
    font-size: 160px;
    line-height: 0.8;
    color: #d97706;
  }

  figcaption {
    margin-top: 48px;
    font-family: system-ui, sans-serif;
    font-size: 32px;
    font-weight: 600;
    color: #78716c;
  }
</style>

<figure>
  <blockquote>Simplicity is prerequisite for reliability.</blockquote>
  <figcaption>Edsger W. Dijkstra</figcaption>
</figure>
`

const RECEIPT = `<style>
  body {
    margin: 0;
    padding: 32px;
    background: #f4f4f5;
    font-family: system-ui, sans-serif;
  }

  .receipt {
    max-width: 420px;
    margin: 0 auto;
    padding: 32px;
    background: #fff;
    border-radius: 12px;
  }

  h2 {
    margin: 0 0 4px;
    font-size: 22px;
  }

  .muted {
    color: #71717a;
    font-size: 14px;
  }

  table {
    width: 100%;
    margin-top: 24px;
    border-collapse: collapse;
    font-size: 15px;
  }

  td {
    padding: 10px 0;
    border-bottom: 1px solid #e4e4e7;
  }

  td:last-child {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  .total td {
    border: 0;
    font-size: 18px;
    font-weight: 700;
  }
</style>

<div class="receipt">
  <h2>Order #1042</h2>
  <div class="muted">Paid on March 3, 2026</div>

  <table>
    <tr>
      <td>Coffee beans, 1 kg</td>
      <td>$24.00</td>
    </tr>
    <tr>
      <td>Pour-over kettle</td>
      <td>$48.00</td>
    </tr>
    <tr>
      <td>Shipping</td>
      <td>$6.00</td>
    </tr>
    <tr class="total">
      <td>Total</td>
      <td>$78.00</td>
    </tr>
  </table>
</div>
`

const LAUNCH = `<style>
  body {
    margin: 0;
    width: 100vw;
    height: 100vh;
    display: grid;
    place-items: center;
    overflow: hidden;
    background: #000;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    color: #fff;
  }

  .grid {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(255, 255, 255, 0.12) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255, 255, 255, 0.12) 1px, transparent 1px);
    background-size: 60px 60px;
    mask-image: radial-gradient(circle at 50% 60%, #000 25%, transparent 80%);
  }

  .glow {
    position: absolute;
    left: 50%;
    bottom: -260px;
    width: 1000px;
    height: 520px;
    transform: translateX(-50%);
    background: conic-gradient(#f43f5e, #f59e0b, #22c55e, #06b6d4, #8b5cf6, #f43f5e);
    filter: blur(110px);
    opacity: 0.6;
  }

  .prism {
    position: absolute;
    left: 50%;
    bottom: 56px;
    width: 170px;
    height: 150px;
    transform: translateX(-50%);
    clip-path: polygon(50% 0, 100% 100%, 0 100%);
    background: linear-gradient(160deg, #fff, #52525b);
  }

  main {
    position: relative;
    margin-top: -150px;
    text-align: center;
  }

  h1 {
    margin: 0;
    font-size: 112px;
    font-weight: 800;
    letter-spacing: -0.05em;
    background: linear-gradient(180deg, #fff 40%, #a1a1aa);
    -webkit-background-clip: text;
    color: transparent;
  }

  p {
    margin: 16px 0 0;
    font-size: 34px;
    color: #a1a1aa;
  }
</style>

<div class="grid"></div>
<div class="glow"></div>
<div class="prism"></div>

<main>
  <h1>Launch Week 04</h1>
  <p>Five days. Five releases. Starting Monday.</p>
</main>
`

const PRODUCT_SHOT = `<style>
  body {
    margin: 0;
    width: 100vw;
    height: 100vh;
    display: flex;
    align-items: center;
    overflow: hidden;
    box-sizing: border-box;
    padding: 0 72px;
    background:
      radial-gradient(circle at 85% 20%, rgba(139, 92, 246, 0.35), transparent 45%),
      #0b0a14;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    color: #fff;
  }

  .mark {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: linear-gradient(135deg, #fff, #a78bfa);
  }

  h1 {
    width: 440px;
    margin: 36px 0 0;
    font-size: 54px;
    line-height: 1.15;
    letter-spacing: -0.02em;
  }

  .window {
    position: absolute;
    top: 70px;
    left: 580px;
    width: 560px;
    height: 490px;
    display: flex;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 16px;
    background: #13121f;
    box-shadow: 0 40px 80px rgba(0, 0, 0, 0.5);
  }

  .sidebar {
    width: 150px;
    padding: 24px 18px;
    border-right: 1px solid rgba(255, 255, 255, 0.08);
  }

  .sidebar span {
    display: block;
    height: 10px;
    margin-bottom: 18px;
    border-radius: 5px;
    background: rgba(255, 255, 255, 0.14);
  }

  .list {
    flex: 1;
    padding: 24px;
  }

  .title {
    display: block;
    margin-bottom: 20px;
    font-size: 22px;
    color: rgba(255, 255, 255, 0.85);
  }

  .sidebar .active {
    background: rgba(167, 139, 250, 0.7);
  }

  .row {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 12px;
    padding: 16px 18px;
    border: 1px solid rgba(255, 255, 255, 0.06);
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.04);
  }

  .row::after {
    content: 'Live';
    margin-left: auto;
    padding: 4px 12px;
    border-radius: 999px;
    background: rgba(34, 197, 94, 0.15);
    font-size: 16px;
    color: #4ade80;
  }

  .row.pending::after {
    content: 'Building';
    background: rgba(245, 158, 11, 0.15);
    color: #fbbf24;
  }

  .dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #22c55e;
  }

  .building {
    background: #f59e0b;
  }

  .bar {
    height: 10px;
    border-radius: 5px;
    background: rgba(255, 255, 255, 0.3);
  }
</style>

<div>
  <div class="mark"></div>
  <h1>Deploy on push. Roll back in one click.</h1>
</div>

<div class="window">
  <div class="sidebar">
    <span class="active"></span>
    <span></span>
    <span></span>
    <span></span>
  </div>

  <div class="list">
    <b class="title">Deployments</b>
    <div class="row pending">
      <i class="dot building"></i>
      <i class="bar" style="width: 170px"></i>
    </div>
    <div class="row">
      <i class="dot"></i>
      <i class="bar" style="width: 140px"></i>
    </div>
    <div class="row">
      <i class="dot"></i>
      <i class="bar" style="width: 190px"></i>
    </div>
    <div class="row">
      <i class="dot"></i>
      <i class="bar" style="width: 110px"></i>
    </div>
    <div class="row">
      <i class="dot"></i>
      <i class="bar" style="width: 160px"></i>
    </div>
  </div>
</div>
`

const ANNOUNCEMENT = `<style>
  body {
    margin: 0;
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
    box-sizing: border-box;
    padding: 64px;
    background: #ffe14d;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    color: #111;
  }

  h1 {
    width: 560px;
    margin: 0;
    font-size: 80px;
    font-weight: 900;
    line-height: 0.98;
    letter-spacing: -0.04em;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 32px;
    font-weight: 800;
  }

  .brand::before {
    content: '';
    width: 36px;
    height: 36px;
    border: 5px solid #111;
    border-radius: 50%;
    box-sizing: border-box;
  }

  .board {
    position: absolute;
    top: 80px;
    left: 680px;
    width: 600px;
    height: 500px;
    display: flex;
    gap: 16px;
    box-sizing: border-box;
    padding: 56px 24px 24px;
    border-radius: 16px;
    background: #fff;
    box-shadow: 0 30px 60px rgba(0, 0, 0, 0.18);
  }

  .column {
    flex: 1;
    padding: 12px;
    border-radius: 10px;
    background: #f4f4f5;
  }

  .board::before {
    content: '';
    position: absolute;
    top: 22px;
    left: 24px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #f87171;
    box-shadow: 20px 0 #fbbf24, 40px 0 #4ade80;
  }

  .card {
    margin-bottom: 12px;
    padding: 14px 12px;
    border-radius: 8px;
    background: #fff;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
  }

  .card::before,
  .card::after {
    content: '';
    display: block;
    height: 8px;
    border-radius: 4px;
    background: #d4d4d8;
  }

  .card::before {
    width: 80%;
    margin-bottom: 10px;
  }

  .card::after {
    width: 45%;
    background: #e4e4e7;
  }

  .card.tag {
    border-top: 6px solid #22c55e;
  }

  .card.urgent {
    border-top: 6px solid #f43f5e;
  }
</style>

<h1>Project planning that fits on one page.</h1>

<div class="brand">Acme</div>

<div class="board">
  <div class="column">
    <div class="card urgent"></div>
    <div class="card"></div>
    <div class="card"></div>
  </div>
  <div class="column">
    <div class="card tag"></div>
    <div class="card"></div>
  </div>
  <div class="column">
    <div class="card tag"></div>
    <div class="card tag"></div>
    <div class="card"></div>
  </div>
</div>
`

const SOFT_GRADIENT = `<style>
  body {
    margin: 0;
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    overflow: hidden;
    box-sizing: border-box;
    padding: 0 96px;
    background: #fff;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    color: #111827;
  }

  .blob {
    position: absolute;
    width: 420px;
    height: 420px;
    border-radius: 50%;
    filter: blur(90px);
    opacity: 0.6;
  }

  .cyan {
    top: -260px;
    left: 300px;
    background: #22d3ee;
  }

  .pink {
    bottom: -260px;
    left: -140px;
    background: #f472b6;
  }

  .green {
    right: -200px;
    bottom: -60px;
    background: #4ade80;
  }

  .brand {
    position: relative;
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 28px;
    font-weight: 800;
    letter-spacing: 0.08em;
  }

  .brand::before {
    content: '';
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: linear-gradient(135deg, #f97316, #22c55e, #3b82f6);
  }

  h1 {
    position: relative;
    max-width: 820px;
    margin: 36px 0 0;
    font-size: 80px;
    font-weight: 800;
    line-height: 1.08;
    letter-spacing: -0.03em;
  }
</style>

<div class="blob cyan"></div>
<div class="blob pink"></div>
<div class="blob green"></div>

<div class="brand">ACME</div>

<h1>Turn any website into structured data.</h1>
`

const TWO_TONE = `<style>
  body {
    margin: 0;
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    overflow: hidden;
    box-sizing: border-box;
    padding: 0 96px;
    background: #fff;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    color: #0f172a;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 26px;
    font-weight: 700;
  }

  .brand::before {
    content: 'A';
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: #0f172a;
    color: #fff;
  }

  h1 {
    margin: 40px 0 0;
    font-size: 92px;
    font-weight: 900;
    line-height: 1.02;
    letter-spacing: -0.035em;
  }

  h1 span {
    background: linear-gradient(90deg, #f59e0b, #f97316, #ef4444);
    -webkit-background-clip: text;
    color: transparent;
  }

  .spark {
    position: absolute;
    width: 44px;
    height: 44px;
    clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%);
  }
</style>

<div class="brand">Acme Calendar</div>

<h1>
  The calm way
  <br />
  <span>to plan your week</span>
</h1>

<i class="spark" style="top: 80px; right: 170px; background: #f59e0b"></i>
<i class="spark" style="top: 170px; right: 80px; width: 26px; height: 26px; background: #0f172a"></i>
<i class="spark" style="bottom: 100px; right: 230px; width: 56px; height: 56px; background: #ef4444"></i>
<i class="spark" style="bottom: 70px; left: 620px; width: 24px; height: 24px; background: #94a3b8"></i>
<i class="spark" style="top: 70px; left: 560px; width: 20px; height: 20px; background: #fb923c"></i>
`

const INTEGRATIONS = `<style>
  body {
    margin: 0;
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    background:
      radial-gradient(circle at 50% 62%, rgba(99, 102, 241, 0.45), transparent 40%),
      #070b24;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    color: #fff;
  }

  h1 {
    margin: 0;
    padding-top: 64px;
    font-size: 60px;
    letter-spacing: -0.02em;
    text-align: center;
  }

  svg {
    position: absolute;
    inset: 0;
  }

  .hub {
    position: absolute;
    top: 330px;
    left: 530px;
    width: 140px;
    height: 140px;
    display: grid;
    place-items: center;
    box-sizing: border-box;
    border: 3px solid #818cf8;
    border-radius: 50%;
    background: #1e1b4b;
    box-shadow: 0 0 60px rgba(129, 140, 248, 0.6);
    font-size: 44px;
    font-weight: 800;
  }

  .chip {
    position: absolute;
    width: 200px;
    padding: 16px 20px;
    box-sizing: border-box;
    border: 1px solid rgba(129, 140, 248, 0.6);
    border-radius: 10px;
    background: #1e1b4b;
    font-size: 24px;
  }
</style>

<h1>One API. Every channel.</h1>

<svg viewBox="0 0 1200 630" fill="none" stroke="#6366f1" stroke-width="2">
  <path d="M 300 290 C 430 290, 430 400, 530 400" />
  <path d="M 300 400 L 530 400" />
  <path d="M 300 510 C 430 510, 430 400, 530 400" />
  <path d="M 900 290 C 770 290, 770 400, 670 400" />
  <path d="M 900 400 L 670 400" />
  <path d="M 900 510 C 770 510, 770 400, 670 400" />
</svg>

<div class="hub">A</div>

<div class="chip" style="top: 262px; left: 100px">Website</div>
<div class="chip" style="top: 372px; left: 100px">Mobile app</div>
<div class="chip" style="top: 482px; left: 100px">Email</div>
<div class="chip" style="top: 262px; left: 900px">Smart TV</div>
<div class="chip" style="top: 372px; left: 900px">Kiosk</div>
<div class="chip" style="top: 482px; left: 900px">Voice</div>
`

export const TEMPLATES = [
  {
    value: 'open-graph',
    label: 'Social card',
    html: OPEN_GRAPH_CARD,
    options: { width: 1200, height: 630, fullPage: false }
  },
  {
    value: 'launch',
    label: 'Launch',
    html: LAUNCH,
    options: { width: 1200, height: 630, fullPage: false }
  },
  {
    value: 'product-shot',
    label: 'Product shot',
    html: PRODUCT_SHOT,
    options: { width: 1200, height: 630, fullPage: false }
  },
  {
    value: 'announcement',
    label: 'Announcement',
    html: ANNOUNCEMENT,
    options: { width: 1200, height: 630, fullPage: false }
  },
  {
    value: 'soft-gradient',
    label: 'Soft gradient',
    html: SOFT_GRADIENT,
    options: { width: 1200, height: 630, fullPage: false }
  },
  {
    value: 'two-tone',
    label: 'Two-tone',
    html: TWO_TONE,
    options: { width: 1200, height: 630, fullPage: false }
  },
  {
    value: 'integrations',
    label: 'Integrations',
    html: INTEGRATIONS,
    options: { width: 1200, height: 630, fullPage: false }
  },
  {
    value: 'quote',
    label: 'Quote',
    html: QUOTE_CARD,
    options: { width: 1080, height: 1080, fullPage: false }
  },
  {
    value: 'receipt',
    label: 'Receipt',
    html: RECEIPT,
    options: { width: 1080, height: 1350, fullPage: true }
  }
]

export const DEFAULT_TEMPLATE = TEMPLATES[0]
