/* Makes room for each Plotly chart on a phone. Loaded before the chart is drawn.
   Wider frames keep the layout saved in the chart file. */
(function () {
  var draw = window.Plotly.newPlot;

  function copy(x) { return JSON.parse(JSON.stringify(x)); }
  function isPhone() { return window.innerWidth < 560; }

  function phoneLayout(saved) {
    var l = copy(saved);
    if (l.coloraxis) {
      // Maps: the color scale goes under the map, so the map gets the full width.
      l.margin = { l: 4, r: 4, t: 4, b: 52 };
      Object.assign(l.coloraxis.colorbar, {
        orientation: 'h', x: 0.5, xanchor: 'center', y: 0, yanchor: 'top', len: 0.92, nticks: 5
      });
    } else if (l.xaxis2) {
      // Two bar charts side by side: stack them, so the bar labels stay readable.
      l.xaxis.domain = [0, 1];
      l.xaxis2.domain = [0, 1];
      l.yaxis.domain = [0.6, 1];
      l.yaxis2.domain = [0, 0.4];
      l.annotations[0].x = 0.5;
      l.annotations[1].x = 0.5;
      l.annotations[1].y = 0.42;
      l.annotations[2].y = -0.14;
      l.margin = { l: 40, r: 10, t: 40, b: 70 };
    } else {
      l.xaxis = Object.assign({}, l.xaxis, { tickangle: 0 });
      if (l.barmode === 'group') l.xaxis.nticks = 4;
      if (l.xaxis.tickprefix === '$') l.xaxis.tickformat = '~s';  // $50k, not $50,000
      (l.annotations || []).forEach(function (note) {
        if (note.text.indexOf('2020:') !== 0) return;
        note.text = '2020: care use<br>fell during<br>COVID-19';
        note.ax = 28;
        note.ay = 62;
        Object.assign(l.xaxis, { dtick: 5, tick0: 2014 });
        l.margin.r = 56;
      });
    }
    return l;
  }

  window.Plotly.newPlot = function (div, data, layout, config) {
    var saved = copy(layout);
    var phone = isPhone();
    return draw(div, data, phone ? phoneLayout(saved) : layout, config).then(function (gd) {
      // Turning the phone sideways switches between the two layouts.
      window.addEventListener('resize', function () {
        if (isPhone() === phone) return;
        phone = !phone;
        draw(gd, gd.data, phone ? phoneLayout(saved) : copy(saved), config);
      });
      return gd;
    });
  };
})();
