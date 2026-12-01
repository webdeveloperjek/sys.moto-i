'use strict';

const departments = ['Kitchen', 'Brewery', 'Bar', 'Events'];
const workAreas = { kitchen: 'Kitchen', brewery: 'Brewery', bar: 'Bar', events: 'Events' };
const stockWorkAreas = { kitchen: 'Kitchen', brewery: 'Brewery', bar: 'Bar' };
const defaultAssignments = {
  Manager: ['Kitchen'],
  'Kitchen staff': ['Kitchen'],
  'Brewery staff': ['Brewery'],
  'Bar staff': ['Bar'],
  'Events staff': ['Events'],
};

const isAdministrator = () => currentUser().role === 'Administrator';
const assignedDepartments = (user = currentUser()) => user.role === 'Administrator' ? departments : user.departments ?? defaultAssignments[user.role] ?? [];
const canSeeDepartment = (department) => isAdministrator() || assignedDepartments().includes(department);
const canSeeDepartments = (values) => isAdministrator() || values.some(canSeeDepartment);

function stockDepartments(item) {
  if (item.departments) return item.departments;
  const location = item.location.toLowerCase();
  if (location === 'bar') return /sake/i.test(item.name) ? ['Bar', 'Brewery'] : ['Bar'];
  if (location === 'brewery') return ['Brewery'];
  if (location === 'events' || location === 'catering') return ['Events'];
  if (item.category === 'Beverage') return ['Bar'];
  return item.name === 'Bento containers' ? ['Kitchen', 'Events'] : ['Kitchen'];
}

const canSeeStock = (item) => Boolean(item) && canSeeDepartments(stockDepartments(item));

function visibleStock(department) {
  return live(stock).filter((item) => canSeeStock(item) && (!department || stockDepartments(item).includes(department)));
}

const visibleOrders = () => live(orders).filter((order) => canSeeStock(stock[order.item]));
const visiblePrep = () => canSeeDepartment('Kitchen') ? live(prep).filter((task) => task.stock === undefined || canSeeStock(stock[task.stock])) : [];
const visibleBatches = () => canSeeDepartment('Brewery') ? live(batches).filter((batch) => batch.stock === undefined || canSeeStock(stock[batch.stock])) : [];

function stockEntryDepartments(location, preferred) {
  const allowed = assignedDepartments();
  const inferred = preferred ? [preferred] : stockDepartments({ name: '', location: location || 'Kitchen' });
  const defaults = inferred.filter((department) => allowed.includes(department));
  return defaults.length ? defaults : allowed.slice(0, 1);
}

function scopeLabel() {
  return isAdministrator() ? 'All departments' : assignedDepartments().join(' · ') || 'No assigned departments';
}

function departmentFields(selected, defaultFrom = '') {
  const source = defaultFrom ? ` data-department-default="${defaultFrom}"` : '';
  return `<fieldset class="department-choices"${source}><legend>Departments</legend>${departments.map((department) => `<label><input type="checkbox" name="department-${department}" value="${department}"${selected.includes(department) ? ' checked' : ''}>${department}</label>`).join('')}</fieldset>`;
}

function movementDepartment(entry) {
  if (entry.department) return entry.department;
  const item = stock[entry.item];
  if (!item) return 'Kitchen';
  const owners = stockDepartments(item);
  return owners.includes('Kitchen') ? 'Kitchen' : owners[0] ?? 'Kitchen';
}

function canSeeAudit(entry) {
  if (isAdministrator()) return true;
  if (entry.departments) return canSeeDepartments(entry.departments) && (entry.stockIndex === undefined || canSeeStock(stock[entry.stockIndex]));
  // Older stock entries did not store an ID. Share them only if their item name is unambiguous.
  const matches = stock.filter((item) => item.name === entry.item);
  if (matches.length === 1 && ['Inventory', 'Purchasing', 'Kitchen', 'Brewery'].includes(entry.area)) return canSeeStock(matches[0]);
  if (matches.length) return false;
  if (entry.area === 'Kitchen') return canSeeDepartment('Kitchen') && visiblePrep().some((task) => task.name === entry.item);
  if (entry.area === 'Brewery') return canSeeDepartment('Brewery') && batches.some((batch) => batch.code === entry.item && (batch.stock === undefined || canSeeStock(stock[batch.stock])));
  return entry.area === 'Events' && canSeeDepartment('Events');
}
