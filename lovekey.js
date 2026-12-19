// Lovekey键盘 1.9.5 — Surge 会员解锁 v5
// 诊断版：给账号响应加 X-Lovekey-Rewrite 头 + 入口日志，方便确认脚本有没有跑
(function () {
  var VER = 'v6c';
  var now = 4102444800; // 2100-01-01

  function log(s) { try { console.log(s); } catch (e) {} }

  function norm(k) { return String(k).toLowerCase().replace(/[_\-\s]/g, ''); }

  var FLAG_VALUE = { membervip: '2', perpetualvip: '1', ismustvipkeyboard: '1', isemotionconsulted: '1', isuserassistant: '1' };
  var BOOL_TRUE = ['isvip','isvipuser','isvipmember','ismember','hasvip','vipflag','vipstatus','issubscribe','issubscribed','isperpetualvip','ispermanentvip','isvipactive','isactivevip','vipactive','isformal'];
  var EXPIRE = ['vipexpiredat','uservipexpiredat','vipexpireat','vipexpiretime','vipexpiredtime','memberexpiredat','hyexpiredat','vipendat','vipendoftime','activityendat'];
  var COUNT = ['freesearchtime','searchtimes','restricttimes','restrictimes','imganalysisremaintimes','freetimes','remaintimes','hyexpiredday','times','ai','trytimes','remaincount','freecount'];

  function fixValue(nk, v) {
    if (nk === 'membervip') return '2';
    if (FLAG_VALUE.hasOwnProperty(nk)) {
      if (typeof v === 'boolean') return true;
      if (typeof v === 'number') return 1;
      if (typeof v === 'string') return FLAG_VALUE[nk];
      if (v === null) return FLAG_VALUE[nk];
      return v;
    }
    if (BOOL_TRUE.indexOf(nk) >= 0) {
      if (typeof v === 'boolean') return true;
      if (typeof v === 'number') return 1;
      if (typeof v === 'string') return '1';
      return v;
    }
    if (EXPIRE.indexOf(nk) >= 0) {
      if (v === null || v === undefined) return '2099-12-31 23:59:59';
      if (typeof v === 'number') return v > 1e11 ? now * 1000 : now;
      if (typeof v === 'string') return '2099-12-31 23:59:59';
      return v;
    }
    if (COUNT.indexOf(nk) >= 0) {
      if (typeof v === 'number') return 999999;
      if (typeof v === 'string') return '999999';
      return v;
    }
    return v;
  }

  function walk(o, depth) {
    if (depth > 12 || !o || typeof o !== 'object') return o;
    if (Object.prototype.toString.call(o) === '[object Array]') {
      for (var i = 0; i < o.length; i++) o[i] = walk(o[i], depth + 1);
      return o;
    }
    var keys = Object.keys(o);
    for (var j = 0; j < keys.length; j++) {
      var k = keys[j], v = o[k], nk = norm(k);
      if (nk === 'banners' && Object.prototype.toString.call(v) === '[object Array]') { o[k] = []; continue; }
      var nv = fixValue(nk, v);
      if (nv !== v) { o[k] = nv; continue; }
      if (v && typeof v === 'object') o[k] = walk(v, depth + 1);
    }
    return o;
  }

  try {
    var hasResp = (typeof $response !== 'undefined') && $response !== null;
    var url = (typeof $request !== 'undefined' && $request && $request.url) ? $request.url : '(no url)';
    log('[Lovekey] ' + VER + ' entered, isResponse=' + hasResp + ', url=' + url);

    if (hasResp && typeof $response.body !== 'undefined') {
      var body = $response.body;
      var out = body;
      try {
        var obj = JSON.parse(body);
        var before = (obj && obj.data) ? obj.data.member_vip : '(no data)';
        obj = walk(obj, 0);
        out = JSON.stringify(obj);
        log('[Lovekey] ' + VER + ' account response rewritten: ' + url +
            ' member_vip=' + (obj && obj.data ? JSON.stringify(obj.data.member_vip) : 'n/a'));
        try {
          var hasField = obj && obj.data && Object.prototype.hasOwnProperty.call(obj.data, 'member_vip');
          if (typeof $notification !== 'undefined' && hasField && (before === 0 || before === '0' || before === null)) {
            $notification.post('Lovekey', '脚本已生效', 'member_vip ' + before + ' -> ' + obj.data.member_vip);
          }
        } catch (ne) {}
      } catch (pe) {
        log('[Lovekey] ' + VER + ' JSON parse error: ' + pe);
      }
      var h = $response.headers || {};
      var hk = Object.keys(h);
      for (var x = 0; x < hk.length; x++) { if (String(hk[x]).toLowerCase() === 'content-length') { delete h[hk[x]]; } }
      h['X-Lovekey-Rewrite'] = VER;
      $done({ headers: h, body: out });
    } else if (typeof $request !== 'undefined' && $request !== null) {
      if ($request.body) {
        var req = JSON.parse($request.body);
        req = walk(req, 0);
        log('[Lovekey] ' + VER + ' chat request rewritten: ' + url);
        $done({ body: JSON.stringify(req) });
      } else {
        $done({});
      }
    } else {
      $done({});
    }
  } catch (e) {
    log('[Lovekey] ' + VER + ' error: ' + e);
    $done({});
  }
})();
