// Weather oracle: the machine's "external dependency". Loads a forecast from
// data/weather.json, or from the embedded copy in index.html when fetch is
// unavailable (file://). A bad forecast marks the component broken.
(function () {
  var el = document.createElement('div');
  var source = document.createElement('p');
  source.textContent = 'Source: not loaded yet';
  el.appendChild(source);
  var slot = machine.register('weather', el);

  function parse(text, label) {
    var data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      throw new Error('weather data (' + label + ') is malformed JSON: ' + e.message);
    }
    if (!data || typeof data !== 'object' || typeof data.forecast !== 'string' || !data.forecast) {
      throw new Error('weather data (' + label + ') has no "forecast"');
    }
    return data;
  }

  function embedded() {
    var tag = document.getElementById('weather-fallback');
    if (!tag) throw new Error('no embedded weather fallback found in index.html');
    return parse(tag.textContent, 'embedded fallback');
  }

  function load() {
    var req;
    try { req = fetch('data/weather.json'); } catch (e) { req = Promise.reject(e); }
    return req.then(function (res) {
      if (!res.ok) throw new Error('data/weather.json: HTTP ' + res.status);
      return res.text().then(function (t) {
        var d = parse(t, 'data/weather.json');
        source.textContent = 'Source: data/weather.json (fetch)';
        return d;
      });
    }, function () {
      // fetch itself failed (typically file://): use the embedded copy.
      var d = embedded();
      source.textContent = 'Source: embedded fallback (fetch unavailable)';
      return d;
    });
  }

  slot.on('dominoes:done', function () {
    slot.running();
    return load().then(function (d) {
      slot.done();
      machine.emit('weather:done', { forecast: d.forecast, windKph: d.windKph });
    });
  });

  slot.on('reset', function () {
    source.textContent = 'Source: not loaded yet';
  });
})();
