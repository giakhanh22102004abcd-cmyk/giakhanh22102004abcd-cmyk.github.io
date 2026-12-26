"""Prepares demo/attend from the code of the attendance project itself.

    pip download --no-deps openpyxl==3.1.5 et_xmlfile==2.0.0 -d wheels
    python scripts/attend/build.py <clone of AttendSift-AI> wheels

Packs the unchanged rule and Excel modules of the project with openpyxl into demo/attend/app.zip,
and records what they answer under ordinary Python: the first view of the page, and 240 made-up
messages in answers.json that scripts/attend/check.mjs replays with the Python of the browser.
"""
import json, random, sys, zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
SITE, REPO, WHEELS = HERE.parents[1], Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
OUT = SITE / "demo" / "attend"
MODULES = ["src/__init__.py", "src/app/__init__.py", "src/app/paths.py", "src/services/__init__.py", "src/utils/__init__.py",
           *(f"src/services/{n}.py" for n in ("employee_registry", "event_policy", "identity_context", "leave_dates", "paid_break_policy", "personnel_policy", "source_reconciliation", "validation", "analysis_run", "source_evidence", "spoken_time")),
           *(f"src/utils/{n}.py" for n in ("excel_export", "formula_cache", "message_cleaning", "personnel_excel", "workbook_columns", "workbook_style")),
           "templates/template.xlsx"]
# employee_registry also holds the web routes of the staff list, so it wants Flask at import time. Nothing here calls it.
FLASK = 'request = None\n\n\ndef jsonify(*_args, **_named):\n    raise RuntimeError("The web server is not part of this copy")\n'
EPOCH = (2026, 1, 1, 0, 0, 0)


def pack():
    with zipfile.ZipFile(OUT / "app.zip", "w") as bundle:
        def put(name, data):
            info = zipfile.ZipInfo(name, EPOCH)
            info.compress_type = zipfile.ZIP_DEFLATED
            bundle.writestr(info, data, compresslevel=9)
        for name in MODULES:
            put(name, (REPO / name).read_bytes())
        put("flask.py", FLASK)
        put("run.py", (HERE / "run.py").read_bytes())
        licences = []
        for wheel in sorted(WHEELS.glob("*.whl")):
            library = zipfile.ZipFile(wheel)
            for name in sorted(library.namelist()):
                if name.endswith(".py"):
                    put(name, library.read(name))
                elif "licen" in name.lower():
                    licences.append(f"{name}\n\n{library.read(name).decode('utf-8')}")
        (OUT / "LICENSES.txt").write_text("\n\n".join(licences), encoding="utf-8")


def person(name, code):
    return {"id": code, "employee_code": code, "full_name": name, "aliases": [], "chatwork_account_id": "", "active": True}


PEOPLE = [person("Nguyễn Minh Quân", "NV001"), person("Trần Đức Quân", "NV002"), person("Lê Thu Bình", "NV003")]
ACCOUNTS = {"Phạm Hoài An": "900", "Nguyễn Minh Quân": "901", "Trần Đức Quân": "902", "Lê Thu Bình": "903"}


def message(number, name, moment, body):
    return {"message_id": f"m{number}", "room_id": "demo", "account_id": ACCOUNTS[name], "name": name, "body": body, "send_time": f"2026-10-{moment}:00+07:00"}


FIRST = [
    message(1, "Phạm Hoài An", "16T08:05", "Team Demo: ngày 15/10\nMinh Quân + Đức Quân OT 2h\nQuân OT 1h\nLan OT 30p"),
    message(2, "Lê Thu Bình", "19T07:45", "Em xin phép nghỉ ngày 20/10 và sáng 21/10 (phép năm)"),
    message(3, "Trần Đức Quân", "22T09:10", "Hôm nay em xin về sớm 30 phút, em không làm bù ạ"),
    message(4, "Phạm Hoài An", "23T17:20", "Dự kiến tối nay Minh Quân OT 3h"),
    message(5, "Phạm Hoài An", "26T08:00", "Team Demo: ngày 24/10\nQuân OT 1h30p: sửa lỗi bản giao"),
    message(6, "Phạm Hoài An", "29T08:20", "Thu Bình OT 2 tiếng rưỡi tối qua"),
]


