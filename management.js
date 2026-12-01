'use strict';

const glyphs = {
  overview: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  alerts: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  inventory: '<path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4m-9 4v10"/>',
  purchasing: '<path d="M3 4h2l3 12h11l2-8H6m3 12h.01m9 0h.01"/>',
  kitchen: '<path d="M5 3v5m3-5v5m3-5v5c0 2-1 3-3 3s-3-1-3-3m3 3v10M19 3c-3 2-4 6-4 10h4m0-10v18"/>',
  products: '<path d="M5 4h5a2 2 0 0 1 2 2v14a3 3 0 0 0-3-2H4V5a1 1 0 0 1 1-1zm14 0h-5a2 2 0 0 0-2 2v14a3 3 0 0 1 3-2h5V5a1 1 0 0 0-1-1z"/>',
  brewery: '<path d="M10 3h4v5l3 4v7a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-7l3-4zm-3 11h10"/>',
  bar: '<path d="M3 4h18l-9 10L3 4zm9 10v6m-4 0h8M6 7h12"/>',
  events: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  forecast: '<path d="M3 19V5m0 14h18M6 15l5-5 4 2 5-6m-4 0h4v4"/>',
  reports: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h5"/>',
  employees: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m1-15a3 3 0 0 1 0 6m1 3a4 4 0 0 1 4 4v2"/>',
  users: '<path d="m12 3 8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6zm-3 9 2 2 4-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="m14 5 5 5M4 20l1-5L16 4a2 2 0 0 1 3 3L8 19z"/>',
  trash: '<path d="M4 6h16M9 6V3h6v3m3 0-1 15H7L6 6m4 4v7m4-7v7"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  in: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  out: '<path d="M12 15V3m-4 4 4-4 4 4M4 16v4h16v-4"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  alert: '<path d="M12 7v6m0 3h.01"/><circle cx="12" cy="12" r="9"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
};

function icon(name) {
  return `<svg class="app-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[name]}</svg>`;
}

const roles = {
  Administrator: { detail: 'All staff screens, records, and user administration.' },
  Manager: { detail: 'Operations, reports, and exports for assigned departments.' },
  'Kitchen staff': { detail: 'Assigned stock, prep tasks, and ingredient movements.', actions: ['prep', 'yield', 'add:prep', 'edit:prep'] },
  'Brewery staff': { detail: 'Assigned stock, sake batches, transfers, and stock movements.', actions: ['transfer', 'add:batch', 'edit:batch'] },
  'Bar staff': { detail: 'Assigned beverage and bar supply stock, with in and out movements.', actions: [] },
  'Events staff': { detail: 'Event planning, the menu catalog, and assigned stock reports.', actions: ['add:event', 'edit:event'] },
};
const users = [
  { name: 'Riley Admin', role: 'Administrator', status: 'Active' },
  { name: 'Sam Manager', role: 'Manager', status: 'Active' },
  { name: 'Alex Kitchen', role: 'Kitchen staff', status: 'Active' },
  { name: 'Morgan Brewery', role: 'Brewery staff', status: 'Active' },
  { name: 'Jamie Bar', role: 'Bar staff', status: 'Active' },
  { name: 'Casey Events', role: 'Events staff', status: 'Active' },
];
const movements = [];
const localData = { stock, orders, prep, products, batches, events, employees, users, movements, activity };
const records = {
  stock: [stock, 'Stock item', 'Inventory', 'name'],
  order: [orders, 'Order', 'Purchasing', 'supplier'],
  prep: [prep, 'Prep task', 'Kitchen', 'name'],
  product: [products, 'Product', 'Catalog', 'name'],
  batch: [batches, 'Sake batch', 'Brewery', 'code'],
  event: [events, 'Event', 'Events', 'name'],
  employee: [employees, 'Employee', 'Employees', 'name'],
  user: [users, 'User', 'User administration', 'name'],
};
const storageKey = 'moto-i-wireframe-v1';
let actorIndex = 0;
const movementFilters = Object.fromEntries(Object.values(stockWorkAreas).map((area) => [area, { item: 'all', direction: 'all' }]));
const reportFilter = { actor: 'all', area: 'all', action: 'all' };
const chicagoTime = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Chicago' });

const live = (list) => list.filter((value) => !value.archived);
const currentUser = () => users[actorIndex];
const choices = (values) => values.map((value) => [value, value]);
const rounded = (value) => Math.round(value * 1000) / 1000;
const timeLabel = (value) => chicagoTime.format(new Date(value));

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(localData));
    return true;
  } catch {
    return false;
  }
}

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved || !Object.keys(localData).every((key) => Array.isArray(saved[key]))) return;
    for (const [key, list] of Object.entries(localData)) list.splice(0, list.length, ...saved[key]);
    if (!users.some((user) => user.role === 'Bar staff')) users.push({ name: 'Jamie Bar', role: 'Bar staff', status: 'Active' });
    actorIndex = users.findIndex((user) => !user.archived && user.status === 'Active' && user.role === 'Administrator');
  } catch {
    // The demo can still be used in browsers that block storage for local files.
  }
}

