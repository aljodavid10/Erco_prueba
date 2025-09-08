import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
} from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: process.env.ALLOWED_ORIGINS?.split(',') || [
      'http://localhost:3000',
      'http://localhost:8000',
    ],
    credentials: true,
  },
})
export class AlertsGateway {
  @WebSocketServer()
  server: Server;

  // Método para emitir alertas
  sendAlert(alert: any) {
    this.server.emit('new_alert', alert);
  }

  // Endpoint de prueba (opcional)
  @SubscribeMessage('ping')
  handlePing(@MessageBody() message: string): string {
    return `pong: ${message}`;
  }
}
