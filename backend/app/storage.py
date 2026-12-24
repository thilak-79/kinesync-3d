"""Single-machine storage. Unique session dirs and atomic JSON writes."""
import json,os,sqlite3,uuid,threading
from contextlib import contextmanager
from pathlib import Path
from datetime import datetime,timezone

def now(): return datetime.now(timezone.utc).isoformat()

def write_json(path,value):
    path=Path(path); path.parent.mkdir(parents=True,exist_ok=True)
    tmp=path.with_name(path.name+"."+uuid.uuid4().hex+".tmp")
    tmp.write_text(json.dumps(value,allow_nan=False,separators=(",",":")),encoding="utf-8")
    os.replace(tmp,path)

def read_json(path): return json.loads(Path(path).read_text(encoding="utf-8"))

class Store:
    def __init__(self,root):
        self.root=Path(root); self.root.mkdir(parents=True,exist_ok=True)
        self.db=self.root/"sessions.sqlite3"
        self.lock=threading.RLock()
        with self.connect() as db:
            db.execute("PRAGMA journal_mode=WAL")
            db.execute("""CREATE TABLE IF NOT EXISTS sessions(
            id TEXT PRIMARY KEY, label TEXT NOT NULL, athlete_code TEXT NOT NULL, exercise TEXT NOT NULL,
            created_at TEXT NOT NULL, status TEXT NOT NULL, progress INTEGER NOT NULL,
            message TEXT NOT NULL, source TEXT, calibration_id TEXT)""")
            db.execute("CREATE TABLE IF NOT EXISTS calibrations(id TEXT PRIMARY KEY, label TEXT NOT NULL, created_at TEXT NOT NULL)")
    @contextmanager
    def connect(self):
        conn=sqlite3.connect(self.db,timeout=10); conn.row_factory=sqlite3.Row
        try:
            with conn:
                yield conn
        finally:
            conn.close()
    def recover(self):
        with self.connect() as db:
            db.execute("UPDATE sessions SET status='failed', message='Previous processing was interrupted' WHERE status='processing'")
    def create(self,data):
        key=uuid.uuid4().hex
        with self.connect() as db:
            db.execute("INSERT INTO sessions VALUES (?,?,?,?,?,?,?,?,?,?)",(key,data.label,data.athlete_code,data.exercise,now(),"created",0,"Ready",None,None))
        self.session_dir(key).mkdir(parents=True,exist_ok=True)
        return self.get(key)
    def session_dir(self,key): return self.root/"sessions"/key
    def get(self,key):
        with self.connect() as db:
            r=db.execute("SELECT * FROM sessions WHERE id=?",(key,)).fetchone()
        return dict(r) if r else None
    def list(self):
        with self.connect() as db: return [dict(x) for x in db.execute("SELECT * FROM sessions ORDER BY created_at DESC")]
    def update_status(self,key,status,progress,message,source=None):
        with self.connect() as db:
            db.execute("UPDATE sessions SET status=?,progress=?,message=?,source=? WHERE id=?",(status,progress,message,source,key))
    def set_calibration(self,key,calibration_id):
        with self.connect() as db:
            db.execute("UPDATE sessions SET calibration_id=? WHERE id=?",(calibration_id,key))
    def save_calibration(self,profile):
        key=uuid.uuid4().hex
        write_json(self.root/"calibrations"/(key+".json"),profile.model_dump())
        with self.connect() as db: db.execute("INSERT INTO calibrations VALUES(?,?,?)",(key,profile.label,now()))
        return {"calibration_id":key,**profile.model_dump()}
    def calibrations(self):
        with self.connect() as db: return [dict(row) for row in db.execute("SELECT * FROM calibrations ORDER BY created_at DESC")]
    def calibration(self,key):
        with self.connect() as db: exists=db.execute("SELECT id FROM calibrations WHERE id=?",(key,)).fetchone()
        return read_json(self.root/"calibrations"/(key+".json")) if exists else None
    def delete(self,key):
        import shutil
        d=self.session_dir(key)
        if d.exists(): shutil.rmtree(d)
        with self.connect() as db: db.execute("DELETE FROM sessions WHERE id=?",(key,))
