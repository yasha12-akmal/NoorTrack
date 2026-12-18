import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/tokens.css'
import './styles/global.css'
import './styles/landing.css'
import './styles/auth.css'
import './styles/dashboard.css'
import './styles/prayers.css'
import './styles/habits.css'
import './styles/extraScreens.css'
import './styles/sidebar.css'
import './styles/tasbeeh.css'
import App from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
