# AI usage log

## Week 5-
### Tool(s):- DeepSeek v4.1 Flash through Hermes Agent
### What I asked for:- I asked it to guide me step by step to build the Week 5 personal feature (digit 1: filter by category, remembered per user). It gave the code and an explanation of each line in the chat; I typed every line myself and tested each step in the browser.
### What I kept:- The Week 4 pattern (`useSearchParams`, so the URL owns the selected category) and the Week 5 starter structure. I kept the feature inside `VendorPage.jsx` between clear comment markers instead of a new folder.
### What I changed:- Added the category buttons and the derived `categories` / `shown` lists in `VendorPage.jsx`; added `useAuth` + `useLocalStorage` with the key `ce-category-<uid>`; added three filter CSS rules; removed a leftover `console.log(auth…)` in `main.jsx`; and added a re-read effect in `useLocalStorage.js` so the hook re-reads storage when its key changes.
### What I rejected:- It proposed moving the feature into a new `src/features/category-filter/` folder. I rejected that because the course structure is `components/`, `hooks/`, `context/`, `pages/`, and the feature is only about 15 lines.
### Why:- Because I can explain every line where it stands, and the demonstrator can find the feature in the file the lab sheet gives.
### One thing the AI got wrong and how I fixed it:- Its first version lost the saved category after a refresh. The hook read `localStorage` only once on mount, so while Firebase was still answering, the key was `ce-category-guest`; when the key changed to `ce-category-<uid>`, the write effect saved the guest value ("All") into the user's key and wiped "Mochi". I caught it by testing a clean URL after refresh; I fixed it by adding a `useEffect` on `[key]` that re-reads storage, placed before the write effect.

## Week 6-
### Tool(s):- DeepSeek v4.1 Flash through Hermes Agent
### What I asked for:- I asked it to guide me through Lab 6 step by step (services layer, onSnapshot hooks, placing orders in a batch, live order status, update and cancel) and to explain each line while I typed and tested it myself in the browser.
### What I kept:- The lab sheet structure: a services layer with subscribe functions, useVendors / useVendor / useMyOrders on onSnapshot, placeOrders with writeBatch, OrderStatus, OrderActions, and the dev-only /seed page.
### What I changed:- I kept my Week 5 category filter and moved it into the Firestore query (subscribeToMenuByCategory with where('category','==',cat)), so the buttons now come from the vendor's categories array. I also fixed useLocalStorage to re-read when its key changes.
### What I rejected:- It suggested sorting in Firestore with orderBy; I kept the JavaScript sort inside the snapshot callback because where() + orderBy() on another field needs a composite index.
### Why:- Because the lab sheet warns about the index and sorting in JS keeps the query simple.
### One thing the AI got wrong and how I fixed it:- Its snippet for the vendor page drop-in forgot the useSearchParams import and the category argument, which gave a white page (ReferenceError). I added the import and passed category into useVendor(id, category).

## Week 7-
### Tool(s):- DeepSeek v4.1 Flash through Hermes Agent
### What I asked for:- I asked it to guide me through Lab 7 step by step: profiles with roles, vendor apply and admin approve, the vendor dashboard (orders + menu manager), the optional photo link, and the Firestore security rules. I typed the code myself, tested each part in the browser, and tested the rules in the Playground.
### What I kept:- The lab sheet structure: users/{uid} with role, AuthProvider with profile and role, RoleRoute, useSubscription, the batch approveVendor, and the rules from the sheet with my TODO 4, 5 and 6 filled in.
### What I changed:- I kept my Week 5–6 category filter and passed category through useVendor; the vendor form already has a category field so the Week 7 feature step fits the same menu rule. I removed the old test-mode rules and published firestore.rules.
### What I rejected:- I did not add Cloud Storage uploads for menu photos; I used a photoUrl link only, because the Spark plan has no Cloud Storage and the lab says not to add a card.
### Why:- Because a link is enough for the feature and the course forbids the paid Blaze plan.
### One thing the AI got wrong and how I fixed it:- When testing the rules in the Playground, my update test on users/{uid} gave "Null value error" because the new Playground does not let me set the existing document data, so resource.data.role was null. I tested the role escalation with a create simulation instead (writing role: admin was denied by the create rule), and confirmed the same denial with a menu update test.

## Week 8-
### Tool(s):- DeepSeek v4.1 Flash through Hermes Agent
### What I asked for:- I asked it to guide me through Lab 8: finding wasted re-renders (memo, useCallback, useMemo, lazy loading), writing tests with Vitest and React Testing Library, deploying to Firebase Hosting, and moving my category filter into a pure function.
### What I kept:- The lab sheet's test structure (arrange, act, assert), the three test files (validation, MenuItemCard, ProtectedRoute), the lazy pages in App.jsx with Suspense in Layout.jsx, and the firebase.json with the firestore rules line.
### What I changed:- My Week 6 category filter still uses the Firestore query, and I added a pure filterByCategory function in src/features.js and wrapped the filtered list in useMemo in VendorPage. I also moved the items mapping before the loading/error returns so the hook order stays the same.
### What I rejected:- I did not split the 828 kB main bundle into more chunks or change chunkSizeWarningLimit; the lazy pages are enough for now and the warning is just about React and the Firebase SDK.
### Why:- The lab only asks for the dashboard and admin to be separate chunks, and splitting Firebase further would be extra work not required this week.
### One thing the AI got wrong and how I fixed it:- When I copied a test from the PDF, a comment ("records its calls") was wrapped onto a second line without //, so "calls" became code and the test crashed with "calls is not defined". It also did not notice I had pasted an extra it(...) line inside the existing it(...), so Vitest said a test function cannot be inside another test. I removed the extra it line and put the comment back on one line.



