// Socket.io Real-Time Chat Handler, Online Presence, Read Sync, Negotiation & Arabic i18n

let socket = null;
let currentChatId = null;
let activeChatTargetUserId = null;
let activeConversations = [];

document.addEventListener('DOMContentLoaded', async () => {
  if (!document.getElementById('chatContainer')) return;

  if (!currentUser) {
    setTimeout(() => {
      if (!currentUser) window.location.href = '/login.html';
    }, 500);
  }

  socket = io();

  socket.on('user_online_res', (data) => {
    updateOnlineBadgeUI(data.user_id, data.is_online);
  });

  socket.on('user_status_changed', (data) => {
    updateOnlineBadgeUI(data.user_id, data.is_online);
  });

  socket.on('receive_message', (msg) => {
    if (msg.chat_id == currentChatId) {
      appendMessageToChat(msg);
      fetch(`/api/chat/${currentChatId}/messages`);
    }
    loadConversations();
  });

  socket.on('chat_error', (data) => {
    showAlert(data.message, 'error');
  });

  const urlParams = new URLSearchParams(window.location.search);
  const chatIdFromUrl = urlParams.get('chat_id');

  updateChatInputTranslations();
  await loadConversations();

  if (chatIdFromUrl) {
    selectChat(chatIdFromUrl);
  }

  const messageForm = document.getElementById('messageForm');
  if (messageForm) {
    messageForm.addEventListener('submit', (e) => {
      e.preventDefault();
      sendChatMessage();
    });
  }

  const offerBtn = document.getElementById('makeOfferBtn');
  if (offerBtn) {
    offerBtn.addEventListener('click', openOfferModal);
  }

  const offerForm = document.getElementById('offerForm');
  if (offerForm) {
    offerForm.addEventListener('submit', handleOfferFormSubmit);
  }
});

// Re-render chat UI on language change
window.addEventListener('langChanged', () => {
  updateChatInputTranslations();
  if (currentChatId) {
    selectChat(currentChatId);
  }
  loadConversations();
});

function updateChatInputTranslations() {
  const offerBtn = document.getElementById('makeOfferBtn');
  const msgInput = document.getElementById('messageInput');

  if (offerBtn) {
    offerBtn.innerHTML = currentLang === 'ar'
      ? `<i class="fa-solid fa-handshake me-1.5 text-amber-600"></i> تقديم عرض سعر`
      : `<i class="fa-solid fa-handshake me-1.5 text-amber-600"></i> Faire une offre`;
  }

  if (msgInput) {
    msgInput.placeholder = currentLang === 'ar' ? 'اكتب رسالتك هنا...' : 'Écrivez votre message...';
  }
}

// Load conversations list
async function loadConversations() {
  const conversationsList = document.getElementById('conversationsList');
  if (!conversationsList) return;

  try {
    const res = await fetch('/api/chat/conversations');
    const data = await res.json();

    if (data.success) {
      activeConversations = data.conversations;

      if (activeConversations.length === 0) {
        conversationsList.innerHTML = `
          <div class="text-center py-10 px-4 text-slate-400">
            <i class="fa-regular fa-comments text-3xl mb-2"></i>
            <p class="text-xs">${currentLang === 'ar' ? 'لا توجد محادثات حتى الآن.' : 'Aucune discussion pour le moment.'}</p>
          </div>
        `;
        return;
      }

      conversationsList.innerHTML = activeConversations.map(conv => {
        const isActive = conv.chat_id == currentChatId;
        const img = (conv.listing_images && conv.listing_images.length > 0) ? conv.listing_images[0] : 'https://via.placeholder.com/100';
        const cleanMsg = conv.last_message && conv.last_message.includes('<img') ? '📷 [Photo]' : (conv.last_message || 'Nouvelle conversation');

        return `
          <button onclick="selectChat(${conv.chat_id})" class="w-full p-3 flex items-center space-x-3 ${currentLang === 'ar' ? 'space-x-reverse' : ''} border-b border-slate-100 hover:bg-slate-50 transition ${isActive ? 'bg-emerald-50/70 border-l-4 border-l-emerald-600' : ''}">
            <img src="${img}" class="w-12 h-12 rounded-lg object-cover border border-slate-200">
            <div class="flex-1 text-left overflow-hidden ${currentLang === 'ar' ? 'text-right' : ''}">
              <div class="flex justify-between items-baseline">
                <h4 class="font-bold text-sm text-slate-800 truncate">${conv.other_party.name}</h4>
                <span class="text-[10px] text-slate-400">${conv.last_message_time ? new Date(conv.last_message_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}</span>
              </div>
              <p class="text-xs font-semibold text-emerald-600 truncate mb-0.5">${conv.listing_title}</p>
              <p class="text-xs text-slate-500 truncate">${cleanMsg}</p>
            </div>
          </button>
        `;
      }).join('');
    }
  } catch (err) {
    console.error('Error loading conversations:', err);
  }
}

