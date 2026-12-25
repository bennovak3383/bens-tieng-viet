# small bridge to the Playwright for Node that is already installed (see pw.cjs). Only what the older tests use.
import json, os, re, subprocess, base64
class Error(Exception):
    def __init__(s, message='', name='Error', stack=''): super().__init__(message); s.message = message; s.name = name; s.stack = stack
class TimeoutError(Error): pass
PROPS = {'Locator': {'first', 'last', 'page'}, 'Page': {'url', 'keyboard', 'mouse', 'context', 'main_frame', 'frames', 'request', 'viewport_size', 'touchscreen', 'clock'}, 'Response': {'status', 'url', 'ok', 'request', 'headers', 'status_text'}, 'APIResponse': {'status', 'url', 'ok', 'headers', 'status_text'},
         'Request': {'url', 'method', 'post_data', 'headers', 'resource_type', 'frame', 'failure'}, 'ConsoleMessage': {'type', 'text', 'location', 'args'}, 'Dialog': {'message', 'type', 'default_value'}, 'Route': {'request'}, 'BrowserContext': {'pages', 'request', 'browser', 'clock'}, 'Browser': {'contexts', 'version'}, 'Frame': {'url', 'name'}, 'Download': {'url', 'suggested_filename'}, 'pw': {'chromium', 'firefox', 'webkit'}}
camel = lambda n: re.sub(r'_([a-z])', lambda m: m.group(1).upper(), n)
class Conn:
    def __init__(s):
        s.p = subprocess.Popen(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pw.cjs')], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, encoding='utf8', bufsize=1); s.n = 0; s.res = {}; s.h = {}
    def enc(s, v):
        if isinstance(v, Obj): return {'$o': v._id}
        if isinstance(v, re.Pattern): return {'$re': v.pattern, 'f': 'i' if v.flags & re.I else ''}
        if isinstance(v, (bytes, bytearray)): return {'$b': base64.b64encode(v).decode()}
        if isinstance(v, (list, tuple)): return [s.enc(x) for x in v]
        if isinstance(v, dict): return {k: s.enc(x) for k, x in v.items()}
        return v if v is None or isinstance(v, (str, int, float, bool)) else str(v)
    def dec(s, v):
        if isinstance(v, list): return [s.dec(x) for x in v]
        if isinstance(v, dict):
            if '$o' in v: return Obj(s, v['$o'], v['t'])
            if '$b' in v: return base64.b64decode(v['$b'])
            if '$e' in v: return Error(v['$e'], v.get('n', 'Error'), v.get('s', ''))
            return {k: s.dec(x) for k, x in v.items()}
        return v
    def call(s, o, m, a=(), k=None, prop=False, h=None):
        s.n += 1; i = s.n; d = {'id': i, 'o': o, 'm': m, 'a': [s.enc(x) for x in a], 'k': {camel(x): s.enc(y) for x, y in (k or {}).items() if y is not None}, 'p': prop}
        if h is not None: s.h[i] = h; d['h'] = i
        s.p.stdin.write(json.dumps(d, ensure_ascii=False) + '\n'); s.p.stdin.flush(); r = None
        while r is None:
            if i in s.res: r = s.res.pop(i); break
            line = s.p.stdout.readline()
            if not line: raise Error('the browser helper ended')
            x = json.loads(line)
            if 'ev' in x:
                f = s.h.get(x['ev'])
                if f: f(s.dec(x['v']))
            elif x['id'] == i: r = x
            else: s.res[x['id']] = x
        if 'e' in r: raise (TimeoutError if 'imeout' in r['e'] else Error)(r['e'])
        return s.dec(r.get('v'))
class Obj:
    def __init__(s, c, i, t): s.__dict__.update(_c=c, _id=i, _t=t)
    def __repr__(s): return '<%s>' % s._t
    def __eq__(s, o): return isinstance(o, Obj) and o._id == s._id
    def __hash__(s): return hash(str(s._id))
    def __getattr__(s, n):
        if n.startswith('__'): raise AttributeError(n)
        if n in PROPS.get(s._t, ()): return s._c.call(s._id, camel(n), prop=True)
        def f(*a, **k):
            if n in ('on', 'once', 'route'): return s._c.call(s._id, n, a[:1], h=a[1] if len(a) > 1 else k.get('handler'))
            return s._c.call(s._id, camel(n), a, k)
        return f
class sync_playwright:
    def __enter__(s): s.c = Conn(); return Obj(s.c, 'pw', 'pw')
    def start(s): return s.__enter__()
    def __exit__(s, *a):
        try: s.c.p.stdin.close(); s.c.p.wait(6)
        except Exception: s.c.p.kill()
        return False
