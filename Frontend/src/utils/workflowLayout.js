export const cardWidth = 188;
export const cardHeight = 52;
const columnGap = 82;
const rowGap = 28;
const padding = 24;

// Lay out each connected component independently. Visiting each node once keeps
// circular imports finite and lets multiple callers share one dependency card.
export function layoutWorkflow({ nodes, edges }) {
  const byId = new Map(nodes.map(node => [node.id, node]));
  const incoming = new Map(nodes.map(node => [node.id, []]));
  const outgoing = new Map(nodes.map(node => [node.id, []]));
  for (const edge of edges) {
    outgoing.get(edge.from).push(edge);
    incoming.get(edge.to).push(edge.from);
  }
  const visited = new Set();
  const diagrams = [];
  const isolated = [];
  for (const id of [...byId.keys()].sort()) {
    if (visited.has(id)) continue;
    if (!incoming.get(id).length && !outgoing.get(id).length) {
      isolated.push(byId.get(id));
      continue;
    }
    const members = [id];
    visited.add(id);
    for (const member of members) {
      const neighbors = [...incoming.get(member), ...outgoing.get(member).map(edge => edge.to)];
      for (const next of neighbors) {
        if (visited.has(next)) continue;
        visited.add(next);
        members.push(next);
      }
    }
    members.sort();
    const columns = new Map();
    const roots = members.filter(member => !incoming.get(member).length);
    function assignLayers(queue) {
      for (const root of queue) columns.set(root, 0);
      for (const member of queue) {
        for (const { to } of outgoing.get(member)) {
          if (columns.has(to)) continue;
          columns.set(to, columns.get(member) + 1);
          queue.push(to);
        }
      }
    }
    assignLayers(roots);
    for (const member of members) if (!columns.has(member)) assignLayers([member]);

    const rows = new Map();
    const positions = new Map();
    let width = 0;
    let height = 0;
    for (const member of members) {
      const column = columns.get(member);
      const row = rows.get(column) ?? 0;
      rows.set(column, row + 1);
      const x = padding + column * (cardWidth + columnGap);
      const y = padding + row * (cardHeight + rowGap);
      positions.set(member, { ...byId.get(member), x, y });
      width = Math.max(width, x + cardWidth + 48);
      height = Math.max(height, y + cardHeight + padding);
    }
    const routes = members.flatMap(member => outgoing.get(member)).map(edge => {
      // Send long return arrows below the cards instead of through intermediate files.
      if (Math.abs(columns.get(edge.from) - columns.get(edge.to)) <= 1) return edge;
      const laneY = height;
      height += 15;
      return { ...edge, laneY };
    });
    diagrams.push({ positions, edges: routes, width, height });
  }
  return { diagrams, isolated };
}

export function connectionPath(from, to, laneY) {
  const y1 = from.y + cardHeight / 2;
  const y2 = to.y + cardHeight / 2;
  if (laneY !== undefined) {
    const left = from.x - 12;
    const right = to.x + cardWidth + 12;
    return `M ${from.x} ${y1} H ${left} V ${laneY} H ${right} V ${y2} H ${to.x + cardWidth + 2}`;
  }
  if (from.x === to.x) {
    const x = from.x + cardWidth;
    return `M ${x} ${y1 - 9} C ${x + 45} ${y1 - 28}, ${x + 45} ${y2 + 28}, ${x + 2} ${y2 + 9}`;
  }
  const forward = from.x < to.x;
  const x1 = from.x + (forward ? cardWidth : 0);
  const x2 = to.x + (forward ? -2 : cardWidth + 2);
  // Give reciprocal imports separate ports so both arrowheads stay visible.
  const offset = forward ? -6 : 6;
  const middle = (x1 + x2) / 2;
  return `M ${x1} ${y1 + offset} C ${middle} ${y1 + offset}, ${middle} ${y2 + offset}, ${x2} ${y2 + offset}`;
}
