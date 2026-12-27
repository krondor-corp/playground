// Tiny event bus + component slots. Exposes window.machine.
(function () {
  var listeners = {};
  var slots = {};
  var logEl = null;

  function log(msg) {
    if (!logEl) logEl = document.getElementById('log');
    if (logEl) logEl.textContent = msg;
  }

  function fail(owner, err) {
    var msg = err && err.message ? err.message : String(err);
    if (owner && slots[owner]) slots[owner].broken(msg);
    else log('Error: ' + msg);
  }

  var machine = {
    // on(event, fn, owner?) - owner is the registered component name that is
    // marked broken if fn throws or rejects.
    on: function (event, fn, owner) {
      (listeners[event] = listeners[event] || []).push({ fn: fn, owner: owner });
    },

    emit: function (event, payload) {
      log('Event: ' + event);
      (listeners[event] || []).slice().forEach(function (l) {
        try {
          var r = l.fn(payload);
          if (r && typeof r.then === 'function') {
            r.then(null, function (e) { fail(l.owner, e); });
          }
        } catch (e) {
          fail(l.owner, e);
        }
      });
    },

    register: function (name, el) {
      var slot = document.createElement('li');
      slot.className = 'slot';
      slot.innerHTML = '<span class="badge"></span><strong></strong>' +
        '<div class="body"></div><p class="error" hidden></p>';
      slot.querySelector('strong').textContent = name;
      var badge = slot.querySelector('.badge');
      var err = slot.querySelector('.error');
      var body = slot.querySelector('.body');
      if (el) body.appendChild(el);
      document.getElementById('track').appendChild(slot);

      function set(status, message) {
        slot.dataset.status = status;
        badge.textContent = status;
        err.hidden = !message;
        err.textContent = message || '';
      }
      var helpers = {
        name: name,
        body: body,
        waiting: function () { set('waiting'); },
        running: function () { set('running'); },
        done: function () { set('done'); },
        broken: function (message) { set('broken', message || 'broken'); },
        on: function (event, fn) { machine.on(event, fn, name); }
      };
      slots[name] = helpers;
      helpers.waiting();
      return helpers;
    },

    reset: function () {
      Object.keys(slots).forEach(function (n) { slots[n].waiting(); });
      machine.emit('reset');
      log('Reset. Press Start.');
    }
  };

  window.machine = machine;

  document.getElementById('start').addEventListener('click', function () {
    machine.emit('start');
  });
  document.getElementById('reset').addEventListener('click', machine.reset);
})();
