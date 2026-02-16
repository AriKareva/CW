import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import websocketService from '../services/websocket';

export const useWebSocket = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    websocketService.connect(dispatch);
    return () => {
      websocketService.disconnect();
    };
  }, [dispatch]);
};