'use strict';

const navigation = [
  ['Workspace', [['overview', 'Overview'], ['alerts', 'Alerts']]],
  ['Operations', [['inventory', 'Inventory'], ['purchasing', 'Purchasing'], ['kitchen', 'Kitchen'], ['products', 'Products & recipes'], ['brewery', 'Brewery'], ['events', 'Events & catering']]],
  ['Planning & people', [['forecast', 'Stock forecast'], ['reports', 'Reports'], ['employees', 'Employees'], ['users', 'Users & access']]],
];

const stock = [
  { name: 'Shoyu broth', location: 'Kitchen', quantity: 8, unit: 'qt', minimum: 12, demand: 18 },
  { name: 'Tokyo straight noodles', location: 'Walk-in', quantity: 26, unit: 'lb', minimum: 30, demand: 44 },
  { name: 'Pork belly', location: 'Walk-in', quantity: 20, unit: 'lb', minimum: 15, demand: 15 },
  { name: 'Junmai sake', location: 'Bar', quantity: 6, unit: 'L', minimum: 8, demand: 10 },
  { name: 'Bento containers', location: 'Dry storage', quantity: 72, unit: 'each', minimum: 40, demand: 32 },
  { name: 'Yellow onions', location: 'Walk-in', quantity: 18, unit: 'lb', minimum: 8, demand: 9 },
];
const serviceDate = '2026-12-02';
const serviceDay = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const serviceLabel = `${serviceDay.format(new Date(serviceDate))} sample service`;
const orders = [{ item: 1, quantity: 12, supplier: 'Demo food supplier', date: serviceDate, received: 0 }];
const prep = [
  { name: 'Shoyu broth', station: 'Ramen', target: 12, unit: 'qt', actual: null, stock: 0 },
  { name: 'Portion pork belly', station: 'Prep', target: 24, unit: 'portions', actual: null },
  { name: 'Pack catering sides', station: 'Catering', target: 18, unit: 'sets', actual: 18 },
];
const products = [
  { name: 'Classic Ramen', type: 'Food', channel: 'Dine-in · Takeout', recipe: 'Noodles, shoyu broth, pork, scallion, chili oil, egg. Sample components only.' },
  { name: 'Sake Flight', type: 'Beverage', channel: 'Dine-in', recipe: 'Three 2 oz tasters. Track each sake selected on the order.' },
  { name: 'Pork Belly Bento', type: 'Catering', channel: 'Catering', recipe: 'Pork belly and three side selections. Track sides and packaging separately.' },
  { name: 'Bottled sake', type: 'Packaged', channel: 'Takeout', recipe: 'Track by sake variety, lot, and bottle size.' },
];
const batches = [{ code: 'DEMO-001', sake: 'Junmai', stage: 'Ready to transfer', liters: 18, stock: 3 }, { code: 'DEMO-002', sake: 'Nigori', stage: 'In production', liters: null }];
const spaces = ['Ramen Alley', 'Big Boy Lounge', 'Stryker’s Lookout', 'Off-site catering'];
const events = [{ name: 'Sample group dinner', space: spaces[1], guests: 24, date: '2026-12-04' }, { name: 'Sample bento pickup', space: spaces[3], guests: 18, date: '2026-12-05' }];
const employees = [{ name: 'Alex (demo)', department: 'Kitchen', shift: '2 pm–10 pm' }, { name: 'Jamie (demo)', department: 'Bar', shift: '4 pm–midnight' }, { name: 'Morgan (demo)', department: 'Brewery', shift: '10 am–6 pm' }];
const activity = [];

const nav = document.querySelector('#navigation');
const screen = document.querySelector('#screen');
const editor = document.querySelector('#editor');
const form = document.querySelector('#editor-form');
let activePage;
let saveRecord;
let demandChange = '0';
const scenarios = [['0', 'Base demand'], ['25', 'Busier service (+25%)'], ['-20', 'Quieter service (−20%)']];

