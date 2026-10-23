import { createBrowserRouter } from 'react-router-dom'

import MainLayout from '../layouts/MainLayOut'
import Home from '../pages/Home'
import Login from '../pages/Login'
import Register from '../pages/Register'
import Notes from '../pages/Notes'
import NoteForm from '../features/notes/components/NoteForm'
import Users from '../pages/Users'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },

      {
        path: 'notes',
        children: [
          {
            index: true,
            element: <Notes />,
          },

          {
            path: 'new',
            element: <NoteForm />,
          },

          {
            path: 'edit/:id',
            element: <NoteForm />,
          },
        ],
      },

      {
        path: 'login',
        element: <Login />,
      },

      {
        path: 'register',
        element: <Register />,
      },

      {
        path: 'users',
        element: <Users />,
      },
    ],
  },
])