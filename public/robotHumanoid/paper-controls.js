// This script runs after KaTeX and the article have loaded.
document.querySelector('#printArticle').addEventListener('click', () => window.print());
const toggle = document.querySelector('#colBtn');
toggle.addEventListener('click', () => {
  const single = document.querySelector('#bodyCols').classList.toggle('one');
  toggle.textContent = single ? 'Two-Column Layout' : 'Single Column';
});
if (typeof renderMathInElement === 'function') {
  renderMathInElement(document.body, {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false },
    ],
    throwOnError: false,
  });
}
