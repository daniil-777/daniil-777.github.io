// Applied before first paint, so the studio never flashes the wrong theme or letter size
// and then jumps. Both values are read straight from storage; a missing or unknown value
// leaves the document on its defaults.
try {
  document.documentElement.classList.toggle('dark', localStorage.getItem('studio-theme') === 'dark');
} catch {}
try {
  // Keep these percentages in step with LETTER_SIZE_STEPS in src/lib/letterSize.ts.
  // A test asserts the two lists match, because a silent drift here would mean the size
  // chosen before the reload is not the size that paints.
  var sizes = { compact: '90%', default: '100%', large: '115%', larger: '130%' };
  var chosen = sizes[localStorage.getItem('studio-letter-size')];
  if (chosen) document.documentElement.style.fontSize = chosen;
} catch {}
