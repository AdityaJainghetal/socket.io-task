import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";


const socket = io("http://localhost:4000", {
  transports: ["websocket", "polling"],
  reconnection: true,
  reconnectionAttempts: 5,
  timeout: 20000,
});

const App = () => {
  const [name, setName] = useState("");
  const [room, setRoom] = useState("");
  const [joined, setJoined] = useState(false);
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [error, setError] = useState("");
  const chatContainerRef = useRef(null);

  useEffect(() => {
    socket.on("receive_message", (data) => {
      setChat((prev) => [...prev, data]); 
    });

    socket.on("connect", () => {
      console.log("✅ Connected to Local Server!");
      setError("");
    });

    socket.on("connect_error", (err) => {
      console.error("❌ Connection Error:", err);
      setError(`Connection failed: ${err.message}. Check if server is running on port 4000.`);
    });

    socket.on("disconnect", (reason) => {
      console.log("❌ Disconnected:", reason);
      setError(`Disconnected: ${reason}. Restarting...`);
    });

    return () => {
      socket.off("receive_message");
      socket.off("connect");
      socket.off("connect_error");
      socket.off("disconnect");
    };
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chat]);

  const joinRoom = () => {
    if (room.trim() === "" || name.trim() === "") {
      setError("Please enter both a name and room ID.");
      return;
    }
    setError("");
    socket.emit("join_room", { room, name });
    setJoined(true);
  };

  const sendMessage = () => {
    if (message.trim() === "") {
      setError("Message cannot be empty.");
      return;
    }
    const data = {
      room,
      text: message,
      time: new Date().toLocaleTimeString(),
      sender: socket.id,
      name,
    };
    socket.emit("send_message", data); // Server को भेजें, UI में add न करें
    setMessage("");
    setError("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 flex items-center justify-center p-4">
      {!joined ? (
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md transform transition-all duration-300 hover:scale-105">
          <h1 className="text-2xl font-bold text-indigo-600 mb-6 text-center">🔐 Join Chat Room</h1>
          {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Enter Your Name..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
            />
            <input
              type="text"
              placeholder="Enter Room ID..."
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
            />
            <button
              onClick={joinRoom}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition duration-200 font-semibold"
            >
              Join Room
            </button>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-6 flex flex-col h-[80vh]">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-indigo-600">💬 Room: {room}</h2>
            <button
              onClick={() => {
                setJoined(false);
                setChat([]);
                setRoom("");
                setName("");
                socket.disconnect();
              }}
              className="text-red-500 hover:text-red-700 text-sm"
            >
              Leave
            </button>
          </div>
          {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
          <div
            className="flex-1 overflow-y-auto border border-gray-200 rounded-lg p-4 bg-gray-50 mb-4"
            ref={chatContainerRef}
          >
            {chat.length === 0 ? (
              <p className="text-gray-500 text-center italic">No messages yet. Start chatting!</p>
            ) : (
              chat.map((msg, index) => (
                <div
                  key={index}
                  className={`mb-3 flex ${
                    msg.sender === socket.id ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-xs px-4 py-2 rounded-lg shadow-md ${
                      msg.sender === socket.id
                        ? "bg-gradient-to-r from-indigo-500 to-indigo-600 text-white"
                        : msg.sender === "system"
                        ? "bg-yellow-200 text-gray-800 text-center mx-auto"
                        : "bg-white border border-gray-300 text-gray-800"
                    }`}
                  >
                    <p className="font-medium">
                      {msg.name !== "System" ? `${msg.name}: ` : ""}
                      {msg.text}
                    </p>
                    <div className="text-xs opacity-75 mt-1">{msg.time}</div>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="flex">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
              placeholder="Type message... (Enter to send)"
            />
            <button
              onClick={sendMessage}
              className="bg-indigo-600 text-white px-6 py-3 rounded-r-lg hover:bg-indigo-700 transition duration-200"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;