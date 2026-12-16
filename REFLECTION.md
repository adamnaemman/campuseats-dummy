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

## Week 7

### 1. Copy one rule from your firestore.rules and explain it line by line: who is allowed, and which condition stops everyone else?
I will explain my orders create rule:
allow create: if signedIn()
  && request.resource.data.studentUid == request.auth.uid
  && request.resource.data.status == 'Received'
  && request.resource.data.vendorOwnerUid == vendorOwner(request.resource.data.vendorId);

signedIn() means the request must come from a logged-in user. The second condition checks that the studentUid written into the new order equals the uid of the person sending the request, so a student cannot create an order in someone else's name. The third condition forces the first status to be 'Received', so nobody can start an order as 'Collected' or another status. The last condition calls my helper vendorOwner(), which does get() on the vendor document and reads its ownerUid, and checks that the vendorOwnerUid written on the order is the real owner of that vendorId; this stops a student from pretending their order belongs to another shop. Only a signed-in student creating their own order with status Received and the correct shop owner passes all four conditions. If any one condition is false the whole rule is false and Firestore rejects the write with permission-denied.

### 2. For users, vendors, menu and orders: who can read and who can write each one, according to your rules?
users/{uid}: read is only that user himself or an admin. Create is the user himself, but only with role 'student'. Update is admin, or the user himself as long as the role does not change. Delete is admin only.
vendors/{vendorId}: read is anyone if approved is true, admin for all vendors, and the owner for his own shop (even before approval). Create is admin, or a signed-in user creating his own shop with approved false. Update is admin, or the owner as long as approved and ownerUid stay the same. Delete is admin only.
menu (subcollection of a vendor): read is public (true), because the menu is shown to every visitor. Write is admin, or a signed-in user where vendorOwner(vendorId) equals request.auth.uid.
orders/{orderId}: read is only the student who placed it (studentUid), the vendor owner of that order (vendorOwnerUid), or admin. Create is the signed-in student as himself, with status Received and the correct vendorOwnerUid. Update is the vendor owner changing only 'status', or the student owner while status is Received changing only 'pickupTime'. Delete is only the student owner while status is Received.

### 3. Why is hiding the vendor buttons in React not enough to stop a student changing a menu price? What actually stops it?
Hiding the buttons in React only changes what my browser draws on the screen. React code runs in the user's browser, so a student can open DevTools or use the Firestore SDK directly with his own login and send an updateDoc to a menu document without clicking any button; RoleRoute has the same limit because it only hides a page. What actually stops the write is the Firestore Security Rules, because they run on Google's servers for every request and compare request.auth.uid with the data. My menu rule allows write only for an admin or the stall owner (vendorOwner(vendorId) == request.auth.uid), so a student's update is rejected with permission-denied before it reaches the database. I proved this in the Rules Playground: a student update on a menu item with a new category was Simulated write denied.


## Week 8

### 1. List your tests (at least 3). For each: what it checks, and what bug it would catch.
The validation test "rejects a pickup time outside opening hours" calls validateCheckout with pickupTime '23:15' and expects an error message matching /between/. It would catch a bug where the form accepts a pickup time when the shop is closed, so a student could place an order for a time nobody is there. The MenuItemCard test "disables the button when the item is sold out" renders the card with available: false and expects the Sold out button to be disabled; it would catch a bug where students can still add a sold-out item to the cart. The ProtectedRoute test "sends a guest to the login page" mocks useAuth as a logged-out user and checks that /orders shows the login page; it catches a bug where protected pages open for guests. I also wrote three tests for my own feature: filterByCategory returns only one category, returns everything for All, and returns an empty list for an unknown category; they would catch a bug where the filter silently shows the wrong items or crashes on a category that does not exist.

### 2. Your deployment: the steps you ran, your live URL, and one problem you hit (e.g. 404 on refresh) with its fix.
I ran firebase login and firebase init hosting for my campuseat-dummy project, with dist as the public folder, single-page app Yes and no GitHub action. I added "deploy": "npm run build && firebase deploy" to my package.json scripts and added the "firestore": { "rules": "firestore.rules" } line to firebase.json, then ran npm run deploy. The deploy built the app, uploaded the dist files and released my firestore.rules; the live site is https://campuseat-dummy.web.app. The problem I hit was that firebase deploy would only upload the hosting files, so my rules would not be deployed with the app until I added the firestore line to firebase.json; after adding it the output showed "released rules firestore.rules to cloud.firestore". I checked that https://campuseat-dummy.web.app/orders opens directly without a 404, which shows the rewrite to /index.html in firebase.json is working.

### 3. One decision from Weeks 5–8 you would make differently now, and why.
When I built the become-vendor page in Week 7 I did not write a categories field when a new shop is created, so a new vendor like MAEL's Bakery had an empty categories array and the category filter buttons did not appear on their page until I added the array by hand in the Firebase console. If I did it again I would give every vendor document a categories array from the very start (in applyAsVendor or the become-vendor form), because the filter buttons depend on it and a new shop should work straight away without touching the console. I would also plan my sections as a pure function earlier, since moving the filter into src/features.js made it much easier to test.

