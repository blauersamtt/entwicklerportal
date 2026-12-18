---
titel: Expenses and budget
thema: projekt
reihenfolge: 9
kurz: What the project costs – one-off or recurring, per category, with budget and warning.
stichworte: expenses, costs, budget, finance, CHF, EUR, USD, currency, exchange rate, convert, country, licences, assets, server, subscription, recurring, monthly, yearly, receipt, CSV
---
The **Expenses** tab of the [Statistics](statistik) collects what the project costs: licences, assets, server/hosting,
tools, marketing, staff/freelancers, AI and other.

## Currency and conversion

- Everyone chooses their **country** – during setup, when redeeming the invitation or later in the [account](konto-profil).
  Anyone without one is asked once the next time they open the portal.
- The country sets the **currency** you see every amount in: Switzerland → CHF, Germany → EUR, USA → USD and so on.
  Every country in the world can be chosen.
- Expenses in other currencies are converted **at the current rate**. In the list «All expenses» the original amount
  follows in brackets, e.g. `CHF 173.63 (USD 200.00)`. The original amount is always what is stored.
- The server fetches the rates at most twice a day (open.er-api.com, otherwise the European Central Bank) and keeps them
  in the file `wechselkurse.json` in the data folder. If no rate can be reached, amounts are shown in their original currency.
- The **project currency** (default for new expenses) follows the country of the first admin.

## Recording an expense

1. Press **Record expense**.
2. Enter category, what for (provider), amount, currency (preset: yours) and the date of the first payment.
3. Choose **Repeat**: one-off, monthly or yearly. For subscriptions set an **end date** as soon as it is cancelled.
4. Add a **receipt note** (invoice number, contract) and a reference (link or receipt number).
5. **Save**. Recurring expenses count automatically in every month or year up to today or the end date.

AI costs reported with billing **API** count automatically as an expense of the category AI (see [AI usage](ki-nutzung)).

## Budget

1. **Set budget**: category, amount, currency and period (per month, per year or total).
2. From **80 %** the portal shows «almost reached», above **100 %** «exceeded» – in the statistics and as a tile on the Cockpit.
3. Amount 0 removes the budget.

## Who sees this

Amounts are visible only to **admins** and accounts with the extra right **Finance** (in the [team role](teamrollen) or the account).
Without this right the Expenses tab, the tile «Expenses this month» and all amounts are hidden.

> [!TIP]
> **CSV** at the top right downloads all expenses for the accounts.
