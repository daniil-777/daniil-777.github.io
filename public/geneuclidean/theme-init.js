try {
  document.documentElement.classList.toggle('dark', localStorage.getItem('studio-theme') === 'dark');
} catch {}