// Select an active conversation & query target online status
async function selectChat(chatId) {
  currentChatId = chatId;
  socket.emit('join_chat', { chat_id: chatId });

  const newUrl = `${window.location.pathname}?chat_id=${chatId}`;
  window.history.pushState({ path: newUrl }, '', newUrl);

  const badge = document.getElementById('msgBadgeCount');
  if (badge) {
    badge.textContent = '0';
    badge.classList.add('hidden');
  }

  loadConversations();

  const chatHeader = document.getElementById('chatHeader');
  const messagesBox = document.getElementById('messagesBox');
  const chatInputContainer = document.getElementById('chatInputContainer');

  messagesBox.innerHTML = `<div class="text-center py-10 text-slate-400"><i class="fa-solid fa-spinner fa-spin text-2xl"></i></div>`;

  try {
    const res = await fetch(`/api/chat/${chatId}/messages`);
    const data = await res.json();

    if (data.success) {
      const { listing, messages, chat } = data;

      const targetUserId = currentUser ? (chat.buyer_id === currentUser.id ? chat.seller_id : chat.buyer_id) : 0;
      activeChatTargetUserId = targetUserId;

      const otherName = chat.buyer_id === currentUser.id ? chat.seller_name : chat.buyer_name;
      const listingImg = (listing && listing.images && listing.images.length > 0) ? listing.images[0] : 'https://via.placeholder.com/100';

      const viewAdText = currentLang === 'ar' ? 'شاهد الإعلان' : 'Voir l\'annonce';
      const reportText = currentLang === 'ar' ? 'إبلاغ' : 'Signaler';
      const curr = getCurrencySymbol();

      chatHeader.innerHTML = `
        <div class="flex items-center space-x-3 ${currentLang === 'ar' ? 'space-x-reverse' : ''}">
          <img src="${listingImg}" class="w-10 h-10 rounded-lg object-cover border border-slate-200">
          <div>
            <div class="flex items-center space-x-2 ${currentLang === 'ar' ? 'space-x-reverse' : ''}">
              <h3 class="font-bold text-slate-800 text-sm">${otherName} (${listing ? listing.title : 'Annonce'})</h3>
              <span id="chatOnlineIndicator" class="inline-flex items-center text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                <span id="chatOnlineDot" class="w-2 h-2 rounded-full bg-slate-400 me-1"></span>
                <span id="chatOnlineText">${currentLang === 'ar' ? 'غير متصل' : 'Hors ligne'}</span>
              </span>
            </div>
            <p class="text-xs text-emerald-600 font-bold">${listing ? parseFloat(listing.price).toLocaleString() : ''} ${curr} <span class="text-slate-400 font-normal">(${listing ? listing.neighborhood : ''})</span></p>
          </div>
        </div>

        <div class="flex items-center gap-2.5 sm:gap-3">
          <a href="/ad-details.html?id=${listing ? listing.id : ''}" class="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3 py-1.5 rounded-xl transition whitespace-nowrap shadow-xs">
            ${viewAdText}
          </a>
          <button onclick="reportChatUser(${chat.listing_id}, ${targetUserId})" class="text-xs bg-red-50 hover:bg-red-100 text-red-600 font-bold px-3 py-1.5 rounded-xl transition flex items-center whitespace-nowrap shadow-xs">
            <i class="fa-solid fa-flag me-1.5 text-red-500"></i> <span>${reportText}</span>
          </button>
        </div>
      `;

      chatInputContainer.classList.remove('hidden');

      if (targetUserId) {
        socket.emit('check_user_online', { user_id: targetUserId });
      }

      if (messages.length === 0) {
        messagesBox.innerHTML = `
          <div class="text-center py-12 text-slate-400">
            <i class="fa-regular fa-paper-plane text-3xl mb-2"></i>
            <p class="text-xs">${currentLang === 'ar' ? 'ابدأ المحادثة أو قدم عرض سعر الآن!' : 'Commencez la discussion ou proposez une offre de prix !'}</p>
          </div>
        `;
      } else {
        messagesBox.innerHTML = messages.map(msg => renderSingleMessage(msg)).join('');
        scrollChatToBottom();
      }
    }
  } catch (err) {
    console.error('Error selecting chat:', err);
  }
}