function canView(page) {
  const role = currentUser().role;
  if (role === 'Administrator') return true;
  if (workAreas[page]) return canSeeDepartment(workAreas[page]);
  if (role === 'Manager') return page !== 'users';
  return ['overview', 'alerts', 'inventory', 'products', 'forecast', 'reports'].includes(page);
}

function canAct(requested) {
  const role = currentUser().role;
  if (role === 'Administrator') return true;
  const [action, subject] = requested.split(':');
  if (role === 'Manager') return subject !== 'user';
  if (['count', 'waste'].includes(action)) return assignedDepartments().some((department) => Object.values(stockWorkAreas).includes(department));
  if (action === 'movement') return Boolean(stockWorkAreas[activePage] && canSeeDepartment(stockWorkAreas[activePage]));
  if (action === 'edit' && subject === 'movement') return true;
  if (action === 'download') return ['forecast', 'report', 'stock', 'movements'].includes(subject);
  const qualified = ['add', 'edit', 'delete', 'download'].includes(action);
  return roles[role].actions.includes(qualified ? `${action}:${subject}` : action);
}

function renderActor() {
  document.querySelector('#actor').innerHTML = live(users).filter((user) => user.status === 'Active').map((user) => {
    const index = users.indexOf(user);
    return `<option value="${index}"${index === actorIndex ? ' selected' : ''}>${escape(user.name)} · ${escape(user.role)}</option>`;
  }).join('');
}

function editorError(message) {
  const error = document.querySelector('#editor-error');
  error.textContent = message;
  error.hidden = false;
}

function rowActions(kind, index, extra = '') {
  const edit = button('Edit', `edit:${kind}:${index}`, false, 'edit');
  const remove = button('Delete', `delete:${kind}:${index}`, false, 'trash');
  return edit || remove || extra ? `<div class="row-actions">${edit}${extra}${remove}</div>` : '—';
}

const textField = (label, name, value, settings = {}) => field(label, name, 'text', { value, ...settings });
const numberField = (label, name, value, settings = {}) => field(label, name, 'number', { value, ...settings });
const selectField = (label, name, options, value) => field(label, name, 'select', { options: choices(options), value });

const newChoiceValue = '__add_new_choice__';
const newStockChoice = '__add_stock_item__';
const standardUnits = new Map([
  ['lb', 'Pounds'], ['oz', 'Ounces'], ['kg', 'Kilograms'], ['g', 'Grams'],
  ['qt', 'Quarts'], ['gal', 'Gallons'], ['pt', 'Pints'], ['fl oz', 'Fluid ounces'], ['L', 'Liters'], ['mL', 'Milliliters'],
  ['each', 'Each'], ['cases', 'Cases'], ['bags', 'Bags'], ['bottles', 'Bottles'], ['portions', 'Portions'], ['sets', 'Sets'],
]);

function availableUnits() {
  return [...new Set([...standardUnits.keys(), ...stock.map((item) => item.unit), ...prep.map((task) => task.unit)])];
}

function unitField(label, value, locked) {
  if (locked) return textField(label, 'unit', value, { readonly: true });
  const options = availableUnits().map((unit) => [unit, standardUnits.has(unit) ? `${unit} · ${standardUnits.get(unit)}` : unit]);
  return customChoice(label, 'unit', options, value, 'Choose a unit', 'unit');
}

function reusableChoice(label, name, defaults, list, getter, current, defaultValue) {
  const values = [...new Set([...defaults, ...list.map(getter), current].filter(Boolean))];
  return customChoice(label, name, choices(values), current ?? defaultValue, `Choose ${label.toLowerCase()}`, label.toLowerCase());
}

function customChoice(label, name, options, value, placeholder, customLabel) {
  const select = field(label, name, 'select', { options: [...options, [newChoiceValue, `Add new ${customLabel}…`]], value, placeholder });
  return `${select}<label class="new-choice" hidden>New ${customLabel}<input type="text" name="${name}New" data-new-choice="${name}" maxlength="120" required disabled></label>`;
}

function stockOptionLabel(item) {
  return `${item.name} · ${item.location} (${item.unit})`;
}

function stockPickerField(label, name, mode, selected, optional = false) {
  const items = visibleStock(stockWorkAreas[mode]).filter((item) => mode !== 'bar-destination' || item.unit === 'L' && stockDepartments(item).includes('Bar'));
  if (selected !== undefined && canSeeStock(stock[selected]) && !items.includes(stock[selected])) items.unshift(stock[selected]);
  const options = items.map((item) => [stock.indexOf(item), stockOptionLabel(item)]);
  if (optional) options.unshift(['', 'No stock item linked']);
  if (canAct('add:stock') && (mode !== 'bar-destination' || canSeeDepartment('Bar') && canSeeDepartment('Brewery'))) options.push([newStockChoice, 'Add new stock item…']);
  return field(label, name, 'select', {
    options, value: selected ?? (optional ? '' : undefined), optional,
    placeholder: optional ? undefined : 'Choose a stock item', stockPicker: mode,
  });
}

