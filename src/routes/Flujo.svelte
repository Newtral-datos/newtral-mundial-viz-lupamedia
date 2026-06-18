<script>
  import { onMount } from 'svelte'
  import { loadPlayers, t, isForeign, canonOrigin, flagUrl, POS_MAP, POS_ES } from '../lib/data.js'

  let players = []
  let loading = true
  let error   = null

  let topN = 12

  let containerWidth = 880

  // selección persistente (tap/click) y vista previa al pasar el ratón (solo desktop).
  // Las cintas se comportan como el país donante: tocar/pasar el ratón sobre cualquiera
  // de sus tramos resalta el flujo completo de ese país, igual que su nodo.
  let selection   = null  // { type: 'donor', name } | { type: 'dest', name }
  let hoveredSide = null  // { side: 'left'|'right', name }

  onMount(async () => {
    try {
      players = await loadPlayers()
    } catch (e) {
      error = e.message
    } finally {
      loading = false
    }
  })

  const PALETTE = [
    '#01f3b3', '#eaea40', '#305cfa', '#494949',
    '#00a87e', '#1d7be3', '#e8633c', '#9b59d0', '#e0b400',
    '#2bb6c4', '#d94f8c', '#6c8c2f', '#c0392b', '#5d6dd0',
    '#16a085', '#b9770e', '#8e44ad', '#2980b9', '#d35400',
    '#27ae60', '#c2185b', '#7f8c8d', '#0097a7', '#f39c12',
  ]

  // Color "típico" de cada selección (camiseta/bandera más reconocible). Si un país
  // donante no está aquí, se usa la PALETTE genérica como respaldo.
  const COUNTRY_COLORS = {
    'France': '#0044a8', 'Netherlands': '#ff7a00', 'Germany': '#1a1a1a', 'England': '#ffffff',
    'Belgium': '#ffd100', 'Spain': '#c60b1e', 'Sweden': '#ffcc00', 'United States': '#0a3161',
    'Switzerland': '#ff0000', 'Austria': '#7c2128', 'Argentina': '#75aadb', 'Portugal': '#006600',
    'Italy': '#0066cc', 'Scotland': '#00529b', 'Denmark': '#c60c30', 'Canada': '#ff0000',
    'Brazil': '#ffdf00', 'Egypt': '#c8a951', 'Sudan': '#007229', 'Senegal': '#fdef42',
    // resto de selecciones clasificadas, por si entran como donantes con otro Top N
    'Mexico': '#006341', 'South Africa': '#ffb81c', 'South Korea': '#c8102e', 'Czechia': '#d7141a',
    'Bosnia-Herzegovina': '#00298e', 'Qatar': '#8a1538', 'Morocco': '#c1272d', 'Haiti': '#00209f',
    'Paraguay': '#0038a8', 'Australia': '#00843d', 'Turkiye': '#e30a17', 'Curaçao': '#002b7f',
    'Ivory Coast': '#ff8200', 'Ecuador': '#ffdd00', 'Japan': '#bc002d', 'Tunisia': '#e70013',
    'Iran': '#239f40', 'New Zealand': '#003c32', 'Cape Verde': '#003893', 'Saudi Arabia': '#006c35',
    'Uruguay': '#5cb8e4', 'Iraq': '#ce1126', 'Norway': '#ba0c2f', 'Algeria': '#006233',
    'Jordan': '#ce1126', 'Democratic Republic of the Congo': '#003da5', 'Uzbekistan': '#0099b5',
    'Colombia': '#fcd116', 'Croatia': '#e60026', 'Ghana': '#006b3f', 'Panama': '#d21034',
  }

  // Nodo sintético que agrupa a los donantes fuera del Top N, para que el total
  // de cada selección destino siga coincidiendo con el real (igual que en el Mapa)
  const OTHERS_KEY = '__others__'

  // Nombres más cortos solo para las etiquetas del diagrama (ocupan mucho ancho)
  const LABEL_OVERRIDES = {
    'Bosnia-Herzegovina': 'Bosnia',
  }

  // Nombre corto, para las etiquetas dentro del propio diagrama
  function labelFor(name) {
    if (name === OTHERS_KEY) return 'Otros países'
    return LABEL_OVERRIDES[name] ?? t(name)
  }
  // Nombre completo, para tooltips y el panel de detalle (ahí sí hay sitio)
  function fullLabelFor(name) {
    return name === OTHERS_KEY ? 'Otros países' : t(name)
  }
  function flagFor(name) {
    return name === OTHERS_KEY ? null : flagUrl(name)
  }

  // Colores muy claros (ej. blanco de Inglaterra) necesitan un borde para no
  // confundirse con el fondo de la página.
  const LIGHT_COLORS = new Set(['#ffffff'])
  function strokeFor(color) {
    return LIGHT_COLORS.has(color) ? '#9aa3a8' : 'none'
  }

  // ── Tamaño responsive ──────────────────────────────────────────────
  // Ancho mínimo del diagrama: por debajo de esto, en vez de seguir achicando
  // todo hasta hacerlo ilegible, se deja scroll horizontal en .chart-wrap
  $: SVG_WIDTH    = Math.max(480, containerWidth)
  $: isMedium     = SVG_WIDTH < 700
  $: NODE_W       = 14
  $: GAP          = 7
  $: PAD_Y        = 24
  $: MARGIN_X     = isMedium ? 118 : 165
  $: TARGET_H     = 560
  $: labelMaxChars = isMedium ? 15 : 999
  $: labelFontSize = isMedium ? 12.5 : 13

  function shortLabel(name) {
    const label = labelFor(name)
    if (label.length <= labelMaxChars) return label
    return label.slice(0, labelMaxChars - 1) + '…'
  }

  $: foreignPlayers = players.filter(isForeign)

  // origen -> Map(destino -> jugadores[])
  $: flowsByOrigin = (() => {
    const m = new Map()
    foreignPlayers.forEach(p => {
      const origin = canonOrigin(p.birthplace_country)
      if (!m.has(origin)) m.set(origin, new Map())
      const dests = m.get(origin)
      if (!dests.has(p.team)) dests.set(p.team, [])
      dests.get(p.team).push(p)
    })
    return m
  })()

  $: donorTotals = [...flowsByOrigin.entries()]
    .map(([origin, dests]) => ({
      origin,
      total: [...dests.values()].reduce((s, arr) => s + arr.length, 0),
    }))
    .sort((a, b) => b.total - a.total)

  $: topDonors = donorTotals.slice(0, topN)

  $: othersOrigins = donorTotals.slice(topN).map(d => d.origin)

  $: othersDestsMap = (() => {
    if (othersOrigins.length === 0) return null
    const m = new Map()
    othersOrigins.forEach(origin => {
      flowsByOrigin.get(origin).forEach((arr, dest) => {
        if (!m.has(dest)) m.set(dest, [])
        m.get(dest).push(...arr)
      })
    })
    return m
  })()

  $: othersTotal = othersDestsMap
    ? [...othersDestsMap.values()].reduce((s, arr) => s + arr.length, 0)
    : 0

  function originDests(origin) {
    return origin === OTHERS_KEY ? othersDestsMap : flowsByOrigin.get(origin)
  }

  $: includedDonors = othersDestsMap
    ? [...topDonors, { origin: OTHERS_KEY, total: othersTotal }]
    : topDonors

  $: destTotalsMap = (() => {
    const m = new Map()
    includedDonors.forEach(({ origin }) => {
      originDests(origin).forEach((arr, dest) => {
        m.set(dest, (m.get(dest) ?? 0) + arr.length)
      })
    })
    return m
  })()

  $: destOrder = [...destTotalsMap.entries()].sort((a, b) => b[1] - a[1]).map(([d]) => d)
  $: destRank  = new Map(destOrder.map((d, i) => [d, i]))

  $: totalUnits = includedDonors.reduce((s, d) => s + d.total, 0)
  $: nLeft  = includedDonors.length
  $: nRight = destOrder.length

  // Las selecciones receptoras pueden ser muchas y muy apretadas: reducimos su
  // fuente más cuanto más nodos hay, para que las etiquetas no se solapen.
  $: rightLabelFontSize = Math.min(
    labelFontSize,
    nRight > 32 ? 10 : nRight > 24 ? 10.7 : nRight > 16 ? 11.5 : labelFontSize
  )

  $: pxPerUnit = totalUnits > 0
    ? Math.max(1.2, Math.min(7, (TARGET_H - GAP * Math.max(nLeft, nRight)) / totalUnits))
    : 1

  // Hueco mínimo por nodo para que su etiqueta siempre tenga sitio, aunque el
  // país done/reciba muy pocos jugadores. Solo afecta al espaciado vertical:
  // el rectángulo y las cintas mantienen siempre su altura real (proporcional),
  // simplemente centrada dentro de ese hueco si este es mayor.
  $: leftMinH  = labelFontSize + 5
  $: rightMinH = rightLabelFontSize + 5

  $: leftSlots  = includedDonors.map(d => Math.max(d.total * pxPerUnit, leftMinH))
  $: rightSlots = destOrder.map(d => Math.max(destTotalsMap.get(d) * pxPerUnit, rightMinH))

  $: leftHeight  = leftSlots.reduce((s, h) => s + h, 0) + GAP * Math.max(0, nLeft - 1)
  $: rightHeight = rightSlots.reduce((s, h) => s + h, 0) + GAP * Math.max(0, nRight - 1)
  $: chartHeight = Math.max(leftHeight, rightHeight, 1)
  $: svgHeight   = chartHeight + PAD_Y * 2

  $: leftOffsetY  = PAD_Y + (chartHeight - leftHeight) / 2
  $: rightOffsetY = PAD_Y + (chartHeight - rightHeight) / 2

  $: leftNodes = (() => {
    let ySlot = leftOffsetY
    return includedDonors.map(({ origin, total }, i) => {
      const h = total * pxPerUnit
      const slotH = leftSlots[i]
      const y = ySlot + (slotH - h) / 2
      const isOthers = origin === OTHERS_KEY
      const node = {
        name: origin, total, y, h,
        color: isOthers ? '#aab3b1' : (COUNTRY_COLORS[origin] ?? PALETTE[i % PALETTE.length]), isOthers,
      }
      ySlot += slotH + GAP
      return node
    })
  })()
  $: leftNodeMap = new Map(leftNodes.map(n => [n.name, n]))

  $: rightNodes = (() => {
    let ySlot = rightOffsetY
    return destOrder.map((dest, i) => {
      const total = destTotalsMap.get(dest)
      const h = total * pxPerUnit
      const slotH = rightSlots[i]
      const y = ySlot + (slotH - h) / 2
      const node = { name: dest, total, y, h }
      ySlot += slotH + GAP
      return node
    })
  })()
  $: rightNodeMap = new Map(rightNodes.map(n => [n.name, n]))

  // Cintas: cada donante reparte su altura real entre sus destinos (ordenados según
  // el ranking de destinos) y cada destino va acumulando los tramos en ese mismo orden
  $: ribbons = (() => {
    const list = []
    const rightCursor = new Map(rightNodes.map(n => [n.name, n.y]))
    includedDonors.forEach(({ origin }) => {
      const node = leftNodeMap.get(origin)
      const dests = originDests(origin)
      const entries = [...dests.entries()]
        .sort((a, b) => (destRank.get(a[0]) ?? 999) - (destRank.get(b[0]) ?? 999))
      let yLeft = node.y
      entries.forEach(([dest, arr]) => {
        const count = arr.length
        const hSeg  = count * pxPerUnit
        const yRightStart = rightCursor.get(dest)
        rightCursor.set(dest, yRightStart + hSeg)
        list.push({
          key: `${origin}|${dest}`,
          origin, dest, count, players: arr,
          color: node.color,
          y0top: yLeft, y0bot: yLeft + hSeg,
          y1top: yRightStart, y1bot: yRightStart + hSeg,
        })
        yLeft += hSeg
      })
    })
    return list
  })()

  function ribbonPath(x0, y0top, y0bot, x1, y1top, y1bot) {
    const xm = (x0 + x1) / 2
    return `M${x0},${y0top} C${xm},${y0top} ${xm},${y1top} ${x1},${y1top} `
         + `L${x1},${y1bot} C${xm},${y1bot} ${xm},${y0bot} ${x0},${y0bot} Z`
  }

  $: xLeft0  = MARGIN_X
  $: xLeft1  = MARGIN_X + NODE_W
  $: xRight1 = SVG_WIDTH - MARGIN_X
  $: xRight0 = xRight1 - NODE_W

  // selección activa: lo fijado por click, o si no hay nada fijado, la vista previa del hover
  $: effective = selection
    ?? (hoveredSide?.side === 'left'  ? { type: 'donor', name: hoveredSide.name } : null)
    ?? (hoveredSide?.side === 'right' ? { type: 'dest',  name: hoveredSide.name } : null)

  // "eff" se recibe como argumento (en vez de leer `effective` directamente) para que
  // Svelte detecte la dependencia en la propia expresión de la plantilla y repinte la
  // opacidad cada vez que cambia la selección/hover.
  function ribbonOpacity(r, eff) {
    if (!eff) return 0.55
    if (eff.type === 'donor')  return eff.name === r.origin ? 0.8 : 0.07
    if (eff.type === 'dest')   return eff.name === r.dest   ? 0.8 : 0.07
    return 0.55
  }

  function nodeOpacity(side, name, eff) {
    if (!eff) return 1
    if (eff.type === 'donor') {
      if (side === 'left') return eff.name === name ? 1 : 0.35
      return originDests(eff.name)?.has(name) ? 1 : 0.3
    }
    if (eff.type === 'dest') {
      if (side === 'right') return eff.name === name ? 1 : 0.35
      return originDests(name)?.has(eff.name) ? 1 : 0.3
    }
    return 1
  }

  $: detail = (() => {
    if (!effective) return null
    if (effective.type === 'donor') {
      const dests = originDests(effective.name)
      if (!dests) return null
      const groups = [...dests.entries()]
        .map(([dest, arr]) => ({ key: dest, players: arr }))
        .sort((a, b) => b.players.length - a.players.length)
      const total = groups.reduce((s, g) => s + g.players.length, 0)
      return { kind: 'donor', name: effective.name, total, groups, isOthers: effective.name === OTHERS_KEY }
    }
    if (effective.type === 'dest') {
      // Desglose por país de nacimiento real, no solo por los donantes visibles en el diagrama,
      // para que el total siempre coincida con el del Mapa.
      const groups = [...flowsByOrigin.entries()]
        .map(([origin, dests]) => ({ key: origin, players: dests.get(effective.name) ?? [] }))
        .filter(g => g.players.length > 0)
        .sort((a, b) => b.players.length - a.players.length)
      const total = groups.reduce((s, g) => s + g.players.length, 0)
      if (total === 0) return null
      return { kind: 'dest', name: effective.name, total, groups }
    }
    return null
  })()

  function selectDonor(name) {
    selection = (selection?.type === 'donor' && selection.name === name) ? null : { type: 'donor', name }
  }
  function selectDest(name) {
    selection = (selection?.type === 'dest' && selection.name === name) ? null : { type: 'dest', name }
  }
  function resetSelection() {
    selection = null
    hoveredSide = null
  }
