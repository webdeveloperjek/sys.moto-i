# moto-i operations wireframe

Open [index.html](index.html) in a browser. The wireframe uses HTML, CSS, and JavaScript and works without a build step or server. Demo changes and audit entries save in the current browser if it allows local storage. Use fictional names and figures during review. File and localhost previews have separate saved data.

Select **Sign in** with the prefilled `admin` username and `admin` password. The sign-in transition shows a sake pour, then an animated ramen icon with a noodle toss before opening the dashboard. With reduced motion enabled, the dashboard opens immediately. This browser-only demo keeps the dashboard open across reloads in the same tab where browser storage is available. Sign out from the dashboard header to return to the form.

Saves, edits, deletions, and exports show a dismissible notification in the top-right corner. Forms offer dropdowns for units, locations, and other reusable values. Where a list supports **Add new**, the value is available for future records once saved.

Managers and administrators can choose **Add new stock item…** from item dropdowns for stock counts, waste, kitchen movements, purchasing, prep, and brewery. The system saves the item to Inventory, selects it, and returns to the current form with its original entries intact.

Administrators assign departments under **Users & access** and on each stock item. Shared items use one stock balance. Staff and managers see assigned stock, movements, alerts, forecasts, audit records, and exports. Administrators see all departments. Hover or focus the alert bell for a preview, or open the full Alerts page. The bell briefly wobbles for new alerts when motion is enabled.

The staff interface uses the public moto-i wordmark, black and red palette, and Teko and Lato typography. The sign-in screen uses a ramen photo from the restaurant's gallery. The imagery and typefaces are bundled for offline review. [moto-i website](https://moto-i.com/)

If PHP is installed and you want to serve it locally, run `php -S 127.0.0.1:8000` from this folder and visit `http://127.0.0.1:8000/`.

## What the restaurant website tells us