function recordFields(kind, item) {
  switch (kind) {
    case 'stock':
      return [textField('Item name', 'name', item.name),
        reusableChoice('Category', 'category', ['Ingredient', 'Beverage', 'Packaging', 'Supply'], live(stock), stockCategory, item.category ?? (item.name ? stockCategory(item) : undefined), 'Ingredient'),
        reusableChoice('Storage location', 'location', ['Kitchen', 'Walk-in', 'Dry storage', 'Bar', 'Brewery'], live(stock), (entry) => entry.location, item.location),
        unitField('Count unit', item.unit, Boolean(item.name || item.fixedUnit)), ...(isAdministrator() ? [departmentFields(item.name ? stockDepartments(item) : item.fixedUnit ? ['Brewery', 'Bar'] : stockEntryDepartments(item.location, item.preferredDepartment), !item.name && !item.preferredDepartment ? 'location' : '')] : []), ...(item.name ? [] : [numberField('Opening stock', 'quantity', 0)]), numberField('Minimum stock', 'minimum', item.minimum ?? 0), numberField('Expected use per service', 'demand', item.demand ?? 0)];
    case 'prep': {
      const locked = item.actual !== null && item.actual !== undefined;
      const destination = item.stock === undefined ? 'No stock item linked' : stock[item.stock].name;
      return [textField('Prep item', 'name', item.name), reusableChoice('Station', 'station', ['Ramen', 'Prep', 'Catering', 'Fry', 'Bar'], live(prep), (entry) => entry.station, item.station), numberField('Target yield', 'target', item.target, { min: 0.001 }), locked ? textField('Finished stock', 'stock', destination, { readonly: true, hiddenValue: item.stock ?? '' }) : stockPickerField('Finished stock', 'stock', 'kitchen', item.stock, true), unitField('Yield unit', item.unit, locked)];
    }
    case 'product':
      return [textField('Product name', 'name', item.name), reusableChoice('Product type', 'type', ['Food', 'Beverage', 'Catering', 'Packaged'], live(products), (entry) => entry.type, item.type, 'Food'), reusableChoice('Sales channel', 'channel', ['Dine-in', 'Takeout', 'Delivery', 'Catering', 'Dine-in · Takeout'], live(products), (entry) => entry.channel, item.channel), field('Recipe or serving format', 'recipe', 'textarea', { value: item.recipe })];
    case 'batch':
      return [textField('Batch code', 'code', item.code), reusableChoice('Sake name', 'sake', ['Junmai', 'Nigori'], visibleBatches(), (entry) => entry.sake, item.sake), selectField('Stage', 'stage', ['In production', 'Ready to transfer', 'Transferred'], item.stage), numberField('Remaining volume (L)', 'liters', item.liters, { optional: true }), item.transferred ? textField('Bar stock item', 'stock', stock[item.stock].name, { readonly: true, hiddenValue: item.stock }) : stockPickerField('Bar stock item', 'stock', 'bar-destination', item.stock, true)];
    case 'event':
      return [textField('Event name', 'name', item.name), reusableChoice('Space', 'space', spaces, live(events), (entry) => entry.space, item.space), numberField('Guest count', 'guests', item.guests, { min: 1, step: 1 }), field('Service date', 'date', 'date', { value: item.date })];
    case 'employee':
      return [textField('Fictional name', 'name', item.name), reusableChoice('Department', 'department', ['Kitchen', 'Bar', 'Brewery', 'Events', 'Management'], live(employees), (entry) => entry.department, item.department, 'Kitchen'), reusableChoice('Shift', 'shift', ['10 am–6 pm', '2 pm–10 pm', '4 pm–midnight'], live(employees), (entry) => entry.shift, item.shift)];
    case 'user':
      return [textField('Display name', 'name', item.name), selectField('Role', 'role', Object.keys(roles), item.role ?? 'Kitchen staff'), selectField('Status', 'status', ['Active', 'Inactive'], item.status), departmentFields(item.role === 'Administrator' ? [] : assignedDepartments(item.role ? item : { role: 'Kitchen staff' }), item.name ? '' : 'role')];
  }
}

function recordValues(kind, data, previous, defaults) {
  const values = Object.fromEntries(data);
  for (const key of ['quantity', 'minimum', 'demand', 'target', 'guests']) {
    if (key in values) values[key] = Number(values[key]);
  }
  if (kind === 'batch') values.liters = values.liters === '' ? null : Number(values.liters);
  if ('stock' in values) values.stock = values.stock === '' ? undefined : Number(values.stock);
  if (kind === 'user' || kind === 'stock') {
    const chosen = departments.filter((department) => data.has(`department-${department}`));
    for (const department of chosen) delete values[`department-${department}`];
    values.departments = kind === 'stock' && !isAdministrator()
      ? previous ? stockDepartments(previous) : defaults.fixedUnit ? ['Brewery', 'Bar'].filter(canSeeDepartment) : stockEntryDepartments(values.location, defaults.preferredDepartment)
      : chosen;
    if (kind === 'user' && values.role === 'Administrator') values.departments = [];
  }
  return values;
}

