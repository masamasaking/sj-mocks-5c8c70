(function(){
  var KEY = 'gz_gate_v1';
  var HASHES = [
    'd0c58c8247a3925869ff099cdc1119d5faae8645da631139c2184896c667e5fb',
    '8d63089a43a686009bdd687ad423727a4beb7123fcc1c0eee004830d5b38cbee'
  ];
  try { if (localStorage.getItem(KEY) === 'ok') return; } catch(e){ return; }
  document.documentElement.style.visibility = 'hidden';

  function hex(buf){
    var a = new Uint8Array(buf), s = '';
    for (var i = 0; i < a.length; i++) s += a[i].toString(16).padStart(2, '0');
    return s;
  }
  function normalize(v){
    v = (v || '').trim();
    if (/^[\x00-\x7F]+$/.test(v)) v = v.toLowerCase();
    return v;
  }
  function unlock(ov){
    try { localStorage.setItem(KEY, 'ok'); } catch(e){}
    ov.parentNode && ov.parentNode.removeChild(ov);
    document.documentElement.style.visibility = '';
  }
  function show(){
    var ov = document.createElement('div');
    ov.id = 'gz-gate';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99999;visibility:visible;background:#1A1714;color:#F0EEE8;display:flex;align-items:center;justify-content:center;font-family:"Shippori Mincho","Hiragino Mincho ProN",serif;';
    ov.innerHTML =
      '<div style="text-align:center;padding:24px;max-width:340px;width:100%">' +
      '<svg style="width:44px;height:44px;margin-bottom:18px" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="#A98D55" stroke-width="7"/><polygon points="50,18 62,31 38,31" fill="#A98D55"/><polygon points="22,50 35,38 35,62" fill="#A98D55"/><polygon points="78,50 65,38 65,62" fill="#A98D55"/><polygon points="50,82 38,69 62,69" fill="#A98D55"/><rect x="42" y="39" width="16" height="5" fill="#A98D55"/><rect x="42" y="48" width="16" height="5" fill="#A98D55"/><rect x="42" y="57" width="16" height="5" fill="#A98D55"/></svg>' +
      '<div style="font-size:11px;letter-spacing:.34em;color:#A98D55;margin-bottom:8px">GORI SUSHI ・ MOCKUPS</div>' +
      '<div style="font-size:15px;letter-spacing:.2em;margin-bottom:22px">合言葉をどうぞ</div>' +
      '<input id="gz-pw" type="password" autocomplete="off" style="width:100%;box-sizing:border-box;background:transparent;border:1px solid #6d675c;color:#F0EEE8;padding:13px 14px;font-size:16px;text-align:center;letter-spacing:.2em;outline:none;border-radius:0">' +
      '<button id="gz-go" style="width:100%;box-sizing:border-box;margin-top:12px;background:#8E1F2F;color:#F0EEE8;border:none;padding:14px;font-size:13px;letter-spacing:.3em;font-family:inherit;cursor:pointer">開 け る</button>' +
      '<div id="gz-err" style="font-size:11px;color:#c98a94;letter-spacing:.1em;margin-top:12px;min-height:16px"></div>' +
      '</div>';
    document.body.appendChild(ov);
    var pw = ov.querySelector('#gz-pw'), go = ov.querySelector('#gz-go'), err = ov.querySelector('#gz-err');
    function fail(msg){ err.textContent = msg; pw.value = ''; pw.focus(); }
    function attempt(){
      var v = normalize(pw.value);
      if (!v) { pw.focus(); return; }
      if (!(window.crypto && crypto.subtle)) { fail('この環境では開けません（httpsで開いてください）'); return; }
      crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)).then(function(h){
        if (HASHES.indexOf(hex(h)) >= 0) unlock(ov);
        else fail('合言葉が違います');
      });
    }
    go.addEventListener('click', attempt);
    pw.addEventListener('keydown', function(e){ if (e.key === 'Enter') attempt(); });
    pw.focus();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
  else show();
})();
