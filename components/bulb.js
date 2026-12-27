(function () {
  var bulb = document.createElement('div');
  bulb.className = 'bulb';
  bulb.textContent = '💡';
  var slot = machine.register('bulb', bulb);

  var banner = document.createElement('div');
  banner.id = 'banner';
  banner.className = 'banner';
  banner.hidden = true;
  document.body.insertBefore(banner, document.getElementById('track'));

  var startedAt = null;

  function off() {
    bulb.classList.remove('on');
    banner.hidden = true;
    banner.textContent = '';
  }

  slot.on('start', function () { startedAt = Date.now(); });

  slot.on('cat:done', function (payload) {
    slot.running();
    if (!payload || payload.cup !== 'shattered') {
      throw new Error('the cup survived'); // marks the bulb broken
    }
    var secs = startedAt === null ? 0 : (Date.now() - startedAt) / 1000;
    bulb.classList.add('on');
    banner.textContent = 'MACHINE COMPLETE 🎉 in ' + secs.toFixed(1) + 's';
    banner.hidden = false;
    slot.done();
    machine.emit('machine:complete', { seconds: secs });
  });

  slot.on('reset', off);
})();
