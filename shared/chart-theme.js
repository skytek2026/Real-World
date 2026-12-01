/* ---------------------------------------------------------------------------
   Skytek DS · skytekChartTheme (Domain primitives › Data visualisation)
   One Highcharts theme for every Real World page. Token values are resolved
   (product pages do not load the token stylesheet); they match the Skytek
   Design System's chart, type and text tokens with the product's azure accent.
   Load AFTER highcharts.js; the theme is applied straight away:
     <script src="https://cdn.jsdelivr.net/npm/highcharts@11.4.8/highcharts.js"></script>
     <script src="shared/chart-theme.js"></script>
   Charts never set colours, fonts or axis colours themselves:
     SkytekChartTheme.tokens['text-primary']   a token value
     SkytekChartTheme.colour(i)                series i → chart-cat-(i+1)
   --------------------------------------------------------------------------- */
(function () {
  if (window.SkytekChartTheme) return;
  const TOK = Object.freeze({
    'chart-cat-1':'#1485c5', 'chart-cat-2':'#d97706', 'chart-cat-3':'#16a34a', 'chart-cat-4':'#9333ea',
    'chart-cat-5':'#db2777', 'chart-cat-6':'#0891b2', 'chart-cat-7':'#65a30d', 'chart-cat-8':'#475569',
    'font-sans':'Inter, system-ui, sans-serif', 'font-mono':"'JetBrains Mono', ui-monospace, monospace",
    'text-primary':'#111827', 'text-secondary':'#4b5563', 'text-inverse':'#ffffff', 'bg-inverse':'#111827',
    'chart-axis':'#9ca3af', 'chart-axis-label':'#6b7280', 'chart-grid':'#eceef2',
  });
  const theme = {
    colors: [1, 2, 3, 4, 5, 6, 7, 8].map(i => TOK['chart-cat-' + i]),
    chart: { backgroundColor:'transparent', style:{ fontFamily:TOK['font-sans'] } },
    title: { style:{ fontSize:'14px', fontWeight:'600', color:TOK['text-primary'] } },
    xAxis: { lineColor:'transparent', tickColor:TOK['chart-axis'], labels:{ style:{ color:TOK['chart-axis-label'], fontFamily:TOK['font-mono'], fontSize:'11px' } } },
    yAxis: { gridLineColor:TOK['chart-grid'], lineColor:TOK['chart-axis'], labels:{ style:{ color:TOK['chart-axis-label'], fontFamily:TOK['font-mono'], fontSize:'11px' } } },
    legend: { itemStyle:{ fontSize:'12px', color:TOK['text-secondary'] } },
    tooltip: { backgroundColor:TOK['bg-inverse'], borderWidth:0, borderRadius:6, shadow:false, style:{ color:TOK['text-inverse'], fontSize:'12px' } },
    plotOptions: { series:{ animation:{ duration:200 }, marker:{ radius:3 } } },
    credits: { enabled:false },
  };
  const api = {
    tokens: TOK,
    theme,
    colour: i => theme.colors[((i % 8) + 8) % 8],
    apply() { if (window.Highcharts) window.Highcharts.setOptions(theme); return !!window.Highcharts; },
  };
  window.SkytekChartTheme = api;
  window.skytekChartTheme = theme;            // the name the design-system docs use
  api.apply();
})();
