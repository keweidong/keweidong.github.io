(() => {
  const games = [...document.querySelectorAll('.games article')];
  const title = document.querySelector('h1');
  const tabs = document.querySelectorAll('.tab');
  const shuffle = document.querySelector('.shuffle');
  const empty = document.querySelector('.empty');
  const toast = document.querySelector('.toast');
  const storageKey = 'kw-arcade.favorites.v1';
  const isFavorites = () => location.hash === '#favorites';
  let saved = new Set();
  let timer;
  function read() {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(data)) saved = new Set(data);
    } catch { /* Allow session-only favorites with storage disabled. */ }
  }
  function render() {
    const filter = isFavorites();
    title.textContent = filter ? '我的收藏' : '游戏大厅';
    document.title = title.textContent + ' · KW Arcade';
    tabs.forEach((link,i) => {
      if (i === Number(filter)) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    for (const game of games) {
      const picked = saved.has(game.dataset.key);
      game.hidden = filter && !picked;
      game.querySelector('button').setAttribute('aria-pressed',String(picked));
    }
    const any = games.some(game => !game.hidden);
    empty.hidden = any;
    shuffle.hidden = !any;
  }
  read();
  for (const game of games) {
    const name = game.querySelector('h2').textContent;
    const heart = document.createElement('button');
    heart.type = 'button';
    heart.className = 'favorite';
    heart.setAttribute('aria-label','收藏' + name);
    heart.innerHTML = '<svg aria-hidden="true"><use href="#heart"/></svg>';
    heart.addEventListener('click',() => {
      const id = game.dataset.key;
      const remove = saved.has(id);
      if (remove) saved.delete(id);
      else saved.add(id);
      let msg = remove ? '已取消收藏' : '已收藏「' + name + '」';
      try {localStorage.setItem(storageKey,JSON.stringify([...saved]));}
      catch {msg += '（仅本次有效）';}
      render();
      if (game.hidden) (document.querySelector('article:not([hidden]) button') || empty.querySelector('a')).focus();
      toast.textContent = msg;
      clearTimeout(timer);
      timer = setTimeout(() => {toast.textContent='';},1550);
    });
    game.append(heart);
  }
  shuffle.addEventListener('click',() => {
    const pool = games.filter(game => !game.hidden);
    if (pool.length) pool[Math.floor(Math.random()*pool.length)].querySelector('a').click();
  });
  window.addEventListener('storage',e => {
    if (e.key === storageKey || e.key === null) {
      saved = new Set();
      read();
      render();
    }
  });
  window.addEventListener('hashchange',render);
  render();
})();
