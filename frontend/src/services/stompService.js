import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

class StompService {
  constructor() {
    this.client = null;
  }

  // WebSocket Server se Connection Establish karna
  connect(onConnectCallback, onErrorCallback) {
    if (this.client && this.client.active) return;

    // 🚀 FIX 2: Moved inside Client factory to yield fresh socket objects on lifecycle re-entries
    this.client = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8080/ws-support'),
      debug: (str) => {
        console.log('STOMP Debug Pipeline: ', str);
      },
      reconnectDelay: 5000, 
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    this.client.onConnect = (frame) => {
      console.log('STOMP Engine Connected: ' + frame);
      if (onConnectCallback) onConnectCallback();
    };

    this.client.onStompError = (frame) => {
      console.error('STOMP Protocol Framework Error: ', frame.headers['message']);
      if (onErrorCallback) onErrorCallback(frame);
    };

    this.client.activate();
  }

  // Kisi specific dynamic channel topic ko subscribe karna
  subscribe(destination, onMessageReceived) {
    if (!this.client || !this.client.connected) {
      console.error('Cannot subscribe, STOMP client state is offline.');
      return null;
    }

    console.log(`Establishing secure registration hook to: ${destination}`);
    return this.client.subscribe(destination, (message) => {
      if (message.body) {
        const parsedMessage = JSON.parse(message.body);
        onMessageReceived(parsedMessage);
      }
    });
  }

  // Real-time message push mapping payload handler
  sendMessage(destination, payload) {
    if (!this.client || !this.client.connected) {
      console.error('Transmission failed, client link missing.');
      return;
    }

    this.client.publish({
      destination: destination,
      body: JSON.stringify(payload),
    });
  }

  // Safe disconnection to prevent server resource leak
  disconnect() {
    if (this.client) {
      this.client.deactivate();
      console.log('STOMP Client Deactivated and Cleaned.');
    }
  }
}

const stompService = new StompService();
export default stompService;