import { useState } from 'react';

// Shared by every form. "busy" disables the button while a request is running,
// and "message" is the success or error text to show.
export function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  async function submit(work, successText) {
    setBusy(true);
    setMessage(null);
    try {
      await work();
      setMessage({ type: 'success', text: successText });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
    setBusy(false);
  }

  return { busy, message, submit };
}
