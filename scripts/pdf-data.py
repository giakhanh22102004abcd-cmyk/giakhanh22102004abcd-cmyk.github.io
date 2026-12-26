"""Prepares the data of demo/pdf from the code of the PDF project itself.

    pip install pymupdf pillow
    python scripts/pdf-data.py <clone of aio-main->

Writes four things: what the Python version reads in the three sample documents (paragraphs, headings
and the place of every word), pictures of their pages, the 140 labelled questions and the list of
everyday words that helps to put accents back. It also records how the Python version, comparing words
only, answers those questions and 1,000 random ones in scripts/pdf-answers.json, so that
scripts/pdf.mjs can prove that the browser version gives the same answers.
"""
import io, json, random, shutil, sys, tempfile, unicodedata
from pathlib import Path

SITE = Path(__file__).resolve().parents[1]
REPO = Path(sys.argv[1]).resolve()
sys.dont_write_bytecode = True
sys.path[:0] = [str(REPO), str(REPO / "scripts")]

import evaluate as ev  # noqa: E402
import pymupdf  # noqa: E402
from ai_notebook.config import Settings  # noqa: E402
from ai_notebook.pdf import PdfDocument, collect_passages, detect_headings, extract_toc, primary_headings  # noqa: E402
from ai_notebook.pdf.search import _is_code  # noqa: E402
from ai_notebook.pdf.words import words  # noqa: E402
from ai_notebook.services import NotebookService  # noqa: E402
from PIL import Image  # noqa: E402

OUT = SITE / "demo" / "pdf"
SAMPLES = {"handbook": "so-tay-nhan-vien", "sample": "tim-kiem-nhi-phan", "guide": "huong-dan-tts-manager"}
temporary = Path(tempfile.mkdtemp())
settings = Settings(runtime_dir=temporary / "runtime", semantic=False)  # the browser version compares words only
service = NotebookService(settings)
documents = ev.build_documents(temporary)
nfc = lambda text: unicodedata.normalize("NFC", text)  # noqa: E731


def places(page):
    """Every word of the page with its box, measured from the letters."""
    found = []
    for block in page.get_text("rawdict", flags=pymupdf.TEXTFLAGS_RAWDICT & ~pymupdf.TEXT_PRESERVE_IMAGES)["blocks"]:
        for line in block.get("lines", ()):
            # Where the file changes to another font it often leaves the space out. The gap is still there.
            letters = []
            for c in (c for span in line["spans"] for c in span["chars"]):
                if letters and c["bbox"][0] - letters[-1]["bbox"][2] > 0.1 * (c["bbox"][3] - c["bbox"][1]):
                    letters.append({"c": " ", "bbox": c["bbox"]})
                letters.append(c)
            for word in words("".join(c["c"] for c in letters)):
                box = [c["bbox"] for c in letters[word.start : word.end]]
                found.append([min(b[0] for b in box), min(b[1] for b in box), max(b[2] for b in box), max(b[3] for b in box), word.key])
    return found


def rows_of_passages(doc, headings):
    """The rows of each passage, in the order of collect_passages."""
    title_at = {(h.page_index, round(h.y0, 1)) for h in primary_headings(headings)}
    groups = []
    for index in range(doc.page_count):
        if doc.is_toc_page(index):
            continue
        in_code = False
        for block in doc.blocks(index):
            if not block.is_text or not block.text.strip():
                in_code = False
                continue
            if (index, round(block.rect.y0, 1)) in title_at and not block.mono:
                in_code = False
                continue
            code = _is_code(block)
            if code and in_code:
                groups[-1].extend(block.rows)
            else:
                groups.append(list(block.rows))
            in_code = code
    return groups


def read(path, boxes):
    raw = pymupdf.open(str(path))
    with PdfDocument(path, reflow=settings.reflow_paragraphs) as doc:
        headings = detect_headings(doc)
        passages = collect_passages(doc, headings)
        rows = rows_of_passages(doc, headings)
        toc = [dict(title=t.title, page=t.page, level=t.level) for t in extract_toc(doc)]
    assert len(rows) == len(passages)
    marks = {n + 1: places(page) for n, page in enumerate(raw)}
    out = dict(
        pages=[dict(w=round(p.rect.width, 1), h=round(p.rect.height, 1)) for p in raw],
        headings=[dict(id=h.section_id, title=nfc(h.title), page=h.page, y0=round(h.y0, 1), styled=h.styled) for h in headings],
        passages=[dict(text=nfc(p.text), page=p.page, section=nfc(p.section), **({"label": nfc(p.label)} if p.label else {}), **({"head": True} if p.is_label else {})) for p in passages],
        toc=toc,
    )
    if boxes:
        for passage, group in zip(out["passages"], rows, strict=True):
            passage["rows"] = [[round(v, 1) for v in (r.x0, r.y0, r.x1, r.y1)] for r in group]
            passage["words"] = [
                [*(round(v, 1) for v in w[:4]), w[4]]
                for w in marks[passage["page"]]
                if any(r.y0 - 1 <= (w[1] + w[3]) / 2 <= r.y1 + 1 and r.x0 - 1 <= w[0] and w[2] <= r.x1 + 1 for r in group)
            ]
    return out


