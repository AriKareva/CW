import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Card from '../components/common/Card';

const schema = yup.object({
  username: yup.string().required('Имя пользователя обязательно'),
  password: yup.string().required('Пароль обязателен'),
});

type LoginForm = yup.InferType<typeof schema>;

const Login: React.FC = () => {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data: LoginForm) => {
    await login(data);
    navigate('/data-sources');
  };

  return (
    <div style={{ maxWidth: 400, margin: '50px auto' }}>
      <Card title="Вход в систему">
        <form onSubmit={handleSubmit(onSubmit)}>
          <Input label="Имя пользователя" {...register('username')} error={errors.username?.message} />
          <Input type="password" label="Пароль" {...register('password')} error={errors.password?.message} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 }}>
            <Button type="submit" disabled={isLoading}>Войти</Button>
            <Link to="/register">Зарегистрироваться</Link>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default Login;