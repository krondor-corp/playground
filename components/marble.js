(function () {
  var DURATION = 2000;
  var box = document.createElement('div');
  box.className = 'marble-scene';
  box.innerHTML = '<div class="marble-ramp"></div><div class="marble"></div>';
  var marble = box.querySelector('.marble');
  var slot = machine.register('marble', box);
  var timer = null;

  function stop() {
    clearTimeout(timer);
    timer = null;
    marble.classList.remove('rolling');
  }

  slot.on('start', function () {
    stop();
    void marble.offsetWidth; // restart the animation
    slot.running();
    marble.classList.add('rolling');
    timer = setTimeout(function () {
      timer = null;
      slot.done();
      machine.emit('marble:done', { speed: Math.round((1 + Math.random() * 9) * 10) / 10 });
    }, DURATION);
  });

  slot.on('reset', stop);
})();
