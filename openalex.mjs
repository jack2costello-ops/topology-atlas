export async function fetchOpenAlexNotes(query, limit = 5) {
  const url = new URL('https://api.openalex.org/works');
  url.searchParams.set('search', query);
  url.searchParams.set('per-page', String(limit));
  url.searchParams.set('select', 'id,display_name,title,publication_year,doi,abstract_inverted_index,cited_by_count');
  const response = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`OpenAlex returned ${response.status}`);
  const payload = await response.json();
  const results = payload.results || [];
  const snippets = results.map(work => ({
    title: work.display_name || work.title || 'Untitled work',
    year: work.publication_year || 'n.d.',
    citedBy: work.cited_by_count || 0,
    doi: work.doi || work.id,
    abstract: reconstructAbstract(work.abstract_inverted_index).slice(0, 950)
  })).filter(item => item.abstract || item.title);
  return snippets;
}

export function snippetsToNotes(snippets) {
  return snippets.map(item => `${item.title} (${item.year}). ${item.abstract}`).join('\n\n');
}

function reconstructAbstract(index) {
  if (!index || typeof index !== 'object') return '';
  const words = [];
  for (const [word, positions] of Object.entries(index)) {
    for (const position of positions) words[position] = word;
  }
  return words.filter(Boolean).join(' ');
}
