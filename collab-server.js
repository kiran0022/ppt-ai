const WebSocket = require("ws");
const http = require("http");

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("WebSocket Collaboration Server Running\n");
});

const wss = new WebSocket.Server({ server });

const rooms = new Map();

wss.on("connection", (ws) => {
  console.log("New client connected");
  
  let currentRoom = null;

  ws.on("message", (message) => {
    try {
      const data = JSON.parse(message);
      
      if (data.type === "join") {
        currentRoom = data.room || "default";
        
        if (!rooms.has(currentRoom)) {
          rooms.set(currentRoom, new Set());
        }
        
        rooms.get(currentRoom).add(ws);
        console.log(`Client joined room: ${currentRoom}`);
      } else if (data.type === "sync" && currentRoom) {
        // Broadcast to all clients in the same room except sender
        const roomClients = rooms.get(currentRoom);
        if (roomClients) {
          roomClients.forEach((client) => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
              client.send(message);
            }
          });
        }
      }
    } catch (error) {
      console.error("Message handling error:", error);
    }
  });

  ws.on("close", () => {
    console.log("Client disconnected");
    
    if (currentRoom && rooms.has(currentRoom)) {
      rooms.get(currentRoom).delete(ws);
      
      if (rooms.get(currentRoom).size === 0) {
        rooms.delete(currentRoom);
      }
    }
  });

  ws.on("error", (error) => {
    console.error("WebSocket error:", error);
  });
});

const PORT = process.env.COLLAB_PORT || 3001;

server.listen(PORT, () => {
  console.log(`Collaboration server running on port ${PORT}`);
});
