# AI usage log

## Week 5-
### Tool(s):- DeepSeek v4.1 Flash through Hermes Agent
### What I asked for:- I asked it to guide me step by step to build the Week 5 personal feature (digit 1: filter by category, remembered per user). It gave the code and an explanation of each line in the chat; I typed every line myself and tested each step in the browser.
### What I kept:- The Week 4 pattern (`useSearchParams`, so the URL owns the selected category) and the Week 5 starter structure. I kept the feature inside `VendorPage.jsx` between clear comment markers instead of a new folder.
### What I changed:- Added the category buttons and the derived `categories` / `shown` lists in `VendorPage.jsx`; added `useAuth` + `useLocalStorage` with the key `ce-category-<uid>`; added three filter CSS rules; removed a leftover `console.log(auth…)` in `main.jsx`; and added a re-read effect in `useLocalStorage.js` so the hook re-reads storage when its key changes.
### What I rejected:- It proposed moving the feature into a new `src/features/category-filter/` folder. I rejected that because the course structure is `components/`, `hooks/`, `context/`, `pages/`, and the feature is only about 15 lines.
### Why:- Because I can explain every line where it stands, and the demonstrator can find the feature in the file the lab sheet gives.
### One thing the AI got wrong and how I fixed it:- Its first version lost the saved category after a refresh. The hook read `localStorage` only once on mount, so while Firebase was still answering, the key was `ce-category-guest`; when the key changed to `ce-category-<uid>`, the write effect saved the guest value ("All") into the user's key and wiped "Mochi". I caught it by testing a clean URL after refresh; I fixed it by adding a `useEffect` on `[key]` that re-reads storage, placed before the write effect.