function validateRecord(kind, values, previous) {
  if (kind === 'user') {
    if (previous === currentUser() && (values.status !== 'Active' || values.role !== 'Administrator')) return 'Switch to a different administrator before changing this account’s access.';
    if (live(users).some((user) => user !== previous && user.name.toLowerCase() === values.name.toLowerCase())) return 'A user with that display name already exists.';
    if (values.role !== 'Administrator' && (!values.departments.length || values.departments.length === departments.length)) return 'Assign one or more departments. Only administrators have access to every department.';
  }
  if (kind === 'stock' && live(stock).some((item) => item !== previous && item.name.toLowerCase() === values.name.toLowerCase() && item.location.toLowerCase() === values.location.toLowerCase())) return 'That item already exists at this location.';
  if (kind === 'prep' && values.stock !== undefined && stock[values.stock].unit !== values.unit) return 'Use the same unit as the linked stock item.';
  if (kind === 'stock' && stockFormDraft) {
    const mode = stockFormDraft.select.dataset.stockPicker;
    const required = mode === 'bar-destination' ? ['Bar', 'Brewery'] : stockWorkAreas[mode] ? [stockWorkAreas[mode]] : [];
    if (required.some((department) => !values.departments.includes(department))) return `Assign this item to ${required.join(' and ')} to use it in the original form.`;
  }
  if (kind === 'batch') {
    if (live(batches).some((batch) => batch !== previous && batch.code.toLowerCase() === values.code.toLowerCase())) return 'That batch code already exists.';
    if (values.stage === 'Ready to transfer' && (!(values.liters > 0) || values.stock === undefined)) return 'A ready batch needs a positive volume and a linked stock item.';
    if (values.stage === 'Transferred' && values.liters !== 0) return 'A transferred batch must have zero remaining volume.';
  }
  return '';
}

function changedFields(before, after) {
  return Object.entries(after).filter(([key, value]) => Array.isArray(value) ? value.join('|') !== (before[key] ?? []).join('|') : before[key] !== value).map(([key, value]) => {
    const display = (entry) => key === 'stock' && entry !== undefined ? stock[entry].name : entry ?? '—';
    return `${key}: ${display(before[key])} → ${display(value)}`;
  }).join(' · ');
}

function editRecord(kind, index, defaults = {}) {
  if (kind === 'order') return editOrder(index);
  if (kind === 'movement') return editMovement(undefined, index);
  const [list, label, area, identifier] = records[kind];
  const previous = list[index];
  if (departments.includes(area) && !canSeeDepartment(area)) return;
  if (previous && ((kind === 'stock' && !canSeeStock(previous)) || (kind === 'prep' && !visiblePrep().includes(previous)) || (kind === 'batch' && previous.stock !== undefined && !canSeeStock(stock[previous.stock])))) return;
  openEditor(`${previous ? 'Edit' : 'Add'} ${label.toLowerCase()}`, recordFields(kind, previous ?? defaults), (data) => {
    const values = recordValues(kind, data, previous, defaults);
    const error = validateRecord(kind, values, previous);
    if (error) return editorError(error);
    if (previous) {
      const changes = changedFields(previous, values);
      if (!changes) return 'No changes to save.';
      log('Edited', values[identifier], changes, area, kind === 'stock' ? previous : kind === 'prep' || kind === 'batch' ? stock[values.stock] : undefined);
      Object.assign(previous, values);
      return `${label} updated.`;
    }
    if (kind === 'prep') values.actual = null;
    list.push(values);
    const detail = kind === 'stock' ? `Opening stock: ${values.quantity} ${values.unit} · ${values.location}` : changedFields({}, values);
    log('Created', values[identifier], detail, area, kind === 'stock' ? values : kind === 'prep' || kind === 'batch' ? stock[values.stock] : undefined);
    return `${label} saved.`;
  });
}

