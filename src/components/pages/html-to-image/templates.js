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

<div class="tag">{{tag}}</div>

<h1>{{title}}</h1>

<footer>
  <span>{{site}}</span>
  <span>{{readTime}}</span>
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
  <blockquote>{{quote}}</blockquote>
  <figcaption>{{author}}</figcaption>
</figure>
`

const RECEIPT = `<style>
  body {
    margin: 0;
    min-height: 100vh;
    display: flex;
    align-items: center;
    box-sizing: border-box;
    padding: 80px;
    background: #f4f4f5;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    color: #18181b;
  }

  .receipt {
    flex: 1;
    padding: 72px;
    border-radius: 32px;
    background: #fff;
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.08);
  }

  .paid {
    display: inline-block;
    padding: 8px 20px;
    border-radius: 999px;
    background: #dcfce7;
    font-size: 26px;
    font-weight: 700;
    color: #15803d;
  }

  h2 {
    margin: 32px 0 8px;
    font-size: 64px;
    letter-spacing: -0.02em;
  }

  .muted {
    color: #71717a;
    font-size: 32px;
  }

  table {
    width: 100%;
    margin-top: 56px;
    border-collapse: collapse;
    font-size: 36px;
  }

  td {
    padding: 28px 0;
    border-bottom: 2px solid #e4e4e7;
  }

  td:last-child {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  .total td {
    border: 0;
    padding-top: 40px;
    font-size: 48px;
    font-weight: 700;
  }

  footer {
    margin-top: 40px;
    color: #71717a;
    font-size: 28px;
  }
</style>

<div class="receipt">
  <span class="paid">Paid</span>
  <h2>{{order}}</h2>
  <div class="muted">{{date}} · Visa ending 4242</div>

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

  <footer>Thanks for your order. Questions? hello@acme.dev</footer>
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
  <h1>{{title}}</h1>
  <p>{{subtitle}}</p>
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
  <h1>{{title}}</h1>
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
    width: 456px;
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

<h1>{{title}}</h1>

<div class="brand">{{brand}}</div>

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

<div class="brand">{{brand}}</div>

<h1>{{title}}</h1>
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

<div class="brand">{{brand}}</div>

<h1>
  {{title}}
  <br />
  <span>{{subtitle}}</span>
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

<h1>{{title}}</h1>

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

const CERTIFICATE = `<style>
  body {
    margin: 0;
    width: 100vw;
    height: 100vh;
    box-sizing: border-box;
    padding: 40px;
    background: #f5f1e8;
    font-family: Georgia, 'Times New Roman', serif;
    color: #1f2937;
  }

  .frame {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    border: 3px solid #b08d57;
    outline: 1px solid #b08d57;
    outline-offset: -16px;
    text-align: center;
  }

  .kicker {
    font-family: system-ui, sans-serif;
    font-size: 26px;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: #b08d57;
  }

  h1 {
    margin: 24px 0 0;
    font-size: 72px;
    font-weight: 400;
  }

  .presented {
    margin-top: 48px;
    font-size: 28px;
    font-style: italic;
    color: #6b7280;
  }

  .name {
    margin-top: 16px;
    padding: 0 48px 12px;
    border-bottom: 2px solid #1f2937;
    font-size: 88px;
    font-style: italic;
  }

  .reason {
    margin-top: 32px;
    font-size: 30px;
    color: #4b5563;
  }

  footer {
    width: 1200px;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 72px;
    font-family: system-ui, sans-serif;
    font-size: 22px;
    color: #6b7280;
  }

  footer span {
    width: 320px;
    padding-top: 12px;
    border-top: 1px solid #9ca3af;
  }

  .seal {
    width: 120px;
    height: 120px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: radial-gradient(circle, #d4af6a 55%, #b08d57 56%);
    font-weight: 700;
    color: #fff;
  }
</style>

<div class="frame">
  <div class="kicker">Certificate of completion</div>
  <h1>{{course}}</h1>
  <div class="presented">This certifies that</div>
  <div class="name">{{name}}</div>
  <div class="reason">completed the twelve-week course with distinction</div>

  <footer>
    <span>Course lead</span>
    <div class="seal">2026</div>
    <span>{{date}}</span>
  </footer>
</div>
`

const EVENT = `<style>
  body {
    margin: 0;
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
    box-sizing: border-box;
    padding: 96px 80px;
    background:
      radial-gradient(circle at 80% 15%, #22d3ee55, transparent 40%),
      radial-gradient(circle at 10% 85%, #a855f766, transparent 45%),
      #09090b;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    color: #fff;
  }

  .tag {
    align-self: flex-start;
    padding: 14px 28px;
    border: 2px solid #22d3ee;
    border-radius: 999px;
    font-size: 32px;
    font-weight: 700;
    color: #22d3ee;
  }

  .avatar {
    width: 420px;
    height: 420px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: linear-gradient(135deg, #22d3ee, #a855f7);
    font-size: 140px;
    font-weight: 800;
  }

  h1 {
    margin: 64px 0 0;
    font-size: 136px;
    line-height: 1;
    letter-spacing: -0.03em;
  }

  .talk {
    margin-top: 40px;
    font-size: 60px;
    line-height: 1.25;
    color: #d4d4d8;
  }

  footer {
    padding-top: 48px;
    border-top: 2px solid #3f3f46;
    font-size: 40px;
    line-height: 1.4;
  }

  footer b {
    display: block;
    font-size: 56px;
  }
</style>

<div class="tag">Speaker</div>

<div>
  <div class="avatar">{{initials}}</div>
  <h1>{{name}}</h1>
  <div class="talk">{{talk}}</div>
</div>

<footer>
  <b>{{event}}</b>
  {{date}}
</footer>
`

const TESTIMONIAL = `<style>
  body {
    margin: 0;
    width: 100vw;
    height: 100vh;
    display: grid;
    place-items: center;
    box-sizing: border-box;
    padding: 80px;
    background: linear-gradient(160deg, #e0e7ff, #fce7f3);
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    color: #111827;
  }

  .card {
    padding: 72px;
    border-radius: 40px;
    background: #fff;
    box-shadow: 0 30px 80px rgba(79, 70, 229, 0.18);
  }

  .stars {
    display: flex;
    gap: 10px;
  }

  .stars i {
    width: 44px;
    height: 44px;
    background: #f59e0b;
    clip-path: polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
  }

  p {
    margin: 40px 0 0;
    font-size: 52px;
    line-height: 1.3;
    letter-spacing: -0.01em;
  }

  .author {
    display: flex;
    align-items: center;
    gap: 24px;
    margin-top: 56px;
  }

  .initials {
    width: 96px;
    height: 96px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: #4f46e5;
    font-size: 36px;
    font-weight: 700;
    color: #fff;
  }

  .author b {
    display: block;
    font-size: 36px;
  }

  .author span {
    font-size: 30px;
    color: #6b7280;
  }
</style>

<div class="card">
  <div class="stars">
    <i></i>
    <i></i>
    <i></i>
    <i></i>
    <i></i>
  </div>

  <p>{{quote}}</p>

  <div class="author">
    <div class="initials">{{initials}}</div>
    <div>
      <b>{{name}}</b>
      <span>{{role}}</span>
    </div>
  </div>
</div>
`

const RELEASE_NOTES = `<style>
  body {
    margin: 0;
    width: 100vw;
    height: 100vh;
    display: flex;
    align-items: center;
    gap: 72px;
    box-sizing: border-box;
    padding: 0 80px;
    background: #0f172a;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    color: #f8fafc;
  }

  .version {
    flex-shrink: 0;
    width: 340px;
  }

  .version span {
    font-size: 26px;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: #38bdf8;
  }

  .version b {
    display: block;
    margin-top: 12px;
    font-size: 132px;
    line-height: 1;
    letter-spacing: -0.04em;
  }

  ul {
    margin: 0;
    padding: 0 0 0 72px;
    border-left: 2px solid #1e293b;
    list-style: none;
  }

  li {
    position: relative;
    padding: 18px 0;
    font-size: 36px;
    line-height: 1.3;
  }

  li::before {
    content: '';
    position: absolute;
    top: 30px;
    left: -48px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #38bdf8;
  }

  li small {
    display: block;
    margin-top: 6px;
    font-size: 24px;
    color: #94a3b8;
  }
</style>

<div class="version">
  <span>Release</span>
  <b>{{version}}</b>
</div>

<ul>
  <li>
    Dark mode
    <small>Follows your system setting</small>
  </li>
  <li>
    Faster exports
    <small>Large files finish twice as fast</small>
  </li>
  <li>
    Shared folders
    <small>Invite your team with one link</small>
  </li>
</ul>
`

const VIDEO_THUMBNAIL = `<style>
  body {
    margin: 0;
    width: 100vw;
    height: 100vh;
    display: flex;
    align-items: center;
    overflow: hidden;
    box-sizing: border-box;
    padding: 0 72px;
    background: #facc15;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    color: #111;
  }

  h1 {
    position: relative;
    width: 680px;
    margin: 0;
    font-size: 116px;
    font-weight: 900;
    line-height: 0.95;
    letter-spacing: -0.04em;
    text-transform: uppercase;
  }

  h1 span {
    padding: 0 12px;
    background: #111;
    color: #facc15;
  }

  .badge {
    position: absolute;
    top: 50%;
    right: 72px;
    width: 380px;
    height: 380px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    transform: translateY(-50%) rotate(-8deg);
    background: #ef4444;
    box-shadow: 0 20px 0 #111;
    font-size: 150px;
    font-weight: 900;
    color: #fff;
  }

  .badge small {
    display: block;
    margin-top: -24px;
    font-size: 40px;
    text-align: center;
  }
</style>

<h1>{{title}} <span>{{highlight}}</span></h1>

<div class="badge">
  <div>
    {{count}}
    <small>in 8 min</small>
  </div>
</div>
`

const HIRING = `<style>
  body {
    margin: 0;
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    box-sizing: border-box;
    padding: 0 88px;
    background:
      linear-gradient(90deg, #ecfdf5 60%, #10b981 60%);
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    color: #064e3b;
  }

  .brand {
    font-size: 28px;
    font-weight: 800;
    letter-spacing: 0.08em;
  }

  h1 {
    width: 560px;
    margin: 24px 0 0;
    font-size: 92px;
    line-height: 1;
    letter-spacing: -0.03em;
  }

  .roles {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    width: 600px;
    margin-top: 40px;
  }

  .roles span {
    padding: 12px 22px;
    border: 2px solid #064e3b;
    border-radius: 999px;
    font-size: 26px;
    font-weight: 600;
  }

  .remote {
    position: absolute;
    right: 88px;
    width: 300px;
    font-size: 44px;
    font-weight: 800;
    line-height: 1.15;
    color: #fff;
  }
</style>

<div class="brand">ACME</div>
<h1>We're hiring</h1>

<div class="roles">
  <span>Frontend Engineer</span>
  <span>Product Designer</span>
  <span>Support Lead</span>
</div>

<div class="remote">{{location}}</div>
`

export const TEMPLATES = [
  {
    value: 'open-graph',
    label: 'Social card',
    html: OPEN_GRAPH_CARD,
    options: { width: 1200, height: 630, fullPage: false },
    variables: {
      tag: 'Engineering blog',
      title: 'How we render 10 million images a month',
      site: 'acme.dev/blog',
      readTime: '8 min read'
    }
  },
  {
    value: 'launch',
    label: 'Launch',
    html: LAUNCH,
    options: { width: 1200, height: 630, fullPage: false },
    variables: {
      title: 'Launch Week 04',
      subtitle: 'Five days. Five releases. Starting Monday.'
    }
  },
  {
    value: 'product-shot',
    label: 'Product shot',
    html: PRODUCT_SHOT,
    options: { width: 1200, height: 630, fullPage: false },
    variables: {
      title: 'Deploy on push. Roll back in one click.'
    }
  },
  {
    value: 'announcement',
    label: 'Announcement',
    html: ANNOUNCEMENT,
    options: { width: 1200, height: 630, fullPage: false },
    variables: {
      title: 'Project planning that fits on one page.',
      brand: 'Acme'
    }
  },
  {
    value: 'soft-gradient',
    label: 'Soft gradient',
    html: SOFT_GRADIENT,
    options: { width: 1200, height: 630, fullPage: false },
    variables: {
      brand: 'ACME',
      title: 'Turn any website into structured data.'
    }
  },
  {
    value: 'two-tone',
    label: 'Two-tone',
    html: TWO_TONE,
    options: { width: 1200, height: 630, fullPage: false },
    variables: {
      brand: 'Acme Calendar',
      title: 'The calm way',
      subtitle: 'to plan your week'
    }
  },
  {
    value: 'integrations',
    label: 'Integrations',
    html: INTEGRATIONS,
    options: { width: 1200, height: 630, fullPage: false },
    variables: {
      title: 'One API. Every channel.'
    }
  },
  {
    value: 'certificate',
    label: 'Certificate',
    html: CERTIFICATE,
    options: { width: 1600, height: 900, fullPage: false },
    variables: {
      course: 'Advanced CSS Layout',
      name: 'German Rodriguez',
      date: 'March 3, 2026'
    }
  },
  {
    value: 'event',
    label: 'Event',
    html: EVENT,
    options: { width: 1080, height: 1920, fullPage: false },
    variables: {
      initials: 'MK',
      name: 'Maya Kim',
      talk: 'Rendering at the edge: lessons from a billion images',
      event: 'WebConf 2026',
      date: 'June 12, Lisbon'
    }
  },
  {
    value: 'testimonial',
    label: 'Testimonial',
    html: TESTIMONIAL,
    options: { width: 1080, height: 1080, fullPage: false },
    variables: {
      quote:
        'We replaced three internal tools with one API call. Our social cards now ship with every post.',
      initials: 'SL',
      name: 'Sam Lee',
      role: 'Head of Growth, Northwind'
    }
  },
  {
    value: 'release-notes',
    label: 'Release notes',
    html: RELEASE_NOTES,
    options: { width: 1200, height: 630, fullPage: false },
    variables: {
      version: 'v2.4'
    }
  },
  {
    value: 'video-thumbnail',
    label: 'Video thumbnail',
    html: VIDEO_THUMBNAIL,
    options: { width: 1280, height: 720, fullPage: false },
    variables: {
      title: 'CSS tricks you',
      highlight: 'missed',
      count: '10'
    }
  },
  {
    value: 'hiring',
    label: 'Hiring',
    html: HIRING,
    options: { width: 1200, height: 627, fullPage: false },
    variables: {
      location: 'Remote, anywhere in Europe'
    }
  },
  {
    value: 'quote',
    label: 'Quote',
    html: QUOTE_CARD,
    options: { width: 1080, height: 1080, fullPage: false },
    variables: {
      quote: 'Simplicity is prerequisite for reliability.',
      author: 'Edsger W. Dijkstra'
    }
  },
  {
    value: 'receipt',
    label: 'Receipt',
    html: RECEIPT,
    options: { width: 1080, height: 1350, fullPage: true },
    variables: {
      order: 'Order #1042',
      date: 'March 3, 2026'
    }
  }
]

export const DEFAULT_TEMPLATE = TEMPLATES[0]
