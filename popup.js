// Platform configuration
const PLATFORMS = {
  twitter: { limit: 280, name: 'Twitter' },
  linkedin: { limit: 3000, name: 'LinkedIn' },
  instagram: { limit: 2200, name: 'Instagram' }
};

// Initialize items with 6+ realistic pre-populated drafts
let items = JSON.parse(localStorage.getItem('items') || '[{"id":"1705312800000","text":"🚀 Just launched our new analytics dashboard! Now you can track engagement across all platforms in real-time. Check it out: https://databoard.io #SaaS #Launch","platform":"twitter","date":"2024-01-15T09:00:00","charCount":138},{"id":"1705226400000","text":"Excited to share that our team grew by 40% this quarter! We are hiring senior developers and UX designers who want to make an impact in a remote-first environment. Apply at careers.techflow.com","platform":"linkedin","date":"2024-01-14T14:00:00","charCount":234},{"id":"1705161600000","text":"Golden hour hits different when you are working on your passion project ✨\n\nBeen grinding for 6 months on this content strategy and finally seeing the results. Persistence beats talent!\n\n#CreatorLife #Hustle","platform":"instagram","date":"2024-01-13T20:00:00","charCount":212},{"id":"1705051200000","text":"Thread 🧵\n\n1/ The biggest mistake I see startups make when building social presence:\n\nTrying to be everywhere at once.\n\nFocus on ONE platform. Master it. Then expand.\n\nRead more: https://strategy.guide","platform":"twitter","date":"2024-01-12T09:20:00","charCount":198},{"id":"1704982800000","text":"Marketing tip: Your headline should take 50% of your writing time. If you cannot hook them in the first 10 words, the rest does not matter. Test 10 variations minimum before publishing.","platform":"twitter","date":"2024-01-11T14:20:00","charCount":198},{"id":"1704896400000","text":"Reflecting on 2023: We helped over 500 brands optimize their content strategy, resulting in an average 340% increase in engagement rates.\n\nKey learnings:\n• Authenticity beats perfection\n• Community over follower count\n• Consistency wins","platform":"linkedin","date":"2024-01-10T14:20:00","charCount":267}]');

let currentPlatform = 'twitter';
let currentThreadChunks = [];

// DOM Elements
const form = document.getElementById('draftForm');
const titleInput = document.getElementById('draftTitle');
const textarea = document.getElementById('contentInput');
const charCountDisplay = document.getElementById('charCount');
const itemsList = document.getElementById('itemsList');
const emptyState = document.getElementById('emptyState');
const toast = document.getElementById('toast');
const threadPreview = document.getElementById('threadPreview');
const threadList = threadPreview.querySelector('.thread-list');

// Event Listeners - Click handlers (3+)
document.getElementById('btnTwitter').addEventListener('click', () => setPlatform('twitter'));
document.getElementById('btnLinkedin').addEventListener('click', () => setPlatform('linkedin'));
document.getElementById('btnInstagram').addEventListener('click', () => setPlatform('instagram'));
document.getElementById('clearBtn').addEventListener('click', clearForm);
document.getElementById('settingsBtn').addEventListener('click', openSettings);
document.getElementById('copyThreadBtn').addEventListener('click', copyThreadToClipboard);

// Event Listener - Form submit
form.addEventListener('submit', handleSubmit);

// Event Listener - Input changes
textarea.addEventListener('input', updateCharacterCount);
titleInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    textarea.focus();
  }
});

function setPlatform(platform) {
  currentPlatform = platform;
  
  // Update active states
  document.querySelectorAll('.platform-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.platform === platform) {
      btn.classList.add('active');
    }
  });
  
  updateCharacterCount();
  showToast(`Switched to ${PLATFORMS[platform].name}`);
}

function renderItems() {
  if (items.length === 0) {
    itemsList.innerHTML = '';
    emptyState.classList.add('show');
    return;
  }
  
  emptyState.classList.remove('show');
  itemsList.innerHTML = '';
  
  items.forEach(item => {
    const el = createItemElement(item);
    itemsList.appendChild(el);
  });
}

function createItemElement(item) {
  const div = document.createElement('div');
  div.className = 'item-card';
  div.dataset.id = item.id;
  
  const title = item.title ? `<div class="item-title">${escapeHtml(item.title)}</div>` : '';
  
  div.innerHTML = `
    <div class="item-header">
      <span class="platform-badge">${PLATFORMS[item.platform].name}</span>
      <span class="date">${formatDate(item.date)}</span>
      <button class="delete-btn" data-id="${item.id}" title="Delete">×</button>
    </div>
    ${title}
    <p class="item-text">${escapeHtml(item.text)}</p>
    <div class="item-footer">
      <span class="char-count">${item.charCount}/${PLATFORMS[item.platform].limit}</span>
      <button class="load-btn" data-id="${item.id}">Load</button>
    </div>
  `;
  
  // Delete handler
  div.querySelector('.delete-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    deleteItem(item.id);
  });
  
  // Load handler
  div.querySelector('.load-btn').addEventListener('click', () => {
    loadItem(item);
  });
  
  // Toggle expand on click
  div.addEventListener('click', (e) => {
    if (!e.target.closest('button')) {
      toggleItem(item.id);
    }
  });
  
  return div;
}

