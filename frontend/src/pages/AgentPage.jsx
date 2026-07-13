import { useState, useEffect, useRef, useMemo } from 'react';
import ChatBubble from '../components/ChatBubble';

const AgentPage = ({ user, logout, chatHook }) => {
  const { messages, activeRooms, currentRoom, refreshAgentDashboard, listenToCategoryQueue, agentClaimAndJoinRoom, triggerMessageSend, setCurrentRoom } = chatHook;
  
  const [selectedCategory, setSelectedCategory] = useState('TECH');
  const [typedMessage, setTypedMessage] = useState('');
  const messagesEndRef = useRef(null);

  // useMemo implementation: Prevents impure render calls completely
  const sanitizedMessages = useMemo(() => {
    return messages.map((msg, index) => ({
      ...msg,
      stableId: msg.id || `agent-msg-${msg.timestamp || 'now'}-${index}`
    }));
  }, [messages]);

  useEffect(() => {
    listenToCategoryQueue(selectedCategory);
    refreshAgentDashboard(selectedCategory, 'OPEN');
  }, [selectedCategory, listenToCategoryQueue, refreshAgentDashboard]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sanitizedMessages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!typedMessage.trim()) return;
    triggerMessageSend(typedMessage);
    setTypedMessage('');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col h-screen overflow-hidden">
      <header className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center shadow-md shrink-0">
        <div className="flex items-center space-x-3">
          <div className="h-2.5 w-2.5 rounded-full bg-indigo-500 shadow shadow-indigo-400 animate-pulse" />
          <h2 className="text-base font-bold tracking-wide">Agent Control Operations Dashboard</h2>
        </div>
        <div className="flex items-center space-x-6">
          <span className="text-xs text-slate-300 font-medium">Operator: <strong className="text-white">{user.name}</strong></span>
          <button onClick={logout} className="text-xs font-bold text-red-400 hover:text-red-500 tracking-wider uppercase">
            Exit Console
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-80 bg-white border-r border-gray-200 flex flex-col shrink-0">
          <div className="p-3 border-b border-gray-100 bg-gray-50/50 grid grid-cols-3 gap-1">
            {['TECH', 'BILLING', 'ACCOUNT'].map((cat) => (
              <button
                key={cat}
                onClick={() => { setSelectedCategory(cat); setCurrentRoom(null); }}
                className={`py-1.5 rounded-md font-bold text-[10px] tracking-tight transition-all text-center ${
                  selectedCategory === cat ? 'bg-slate-800 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            <div className="flex justify-between items-center px-1 mb-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Incoming Live Queue</span>
              <button 
                onClick={() => refreshAgentDashboard(selectedCategory, 'OPEN')}
                className="text-[10px] font-bold text-indigo-600 hover:underline"
              >
                🗘 Sync
              </button>
            </div>

            {activeRooms.length === 0 ? (
              <div className="text-center py-8 text-xs text-gray-400 font-medium bg-gray-50 border border-dashed rounded-xl p-4">
                No active tickets pending in {selectedCategory} queue.
              </div>
            ) : (
              activeRooms.map((room) => {
                const isSelected = currentRoom?.roomId === room.roomId;
                return (
                  <div
                    key={room.roomId}
                    className={`p-3.5 border rounded-xl transition-all ${
                      isSelected ? 'border-indigo-600 bg-indigo-50/30' : 'border-gray-200 bg-white shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-gray-800 truncate flex-1 pr-2">{room.customerEmail}</p>
                      <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">OPEN</span>
                    </div>
                    <p className="text-[10px] font-mono text-gray-400 mt-1 truncate">ID: {room.roomId}</p>
                    
                    <button
                      onClick={() => agentClaimAndJoinRoom(room)}
                      className={`w-full mt-2.5 py-1.5 font-bold text-[11px] rounded-lg transition-colors ${
                        room.agentEmail ? 'bg-slate-800 text-white' : 'bg-indigo-600 text-white'
                      }`}
                    >
                      {room.agentEmail ? (room.agentEmail === user.email ? 'Resume Session' : 'View Monitor') : 'Claim Ticket'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        <section className="flex-1 bg-slate-50 flex flex-col justify-center overflow-hidden">
          {!currentRoom ? (
            <div className="text-center text-gray-400 text-xs font-medium max-w-sm mx-auto p-6 bg-white border border-gray-100 rounded-2xl shadow-sm">
              🖥️ <strong className="text-gray-700 block mt-1">Console Idle Mode</strong>
              Select a ticket session from the sidebar dispatcher to start.
            </div>
          ) : (
            <div className="flex flex-col flex-1 h-full overflow-hidden bg-white">
              <div className="bg-slate-800 text-white px-5 py-3 shrink-0 flex justify-between items-center">
                <div>
                  <p className="text-xs font-bold">Active Chat: <span className="text-indigo-300 font-normal">{currentRoom.customerEmail}</span></p>
                  <p className="text-[10px] font-mono text-slate-400 mt-0.5">Session: {currentRoom.roomId}</p>
                </div>
                <button 
                  onClick={() => setCurrentRoom(null)}
                  className="bg-slate-700 hover:bg-slate-600 px-3 py-1 text-[10px] font-bold rounded-lg"
                >
                  Close Console
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
                {sanitizedMessages.map((msg) => (
                  <ChatBubble
                    key={msg.stableId}
                    content={msg.content}
                    senderEmail={msg.senderEmail}
                    timestamp={msg.timestamp}
                    isOwnMessage={msg.senderEmail === user.email}
                  />
                ))}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSend} className="p-3 border-t border-gray-200 bg-white flex items-center space-x-2 shrink-0">
                <input
                  type="text"
                  value={typedMessage}
                  onChange={(e) => setTypedMessage(e.target.value)}
                  placeholder="Type official reply instructions..."
                  className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={!typedMessage.trim()}
                  className="bg-slate-900 hover:bg-black text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm"
                >
                  Dispatch
                </button>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AgentPage;