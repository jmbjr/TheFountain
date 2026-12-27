// The native chooser targets this exact input. The page owns it outside the
// replaceable chart. Its FileList can wait through a foreground status check.
export function indexPicker(parent) {
  let label, input, reset, consumer, reader;

  function stopRead() {
    if (!reader) return;
    reader.onload = reader.onerror = null;
    reader.abort();
    reader = null;
  }

  function suspend() {
    consumer = null;
    stopRead();
    if (label) label.hidden = true;
  }

  function discard() {
    suspend();
    if (input) {
      input.onchange = null;
      input.value = '';
      label.remove();
    }
    label = input = reset = null;
  }

  function readSelection() {
    stopRead();
    const file = input?.files[0];
    if (!file || !consumer?.valid()) return;
    function finish(text) {
      if (!consumer?.valid()) return;
      input.value = '';
      consumer.receive(text);
    }
    if (file.size > 8_000_000) { finish(null); return; }
    const current = new FileReader();
    reader = current;
    function complete(text) {
      if (current !== reader) return;
      reader = null;
      finish(text);
    }
    current.onload = () => complete(current.result);
    current.onerror = () => complete(null);
    current.readAsText(file);
  }

  function attach(currentReset, valid, receive) {
    if (reset !== currentReset) discard();
    if (!input) {
      reset = currentReset;
      label = document.createElement('label');
      label.className = 'reset-index-picker';
      label.textContent = 'Open reset index ';
      input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json,application/json';
      input.onchange = readSelection;
      label.append(input);
      parent.append(label);
    }
    consumer = {valid, receive};
    label.hidden = false;
    readSelection();
  }
  return {attach, suspend, discard, open:()=>input?.click()};
}
