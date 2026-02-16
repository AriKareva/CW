import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from './assets/store';
import Layout from './assets/components/layout/Layout';
import { useWebSocket } from './assets/hooks/useWebSocket';

// Ленивая загрузка страниц
const Login = lazy(() => import('./assets/pages/Login'));
const Register = lazy(() => import('./assets/pages/Register'));
const DataSources = lazy(() => import('./assets/pages/DataSources'));
const Tasks = lazy(() => import('./assets/pages/Tasks'));
const DataModels = lazy(() => import('./assets/pages/DataModels'));
const Profile = lazy(() => import('./assets/pages/Profile'));
const NotFound = lazy(() => import('./assets/pages/NotFound'));

const PrivateRoute: React.FC<{ element: React.ReactElement }> = ({ element }) => {
  const { token } = useSelector((state: RootState) => state.auth);
  return token ? element : <Navigate to="/login" replace />;
};

function App() {
  const { token } = useSelector((state: RootState) => state.auth);
  
  // Подключаем WebSocket только если пользователь авторизован
  if (token) {
    useWebSocket(); // хук будет активирован при каждом рендере App, но внутри useEffect
  }

// ВРЕМЕННО

//   return (
//     <Suspense fallback={<div style={{ padding: 20 }}>Загрузка...</div>}>
//       <Routes>
//         <Route path="/login" element={<Login />} />
//         <Route path="/register" element={<Register />} />
//         <Route path="/" element={<Layout />}>
//           <Route index element={<Navigate to="/data-sources" replace />} />
//           <Route path="data-sources" element={<PrivateRoute element={<DataSources />} />} />
//           <Route path="tasks" element={<PrivateRoute element={<Tasks />} />} />
//           <Route path="models" element={<PrivateRoute element={<DataModels />} />} />
//           <Route path="profile" element={<PrivateRoute element={<Profile />} />} />
//         </Route>
//         <Route path="*" element={<NotFound />} />
//       </Routes>
//     </Suspense>
//   );
// }

return (
  <Suspense fallback={<div style={{ padding: 20 }}>Загрузка...</div>}>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/data-sources" replace />} />
        <Route path="data-sources" element={<DataSources/>} />
        <Route path="tasks" element={<Tasks/>} />
        <Route path="models" element={<DataModels/>} />
        <Route path="profile" element={<Profile />}/>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  </Suspense>
);
}

export default App;