const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const button = (label, action, primary = false, glyph = '') => canAct(action) ? `<button type="button" class="${primary ? 'primary' : 'secondary'}" data-action="${action}">${glyph ? icon(glyph) : ''}${label}</button>` : '';
const link = (label, page) => canView(page) ? `<a class="secondary" href="#${page}">${label}</a>` : '';
const pill = (label, warning = false) => `<span class="pill${warning ? ' warning' : ''}">${label}</span>`;
const heading = (title, description, actions = '') => `<header class="page-head"><div><h1>${title}</h1><p>${description}</p></div>${actions ? `<div class="actions">${actions}</div>` : ''}</header>`;

function table(headers, rows) {
  if (!rows.length) return '<p class="empty">No records to show.</p>';
  const header = headers.map((label) => `<th scope="col">${label}</th>`).join('');
  const body = rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('');
  const classes = `table-scroll${headers.at(-1) === 'Actions' ? ' actions-table' : ''}`;
  return `<div class="${classes}" tabindex="0" role="region" aria-label="${headers[0]} table"><table><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function panel(title, description, body, action = '') {
  return `<section class="panel"><header class="section-head"><div><h2>${title}</h2>${description ? `<p>${description}</p>` : ''}</div>${action}</header>${body}</section>`;
}

function lowStock() {
  return live(stock).filter((item) => item.quantity < item.minimum);
}

function stockRows(items) {
  return items.map((item) => [escape(item.name), escape(stockCategory(item)), escape(item.location), `${item.quantity} ${escape(item.unit)}`, `${item.minimum} ${escape(item.unit)}`, pill(item.quantity < item.minimum ? 'Below minimum' : 'In stock', item.quantity < item.minimum), rowActions('stock', stock.indexOf(item))]);
}

function stat(name, value, note, page) {
  const contents = `<span class="stat-name">${name}</span><strong>${value}</strong><small>${note}</small>`;
  const classes = `stat${name === 'Low stock' && value ? ' stat-alert' : ''}`;
  return canView(page) ? `<a class="${classes}" href="#${page}">${contents}</a>` : `<div class="${classes}">${contents}</div>`;
}

function forecastItems() {
  const multiplier = 1 + Number(demandChange) / 100;
  return live(stock).map((item) => {
    const index = stock.indexOf(item);
    const demand = Math.ceil(item.demand * multiplier);
    const openQuantity = live(orders).filter((order) => order.item === index && order.date <= serviceDate)
      .reduce((total, order) => total + order.quantity - order.received, 0);
    const incoming = Math.round(openQuantity * 1000) / 1000;
    const available = Math.round((item.quantity + incoming) * 1000) / 1000;
    const suggested = Math.max(0, Math.ceil(demand + item.minimum - available));
    return { ...item, index, demand, incoming, available, suggested };
  });
}

function scenarioControl() {
  const options = scenarios.map(([value, label]) => `<option value="${value}"${value === demandChange ? ' selected' : ''}>${label}</option>`).join('');
  return `<label class="scenario-control"><span>Demand scenario</span><select id="scenario">${options}</select></label>`;
}

function coverageChart() {
  const items = forecastItems().filter((item) => item.demand > 0).map((item) => ({ ...item, cover: item.available / item.demand * 100 }));
  if (!items.length) return '<p class="empty">Set an expected usage amount on a stock item to see its demand coverage.</p>';
  const scale = Math.ceil(Math.max(125, ...items.map((item) => item.cover)) / 25) * 25;
  const target = 100 / scale * 100;
  const rows = items.map((item) => {
    const width = item.cover / scale * 100;
    const short = item.cover < 100;
    return `<li class="coverage-row"><div class="coverage-label"><strong>${escape(item.name)}</strong><small>${item.available} / ${item.demand} ${escape(item.unit)}</small></div><div class="coverage-track" aria-hidden="true"><span class="coverage-fill${short ? ' coverage-short' : ''}" style="width:${width}%"></span><span class="coverage-target" style="left:${target}%"></span></div><strong class="coverage-value${short ? ' coverage-value-short' : ''}">${Math.floor(item.cover)}%</strong></li>`;
  }).join('');
  return `<ul class="coverage-chart" aria-label="Projected availability as a percentage of expected demand">${rows}</ul><div class="chart-legend"><span><i class="legend-target" aria-hidden="true"></i>100% of demand</span><span><i class="legend-short" aria-hidden="true"></i>Projected shortage</span></div>`;
}

function activeAlerts() {
  const items = forecastItems();
  const alerts = [];
  items.forEach((item) => {
    if (item.available < item.demand) {
      const shortfall = Math.round((item.demand - item.available) * 1000) / 1000;
      alerts.push({ title: item.name, detail: `${shortfall} ${item.unit} short for next service`, label: 'Projected shortage', urgent: true, action: `order:${item.index}`, button: 'Plan order' });
    } else if (item.quantity < item.minimum) {
      alerts.push({ title: item.name, detail: `${item.quantity} ${item.unit} on hand · ${item.minimum} ${item.unit} minimum`, label: 'Low stock', action: `count:${item.index}`, button: 'Check count' });
    }
  });
  for (const task of live(prep).filter((item) => item.actual === null)) {
    alerts.push({ title: task.name, detail: `${task.station} · ${task.target} ${task.unit} to prepare`, label: 'Prep pending', page: 'kitchen', button: 'Open kitchen' });
  }
  return alerts.sort((first, second) => Number(Boolean(second.urgent)) - Number(Boolean(first.urgent)));
}

function alertList(alerts) {
  if (!alerts.length) return '<p class="empty">No open alerts for this scenario.</p>';
  return `<ul class="list alert-list">${alerts.map((alert) => `<li><span class="alert-icon${alert.urgent ? ' alert-critical' : ''}" aria-hidden="true">${icon(alert.urgent ? 'alert' : 'clock')}</span><div class="alert-copy"><span class="alert-label${alert.urgent ? ' alert-critical-text' : ''}">${alert.label}</span><strong>${escape(alert.title)}</strong><small>${escape(alert.detail)}</small></div>${alert.page ? link(alert.button, alert.page) : button(alert.button, alert.action)}</li>`).join('')}</ul>`;
}

const pages = {
  overview() {
    const tasks = live(prep).map((task) => `<li><div><strong>${escape(task.name)}</strong><small>${escape(task.station)} · ${task.target} ${escape(task.unit)}</small></div>${task.actual === null ? pill('To do', true) : pill('Done')}</li>`).join('');
    const bookings = live(events).sort((first, second) => first.date.localeCompare(second.date)).slice(0, 3).map((event) => `<li><div><strong>${escape(event.name)}</strong><small>${escape(event.space)} · ${event.date}</small></div>${pill(`${event.guests} guests`)}</li>`).join('');
    return heading('Operations overview', 'Minneapolis · Kitchen, bar, and brewery', button('Record stock count', 'count', true)) +
      `<div class="stats">${stat('Low stock', lowStock().length, 'Items below minimum', 'inventory')}${stat('Prep remaining', live(prep).filter((task) => task.actual === null).length, 'Kitchen tasks to complete', 'kitchen')}${stat('Open orders', live(orders).filter((order) => order.received < order.quantity).length, 'Supplier deliveries pending', 'purchasing')}${stat('Planned events', live(events).length, 'Private dining and catering', 'events')}</div>` +
      `<div class="dashboard-grid">${panel('Next-service forecast', `${serviceLabel} · Projected stock vs. expected use`, '<div id="coverage-results"></div>', scenarioControl())}${panel('Needs attention', '', '<div id="dashboard-alerts"></div>', link('All alerts', 'alerts'))}${panel('Prep queue', '', `<ul class="list">${tasks}</ul>`, link('Open kitchen', 'kitchen'))}${panel('Upcoming bookings', '', `<ul class="list">${bookings}</ul>`, link('View events', 'events'))}</div>`;
  },
  alerts() {
    return heading('Alerts', 'Review stock risks and outstanding prep for the selected demand scenario.', scenarioControl()) + panel('Needs attention', '', '<div id="alert-results"></div>');
  },
  inventory() {
    return heading('Inventory', 'Add items, record opening stock, and track balances by location.', button('Log waste', 'waste', false, 'out') + button('Stock count', 'count', false, 'check') + button('Paste stock list', 'bulk:stock', false, 'inventory') + button('Add stock item', 'add:stock', true, 'plus')) +
      `<div class="controls"><label>Search inventory<input id="stock-search" type="search" placeholder="Search by item or location"></label><label>Stock status<select id="stock-filter"><option value="all">All statuses</option><option value="low">Below minimum</option></select></label></div>` +
      panel('Stock on hand', '', '<div id="stock-results"></div>');
  },
  purchasing() {
    const rows = live(orders).map((order) => {
      const item = stock[order.item];
      const index = orders.indexOf(order);
      return [escape(order.supplier), escape(item.name), `${order.quantity} ${escape(item.unit)}`, `${order.received} ${escape(item.unit)}`, order.date, order.received === order.quantity ? pill('Received') : button('Receive stock', `receive:${index}`, false, 'in') || pill('Open'), rowActions('order', index)];
    });
    return heading('Purchasing', 'Review supplier orders and record incoming stock.', button('Add order', 'order', true, 'plus')) + panel('Supplier orders', '', table(['Supplier', 'Item', 'Ordered', 'Received', 'Expected', 'Receiving', 'Actions'], rows));
  },
  kitchen() {
    const rows = live(prep).map((task) => {
      const index = prep.indexOf(task);
      const unit = escape(task.unit);
      return [escape(task.name), escape(task.station), `${task.target} ${unit}`, task.actual === null ? button('Record yield', `prep:${index}`) || pill('To do', true) : `${task.actual} ${unit} ${pill('Done')}`, rowActions('prep', index, task.actual === null ? '' : button('Edit yield', `yield:${index}`))];
    });
    return heading('Kitchen', 'Track ingredients received, used, or returned during service.', button('Record out', 'movement:out', false, 'out') + button('Record in', 'movement:in', true, 'in')) +
      kitchenMovements() + kitchenBalances() + panel('Prep list', 'Record ingredient use separately from finished batch yield.', table(['Prep item', 'Station', 'Target', 'Actual yield', 'Actions'], rows), button('Add prep task', 'add:prep', false, 'plus'));
  },
  products() {
    const rows = live(products).map((item) => [escape(item.name), escape(item.type), escape(item.channel), `<span class="wrap-cell">${escape(item.recipe)}</span>`, rowActions('product', products.indexOf(item))]);
    return heading('Products & recipes', 'Manage the menu catalog, recipe notes, and serving formats.', button('Add product', 'add:product', true, 'plus')) + panel('Catalog', '', table(['Product', 'Type', 'Channel', 'Recipe or serving format', 'Actions'], rows));
  },
  brewery() {
    const rows = live(batches).map((batch) => [escape(batch.code), escape(batch.sake), pill(escape(batch.stage), batch.liters === null), batch.liters === null ? 'Pending yield' : `${batch.liters} L`, batch.stock !== undefined && batch.stage === 'Ready to transfer' && batch.liters > 0 ? button('Transfer to bar', `transfer:${batches.indexOf(batch)}`, false, 'out') : '—', rowActions('batch', batches.indexOf(batch))]);
    return heading('Brewery', 'Review sake batches and move finished volume into bar stock.', button('Add batch', 'add:batch', true, 'plus')) + panel('Sake batches', '', table(['Batch', 'Sake', 'Stage', 'Volume available', 'Transfer', 'Actions'], rows));
  },
  events() {
    const rows = live(events).map((event) => [escape(event.name), escape(event.space), event.date, event.guests, rowActions('event', events.indexOf(event))]);
    return heading('Events & catering', 'Plan by service area, date, and guest count.', button('Add event', 'add:event', true, 'plus')) + panel('Event schedule', '', table(['Event', 'Space', 'Date', 'Guests', 'Actions'], rows));
  },
  forecast() {
    return heading('Stock forecast', 'Compare sample demand against stock on hand and open orders.', scenarioControl() + button('Export forecast', 'download:forecast', true, 'download')) +
      panel('Demand coverage', `${serviceLabel} · Projected availability includes open deliveries expected by the service date.`, '<div id="coverage-results"></div>') +
      panel('Suggested ordering', 'Expected use plus target buffer, less on-hand and incoming stock. Quantities round up to the next whole unit.', '<div id="forecast-results"></div>');
  },
  reports() {
    return reportsPage();
  },
  employees() {
    const rows = live(employees).map((employee) => [escape(employee.name), escape(employee.department), escape(employee.shift), rowActions('employee', employees.indexOf(employee))]);
    return heading('Employees', 'Manage the sample staffing roster and shift assignments.', button('Add employee', 'add:employee', true, 'plus')) + panel('Roster', '', table(['Employee', 'Department', 'Shift', 'Actions'], rows));
  },
  users() {
    return usersPage();
  },
};

function renderInventory() {
  const search = document.querySelector('#stock-search').value.trim().toLowerCase();
  const onlyLow = document.querySelector('#stock-filter').value === 'low';
  const items = (onlyLow ? lowStock() : live(stock)).filter((item) => `${item.name} ${item.location}`.toLowerCase().includes(search));
  document.querySelector('#stock-results').innerHTML = table(['Item', 'Category', 'Location', 'On hand', 'Minimum', 'Status', 'Actions'], stockRows(items));
}

function renderForecast() {
  const rows = forecastItems().map((item) => [escape(item.name), ...[item.demand, item.quantity, item.incoming, item.minimum].map((value) => `${value} ${escape(item.unit)}`), item.suggested ? pill(`${item.suggested} ${escape(item.unit)}`, true) : '—', item.suggested ? button('Plan order', `order:${item.index}`) : '—']);
  document.querySelector('#forecast-results').innerHTML = table(['Ingredient or supply', 'Expected use', 'On hand', 'Incoming', 'Target buffer', 'Suggested quantity', 'Action'], rows);
}

function renderPlanning() {
  const alerts = activeAlerts();
  document.querySelector('#alerts-count').textContent = alerts.length;
  if (activePage === 'overview' || activePage === 'forecast') {
    document.querySelector('#coverage-results').innerHTML = coverageChart();
  }
  if (activePage === 'overview') document.querySelector('#dashboard-alerts').innerHTML = alertList(alerts.slice(0, 4));
  if (activePage === 'alerts') document.querySelector('#alert-results').innerHTML = alertList(alerts);
  if (activePage === 'forecast') renderForecast();
}

function render(focusHeading = false) {
  const destination = window.location.hash.slice(1);
  const page = Object.hasOwn(pages, destination) && canView(destination) ? destination : 'overview';
  activePage = page;
  const groups = navigation.map(([label, links]) => [label, links.filter(([id]) => canView(id))]);
  nav.innerHTML = groups.filter(([, links]) => links.length).map(([label, links]) => `<div class="nav-group"><span class="nav-label">${label}</span>${links.map(([id, title]) => `<a class="nav-link" href="#${id}"${id === page ? ' aria-current="page"' : ''}>${icon(id)}${title}</a>`).join('')}</div>`).join('');
  renderActor();
  screen.innerHTML = pages[page]();
  document.querySelector('#current-page').textContent = nav.querySelector('[aria-current]').lastChild.textContent;
  const alertsLink = document.querySelector('#alerts-link');
  if (page === 'alerts') alertsLink.setAttribute('aria-current', 'page');
  else alertsLink.removeAttribute('aria-current');
  document.title = `${screen.querySelector('h1').textContent} · moto-i Operations`;
  if (page === 'inventory') renderInventory();
  if (page === 'kitchen') renderKitchenMovements();
  if (page === 'reports') renderReportResults();
  renderPlanning();
  if (focusHeading) {
    const title = screen.querySelector('h1');
    title.tabIndex = -1;
    title.focus();
  }
}

function field(label, name, type, settings = {}) {
  const required = settings.optional ? '' : ' required';
  if (settings.readonly) return `<label>${label}<input value="${escape(settings.value)}" readonly></label><input name="${name}" type="hidden" value="${escape(settings.hiddenValue ?? settings.value)}">`;
  if (type === 'select') {
    const choices = settings.options.map(([value, text]) => `<option value="${escape(value)}"${value === settings.value ? ' selected' : ''}>${escape(text)}</option>`).join('');
    const placeholder = settings.placeholder ? `<option value="" disabled${settings.value === undefined ? ' selected' : ''}>${escape(settings.placeholder)}</option>` : '';
    return `<label>${label}<select class="editor-select" name="${name}"${required}>${placeholder}${choices}</select></label>`;
  }
  if (type === 'textarea') return `<label>${label}<textarea name="${name}" rows="${settings.rows ?? 3}" maxlength="${settings.maxLength ?? 600}"${required}>${escape(settings.value ?? '')}</textarea></label>`;
  const limits = type === 'number' ? ` min="${settings.min ?? 0}" step="${settings.step ?? 0.001}"${settings.max === undefined ? '' : ` max="${settings.max}"`}` : '';
  const length = type === 'text' ? ' maxlength="120"' : '';
  return `<label>${label}<input name="${name}" type="${type}" value="${escape(settings.value ?? '')}"${limits}${length}${required}></label>`;
}

function openEditor(title, fields, onSave, label = 'Save') {
  document.querySelector('#editor-title').textContent = title;
  document.querySelector('#editor-fields').innerHTML = fields.join('');
  document.querySelector('#editor-error').hidden = true;
  const submit = document.querySelector('#editor-submit');
  submit.textContent = label;
  submit.classList.toggle('danger', label === 'Delete');
  saveRecord = onSave;
  editor.showModal();
}

function log(type, item, detail, area = 'Inventory') {
  activity.push({ time: new Date().toISOString(), actor: currentUser().name, role: currentUser().role, type, area, item, detail });
}

function updateStock(item, quantity) {
  item.quantity = Math.round(quantity * 1000) / 1000;
}

function itemField(index, locked = false, choices = live(stock)) {
  if (locked && stock[index]) return field('Item', 'item', 'text', { readonly: true, value: `${stock[index].name} (${stock[index].unit})`, hiddenValue: index });
  const options = choices.map((item) => [stock.indexOf(item), `${item.name} · ${item.location} (${item.unit})`]);
  return field('Item', 'item', 'select', { options, value: index });
}

const actions = {
  count(index) {
    if (!live(stock).length) return announce('Add a stock item before recording a count.', { tone: 'warning' });
    openEditor('Record stock count', [itemField(index), field('Counted quantity in the listed unit', 'quantity', 'number'), field('Reason or reference', 'reason', 'text', { optional: true })], (data) => {
      const item = stock[Number(data.get('item'))];
      const previous = item.quantity;
      updateStock(item, Number(data.get('quantity')));
      log('Count', item.name, `${previous} → ${item.quantity} ${item.unit}${data.get('reason') ? ` · ${data.get('reason')}` : ''}`);
      return 'Stock count recorded.';
    });
  },
  waste() {
    if (!live(stock).length) return announce('Add a stock item before recording waste.', { tone: 'warning' });
    openEditor('Log waste', [itemField(), field('Wasted quantity in the listed unit', 'quantity', 'number', { min: 0.001 }), field('Reason', 'reason', 'text')], (data) => {
      const item = stock[Number(data.get('item'))];
      const quantity = Number(data.get('quantity'));
      if (quantity > item.quantity) {
        form.elements.quantity.setCustomValidity('Enter a quantity that does not exceed stock on hand.');
        form.elements.quantity.reportValidity();
        return;
      }
      updateStock(item, item.quantity - quantity);
      log('Waste', item.name, `${quantity} ${item.unit} · ${data.get('reason')}`);
      return 'Waste recorded and stock updated.';
    });
  },
  order(index) {
    editOrder(undefined, index);
  },
  receive(index) {
    const order = orders[index];
    const item = stock[order.item];
    const remaining = Math.round((order.quantity - order.received) * 1000) / 1000;
    openEditor(`Receive ${item.name}`, [field(`Received quantity (${item.unit})`, 'quantity', 'number', { min: 0.001, max: remaining, value: remaining })], (data) => {
      const quantity = Number(data.get('quantity'));
      updateStock(item, item.quantity + quantity);
      order.received = Math.round((order.received + quantity) * 1000) / 1000;
      log('Receipt', item.name, `${quantity} ${item.unit} received`, 'Purchasing');
      return order.received === order.quantity ? 'Delivery received.' : 'Partial delivery recorded.';
    });
  },
  prep(index) {
    const task = prep[index];
    editYield(task);
  },
  transfer(index) {
    const batch = batches[index];
    openEditor('Transfer sake to bar', [field('Volume (L)', 'quantity', 'number', { min: 0.001, max: batch.liters })], (data) => {
      const quantity = Number(data.get('quantity'));
      const item = stock[batch.stock];
      updateStock(item, item.quantity + quantity);
      batch.liters = Math.round((batch.liters - quantity) * 1000) / 1000;
      batch.transferred = true;
      if (batch.liters === 0) batch.stage = 'Transferred';
      log('Transfer', item.name, `${quantity} L from ${batch.code} to ${item.location}`, 'Brewery');
      return 'Bar stock updated.';
    });
  },
};

screen.addEventListener('click', (event) => {
  const control = event.target.closest('button[data-action]');
  if (!control) return;
  const requested = control.dataset.action;
  if (!canAct(requested)) return;
  const [action, first, second] = requested.split(':');
  if (Object.hasOwn(actions, action)) actions[action](first === undefined ? undefined : Number(first));
  else handleManagement(action, first, second);
});
screen.addEventListener('input', (event) => {
  if (activePage === 'inventory' && event.target.id === 'stock-search') renderInventory();
});
screen.addEventListener('change', (event) => {
  if (event.target.id === 'stock-filter') renderInventory();
  if (event.target.matches('[data-report-filter]')) {
    reportFilter[event.target.dataset.reportFilter] = event.target.value;
    renderReportResults();
  }
  if (event.target.matches('[data-movement-filter]')) {
    kitchenFilter[event.target.dataset.movementFilter] = event.target.value;
    renderKitchenMovements();
  }
  if (event.target.id === 'scenario') {
    demandChange = event.target.value;
    renderPlanning();
  }
});
form.addEventListener('input', () => {
  document.querySelector('#editor-error').hidden = true;
  if (form.elements.quantity) form.elements.quantity.setCustomValidity('');
});
form.addEventListener('change', (event) => {
  const select = event.target;
  if (select.tagName !== 'SELECT') return;
  const custom = form.elements.namedItem(`${select.name}New`);
  if (custom) {
    const adding = select.value === newChoiceValue;
    custom.closest('label').hidden = !adding;
    custom.disabled = !adding;
    if (adding) custom.focus();
  }
  const unit = form.elements.namedItem('unit');
  if (select.name === 'stock' && select.value && unit?.tagName === 'SELECT') {
    unit.value = stock[Number(select.value)].unit;
  }
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  for (const [key, value] of data) data.set(key, value.trim());
  const blank = [...form.querySelectorAll('input[required]:enabled,textarea[required]:enabled')].find((input) => !input.value.trim());
  if (blank) return editorError('Fill in all required fields.');
  for (const input of form.querySelectorAll('[data-new-choice]:enabled')) {
    const key = input.dataset.newChoice;
    const value = data.get(input.name);
    const existing = [...form.elements.namedItem(key).options].find((option) => option.value !== newChoiceValue && option.value.toLowerCase() === value.toLowerCase());
    data.set(key, existing?.value ?? value);
    data.delete(input.name);
  }
  const message = saveRecord(data);
  if (!message) return;
  const action = document.querySelector('#editor-submit').textContent;
  const unchanged = message === 'No changes to save.';
  const saved = action === 'Download' || unchanged || persist();
  editor.close();
  render(true);
  if (!saved) {
    announce(`${message} Browser storage is unavailable, so changes will reset after reload.`, { tone: 'warning', title: 'Saved for this session' });
  } else if (unchanged) {
    announce(message, { title: 'No changes' });
  } else {
    const editing = document.querySelector('#editor-title').textContent.startsWith('Edit ');
    const titles = { Save: editing ? 'Changes saved' : 'Saved', Delete: 'Deleted', Download: 'Export ready' };
    const symbols = { Delete: 'trash', Download: 'download' };
    announce(message, { tone: 'success', title: titles[action], glyph: symbols[action] });
  }
});
document.querySelector('#cancel').addEventListener('click', () => editor.close());
document.querySelector('.skip').addEventListener('click', (event) => {
  event.preventDefault();
  document.querySelector('#main').focus();
});
