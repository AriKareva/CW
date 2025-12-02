import { Outlet } from 'react-router-dom';
import HeaderTabs from '../components/HeaderTabs';
import '../styles/global.css';

export default function MainLayout() {
  return (
    <div className="app-layout">
      <HeaderTabs />
      <div className="app-layout-content">
        <Outlet />
      </div>
    </div>
  );
}
