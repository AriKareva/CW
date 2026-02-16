import { Dispatch } from '@reduxjs/toolkit';
import { changeTaskStatus } from '../store/tasksSlice';
import { TaskStatus } from '../types/task';
import { toast } from 'react-toastify';

class WebSocketService {
  private socket: WebSocket | null = null;
  private dispatch: Dispatch | null = null;

  connect(dispatch: Dispatch) {
    this.dispatch = dispatch;
    // Имитация подключения через setTimeout
    console.log('WebSocket: connecting...');
    setTimeout(() => {
      this.socket = {
        // заглушка
        close: () => {},
      } as WebSocket;
      this.startMockUpdates();
    }, 1000);
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }

  private startMockUpdates() {
    // Раз в 30 секунд менять статус случайной задачи
    setInterval(() => {
      if (!this.dispatch) return;
      const taskIds = ['101', '102', '103']; // можно брать из store, но для простоты так
      const randomId = taskIds[Math.floor(Math.random() * taskIds.length)];
      const statuses: TaskStatus[] = ['in-work', 'paused', 'completed'];
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
      
      this.dispatch(changeTaskStatus({ id: randomId, status: randomStatus }));
      
      if (randomStatus === 'completed') {
        toast.success(`Задача ${randomId} успешно завершена!`, {
          className: 'toast-success',
        });
      }
    }, 30000);
  }
}

export default new WebSocketService();