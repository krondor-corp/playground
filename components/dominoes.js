(function () {
  var COUNT = 10;
  var wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;gap:6px;align-items:flex-end;height:48px';
  var tiles = [];
  for (var i = 0; i < COUNT; i++) {
    var t = document.createElement('div');
    t.style.cssText = 'width:10px;height:40px;background:#333;transform-origin:bottom right;transition:transform .15s';
    wrap.appendChild(t);
    tiles.push(t);
  }
  var slot = machine.register('dominoes', wrap);
  var timers = [];

  function clear() {
    timers.forEach(clearTimeout);
    timers = [];
    tiles.forEach(function (t) { t.style.transform = ''; });
  }

  slot.on('marble:done', function (payload) {
    var speed = payload && payload.speed;
    if (typeof speed !== 'number' || !isFinite(speed)) {
      throw new Error('the marble was too gentle');
    }
    clear();
    slot.running();
    // Higher speed => shorter delay (ms), kept within a visible range.
    var delay = Math.min(500, Math.max(30, 500 / Math.max(speed, 0.001)));
    tiles.forEach(function (t, n) {
      timers.push(setTimeout(function () {
        t.style.transform = 'rotate(80deg)';
        if (n === COUNT - 1) {
          timers = [];
          slot.done();
          machine.emit('dominoes:done', { fallen: COUNT });
        }
      }, delay * (n + 1)));
    });
  });

  slot.on('reset', clear);
})();
