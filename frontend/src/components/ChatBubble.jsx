
const ChatBubble = ({ content, senderEmail, timestamp, isOwnMessage }) => {
  // Format timestamp safely
  const formatTime = (timeString) => {
    if (!timeString) return '';
    try {
      const date = new Date(timeString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div className={`flex w-full mb-3 ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 shadow-sm ${
        isOwnMessage 
          ? 'bg-indigo-600 text-white rounded-tr-none' 
          : 'bg-gray-100 text-gray-800 rounded-tl-none'
      }`}>
        {/* Sender Header if it's someone else */}
        {!isOwnMessage && (
          <p className="text-[10px] font-bold opacity-60 mb-0.5 truncate">
            {senderEmail}
          </p>
        )}
        
        {/* Message Content */}
        <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
          {content}
        </p>
        
        {/* Timestamp */}
        <p className={`text-[9px] text-right mt-1 font-medium ${
          isOwnMessage ? 'text-indigo-200' : 'text-gray-400'
        }`}>
          {formatTime(timestamp || new Date())}
        </p>
      </div>
    </div>
  );
};

export default ChatBubble;