def answer(doc, query, passages):
    """A short form of the Python answer: the section opened, or the passages in order with their scores,
    whether the first one is close enough, and the question after its accents were put back."""
    result = service.answer(documents[doc], query, temporary / "images")
    if result.section:
        return "S " + nfc(result.section.title)
    if result.hits:
        ranked = passages.locate(result.hits)
        return "H " + " ".join(f"{index}:{hit.score:.4f}" for index, hit in zip(ranked, result.hits, strict=True)) + f"\t{int(result.sure)}\t{nfc(result.corrected)}"
    if result.toc:
        return "T " + str(len(result.toc))
    return "M " + "|".join(nfc(s) for s in result.suggestions)


def main():
    (OUT / "data").mkdir(parents=True, exist_ok=True)
    (OUT / "tai-lieu").mkdir(exist_ok=True)
    dump = lambda path, data: path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")  # noqa: E731
    data = {key: read(path, key in SAMPLES) for key, path in documents.items()}
    for key, name in SAMPLES.items():
        dump(OUT / "data" / f"{name}.json", data[key])
        shutil.copy(documents[key], OUT / "tai-lieu" / f"{name}.pdf")
        for number, page in enumerate(pymupdf.open(str(documents[key])), 1):
            picture = Image.open(io.BytesIO(page.get_pixmap(matrix=pymupdf.Matrix(2, 2), alpha=False).tobytes("png"))).convert("RGB")
            picture.save(OUT / "tai-lieu" / f"{name}-{number}.webp", lossless=True, quality=100, method=6)

    shutil.copy(REPO / "ai_notebook/pdf/common_words.txt", OUT / "data" / "tu-thuong-gap.txt")
    sets = [("cu", ev.load_questions()), ("moi", ev.load_questions(ev.HELD_OUT_FILE))]
    corpora = {key: ev.Corpus.load(path, settings) for key, path in documents.items()}
    questions, recorded = [], []
    for part, q in ((part, q) for part, found in sets for q in found.questions):
        corpus = corpora[q.document]
        relevant = sorted(corpus.resolve(q)) if q.kind == "search" else []
        questions.append(dict(id=q.id, set=part, doc=q.document, kind=q.kind, variant=q.variant, query=nfc(q.query), section=q.section, plain=q.plain, relevant=relevant))
        recorded.append([q.document, q.query if q.kind == "section" or q.plain else "tìm: " + q.query])
    dump(OUT / "data" / "cau-hoi.json", dict(variants={k: v for _, found in sets for k, v in found.variants.items()}, questions=questions, docs={k: data[k] for k in documents if k not in SAMPLES}))

    rnd, tails = random.Random(20261226), ["bao nhiêu", "thế nào", "gì", "không", "ở đâu", "là gì", "được", "mấy", "khi nào"]
    bare = lambda t: "".join(c for c in unicodedata.normalize("NFD", t) if unicodedata.category(c) != "Mn").replace("đ", "d").replace("Đ", "D")  # noqa: E731
    while len(recorded) < 1140:
        key = rnd.choice(list(documents))
        if rnd.random() < 0.6:
            text = rnd.choice(data[key]["passages"])["text"].split()
            start = rnd.randrange(len(text))
            query = " ".join(text[start : start + rnd.randint(1, 6)] + rnd.sample(tails, rnd.random() < 0.3))
            query = rnd.choice(["", "tìm: "]) + query
        else:
            heading = rnd.choice(data[key]["headings"])
            name = heading["title"].split(". ", 1)[-1]
            query = rnd.choice([heading["title"], name, "mục " + heading["id"], f"phần {rnd.randint(1, 12)}", " ".join(name.split()[: rnd.randint(1, 4)])])
        query = rnd.choice([query, query, query, bare(query), query.upper(), query[: len(query) // 2] + query[len(query) // 2 + 1 :]])
        kind = service.answer(documents[key], query, temporary / "images").kind.value
        if query.strip() and kind != "figure":  # cutting a figure out of a page is the one thing the browser version leaves out
            recorded.append([key, query])
    dump(SITE / "scripts" / "pdf-answers.json", [[key, nfc(q), answer(key, q, corpora[key])] for key, q in recorded])
    for path in sorted(OUT.rglob("*")):
        if path.is_file() and path.parent.name in ("data", "tai-lieu"):
            print(f"{path.stat().st_size:8} {path.relative_to(SITE)}")


main()
