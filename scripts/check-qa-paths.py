"""Check tracked/new repository paths against a portable checkout path budget."""
import argparse
from pathlib import Path
import subprocess

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--max-relative", type=int, default=180,
                    help="Default reserves 79 characters for the Windows checkout root.")
args = parser.parse_args()
root = Path(__file__).resolve().parent.parent
paths = subprocess.check_output(
    ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"], cwd=root
).decode("utf-8").split("\0")
existing = sorted({p for p in paths if p and (root / p).is_file()})
long = [p for p in existing if len(p) > args.max_relative]
for path in long:
    print(f"{len(path)} > {args.max_relative}: {path}")
print(f"Checked {len(existing)} paths; longest relative path: {max(map(len, existing), default=0)}; violations: {len(long)}")
raise SystemExit(bool(long))