function editOrder(index, suggestedItem) {
  const previous = orders[index];
  const suggested = forecastItems().find((item) => item.index === suggestedItem);
  const itemIndex = previous?.item ?? suggestedItem;
  if (itemIndex !== undefined && !canSeeStock(stock[itemIndex])) return;
  if (!visibleStock().length && !previous && !canAct('add:stock')) return announce('Ask a manager to add a stock item before creating an order.', { tone: 'warning' });
  const visibleSuppliers = orders.filter((order) => canSeeStock(stock[order.item]));
  const fields = [itemField(itemIndex, itemIndex !== undefined), reusableChoice('Supplier', 'supplier', [], visibleSuppliers, (entry) => entry.supplier, previous?.supplier), numberField('Ordered quantity in the listed unit', 'quantity', previous?.quantity ?? suggested?.suggested, { min: previous?.received || 0.001 }), field('Expected delivery', 'date', 'date', { value: previous?.date ?? (suggested ? serviceDate : '') })];
  openEditor(previous ? 'Edit order' : 'Add order', fields, (data) => {
    const item = Number(data.get('item'));
    const values = { item, quantity: Number(data.get('quantity')), supplier: data.get('supplier'), date: data.get('date') };
    if (previous) {
      const changes = changedFields(previous, values);
      if (!changes) return 'No changes to save.';
      Object.assign(previous, values);
      log('Edited', stock[item].name, changes, 'Purchasing', stock[item]);
      return 'Order updated.';
    }
    orders.push({ ...values, received: 0 });
    log('Created', stock[item].name, `${values.quantity} ${stock[item].unit} ordered from ${values.supplier} · expected ${values.date}`, 'Purchasing', stock[item]);
    return 'Order saved.';
  });
}

function editYield(task) {
  if (!visiblePrep().includes(task)) return;
  openEditor(`${task.actual === null ? 'Record' : 'Edit'} yield · ${task.name}`, [numberField(`Actual yield (${escape(task.unit)})`, 'quantity', task.actual)], (data) => {
    const quantity = Number(data.get('quantity'));
    const difference = rounded(quantity - (task.actual ?? 0));
    const item = stock[task.stock];
    if (item && item.quantity + difference < -0.000001) return editorError('This correction would make finished stock negative. Review the item balance first.');
    if (item) updateStock(item, item.quantity + difference);
    log(task.actual === null ? 'Prep yield' : 'Edited', task.name, `${task.actual ?? 'Pending'} → ${quantity} ${task.unit}${item ? ` · ${item.name} balance ${item.quantity} ${item.unit}` : ''}`, 'Kitchen', item);
    task.actual = quantity;
    return 'Prep yield saved.';
  });
}

function deleteRecord(kind, index) {
  if (kind === 'movement') return reverseMovement(index);
  const [list, label, area, identifier] = records[kind];
  const item = list[index];
  if (departments.includes(area) && !canSeeDepartment(area)) return;
  if (kind === 'stock' && !canSeeStock(item) || kind === 'order' && !canSeeStock(stock[item.item]) || ['prep', 'batch'].includes(kind) && item.stock !== undefined && !canSeeStock(stock[item.stock])) return;
  if (kind === 'user' && item === currentUser()) return announce('Switch to another administrator before deleting this account.', { tone: 'warning', title: 'User cannot be deleted' });
  if (kind === 'stock') {
    const linked = live(orders).some((order) => order.item === index && order.quantity > order.received) || [...live(prep), ...live(batches)].some((record) => record.stock === index);
    if (linked || item.quantity !== 0) return announce('Bring the balance to zero and close or remove linked orders, prep tasks, and batches first.', { tone: 'warning', title: 'Stock item cannot be deleted' });
  }
  openEditor(`Delete ${label.toLowerCase()}`, [`<p>Remove <strong>${escape(item[identifier])}</strong> from active records? Historical activity and posted stock changes stay in the audit trail.</p>`, textField('Reason for deletion', 'reason')], (data) => {
    item.archived = true;
    log('Deleted', item[identifier], data.get('reason'), area, kind === 'stock' ? item : kind === 'order' ? stock[item.item] : ['prep', 'batch'].includes(kind) ? stock[item.stock] : undefined);
    return `${label} deleted.`;
  }, 'Delete');
}

function stockCategory(item) {
  return item.category ?? (item.unit === 'each' ? 'Packaging' : item.unit === 'L' ? 'Beverage' : 'Ingredient');
}

function pasteStock() {
  const note = '<p>Copy seven columns from a spreadsheet, one line per item without a header. Use a stock unit such as lb, qt, L, or each.</p><p class="paste-columns">Item · Category · Location · Unit · Opening stock · Minimum stock · Expected use</p>';
  openEditor('Paste stock list', [note, field('Tab-separated stock rows', 'rows', 'textarea', { rows: 6, maxLength: 100000 })], (data) => {
    const rows = data.get('rows').split(/\r?\n/).filter((row) => row.trim());
    const entries = [];
    const supportedUnits = availableUnits();
    const itemKey = (item) => `${item.name.toLowerCase()}\u0000${item.location.toLowerCase()}`;
    const names = new Set(live(stock).map(itemKey));
    for (const [index, row] of rows.entries()) {
      const cells = row.split('\t').map((cell) => cell.trim());
      if (cells.length !== 7 || cells.slice(0, 4).some((cell) => !cell || cell.length > 120) || cells.slice(4).some((cell) => !/^\d{1,12}(\.\d{1,3})?$/.test(cell))) {
        return editorError(`Row ${index + 1} needs four text columns and three nonnegative numbers with up to three decimal places.`);
      }
      const [name, category, location, unitText, quantity, minimum, demand] = cells;
      const unit = supportedUnits.find((value) => value === unitText) ?? supportedUnits.find((value) => value.toLowerCase() === unitText.toLowerCase());
      if (!unit) return editorError(`Row ${index + 1} has an unknown stock unit. Use a unit from the Count unit dropdown.`);
      const item = { name, category, location, unit, quantity: Number(quantity), minimum: Number(minimum), demand: Number(demand) };
      if (!isAdministrator()) item.departments = stockEntryDepartments(location);
      const key = itemKey(item);
      if (names.has(key)) return editorError(`Row ${index + 1} duplicates a stock item at the same location.`);
      names.add(key);
      entries.push(item);
    }
    for (const item of entries) {
      stock.push(item);
      log('Created', item.name, `Opening stock: ${item.quantity} ${item.unit} · ${item.location} · pasted stock list`, 'Inventory', item);
    }
    return `${entries.length} stock ${entries.length === 1 ? 'item' : 'items'} saved.`;
  });
}