function updateOnlineBadgeUI(userId, isOnline) {
  if (activeChatTargetUserId && activeChatTargetUserId == userId) {
    const dot = document.getElementById('chatOnlineDot');
    const text = document.getElementById('chatOnlineText');
    const badge = document.getElementById('chatOnlineIndicator');

    if (dot && text && badge) {
      if (isOnline) {
        dot.className = 'w-2 h-2 rounded-full bg-emerald-500 animate-pulse me-1';
        text.textContent = currentLang === 'ar' ? 'متصل الآن' : 'En ligne';
        badge.className = 'inline-flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full';
      } else {
        dot.className = 'w-2 h-2 rounded-full bg-slate-400 me-1';
        text.textContent = currentLang === 'ar' ? 'غير متصل' : 'Hors ligne';
        badge.className = 'inline-flex items-center text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full';
      }
    }
  }
}

function reportChatUser(listingId, targetUserId) {
  openGlobalReportModal(listingId, targetUserId);
}

function renderSingleMessage(msg) {
  const isMe = currentUser && msg.sender_id === currentUser.id;
  const time = new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const isOffer = msg.offer_price !== null && msg.offer_price !== undefined;
  const curr = getCurrencySymbol();

  let displayMsg = msg.message;
  if (isOffer && displayMsg.includes('Offre de prix proposée:')) {
    const parts = displayMsg.split(' - ');
    displayMsg = parts.length > 1 ? parts.slice(1).join(' - ') : '';
  }

  const acceptText = currentLang === 'ar' ? 'قبول' : 'Accepter';
  const declineText = currentLang === 'ar' ? 'رفض' : 'Refuser';

  return `
    <div class="flex flex-col ${isMe ? 'items-end' : 'items-start'} mb-3">
      <div class="max-w-[80%] rounded-2xl px-4 py-2.5 shadow-sm text-sm ${isMe ? 'bg-emerald-600 text-white rounded-br-none' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'}">
        ${isOffer ? `
          <div class="bg-amber-400/20 text-amber-950 border border-amber-300/40 rounded-xl p-2.5 mb-1.5 text-xs">
            <div class="font-bold flex items-center justify-between mb-1">
              <span><i class="fa-solid fa-handshake text-amber-600 me-1.5"></i> ${currentLang === 'ar' ? 'عرض سعر:' : 'Offre de prix:'}</span>
              <span class="text-sm text-amber-900 font-extrabold ml-2">${parseFloat(msg.offer_price).toLocaleString()} ${curr}</span>
            </div>
            ${!isMe ? `
              <div class="flex items-center space-x-2 ${currentLang === 'ar' ? 'space-x-reverse' : ''} mt-2 pt-2 border-t border-amber-300/30">
                <button onclick="respondToOffer(${msg.offer_price}, true)" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1 rounded-lg text-[11px] flex items-center transition shadow-sm">
                  <i class="fa-solid fa-check me-1"></i> ${acceptText}
                </button>
                <button onclick="respondToOffer(${msg.offer_price}, false)" class="bg-red-600 hover:bg-red-700 text-white font-bold px-3 py-1 rounded-lg text-[11px] flex items-center transition shadow-sm">
                  <i class="fa-solid fa-xmark me-1"></i> ${declineText}
                </button>
              </div>
            ` : ''}
          </div>
        ` : ''}
        ${displayMsg ? `<div class="leading-relaxed whitespace-pre-line">${displayMsg}</div>` : ''}
      </div>
      <span class="text-[10px] text-slate-400 mt-1 px-1">${time}</span>
    </div>
  `;
}

function respondToOffer(price, accepted) {
  if (!currentChatId || !currentUser || !socket) return;
  const curr = getCurrencySymbol();

  const responseText = accepted
    ? (currentLang === 'ar' ? `✅ أقبل عرض السعر الخاص بك بـ ${parseFloat(price).toLocaleString()} ${curr} !` : `✅ J'accepte votre offre de prix de ${parseFloat(price).toLocaleString()} ${curr} !`)
    : (currentLang === 'ar' ? `❌ أعتذر، أرفض عرض السعر بـ ${parseFloat(price).toLocaleString()} ${curr}.` : `❌ Désolé, je décline l'offre de ${parseFloat(price).toLocaleString()} ${curr}.`);

  socket.emit('send_message', {
    chat_id: currentChatId,
    sender_id: currentUser.id,
    message: responseText
  });
}

