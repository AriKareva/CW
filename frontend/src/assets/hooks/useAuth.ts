import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { logout, setCredentials, setError, clearError } from '../store/authSlice';
import { LoginCredentials, RegisterCredentials, User } from '../types/auth';
import { toast } from 'react-toastify';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, token, isLoading, error } = useSelector((state: RootState) => state.auth);

  const login = async (credentials: LoginCredentials) => {
    try {
      // Имитация запроса
      if (credentials.username === 'test' && credentials.password === 'test') {
        const mockUser: User = { id: '1', username: 'test', email: 'test@example.com' };
        const mockToken = 'fake-jwt-token';
        dispatch(setCredentials({ user: mockUser, token: mockToken }));
        toast.success('Вход выполнен успешно');
      } else {
        throw new Error('Неверное имя пользователя или пароль');
      }
    } catch (err: any) {
      dispatch(setError(err.message));
      toast.error(err.message);
    }
  };

  const register = async (credentials: RegisterCredentials) => {
    try {
      // Имитация регистрации
      const mockUser: User = { id: Date.now().toString(), username: credentials.username, email: credentials.email };
      const mockToken = 'fake-jwt-token';
      dispatch(setCredentials({ user: mockUser, token: mockToken }));
      toast.success('Регистрация успешна');
    } catch (err: any) {
      dispatch(setError(err.message));
      toast.error(err.message);
    }
  };

  const logoutUser = () => {
    dispatch(logout());
    toast.info('Вы вышли из системы');
  };

  return { user, token, isLoading, error, login, register, logout: logoutUser, clearError };
};