import { useState, useEffect, useCallback, useRef } from 'react';
import stompService from '../services/stompService';
import { 
  startChatAPI, 
  acceptChatAPI, 
  getActiveRoomsAPI, 
  getChatHistoryAPI 
} from '../services/api';

export const useChat = (user) => {
  const [messages, setMessages] = useState([]);
  const [activeRooms, setActiveRooms] = useState([]);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);

  const roomSubscriptionRef = useRef(null);
  const queueSubscriptionRef = useRef(null);

  const clearRoomSubscription = useCallback(() => {
    if (roomSubscriptionRef.current) {
      roomSubscriptionRef.current.unsubscribe();
      roomSubscriptionRef.current = null;
    }
  }, []);

  const clearQueueSubscription = useCallback(() => {
    if (queueSubscriptionRef.current) {
      queueSubscriptionRef.current.unsubscribe();
      queueSubscriptionRef.current = null;
    }
  }, []);

  // Initialize Global WebSocket Engine Connection
  // 🚀 FIX 3: Dependency altered to user?.email to block connection tearing down on object references modifications
  useEffect(() => {
    if (!user?.email) return;

    stompService.connect(
      () => setIsConnected(true),
      () => setIsConnected(false)
    );

    return () => {
      clearRoomSubscription();
      clearQueueSubscription();
      stompService.disconnect();
      setIsConnected(false);
    };
  }, [user?.email, clearRoomSubscription, clearQueueSubscription]);

  // Fetch Room History Logs via API
  const fetchRoomHistory = useCallback(async (roomId) => {
    setChatLoading(true);
    try {
      const history = await getChatHistoryAPI(roomId);
      setMessages(history);
    } catch (err) {
      console.error("Failed to load room chat history: ", err);
    } finally {
      setChatLoading(false);
    }
  }, []);

  // --- CUSTOMER SPECIFIC ACTION ---
  const startCustomerChat = useCallback(async (category) => {
    if (!user) return;
    try {
      const room = await startChatAPI(user.email, category);
      setCurrentRoom(room);
      await fetchRoomHistory(room.roomId);

      clearRoomSubscription();
      const roomSub = stompService.subscribe(`/topic/room.${room.roomId}`, (newMsg) => {
        setMessages((prev) => {
          // 🚀 FIX 4: Secure robust dynamic runtime tracking identity block
          const msgId = newMsg.id || `msg-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
          
          // Only drop if unique ID matches (Prevents raw content false-positives blocks)
          if (newMsg.id && prev.some(m => m.id === newMsg.id)) {
            return prev;
          }
          
          const normalizedMsg = {
            id: msgId,
            content: newMsg.content,
            senderEmail: newMsg.senderEmail,
            roomId: newMsg.roomId,
            timestamp: newMsg.timestamp || new Date().toISOString()
          };
          return [...prev, normalizedMsg];
        });
      });
      roomSubscriptionRef.current = roomSub;
    } catch (err) {
      console.error("Failed to initialize customer support room session: ", err);
    }
  }, [user, fetchRoomHistory, clearRoomSubscription]);

  // --- AGENT/RESPONDER SPECIFIC ACTIONS ---
  const refreshAgentDashboard = useCallback(async (category, status = 'OPEN') => {
    try {
      const rooms = await getActiveRoomsAPI(category, status);
      setActiveRooms(rooms);
    } catch (err) {
      console.error("Failed to load agent active dashboard index: ", err);
    }
  }, []);

  const listenToCategoryQueue = useCallback((category) => {
    if (!isConnected) return;
    
    clearQueueSubscription();

    const queueSub = stompService.subscribe(`/topic/queue.${category.toLowerCase()}`, () => {
      refreshAgentDashboard(category, 'OPEN');
    });

    queueSubscriptionRef.current = queueSub;
  }, [isConnected, refreshAgentDashboard, clearQueueSubscription]);

  const agentClaimAndJoinRoom = useCallback(async (roomItem) => {
    if (!user) return;
    try {
      const updatedRoom = await acceptChatAPI(roomItem.roomId, user.email);
      setCurrentRoom(updatedRoom);
      await fetchRoomHistory(updatedRoom.roomId);

      clearRoomSubscription();
      const agentRoomSub = stompService.subscribe(`/topic/room.${updatedRoom.roomId}`, (newMsg) => {
        setMessages((prev) => {
          const msgId = newMsg.id || `msg-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
          
          if (newMsg.id && prev.some(m => m.id === newMsg.id)) {
            return prev;
          }
          
          const normalizedMsg = {
            id: msgId,
            content: newMsg.content,
            senderEmail: newMsg.senderEmail,
            roomId: newMsg.roomId,
            timestamp: newMsg.timestamp || new Date().toISOString()
          };
          return [...prev, normalizedMsg];
        });
      });
      roomSubscriptionRef.current = agentRoomSub;
    } catch (err) {
      console.error("Failed to claim ticket target room session: ", err);
    }
  }, [user, fetchRoomHistory, clearRoomSubscription]);

  // --- GLOBAL REAL-TIME TRANSMISSION TRIGGER ---
  const triggerMessageSend = useCallback((contentString) => {
    if (!currentRoom || !user || !contentString.trim()) return;

    const outgoingPayload = {
      roomId: currentRoom.roomId,
      senderEmail: user.email,
      content: contentString.trim(),
      category: currentRoom.category
    };

    stompService.sendMessage('/app/chat.sendMessage', outgoingPayload);
  }, [currentRoom, user]);

  return {
    messages,
    activeRooms,
    currentRoom,
    isConnected,
    chatLoading,
    setCurrentRoom,
    startCustomerChat,
    refreshAgentDashboard,
    listenToCategoryQueue,
    agentClaimAndJoinRoom,
    triggerMessageSend,
  };
};