| Public service | What the staff system needs to support |
| --- | --- |
| Ramen, steamed buns, and izakaya dishes | Components and prep batches, portion sizes, ingredient substitutions, dietary notes, and costs. [About moto-i](https://moto-i.com/about) |
| House-brewed sake by the glass, carafe, flight, and bottle | Batch and volume tracking, different serving sizes, individual flight selections, and packaged inventory. [Drink menu](https://moto-i.com/minneapolis-lyn-lake-moto-i-drink-menu-224453) |
| Dine-in, takeout, and delivery | Sales channels and modifier mapping. Toast is publicly linked for online orders. [Restaurant FAQ](https://moto-i.com/minneapolis-lyn-lake-moto-i-faqs) |
| Private dining and seasonal rooftop service | A service calendar with guest counts and prep requirements for Ramen Alley, Big Boy Lounge, and Stryker’s Lookout. Tock is publicly linked for reservations. [Private events](https://moto-i.com/-party) · [moto-i home](https://moto-i.com/) |
| Catering and bento boxes | Per-order food, sides, packaging, and pickup or delivery deadlines. [Catering](https://moto-i.com/cater) |

The inventory locations, suppliers, staff roles, quantities, and events shown in the wireframe are assumptions for review. Confirm the actual names and workflows with moto-i. The public links establish what guests can use today. Access to partner systems and usable export fields still need confirmation.

## Screens and build requirements

| Screen | Try in the wireframe | Requirements for the working system |
| --- | --- | --- |
| Overview | Compare next-service demand coverage, act on a priority alert, and open prep, orders, or bookings. | Surface action items by role, location, shift, and priority. |
| Alerts | Review projected shortages, count checks, and pending prep. Start a sample order or count from the alert. | Account for overdue and unconfirmed deliveries, route alerts to staff, and track acknowledgement. |
| Inventory | Add items and opening balances individually or paste spreadsheet rows. Edit stock details, record counts and waste, and delete eligible items. | Unit conversions, lots and expirations where needed, transfers, and count variance approval. |
| Purchasing | Add and edit an order, receive it in full or in parts, and remove it from the active list. | Supplier packs and prices, multi-item orders, approvals, and delivery discrepancies. |
| Kitchen | Receive, issue, or return ingredients, see live stock, correct or reverse a movement, and record prep yields. | Assigned tasks, automatic recipe ingredient deductions, food-safety checks suited to kitchen procedures, and shift handoff. |
| Products & recipes | Review menu items, serving formats, and sample components. | Ingredients, supplies, sale items, sub-recipes, scaled yields, modifiers, allergens, current costs, version history, and POS mappings. |
| Brewery | Record stock in and out for sake and production supplies, and transfer finished sample sake to the bar. | Batch inputs and output, production stages, usable yield, lot tracking, packaged and bulk units, service transfers, and adjustments. |
| Bar | Record alcohol and supplies in and out. Review stock received through a brewery batch transfer. | Register or sales integration, waste costs, and lot tracking where needed. |
| Events & catering | Add a sample booking with a date, guest count, and service area. | Service format, menu and packaging requirements, stock commitments, deadlines, and prep assignments. |
| Stock forecast | Compare base, busier, and quieter sample service, open a suggested order, and export the selected scenario. The prototype counts open deliveries expected by the sample service date. | Use real sales history and recipes. Include lead times, supplier pack sizes, planned events, stock buffers, manager overrides, and forecast accuracy. |
| Reports | Filter the audit trail by user, area, and action. Export the filtered audit trail or current stock snapshot. | Date and location filters, sales and margins, waste cost, actual versus expected usage, purchase spend, stock value, and labor. |
| Employees | Add, edit, and delete fictional roster and shift records. | Availability, scheduling, time-off, timesheets, and payroll export if the existing tools leave a gap. |
| Users & access | Add, edit, deactivate, or delete demo users. Assign a role and test its available screens and controls with the demo user switcher. | Real sign-in, server-side role and location permissions, approvals, and auditable access changes. |

Exports are available as native Excel workbooks (.xlsx), CSV, and JSON. Kitchen, Brewery, and Bar movement exports use the current item and direction filters. Forecast exports include the scenario, service date, projected availability, and suggested quantities. All exports follow the selected demo user's department scope.

Deleting a kitchen movement reverses its stock effect and records who did it. Other deletions archive the active record and preserve posted stock history. Stock items can be deleted after the balance reaches zero and linked work is closed or removed. Counts use the existing unit so the movement history stays comparable.

## Review with staff

1. **Manager or receiver:** Record a lower noodle count, open the stock forecast, then receive part of the sample noodle order. Check that on-hand stock goes up, incoming stock drops by the same amount, and the receipt appears in Reports.
2. **Kitchen lead:** Record a broth yield, then log waste against the broth. Check the resulting balance and discuss who can correct a count or approve a variance.
3. **Brewery or bar lead:** Move finished sake to the bar and check the available batch volume and bar inventory. Confirm how staff measure pours, fills, and losses.
4. **Events lead:** Add a catering pickup or group dinner. Confirm when the team needs advance prep, packaging, and stock reservations and what event data is available.
5. **Owner or administrator:** Review the roster and role screen. Decide who can approve purchases and changes, see cost or employee information, and manage user access.

## Implementation sequence after wireframe approval

1. **Inventory foundation.** Confirm locations, suppliers, units, recipes, opening stock, and who approves changes. Implement the movement history, counts, receiving, prep, waste, roles, and core reporting together so stock remains traceable.
2. **Sales and demand planning.** Verify the Toast export or API fields and map sales items and modifiers to recipes. Start with repeatable imports and simple stock planning. Incorporate event commitments and lead times once the source data is confirmed.
3. **Department workflows.** Expand brewery, events and catering, and employee features where the team needs them. Confirm where reservations, schedules, time clocks, and payroll are already managed before duplicating any of that work.

For the working staff app, a PHP framework with server-rendered HTML and Bootstrap is a reasonable starting choice if it fits the hosting and maintenance setup. Keep authorization and validation on the server, use an established authentication and session implementation, keep integration credentials server-side, and make stock changes atomic with an auditable record. Confirm hosting and runtime support before selecting framework or library versions. This wireframe has no database, production sign-in, or live integrations.
