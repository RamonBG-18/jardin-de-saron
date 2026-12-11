// Los estilos globales (Bootstrap + marca) van primero para que los de cada componente los puedan ajustar.
import './styles/main.scss'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { CartProvider } from './features/cart/CartContext'
import { StoreProvider } from './features/catalog/StoreContext'
import { CheckoutProvider } from './features/checkout/CheckoutContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <StoreProvider>
        <CartProvider>
          <CheckoutProvider>
            <App />
          </CheckoutProvider>
        </CartProvider>
      </StoreProvider>
    </BrowserRouter>
  </StrictMode>,
)
