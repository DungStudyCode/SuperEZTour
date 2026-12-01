export function listQuery(state) {
  const search = state?.listSearch;
  return typeof search === 'string' && search.startsWith('?') ? search : '';
}
