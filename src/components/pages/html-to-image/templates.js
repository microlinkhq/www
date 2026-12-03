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

export const TEMPLATES = [
  {
    value: 'open-graph',
    label: 'Social card',
    html: OPEN_GRAPH_CARD,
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