function addItem(title, text, platform) {
  const newItem = {
    id: Date.now().toString(),
    title: title,
    text: text,
    platform: platform,
    date: new Date().toISOString(),
    charCount: text.length,
    expanded: false
  };
  
  items.unshift(newItem);
  saveItems();
  renderItems();
  showToast('Draft saved successfully!');
}

function deleteItem(id) {
  const element = document.querySelector(`.item-card[data-id="${id}"]`);
  if (element) {
    element.classList.add('deleting');
    
    setTimeout(() => {
      items = items.filter(i => i.id !== id);
      saveItems();
      renderItems();
      showToast('Draft deleted');
    }, 300);
  }
}

function toggleItem(id) {
  const item = items.find(i => i.id === id);
  if (item) {
    item.expanded = !item.expanded;
    saveItems();
    
    const card = document.querySelector(`.item-card[data-id="${id}"]`);
    const textEl = card.querySelector('.item-text');
    
    if (item.expanded) {
      textEl.style.webkitLineClamp = 'unset';
      textEl.style.display = 'block';
    } else {
      textEl.style.webkitLineClamp = '3';
      textEl.style.display = '-webkit-box';
    }
  }
}

function saveItems() {
  localStorage.setItem('items', JSON.stringify(items));
}

function handleSubmit(e) {
  e.preventDefault();
  const text = textarea.value.trim();
  const title = titleInput.value.trim();
  
  if (!text) {
    showToast('Please enter some content');
    textarea.focus();
    return;
  }
  
  addItem(title, text, currentPlatform);
  clearForm();
}

function clearForm() {
  textarea.value = '';
  titleInput.value = '';
  updateCharacterCount();
  threadPreview.style.display = 'none';
  showToast('Form cleared');
}

function loadItem(item) {
  titleInput.value = item.title || '';
  textarea.value = item.text;
  setPlatform(item.platform);
  updateCharacterCount();
  showToast('Draft loaded');
}

function updateCharacterCount() {
  const count = textarea.value.length;
  const limit = PLATFORMS[currentPlatform].limit;
  charCountDisplay.textContent = `${count}/${limit}`;
  
  if (count > limit) {
    charCountDisplay.classList.add('over-limit');
    generateThreadPreview(textarea.value, limit);
  } else {
    charCountDisplay.classList.remove('over-limit');
    threadPreview.style.display = 'none';
  }
}

function generateThreadPreview(text, limit) {
  currentThreadChunks = splitIntoThreads(text, limit);
  
  threadList.innerHTML = currentThreadChunks.map((chunk, i) => `
    <div class="thread-chunk">
      <span class="thread-number">${i + 1}/${currentThreadChunks.length}</span>
      <p>${escapeHtml(chunk)}</p>
    </div>
  `).join('');
  
  threadPreview.style.display = 'block';
}

function splitIntoThreads(text, limit) {
  const chunks = [];
  let remaining = text;
  
  while (remaining.length > 0) {
    if (remaining.length <= limit) {
      chunks.push(remaining);
      break;
    }
    
    let cutIndex = remaining.lastIndexOf(' ', limit);
    if (cutIndex === -1 || cutIndex < limit * 0.8) {
      cutIndex = limit;
    }
    
    chunks.push(remaining.substring(0, cutIndex).trim());
    remaining = remaining.substring(cutIndex).trim();
  }
  
  return chunks;
}

function copyThreadToClipboard() {
  if (currentThreadChunks.length === 0) return;
  
  const formatted = currentThreadChunks.map((chunk, i) => 
    `${chunk}\n\n${i + 1}/${currentThreadChunks.length}`
  ).join('\n\n---\n\n');
  
  navigator.clipboard.writeText(formatted).then(() => {
    showToast('Thread copied to clipboard!');
  }).catch(() => {
    showToast('Failed to copy');
  });
}

function openSettings() {
  showToast('Settings coming soon!');
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2000);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now - date;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) {
    return 'Today';
  } else if (days === 1) {
    return 'Yesterday';
  } else if (days < 7) {
    return `${days}d ago`;
  } else {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
}

// Initialize
renderItems();
updateCharacterCount();