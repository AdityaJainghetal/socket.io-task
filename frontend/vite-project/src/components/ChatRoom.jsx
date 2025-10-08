import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

const ChatRoom = ({ room, name, setJoined }) => {
  const [chat, setChat] = useState([]);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const newSocket = io("http://localhost:4000", {
      auth: { token },
    });

    setSocket(newSocket);

    newSocket.emit("join_room", { room, name });

    newSocket.on("receive_message", (data) => {
      setChat((prev) => [...prev, data]);
    });

    return () => {
      newSocket.emit("leave_room", { room });
      newSocket.disconnect();
    };
  }, [room, name]);

  const handleLeave = () => {
    if (socket) {
      socket.emit("leave_room", { room });
      socket.disconnect();
    }
    setJoined(false);
    setChat([]);
  };

  return (
    <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-6 flex flex-col h-[80vh]">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-indigo-600">
          💬 Room: {room}
        </h2>
        <button
          onClick={handleLeave}
          className="text-red-500 hover:text-red-700 text-sm"
        >
          Leave
        </button>
      </div>

      <MessageList chat={chat} />
      <MessageInput socket={socket} room={room} name={name} />
    </div>
  );
};

export default ChatRoom;