</script>

<div class="page">

  <div class="bar filter-bar">
    <span class="hint-text">
      Flujo de jugadores nacidos en un país que representan a otra selección. Toca un país, o cualquiera de sus cintas, para ver su flujo completo. "Otros países" agrupa al resto de “donantes” para que el total de cada selección sea siempre el real.
    </span>
    <div class="controls">
      {#if selection}
        <button class="clear-btn" on:click={resetSelection}>✕ Quitar selección</button>
      {/if}
      <label class="topn-label">
        Top
        <select class="topn-select" bind:value={topN} on:change={resetSelection}>
          {#each [8, 10, 12, 15, 20] as n}
            <option value={n}>{n}</option>
          {/each}
        </select>
        países "donantes"
      </label>
    </div>
  </div>

  {#if loading}
    <div class="empty">Cargando…</div>
  {:else if error}
    <div class="empty error">Error: {error}</div>
  {:else}
    <div class="content">

      <div class="chart-wrap" bind:clientWidth={containerWidth}>
        <svg viewBox="0 0 {SVG_WIDTH} {svgHeight}" width={SVG_WIDTH} height={svgHeight}
          role="img" aria-label="Diagrama de flujo de jugadores nacidos en un país y que juegan en la selección de otro">

          <!-- svelte-ignore a11y-no-static-element-interactions -->
          <!-- svelte-ignore a11y-click-events-have-key-events -->
          <rect x="0" y="0" width={SVG_WIDTH} height={svgHeight} fill="transparent" on:click={resetSelection} />

          {#each ribbons as r (r.key)}
            <!-- svelte-ignore a11y-no-static-element-interactions -->
            <path
              d={ribbonPath(xLeft1, r.y0top, r.y0bot, xRight0, r.y1top, r.y1bot)}
              fill={r.color}
              stroke={strokeFor(r.color)} stroke-width="1"
              opacity={ribbonOpacity(r, effective)}
              class="ribbon" role="button" tabindex="0"
              on:mouseenter={() => hoveredSide = { side: 'left', name: r.origin }}
              on:mouseleave={() => hoveredSide = null}
              on:click={() => selectDonor(r.origin)}
              on:keydown={e => { if (e.key === 'Enter' || e.key === ' ') selectDonor(r.origin) }}
            ><title>{fullLabelFor(r.origin)} → {fullLabelFor(r.dest)}: {r.count} jugador{r.count === 1 ? '' : 'es'}</title></path>
          {/each}

          {#each leftNodes as n (n.name)}
            <!-- svelte-ignore a11y-no-static-element-interactions -->
            <rect x={xLeft0} y={n.y} width={NODE_W} height={n.h} rx="2" fill={n.color}
              stroke={strokeFor(n.color)} stroke-width="1"
              class="node" role="button" tabindex="0"
              opacity={nodeOpacity('left', n.name, effective)}
              on:mouseenter={() => hoveredSide = { side: 'left', name: n.name }}
              on:mouseleave={() => hoveredSide = null}
              on:click={() => selectDonor(n.name)}
              on:keydown={e => { if (e.key === 'Enter' || e.key === ' ') selectDonor(n.name) }}
            ><title>{fullLabelFor(n.name)}: dona {n.total} jugador{n.total === 1 ? '' : 'es'}</title></rect>
            <!-- svelte-ignore a11y-click-events-have-key-events -->
            <!-- svelte-ignore a11y-no-static-element-interactions -->
            <text x={xLeft0 - 9} y={n.y + n.h / 2} text-anchor="end" dominant-baseline="middle"
              class="node-label" style="font-size:{labelFontSize}px"
              on:click={() => selectDonor(n.name)}>
              {shortLabel(n.name)} <tspan class="node-count">- {n.total}</tspan>
              <title>{fullLabelFor(n.name)}: dona {n.total} jugador{n.total === 1 ? '' : 'es'}</title>
            </text>
          {/each}

          {#each rightNodes as n (n.name)}
            <!-- svelte-ignore a11y-no-static-element-interactions -->
            <rect x={xRight0} y={n.y} width={NODE_W} height={n.h} rx="2" fill="#9aa8a6"
              class="node" role="button" tabindex="0"
              opacity={nodeOpacity('right', n.name, effective)}
              on:mouseenter={() => hoveredSide = { side: 'right', name: n.name }}
              on:mouseleave={() => hoveredSide = null}
              on:click={() => selectDest(n.name)}
              on:keydown={e => { if (e.key === 'Enter' || e.key === ' ') selectDest(n.name) }}
            ><title>{fullLabelFor(n.name)}: recibe {n.total} jugador{n.total === 1 ? '' : 'es'}</title></rect>
            <!-- svelte-ignore a11y-click-events-have-key-events -->
            <!-- svelte-ignore a11y-no-static-element-interactions -->
            <text x={xRight1 + 9} y={n.y + n.h / 2} text-anchor="start" dominant-baseline="middle"
              class="node-label" style="font-size:{rightLabelFontSize}px"
              on:click={() => selectDest(n.name)}>
              {shortLabel(n.name)} <tspan class="node-count">- {n.total}</tspan>
              <title>{fullLabelFor(n.name)}: recibe {n.total} jugador{n.total === 1 ? '' : 'es'}</title>
            </text>
          {/each}
        </svg>
      </div>

      <div class="detail-panel" class:has-detail={!!detail}>
        {#if detail}
          <div class="detail-head">
            <div class="detail-top-row">
              <div class="detail-flow">
                {#if flagFor(detail.name)}<img class="flag-img" src={flagFor(detail.name)} alt="" />{/if}
                <span>{fullLabelFor(detail.name)}</span>
              </div>
              {#if selection}<button class="close-btn" on:click={resetSelection}>×</button>{/if}
            </div>
            <span class="detail-count">
              {detail.kind === 'donor' ? '"Dona"' : 'Recibe'} {detail.total} jugador{detail.total === 1 ? '' : 'es'}
              a/de {detail.groups.length} selecci{detail.groups.length === 1 ? 'ón' : 'ones'}
            </span>
          </div>

          {#each detail.groups as g}
            <div class="group-block">
              <div class="group-title">
                {#if flagUrl(g.key)}<img class="flag-img" src={flagUrl(g.key)} alt="" />{/if}
                <span>{fullLabelFor(g.key)}</span>
                <span class="group-count">- {g.players.length}</span>
              </div>
              <ul class="detail-list nested">
                {#each g.players as p}
                  <li class="detail-row">
                    <span class="player-name">
                      {p.player_tm}
                      {#if detail.kind === 'donor' && detail.isOthers}
                        <span class="player-origin">({fullLabelFor(canonOrigin(p.birthplace_country))})</span>
                      {/if}
                    </span>
                    <span class="pos-badge pos-{POS_MAP[p.pos] ?? 'XX'}">{POS_ES[POS_MAP[p.pos]] ?? '—'}</span>
                  </li>
                {/each}
              </ul>
            </div>
          {/each}
        {:else}
          <div class="detail-placeholder">
            Pasa el cursor o toca un país (o cualquiera de sus cintas) para ver el detalle.
          </div>
        {/if}
      </div>

    </div>
  {/if}

</div>

<style>
  .page {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
  }

  .bar {
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.55rem 1.25rem;
  }

  .filter-bar { flex-wrap: wrap; }

  .hint-text {
    font-size: 0.75rem;
    color: var(--text-muted);
    flex: 1;
    min-width: 180px;
  }

  .controls {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    flex-wrap: wrap;
  }

  .clear-btn {
    padding: 0.3rem 0.6rem;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: var(--surface2);
    color: var(--text-muted);
    font-family: inherit;
    font-size: 0.72rem;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    transition: color 0.12s, border-color 0.12s;
  }
  .clear-btn:hover { color: var(--text); border-color: var(--accent-dark); }

  .topn-label {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.78rem;
    color: var(--text-muted);
    white-space: nowrap;
  }

  .topn-select {
    padding: 0.3rem 0.5rem;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: var(--surface2);
    color: var(--text);
    font-family: inherit;
    font-size: 0.82rem;
    font-weight: 600;
    outline: none;
  }
  .topn-select:focus {
    border-color: var(--accent-dark);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 20%, transparent);
  }

  .content {
    flex: 1;
    min-height: 0;
    display: flex;
    overflow: hidden;
  }

  .chart-wrap {
    flex: 1;
    min-width: 0;
    overflow: auto;
    padding: 0.75rem 0;
  }

  svg { display: block; }

  .ribbon { cursor: pointer; transition: opacity 0.15s; touch-action: manipulation; }
  .node   { cursor: pointer; transition: opacity 0.15s; touch-action: manipulation; }
  .node-label { cursor: pointer; touch-action: manipulation; }

  .ribbon:focus, .node:focus { outline: none; }
  .ribbon:focus-visible, .node:focus-visible {
    outline: 2px solid var(--accent-dark);
    outline-offset: 1px;
  }

  .node-label {
    fill: var(--text);
    font-weight: 500;
  }

  .node-count {
    fill: var(--text-muted);
    font-weight: 400;
  }

  .detail-panel {
    width: 220px;
    flex-shrink: 0;
    border-left: 1px solid var(--border);
    background: var(--surface);
    padding: 1rem 1.1rem;
    overflow-y: auto;
  }

  .detail-head {
    padding-bottom: 0.6rem;
    margin-bottom: 0.6rem;
    border-bottom: 1px solid var(--border);
  }

  .detail-top-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.4rem;
  }

  .detail-flow {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    font-weight: 700;
    font-size: 0.88rem;
    color: var(--text);
    flex-wrap: wrap;
  }

  .detail-count {
    display: inline-block;
    margin-top: 0.3rem;
    font-size: 0.72rem;
    color: var(--accent-dark);
    font-weight: 600;
  }

  .close-btn {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 1.15rem;
    line-height: 1;
    padding: 0 0.15rem;
    color: var(--text-muted);
    transition: color 0.1s;
    flex-shrink: 0;
    touch-action: manipulation;
  }
  .close-btn:hover { color: var(--text); }

  .group-block { margin-bottom: 0.7rem; }
  .group-block:last-child { margin-bottom: 0; }

  .group-title {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--text);
    padding-bottom: 0.25rem;
    border-bottom: 1px solid var(--surface2);
    margin-bottom: 0.15rem;
  }

  .group-count { color: var(--accent-dark); font-weight: 600; }

  .detail-list {
    list-style: none;
    display: flex;
    flex-direction: column;
  }

  .detail-list.nested { padding-left: 0.2rem; }

  .detail-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.34rem 0;
    border-bottom: 1px solid var(--surface2);
    font-size: 0.8rem;
  }
  .detail-row:last-child { border-bottom: none; }

  .player-name {
    font-weight: 500;
    color: var(--text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .player-origin {
    font-weight: 400;
    color: var(--text-muted);
    font-size: 0.92em;
  }

  .flag-img {
    width: 16px;
    height: 12px;
    border-radius: 1px;
    border: 0.5px solid rgba(0,0,0,0.12);
    flex-shrink: 0;
  }

  .detail-placeholder {
    font-size: 0.8rem;
    color: var(--text-muted);
    text-align: center;
    padding: 1.5rem 0.5rem;
    line-height: 1.6;
  }

  .pos-badge {
    display: inline-block;
    padding: 0.08rem 0.4rem;
    border-radius: 4px;
    font-size: 0.62rem;
    font-weight: 700;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .pos-GK { background: #fef3c7; color: #92400e; }
  .pos-DF { background: #dbeafe; color: #1e40af; }
  .pos-MF { background: #d1fae5; color: #065f46; }
  .pos-FW { background: #fce7f3; color: #9d174d; }
  .pos-XX { background: #f3f4f6; color: #6b7280; }

  .empty { padding: 3rem; text-align: center; color: var(--text-muted); }
  .error { color: #dc2626; }

  @media (max-width: 640px) {
    .bar { padding: 0.5rem 0.75rem; gap: 0.5rem; }
    .filter-bar { flex-direction: column; align-items: flex-start; gap: 0.5rem; }
    .controls { width: 100%; justify-content: space-between; }
    .content { flex-direction: column; overflow-y: auto; overflow-x: hidden; }
    /* El SVG tiene un ancho mínimo (ver SVG_WIDTH en el script): si no cabe en la
       pantalla, se desliza horizontalmente en vez de encogerse hasta ser ilegible */
    .chart-wrap { padding: 0.5rem 0; overflow-x: auto; overflow-y: visible; -webkit-overflow-scrolling: touch; }

    /* En móvil el diagrama puede ser más alto que la pantalla: el panel de detalle
       se queda "pegado" abajo (sticky) en vez de quedar perdido al final del scroll */
    .detail-panel {
      width: auto;
      border-left: none;
      border-top: 1px solid var(--border);
      border-radius: 12px 12px 0 0;
      max-height: 38vh;
      position: sticky;
      bottom: 0;
      z-index: 5;
      box-shadow: 0 -6px 16px rgba(0,0,0,0.12);
    }
    /* En móvil no hay hover: el panel solo aparece tras tocar un país o una cinta,
       en vez de quedar siempre visible con el texto de "pasa el cursor..." */
    .detail-panel:not(.has-detail) { display: none; }
  }
</style>
