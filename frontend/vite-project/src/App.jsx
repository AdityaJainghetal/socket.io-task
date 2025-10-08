import React, { useState } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import RoomJoin from "./components/RoomJoin";
import ChatRoom from "./components/ChatRoom";

const App = () => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [showLogin, setShowLogin] = useState(true);
  const [joined, setJoined] = useState(false);
  const [room, setRoom] = useState("");
  const [name, setName] = useState("");

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 flex items-center justify-center p-4">
      {!token ? (
        showLogin ? (
          <Login setToken={setToken} setShowLogin={setShowLogin} />
        ) : (
          <Register setToken={setToken} setShowLogin={setShowLogin} />
        )
      ) : !joined ? (
        <RoomJoin
          name={name}
          setName={setName}
          room={room}
          setRoom={setRoom}
          setJoined={setJoined}
        />
      ) : (
        <ChatRoom room={room} name={name} setJoined={setJoined} />
      )}
    </div>
  );
};

export default App;
