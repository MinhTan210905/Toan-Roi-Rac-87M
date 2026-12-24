/**
 * Toán Rời Rạc – Chatbot
 * Theme: Gemini Style
 */
const API = '';

const $ = id => document.getElementById(id);
const chatContainer = $('chatContainer');
const chatMessages = $('chatMessages');
const welcomeScreen = $('welcomeScreen');
const chatInput = $('chatInput');
const sendBtn = $('sendBtn');
const newChatBtn = $('newChatBtn');
const menuToggle = $('menuToggle');
const menuToggleMobile = $('menuToggleMobile');
const sidebar = $('sidebar');
const sidebarOverlay = $('sidebarOverlay');
const sessionList = $('sessionList');
const deleteBtn = $('deleteBtn');

let isWaiting = false;
let currentSessionId = null;
let sessions = [];

function setWelcomeMode(isWelcome) {
    if (welcomeScreen) welcomeScreen.style.display = isWelcome ? 'flex' : 'none';
    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
        if (isWelcome) mainContent.classList.add('is-welcome');
        else mainContent.classList.remove('is-welcome');
    }
}

const suggestionTopics = [
    {
        icon: '📌',
        title: 'Đồ thị Euler',
        questions: [
            'Đồ thị Euler là gì dị má?',
            'Giải ngố cho chư vị về đồ thị Euler đi bot?',
            'Ê bot, đồ thị Euler là cái quái gì thế?',
            'Tóm tắt đồ thị Euler cho 1 Gen Z mất gốc Toán đi',
            'Đồ thị Euler: khái niệm dễ hiểu nhất hệ mặt trời'
        ]
    },
    {
        icon: '🗺️',
        title: 'Dijkstra',
        questions: [
            'Dijkstra tìm đường ngắn nhất kiểu gì dợ?',
            'Ê bot, chỉ tui cách chạy thuật toán Dijkstra với',
            'Trình bày Dijkstra cho người lười đọc',
            'Dijkstra ảo ma canada như thế nào?',
            'Giải thích Dijkstra bằng ngôn ngữ Gen Z'
        ]
    },
    {
        icon: '🕊️',
        title: 'Dirichlet',
        questions: [
            'Nguyên lý Dirichlet là gì dị bro?',
            'Giải thích nguyên lý chuồng bồ câu (Dirichlet) đi',
            'Dirichlet là nguyên lý gì mà nghe ảo thế?',
            'Cho ví dụ về nguyên lý Dirichlet dễ hiểu nhất',
            'Nguyên lý Dirichlet: khi bồ câu nhiều hơn chuồng thì sao?'
        ]
    },
    {
        icon: '🧮',
        title: 'Tổ hợp',
        questions: [
            'Phân biệt hoán vị, chỉnh hợp, tổ hợp giùm con cái',
            'Làm sao để không nhầm lẫn tổ hợp và chỉnh hợp dợ?',
            'Tổ hợp, hoán vị, chỉnh hợp khác nhau chỗ nào vậy?',
            'Khi nào dùng C, khi nào dùng A, khi nào dùng P?',
            'Chỉ mẹo phân biệt hoán vị, tổ hợp, chỉnh hợp bao lú'
        ]
    },
    {
        icon: '🔗',
        title: 'Tương đương',
        questions: [
            'Thế nào là quan hệ tương đương dạ?',
            'Điều kiện để có quan hệ tương đương là gì?',
            'Phản xạ, đối xứng, bắc cầu trong quan hệ tương đương?',
            'Quan hệ tương đương là cái gì vậy bot?',
            'Lấy ví dụ về quan hệ tương đương trong đời sống đi'
        ]
    },
    {
        icon: '💡',
        title: 'Đại số Bool',
        questions: [
            'Đại số Bool là gì dợ?',
            'Các phép toán cơ bản trong đại số Bool?',
            'Đại số Bool dùng để làm cái chi chi?',
            'Giải ngố về đại số Bool cho chiếu mới',
            'Làm sao để rút gọn hàm Bool siêu tốc?'
        ]
    },
    {
        icon: '🌳',
        title: 'Cây khung',
        questions: [
            'Kruskal và Prim tìm cây khung nhỏ nhất kiểu gì?',
            'Phân biệt thuật toán Kruskal và Prim giùm cái',
            'Cây khung nhỏ nhất là gì dị?',
            'Chỉ tui cách tìm cây khung nhỏ nhất siêu tốc',
            'Kruskal vs Prim: Thuật nào xịn hơn?'
        ]
    },
    {
        icon: '🔄',
        title: 'Hamilton',
        questions: [
            'Làm sao biết đồ thị có chu trình Hamilton dị?',
            'Chu trình Hamilton là cái quần đùi gì?',
            'Phân biệt đồ thị Euler và đồ thị Hamilton',
            'Có thuật toán tìm chu trình Hamilton không lú không?',
            'Đồ thị Hamilton có gì chấn động?'
        ]
    }
];

