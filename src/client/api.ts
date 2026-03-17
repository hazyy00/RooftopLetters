export async function sendMessage(text: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });

    if (res.status === 429) return { ok: false, error: 'Please wait before sending another message.' };
    if (res.status === 422) return { ok: false, error: 'Message could not be sent.' };
    if (!res.ok) return { ok: false, error: 'Something went wrong.' };

    return { ok: true };
  } catch {
    return { ok: false, error: 'Could not reach the server.' };
  }
}

export async function fetchRandomMessage(): Promise<string | null> {
  try {
    const res = await fetch('/api/messages/random');
    if (res.status === 204) return null;
    if (!res.ok) return null;
    const data = await res.json();
    return data.text ?? null;
  } catch {
    return null;
  }
}
