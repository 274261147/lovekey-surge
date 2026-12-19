// Lovekey键盘 1.9.5 — 会员字段改写（Surge / Loon / Quantumult X 通用）
// 账号响应：把会员字段改成已开通；聊天请求：把额度/会员标记补满；顺手清掉推广 banner。
(function () {
  var now = 4102444800; // 2100-01-01

  function norm(k) {
    return String(k).toLowerCase().replace(/[_\-\s]/g, '');
  }

  var FLAG_VALUE = {
    membervip: '1',
    perpetualvip: '1',
    ismustvipkeyboard: '1',
    isemotionconsulted: '1',
    isuserassistant: '1'
  };

  var BOOL_TRUE = [
    'isvip', 'isvipuser', 'isvipmember', 'ismember', 'hasvip', 'vipflag',
    'vipstatus', 'issubscribe', 'issubscribed', 'isperpetualvip', 'ispermanentvip',
    'isvipactive', 'isactivevip', 'vipactive', 'isformal'
  ];

  var EXPIRE = [
    'vipexpiredat', 'uservipexpiredat', 'vipexpireat', 'vipexpiretime',
    'vipexpiredtime', 'memberexpiredat', 'hyexpiredat', 'vipendat', 'vipendoftime',
    'activityendat'
  ];

  var COUNT = [
    'freesearchtime', 'searchtimes', 'restricttimes', 'restrictimes', 'imganalysisremaintimes',
    'freetimes', 'remaintimes', 'hyexpiredday', 'times', 'ai', 'trytimes',
    'remaincount', 'freecount'
  ];

  function fixValue(nk, v) {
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
      for (var i = 0; i < o.length; i++) {
        o[i] = walk(o[i], depth + 1);
      }
      return o;
    }
    var keys = Object.keys(o);
    for (var j = 0; j < keys.length; j++) {
      var k = keys[j];
      var v = o[k];
      var nk = norm(k);
      if (nk === 'banners' && Object.prototype.toString.call(v) === '[object Array]') {
        o[k] = [];
        continue;
      }
      var nv = fixValue(nk, v);
      if (nv !== v) {
        o[k] = nv;
        continue;
      }
      if (v && typeof v === 'object') {
        o[k] = walk(v, depth + 1);
      }
    }
    return o;
  }

  try {
    var isResponse = (typeof $response !== 'undefined') && $response !== null &&
      typeof $response.body !== 'undefined';

    if (isResponse) {
      var obj = JSON.parse($response.body);
      obj = walk(obj, 0);
      console.log('[Lovekey] account response rewritten: ' + ($request && $request.url));
      $done({ body: JSON.stringify(obj) });
    } else if (typeof $request !== 'undefined' && $request !== null) {
      if ($request.body) {
        var req = JSON.parse($request.body);
        req = walk(req, 0);
        console.log('[Lovekey] chat request rewritten: ' + $request.url);
        $done({ body: JSON.stringify(req) });
      } else {
        $done({});
      }
    } else {
      $done({});
    }
  } catch (e) {
    $done({});
  }
})();