function renderSuggestions() {
    const container = document.querySelector('.sidebar-suggestions');
    if (!container) return;

    const shuffled = [...suggestionTopics].sort(() => 0.5 - Math.random());

    let html = '';
    shuffled.forEach(topic => {
        html += `<button class="sidebar-sg-btn" onclick="askSuggestion('${topic.title}')"><span class="sg-icon-side">${topic.icon}</span> <span class="text">${topic.title}</span></button>`;
    });
    container.innerHTML = html;
}

if (typeof marked !== 'undefined') marked.setOptions({ breaks: true, gfm: true });

function randomizeGreeting() {
    const titles = [
        "Xin chào, Tân Minh",
        "Chào Tân Minh",
        "Ngày mới tốt lành, Tân Minh",
        "Rất vui được gặp lại, Tân Minh",
        "Tân Minh ơi, sẵn sàng học Toán chưa?",
        "Hé lô Tân Minh"
    ];

    const subtitles = [
        "Hôm nay tôi có thể giúp gì cho bạn?",
        "Bạn muốn ôn tập phần nào hôm nay?",
        "Cần giải cứu môn Toán Rời Rạc không?",
        "Có câu hỏi nào làm khó bạn không?",
        "Hôm nay chúng ta chinh phục định lý nào đây?",
        "Sẵn sàng giải quyết mọi bài toán rắc rối chưa?",
        "Khám phá thế giới Toán Rời Rạc cùng tôi nhé!",
        "Hỏi gì đáp nấy, không lú không ăn tiền!"
    ];

    const titleEl = $('welcomeTitleText');
    const subtitleEl = $('welcomeSubtitleText');

    if (titleEl) {
        titleEl.textContent = titles[Math.floor(Math.random() * titles.length)];
    }
    if (subtitleEl) {
        subtitleEl.textContent = subtitles[Math.floor(Math.random() * subtitles.length)];
    }
}

document.addEventListener('DOMContentLoaded', () => {
    setWelcomeMode(true);
    randomizeGreeting();
    renderSuggestions();
    checkHealth();
    loadSessions();
    autoResize();
    chatInput.focus();
});

async function checkHealth() {
    const badge = $('modelBadge');
    try {
        const r = await fetch(`${API}/api/health`);
        const d = await r.json();
        if (d.model_loaded) {
            badge.innerHTML = `<span class="status-dot"></span><span>Sẵn sàng · ${d.model_info.device.toUpperCase()}</span>`;
        } else {
            badge.innerHTML = `<span class="status-dot" style="background:#F43F5E;box-shadow:none;"></span><span style="color:#F43F5E;">Chưa load model</span>`;
        }
    } catch {
        badge.innerHTML = `<span class="status-dot" style="background:#F43F5E;box-shadow:none;"></span><span style="color:#F43F5E;">Offline</span>`;
    }
}

async function loadSessions() {
    try {
        const r = await fetch(`${API}/api/sessions`);
        sessions = await r.json();
        renderSessionList();

    } catch (err) {
        console.error('Load sessions error:', err);
    }
}

