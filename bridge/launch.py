"""Start Tripudium with pinned Windows wheels in a per-user environment."""

import argparse
import hashlib
import os
from pathlib import Path
import subprocess
import sys
import venv

ROOT = Path(__file__).resolve().parent


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--prepare", action="store_true", help="Préparer les dépendances sans ouvrir la régie")
    parser.add_argument("--test", action="store_true", help="Exécuter les tests hors ligne")
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    if sys.platform != "win32" or sys.maxsize < 2**32 or sys.version_info[:2] != (3, 12):
        sys.exit("Utilise Python 3.12 x64 pour Windows.")
    lock = ROOT / "requirements.txt"
    fingerprint = hashlib.sha256(lock.read_bytes().replace(b"\r\n", b"\n")).hexdigest()[:16]
    target = Path(os.environ["LOCALAPPDATA"]) / "Tripudium" / ("py312-" + fingerprint)
    python = target / "Scripts" / "python.exe"
    ready = target / "installed"
    if not python.exists() or not ready.exists():
        print("Préparation du moteur vidéo dans", target, flush=True)
        venv.create(target, with_pip=True)
        subprocess.run(
            [str(python), "-I", "-m", "pip", "--isolated", "--disable-pip-version-check",
             "install", "--only-binary=:all:", "--require-hashes", "-r", str(lock)],
            check=True,
        )
        ready.touch()
    if args.prepare:
        print("Moteur vidéo prêt.")
        return
    if args.test:
        sys.exit(subprocess.call(
            [str(python), "-I", "-B", "-X", "utf8", "-m", "unittest", "discover", "-s", str(ROOT)]
        ))
    command = [str(python), "-I", "-X", "utf8", "-u", str(ROOT / "bridge.py")]
    if args.no_browser:
        command.append("--no-browser")
    try:
        sys.exit(subprocess.call(command))
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
