// Test-only gate. Nothing leaves this process before the entire batch passes.
export function encodings(marker) {
  const bytes = Buffer.from(marker);
  return [marker, encodeURIComponent(marker), encodeURIComponent(encodeURIComponent(marker)),
    bytes.toString('base64'), bytes.toString('base64url'), bytes.toString('hex'),
    Array.from(bytes, n => '%' + n.toString(16).padStart(2, '0')).join(''),
    Array.from(bytes, n => '\\u' + n.toString(16).padStart(4, '0')).join('')];
}

export function inspect(markers, evidence, publish = () => {}) {
  let safe = false;
  try {
    const contents = JSON.stringify(evidence).replaceAll('\\\\', '\\').toLowerCase();
    safe = markers.length > 0 && markers.every(marker => marker &&
      [marker, 'Bearer ' + marker].flatMap(encodings).every(value => !contents.includes(value.toLowerCase())));
  } catch { /* Fail closed without echoing an exception or payload. */ }
  if (!safe) throw new Error('Unsafe synthetic evidence withheld');
  publish();
}
