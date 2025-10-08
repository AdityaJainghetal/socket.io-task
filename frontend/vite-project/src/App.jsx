// import React, { useState } from "react";
// import Login from "./components/Login";
// import Register from "./components/Register";
// import RoomJoin from "./components/RoomJoin";
// import ChatRoom from "./components/ChatRoom";

// const App = () => {
//   const [token, setToken] = useState(localStorage.getItem("token"));
//   const [showLogin, setShowLogin] = useState(true);
//   const [joined, setJoined] = useState(false);
//   const [room, setRoom] = useState("");
//   const [name, setName] = useState("");

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 flex items-center justify-center p-4">
//       {!token ? (
//         showLogin ? (
//           <Login setToken={setToken} setShowLogin={setShowLogin} />
//         ) : (
//           <Register setToken={setToken} setShowLogin={setShowLogin} />
//         )
//       ) : !joined ? (
//         <RoomJoin
//           name={name}
//           setName={setName}
//           room={room}
//           setRoom={setRoom}
//           setJoined={setJoined}
//         />
//       ) : (
//         <ChatRoom room={room} name={name} setJoined={setJoined} />
//       )}
//     </div>
//   );
// };

// export default App;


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

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setJoined(false);
    setShowLogin(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 flex flex-col">
      
      {/* Navbar */}
      {token && (
        <nav className="bg-white shadow p-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-indigo-600">Chat App</h1>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
          >
            Logout
          </button>
        </nav>
      )}

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-4">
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
    </div>
  );
};

export default App;