function renderSessionList() {
    if (sessions.length === 0) {
        sessionList.innerHTML = '<div style="padding:12px;color:var(--text-muted);font-size:14px;">Chưa có trò chuyện nào</div>';
        return;
    }
    sessionList.innerHTML = sessions.map(s => `
        <div class="session-item ${s.id === currentSessionId ? 'active' : ''}"
             data-id="${s.id}" onclick="loadSession('${s.id}')">
            <span style="flex:1;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(s.title)}</span>
            <button class="session-delete" onclick="event.stopPropagation(); deleteSession('${s.id}')" title="Xóa">×</button>
        </div>
    `).join('');
}

async function loadSession(id) {
    currentSessionId = id;
    const session = sessions.find(s => s.id === id);
    deleteBtn.style.display = 'flex';
    renderSessionList();

    try {
        const r = await fetch(`${API}/api/sessions/${id}/messages`);
        const msgs = await r.json();
        chatMessages.innerHTML = '';

        document.body.classList.add('no-animation');
        setWelcomeMode(false);

        msgs.forEach(m => addMessageToDOM(m.role, m.content));

        if (msgs.length === 0) setWelcomeMode(true);

        // Remove no-animation class after layout is calculated
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                document.body.classList.remove('no-animation');
            });
        });

        scrollToBottom();
    } catch (err) {
        console.error('Load messages error:', err);
    }
    if (window.innerWidth <= 768) closeSidebar();
}

async function deleteSession(id) {
    if (!confirm('Xóa cuộc trò chuyện này?')) return;
    try {
        await fetch(`${API}/api/sessions/${id}`, { method: 'DELETE' });
        if (currentSessionId === id) {
            currentSessionId = null;
            chatMessages.innerHTML = '';
            deleteBtn.style.display = 'none';
            setWelcomeMode(true);
        }
        await loadSessions();
    } catch (err) {
        showError('Lỗi xóa: ' + err.message);
    }
}

function newChat() {
    currentSessionId = null;
    chatMessages.innerHTML = '';
    deleteBtn.style.display = 'none';
    setWelcomeMode(true);
    chatInput.value = '';
    chatInput.style.height = 'auto';
    chatInput.focus();
    renderSessionList();
    renderSuggestions();
    randomizeGreeting();
    if (window.innerWidth <= 768) closeSidebar();
}

function autoResize() {
    chatInput.addEventListener('input', () => {
        chatInput.style.height = 'auto';
        chatInput.style.height = Math.min(chatInput.scrollHeight, 200) + 'px';
        const isMultiLine = chatInput.value.includes('\n') || chatInput.scrollHeight > 30;
        chatInput.parentElement.style.borderRadius = isMultiLine ? '24px' : '32px';
        if (chatInput.value.trim().length > 0) {
            sendBtn.style.color = '#fff';
            sendBtn.style.background = 'rgba(255,255,255,0.1)';
        } else {
            sendBtn.style.color = 'var(--text-secondary)';
            sendBtn.style.background = 'transparent';
        }
    });
}

