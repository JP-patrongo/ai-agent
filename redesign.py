import sys, re
sys.stdout.reconfigure(encoding='utf-8')

with open('finnai.html', 'r', encoding='utf-8') as f:
    html = f.read()

# ── 1. REPLACE <style> BLOCK ──────────────────────────────────────────────────
style_start = html.find('<style>')
style_end = html.find('</style>') + len('</style>')

new_style = '''<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #f5f0fc;
    --surface: #ffffff;
    --surface2: #ede5f7;
    --border: #ddd0f0;
    --accent: #7c3aed;
    --accent-dark: #31006f;
    --accent-light: #c4b5fd;
    --gradient: linear-gradient(135deg, #9164cc 0%, #31006f 100%);
    --text-primary: #1e1040;
    --text-secondary: #5e4a80;
    --text-muted: #9585b0;
    --shadow-sm: 0 1px 3px rgba(49,0,111,0.07), 0 1px 2px rgba(0,0,0,0.04);
    --shadow-md: 0 4px 16px rgba(49,0,111,0.10), 0 2px 6px rgba(0,0,0,0.06);
    --shadow-lg: 0 8px 32px rgba(49,0,111,0.13), 0 4px 12px rgba(0,0,0,0.06);
    --radius-sm: 12px;
    --radius-md: 18px;
    --radius-lg: 24px;
    --radius-pill: 100px;
  }

  html, body {
    height: 100%;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: var(--bg);
    color: var(--text-primary);
    -webkit-font-smoothing: antialiased;
  }

  /* ─── APP SHELL ──────────────────────────────────────────── */
  #app {
    display: flex;
    flex-direction: column;
    height: 100vh;
    max-width: 840px;
    margin: 0 auto;
    background: var(--surface);
    box-shadow: 0 0 0 1px var(--border), var(--shadow-lg);
  }

  /* ─── HEADER ─────────────────────────────────────────────── */
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 28px;
    height: 70px;
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
    position: sticky;
    top: 0;
    z-index: 100;
  }

  header img {
    height: 40px;
    width: auto;
    object-fit: contain;
  }

  .header-badge {
    display: flex;
    align-items: center;
    gap: 7px;
    background: var(--surface2);
    border: 1.5px solid var(--accent-light);
    color: var(--accent);
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    padding: 7px 16px;
    border-radius: var(--radius-pill);
  }

  .header-badge::before {
    content: '';
    display: inline-block;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #22c55e;
    box-shadow: 0 0 0 3px rgba(34,197,94,0.2);
    flex-shrink: 0;
  }

  /* ─── CHAT AREA ──────────────────────────────────────────── */
  #chat {
    flex: 1;
    overflow-y: auto;
    padding: 32px 28px 20px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    scroll-behavior: smooth;
    background: var(--bg);
  }

  #chat::-webkit-scrollbar { width: 5px; }
  #chat::-webkit-scrollbar-track { background: transparent; }
  #chat::-webkit-scrollbar-thumb { background: var(--accent-light); border-radius: 5px; }

  /* ─── WELCOME ─────────────────────────────────────────────── */
  #welcome {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    padding: 36px 20px 28px;
    text-align: center;
  }

  .welcome-icon {
    width: 72px;
    height: 72px;
    background: var(--gradient);
    border-radius: 22px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 6px 20px rgba(49,0,111,0.25);
    margin-bottom: 4px;
  }

  .welcome-icon svg { color: white; }

  #welcome h2 {
    font-size: 26px;
    font-weight: 800;
    color: var(--text-primary);
    letter-spacing: -0.02em;
    line-height: 1.2;
  }

  #welcome h2 span { color: var(--accent); }

  #welcome > p {
    font-size: 15px;
    color: var(--text-secondary);
    max-width: 420px;
    line-height: 1.65;
  }

  /* ─── SUGGESTIONS ────────────────────────────────────────── */
  .suggestion-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    width: 100%;
    max-width: 560px;
    margin-top: 8px;
  }

  .suggestion {
    background: var(--surface);
    border: 1.5px solid var(--border);
    color: var(--text-primary);
    font-family: inherit;
    font-size: 13px;
    line-height: 1.45;
    padding: 14px 16px;
    border-radius: var(--radius-md);
    cursor: pointer;
    text-align: left;
    transition: all 0.18s ease;
    box-shadow: var(--shadow-sm);
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .suggestion strong {
    font-size: 13px;
    font-weight: 700;
    color: var(--accent-dark);
    display: block;
  }

  .suggestion:hover {
    background: var(--surface2);
    border-color: var(--accent-light);
    transform: translateY(-2px);
    box-shadow: var(--shadow-md);
  }

  /* ─── MESSAGES ───────────────────────────────────────────── */
  .msg-row {
    display: flex;
    align-items: flex-end;
    gap: 10px;
    margin-bottom: 2px;
  }

  .msg-row.user { flex-direction: row-reverse; }

  .avatar {
    width: 32px;
    height: 32px;
    border-radius: 10px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  .avatar.bot-avatar {
    background: var(--gradient);
    box-shadow: 0 2px 8px rgba(49,0,111,0.2);
  }

  .avatar.bot-avatar svg { color: white; }

  .bubble {
    max-width: min(460px, 78%);
    padding: 13px 17px;
    border-radius: var(--radius-md);
    font-size: 14.5px;
    line-height: 1.65;
    word-wrap: break-word;
  }

  .bubble.bot {
    background: var(--surface);
    color: var(--text-primary);
    border-radius: 4px var(--radius-md) var(--radius-md) var(--radius-md);
    border: 1px solid var(--border);
    box-shadow: var(--shadow-sm);
  }

  .bubble.user {
    background: var(--gradient);
    color: #fff;
    border-radius: var(--radius-md) 4px var(--radius-md) var(--radius-md);
    box-shadow: 0 4px 14px rgba(49,0,111,0.28);
  }

  .bubble p { margin: 0 0 8px; }
  .bubble p:last-child { margin-bottom: 0; }
  .bubble strong { font-weight: 700; color: var(--accent-dark); }
  .bubble.user strong { color: rgba(255,255,255,0.95); }
  .bubble ul, .bubble ol { padding-left: 20px; margin: 6px 0; }
  .bubble li { margin-bottom: 4px; }
  .bubble code {
    background: var(--surface2);
    padding: 2px 6px;
    border-radius: 5px;
    font-size: 13px;
    font-family: monospace;
  }
  .bubble.user code { background: rgba(255,255,255,0.2); }
  .bubble pre {
    background: #1e1040;
    color: #e2d9f3;
    border-radius: 10px;
    padding: 12px 14px;
    overflow-x: auto;
    margin: 8px 0;
  }
  .bubble pre code { background: none; padding: 0; color: inherit; }

  /* ─── TYPING ─────────────────────────────────────────────── */
  #typing {
    display: none;
    align-items: flex-end;
    gap: 10px;
    margin-bottom: 4px;
    padding-top: 4px;
  }
  #typing.show { display: flex; }

  .typing-bubble {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 4px var(--radius-md) var(--radius-md) var(--radius-md);
    padding: 13px 18px;
    display: flex;
    align-items: center;
    gap: 5px;
    box-shadow: var(--shadow-sm);
  }

  .dot {
    width: 7px;
    height: 7px;
    background: var(--accent-light);
    border-radius: 50%;
    animation: bounce 1.4s infinite;
  }
  .dot:nth-child(2) { animation-delay: 0.2s; }
  .dot:nth-child(3) { animation-delay: 0.4s; }

  @keyframes bounce {
    0%, 60%, 100% { transform: translateY(0); opacity: 0.55; }
    30% { transform: translateY(-6px); opacity: 1; }
  }

  /* ─── INPUT AREA ─────────────────────────────────────────── */
  #input-area {
    padding: 16px 22px 18px;
    background: var(--surface);
    border-top: 1px solid var(--border);
    flex-shrink: 0;
  }

  #input-row {
    display: flex;
    align-items: flex-end;
    gap: 10px;
    background: var(--surface2);
    border: 1.5px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 11px 12px 11px 20px;
    transition: border-color 0.18s, box-shadow 0.18s;
  }

  #input-row:focus-within {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgba(124,58,237,0.10);
    background: var(--surface);
  }

  #user-input {
    flex: 1;
    border: none;
    background: transparent;
    font-family: inherit;
    font-size: 14.5px;
    color: var(--text-primary);
    resize: none;
    outline: none;
    max-height: 150px;
    min-height: 24px;
    line-height: 1.55;
    padding: 0;
  }

  #user-input::placeholder { color: var(--text-muted); }

  #send-btn {
    width: 42px;
    height: 42px;
    border-radius: 13px;
    border: none;
    background: var(--gradient);
    color: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: transform 0.15s, box-shadow 0.15s, opacity 0.15s;
    box-shadow: 0 2px 10px rgba(49,0,111,0.30);
  }

  #send-btn:hover:not(:disabled) {
    transform: translateY(-1px) scale(1.05);
    box-shadow: 0 5px 16px rgba(49,0,111,0.40);
  }

  #send-btn:active:not(:disabled) { transform: scale(0.96); }
  #send-btn:disabled { opacity: 0.38; cursor: not-allowed; }

  #send-btn svg { width: 18px; height: 18px; fill: white; }

  #hint {
    margin-top: 9px;
    font-size: 11.5px;
    color: var(--text-muted);
    text-align: center;
    font-weight: 500;
  }

  /* ─── API BAR (hidden) ───────────────────────────────────── */
  #api-bar { display: none; }

  /* ─── RESPONSIVE ─────────────────────────────────────────── */
  @media (max-width: 600px) {
    #app { max-width: 100%; box-shadow: none; }
    #chat { padding: 20px 16px 16px; }
    header { padding: 0 16px; }
    #input-area { padding: 12px 14px 16px; }
    #welcome h2 { font-size: 21px; }
    .suggestion-grid { grid-template-columns: 1fr; }
    .bubble { font-size: 14px; }
  }
</style>'''

