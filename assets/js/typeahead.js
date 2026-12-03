// Project-page combobox and homepage type-to-find share the same results.
const text = (element, className, value) => {
  element.className = className;
  element.textContent = value || '';
  return element;
};

function localUrl(value) {
  try {
    const url = new URL(value, window.location.origin);
    return url.origin === window.location.origin ? `${url.pathname}${url.search}${url.hash}` : null;
  } catch {
    return null;
  }
}

export function mountTypeahead(getItems, { typeToFind = false } = {}) {
  const input = document.getElementById('site-search');
  if (!input && !typeToFind) return;

  let popup = document.getElementById('typeahead-popup');
  if (!popup) {
    popup = document.createElement('div');
    popup.id = 'typeahead-popup';
    popup.className = 'typeahead-popup hidden';
    popup.setAttribute('role', 'listbox');
    popup.setAttribute('aria-label', 'Project search results');
    document.body.appendChild(popup);
  }

  input?.setAttribute('role', 'combobox');
  input?.setAttribute('aria-autocomplete', 'list');
  input?.setAttribute('aria-controls', popup.id);
  input?.setAttribute('aria-expanded', 'false');
  if (typeToFind) popup.tabIndex = -1;

  const controller = input || popup;
  const state = { matches: [], index: -1 };
  let buffer = '';
  let opener = null;
  let blurTimer = 0;
  let queryVersion = 0;

  function cancelBlurClose() {
    if (blurTimer) clearTimeout(blurTimer);
    blurTimer = 0;
  }

  function close({ restore = false } = {}) {
    cancelBlurClose();
    queryVersion++;
    if (restore) {
      if (input || opener) (input || opener).focus({ preventScroll: true });
      else popup.blur();
    }
    popup.classList.add('hidden');
    popup.replaceChildren();
    controller.removeAttribute('aria-activedescendant');
    input?.setAttribute('aria-expanded', 'false');
    state.matches = [];
    state.index = -1;
    buffer = '';
    opener = null;
  }

  function select(index) {
    const options = [...popup.querySelectorAll('[role="option"]')];
    state.index = index;
    for (const [i, option] of options.entries()) {
      const selected = i === index;
      option.classList.toggle('active', selected);
      option.setAttribute('aria-selected', String(selected));
    }
    const active = options[index];
    if (active) {
      controller.setAttribute('aria-activedescendant', active.id);
      active.scrollIntoView({ block: 'nearest' });
    } else {
      controller.removeAttribute('aria-activedescendant');
    }
  }

  function render() {
    const value = (input ? input.value : buffer).trim();
    const query = value.toLocaleLowerCase();
    if (!query) {
      close();
      return;
    }
    state.matches = getItems()
      .filter(item => `${item.name} ${item.tagline}`.toLocaleLowerCase().includes(query))
      .map(item => ({ ...item, url: localUrl(item.url) }))
      .filter(item => item.url)
      .slice(0, 8);

    popup.replaceChildren();
    if (input && !state.matches.length) {
      close();
      return;
    }

    const header = document.createElement('div');
    header.className = 'typeahead-header';
    header.append(text(document.createElement('span'), 'typeahead-query', value));
    const help = document.createElement('span');
    help.append(text(document.createElement('kbd'), '', '↑↓'), document.createTextNode(' navigate · '), text(document.createElement('kbd'), '', 'Enter'), document.createTextNode(' open · '), text(document.createElement('kbd'), '', 'Esc'), document.createTextNode(' close'));
    header.append(help);
    popup.append(header);

    state.matches.forEach((item, index) => {
      const option = document.createElement('a');
      option.id = `typeahead-option-${index}`;
      option.className = 'typeahead-item';
      option.href = item.url;
      option.tabIndex = -1;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');

      if (item.logo && localUrl(item.logo)) {
        const image = document.createElement('img');
        image.className = 'typeahead-logo';
        image.src = localUrl(item.logo);
        image.alt = '';
        option.append(image);
      } else {
        const placeholder = document.createElement('span');
        placeholder.className = 'typeahead-logo-placeholder';
        option.append(placeholder);
      }

      const copy = document.createElement('div');
      copy.className = 'typeahead-text';
      copy.append(
        text(document.createElement('div'), 'typeahead-name', item.name),
        text(document.createElement('div'), 'typeahead-tagline', item.tagline),
      );
      option.append(copy, text(document.createElement('span'), 'typeahead-section', item.section));
      option.addEventListener('pointerdown', event => event.preventDefault());
      option.addEventListener('click', () => close());
      popup.append(option);
    });

    if (!state.matches.length) {
      const status = text(document.createElement('div'), 'typeahead-empty', 'No matching projects');
      status.setAttribute('role', 'status');
      popup.append(status);
    }
    popup.classList.remove('hidden');
    input?.setAttribute('aria-expanded', 'true');
    if (!input && document.activeElement !== popup) popup.focus({ preventScroll: true });
    select(state.matches.length ? 0 : -1);
  }

  function navigate(event) {
    if (!state.matches.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      select((state.index + delta + state.matches.length) % state.matches.length);
    } else if (event.key === 'Enter' && state.index >= 0) {
      event.preventDefault();
      const target = state.matches[state.index];
      close();
      window.location.assign(target.url);
    }
  }

  if (!input) {
    // Restore the original homepage shortcut without stealing keys from controls.
    document.addEventListener('keydown', event => {
      const target = event.target;
      if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey ||
          !(target instanceof HTMLElement) || target.isContentEditable ||
          target.closest('input, textarea, select, [role="textbox"], dialog[open]')) return;

      const open = !popup.classList.contains('hidden');
      if (open && (event.key === 'Escape' || event.key === 'Tab')) {
        if (event.key === 'Escape') event.preventDefault();
        close({ restore: true });
      } else if (open && event.key === 'Backspace') {
        event.preventDefault();
        buffer = [...buffer].slice(0, -1).join('');
        if (buffer.trim()) render();
        else close({ restore: true });
      } else if (open && ['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key)) {
        navigate(event);
      } else if ([...event.key].length === 1 && (event.key !== ' ' || open)) {
        event.preventDefault();
        if (!open && target !== document.body) opener = target;
        buffer += event.key;
        render();
      }
    });
    document.addEventListener('pointerdown', event => {
      if (!popup.classList.contains('hidden') && !popup.contains(event.target)) close();
    });
    return;
  }

  input.addEventListener('input', render);
  input.addEventListener('focus', cancelBlurClose);
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close({ restore: true });
      return;
    }
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && popup.classList.contains('hidden') && input.value.trim()) {
      event.preventDefault();
      render();
      if (event.key === 'ArrowUp' && state.matches.length) select(state.matches.length - 1);
      return;
    }
    if (event.key === 'Tab') close();
    else navigate(event);
  });
  input.addEventListener('blur', () => {
    cancelBlurClose();
    const version = queryVersion;
    blurTimer = setTimeout(() => {
      blurTimer = 0;
      if (document.activeElement !== input && queryVersion === version && !popup.matches(':hover')) close();
    }, 0);
  });
}

// Build item list from the curated homepage card DOM.
export function itemsFromCards() {
  return [...document.querySelectorAll('.card')].map(card => ({
    name: (card.querySelector('.card-name') || card.querySelector('.card-name-featured'))?.textContent?.trim() || '',
    tagline: (card.querySelector('.card-tagline') || card.querySelector('.card-tagline-featured'))?.textContent?.trim() || '',
    url: card.getAttribute('href') || '/',
    logo: card.querySelector('img')?.getAttribute('src') || '',
    section: card.closest('.idx-section')?.querySelector('.idx-section-title')?.textContent?.trim() || '',
  }));
}
