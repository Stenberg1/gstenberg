/* Fits each Plotly chart to its frame.
   Embedded in the write-up: no title (the caption has it) and no toolbar.
   Opened on its own: title wrapped to the window width. */
(function () {
  var gd = document.querySelector('.plotly-graph-div');
  if (!gd || !gd._fullLayout) return;
  var embedded = window.self !== window.top;
  var title = gd._fullLayout.title.text || '';
  var margin = Object.assign({}, gd._fullLayout.margin);
  var yTitle = gd._fullLayout.yaxis.title.text || '';
  var xTitle = gd._fullLayout.xaxis.title.text || '';
  var notes = (gd.layout.annotations || []).map(function (a) { return a.text; });
  var arrows = (gd.layout.annotations || []).map(function (a) { return a.ax; });
  var years = gd.layout.xaxis.tickvals;
  var everyYear = gd.layout.xaxis.dtick === 1;

  var stacked = gd.data.filter(function (t) { return t.stackgroup; }).map(function (t) { return t.name; });

  // Phones: the legend already names the series and the caption explains the shading, so labels stay short.
  function note(text) {
    if (stacked.indexOf(text) > -1) return '';
    if (text.indexOf('Rolling outages') === 0) return 'Rolling<br>outages';
    if (text.indexOf('Peak ') === 0) return text.replace(' ', '<br>');
    var value = text.match(/ (\+\d+%)$/);
    return value ? value[1] : wrap(text, 18).join('<br>');
  }

  var css = document.createElement('style');
  css.textContent = 'html,body{margin:0;background:#fcfcfb;overflow:hidden}' +
    (embedded ? '.modebar-container{display:none!important}' : '@media(max-width:700px){.modebar-container{display:none!important}}');
  document.head.appendChild(css);

  function wrap(text, chars) {
    var lines = [''];
    text.split(' ').forEach(function (word) {
      var last = lines[lines.length - 1];
      if (last && (last + ' ' + word).length > chars) lines.push(word);
      else lines[lines.length - 1] = last ? last + ' ' + word : word;
    });
    return lines;
  }

  function fit() {
    var small = window.innerWidth < 560;
    var left = small ? Math.min(margin.l, 150) : margin.l;
    var right = small ? Math.min(margin.r, 112) : margin.r;
    var size = small ? 16 : 20;
    var room = window.innerWidth - left - right;
    var lines = wrap(title, Math.floor(room / (size * 0.52)));
    var plotHeight = window.innerHeight - 110;
    var xLines = wrap(xTitle, Math.floor(room / 6.5));
    var titleHeight = 24 + lines.length * size * 1.3;
    var update = {
      autosize: true,
      'font.size': small ? 12 : 14,
      'margin.l': left,
      'margin.r': right,
      'margin.b': small ? (xLines.length > 1 ? Math.max(84, 36 + 16 * xLines.length) : 56) : 70,
      'yaxis.title.text': small ? wrap(yTitle, Math.floor(plotHeight / 8)).join('<br>') : yTitle,
      'xaxis.title.text': small ? xLines.join('<br>') : xTitle,
      'title.text': embedded ? '' : lines.join('<br>'),
      'title.font.size': size,
      'title.yref': 'container',
      'title.y': 1,
      'title.yanchor': 'top',
      'title.pad.t': 24,
      'margin.t': embedded ? 48 : titleHeight + 40
    };
    // Keep the hidden fuel labels from stretching the time axis past the data.
    if (stacked.length) update['xaxis.range'] = [gd.data[0].x[0], gd.data[0].x[gd.data[0].x.length - 1]];
    // Phones: label every other year, so the labels stay upright.
    if (everyYear) { update['xaxis.dtick'] = small ? 2 : 1; update['xaxis.tick0'] = 2019; }
    if (years) update['xaxis.tickvals'] = small ? years.filter(function (y, i) { return i % 2 === 0; }) : years;
    notes.forEach(function (text, i) {
      update['annotations[' + i + '].text'] = small ? note(text) : text;
      if (text.indexOf('Peak ') === 0) update['annotations[' + i + '].ax'] = small ? -32 : arrows[i];
    });
    window.Plotly.relayout(gd, update).then(function () {
      var legend = gd._fullLayout.legend;
      if (!embedded && legend && legend._height) {
        window.Plotly.relayout(gd, 'margin.t', titleHeight + legend._height + 16);
      }
      // A legend that wraps needs more room, or it covers the top of the lines.
      if (embedded && small && legend && legend._height > 30) {
        window.Plotly.relayout(gd, 'margin.t', legend._height + 24);
      }
    });
  }

  var timer;
  window.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(fit, 120); });
  fit();
})();
