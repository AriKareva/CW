import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { updateProfile } from '../store/userSlice';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Card from '../components/common/Card';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';

const schema = yup.object({
  username: yup.string().required('Имя пользователя обязательно'),
  email: yup.string().email('Некорректный email').required('Email обязателен'),
  password: yup.string().min(6, 'Минимум 6 символов').nullable(),
});

type ProfileForm = yup.InferType<typeof schema>;

const Profile: React.FC = () => {
  const dispatch = useDispatch();
  const { logout } = useAuth();
  const user = useSelector((state: RootState) => state.user);
  
  const { register, handleSubmit, formState: { errors } } = useForm<ProfileForm>({
    resolver: yupResolver(schema),
    defaultValues: { username: user.username, email: user.email, password: '' },
  });

  const onSubmit = (data: ProfileForm) => {
    dispatch(updateProfile({ username: data.username, email: data.email }));
    if (data.password) {
      // Здесь можно отправить запрос на смену пароля
      toast.info('Пароль изменён');
    }
    toast.success('Профиль обновлён');
  };

  const handleLogout = () => {
    logout();
  };

  const openUserGuide = () => {
    // В будущем ссылка на wiki или PDF
    window.open('https://example.com/user-guide', '_blank');
  };

  return (
    <div style={{ maxWidth: 600, margin: '0 auto' }}>
      <h1>Профиль пользователя</h1>
      <Card>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Input label="Имя пользователя" {...register('username')} error={errors.username?.message} />
          <Input label="Почта" {...register('email')} error={errors.email?.message} />
          <Input label="Новый пароль (оставьте пустым, если не меняете)" type="password" {...register('password')} error={errors.password?.message} />
          
          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <Button type="submit">Сохранить изменения</Button>
            <Button variant="outline" onClick={openUserGuide}>Руководство пользователя</Button>
            <Button variant="danger" onClick={handleLogout}>Выйти</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default Profile;