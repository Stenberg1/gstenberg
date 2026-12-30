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

  var stacked = gd.data.filter(function (t) { return t.stackgroup; }).map(function (t) { return t.name; });

  // Phones: the legend already names the series, so labels keep only the number.
  function note(text) {
    if (stacked.indexOf(text) > -1) return '';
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
    var titleHeight = 24 + lines.length * size * 1.3;
    var update = {
      autosize: true,
      'font.size': small ? 12 : 14,
      'margin.l': left,
      'margin.r': right,
      'margin.b': small ? (xTitle.length * 6.5 > room ? 84 : 56) : 70,
      'yaxis.title.text': small ? wrap(yTitle, Math.floor(plotHeight / 8)).join('<br>') : yTitle,
      'xaxis.title.text': small ? wrap(xTitle, Math.floor(room / 6.5)).join('<br>') : xTitle,
      'title.text': embedded ? '' : lines.join('<br>'),
      'title.font.size': size,
      'title.yref': 'container',
      'title.y': 1,
      'title.yanchor': 'top',
      'title.pad.t': 24,
      'margin.t': embedded ? 48 : titleHeight + 40
    };
    notes.forEach(function (text, i) {
      update['annotations[' + i + '].text'] = small ? note(text) : text;
    });
    window.Plotly.relayout(gd, update).then(function () {
      var legend = gd._fullLayout.legend;
      if (!embedded && legend && legend._height) {
        window.Plotly.relayout(gd, 'margin.t', titleHeight + legend._height + 16);
      }
    });
  }

  var timer;
  window.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(fit, 120); });
  fit();
})();