async function sendMessage() {
    const message = chatInput.value.trim();
    if (!message || isWaiting) return;

    setWelcomeMode(false);

    addMessageToDOM('user', message);
    chatInput.value = '';
    chatInput.style.height = 'auto';
    chatInput.parentElement.style.borderRadius = '32px';
    sendBtn.style.color = 'var(--text-secondary)';
    sendBtn.style.background = 'transparent';
    chatInput.focus();

    isWaiting = true;
    sendBtn.disabled = true;

    // Hiển thị trạng thái "đang suy nghĩ"
    const thinkingEl = document.createElement('div');
    thinkingEl.className = 'message bot';
    thinkingEl.innerHTML = `
        <div class="message-avatar">✨</div>
        <div class="message-body">
            <div class="message-content" style="display:flex; gap: 4px; padding: 12px 0;">
                <span style="width: 6px; height: 6px; border-radius: 50%; background: var(--text-muted); animation: bounce 1.4s infinite;"></span>
                <span style="width: 6px; height: 6px; border-radius: 50%; background: var(--text-muted); animation: bounce 1.4s infinite 0.15s;"></span>
                <span style="width: 6px; height: 6px; border-radius: 50%; background: var(--text-muted); animation: bounce 1.4s infinite 0.3s;"></span>
            </div>
        </div>
    `;
    chatMessages.appendChild(thinkingEl);
    scrollToBottom();

    try {
        const res = await fetch(`${API}/api/chat/stream`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, session_id: currentSessionId, max_tokens: 100 }),
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let fullResponse = '';
        let displayedResponse = '';

        let eventQueue = [];
        let isProcessingQueue = false;

        async function processQueue() {
            if (isProcessingQueue || eventQueue.length === 0) return;
            isProcessingQueue = true;

            while (eventQueue.length > 0) {
                const data = eventQueue.shift();

                if (data.type === 'session') {
                    currentSessionId = data.session_id;
                    if (data.is_new) deleteBtn.style.display = 'flex';
                }

                if (data.type === 'token') {
                    const newChunk = data.content.substring(fullResponse.length);
                    fullResponse = data.content;

                    let contentDiv = thinkingEl.querySelector('.message-content');
                    if (contentDiv) {
                        contentDiv.style = "";
                        for (let i = 0; i < newChunk.length; i++) {
                            displayedResponse += newChunk[i];
                            contentDiv.innerHTML = formatContent(displayedResponse) + '<span class="streaming-cursor"></span>';
                            scrollToBottom();
                            await new Promise(r => setTimeout(r, 15)); // Giả lập gõ từng chữ 15ms
                        }
                        renderMath(contentDiv);
                    }
                }

                if (data.type === 'done') {
                    displayedResponse = fullResponse;
                    let contentDiv = thinkingEl.querySelector('.message-content');
                    if (contentDiv) {
                        contentDiv.innerHTML = formatContent(fullResponse);
                        renderMath(contentDiv);

                        const actionsHtml = `
                            <div class="message-actions">
                                <button class="msg-action-btn" onclick="speakMessage(this)" title="Đọc văn bản">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
                                </button>
                                <button class="msg-action-btn" onclick="copyMessage(this)" title="Sao chép">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>
                                </button>
                            </div>
                        `;
                        thinkingEl.querySelector('.message-body').insertAdjacentHTML('beforeend', actionsHtml);

                        if (data.tokens !== undefined) {
                            const metaHtml = `
                                <div class="message-meta">
                                    <span class="meta-badge">⚡ ${Math.round(data.time_ms)}ms</span>
                                    <span class="meta-badge">🪙 ${data.tokens} tokens</span>
                                </div>
                            `;
                            thinkingEl.querySelector('.message-body').insertAdjacentHTML('beforeend', metaHtml);
                        }
                    }
                    scrollToBottom();
                    await loadSessions();
                }
            }
            isProcessingQueue = false;
        }

        let chunkIndex = 0;
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const textChunk = decoder.decode(value, { stream: true });
            console.log(`[Chunk #${++chunkIndex}] Received length: ${textChunk.length}`);
            buffer += textChunk;
            const lines = buffer.split('\n');
            buffer = lines.pop();

            for (const line of lines) {
                if (!line.startsWith('data: ')) continue;
                try {
                    const data = JSON.parse(line.slice(6));
                    eventQueue.push(data);
                } catch (e) { }
            }
            processQueue();
        }

        // Wait for queue to finish before resolving sendMessage
        while (isProcessingQueue) {
            await new Promise(r => setTimeout(r, 50));
        }
    } catch (err) {
        thinkingEl.remove();
        addMessageToDOM('bot', `Lỗi: ${err.message}`);
    } finally {
        isWaiting = false;
        sendBtn.disabled = false;
    }
}

