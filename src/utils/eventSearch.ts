export type SearchableEvent = {
  title: string;
  date: string;
  location: string;
};

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim();
}

function formatSearchDate(date: string) {
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

export function filterEvents<T extends SearchableEvent>(events: T[], query: string) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);

  if (terms.length === 0) {
    return events;
  }

  return events.filter(event => {
    const searchableText = normalize(
      `${event.title} ${event.location} ${formatSearchDate(event.date)}`
    );

    return terms.every(term => searchableText.includes(term));
  });
}
