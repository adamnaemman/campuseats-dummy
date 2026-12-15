# REFLECTION

## Week 6

### 1. What happens from clicking Place order until the order appears on My Orders?
When the student submits CheckoutForm, validate() in CheckoutForm.jsx checks name, mahallah and pickupTime, then calls onPlaceOrder(values). That runs handlePlaceOrder in CartPage.jsx: it calls await placeOrders(user, cart, details) from src/services/orders.js. placeOrders groups the cart lines by vendorId in a Map, creates one writeBatch, and for each vendor builds a new document with doc(collection(db, 'orders')) and batch.set() with studentUid, studentName, mahallah, pickupTime, vendorId, vendorName, items, total, status 'Received' and createdAt: serverTimestamp(); then it calls await batch.commit(). After that CartPage calls clearCart() and navigate('/orders'). OrdersPage uses useMyOrders(), which gets the user from useAuth() and in useEffect subscribes with subscribeToMyOrders(user.uid), which runs onSnapshot on query(collection(db, 'orders'), where('studentUid', '==', uid)). When the new document reaches the server, Firestore pushes a new snapshot, the callback maps the docs, sorts newest first and calls setOrders inside the hook. I never call setOrders myself because the hook owns the state and onSnapshot keeps it updated on every change.

### 2. Why is orders a top-level collection, and why copy names and prices?
orders is top-level because an order belongs to a student, not to a vendor. A student's orders come from different shops, so one query where('studentUid', '==', uid) finds all of them; if orders lived under vendors/{id}/orders, I would have to read every vendor to build "My Orders". Copying vendorName, and each item's name and price, is denormalisation: an order is a receipt of what was bought at that moment. The shop may change a price or rename or delete an item later, and the old order must still show what the student actually paid. Firestore has no joins, so storing only IDs would need extra reads and the displayed value would change when the menu changes. The trade-off is duplicated data, but the order document becomes complete and easy to read, and the security rules can check the studentUid field directly.

### 3. Your personal feature: which path and fields hold its data, and which line reads it?
My feature (digit 1) filters the menu by category inside the Firestore query instead of filtering in JavaScript. The data is the category field of every menu item at vendors/{vendorId}/menu/{itemId}, and the list of buttons comes from the categories array in the vendor document vendors/{vendorId}. The line that reads the filtered data is:
`const q = category === 'All' ? menuRef : query(menuRef, where('category', '==', category))`
inside subscribeToMenuByCategory in src/services/vendors.js, followed by onSnapshot(q, ...). When 'All' is chosen there is no where, so the whole subcollection is listened to. The remembered choice per user (ce-category-<uid>) is still kept in localStorage from Week 5.

### Bug I hit today
After adding updateDoc and deleteDoc I had two import lines from 'firebase/firestore' in src/services/orders.js. Vite failed to parse with "Identifier `collection` has already been declared" and the page stayed white. Cause: the new import line was added but the old one was not removed. Fix: deleted the old import line and kept only the one that includes updateDoc, deleteDoc.

