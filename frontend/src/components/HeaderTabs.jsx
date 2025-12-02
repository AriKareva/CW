import { useLocation, useNavigate } from 'react-router-dom';
import '../styles/global.css';

export default function HeaderTabs() {
  const location = useLocation();
  const navigate = useNavigate();

  const pathname = location.pathname;

  // Маппинг роутов на ключи табов
  const routeToTab = {
    '/dashboard': 'sources',
    '/schema-visualization': 'schema',
    '/normalized-db': 'normalized',
  };

  // Текущий активный таб зависит от роута
  const activeTab = routeToTab[pathname] || 'sources';

  // Маппинг табов на роуты
  const tabToRoute = {
    sources: '/dashboard',
    schema: '/schema-visualization',
    normalized: '/normalized-db',
    settings: null,
  };

  const handleTabClick = (tabKey) => {
    const route = tabToRoute[tabKey];
    if (route && pathname !== route) {
      navigate(route);
    }
  };

  const config = [
    { key: 'sources', title: 'Источники данных' },
    { key: 'schema', title: 'Исходная структура БД' },
    { key: 'normalized', title: 'Нормализованная БД' },
    { key: 'settings', title: '' },
  ];

  return (
    <nav className="header-tabs">
      {config.map(tab => (
        <button
          key={tab.key}
          className={
            'tab-btn ' + (
              activeTab === tab.key
                ? 'tab-btn--active'
                : tab.key === 'settings'
                ? 'tab-btn--icon tab-btn--purple'
                : 'tab-btn--purple'
            )
          }
          onClick={() => handleTabClick(tab.key)}
          disabled={tab.key === 'normalized'} // пока страница не готова
        >
          {tab.key === 'settings' ? '⚙️' : tab.title}
        </button>
      ))}
    </nav>
  );
}
