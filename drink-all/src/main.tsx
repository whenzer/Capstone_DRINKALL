import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MantineProvider, createTheme } from '@mantine/core'
import '@mantine/core/styles.css';
import '@mantine/tiptap/styles.css';
import './index.css'
import App from './App.tsx'
import { CartProvider } from './utils/cartContext'
import { ProductProvider } from './utils/productContext'

const theme = createTheme({
  // Add any custom theme configuration if needed
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider theme={theme}>
      <CartProvider>
        <ProductProvider>
          <App />
        </ProductProvider>
      </CartProvider>
    </MantineProvider>
  </StrictMode>,
)
