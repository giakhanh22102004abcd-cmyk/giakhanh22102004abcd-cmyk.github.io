"""Prepares demo/video from the code of the video project itself.

    python scripts/video/build.py <clone of AI-bproduction>

Packs the unchanged control modules of the workshop into demo/video/app.zip and records what they
answer under ordinary Python: the first view of the page in both languages, and 60 storyboards put
together at random in answers.json, which scripts/video/check.mjs replays with the browser's Python.
"""
import json, random, shutil, sys, zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
SITE, REPO = HERE.parents[1], Path(sys.argv[1]).resolve() / "OpenMontage"
OUT = SITE / "demo" / "video"
MODULES = [f"workshop/{name}.py" for name in ("__init__", "brand", "control", "llm", "planning", "project", "quality", "recipes", "titles", "vertex")]
EPOCH = (2026, 1, 1, 0, 0, 0)


def main():
    (OUT / "data").mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(OUT / "app.zip", "w") as bundle:
        for name, data in [*((n, (REPO / n).read_bytes()) for n in MODULES), ("run.py", (HERE / "run.py").read_bytes())]:
            info = zipfile.ZipInfo(name, EPOCH)
            info.compress_type = zipfile.ZIP_DEFLATED
            bundle.writestr(info, data, compresslevel=9)
    shutil.copy(REPO / "LICENSE", OUT / "LICENSE")
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(OUT / "app.zip"))
    import run
    from workshop import brand, vertex
    ask = lambda request: json.loads(run.main(json.dumps(request)))  # noqa: E731
    dump = lambda path, data: path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")  # noqa: E731
    samples = json.loads((HERE / "storyboard.json").read_text(encoding="utf-8"))
    for language, sample in samples.items():
        dump(OUT / "data" / f"{language}.json", {**sample, "answer": ask(sample["request"])})

    rnd, rounds = random.Random(20261226), []
    shots = [shot for sample in samples.values() for shot in sample["request"]["shots"]] + [{**shot, **fix} for sample in samples.values() for shot, fix in zip(sample["request"]["shots"], sample["fixes"], strict=True)]
    words = ["www.lamngoc.vn", "0912 345 678 nhé", "giá 890.000đ", "a girl smiles at the camera", "dây sạc cắm vào cổng", "chứng nhận ISO 9001", "tilt up", "zoom in", "no logo", "màn hình tắt", "hand cream", "bàn tay mở nắp", "nhãn ghi LN-20", ""]
    for _ in range(60):
        chosen = []
        for shot in rnd.sample(shots, 3):
            shot = {**shot, "seconds": rnd.choice([4, 6, 8]), "first": rnd.random() < .6}
            field = rnd.choice(["picture", "opening", "action", "camera", "dialogue", "continuity"])
            shot[field] = f"{shot.get(field, '')} {rnd.choice(words)}".strip() if rnd.random() < .8 else ""
            chosen.append(shot)
        request = {"people": rnd.choice(list(brand.PEOPLE)), "consent": rnd.choice(["Đồng ý", "Đồng ý", brand.NO_REAL_PEOPLE, brand.NO_AI]), "model": rnd.choice(list(vertex.MODELS)), "shots": chosen}
        answer = ask(request)
        rounds.append([request, {"project": [i["code"] for i in answer["project"]], "shots": [[[i["level"], i["code"], i["text"]] for i in found] for found in answer["shots"]], "prompts": [len(p["text"]) for p in answer["prompts"]]}])
    dump(HERE / "answers.json", rounds)
    codes = {i[1] for _, a in rounds for found in a["shots"] for i in found} | {c for _, a in rounds for c in a["project"]}
    print("app.zip", (OUT / "app.zip").stat().st_size, "bytes;", sum(len(a["shots"]) for _, a in rounds), "shots;", len(codes), "kinds of findings:", " ".join(sorted(codes)))


main()
