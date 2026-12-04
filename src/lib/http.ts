export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });
export const clip = (v: FormDataEntryValue | null, n: number) => String(v ?? '').trim().slice(0, n);
