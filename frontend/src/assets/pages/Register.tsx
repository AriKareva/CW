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
  email: yup.string().email('Некорректный email').required('Email обязателен'),
  password: yup.string().min(6, 'Пароль должен быть минимум 6 символов').required('Пароль обязателен'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password')], 'Пароли не совпадают')
    .required('Подтвердите пароль'),
});

type RegisterForm = yup.InferType<typeof schema>;

const Register: React.FC = () => {
  const { register: registerUser, isLoading } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data: RegisterForm) => {
    await registerUser(data);
    navigate('/data-sources');
  };

  return (
    <div style={{ maxWidth: 400, margin: '50px auto' }}>
      <Card title="Регистрация">
        <form onSubmit={handleSubmit(onSubmit)}>
          <Input label="Имя пользователя" {...register('username')} error={errors.username?.message} />
          <Input label="Email" {...register('email')} error={errors.email?.message} />
          <Input type="password" label="Пароль" {...register('password')} error={errors.password?.message} />
          <Input type="password" label="Подтвердите пароль" {...register('confirmPassword')} error={errors.confirmPassword?.message} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 }}>
            <Button type="submit" disabled={isLoading}>Зарегистрироваться</Button>
            <Link to="/login">Уже есть аккаунт? Войти</Link>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default Register;