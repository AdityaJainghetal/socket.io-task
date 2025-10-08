import React, { useState } from "react";
import socket from "../utils/socket";

const RoomJoin = ({ name, setName, room, setRoom, setJoined }) => {
  const [error, setError] = useState("");

  const joinRoom = () => {
    if (!name || !room) {
      setError("Please enter both name and room ID.");
      return;
    }
    setError("");
    socket.emit("join_room", { room, name });
    setJoined(true);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
      <h1 className="text-2xl font-bold text-indigo-600 mb-6 text-center">
        💬 Join Chat Room
      </h1>
      {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
      <input
        type="text"
        placeholder="Enter Your Name..."
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg mb-3 focus:ring-2 focus:ring-indigo-500"
      />
      <input
        type="text"
        placeholder="Enter Room ID..."
        value={room}
        onChange={(e) => setRoom(e.target.value)}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg mb-4 focus:ring-2 focus:ring-indigo-500"
      />
      <button
        onClick={joinRoom}
        className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 font-semibold"
      >
        Join Room
      </button>
    </div>
  );
};

export default RoomJoin;
