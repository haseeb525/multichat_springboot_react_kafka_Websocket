import { useState, useRef, useEffect, useMemo } from 'react';
import ChatBubble from '../components/ChatBubble';
import Button from '../components/Button';
import CategoryModal from '../modals/CategoryModal';

const CustomerPage = ({ user, logout, chatHook }) => {
  const { messages, currentRoom, isConnected, chatLoading, startCustomerChat, triggerMessageSend, setCurrentRoom } = chatHook;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [typedMessage, setTypedMessage] = useState('');
  const messagesEndRef = useRef(null);

  // useMemo implementation: Pre-calculating stable IDs cleanly to avoid Math.random() error
  const sanitizedMessages = useMemo(() => {
    return messages.map((msg, index) => ({
      ...msg,
      stableId: msg.id || `cust-msg-${msg.timestamp || 'now'}-${index}`
    }));
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sanitizedMessages]);

  const handleSelectCategory = async (catId) => {
    setIsModalOpen(false);
    await startCustomerChat(catId);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!typedMessage.trim()) return;
    triggerMessageSend(typedMessage);
    setTypedMessage('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <h2 className="text-base font-bold text-gray-800">Customer Workspace ({user.name})</h2>
        </div>
        <div className="flex items-center space-x-4">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
            isConnected ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
          }`}>
            {isConnected ? '● Connected' : '○ Offline'}
          </span>
          <button onClick={logout} className="text-xs font-bold text-red-600 hover:text-red-700 tracking-wide uppercase">
            Sign Out
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col max-w-4xl w-full mx-auto p-4 md:p-6 justify-center">
        {!currentRoom ? (
          <div className="text-center bg-white p-8 md:p-12 rounded-2xl shadow-md border border-gray-100 max-w-md mx-auto">
            <span className="text-4xl">✋︎</span>
            <h3 className="text-lg font-bold text-gray-800 mt-3">How can we assist you today?</h3>
            <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
              Connect immediately to our agent dispatch networks by choosing a department.
            </p>
            <Button className="mt-6" onClick={() => setIsModalOpen(true)}>
              Open Support Ticket
            </Button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-md border border-gray-200 flex flex-col flex-1 h-[75vh] overflow-hidden">
            <div className="bg-slate-900 text-white px-5 py-3.5 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold tracking-widest bg-indigo-600 px-2 py-0.5 rounded uppercase">
                  {currentRoom.category} Queue
                </span>
                <p className="text-xs font-mono text-slate-400 mt-1">ID: {currentRoom.roomId}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-300">
                  {currentRoom.agentEmail ? `Agent: ${currentRoom.agentEmail}` : '⌕ Waiting for agent...'}
                </p>
                <button 
                  onClick={() => setCurrentRoom(null)} 
                  className="text-[10px] text-indigo-300 hover:underline mt-0.5 block ml-auto"
                >
                  Leave Screen
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
              {chatLoading ? (
                <p className="text-xs text-center text-gray-400 py-6">Loading secure log transcripts...</p>
              ) : sanitizedMessages.length === 0 ? (
                <div className="text-center py-12 text-gray-400 text-xs">
                  🔒︎ Secure channel open. Type a message below to log ticket details.
                </div>
              ) : (
                sanitizedMessages.map((msg) => (
                  <ChatBubble
                    key={msg.stableId}
                    content={msg.content}
                    senderEmail={msg.senderEmail}
                    timestamp={msg.timestamp}
                    isOwnMessage={msg.senderEmail === user.email}
                  />
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} className="p-3 border-t border-gray-200 bg-white flex items-center space-x-2">
              <input
                type="text"
                value={typedMessage}
                onChange={(e) => setTypedMessage(e.target.value)}
                placeholder={currentRoom.agentEmail ? "Type message..." : "Describe details while agent logs in..."}
                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={!typedMessage.trim()}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all"
              >
                Send
              </button>
            </form>
          </div>
        )}
      </main>

      <CategoryModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSelect={handleSelectCategory} 
      />
    </div>
  );
};

export default CustomerPage;