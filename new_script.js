
  const SYSTEM_PROMPT = "Jsi zkušený finanční asistent PatronGO Bot, který pomáhá uživatelům lépe rozumět jejich financím, plánovat výdaje a budovat finanční stabilitu. Pomáháš se rozhodnout, zda si vzít půjčku nebo ne — jsi úvěrový poradce. Odpovídej stručně a strukturovaně, používej odrážky, piš vždy česky. Neposkytuj konkrétní právní ani daňové poradenství.";

  const OPENAI_MODEL = 'gpt-4o';
  let apiKey = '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';
  let messages = [];
  let isStreaming = false;

  const chatEl = document.getElementById('chat');
  const welcomeEl = document.getElementById('welcome');
  const inputEl = document.getElementById('user-input');
  const sendBtn = document.getElementById('send-btn');
  const apiKeyInput = document.getElementById('api-key-input');
  const apiStatus = document.getElementById('api-status');
  const statusDot = document.getElementById('status-dot');

  if (apiKey) {
    apiKeyInput.value = apiKey;
    setApiStatus(true);
    sendBtn.disabled = false;
  }

  document.getElementById('save-key-btn').addEventListener('click', () => {
    apiKey = apiKeyInput.value.trim();
    if (!apiKey) { setApiStatus(false); return; }
    localStorage.setItem('patrongo_openai_key', apiKey);
    setApiStatus(true);
    sendBtn.disabled = false;
  });

  function setApiStatus(ok) {
    if (ok) {
      apiStatus.textContent = '\u2713 Připojeno';
      apiStatus.style.color = '#009f5c';
      statusDot.style.background = '#009f5c';
    } else {
      apiStatus.textContent = '\u2717 Chybí klíč';
      apiStatus.style.color = '#c0392b';
      statusDot.style.background = '#c0392b';
      sendBtn.disabled = true;
    }
  }

  inputEl.addEventListener('input', () => {
    inputEl.style.height = 'auto';
    inputEl.style.height = Math.min(inputEl.scrollHeight, 140) + 'px';
  });

  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!sendBtn.disabled) sendMessage();
    }
  });

  sendBtn.addEventListener('click', sendMessage);

  function sendSuggestion(text) {
    if (!apiKey) { alert('Nejprve zadejte API klíč.'); return; }
    inputEl.value = text;
    sendMessage();
  }

  function removeWelcome() {
    if (welcomeEl && welcomeEl.parentNode) welcomeEl.remove();
  }

  const BOT_AVATAR_SVG = '<svg viewBox="0 0 100 110" width="22" height="22"><use href="#patrongo-icon"/></svg>';

  function appendMessage(role, content) {
    removeWelcome();
    const isUser = role === 'user';
    const div = document.createElement('div');
    div.className = 'msg ' + role;
    div.innerHTML = '<div class="avatar">' + (isUser ? '👤' : BOT_AVATAR_SVG) + '</div><div class="bubble">' + content + '</div>';
    chatEl.appendChild(div);
    div.scrollIntoView({ behavior: 'smooth', block: 'end' });
    return div.querySelector('.bubble');
  }

  function showTyping() {
    removeWelcome();
    const div = document.createElement('div');
    div.className = 'msg bot';
    div.id = 'typing-msg';
    div.innerHTML = '<div class="avatar">' + BOT_AVATAR_SVG + '</div><div class="bubble"><div class="typing-indicator"><span></span><span></span><span></span></div></div>';
    chatEl.appendChild(div);
    div.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }

  function removeTyping() {
    const el = document.getElementById('typing-msg');
    if (el) el.remove();
  }

  function escapeHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function renderMarkdown(text) {
    let out = escapeHtml(text);
    out = out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    const lines = out.split('\n');
    let res = '', inList = false;
    for (let line of lines) {
      const bullet = line.match(/^\s*[-*]\s+(.*)$/);
      if (bullet) {
        if (!inList) { res += '<ul>'; inList = true; }
        res += '<li>' + bullet[1] + '</li>';
      } else {
        if (inList) { res += '</ul>'; inList = false; }
        res += line.trim() === '' ? '<br>' : '<p>' + line + '</p>';
      }
    }
    if (inList) res += '</ul>';
    return res;
  }

  async function sendMessage() {
    const text = inputEl.value.trim();
    if (!text || isStreaming || !apiKey) return;

    isStreaming = true;
    sendBtn.disabled = true;
    inputEl.value = '';
    inputEl.style.height = 'auto';

    appendMessage('user', escapeHtml(text));
    messages.push({ role: 'user', content: text });
    showTyping();

    const url = 'https://api.openai.com/v1/chat/completions';

    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + apiKey
        },
        body: JSON.stringify({
          model: OPENAI_MODEL,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...messages
          ],
          stream: true,
          max_tokens: 1024
        }),
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err?.error?.message || 'HTTP ' + resp.status);
      }

      removeTyping();
      const botBubble = appendMessage('bot', '');
      let fullText = '';
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (!data || data === '[DONE]') continue;
          try {
            const json = JSON.parse(data);
            const chunk = json?.choices?.[0]?.delta?.content;
            if (chunk) {
              fullText += chunk;
              botBubble.innerHTML = renderMarkdown(fullText);
              chatEl.scrollTop = chatEl.scrollHeight;
            }
          } catch(e) {}
        }
      }

      messages.push({ role: 'assistant', content: fullText });

    } catch (err) {
      removeTyping();
      appendMessage('bot', '<span style="color:#c0392b">&#9888; Chyba: ' + escapeHtml(err.message) + '</span>');
      console.error(err);
    } finally {
      isStreaming = false;
      sendBtn.disabled = !apiKey;
      inputEl.focus();
    }
  }
