"""Run with Python + aiohttp and Node >=22.4. No installed client is touched."""
import asyncio, json, os, subprocess, sys, tempfile
from pathlib import Path
from aiohttp import web

root = Path(__file__).resolve().parent

async def desktop():
    assert '--remote-debugging-port=0' in sys.argv
    assert '--remote-debugging-address=127.0.0.1' in sys.argv
    done = asyncio.Event()
    seen = []
    opened = []
    target = dict(type='page', targetId='test', url='app://-/')
    async def version(req):
        return web.json_response(dict(webSocketDebuggerUrl=base+'/devtools/browser/session'))
    async def pages(req):
        # Cold start: only a navigating window on the first scan. On the
        # second, a lost window and another navigation surround the real one.
        ids = ['moved'] if not opened else ['gone', 'test', 'moved']
        return web.json_response([dict(target, id=k, targetId=k,
            webSocketDebuggerUrl=base+'/devtools/page/'+k) for k in ids])
    async def socket(req):
        ws=web.WebSocketResponse(max_msg_size=64*1024**2)
        await ws.prepare(req)
        page=req.match_info['kind']=='page'
        if page:
            opened.append(req.match_info['id'])
            if req.match_info['id']=='gone':
                await ws.close()
                return ws
        async for msg in ws:
            m=json.loads(msg.data)
            method=m['method']
            result={}
            reload=False
            if method=='Target.setDiscoverTargets':
                for t in [dict(target,targetId='external',url='https://example.org'),target]:
                    await ws.send_json(dict(method='Target.targetCreated',params=dict(targetInfo=t)))
            elif method=='Target.attachToTarget':
                assert m['params']['targetId']=='test'
                result=dict(sessionId='s')
            elif method=='Runtime.evaluate':
                expr=m['params']['expression']
                assert 'app:' in expr and len(expr)<1000
                if page and req.match_info['id']=='moved':
                    result=dict(result=dict(type='boolean',value=False))
                elif expr.endswith('&&({})'):
                    result=dict(result=dict(type='object',objectId='fixture'))
                else:
                    result=dict(result=dict(value=True))
            elif method=='Runtime.callFunctionOn':
                assert not page or req.match_info['id']=='test'
                params=m['params']
                expr=params['functionDeclaration']
                assert params['objectId']=='fixture' and 'app:' in expr
                assert 'data:image/webp;base64,' not in expr
                if 'data-jn-context' in expr:
                    payload=params['arguments'][0]['value']
                    assert payload['tapAtlas'].startswith('data:image/webp;base64,')
                    assert payload['source'] and payload['sheets']
                    seen.append('attach' if page else 'watch')
                    result=dict(result=dict(value=dict(ready=True,rules=20,icons=3)))
                    reload=len(seen)==2
            await ws.send_json(dict(id=m['id'],result=result))
            if reload:
                await ws.send_json(dict(method='Page.domContentEventFired',sessionId='s',params={}))
            if len(seen)==3:
                assert opened==['moved','gone','test','moved'],opened
                Path(os.environ['JN_TEST_RESULT']).write_text(','.join(seen))
                done.set()
                break
        return ws
    app=web.Application()
    app.router.add_get('/json/version',version)
    app.router.add_get('/json/list',pages)
    app.router.add_get('/devtools/{kind}/{id}',socket)
    runner=web.AppRunner(app,shutdown_timeout=1)
    await runner.setup()
    site=web.TCPSite(runner,'127.0.0.1',0)
    await site.start()
    base='ws://127.0.0.1:'+str(runner.addresses[0][1])
    print('DevTools listening on '+base+'/devtools/browser/session',file=sys.stderr,flush=True)
    try:
        await asyncio.wait_for(done.wait(),18)
    finally:
        await runner.cleanup()

if __name__=='__main__':
    if '--jump-night-local' in sys.argv:
        asyncio.run(desktop())
    else:
        with tempfile.TemporaryDirectory(prefix='Jump Night ') as tmp:
            result=Path(tmp)/'result'
            code="""import {launch,endpoint,executable} from './launch.mjs'
import assert from 'node:assert/strict'
assert.equal(endpoint('DevTools listening on ws://0.0.0.0:12/devtools/browser/x'),undefined)
assert.equal(endpoint('DevTools listening on ws://127.0.0.1:12/devtools/page/x'),undefined)
assert.equal(executable('linux',process.execPath),process.execPath)
assert.equal(executable('darwin',process.execPath),process.execPath)
await launch(process.argv[1],[process.argv[2]])"""
            subprocess.run(['node','--input-type=module','-e',code,sys.executable,str(Path(__file__).resolve())],
                cwd=root,env=dict(os.environ,JN_TEST_RESULT=str(result)),timeout=30,check=True)
            assert result.read_text()=='attach,watch,watch'
            print('Cold start retry, stale windows, initial attach, reload, external-page exclusion and shutdown passed.')
