from pathlib import Path
import os,sys,tempfile,shutil,subprocess,time
with tempfile.TemporaryDirectory() as tmp:
 root=Path(tmp)
 (root/'bin').mkdir();(root/'runtime').mkdir()
 (root/'runtime/kubeconfig.yaml').write_text("fake")
 text=Path('start.command').read_text().replace('command -v ollama >/dev/null', 'true').replace('open "$ROOT/index.html"',': "$ROOT/index.html"')
 (root/'start.command').write_text(text)
 (root/'bin/bridge.py').write_text('''import sys,signal,time,os,pathlib
marker=pathlib.Path(sys.argv[1])
f=pathlib.Path('runtime/demo')
def terminate(*_):raise SystemExit
signal.signal(signal.SIGTERM,terminate)
if os.environ.get("FAKE")=="fail":raise SystemExit(1)
try:
 f.write_text("up")
 marker.write_text("ready")
 if os.environ.get("FAKE")=="done":raise SystemExit
 while True:time.sleep(.05)
finally:f.unlink()
''')
 (root/'flight-shell.command').write_text('#!/bin/bash\nread -r response || true\nexit 0\n')
 (root/'flight-shell.command').chmod(0o700)
 for case in ('normal','fail','done','eof','off'):
  r=subprocess.run(['/bin/bash','start.command']+(['--no-ai'] if case=='off' else []),input=b'' if case=='eof' else b'exit\n',cwd=tmp,env=dict(os.environ,FAKE=case),capture_output=True,timeout=6)
  assert r.returncode==0,r.stderr
  assert list((root/'runtime').iterdir())==[root/'runtime/kubeconfig.yaml'],case
  print('start.command cleanup',case,'OK')
