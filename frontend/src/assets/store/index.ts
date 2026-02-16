import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import dataSourcesReducer from './dataSourcesSlice';
import tasksReducer from './tasksSlice';
import userReducer from './userSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    dataSources: dataSourcesReducer,
    tasks: tasksReducer,
    user: userReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;