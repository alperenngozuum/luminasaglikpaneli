/**
 * Lumina Sağlık Paneli - İnteraktif SVG Grafik Motoru
 */
window.LuminaCharts = (function () {
  function esc(s) {
    return LuminaUI.esc(s);
  }

  function smoothPath(points) {
    if (!points.length) return '';
    if (points.length === 1) return 'M ' + points[0].x + ' ' + points[0].y;
    let d = 'M ' + points[0].x.toFixed(1) + ' ' + points[0].y.toFixed(1);
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? i : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      d += ' C ' + cp1x.toFixed(1) + ' ' + cp1y.toFixed(1) + ', ' + cp2x.toFixed(1) + ' ' + cp2y.toFixed(1) + ', ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
    }
    return d;
  }

  /**
   * Hasta Aktivitesi Çubuk / Çizgi Grafiği
   */
  function renderActivityChart(container, rows, mode) {
    if (!container) return;
    const W = 520;
    const H = 188;
    const padL = 32;
    const padR = 14;
    const padT = 22;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const values = rows.map(function (r) { return mode === 'new' ? r.newPatients : r.visits; });
    const maxVal = Math.max(10, Math.ceil(Math.max.apply(null, values) * 1.18 / 2) * 2);
    const steps = 4;

    let gridSvg = '';
    for (let i = 0; i <= steps; i++) {
      const val = Math.round((maxVal / steps) * i);
      const y = padT + plotH - (val / maxVal) * plotH;
      gridSvg += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#e2e8f0" stroke-dasharray="3 3" stroke-width="1"/>';
      gridSvg += '<text x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#94a3b8" font-weight="500">' + val + '</text>';
    }

    const colW = plotW / rows.length;
    const barW = Math.min(34, colW * 0.56);
    let seriesSvg = '';

    if (mode === 'line') {
      const pts = rows.map(function (r, idx) {
        const v = r.visits;
        return {
          x: padL + colW * idx + colW / 2,
          y: padT + plotH - (v / maxVal) * plotH,
          row: r,
          val: v
        };
      });
      const lineD = smoothPath(pts);
      const areaD = lineD + ' L ' + pts[pts.length - 1].x.toFixed(1) + ' ' + (padT + plotH) + ' L ' + pts[0].x.toFixed(1) + ' ' + (padT + plotH) + ' Z';
      seriesSvg += '<path d="' + areaD + '" fill="url(#actAreaGrad)" opacity="0.55"/>';
      seriesSvg += '<path d="' + lineD + '" fill="none" stroke="url(#actBarGrad)" stroke-width="3.2" stroke-linecap="round"/>';
      pts.forEach(function (pt, idx) {
        seriesSvg += '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="5" fill="#ffffff" stroke="#2f7cf6" stroke-width="2.5"/>';
        seriesSvg += '<text x="' + pt.x.toFixed(1) + '" y="' + (pt.y - 10).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">' + pt.val + '</text>';
        seriesSvg += '<text x="' + pt.x.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" font-weight="600" fill="#64748b">' + esc(pt.row.label) + '</text>';
        seriesSvg += '<rect class="chart-hit" data-idx="' + idx + '" x="' + (padL + colW * idx).toFixed(1) + '" y="' + padT + '" width="' + colW.toFixed(1) + '" height="' + plotH + '" fill="transparent" style="cursor:pointer"/>';
      });
    } else {
      rows.forEach(function (r, idx) {
        const val = mode === 'new' ? r.newPatients : r.visits;
        const barH = Math.max(8, (val / maxVal) * plotH);
        const cx = padL + colW * idx + colW / 2;
        const x = cx - barW / 2;
        const y = padT + plotH - barH;
        seriesSvg += '<rect class="chart-bar" data-idx="' + idx + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + barH.toFixed(1) + '" rx="7" fill="url(#actBarGrad)" style="cursor:pointer; transition: opacity 0.15s ease;"/>';
        seriesSvg += '<text x="' + cx.toFixed(1) + '" y="' + (y - 7).toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">' + val + '</text>';
        seriesSvg += '<text x="' + cx.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" font-weight="600" fill="#64748b">' + esc(r.label) + '</text>';
      });
    }

    container.innerHTML =
      '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" preserveAspectRatio="xMidYMid meet">' +
      '  <defs>' +
      '    <linearGradient id="actBarGrad" x1="0" y1="0" x2="0" y2="1">' +
      '      <stop offset="0%" stop-color="#3cd7c2"/>' +
      '      <stop offset="100%" stop-color="#2f7cf6"/>' +
      '    </linearGradient>' +
      '    <linearGradient id="actAreaGrad" x1="0" y1="0" x2="0" y2="1">' +
      '      <stop offset="0%" stop-color="#3cd7c2" stop-opacity="0.45"/>' +
      '      <stop offset="100%" stop-color="#2f7cf6" stop-opacity="0.02"/>' +
      '    </linearGradient>' +
      '  </defs>' +
      gridSvg +
      seriesSvg +
      '</svg>' +
      '<div class="chart-tooltip hidden"></div>';

    const tooltip = container.querySelector('.chart-tooltip');
    const targets = container.querySelectorAll('.chart-bar, .chart-hit');
    targets.forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        const idx = Number(el.getAttribute('data-idx'));
        const row = rows[idx];
        if (!row) return;
        const rect = container.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        const left = elRect.left - rect.left + elRect.width / 2;
        const top = Math.max(46, elRect.top - rect.top);
        tooltip.innerHTML =
          '<div class="chart-tooltip-title">' + esc(row.label) + ' Günü Özeti</div>' +
          '<div class="chart-tooltip-row"><span class="chart-tooltip-dot" style="background:#3cd7c2"></span>Toplam Ziyaret: <b>' + row.visits + '</b></div>' +
          '<div class="chart-tooltip-row"><span class="chart-tooltip-dot" style="background:#2f7cf6"></span>Yeni Hasta: <b>' + row.newPatients + '</b></div>';
        tooltip.style.left = left + 'px';
        tooltip.style.top = top + 'px';
        tooltip.classList.remove('hidden');
        if (el.classList.contains('chart-bar')) el.style.opacity = '0.82';
      });
      el.addEventListener('mouseleave', function () {
        tooltip.classList.add('hidden');
        if (el.classList.contains('chart-bar')) el.style.opacity = '1';
      });
    });
  }

  /**
   * Hasta Vital Eğilimleri Çift Eğri Alan Grafiği
   */
  function renderVitalAreaChart(container, rows, metricPair) {
    if (!container) return;
    const W = 520;
    const H = 188;
    const padL = 34;
    const padR = 26;
    const padT = 22;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const isAlt = metricPair === 'spo2_glucose';
    const series1 = rows.map(function (r) { return isAlt ? r.glucose : r.sys; });
    const series2 = rows.map(function (r) { return isAlt ? r.spo2 : r.hr; });
    const label1 = isAlt ? 'Glukoz' : 'Tansiyon';
    const unit1 = isAlt ? 'mg/dL' : 'mmHg';
    const label2 = isAlt ? 'SpO2' : 'Nabız';
    const unit2 = isAlt ? '%' : 'bpm';

    const minV = isAlt ? 70 : 50;
    const maxV = isAlt ? 120 : 150;

    let gridSvg = '';
    const ticks = isAlt ? [70, 85, 100, 120] : [50, 75, 100, 125, 150];
    ticks.forEach(function (tv) {
      const y = padT + plotH - ((tv - minV) / (maxV - minV)) * plotH;
      gridSvg += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#e2e8f0" stroke-dasharray="3 3" stroke-width="1"/>';
      gridSvg += '<text x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="10.5" fill="#94a3b8" font-weight="500">' + tv + '</text>';
    });

    const stepX = plotW / (rows.length - 1);
    const pts1 = rows.map(function (r, i) {
      const v = series1[i];
      return { x: padL + i * stepX, y: padT + plotH - ((v - minV) / (maxV - minV)) * plotH, val: v, row: r };
    });
    const pts2 = rows.map(function (r, i) {
      const v = series2[i];
      return { x: padL + i * stepX, y: padT + plotH - ((v - minV) / (maxV - minV)) * plotH, val: v, row: r };
    });

    const path1 = smoothPath(pts1);
    const area1 = path1 + ' L ' + pts1[pts1.length - 1].x.toFixed(1) + ' ' + (padT + plotH) + ' L ' + pts1[0].x.toFixed(1) + ' ' + (padT + plotH) + ' Z';
    const path2 = smoothPath(pts2);
    const area2 = path2 + ' L ' + pts2[pts2.length - 1].x.toFixed(1) + ' ' + (padT + plotH) + ' L ' + pts2[0].x.toFixed(1) + ' ' + (padT + plotH) + ' Z';

    const defaultIdx = Math.floor(rows.length / 2);
    let xLabelsSvg = '';
    let hitRectsSvg = '';
    rows.forEach(function (r, i) {
      const x = padL + i * stepX;
      xLabelsSvg += '<text x="' + x.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" font-weight="600" fill="#64748b">' + esc(r.day) + '</text>';
      hitRectsSvg += '<rect class="vital-hit" data-idx="' + i + '" x="' + (x - stepX / 2).toFixed(1) + '" y="' + padT + '" width="' + stepX.toFixed(1) + '" height="' + plotH + '" fill="transparent" style="cursor:pointer"/>';
    });

    container.innerHTML =
      '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" preserveAspectRatio="xMidYMid meet">' +
      '  <defs>' +
      '    <linearGradient id="vitalBlueArea" x1="0" y1="0" x2="0" y2="1">' +
      '      <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.34"/>' +
      '      <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.02"/>' +
      '    </linearGradient>' +
      '    <linearGradient id="vitalTealArea" x1="0" y1="0" x2="0" y2="1">' +
      '      <stop offset="0%" stop-color="#20c9b0" stop-opacity="0.36"/>' +
      '      <stop offset="100%" stop-color="#20c9b0" stop-opacity="0.02"/>' +
      '    </linearGradient>' +
      '  </defs>' +
      gridSvg +
      '<path d="' + area1 + '" fill="url(#vitalBlueArea)"/>' +
      '<path d="' + area2 + '" fill="url(#vitalTealArea)"/>' +
      '<path d="' + path1 + '" fill="none" stroke="#3b82f6" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="' + path2 + '" fill="none" stroke="#14b8a6" stroke-width="2.6" stroke-linecap="round"/>' +
      '<line id="vital-guide" x1="' + pts1[defaultIdx].x.toFixed(1) + '" y1="' + padT + '" x2="' + pts1[defaultIdx].x.toFixed(1) + '" y2="' + (padT + plotH) + '" stroke="#94a3b8" stroke-dasharray="3 3" stroke-width="1"/>' +
      '<circle id="vital-dot-1" cx="' + pts1[defaultIdx].x.toFixed(1) + '" cy="' + pts1[defaultIdx].y.toFixed(1) + '" r="4.8" fill="#ffffff" stroke="#3b82f6" stroke-width="2.6"/>' +
      '<circle id="vital-dot-2" cx="' + pts2[defaultIdx].x.toFixed(1) + '" cy="' + pts2[defaultIdx].y.toFixed(1) + '" r="4.8" fill="#ffffff" stroke="#14b8a6" stroke-width="2.6"/>' +
      xLabelsSvg +
      hitRectsSvg +
      '</svg>' +
      '<div class="chart-tooltip"></div>';

    const tooltip = container.querySelector('.chart-tooltip');
    const guide = container.querySelector('#vital-guide');
    const dot1 = container.querySelector('#vital-dot-1');
    const dot2 = container.querySelector('#vital-dot-2');

    function setAnchor(idx) {
      const p1 = pts1[idx];
      const p2 = pts2[idx];
      if (!p1 || !p2) return;
      guide.setAttribute('x1', p1.x.toFixed(1));
      guide.setAttribute('x2', p1.x.toFixed(1));
      dot1.setAttribute('cx', p1.x.toFixed(1));
      dot1.setAttribute('cy', p1.y.toFixed(1));
      dot2.setAttribute('cx', p2.x.toFixed(1));
      dot2.setAttribute('cy', p2.y.toFixed(1));

      const leftPct = (p1.x / W) * 100;
      const topPct = (Math.min(p1.y, p2.y) / H) * 100;
      tooltip.innerHTML =
        '<div class="chart-tooltip-row"><span class="chart-tooltip-dot" style="background:#60a5fa"></span>' + esc(label1) + ': <b>' + p1.val + ' ' + unit1 + '</b></div>' +
        '<div class="chart-tooltip-row"><span class="chart-tooltip-dot" style="background:#2dd4bf"></span>' + esc(label2) + ': <b>' + p2.val + ' ' + unit2 + '</b></div>';
      const shiftX = leftPct > 65 ? '-85%' : leftPct < 35 ? '-15%' : '-50%';
      tooltip.style.transform = 'translate(' + shiftX + ', -115%)';
      tooltip.style.left = Math.min(90, Math.max(10, leftPct)) + '%';
      tooltip.style.top = Math.max(26, topPct) + '%';
      tooltip.classList.remove('hidden');
    }

    setAnchor(defaultIdx);

    container.querySelectorAll('.vital-hit').forEach(function (hit) {
      hit.addEventListener('mouseenter', function () {
        setAnchor(Number(hit.getAttribute('data-idx')));
      });
    });
  }

  /**
   * Klinik Dağılımı / Tahsilat Halka Grafiği
   */
  function renderDonutChart(container, segments, centerTitle, centerSub) {
    if (!container) return;
    const total = segments.reduce(function (acc, s) { return acc + s.value; }, 0) || 1;
    const radius = 56;
    const circ = 2 * Math.PI * radius;
    let offset = 0;

    let arcs = '';
    segments.forEach(function (seg) {
      const dash = (seg.value / total) * circ;
      arcs +=
        '<circle cx="80" cy="80" r="' + radius + '" fill="none" stroke="' + esc(seg.color) + '" stroke-width="16" ' +
        'stroke-dasharray="' + dash.toFixed(2) + ' ' + circ.toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" ' +
        'transform="rotate(-90 80 80)" stroke-linecap="butt"/>';
      offset += dash;
    });

    let legend = '<div style="display:flex; flex-direction:column; gap:8px; flex:1;">';
    segments.forEach(function (seg) {
      const pct = Math.round((seg.value / total) * 100);
      legend +=
        '<div class="flex-between text-sm">' +
        '  <span class="flex-center"><span style="width:10px;height:10px;border-radius:3px;background:' + esc(seg.color) + ';display:inline-block"></span>' + esc(seg.label) + '</span>' +
        '  <span class="fw-700">' + seg.value + ' <span class="text-muted text-xs">(' + pct + '%)</span></span>' +
        '</div>';
    });
    legend += '</div>';

    container.innerHTML =
      '<div style="display:flex; align-items:center; gap:24px; flex-wrap:wrap;">' +
      '  <svg width="160" height="160" viewBox="0 0 160 160" style="flex-shrink:0;">' +
      '    <circle cx="80" cy="80" r="' + radius + '" fill="none" stroke="#f1f5f9" stroke-width="16"/>' +
      arcs +
      '    <text x="80" y="76" text-anchor="middle" font-size="20" font-weight="800" fill="#0f172a">' + esc(centerTitle) + '</text>' +
      '    <text x="80" y="95" text-anchor="middle" font-size="11" font-weight="600" fill="#64748b">' + esc(centerSub) + '</text>' +
      '  </svg>' +
      legend +
      '</div>';
  }

  return {
    renderActivityChart: renderActivityChart,
    renderVitalAreaChart: renderVitalAreaChart,
    renderDonutChart: renderDonutChart
  };
})();
