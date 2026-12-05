let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    document.getElementById('install-app')?.removeAttribute('hidden');
});

window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    document.getElementById('install-app')?.setAttribute('hidden', '');
});

document.addEventListener('DOMContentLoaded', () => {
    const ADMIN_URL = atob("aHR0cHM6Ly96YWxvLm1lLzA1ODQ1NTY1NTY=");

    // Khởi tạo liên kết Zalo an toàn (bảo vệ thông tin cá nhân khỏi bot thu thập số điện thoại)
    document.querySelectorAll('[data-zalo-link]').forEach((link) => {
        link.href = ADMIN_URL;
        link.target = '_blank';
        link.rel = 'nofollow noopener noreferrer';
    });
    document.addEventListener('click', (e) => {
        const zaloBtn = e.target.closest('[data-zalo-link]');
        if (zaloBtn) {
            e.preventDefault();
            window.open(ADMIN_URL, '_blank', 'noopener,noreferrer');
        }
    });

    const qrOpen = document.getElementById('qr-open');
    const shareBtn = document.getElementById('share-btn');

    const certificateModal = document.getElementById('certificate-modal');
    const certificatePreview = document.getElementById('certificate-preview');
    const certificateModalTitle = document.getElementById('certificate-modal-title');
    const certificateClose = document.getElementById('certificate-close');
    const installAppBtn = document.getElementById('install-app');
    const appToast = document.getElementById('app-toast');
    let toastTimer;
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

    if (isIos && !isStandalone) installAppBtn?.removeAttribute('hidden');

    function showAppToast(message) {
        if (!appToast) return;
        appToast.textContent = message;
        appToast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => appToast.classList.remove('show'), 2600);
    }

    installAppBtn?.addEventListener('click', async () => {
        if (!deferredInstallPrompt) {
            showAppToast(isIos
                ? 'Chạm Chia sẻ, sau đó chọn “Thêm vào MH chính”.'
                : 'Mở menu trình duyệt và chọn “Cài đặt ứng dụng”.');
            return;
        }

        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        installAppBtn.setAttribute('hidden', '');
    });

    const appContainer = document.querySelector('.container');
    const appViews = [...document.querySelectorAll('[data-view]')];
    const validViews = new Set(appViews.map((view) => view.dataset.view));

    // Support legacy hash redirection
    const currentHash = (window.location.hash || '').toLowerCase();
    if (currentHash === '#projects') {
        window.location.replace('/du-an/');
        return;
    } else if (currentHash === '#services') {
        window.location.replace('/dich-vu/');
        return;
    } else if (currentHash === '#certificates') {
        window.location.replace('/chung-nhan/');
        return;
    } else if (currentHash === '#home') {
        if (window.history.replaceState) {
            window.history.replaceState(null, '', window.location.pathname);
        }
    }

    if (appViews.length > 1) {
        function showAppView(requestedView, updateHistory = false) {
            const viewName = validViews.has(requestedView) ? requestedView : 'home';

            appViews.forEach((view) => {
                const isActive = view.dataset.view === viewName;
                view.classList.toggle('is-active', isActive);
                view.setAttribute('aria-hidden', String(!isActive));
            });

            document.body.dataset.currentView = viewName;
            document.querySelectorAll('[data-nav-view]').forEach((item) => {
                item.classList.toggle('active', item.dataset.navView === viewName);
            });

            if (updateHistory && window.location.hash !== `#${viewName}`) {
                window.history.pushState({ view: viewName }, '', `#${viewName}`);
            }

            appContainer?.scrollTo({ top: 0, behavior: 'auto' });
        }

        document.querySelectorAll('a[href^="#"]').forEach((link) => {
            link.addEventListener('click', (event) => {
                const targetHash = link.getAttribute('href');
                if (targetHash === '#projects') {
                    window.location.href = '/du-an/';
                    return;
                }
                if (targetHash === '#services') {
                    window.location.href = '/dich-vu/';
                    return;
                }
                if (targetHash === '#certificates') {
                    window.location.href = '/chung-nhan/';
                    return;
                }
                if (targetHash === '#home') {
                    window.location.href = '/';
                    return;
                }
                const viewName = targetHash.slice(1);
                if (!validViews.has(viewName)) return;
                event.preventDefault();
                showAppView(viewName, true);
            });
        });

        window.addEventListener('popstate', () => {
            showAppView(window.location.hash.slice(1) || 'home');
        });

        showAppView(window.location.hash.slice(1) || 'home');
    } else if (appViews.length === 1) {
        appViews[0].classList.add('is-active');
        appViews[0].setAttribute('aria-hidden', 'false');
    }

    window.addEventListener('offline', () => showAppToast('Bạn đang ngoại tuyến. Nội dung đã lưu vẫn có thể xem.'));
    window.addEventListener('online', () => showAppToast('Đã kết nối lại Internet.'));

    function closeCertificateModal() {
        certificateModal?.classList.remove('active');
        certificateModal?.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
    }

    document.querySelectorAll('.certificate-card').forEach((card) => {
        card.addEventListener('click', () => {
            const image = card.dataset.certificateImage;
            const title = card.dataset.certificateTitle || 'Chứng nhận';
            certificatePreview.src = image;
            certificatePreview.alt = `Chứng nhận ${title} của Lâm Nhật Minh`;
            certificateModalTitle.textContent = title;
            certificateModal.classList.add('active');
            certificateModal.setAttribute('aria-hidden', 'false');
            document.body.classList.add('modal-open');
            certificateClose.focus();
        });
    });

    certificateClose?.addEventListener('click', closeCertificateModal);

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && certificateModal?.classList.contains('active')) {
            closeCertificateModal();
        }
    });

    // Close on click outside
    window.addEventListener('click', (e) => {
        if (certificateModal && e.target === certificateModal) closeCertificateModal();
    });

    // Share Logic
    shareBtn?.addEventListener('click', async (e) => {
        e.preventDefault();
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'NHẬT MINH marcom',
                    text: 'Kết nối với NHẬT MINH marcom - Chuyên gia Marketing & AI',
                    url: window.location.href
                });
            } catch (err) {
                console.log('Error sharing:', err);
            }
        } else {
            // Fallback: Copy to clipboard
            const dummy = document.createElement('input');
            document.body.appendChild(dummy);
            dummy.value = window.location.href;
            dummy.select();
            document.execCommand('copy');
            document.body.removeChild(dummy);
            alert('Đã sao chép liên kết vào bộ nhớ tạm!');
        }
    });

    // Save a complete vCard so mobile browsers can open the native contact flow.
    const saveBtn = document.getElementById('save-contact-btn');
    function saveContact(e) {
        e.preventDefault();
        const vcard = [
            'BEGIN:VCARD',
            'VERSION:3.0',
            'N:Minh;Lam Nhat;;;',
            'FN:Lâm Nhật Minh (MINH marcom)',
            'ORG:NHẬT MINH marcom',
            'TITLE:Marketing & AI Consultant',
            'EMAIL;TYPE=INTERNET:hi@lnm.vn',
            'URL:https://lnm.vn/',
            'X-SOCIALPROFILE;TYPE=facebook:https://www.facebook.com/nhatminh1911/',
            'NOTE:Marketing\, AI\, tự động hóa và phát triển sản phẩm số.',
            'END:VCARD'
        ].join('\r\n');

        const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
        const url = window.URL.createObjectURL(blob);
        const newLink = document.createElement('a');
        newLink.href = url;
        newLink.setAttribute('download', 'MINH-marcom.vcf');
        document.body.appendChild(newLink);
        newLink.click();
        newLink.remove();
        window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
        showAppToast('Đang mở danh thiếp để lưu vào điện thoại.');
    }

    saveBtn?.addEventListener('click', saveContact);
    qrOpen?.addEventListener('click', saveContact);

    // Keep the mobile app bar visually separated as content scrolls underneath.
    appContainer?.addEventListener('scroll', () => {
        document.querySelector('.app-bar')?.classList.toggle('is-scrolled', appContainer.scrollTop > 16);
    });

    // ==========================================
    // CHATBOT WIDGET LOGIC (DRAGGABLE & INTERACTIVE)
    // ==========================================
    const chatbotWidget = document.getElementById('chatbot-widget');
    const chatbotPanel = document.getElementById('chatbot-panel');
    const chatbotToggle = document.getElementById('chatbot-toggle');
    const chatbotClose = document.getElementById('chatbot-close');
    const chatbotDismiss = document.getElementById('chatbot-dismiss');
    const chatbotForm = document.getElementById('chatbot-form');
    const chatbotInput = document.getElementById('chatbot-input');
    const chatbotMessages = document.getElementById('chatbot-messages');
    const chatbotTypeBubble = document.getElementById('chatbot-type-bubble');
    const chatbotTypeText = document.getElementById('chatbot-type-text');

    if (chatbotWidget && chatbotToggle) {
        let isChatbotDismissed = false;
        try {
            isChatbotDismissed = window.sessionStorage.getItem('minhChatbotDismissed') === '1';
        } catch (error) {
            isChatbotDismissed = false;
        }
        chatbotWidget.hidden = isChatbotDismissed;

        let isDragging = false;
        let startX = 0;
        let startY = 0;
        let initialLeft = 0;
        let initialTop = 0;
        let dragDistance = 0;
        let isWidgetLeft = false;

        // --- TYPEWRITER CALLOUT BUBBLE ---
        const calloutMessages = [
            'Hỏi Minh về Prompt AI...',
            'Tư vấn thiết lập tự động hóa...',
            'Cần mẫu Prompt theo ngành?',
            'Xem bộ chứng nhận & dự án...'
        ];
        let currentCalloutIndex = 0;
        let typewriterTimer = null;
        let isTypewriting = false;

        function typeText(text, onComplete) {
            if (!chatbotTypeText) return;
            isTypewriting = true;
            chatbotTypeText.textContent = '';
            let charIndex = 0;

            function nextChar() {
                if (charIndex < text.length) {
                    chatbotTypeText.textContent += text.charAt(charIndex);
                    charIndex++;
                    typewriterTimer = setTimeout(nextChar, 50);
                } else {
                    isTypewriting = false;
                    if (onComplete) typewriterTimer = setTimeout(onComplete, 3500);
                }
            }
            nextChar();
        }

        function eraseText(onComplete) {
            if (!chatbotTypeText) return;
            isTypewriting = true;

            function prevChar() {
                const current = chatbotTypeText.textContent;
                if (current.length > 0) {
                    chatbotTypeText.textContent = current.slice(0, -1);
                    typewriterTimer = setTimeout(prevChar, 30);
                } else {
                    isTypewriting = false;
                    if (onComplete) typewriterTimer = setTimeout(onComplete, 400);
                }
            }
            prevChar();
        }

        function cycleTypewriter() {
            if (isChatbotDismissed || chatbotWidget.classList.contains('is-open') || isDragging) return;
            const message = calloutMessages[currentCalloutIndex];
            typeText(message, () => {
                eraseText(() => {
                    currentCalloutIndex = (currentCalloutIndex + 1) % calloutMessages.length;
                    cycleTypewriter();
                });
            });
        }

        // Start typewriter callout after 1.5s
        setTimeout(cycleTypewriter, 1500);

        // --- DRAGGABLE & MAGNETIC SNAP ---
        function onPointerDown(e) {
            if (e.target.closest('#chatbot-panel') || e.target.closest('#chatbot-close')) return;
            isDragging = false;
            dragDistance = 0;
            startX = e.clientX;
            startY = e.clientY;

            const rect = chatbotWidget.getBoundingClientRect();
            initialLeft = rect.left;
            initialTop = rect.top;

            chatbotWidget.setPointerCapture?.(e.pointerId);
            window.addEventListener('pointermove', onPointerMove);
            window.addEventListener('pointerup', onPointerUp);
            window.addEventListener('pointercancel', onPointerUp);
        }

        function onPointerMove(e) {
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            dragDistance = Math.hypot(dx, dy);

            if (dragDistance > 6) {
                if (!isDragging) {
                    isDragging = true;
                    chatbotWidget.classList.add('is-dragging');
                    clearTimeout(typewriterTimer);
                    if (chatbotTypeBubble) chatbotTypeBubble.setAttribute('aria-hidden', 'true');
                }

                let newLeft = initialLeft + dx;
                let newTop = initialTop + dy;

                const maxLeft = window.innerWidth - chatbotWidget.offsetWidth - 12;
                const maxTop = window.innerHeight - chatbotWidget.offsetHeight - 12;
                newLeft = Math.max(12, Math.min(newLeft, maxLeft));
                newTop = Math.max(12, Math.min(newTop, maxTop));

                chatbotWidget.style.left = `${newLeft}px`;
                chatbotWidget.style.top = `${newTop}px`;
                chatbotWidget.style.right = 'auto';
                chatbotWidget.style.bottom = 'auto';
            }
        }

        function onPointerUp(e) {
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', onPointerUp);
            window.removeEventListener('pointercancel', onPointerUp);

            if (isDragging) {
                chatbotWidget.classList.remove('is-dragging');

                const rect = chatbotWidget.getBoundingClientRect();
                const windowWidth = window.innerWidth;
                const windowHeight = window.innerHeight;

                // Snap magnetically to left or right edge
                isWidgetLeft = rect.left + rect.width / 2 < windowWidth / 2;
                const targetLeft = isWidgetLeft ? 16 : windowWidth - rect.width - 16;
                const targetTop = Math.max(16, Math.min(rect.top, windowHeight - rect.height - 80));

                chatbotWidget.style.transition = 'all 240ms cubic-bezier(0.16, 1, 0.3, 1)';
                chatbotWidget.style.left = `${targetLeft}px`;
                chatbotWidget.style.top = `${targetTop}px`;

                if (isWidgetLeft) {
                    chatbotWidget.classList.add('is-left');
                } else {
                    chatbotWidget.classList.remove('is-left');
                }

                setTimeout(() => {
                    chatbotWidget.style.transition = '';
                    isDragging = false;
                }, 260);
            }
        }

        chatbotToggle.addEventListener('pointerdown', onPointerDown);

        // --- OPEN / CLOSE PANEL ---
        function openChatPanel() {
            chatbotWidget.classList.add('is-open');
            chatbotPanel?.classList.add('is-open');
            chatbotPanel?.setAttribute('aria-hidden', 'false');
            chatbotToggle.setAttribute('aria-expanded', 'true');

            if (chatbotTypeBubble) chatbotTypeBubble.setAttribute('aria-hidden', 'true');
            clearTimeout(typewriterTimer);

            if (chatbotMessages) {
                chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
            }
            setTimeout(() => chatbotInput?.focus(), 150);
        }

        function closeChatPanel() {
            chatbotWidget.classList.remove('is-open');
            chatbotPanel?.classList.remove('is-open');
            chatbotPanel?.setAttribute('aria-hidden', 'true');
            chatbotToggle.setAttribute('aria-expanded', 'false');

            if (!isTypewriting) cycleTypewriter();
        }

        chatbotToggle.addEventListener('click', (e) => {
            if (dragDistance > 6) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }

            if (chatbotWidget.classList.contains('is-open')) {
                closeChatPanel();
            } else {
                openChatPanel();
            }
        });

        chatbotClose?.addEventListener('click', closeChatPanel);

        chatbotDismiss?.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            isChatbotDismissed = true;
            clearTimeout(typewriterTimer);
            closeChatPanel();
            chatbotWidget.hidden = true;
            try {
                window.sessionStorage.setItem('minhChatbotDismissed', '1');
            } catch (error) {
                // The widget still stays hidden for the current page view.
            }
        });

        // Close on click outside widget
        document.addEventListener('click', (e) => {
            if (chatbotWidget.classList.contains('is-open') && !chatbotWidget.contains(e.target)) {
                closeChatPanel();
            }
        });

        // --- CHAT MESSAGES & BOT LOGIC ---
        function addChatMessage(content, sender = 'bot') {
            if (!chatbotMessages) return;
            const messageElem = document.createElement('p');
            messageElem.className = `chat-message ${sender}`;
            messageElem.textContent = content;
            chatbotMessages.appendChild(messageElem);
            chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
        }

        function generateBotReply(userText) {
            const text = userText.toLowerCase();

            if (text.includes('giá') || text.includes('chi phí') || text.includes('bao nhiêu') || text.includes('prompt')) {
                return 'Minh tư vấn và báo lộ trình phù hợp theo từng nhu cầu cụ thể. Bạn hãy nhắn trực tiếp qua Zalo 0584556556 để được tư vấn chi tiết nhé!';
            }
            if (text.includes('tư vấn') || text.includes('doanh nghiệp') || text.includes('tự động') || text.includes('automation') || text.includes('quy trình')) {
                return 'Minh hỗ trợ Tư vấn & Xây dựng hệ thống AI / Tự động hóa cho cá nhân và doanh nghiệp. Bạn có thể nhắn trực tiếp qua Zalo 0584556556 để trao đổi cụ thể nhé!';
            }
            if (text.includes('chứng nhận') || text.includes('bằng cấp') || text.includes('certificate') || text.includes('học')) {
                return 'Minh sở hữu các chứng nhận chuyên sâu về Marketing, Prompt Engineering & AI. Bạn có thể chuyển sang trang "Chứng nhận" để xem chi tiết ảnh phóng to!';
            }
            if (text.includes('dự án') || text.includes('sản phẩm') || text.includes('portfolio') || text.includes('website')) {
                return 'Bạn có thể xem các dự án thực tế Minh đã thực hiện tại mục "Dự án". Minh chuyên phát triển landing page, web app và giải pháp AI.';
            }
            if (text.includes('zalo') || text.includes('sđt') || text.includes('điện thoại') || text.includes('liên hệ') || text.includes('gặp') || text.includes('gọi')) {
                return 'Bạn có thể nhắn trực tiếp với Minh qua Zalo 0584556556 hoặc gửi email về hi@lnm.vn!';
            }
            return 'Cảm ơn bạn đã nhắn tin! Bạn có thể xem các mục Dịch vụ, Dự án hoặc nhắn Zalo 0584556556 để được tư vấn nhanh nhất nhé!';
        }

        // Handle quick action buttons
        document.querySelectorAll('[data-chat-view]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const targetView = btn.dataset.chatView;

                if (targetView === 'services') {
                    showAppView('services', true);
                    addChatMessage('Đã chuyển tới mục Dịch vụ. Bạn có thể nhắn Zalo 0584556556 để được Minh tư vấn trực tiếp!', 'bot');
                } else if (targetView === 'projects') {
                    showAppView('projects', true);
                    addChatMessage('Đã chuyển tới danh mục Dự án nổi bật của Minh!', 'bot');
                } else if (targetView === 'certificates') {
                    showAppView('certificates', true);
                    addChatMessage('Đã mở danh sách Chứng nhận & Bằng cấp của Minh!', 'bot');
                }
            });
        });

        // Form submit message
        chatbotForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            const message = chatbotInput?.value.trim();
            if (!message) return;

            addChatMessage(message, 'user');
            chatbotInput.value = '';

            setTimeout(() => {
                const reply = generateBotReply(message);
                addChatMessage(reply, 'bot');
            }, 450);
        });
    }

    if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
        navigator.serviceWorker.register('./service-worker.js').catch((error) => {
            console.log('Service worker registration failed:', error);
        });
    }
});
