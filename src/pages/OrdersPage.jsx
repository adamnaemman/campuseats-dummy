import { Link } from 'react-router'
import { useCart } from '../hooks/useCart.js'

function OrdersPage() {
  const { orders, loading, error } = useMyOrders()   // replaces useCart().orders

  if (orders.length === 0) {
    return (
      <section>
        <h2 className="section-title">My orders</h2>
        <p className="muted">No orders yet. <Link to="/">Browse vendors</Link></p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">My orders</h2>
      <ul className="order-list">
      {orders.map((order) => (
        <li key={order.id} className="card">
          <p className="cart-name">{order.vendorName} · pickup {order.pickupTime}</p>
          <p className="muted">{order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}</p>
          <p className="muted">Placed {order.createdAt ? order.createdAt.toDate().toLocaleString('en-MY') : 'just now'}</p>
          <p className="price">RM {order.total.toFixed(2)}</p>
          <OrderStatus status={order.status} />
        </li>
      ))}
      </ul>
    </section>
  )
}

export default OrdersPage