function addMessageToDOM(role, content, stats = null) {
    const el = document.createElement('div');
    el.className = `message ${role}`;

    let metaHtml = '';
    if (stats) {
        metaHtml = `
            <div class="message-meta">
                <span class="meta-badge">⚡ ${Math.round(stats.time)}ms</span>
                <span class="meta-badge">🪙 ${stats.tokens} tokens</span>
            </div>
        `;
    }

    if (role === 'user') {
        el.innerHTML = `<div class="message-body"><div class="message-content">${escapeHtml(content).replace(/\n/g, '<br>')}</div></div>`;
    } else {
        el.innerHTML = `
            <div class="message-avatar">✨</div>
            <div class="message-body">
                <div class="message-content">${formatContent(content)}</div>
                <div class="message-actions">
                    <button class="msg-action-btn" onclick="speakMessage(this)" title="Đọc văn bản">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
                    </button>
                    <button class="msg-action-btn" onclick="copyMessage(this)" title="Sao chép">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>
                    </button>
                </div>
                ${metaHtml}
            </div>
        `;
    }
    chatMessages.appendChild(el);
    renderMath(el.querySelector('.message-content'));
    scrollToBottom();
}

function formatContent(text) {
    if (typeof marked !== 'undefined' && marked.parse) {
        let mathBlocks = [];

        // Extract $$ ... $$
        text = text.replace(/\$\$([\s\S]*?)\$\$/g, (m) => {
            mathBlocks.push(m);
            return `@@MATH_BLOCK_${mathBlocks.length - 1}@@`;
        });
        // Extract \[ ... \]
        text = text.replace(/\\\[([\s\S]*?)\\\]/g, (m) => {
            mathBlocks.push(m);
            return `@@MATH_BLOCK_${mathBlocks.length - 1}@@`;
        });
        // Extract $ ... $
        text = text.replace(/\$([^\n]*?)\$/g, (m) => {
            mathBlocks.push(m);
            return `@@MATH_BLOCK_${mathBlocks.length - 1}@@`;
        });
        // Extract \( ... \)
        text = text.replace(/\\\(([\s\S]*?)\\\)/g, (m) => {
            mathBlocks.push(m);
            return `@@MATH_BLOCK_${mathBlocks.length - 1}@@`;
        });

        let html = marked.parse(text);

        // Restore math blocks
        mathBlocks.forEach((block, i) => {
            html = html.replace(`@@MATH_BLOCK_${i}@@`, block);
        });

        return html;
    }
    return escapeHtml(text).replace(/\n/g, '<br>');
}

function escapeHtml(t) {
    const d = document.createElement('div');
    d.textContent = t;
    return d.innerHTML;
}

function renderMath(el) {
    if (typeof renderMathInElement === 'function' && el) {
        try {
            renderMathInElement(el, {
                delimiters: [
                    { left: '$$', right: '$$', display: true },
                    { left: '\\[', right: '\\]', display: true },
                    { left: '$', right: '$', display: false },
                    { left: '\\(', right: '\\)', display: false },
                ], throwOnError: false
            });
        } catch (_) { }
    }
}

function scrollToBottom() {
    requestAnimationFrame(() => {
        chatContainer.scrollTo({ top: chatContainer.scrollHeight, behavior: 'smooth' });
    });
}

window.askSuggestion = function(title) {
    const topic = suggestionTopics.find(t => t.title === title);
    if (!topic) return;
    const randomQ = topic.questions[Math.floor(Math.random() * topic.questions.length)];
    chatInput.value = randomQ;
    sendMessage();
}

// Sidebar toggle logic (Gemini style)
function toggleSidebarDesktop() {
    sidebar.classList.toggle('collapsed');
}

function toggleSidebarMobile() {
    sidebar.classList.toggle('mobile-open');
    sidebarOverlay.classList.toggle('show');
}

function closeSidebar() {
    sidebar.classList.remove('mobile-open');
    sidebarOverlay.classList.remove('show');
}