html = html[:style_start] + new_style + html[style_end:]

# ── 2. REPLACE HEADER ─────────────────────────────────────────────────────────
# The header currently ends with: "></div>\n</header>
# We want to add the badge inside it

# Find the header tag
h_start = html.find('<header>')
h_end = html.find('</header>') + len('</header>')

old_header_block = html[h_start:h_end]

# Extract the img tag (keep it, it has the base64)
img_start_in_block = old_header_block.find('<img ')
img_end_in_block = old_header_block.find('">', img_start_in_block) + 2
img_tag = old_header_block[img_start_in_block:img_end_in_block]

new_header = f'''<header>
  {img_tag}
  <div class="header-badge">Online asistent</div>
</header>'''

html = html[:h_start] + new_header + html[h_end:]

# ── 3. REPLACE WELCOME SECTION ────────────────────────────────────────────────
welcome_start = html.find('<div id="welcome">')
welcome_end = html.find('</div>', html.find('</div>', html.find('</div>', html.find('</div>', html.find('</div>', welcome_start) + 1) + 1) + 1) + 1) + len('</div>')

# A simpler approach: find by matching nested divs
# Let's find the end of the welcome div more carefully
depth = 0
pos = welcome_start
while pos < len(html):
    open_pos = html.find('<div', pos)
    close_pos = html.find('</div>', pos)
    if open_pos == -1: open_pos = len(html)
    if close_pos == -1: close_pos = len(html)
    if open_pos < close_pos:
        depth += 1
        pos = open_pos + 4
    else:
        depth -= 1
        pos = close_pos + 6
        if depth == 0:
            welcome_end = pos
            break

