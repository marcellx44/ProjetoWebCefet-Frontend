import { createBrowserRouter } from 'react-router'
import App from './App.tsx'
import { NotFound } from './pages/NotFound/NotFound.tsx'
import { AppLayout } from './layouts/AppLayout.tsx'
import { Perfis } from './pages/Admin/Perfis/Perfis.tsx'
import { Login } from './pages/Login/Login.tsx'
import { Register } from './pages/Register/Register.tsx'
import { ForgotPassword } from './pages/ForgotPassword/ForgotPassword.tsx'
import { ResetPassword } from './pages/ResetPassword/ResetPassword.tsx'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: '/login',
        element: <Login />,
        handle: { layout: 'auth' }
      },
      {
        path: '/register',
        element: <Register />,
        handle: { layout: 'auth' }
      },
      {
        path: '/forgot-password',
        element: <ForgotPassword />,
        handle: { layout: 'auth' }
      },
      {
        path: '/reset-password',
        element: <ResetPassword />,
        handle: { layout: 'auth' }
      },
      {
        path: '/',
        element: <App />
      },
      {
        path: '/admin/perfis',
        element: <Perfis />
      },
    ],
  },
  {
    path: '*',
    element: <NotFound />
  }
])
