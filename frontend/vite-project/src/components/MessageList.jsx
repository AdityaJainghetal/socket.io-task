import React, { useRef, useEffect, useState } from "react";

const MessageList = ({ chat, currentUser }) => {
  const bottomRef = useRef(null);
  const [isAtBottom, setIsAtBottom] = useState(true);

  useEffect(() => {
    if (isAtBottom) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [chat, isAtBottom]);

  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    const threshold = 50;
    const atBottom = scrollHeight - scrollTop - clientHeight < threshold;
    setIsAtBottom(atBottom);
  };

  return (
    <div
      className="flex-1 overflow-y-auto p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl shadow-inner"
      onScroll={handleScroll}
    >
      {chat.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-gray-400">
          <div className="text-5xl mb-4">💬</div>
          <p className="text-lg">No messages yet</p>
          <p className="text-sm">Start a conversation!</p>
        </div>
      ) : (
        chat.map((msg, index) => {
          const isMyMessage = msg.name === currentUser;
          const alignment =
            msg.sender === "system"
              ? "justify-center"
              : isMyMessage
              ? "justify-end"
              : "justify-start";

          const bubbleColor =
            msg.sender === "system"
              ? "bg-gray-200 text-gray-700 italic border border-gray-300"
              : isMyMessage
              ? "bg-blue-500 text-white"
              : "bg-white text-gray-800 border border-gray-200";

          const bubbleStyle =
            msg.sender === "system"
              ? "max-w-md text-center"
              : isMyMessage
              ? "max-w-md rounded-2xl rounded-br-md"
              : "max-w-md rounded-2xl rounded-bl-md";

          return (
            <div key={index} className={`flex ${alignment} mb-4`}>
              <div
                className={`flex flex-col ${
                  isMyMessage ? "items-end" : "items-start"
                }`}
              >
                {msg.sender !== "system" && (
                  <div
                    className={`flex items-center mb-1 ${
                      isMyMessage ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    {!isMyMessage && (
                      <div className="w-6 h-6 rounded-full bg-gradient-to-r from-purple-400 to-blue-500 flex items-center justify-center text-white text-xs font-bold mr-2">
                        {msg.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className="text-xs font-medium text-gray-500">
                      {isMyMessage ? "You" : msg.name}
                    </span>
                    {isMyMessage && (
                      <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-400 to-green-400 flex items-center justify-center text-white text-xs font-bold ml-2">
                        {msg.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                )}

                <div
                  className={`relative px-4 py-3 shadow-sm ${bubbleColor} ${bubbleStyle}`}
                  style={{ wordBreak: "break-word" }}
                >
                  {msg.text}

                  <div
                    className={`text-xs mt-1 ${
                      msg.sender === "system"
                        ? "text-gray-500 text-center"
                        : isMyMessage
                        ? "text-blue-100 text-right"
                        : "text-gray-400 text-left"
                    }`}
                  >
                    {msg.time}
                  </div>

                  {isMyMessage && (
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-blue-400 flex items-center justify-center">
                      <svg
                        className="w-2 h-2 text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}
      <div ref={bottomRef}></div>
    </div>
  );
};

export default MessageList;
