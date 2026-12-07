export const SIZE = 12;
export const ordered = Array.from({ length: SIZE }, (_, i) => i);

function seeded(day, namespace) {
  let x = 2166136261;
  for (const char of namespace + day) x = Math.imul(x ^ char.charCodeAt(0), 16777619);
  return max => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return Math.floor(x / 4294967296 * max);
  };
}
function shuffled(values, random) {
  const list = [...values];
  for (let i = list.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
export const daysArt = (day, namespace) => {
  const random = seeded(day, namespace);
  return { palette: random(6), sun: 34 + random(125), hills: random(51),
    props: ordered.map((i) => (i + random(4)) % 8), accents: ordered.map(() => random(3)) };
};
export const jigsawOrder = day => {
  const list = shuffled(ordered, seeded(day, 'jigsaw'));
  if (list.every((part, i) => part === i)) [list[0], list[1]] = [list[1], list[0]];
  return list;
};
export const differences = day => shuffled(ordered, seeded(day, 'differences')).slice(0, 5);
export const sequence = day => {
  const random = seeded(day, 'memory');
  return Array.from({ length: 8 }).reduce(list => {
    const previous = list.at(-1);
    const selected = random(previous === undefined ? 9 : 8);
    return [...list, previous !== undefined && selected >= previous ? selected + 1 : selected];
  }, []);
};

