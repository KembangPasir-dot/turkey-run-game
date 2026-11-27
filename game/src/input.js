// GOBBLE RUN — input.js
// One job: keyboard + mouse input state, with edge-triggered "just pressed"
// so a jump fires exactly once per key press.

const down = new Set();
const justPressed = new Set();
let clicked = false;
let clickX = 0;
let clickY = 0;
let anyKey = false;

const JUMP_KEYS = ['Space', 'ArrowUp', 'KeyW'];
const DOWN_KEYS = ['ArrowDown', 'KeyS'];
const LEFT_KEYS = ['ArrowLeft', 'KeyA'];
const RIGHT_KEYS = ['ArrowRight', 'KeyD'];

export function initInput(canvas) {
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) {
      down.add(e.code);
      justPressed.add(e.code);
    }
    anyKey = true;
  });
  window.addEventListener('keyup', (e) => down.delete(e.code));
  window.addEventListener('blur', () => { down.clear(); });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    clickX = (e.clientX - r.left) * (canvas.width / r.width);
    clickY = (e.clientY - r.top) * (canvas.height / r.height);
    clicked = true;
    anyKey = true;
  });
}

export function isDown(code) { return down.has(code); }
export function pressedJump() {
  return JUMP_KEYS.some((k) => justPressed.has(k)) || clicked;
}
export function pressedDown() { return DOWN_KEYS.some((k) => down.has(k)); }
export function holdingDown() { return DOWN_KEYS.some((k) => down.has(k)); }
export function holdingLeft() { return LEFT_KEYS.some((k) => down.has(k)); }
export function holdingRight() { return RIGHT_KEYS.some((k) => down.has(k)); }
export function pressedKey(code) { return justPressed.has(code); }
export function consumeClick() { const c = clicked; clicked = false; return c; }
export function lastClick() { return { x: clickX, y: clickY }; }
export function anyKeyPressed() { const v = anyKey; anyKey = false; return v; }

// Call once per frame, after the game has read this frame's input.
export function endFrameInput() {
  justPressed.clear();
  clicked = false;
}
