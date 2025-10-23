import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MantineProvider } from '@mantine/core'
import './index.css'
import App from './App.tsx'
import { CartProvider } from './utils/cartContext'
import { ProductProvider } from './utils/productContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider>
      <CartProvider>
        <ProductProvider>
          <App />
        </ProductProvider>
      </CartProvider>
    </MantineProvider>
  </StrictMode>,
)