function appendMessageToChat(msg) {
  const messagesBox = document.getElementById('messagesBox');
  if (!messagesBox) return;

  if (messagesBox.querySelector('.fa-paper-plane')) {
    messagesBox.innerHTML = '';
  }

  messagesBox.innerHTML += renderSingleMessage(msg);
  scrollChatToBottom();
}

function scrollChatToBottom() {
  const messagesBox = document.getElementById('messagesBox');
  if (messagesBox) {
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }
}

function sendChatMessage() {
  const input = document.getElementById('messageInput');
  const messageText = input.value.trim();

  if (!messageText || !currentChatId || !currentUser) return;

  socket.emit('send_message', {
    chat_id: currentChatId,
    sender_id: currentUser.id,
    message: messageText
  });

  input.value = '';
}

async function uploadChatPhoto(input) {
  if (!input.files || input.files.length === 0 || !currentChatId || !currentUser) return;

  const file = input.files[0];
  const formData = new FormData();
  formData.append('images', file);

  showAlert(currentLang === 'ar' ? 'جاري إرسال الصورة...' : 'Envoi de la photo...', 'success');

  try {
    const res = await fetch(`/api/chat/${currentChatId}/upload`, {
      method: 'POST',
      body: formData
    });

    const data = await res.json();
    if (data.success) {
      socket.emit('send_message', {
        chat_id: currentChatId,
        sender_id: currentUser.id,
        message: data.message.message
      });
      input.value = '';
    } else {
      showAlert(data.message, 'error');
    }
  } catch (err) {
    showAlert(currentLang === 'ar' ? 'حدث خطأ أثناء إرسال الصورة.' : 'Erreur lors de l\'envoi de l\'image.', 'error');
  }
}

function openOfferModal() {
  if (!currentChatId || !currentUser) {
    showAlert(currentLang === 'ar' ? 'اختر محادثة أولاً.' : 'Sélectionnez d\'abord une discussion.', 'error');
    return;
  }

  const curr = getCurrencySymbol();
  const offerModalTitle = document.getElementById('offerModalTitle');
  const offerLabel1 = document.getElementById('offerLabel1');
  const offerLabel2 = document.getElementById('offerLabel2');
  const offerSubmitBtn = document.getElementById('offerSubmitBtn');
  const offerCancelBtn = document.getElementById('offerCancelBtn');
  const offerNoteInput = document.getElementById('offerNoteInput');

  if (offerModalTitle) offerModalTitle.innerHTML = currentLang === 'ar' ? `<i class="fa-solid fa-handshake text-amber-500 me-2"></i> تقديم عرض سعر` : `<i class="fa-solid fa-handshake text-amber-500 me-2"></i> Proposer une Offre de Prix`;
  if (offerLabel1) offerLabel1.textContent = currentLang === 'ar' ? `السعر المقترح (${curr}) *` : `Votre Prix Proposé (${curr}) *`;
  if (offerLabel2) offerLabel2.textContent = currentLang === 'ar' ? `رسالة مرفقة (اختياري)` : `Message d'accompagnement (Optionnel)`;
  if (offerSubmitBtn) offerSubmitBtn.textContent = currentLang === 'ar' ? `إرسال العرض` : `Envoyer l'Offre`;
  if (offerCancelBtn) offerCancelBtn.textContent = currentLang === 'ar' ? `إلغاء` : `Annuler`;
  if (offerNoteInput) offerNoteInput.placeholder = currentLang === 'ar' ? `مثال: متوفر اليوم في المدينة الخضراء للاستلام.` : `ex: Disponible aujourd'hui à Ville Verte pour le retrait.`;

  document.getElementById('offerModal').classList.remove('hidden');
  document.getElementById('offerAmountInput').focus();
}

function closeOfferModal() {
  document.getElementById('offerModal').classList.add('hidden');
}

function handleOfferFormSubmit(e) {
  e.preventDefault();
  if (!currentChatId || !currentUser) return;

  const offerAmount = document.getElementById('offerAmountInput').value;
  const messageText = document.getElementById('offerNoteInput').value.trim();

  if (!offerAmount || isNaN(offerAmount) || parseFloat(offerAmount) <= 0) {
    showAlert(currentLang === 'ar' ? 'يرجى إدخال مبلغ عرض صحيح.' : 'Veuillez saisir un montant d\'offre valide.', 'error');
    return;
  }

  socket.emit('send_message', {
    chat_id: currentChatId,
    sender_id: currentUser.id,
    message: messageText,
    offer_price: parseFloat(offerAmount)
  });

  document.getElementById('offerAmountInput').value = '';
  document.getElementById('offerNoteInput').value = '';
  closeOfferModal();
}
