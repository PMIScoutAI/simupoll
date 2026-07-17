// ============================================
// i18n UTILITIES - Language Switching Logic
// ============================================

// Initialize language selector
function initLanguageSelector() {
  const selector = document.getElementById('language-selector');
  if (!selector) return;

  selector.value = getLanguage();
  selector.addEventListener('change', (e) => {
    setLanguage(e.target.value);
  });
}

// Update all text elements with data-i18n attribute
function updatePageTranslations() {
  // Update all elements with data-i18n attribute
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    let params = {};

    // Check for data-i18n-params attribute
    if (el.getAttribute('data-i18n-params')) {
      try {
        params = JSON.parse(el.getAttribute('data-i18n-params'));
      } catch (e) {
        console.warn('Invalid JSON in data-i18n-params:', el.getAttribute('data-i18n-params'));
      }
    }

    el.textContent = t(key, params);
  });

  // Update all elements with data-i18n-placeholder
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.placeholder = t(key);
  });

  // Update all elements with data-i18n-value
  document.querySelectorAll('[data-i18n-value]').forEach((el) => {
    const key = el.getAttribute('data-i18n-value');
    el.value = t(key);
  });

  // Update all elements with data-i18n-title
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const key = el.getAttribute('data-i18n-title');
    el.title = t(key);
  });

  // Update language selector
  initLanguageSelector();

  // Dispatch custom event so pages can update dynamic content
  window.dispatchEvent(new CustomEvent('languageChanged', { detail: { language: getLanguage() } }));
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  updatePageTranslations();
});

// Listen for language changes
window.addEventListener('languageChanged', () => {
  // Re-run any page-specific updates
  if (window.onLanguageChange) {
    window.onLanguageChange();
  }
});
