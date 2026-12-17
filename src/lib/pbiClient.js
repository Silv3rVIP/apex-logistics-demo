export async function executeDaxQuery(query) {
  try {
    const res = await fetch("/api/pbi/dax", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
    if (!res.ok) return { rows: [], success: false, error: `HTTP ${res.status}` };
    const data = await res.json();
    return {
      rows: data.rows || [],
      success: data.success ?? true,
      error: data.error || null,
      source: data.source || "APEX-Demo",
    };
  } catch (err) {
    return { rows: [], success: false, error: err.message };
  }
}

export function buildHierarchyTree(rows, levels, measureKeys, prefix = "tree") {
  if (!rows || !rows.length) return [];

  const rootNodes = [];
  const level0Map = new Map();

  for (const row of rows) {
    const lvl0Key = row[levels[0]?.key];
    if (!lvl0Key) continue;

    let lvl0Node = level0Map.get(lvl0Key);
    if (!lvl0Node) {
      lvl0Node = {
        id: `${prefix}___${lvl0Key}`,
        label: String(lvl0Key),
        level: 0,
        data: {},
        children: [],
      };
      for (const mKey of measureKeys) {
        lvl0Node.data[mKey] = 0;
      }
      level0Map.set(lvl0Key, lvl0Node);
      rootNodes.push(lvl0Node);
    }

    for (const mKey of measureKeys) {
      const val = row[mKey];
      if (typeof val === "number" && !isNaN(val)) {
        lvl0Node.data[mKey] = (lvl0Node.data[mKey] || 0) + val;
      }
    }

    if (levels.length > 1) {
      const lvl1Key = row[levels[1]?.key];
      if (lvl1Key) {
        const lvl1Id = `${prefix}___${lvl0Key}___${lvl1Key}`;
        let lvl1Node = lvl0Node.children.find((c) => c.id === lvl1Id);
        if (!lvl1Node) {
          lvl1Node = {
            id: lvl1Id,
            label: String(lvl1Key),
            level: 1,
            data: {},
          };
          for (const mKey of measureKeys) {
            lvl1Node.data[mKey] = 0;
          }
          lvl0Node.children.push(lvl1Node);
        }

        for (const mKey of measureKeys) {
          const val = row[mKey];
          if (typeof val === "number" && !isNaN(val)) {
            lvl1Node.data[mKey] = (lvl1Node.data[mKey] || 0) + val;
          }
        }
      }
    }
  }

  return rootNodes;
}
