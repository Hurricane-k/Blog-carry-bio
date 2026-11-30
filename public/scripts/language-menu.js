// Native <details> handles activation and works without JavaScript.
// Add dismissal behavior without changing the links or keyboard navigation.
document.querySelectorAll('.language-switcher').forEach(switcher => {
  const toggle = switcher.querySelector('summary');

  document.addEventListener('pointerdown', event => {
    if (!switcher.contains(event.target)) switcher.open = false;
  });

  document.addEventListener('focusin', event => {
    if (!switcher.contains(event.target)) switcher.open = false;
  });

  switcher.addEventListener('keydown', event => {
    if (event.key === 'Escape' && switcher.open) {
      event.preventDefault();
      switcher.open = false;
      toggle.focus();
    }
  });
});