new_welcome = '''<div id="welcome">
    <div class="welcome-icon">
      <svg viewBox="0 0 100 110" width="44" height="44">
        <use href="#patrongo-icon"/>
      </svg>
    </div>
    <h2>Ahoj, jsem <span>PatronGO Bot</span></h2>
    <p>Pomáhám vám lépe porozumět financím, plánovat výdaje a rozhodovat se o půjčkách. Jak vám mohu pomoci?</p>
    <div class="suggestion-grid">
      <button class="suggestion" onclick="sendSuggestion(this.dataset.text)" data-text="Mám zájem o půjčku 200 000 Kč. Jak zjistím, zda si ji mohu dovolit?">
        <strong>💰 Půjčka</strong>Jak zjistit, zda si mohu dovolit půjčku?
      </button>
      <button class="suggestion" onclick="sendSuggestion(this.dataset.text)" data-text="Mám několik dluhů a nevím, jak je nejlépe splácet. Poraď mi.">
        <strong>📊 Oddlužení</strong>Jak zvládnout více dluhů najednou?
      </button>
      <button class="suggestion" onclick="sendSuggestion(this.dataset.text)" data-text="Chci refinancovat svůj úvěr. Co mám vědět?">
        <strong>🔄 Refinancování</strong>Výhody a nevýhody refinancování úvěru
      </button>
      <button class="suggestion" onclick="sendSuggestion(this.dataset.text)" data-text="Co je to RPSN a jak ovlivňuje celkové náklady půjčky?">
        <strong>📋 Úvěry</strong>Co je RPSN a jak ho číst?
      </button>
    </div>
  </div>'''

html = html[:welcome_start] + new_welcome + html[welcome_end:]

# ── 4. UPDATE TYPING INDICATOR (avatar icon) ──────────────────────────────────
# Find the typing div and update the avatar inside it
typing_start = html.find('<div id="typing">')
if typing_start >= 0:
    # Find the bot-avatar div and replace its content
    avatar_start = html.find('class="avatar bot-avatar"', typing_start)
    if avatar_start >= 0:
        avatar_open_end = html.find('>', avatar_start) + 1
        avatar_close = html.find('</div>', avatar_open_end) + len('</div>')
        new_avatar = '''<div class="avatar bot-avatar">
        <svg viewBox="0 0 100 110" width="20" height="20"><use href="#patrongo-icon"/></svg>
      </div>'''
        html = html[:avatar_start - 6] + new_avatar + html[avatar_close:]

# ── 5. FIX: wrap the input-row if needed (keep existing structure) ─────────────
# The existing #input-row div should work fine with new CSS
# Just make sure the send button SVG has fill
old_send_svg = '<svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>'
new_send_svg = '<svg viewBox="0 0 24 24" fill="white"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>'
html = html.replace(old_send_svg, new_send_svg)

# ── 6. ADD GOOGLE FONTS LINK (Inter) ─────────────────────────────────────────
if 'fonts.googleapis.com/css2?family=Inter' not in html:
    head_end = html.find('</head>')
    font_link = '  <link rel="preconnect" href="https://fonts.googleapis.com">\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">\n'
    html = html[:head_end] + font_link + html[head_end:]

with open('finnai.html', 'w', encoding='utf-8') as f:
    f.write(html)

print('Done! File size:', len(html), 'bytes')
