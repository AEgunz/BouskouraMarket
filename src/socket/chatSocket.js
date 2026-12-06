const db = require('../config/db');

// In-memory set of online user IDs
const onlineUsers = new Set();
const socketUserMap = new Map(); // socket.id -> user_id

function isUserOnline(userId) {
  return onlineUsers.has(parseInt(userId));
}

function initChatSocket(io) {
  io.on('connection', (socket) => {
    console.log('[Socket] Client connected:', socket.id);

    // Join personal user notification room & mark user online
    socket.on('join_user', (data) => {
      const { user_id } = data;
      if (user_id) {
        const userIdNum = parseInt(user_id);
        socket.join(`user_${userIdNum}`);
        onlineUsers.add(userIdNum);
        socketUserMap.set(socket.id, userIdNum);

        console.log(`[Socket] User ${userIdNum} is ONLINE`);

        // Broadcast user online status to all connected clients
        io.emit('user_status_changed', { user_id: userIdNum, is_online: true });
      }
    });

    // Check single user online status query
    socket.on('check_user_online', (data) => {
      const { user_id } = data;
      if (user_id) {
        const userIdNum = parseInt(user_id);
        socket.emit('user_online_res', {
          user_id: userIdNum,
          is_online: onlineUsers.has(userIdNum)
        });
      }
    });

    // Join a specific chat room
    socket.on('join_chat', (data) => {
      const { chat_id } = data;
      if (chat_id) {
        socket.join(`chat_${chat_id}`);
      }
    });

    // Join a store room
    socket.on('join_store', (data) => {
      const { store_id } = data;
      if (store_id) {
        socket.join(`store_${store_id}`);
      }
    });

    // Send chat message or quick offer
    socket.on('send_message', async (data) => {
      try {
        const { chat_id, sender_id, message, offer_price } = data;

        if (!chat_id || !sender_id || (!message && !offer_price)) {
          return socket.emit('chat_error', { message: 'Données de message incomplètes.' });
        }

        let msgText = message || '';
        if (offer_price) {
          msgText = `💡 Offre de prix proposée: ${offer_price} MAD` + (message ? ` - ${message}` : '');
        }

        const [result] = await db.query(
          'INSERT INTO messages (chat_id, sender_id, message, offer_price, is_read) VALUES (?, ?, ?, ?, 0)',
          [chat_id, sender_id, msgText, offer_price ? parseFloat(offer_price) : null]
        );

        const [messages] = await db.query(`
          SELECT m.*, u.name as sender_name
          FROM messages m
          JOIN users u ON m.sender_id = u.id
          WHERE m.id = ?
        `, [result.insertId]);

        const fullMessageObj = messages[0];

        // Emit to active chat room
        io.to(`chat_${chat_id}`).emit('receive_message', fullMessageObj);

        // Find recipient ID and notify them in real-time
        const [chats] = await db.query('SELECT buyer_id, seller_id FROM chats WHERE id = ?', [chat_id]);
        if (chats.length > 0) {
          const chat = chats[0];
          const senderNum = parseInt(sender_id);
          const buyerNum = parseInt(chat.buyer_id);
          const sellerNum = parseInt(chat.seller_id);
          const recipientId = (senderNum === buyerNum) ? sellerNum : buyerNum;

          io.to(`user_${recipientId}`).emit('new_message_notification', {
            chat_id,
            sender_id: senderNum,
            sender_name: fullMessageObj.sender_name,
            message: msgText
          });
        }

      } catch (error) {
        console.error('[Socket Error] Error sending message:', error);
        socket.emit('chat_error', { message: 'Erreur lors de l\'envoi du message.' });
      }
    });

    // Disconnect event
    socket.on('disconnect', () => {
      const userIdNum = socketUserMap.get(socket.id);
      if (userIdNum) {
        socketUserMap.delete(socket.id);

        const hasOtherSockets = Array.from(socketUserMap.values()).includes(userIdNum);
        if (!hasOtherSockets) {
          onlineUsers.delete(userIdNum);
          console.log(`[Socket] User ${userIdNum} is OFFLINE`);
          io.emit('user_status_changed', { user_id: userIdNum, is_online: false });
        }
      }
    });
  });
}

module.exports = {
  initChatSocket,
  isUserOnline
};
