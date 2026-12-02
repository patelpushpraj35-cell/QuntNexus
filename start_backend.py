import subprocess
import sys
import os

if __name__ == "__main__":
    backend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "backend")
    os.chdir(backend_dir)
    print("Starting QuantNexus Backend API server on http://127.0.0.1:8000 ...")
    cmd = [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
    subprocess.run(cmd)
