export function escape(value = '') {
  return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

export function safeUrl(value) {
  if (typeof value !== 'string' || (!/^https?:\/\//i.test(value) && !/^mailto:[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(value))) throw new Error(`Expected an absolute HTTP(S) URL or mailto address: ${value}`);
  return escape(value);
}

export function paragraphs(items = []) {
  return items.map(text => `<p>${escape(text)}</p>`).join('');
}

export function dateLabel(date, lang) {
  if (!date) return '';
  return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
}
