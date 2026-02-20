import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
// import Button from '../common/Button';

const Header: React.FC = () => {
  // const { user } = useSelector((state: RootState) => state.auth);
  // const navigate = useNavigate();

  const menuItems = [
    { path: '/data-sources', label: 'Источники данных' },
    { path: '/tasks', label: 'Текущие задачи' },
    { path: '/models', label: 'Модели данных' },
  ];

  return (
    <header className="header">
      <div className="logo">
        <Link to="/">Главная страница</Link>
      </div>
      {/* ВРЕМННО ДЛЯ ОТЛАДКИ */}
      {/* {user && (  */}
      {true && (
        <nav>
          {menuItems.map(item => (
            <Link key={item.path} to={item.path}>{item.label}</Link>
          ))}
          <Link to="/profile">Профиль</Link>
        </nav>
      )}
    </header>
  );
};

export default React.memo(Header);