window.speakMessage = function (btn) {
    const contentEl = btn.closest('.message-body').querySelector('.message-content');
    if (!contentEl) return;
    const text = contentEl.textContent;
    window.speechSynthesis.cancel();

    let textToSpeak = text;
    // Xử lý phát âm một số từ tiếng Anh/Toán học chuyên ngành để giọng tiếng Việt đọc không bị phô
    const replacements = {
        'token': 'tô-cần', 'tokens': 'tô-cần', 'model': 'mô-đồ', 'bot': 'bót', 'chat': 'chát', 'AI': 'ây-ai',
        'Google': 'gu-gồ', 'Gemini': 'giê-mi-nai', 'Dijkstra': 'đai-xtra', 'Euler': 'oi-lơ', 'Hamilton': 'ha-min-tơn',
        'Dirichlet': 'đi-rích-lê', 'Kruskal': 'cơ-rút-x-can', 'Prim': 'p-rim', 'Bool': 'bun', 'logic': 'lô-gích',
        'random': 'ran-đôm', 'streaming': 'xì-tơ-rim-ming', 'app': 'áp', 'web': 'oép', 'API': 'ây-pi-ai',
        'graph': 'g-ráp', 'tree': 't-ri', 'node': 'nốt', 'vertex': 'vơ-tếch', 'edge': 'ết-giơ', 'cycle': 'sai-cồ', 
        'path': 'pát', 'circuit': 'sơ-cợt', 'function': 'phân-sần', 'relation': 'ri-lây-sần', 'set': 'sét', 'map': 'máp',
        'algorithm': 'an-gô-ri-dầm', 'array': 'a-rây', 'matrix': 'ma-trích', 'machine': 'mơ-sin', 'learning': 'lơn-ninh', 
        'deep': 'đíp', 'NLP': 'en-eo-pi', 'Large': 'lát-giơ', 'Language': 'lan-guỵch', 'training': 'tren-ninh', 
        'test': 'tét', 'dataset': 'đa-ta-sét', 'prompt': 'p-rôm', 'data': 'đa-ta', 'code': 'cốt', 'file': 'phai', 
        'folder': 'phâu-đờ', 'server': 'sơ-vờ', 'client': 'cờ-lai-ừn', 'user': 'diu-dờ', 'system': 'sít-tầm', 
        'network': 'nét-uộc', 'internet': 'in-tơ-nét', 'computer': 'com-piu-tờ', 'science': 'sai-ừn', 'math': 'mát', 
        'mathematics': 'mát-thờ-ma-tích', 'text': 'tách', 'content': 'con-ten', 'message': 'mét-sịt', 'input': 'in-pút',
        'output': 'ao-pút', 'button': 'bút-tần', 'click': 'cờ-lích', 'error': 'e-ro', 'bug': 'bấc', 'fix': 'phích',
        'update': 'ấp-đết', 'download': 'đao-lót', 'upload': 'ấp-lót', 'install': 'in-xtôn', 'setup': 'sét-ấp',
        'run': 'rân', 'start': 'xì-tạt', 'stop': 'xì-tốp', 'pause': 'pao', 'play': 'pờ-lây', 'audio': 'ao-đi-ô',
        'video': 'vi-đi-ô', 'image': 'i-mết', 'picture': 'pích-chờ', 'sound': 'sao', 'voice': 'voi', 'speak': 'xờ-pích',
        'read': 'rít', 'write': 'rai', 'listen': 'lít-sần', 'hear': 'hia', 'see': 'xi', 'look': 'lúc', 'watch': 'goát',
        'english': 'inh-lích', 'vietnamese': 'việt-nam-mít', 'language': 'lan-guỵch', 'word': 'uộc', 'sentence': 'xen-tần',
        'paragraph': 'pa-ra-gờ-ráp', 'page': 'pây', 'book': 'búc', 'document': 'đo-cu-mần', 'paper': 'pây-pờ',
        'student': 'xì-tiu-đần', 'teacher': 'tít-chờ', 'school': 'xì-cun', 'university': 'diu-ni-vơ-xi-ti', 'college': 'co-lệch'
    };
    for (const [word, phonetic] of Object.entries(replacements)) {
        const regex = new RegExp(`\\b${word}\\b`, 'gi');
        textToSpeak = textToSpeak.replace(regex, phonetic);
    }

    const utterance = new SpeechSynthesisUtterance(textToSpeak);

    const voices = window.speechSynthesis.getVoices();
    const viVoices = voices.filter(v => v.lang.includes('vi'));

    // Ưu tiên: Google (chị Google), HoaiMy (nữ Microsoft), hoặc các giọng có chữ female/nữ
    let selectedVoice = viVoices.find(v => v.name.includes('Google') || v.name.includes('HoaiMy') || v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('nữ'));

    // Nếu không có, cố gắng tìm một giọng tiếng Việt không phải giọng nam mặc định "Microsoft An"
    if (!selectedVoice) {
        selectedVoice = viVoices.find(v => !/\b(an|nam)\b/i.test(v.name));
    }
    // Hết cách thì đành lấy giọng đầu tiên
    if (!selectedVoice && viVoices.length > 0) {
        selectedVoice = viVoices[0];
    }

    if (selectedVoice) {
        utterance.voice = selectedVoice;
    }

    utterance.lang = 'vi-VN';
    utterance.rate = 1.0;
    utterance.pitch = 1.1;

    window.speechSynthesis.speak(utterance);

    const originalColor = btn.style.color;
    btn.style.color = 'var(--text-primary)';
    utterance.onend = () => { btn.style.color = originalColor; };
}

