import sys,os,contextlib,tempfile,shutil,unittest.mock as mock,threading,time,signal
from pathlib import Path
sys.path.insert(0,'bin')
import bridge as b
class Server:
 server_port=44444
 def handle_request(self):b.closing.set()
with tempfile.TemporaryDirectory() as td:
 root=Path(td)
 b.RUNTIME=root
 b.SESSION=root/'tutor-session.js'
 entry=root/'bridge.py'
 entry.touch()
 b.__file__=str(entry)
 marker=root/'marker'
 for mode in ['shutdown','parentGone','repeated']:
  b.closing.clear()
  with mock.patch.object(b,'ThreadingHTTPServer',return_value=contextlib.nullcontext(Server())),mock.patch.object(b,'engine',return_value=contextlib.nullcontext(34567)):
   if mode=='repeated':
    with open(entry) as f:
     b.fcntl.flock(f,b.fcntl.LOCK_EX)
     b.launch(marker,os.getppid())
     assert marker.read_text()=='shared'
   else:
    b.launch(marker,os.getppid() if mode=='shutdown' else -1)
    assert marker.read_text()=='ready'
   assert not b.SESSION.exists()
   marker.unlink()
 print('Repeated launch, server shutdown and parent loss tests OK')