const movementReasons = {
  Kitchen: { in: ['Kitchen receipt', 'Returned from prep', 'Returned from cooking', 'Other stock in'], out: ['Used in prep', 'Used in cooking', 'Used in service', 'Waste', 'Other stock out'] },
  Brewery: { in: ['Brewery receipt', 'Returned from production', 'Finished sake', 'Other stock in'], out: ['Used in production', 'Used for tasting', 'Sent to bar', 'Waste', 'Other stock out'] },
  Bar: { in: ['Bar receipt', 'Returned from service', 'Received from brewery', 'Other stock in'], out: ['Used in service', 'Used for tasting', 'Event allocation', 'Waste', 'Other stock out'] },
};

function editMovement(direction, index, stockIndex) {
  const previous = movements[index];
  if (previous?.linkedTransfer) return;
  const area = previous ? movementDepartment(previous) : stockWorkAreas[activePage];
  if (!area || !canSeeDepartment(area)) return;
  const items = visibleStock(area);
  if (!items.length && !previous && !canAct('add:stock')) return announce('Ask a manager to add a stock item before recording a movement.', { tone: 'warning' });
  const flow = previous?.direction ?? direction;
  const selected = previous?.item ?? stockIndex;
  if (selected !== undefined && !items.includes(stock[selected])) return;
  const reasons = [...new Set([...movementReasons[area][flow], previous?.reason].filter(Boolean))];
  const fields = [itemField(selected, selected !== undefined, area.toLowerCase()), numberField('Quantity in the listed unit', 'quantity', previous?.quantity, { min: 0.001 }),
    selectField('Reason', 'reason', reasons, previous?.reason),
    textField('Batch, station, or notes', 'notes', previous?.notes, { optional: true })];
  openEditor(previous ? 'Edit ingredient movement' : `Record stock ${flow}`, fields, (data) => {
    const itemIndex = Number(data.get('item'));
    const item = stock[itemIndex];
    const quantity = Number(data.get('quantity'));
    const delta = (flow === 'in' ? 1 : -1) * (quantity - (previous?.quantity ?? 0));
    if (!visibleStock(area).includes(item)) return editorError('This stock item is unavailable in this department.');
    if (rounded(item.quantity + delta) < 0) return editorError('This movement would make stock negative. Enter a smaller quantity or review the current count.');
    const values = { quantity, reason: data.get('reason'), notes: data.get('notes') };
    const summary = `${flow.toUpperCase()} ${quantity} ${item.unit} · ${values.reason}${values.notes ? ` · ${values.notes}` : ''}`;
    const before = item.quantity;
    updateStock(item, before + delta);
    const stockChange = ` · ${item.location}: ${before} → ${item.quantity} ${item.unit}`;
    if (previous) {
      const changes = changedFields(previous, values);
      if (!changes) return 'No changes to save.';
      Object.assign(previous, values, { balance: item.quantity });
      log('Edited', item.name, `Stock movement · ${changes}${stockChange}`, area, item);
    } else {
      movements.push({ ...values, item: itemIndex, direction: flow, department: area, name: item.name, unit: item.unit, location: item.location, balance: item.quantity, time: new Date().toISOString(), actor: currentUser().name });
      log(flow === 'in' ? 'Stock in' : 'Stock out', item.name, summary + stockChange, area, item);
    }
    return 'Stock movement saved.';
  });
}

function reverseMovement(index) {
  const entry = movements[index];
  if (entry.linkedTransfer) return;
  const item = stock[entry.item];
  const area = movementDepartment(entry);
  if (!canSeeDepartment(area) || !canSeeStock(item)) return;
  openEditor('Delete stock movement', [`<p>Reverse the stock effect of this movement for <strong>${escape(entry.name)}</strong>. Its history remains available in Reports.</p>`, textField('Reason for deletion', 'reason')], (data) => {
    const delta = entry.direction === 'in' ? -entry.quantity : entry.quantity;
    if (item.archived || rounded(item.quantity + delta) < 0) return editorError('Reversing this movement requires an active item and enough stock.');
    const before = item.quantity;
    updateStock(item, before + delta);
    entry.archived = true;
    log('Deleted', item.name, `Reversed ${entry.direction.toUpperCase()} ${entry.quantity} ${item.unit} · ${before} → ${item.quantity} ${item.unit} · ${data.get('reason')}`, area, item);
    return 'Movement reversed and stock updated.';
  }, 'Delete');
}