def invented(rnd):
    """A message in one of the forms people use, with names and amounts drawn at random."""
    names = ["Minh Quân", "Đức Quân", "Quân", "Thu Bình", "Bình", "Lan", "Lan (CTV)", "Huy", "anh Tâm", "minh quan", "Lê Thu Bình"]
    amount = lambda: rnd.choice(["1h", "2h", "30p", "1h30", "1h30p", "45 phút", "2,5h", "90'", "1hh", "3 giờ", "1h75p", "2 tiếng"])  # noqa: E731
    day = lambda: f"{rnd.randint(1, 31)}/{rnd.choice([10, 10, 10, 10, 9, 11])}"  # noqa: E731
    sender = rnd.choice(list(ACCOUNTS))
    form = rnd.random()
    if form < 0.5:
        head = rnd.choice([f"Team Demo: ngày {day()}", f"Báo cáo OT ngày {day()}", f"{day()}", f"Nhóm Kho: {day()}", ""])
        lines = [f"{rnd.choice([' + ', ', ', ' và ']).join(rnd.sample(names, rnd.randint(1, 3)))} {rnd.choice(['OT', 'OT:', 'tăng ca', 'làm thêm'])} {amount()}{rnd.choice(['', '', ': giao hàng', ' hỗ trợ kho'])}" for _ in range(rnd.randint(1, 3))]
        body = "\n".join([head, *lines]).strip()
    elif form < 0.7:
        body = f"Em xin phép nghỉ {rnd.choice(['', 'sáng ', 'chiều '])}ngày {day()}{rnd.choice(['', f' và {day()}'])} {rnd.choice(['(phép năm)', '(không lương)', '', 'sẽ làm bù', 'nghỉ bù'])}".strip()
    elif form < 0.9:
        body = f"{rnd.choice(['Hôm nay em', 'Em', 'Mình', 'Ngày mai em'])} xin {rnd.choice(['về sớm', 'đi trễ'])} {amount()}{rnd.choice(['', f' ngày {day()}'])}, {rnd.choice(['không làm bù', 'em không làm bù ạ', 'mai em làm bù', ''])}".strip(" ,")
    else:
        body = rnd.choice(["Dự kiến Lan OT 2h", "9h họp nhóm nhé mọi người", "[qt]Lan OT 2h[/qt] Ok em", "OT 2h: Minh Quân, Lan", f"OT cho Thu Bình, Huy: {amount()}", "Tổng OT tuần này là 12h"])
    return sender, body


def main():
    (OUT / "data").mkdir(parents=True, exist_ok=True)
    pack()
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(OUT / "app.zip"))
    import run
    first = {"month": 10, "year": 2026, "people": PEOPLE, "messages": FIRST}
    dump = lambda path, data: path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")  # noqa: E731
    # Four answers with one mistake each, so that the first click needs no Python in the browser.
    trials = {kind: [run.trial(FIRST, PEOPLE, 10, 2026, kind, turn) for turn in range(1 if kind == "plan" else 4)] for kind in ("amount", "day", "missing", "ghost", "plan")}
    assert not any(t.get("none") or t["leaked"] for kind in trials.values() for t in kind)
    dump(OUT / "data" / "ban-dau.json", {**first, "answer": run.analyze(FIRST, PEOPLE, 10, 2026), "trials": trials})
    rnd, recorded = random.Random(20261226), []
    for _ in range(80):
        batch = [message(n, *(lambda s, b: (s, f"{rnd.randint(1, 31):02d}T{rnd.randint(7, 20):02d}:{rnd.randint(0, 59):02d}", b))(*invented(rnd))) for n in range(1, 4)]
        recorded.append([batch, run.analyze(batch, PEOPLE, 10, 2026)])
    dump(HERE / "answers.json", {"people": PEOPLE, "rounds": recorded})
    print("app.zip", (OUT / "app.zip").stat().st_size, "bytes;", len(recorded), "rounds;", sum(len(a["rows"]) for _, a in recorded), "rows")


main()
