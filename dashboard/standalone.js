// Adapter for the snapshot build. The hosted dashboard supplies its own dash object.
const dash = (() => {
  const views = new Map();
  const listeners = [];
  const mounts = new WeakMap();
  function draw(name, renderer) {
    if (renderer) {
      views.set(name, renderer);
      return;
    }
    const view = views.get(name);
    for (const element of document.querySelectorAll('[data-draw="'+name+'"]')) {
      try {
        if (typeof view === 'function') {
          view(element);
        } else {
          if (!mounts.has(element)) mounts.set(element, view.mount(element));
          view.update(element, mounts.get(element));
        }
      } catch (error) {
        console.error(name, error);
        element.textContent = 'Unable to render this view. Check the snapshot data.';
      }
    }
  }
  function start() {
    for (const name of views.keys()) draw(name);
    for (const listener of listeners) listener();
    let width = document.documentElement.clientWidth;
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (width === document.documentElement.clientWidth) return;
        width = document.documentElement.clientWidth;
        for (const el of document.querySelectorAll('.wr-chart[data-draw],.wr-map[data-draw]')) {
          draw(el.dataset.draw);
        }
      }, 120);
    });
  }
  return {
    colors: ['#216598','#087962','#ba541a'],
    calc(name, spec) {
      snapshot[name] = spec.fn(...spec.inputs.map(input => snapshot[input]));
    },
    data: name => ({status:'ok', data:snapshot[name]}),
    onData: listener => listeners.push(listener),
    draw, start
  };
})();
