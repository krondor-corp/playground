(function () {
  var el = document.createElement('div');
  el.innerHTML =
    '<style>' +
    '.cat-scene{position:relative;height:110px;border-bottom:6px solid #8b5a2b;font-size:48px;line-height:1;overflow:hidden}' +
    '.cat-scene .cat{position:absolute;left:20px;bottom:0}' +
    '.cat-scene .cup{position:absolute;left:100px;bottom:0;transition:none}' +
    '.cat-scene .cup.fall{transition:transform .8s cubic-bezier(.5,0,1,.6);transform:translateY(80px) rotate(200deg)}' +
    '.cat-scene .cup.gone{display:none}' +
    '.cat-scene .shards{position:absolute;left:100px;bottom:0;display:none}' +
    '.cat-scene .shards.show{display:block}' +
    '.cat-scene .cat.grumpy{filter:hue-rotate(300deg)}' +
    '.cat-msg{margin:.25rem 0 0;color:#555;font-size:.9rem}' +
    '</style>' +
    '<div class="cat-scene"><span class="cat"></span><span class="cup">☕</span>' +
    '<span class="shards">💥</span></div><p class="cat-msg"></p>';
  var cat = el.querySelector('.cat');
  var cup = el.querySelector('.cup');
  var shards = el.querySelector('.shards');
  var msg = el.querySelector('.cat-msg');
  var slot = machine.register('cat', el);
  var timers = [];

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function clear() {
    timers.forEach(clearTimeout);
    timers = [];
    cat.textContent = '🐈';
    cat.className = 'cat';
    cup.className = 'cup';
    shards.className = 'shards';
    msg.textContent = '';
  }

  function knock(grumpy) {
    cat.textContent = grumpy ? '😾' : '🐱';
    if (grumpy) cat.className = 'cat grumpy';
    msg.textContent = 'The cat pushes the cup...';
    void cup.offsetWidth; // restart transition
    cup.className = 'cup fall';
    later(function () {
      cup.className = 'cup gone';
      shards.className = 'shards show';
      msg.textContent = 'The cup shattered.';
      slot.done();
      machine.emit('cat:done', { cup: 'shattered' });
    }, 850);
  }

  clear();
  cat.textContent = '😴';

  slot.on('weather:done', function (payload) {
    clear();
    payload = payload || {};
    if (Number(payload.windKph) > 50) {
      cat.textContent = '🙀';
      throw new Error('too windy, cat declined');
    }
    slot.running();
    if (payload.forecast === 'sunny') {
      knock(false);
    } else {
      cat.textContent = '😴';
      msg.textContent = 'Not sunny. The cat sleeps...';
      later(function () { knock(true); }, 3000);
    }
  });

  slot.on('reset', function () { clear(); cat.textContent = '😴'; });
})();
