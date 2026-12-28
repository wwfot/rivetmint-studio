/* Public service IDs only. The project text stays in memory until the user reviews it. */
(() => {
  'use strict'
  const items = new Map((window.offerings||[]).filter(x=>x.orderable!==false).map(x => [x.id,x]))
  const legacy = window.rmStore
  const extraKey = 'rm.catalog.v21'
  const standard = id => items.has(id) && !items.get(id).pack
  const selected = new Set()
  let extras = []
  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(extraKey) || '[]')
      if (Array.isArray(value)) extras = value.filter(id=>items.has(id)&&!standard(id))
    } catch {}
    selected.clear()
    legacy.all().filter(standard).forEach(id=>selected.add(id))
    for (const id of extras) {
      const x = items.get(id)
      if (!x || !x.includes.every(k=>selected.has(k))) continue
      x.includes.forEach(k=>selected.delete(k))
      selected.add(id)
    }
  }
  function save() {
    const standardIds = legacy.all().filter(id=>!items.has(id))
    extras = []
    for (const id of selected) {
      const x = items.get(id)
      if (!standard(id)) extras.push(id)
      if (x.pack) standardIds.push(...x.includes)
      else if (standard(id)) standardIds.push(id)
    }
    try { localStorage.setItem(extraKey,JSON.stringify(extras)) } catch {}
    legacy.save(standardIds,'catalog')
    window.dispatchEvent(new Event('rm:catalog'))
  }
  function includes(id) {
    return selected.has(id) || [...selected].some(key=>items.get(key).includes.includes(id))
  }
  function toggle(id, force=false) {
    const x = items.get(id)
    if (!x || (force && includes(id))) return
    if (selected.delete(id)) { save(); return }
    const wasSelected = includes(id)
    // Keep each priced item once, including packages that share services.
    const affected = new Set([id,...x.includes])
    for (const key of [...selected]) {
      const pack = items.get(key)
      if (!pack.pack || !pack.includes.some(k=>affected.has(k))) continue
      selected.delete(key)
      pack.includes.forEach(k=>selected.add(k))
    }
    if (wasSelected) selected.delete(id)
    else {
      x.includes.forEach(k=>selected.delete(k))
      selected.add(id)
    }
    save()
  }
  function restore() {
    read()
    window.dispatchEvent(new Event('rm:catalog'))
  }
  read()
  window.addEventListener('pageshow',e=>{if(e.persisted)restore()})
  window.addEventListener('rmchange',e=>{if(e.detail!=='catalog')restore()})
  window.addEventListener('storage',e=>{if(!e.key||e.key===extraKey)restore()})
  window.shoreProject={selected,toggle,includes}
})()
