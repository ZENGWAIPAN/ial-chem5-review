"""Build a learner ZIP from the explicit, reviewed distribution list.

Run from the source tree with Python 3.10 or later. The course must already
be built if it has a build step. Review any new assets before listing them.
"""
from hashlib import sha256
from pathlib import Path
from tempfile import NamedTemporaryFile
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
NAME = "ial-chem5-review"
FILES = """\
START-HERE.txt
NOTICE.md
START_HERE.html
dist/course.css
dist/course.js
dist/index.html
print/index.html
print/Mock-1-Candidate.pdf
print/Mock-1-Marking.pdf
print/Mock-2-Candidate.pdf
print/Mock-2-Marking.pdf
print/Topic-16-Review.pdf
print/Topic-17-Review.pdf
print/Topic-18-Review.pdf
print/Topic-19-Review.pdf
print/Topic-20-Review.pdf
""".splitlines()


def snapshot():
    entries = {}
    for name in FILES:
        path = ROOT / name
        if (name in entries or not path.is_file() or path.is_symlink()
                or path.resolve() != path or not path.resolve().is_relative_to(ROOT)):
            raise ValueError(f"Check required release file {name}")
        data = path.read_bytes()
        if not data:
            raise ValueError(f"Empty asset {name}")
        entries[name] = data
    digest = "".join(f"{sha256(entries[k]).hexdigest()}  {k}\n" for k in sorted(entries))
    entries["MANIFEST.sha256"] = digest.encode("utf-8")
    return entries


def main():
    target = ROOT / "artifacts"
    target.mkdir(exist_ok=True)
    if target.resolve() != target:
        raise ValueError("Use an ordinary output directory")
    output = target / (NAME + ".zip")
    entries = snapshot()
    with NamedTemporaryFile(dir=target, suffix=".zip", delete=False) as handle:
        temp = Path(handle.name)
    with ZipFile(temp, "w") as archive:
        for name, data in sorted(entries.items()):
            item = ZipInfo(name, date_time=(2026, 12, 13, 0, 0, 0))
            item.create_system = 3
            item.external_attr = 0o100644 << 16
            archive.writestr(item, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(temp) as archive:
        if archive.namelist() != sorted(entries) or archive.testzip() is not None:
            raise ValueError("ZIP structure or CRC error")
        for name, data in entries.items():
            if archive.read(name) != data:
                raise ValueError(f"Byte mismatch in {name}")
    temp.replace(output)
    print(f"{len(entries)} verified files in artifacts/{output.name}")
    print(f"{sha256(output.read_bytes()).hexdigest()}  {output.name}")


if __name__ == "__main__":
    main()
