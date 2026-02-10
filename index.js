const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const pathOfPublic = path.join(__dirname, "public");

const app = express();
const server = http.createServer(app);
app.use(express.static(pathOfPublic));
const io = new Server(server);

app.get("/", (req, res) => {
  res.send("<h1>Hello world</h1>");
});

// io.on("connection", (socket) => {
//   socket.on("user-message", (message) => {
//     io.emit("server-message", message);
//   });
// });

let waitingUser = null;

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join", () => {
    if (waitingUser) {
      const room = `room-${waitingUser.id}-${socket.id}`;

      socket.join(room);
      waitingUser.join(room);

      socket.emit("matched", room);
      waitingUser.emit("matched", room);

      waitingUser = null;
    } else {
      waitingUser = socket;
      socket.emit("waiting");
    }
  });

  socket.on("user-message", ({ room, message }) => {
    socket.to(room).emit("server-message", message);
  });

  socket.on("disconnect", () => {
    if (waitingUser && waitingUser.id === socket.id) {
      waitingUser = null;
    }
  });
});

server.listen(3000, () => {
  console.log("server running at http://localhost:3000");
});
