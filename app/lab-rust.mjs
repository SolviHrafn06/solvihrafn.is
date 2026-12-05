export const START_CAPACITY = 7;
export const items = [
  { name: 'Vatn', weight: 2 },
  { name: 'Reipi', weight: 4 },
  { name: 'Vasaljós', weight: 1 },
  { name: 'Matur', weight: 3 },
];

export function packItems(capacity) {
  let left = capacity;
  const picked = items.map(item => {
    const fits = item.weight <= left;
    if (fits) left -= item.weight;
    return { ...item, fits };
  });
  return { picked, used: capacity - left };
}

export function rustSource(capacity) {
  return [
    'struct Item {',
    "    name: &'static str,",
    '    weight: u32,',
    '}',
    '',
    'fn main() {',
    '    let items = [',
    ...items.map(({ name, weight }) => '        Item { name: "' + name + '", weight: ' + weight + ' },'),
    '    ];',
    '    let capacity: u32 = ' + capacity + ';',
    '    let mut left = capacity;',
    '',
    '    // Prófum hlutina í sömu röð og þeir eru á listanum.',
    '    for item in &items {',
    '        if item.weight <= left {',
    '            left -= item.weight;',
    '            println!("Tek: {} ({} kg)", item.name, item.weight);',
    '        }',
    '    }',
    '    println!("Samtals: {} af {} kg", capacity - left, capacity);',
    '}',
  ].join('\n');
}

