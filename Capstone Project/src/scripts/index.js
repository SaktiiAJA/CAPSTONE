// src/scripts/index.js
import '../style/style.css';
import App from './route/route';

let computers = loadComputersFromStorage();

function loadComputersFromStorage() {
  try {
    const raw = localStorage.getItem('computers');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch (err) {
    console.error('Failed to load computers from localStorage:', err);
    return [];
  }
}

function saveComputersToStorage() {
  try {
    localStorage.setItem('computers', JSON.stringify(computers));
  } catch (err) {
    console.error('Failed to save computers to localStorage:', err);
  }
}

function generateId() {
  return `pc-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

export function calculateTotalPrice(components) {
  let sum = 0;
  if (!components) return sum;

  Object.keys(components).forEach((key) => {
    const comp = components[key];
    if (comp && typeof comp.price === 'number' && !Number.isNaN(comp.price)) {
      sum += comp.price;
    }
  });

  return sum;
}

/* ⬇⬇⬇ DITAMBAH FIELD DESCRIPTION */
export function addComputer({ name, date, components, description }) {
  const totalPrice = calculateTotalPrice(components);

  const newPC = {
    id: generateId(),
    name,
    date,
    components,
    description: description?.trim() || "",   // ⬅ TAMBAHAN
    totalPrice,
    createdAt: new Date().toISOString(),
    updatedAt: null,
  };

  computers.push(newPC);
  saveComputersToStorage();
  return newPC;
}

/* ⬇⬇⬇ DITAMBAH FIELD DESCRIPTION */
export function updateComputer(id, { name, date, components, description }) {
  const index = computers.findIndex((pc) => pc.id === id);
  if (index === -1) return null;

  const totalPrice = calculateTotalPrice(components);
  const old = computers[index];

  const updated = {
    ...old,
    name,
    date,
    components,
    description: description?.trim() || "",   // ⬅ TAMBAHAN
    totalPrice,
    updatedAt: new Date().toISOString(),
  };

  computers[index] = updated;
  saveComputersToStorage();
  return updated;
}

export function getAllComputers() {
  return [...computers];
}

export function getComputerById(id) {
  return computers.find((pc) => pc.id === id) || null;
}

export function groupComputersByMonthYear(list) {
  const result = {};

  list.forEach((pc) => {
    if (!pc?.date || pc.date.year == null || pc.date.month == null) return;

    const key = `${pc.date.year}-${String(pc.date.month).padStart(2, '0')}`;
    if (!result[key]) result[key] = [];
    result[key].push(pc);
  });

  Object.keys(result).forEach((key) => {
    result[key].sort((a, b) => (a.date.day || 0) - (b.date.day || 0));
  });

  return result;
}

export function searchComputers({ keyword = '', month = null, year = null }) {
  const all = getAllComputers();
  const lowerKeyword = keyword.trim().toLowerCase();

  return all.filter((pc) => {
    if (lowerKeyword) {
      const nameMatch = (pc.name || '').toLowerCase().includes(lowerKeyword);
      const descriptionMatch = (pc.description || "").toLowerCase().includes(lowerKeyword);
      if (!nameMatch && !descriptionMatch) return false;
    }

    if (year != null && year !== '') {
      if (!pc.date || String(pc.date.year) !== String(year)) return false;
    }

    if (month != null && month !== '') {
      if (!pc.date || String(pc.date.month) !== String(month)) return false;
    }

    return true;
  });
}

export function getComponentsFromForm(componentFields) {
  const components = {};
  Object.keys(componentFields).forEach((key) => {
    const { name, price } = componentFields[key];
    components[key] = {
      name: name.value.trim(),
      price: parseInt(price.value, 10) || 0,
    };
  });
  return components;
}

export function renderTotalPrice(targetElement, total) {
  targetElement.textContent = `Rp ${total.toLocaleString('id-ID')}`;
}

export function setupDateInputs(dayInput, monthInput, yearInput) {
  if (!dayInput || !monthInput || !yearInput) return;

  dayInput.innerHTML = '<option value="">Hari</option>';
  for (let d = 1; d <= 31; d++) {
    const opt = document.createElement('option');
    opt.value = d;
    opt.textContent = d;
    dayInput.appendChild(opt);
  }

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];

  monthInput.innerHTML = '<option value="">Bulan</option>';
  for (let m = 1; m <= 12; m++) {
    const opt = document.createElement('option');
    opt.value = m;
    opt.textContent = `${m} - ${monthNames[m - 1]}`;
    monthInput.appendChild(opt);
  }

  const currentYear = new Date().getFullYear();
  const minYear = 2005;
  const maxYear = currentYear + 1;

  yearInput.innerHTML = '<option value="">Tahun</option>';
  for (let y = maxYear; y >= minYear; y--) {
    const opt = document.createElement('option');
    opt.value = y;
    opt.textContent = y;
    yearInput.appendChild(opt);
  }
}

// START ROUTER
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
