// Sends only what changed between two states of the world. Works on plain JSON values.
//
// A change is either [value], which replaces, or { key: change, ..., '-': [removed keys] }.
// Arrays of the same length are compared entry by entry.

const isTree = (value) => typeof value === 'object' && value !== null;

// A copy that is ready to send: three decimals are plenty for pixels and seconds.
export function pack(value) {
  if (typeof value === 'number') return Number.isInteger(value) ? value : Math.round(value * 1000) / 1000;
  if (Array.isArray(value)) return value.map(pack);
  if (!isTree(value)) return value ?? null;
  const copy = {};
  for (const [key, inner] of Object.entries(value)) if (inner !== undefined) copy[key] = pack(inner);
  return copy;
}

export function diff(before, after) {
  if (Object.is(before, after)) return undefined;
  const comparable = isTree(before) && isTree(after) && Array.isArray(before) === Array.isArray(after) &&
    (!Array.isArray(after) || before.length === after.length);
  if (!comparable) return [after];
  const change = {};
  for (const key of Object.keys(after)) {
    const inner = key in before ? diff(before[key], after[key]) : [after[key]];
    if (inner !== undefined) change[key] = inner;
  }
  const removed = Object.keys(before).filter((key) => !(key in after));
  if (removed.length) change['-'] = removed;
  return Object.keys(change).length ? change : undefined;
}

// Returns the new state. `state` itself is changed where possible.
export function patch(state, change) {
  if (change === undefined) return state;
  if (Array.isArray(change)) return change[0];
  for (const [key, inner] of Object.entries(change)) {
    if (key === '-') for (const gone of inner) delete state[gone];
    else state[key] = patch(state[key], inner);
  }
  return state;
}
