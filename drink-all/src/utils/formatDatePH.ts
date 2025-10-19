export function formatDatePH(input: string | number | Date | undefined | null, options?: Intl.DateTimeFormatOptions) {
  if (input === undefined || input === null || input === '') return '';
  try {
    const d = (input instanceof Date) ? input : new Date(input as any);
    if (isNaN(d.getTime())) return String(input);
    const opts: Intl.DateTimeFormatOptions = Object.assign({
      year: 'numeric', month: 'short', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: undefined,
      hour12: false,
    }, options || {});
    return d.toLocaleString('en-PH', Object.assign({}, opts, { timeZone: 'Asia/Manila' }));
  } catch (e) {
    return String(input);
  }
}

export function formatDatePHShort(input: string | number | Date | undefined | null) {
  return formatDatePH(input, { year: 'numeric', month: 'short', day: '2-digit' });
}

export function formatTimePH(input: string | number | Date | undefined | null) {
  if (input === undefined || input === null || input === '') return '';
  try {
    const d = (input instanceof Date) ? input : new Date(input as any);
    if (isNaN(d.getTime())) return String(input);
    return d.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Manila' });
  } catch (e) {
    return String(input);
  }
}