function filterControl(label, attribute, key, options, selected) {
  const entries = [['all', 'All'], ...options];
  return `<label>${label}<select data-${attribute}-filter="${key}">${entries.map(([value, name]) => `<option value="${escape(value)}"${String(value) === selected ? ' selected' : ''}>${escape(name)}</option>`).join('')}</select></label>`;
}

function visibleMovements(area) {
  return live(movements).filter((entry) => {
    const department = movementDepartment(entry);
    return (!area || department === area) && canSeeDepartment(department) && canSeeStock(stock[entry.item]);
  });
}

function filteredMovements(area) {
  const filter = movementFilters[area];
  return visibleMovements(area).filter((entry) => (filter.item === 'all' || String(entry.item) === filter.item) && (filter.direction === 'all' || entry.direction === filter.direction)).reverse();
}

function movementButtons() {
  return button('Record out', 'movement:out', false, 'out') + button('Record in', 'movement:in', true, 'in');
}

function movementPanels(area) {
  const filter = movementFilters[area];
  const relevantItems = new Set([...visibleStock(area), ...visibleMovements(area).map((entry) => stock[entry.item])]);
  const itemChoices = [...relevantItems].map((item) => [stock.indexOf(item), stockOptionLabel(item)]);
  const controls = filterControl('Item', 'movement', 'item', itemChoices, filter.item) + filterControl('Direction', 'movement', 'direction', [['in', 'In'], ['out', 'Out']], filter.direction);
  const ledger = panel('Stock in / out', 'Movements update the inventory balance and forecast. Receive supplier orders through Purchasing.', `<div class="controls panel-controls">${controls}</div><div id="movement-results"></div>`, button('Export movements', 'download:movements', false, 'download'));
  const rows = visibleStock(area).map((item) => {
    const index = stock.indexOf(item);
    const controls = button('In', `movement:in:${index}`, false, 'in') + button('Out', `movement:out:${index}`, false, 'out');
    return [escape(item.name), escape(item.location), `${item.quantity} ${escape(item.unit)}`, controls ? `<div class="row-actions">${controls}</div>` : '—'];
  });
  return ledger + panel('Current stock balances', 'Shared stock uses the same balance across assigned departments.', table(['Item', 'Location', 'On hand', 'Actions'], rows), link('Open inventory', 'inventory'));
}

function renderMovements(area) {
  const rows = filteredMovements(area).map((entry) => [
    `${escape(entry.name)}<small class="table-meta">${escape(entry.location)}</small>`,
    `<span class="movement-tag ${entry.direction}">${icon(entry.direction)}${entry.direction.toUpperCase()}</span>`,
    `${entry.quantity} ${escape(entry.unit)}`,
    `${entry.balance} ${escape(entry.unit)}`,
    `${escape(entry.reason)}${entry.notes ? `<small class="table-meta">${escape(entry.notes)}</small>` : ''}`,
    `${escape(entry.actor)}<small class="table-meta">${timeLabel(entry.time)}</small>`,
    entry.linkedTransfer ? pill('Batch transfer') : rowActions('movement', movements.indexOf(entry)),
  ]);
  document.querySelector('#movement-results').innerHTML = table(['Item', 'Direction', 'Quantity', 'Posted balance', 'Reason', 'Recorded by (CT)', 'Actions'], rows);
}

function filteredActivity() {
  return activity.filter((entry) => canSeeAudit(entry) && (reportFilter.actor === 'all' || reportFilter.actor === entry.actor) &&
    (reportFilter.area === 'all' || reportFilter.area === entry.area) && (reportFilter.action === 'all' || reportFilter.action === entry.type)).reverse();
}

function reportsPage() {
  const entries = activity.filter(canSeeAudit);
  const filters = filterControl('User', 'report', 'actor', choices([...new Set(entries.map((entry) => entry.actor))].sort()), reportFilter.actor) +
    filterControl('Area', 'report', 'area', choices([...new Set(entries.map((entry) => entry.area))].sort()), reportFilter.area) +
    filterControl('Action', 'report', 'action', choices([...new Set(entries.map((entry) => entry.type))].sort()), reportFilter.action);
  return heading('Reports', `${scopeLabel()} · Stock balances and recorded activity`, button('Export report', 'download:report', true, 'download')) +
    `<div class="stats">${stat('Stock items', visibleStock().length, 'Active items and supplies', 'inventory')}${stat('Low stock', lowStock().length, 'Items below minimum', 'inventory')}${stat('Stock movements', visibleMovements().length, 'In and out transactions', 'reports')}${stat('Audit entries', entries.length, 'Actions recorded locally', 'reports')}</div>` +
    panel('Audit trail', 'Records the user, action, timestamp, and details for stock and record changes.', `<div class="controls panel-controls">${filters}</div><div id="report-results"></div>`) +
    panel('Stock snapshot', 'Current on-hand balances by storage location.', table(['Item', 'Category', 'Location', 'On hand', 'Unit'], visibleStock().map((item) => [escape(item.name), escape(stockCategory(item)), escape(item.location), item.quantity, escape(item.unit)])), button('Export stock', 'download:stock', false, 'download'));
}