window.copyMessage = function (btn) {
    const contentEl = btn.closest('.message-body').querySelector('.message-content');
    if (!contentEl) return;
    const text = contentEl.textContent;

    navigator.clipboard.writeText(text).then(() => {
        const originalHTML = btn.innerHTML;
        btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/></svg>';
        setTimeout(() => { btn.innerHTML = originalHTML; }, 2000);
    });
}

chatInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
});

sendBtn.addEventListener('click', sendMessage);
newChatBtn.addEventListener('click', newChat);

if (menuToggle) menuToggle.addEventListener('click', toggleSidebarDesktop);
if (menuToggleMobile) menuToggleMobile.addEventListener('click', toggleSidebarMobile);
sidebarOverlay.addEventListener('click', closeSidebar);

// Theme Toggle Logic
const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeIcon = document.getElementById('themeIcon');
const themeText = document.getElementById('themeText');

// Load saved theme
const savedTheme = localStorage.getItem('theme') || 'dark';
if (savedTheme === 'light') {
    document.body.setAttribute('data-theme', 'light');
    themeIcon.textContent = '🌙';
    themeText.textContent = 'Giao diện Tối';
}

themeToggleBtn.addEventListener('click', () => {
    document.body.classList.add('theme-transition');
    void document.body.offsetWidth; // Force reflow

    const currentTheme = document.body.getAttribute('data-theme');
    if (currentTheme === 'light') {
        document.body.removeAttribute('data-theme');
        localStorage.setItem('theme', 'dark');
        themeIcon.textContent = '☀️';
        themeText.textContent = 'Giao diện Sáng';
    } else {
        document.body.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
        themeIcon.textContent = '🌙';
        themeText.textContent = 'Giao diện Tối';
    }

    setTimeout(() => {
        document.body.classList.remove('theme-transition');
    }, 350);
});
deleteBtn.addEventListener('click', () => { if (currentSessionId) deleteSession(currentSessionId); });

// Thêm keyframes cho loading dots (suy nghĩ)
const styleSheet = document.createElement("style");
styleSheet.textContent = `
    @keyframes bounce {
        0%, 100% { transform: translateY(0); opacity: 0.5; }
        50% { transform: translateY(-3px); opacity: 1; }
    }
`;
document.head.appendChild(styleSheet);

// Preload voices
if (window.speechSynthesis && window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}
