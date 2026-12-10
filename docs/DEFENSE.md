# Project Sigo • live editing guide

Open the repository's VS Code workspace. Start **Tasks → Run Task → Sigo: Start live preview**. Save a file with Ctrl+S and watch the preview. All paths below start in `mobile/`.

| What you see | File to open | What to search for |
|---|---|---|
| Header and balance card | App.js | balanceCard, LEFT TO SPEND TODAY |
| Five Home tiles, three above two | App.js | rows (order, label, icon, destination), tile (size and corners), tileRow (gap) |
| Home, plus, Profile bottom bar | src/ui.js | Footer |
| Colors, common buttons and text boxes | src/ui.js | colors, Field, input, Action |
| Log a transaction and edit/delete | src/app/entry.jsx | Description, Amount, saveEntry |
| Transactions filters and sort choices | src/app/transactions.jsx | comparisons |
| Budget chart, sliders and weekly schedule | src/app/budget.jsx | SplitChart, Weekly Schedule |
| Wallet setup | src/app/wallets.jsx | Opening balance |
| Bills and renewals | src/app/bills.jsx | Due date |
| Weekly/monthly reports | src/app/summary.jsx | categoryTree |
| Profile text box | src/app/profile.jsx | Display name |
| Saving and loading | src/store.js | AsyncStorage |
| Calculations, sorting and tree traversal | src/budget.mjs | dashboard, divide, sortEntries, categoryTree |

## Three edits to rehearse before the defense

1. **Change the size or color of one element.** In App.js, edit the amount style's fontSize from 42 to 36. For just the balance card color, change its backgroundColor. For a theme-wide change, edit lime in src/ui.js. Undo with Ctrl+Z and save.
2. **Replace a text box with a choice.** Open src/app/profile.jsx. Its Field displays name; onChange updates setName. Import Choices from ../ui, remove the Field line, and put this in the same place:
   
   `<Choices items={['Antonio', 'Student']} value={name} onChange={setName} />`

   Save profile still uses the same name variable. Verify by choosing Student, saving, and opening Home.
3. **Add or delete a visible element.** In profile.jsx, import Note from ../ui and add `<Note>Your name appears on Home.</Note>` immediately above the Field. Delete the same line to remove it. If you delete a required input on another screen, review its validation and how its saved value is supplied.

## Trace one purchase

Entry screen → saveEntry validates and records it → PlanProvider saves the updated data → Home derives balances with dashboard. An expense removes funds from one wallet. A transfer debits and credits two wallets. A paid bill releases its reservation. The Summary tree groups expenses by category and leaf.

**Demo**: add GCash with ₱1,000, set an allowance date four days from today, reserve ₱400, choose 80% Food and 20% Savings, equal weekday weights. Today starts at ₱120. A ₱20 meal leaves ₱100. Pay the ₱400 bill and the wallet becomes ₱580. Check Summary and reopen the app to verify persistence.

Data is local to the device/browser. Preview sample numbers come from the amounts you enter. Run `node --test tests/budget.test.mjs` from mobile/ to check the accounting and algorithms.
