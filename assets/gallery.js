(() => {
  const search = document.querySelector('#search');
  const category = document.querySelector('#category');
  const reset = document.querySelector('#reset');
  const status = document.querySelector('#results');
  const tools = document.querySelector('.tools');
  if (!search || !category || !reset || !status || !tools) return;
  const projects = [...document.querySelectorAll('[data-project]')].map(node => ({
    node,
    name: node.querySelector('.overline')?.textContent.split('·')[0].trim() ?? '',
    text: node.textContent.toLowerCase()
  }));
  const counts = new Map();
  for (const project of projects) {
    if (project.name) counts.set(project.name, (counts.get(project.name) ?? 0) + 1);
  }
  for (const [name, count] of counts) category.add(new Option(`${name} (${count})`, name));
  function filter() {
    const words = search.value.toLowerCase().trim().split(/\s+/g).filter(Boolean);
    let shown = 0;
    for (const { node, name, text } of projects) {
      node.hidden = (category.value !== '' && category.value !== name) || words.some(word => !text.includes(word));
      if (!node.hidden) shown += 1;
    }
    status.textContent = shown === 0 ? 'No matching websites. Try another search or clear the filters.' : `Showing ${shown} of ${projects.length} live websites`;
  }
  search.addEventListener('input', filter);
  category.addEventListener('change', filter);
  reset.addEventListener('click', () => { search.value = ''; category.value = ''; filter(); search.focus(); });
  tools.hidden = false;
  filter();
})();
