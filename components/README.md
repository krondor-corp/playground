# Components

Each component is one script in this folder, added to `index.html` with a
plain `<script src="components/<name>.js">` tag, in chain order (after
`machine.js`).

## Contract

```js
(function () {
  var slot = machine.register('my-thing', document.createElement('div'));
  // Listen for the previous event (`start` for the first component).
  slot.on('previous:done', function (payload) {
    slot.running();
    // ...do something silly...
    slot.done();
    machine.emit('my-thing:done', { /* payload for the next component */ });
  });
})();
```

- `slot.on` marks this component **broken** (error shown) if the listener
  throws or returns a rejected promise; nothing downstream then fires.
- The `reset` event fires when Reset is pressed; all statuses go back to `waiting`.
