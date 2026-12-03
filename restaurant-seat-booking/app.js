const STORE_KEY = 'juniperStoneReservationsV1';
const SETTINGS_KEY = 'juniperStoneSettingsV1';
const initialSettings = { prices: { garden: 18, dining: 24, hearth: 28, terrace: 22 } };
const sections = [
  { id: 'garden', name: 'The Garden', subtitle: 'A little greenery', index: '01' },
  { id: 'dining', name: 'The Dining Room', subtitle: 'The heart of it all', index: '02' },
  { id: 'hearth', name: 'By the Hearth', subtitle: 'Close to the kitchen', index: '03' },
  { id: 'terrace', name: 'The Terrace', subtitle: 'An open-air table', index: '04' }
];
const getSettings = () => ({ ...initialSettings, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') });
const getBookings = () => JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
const setBookings = value => localStorage.setItem(STORE_KEY, JSON.stringify(value));
let settings = getSettings();
let selectedSection = '';

const dateInput = document.getElementById('bookingDate');
dateInput.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
dateInput.value = dateInput.min;

function slotsFor(date, time, section) {
  return getBookings().filter(b => b.date === date && b.time === time && b.sectionId === section).reduce((n, b) => n + b.seats, 0);
}

function renderSections() {
  const date = dateInput.value;
  const time = document.getElementById('bookingTime').value;
  const count = Number(document.getElementById('seatCount').value);
  const grid = document.getElementById('sectionGrid');
  grid.innerHTML = sections.map(s => {
    const remaining = Math.max(0, 20 - (date && time ? slotsFor(date, time, s.id) : 0));
    const unavailable = remaining < count;
    return `<button class="section-choice ${selectedSection === s.id ? 'selected' : ''}" type="button" data-section="${s.id}" ${unavailable ? 'disabled' : ''}><span class="seat-state"></span><strong>${s.name}</strong><small>${date && time ? `${remaining} seats left` : s.subtitle}</small></button>`;
  }).join('');
  grid.querySelectorAll('[data-section]').forEach(button => button.addEventListener('click', () => {
    selectedSection = button.dataset.section;
    renderSections();
    updatePrice();
  }));
}

function updatePrice() {
  const price = selectedSection ? settings.prices[selectedSection] || 0 : 0;
  document.getElementById('priceText').textContent = `₹${(price * Number(document.getElementById('seatCount').value)).toLocaleString('en-IN')}`;
}

dateInput.addEventListener('change', () => { selectedSection = ''; renderSections(); updatePrice(); });
document.getElementById('bookingTime').addEventListener('change', () => { selectedSection = ''; renderSections(); updatePrice(); });
document.getElementById('seatCount').addEventListener('change', () => { renderSections(); updatePrice(); });

document.getElementById('bookingForm').addEventListener('submit', event => {
  event.preventDefault();
  const date = dateInput.value;
  const time = document.getElementById('bookingTime').value;
  const seats = Number(document.getElementById('seatCount').value);
  if (!selectedSection) return showToast('Please choose an available section first.');
  if (slotsFor(date, time, selectedSection) + seats > 20) {
    selectedSection = ''; renderSections();
    return showToast('Those seats were just taken. Please choose another section.');
  }
  const section = sections.find(s => s.id === selectedSection);
  const reservation = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: document.getElementById('guestName').value.trim(),
    phone: document.getElementById('guestPhone').value.trim(),
    email: document.getElementById('guestEmail').value.trim(),
    date, time, seats, sectionId: selectedSection, sectionName: section.name,
    total: (settings.prices[selectedSection] || 0) * seats,
    createdAt: new Date().toISOString()
  };
  setBookings([...getBookings(), reservation]);
  event.target.reset(); dateInput.value = dateInput.min; selectedSection = '';
  renderSections(); updatePrice();
  showToast(`Your table is requested, ${reservation.name}. The restaurant will confirm shortly.`);
});

function showToast(message) {
  const toast = document.getElementById('toast'); toast.textContent = message; toast.classList.add('show');
  clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove('show'), 3700);
}

function openModal(id) { document.getElementById(id).classList.add('open'); document.getElementById(id).setAttribute('aria-hidden', 'false'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); document.getElementById(id).setAttribute('aria-hidden', 'true'); }
document.getElementById('ownerOpen').addEventListener('click', () => openModal('ownerModal'));
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => closeModal(button.dataset.close)));
document.querySelectorAll('.modal-backdrop').forEach(backdrop => backdrop.addEventListener('click', event => { if (event.target === backdrop) closeModal(backdrop.id); }));
document.addEventListener('keydown', event => { if (event.key === 'Escape') document.querySelectorAll('.modal-backdrop.open').forEach(m => closeModal(m.id)); });

document.getElementById('loginForm').addEventListener('submit', event => {
  event.preventDefault();
  const email = document.getElementById('ownerEmail').value.trim();
  const password = document.getElementById('ownerPassword').value;
  if (email !== 'owner@juniperstone.com' || password !== 'juniper123') return showToast('That demo login does not match. Try the details shown below.');
  closeModal('ownerModal'); renderDashboard(); openModal('dashboardModal');
});

function renderDashboard() {
  settings = getSettings();
  const bookings = getBookings().sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  const today = dateInput.min;
  document.getElementById('bookingCount').textContent = bookings.length;
  document.getElementById('tonightGuests').textContent = bookings.filter(b => b.date === today).reduce((n, b) => n + b.seats, 0);
  document.getElementById('totalSeats').innerHTML = `${bookings.reduce((n, b) => n + b.seats, 0)} <i>/ 80 per sitting</i>`;
  document.getElementById('expectedTotal').textContent = `₹${bookings.reduce((n, b) => n + b.total, 0).toLocaleString('en-IN')}`;
  const rows = document.getElementById('bookingRows');
  rows.innerHTML = bookings.length ? bookings.map(b => `<tr><td><strong>${escapeHtml(b.name)}</strong><br><span style="color:#929084">${escapeHtml(b.phone)}</span></td><td>${formatDate(b.date)}<br><span style="color:#929084">${escapeHtml(b.time)}</span></td><td>${escapeHtml(b.sectionName)}</td><td>${b.seats}</td><td>₹${b.total.toLocaleString('en-IN')}</td><td><button class="delete-booking" title="Cancel reservation" data-delete="${b.id}">×</button></td></tr>`).join('') : '<tr><td colspan="6" class="empty-state">No reservations yet. They’ll appear here when a guest books.</td></tr>';
  rows.querySelectorAll('[data-delete]').forEach(button => button.addEventListener('click', () => {
    setBookings(getBookings().filter(b => b.id !== button.dataset.delete)); renderDashboard(); showToast('Reservation removed.');
  }));
  document.getElementById('pricingGrid').innerHTML = sections.map(s => `<label class="pricing-item"><span>${s.name.toUpperCase()} · PER SEAT</span><label><b>₹</b><input type="number" min="0" step="1" data-price="${s.id}" value="${Number(settings.prices[s.id] || 0)}"></label></label>`).join('');
}

function escapeHtml(value) { return String(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char])); }
function formatDate(value) { return new Date(`${value}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }

document.getElementById('savePricing').addEventListener('click', () => {
  const prices = {};
  document.querySelectorAll('[data-price]').forEach(input => prices[input.dataset.price] = Math.max(0, Number(input.value) || 0));
  settings = { prices }; localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); updatePrice(); renderSections(); showToast('Seat prices updated.');
});

document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.add('hidden'));
  tab.classList.add('active'); document.getElementById(tab.dataset.tab).classList.remove('hidden');
}));

renderSections(); updatePrice();
