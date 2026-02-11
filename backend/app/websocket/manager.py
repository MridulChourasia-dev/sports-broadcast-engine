from fastapi import WebSocket
from typing import Dict, List
import json
from datetime import datetime

class ConnectionManager:
    def __init__(self):
        # Dictionary to store active connections per match
        # Format: {match_id: [websocket1, websocket2, ...]}
        self.active_connections: Dict[int, List[WebSocket]] = {}
    
    async def connect(self, websocket: WebSocket, match_id: int):
        """Accept a new WebSocket connection for a specific match"""
        await websocket.accept()
        if match_id not in self.active_connections:
            self.active_connections[match_id] = []
        self.active_connections[match_id].append(websocket)
        print(f"Client connected to match {match_id}. Total connections: {len(self.active_connections[match_id])}")
    
    def disconnect(self, websocket: WebSocket, match_id: int):
        """Remove a WebSocket connection"""
        if match_id in self.active_connections:
            if websocket in self.active_connections[match_id]:
                self.active_connections[match_id].remove(websocket)
                print(f"Client disconnected from match {match_id}. Remaining: {len(self.active_connections[match_id])}")
            
            # Clean up empty match rooms
            if len(self.active_connections[match_id]) == 0:
                del self.active_connections[match_id]
    
    async def send_personal_message(self, message: str, websocket: WebSocket):
        """Send a message to a specific client"""
        await websocket.send_text(message)
    
    async def broadcast_to_match(self, match_id: int, message: dict):
        """Broadcast a message to all clients watching a specific match"""
        if match_id in self.active_connections:
            # Add timestamp to message
            message["timestamp"] = datetime.utcnow().isoformat()
            message_json = json.dumps(message)
            
            # Send to all connected clients for this match
            disconnected_clients = []
            for connection in self.active_connections[match_id]:
                try:
                    await connection.send_text(message_json)
                except Exception as e:
                    print(f"Error sending message: {e}")
                    disconnected_clients.append(connection)
            
            # Clean up disconnected clients
            for client in disconnected_clients:
                self.disconnect(client, match_id)
    
    async def broadcast_to_all(self, message: dict):
        """Broadcast a message to all connected clients across all matches"""
        message["timestamp"] = datetime.utcnow().isoformat()
        message_json = json.dumps(message)
        
        for match_id in list(self.active_connections.keys()):
            disconnected_clients = []
            for connection in self.active_connections[match_id]:
                try:
                    await connection.send_text(message_json)
                except Exception as e:
                    print(f"Error sending message: {e}")
                    disconnected_clients.append(connection)
            
            # Clean up disconnected clients
            for client in disconnected_clients:
                self.disconnect(client, match_id)
    
    def get_connection_count(self, match_id: int) -> int:
        """Get the number of active connections for a match"""
        return len(self.active_connections.get(match_id, []))
    
    def get_total_connections(self) -> int:
        """Get total number of active connections across all matches"""
        return sum(len(connections) for connections in self.active_connections.values())

# Global instance
manager = ConnectionManager()