function renderReportResults() {
  const rows = filteredActivity().map((entry) => [timeLabel(entry.time), `${escape(entry.actor)}<small class="table-meta">${escape(entry.role)}</small>`, escape(entry.area), pill(escape(entry.type), entry.type === 'Deleted'), escape(entry.item), `<span class="wrap-cell">${escape(entry.detail)}</span>`]);
  document.querySelector('#report-results').innerHTML = table(['Time (CT)', 'User', 'Area', 'Action', 'Record', 'Details'], rows);
}

function usersPage() {
  const rows = live(users).map((user) => [escape(user.name), escape(user.role), user.role === 'Administrator' ? 'All departments' : assignedDepartments(user).join(' · '), pill(escape(user.status), user.status !== 'Active'), rowActions('user', users.indexOf(user))]);
  const permissions = Object.entries(roles).map(([name, policy]) => [name, policy.detail]);
  return heading('Users & access', 'Assign roles and departments. Use the top bar to preview staff access.', button('Add user', 'add:user', true, 'plus')) + panel('User accounts', 'Only administrators can see stock, forecasts, and reports across all departments.', table(['Display name', 'Role', 'Departments', 'Status', 'Actions'], rows)) + panel('Role permissions', 'These controls simulate access in this browser.', table(['Role', 'Capabilities'], permissions));
}

function exportData(kind) {
  switch (kind) {
    case 'movements':
      return [['Time (UTC)', 'User', 'Item', 'Department', 'Location', 'Direction', 'Quantity', 'Unit', 'Posted balance', 'Reason', 'Notes'], ...filteredMovements(stockWorkAreas[activePage]).map((entry) => [entry.time, entry.actor, entry.name, movementDepartment(entry), entry.location, entry.direction, entry.quantity, entry.unit, entry.balance, entry.reason, entry.notes])];
    case 'report':
      return [['Time (UTC)', 'User', 'Role', 'Area', 'Action', 'Record', 'Details'], ...filteredActivity().map((entry) => [entry.time, entry.actor, entry.role, entry.area, entry.type, entry.item, entry.detail])];
    case 'stock':
      return [['Item', 'Category', 'Location', 'On hand', 'Unit', 'Minimum', 'Expected use'], ...visibleStock().map((item) => [item.name, stockCategory(item), item.location, item.quantity, item.unit, item.minimum, item.demand])];
    case 'forecast': {
      const scenario = scenarios.find(([value]) => value === demandChange)[1];
      return [['Service date', 'Scenario', 'Item', 'Location', 'Unit', 'Expected use', 'On hand', 'Incoming by service', 'Projected available', 'Target buffer', 'Suggested quantity'], ...forecastItems().map((item) => [serviceDate, scenario, item.name, item.location, item.unit, item.demand, item.quantity, item.incoming, item.available, item.minimum, item.suggested])];
    }
  }
}

const exportLabels = { report: 'Audit trail', stock: 'Stock snapshot', forecast: 'Stock forecast' };

function openExport(kind) {
  const title = kind === 'movements' ? `${stockWorkAreas[activePage]} movements` : exportLabels[kind];
  openEditor(`Export ${title.toLowerCase()}`, [selectField('File format', 'format', ['Excel (.xlsx)', 'CSV (.csv)', 'JSON (.json)'])], (data) => {
    const format = data.get('format').match(/\.(\w+)\)/)[1];
    saveExport(title, format, exportData(kind));
    return `${title} exported.`;
  }, 'Download');
}

function handleManagement(action, first, second) {
  const index = Number(second);
  switch (action) {
    case 'add': return editRecord(first);
    case 'edit': return editRecord(first, index);
    case 'delete': return deleteRecord(first, index);
    case 'movement': return editMovement(first, undefined, second === undefined ? undefined : index);
    case 'bulk': return pasteStock();
    case 'yield': return editYield(prep[Number(first)]);
    case 'download': return openExport(first);
  }
}

document.querySelector('#actor').addEventListener('change', (event) => {
  actorIndex = Number(event.target.value);
  Object.assign(reportFilter, { actor: 'all', area: 'all', action: 'all' });
  for (const filter of Object.values(movementFilters)) Object.assign(filter, { item: 'all', direction: 'all' });
  if (!canView(activePage)) window.location.hash = 'overview';
  render(true);
  announce(`Viewing as ${currentUser().name} · ${currentUser().role}`, { title: 'Demo user switched', glyph: 'users' });
});

restore();
