import { useCallback, useMemo } from 'react'
import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

// CartProvider owns the cart and the orders, and shares them with every component below it.
// No more passing cart props through Header, pages and lists (prop drilling).
export function CartProvider({ children }) {
  const [cart, setCart] = useLocalStorage('campuseats-cart', [])

  // useCallback: the SAME function every render, so memo(MenuItemCard) can skip work.
  const addToCart = useCallback((item) => {
    setCart((prev) => {
      const existing = prev.find((line) => line.item.id === item.id)
      if (existing) return prev.map((line) => (line.item.id === item.id ? { ...line, qty: line.qty + 1 } : line))
      return [...prev, { item, qty: 1 }]
    })
  }, [setCart])

  const changeQty = useCallback((itemId, delta) => {
    setCart((prev) => prev
      .map((line) => (line.item.id === itemId ? { ...line, qty: line.qty + delta } : line))
      .filter((line) => line.qty > 0))
  }, [setCart])

  // TODO 1: const clearCart = useCallback(...)   Hint: same shape, body is setCart([])
  const clearCart = useCallback(() => {
    setCart([])
  }, [setCart])

  const removeFromCart = useCallback((itemId) => {
    setCart((prev) => prev.filter((line) => line.item.id !== itemId))
  }, [setCart])

   // useMemo: a new value object only when the cart changes.
  const value = useMemo(() => {
    const count = cart.reduce((sum, line) => sum + line.qty, 0)
    const total = cart.reduce((sum, line) => sum + line.item.price * line.qty, 0)
    return { cart, count, total, addToCart, changeQty, removeFromCart, clearCart }
  }, [cart, addToCart, changeQty, removeFromCart, clearCart])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
