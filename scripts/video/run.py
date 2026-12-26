"""Runs the prompt control of the video workshop (workshop/control.py) on a storyboard from the page.

Everything imported from workshop is the project's code, unchanged. The parts that reach Google Cloud,
draw pictures or read files are never called here, so the libraries they import are left out.
"""
import json
import sys
import types


class Absent(types.ModuleType):
    """Stands in for a library that is imported at the top of a module and never used here."""

    def __getattr__(self, name):
        if name.startswith("__"):
            raise AttributeError(name)
        return type(name, (Exception,), {})


for name in ("PIL", "PIL.Image", "requests", "google", "google.auth", "google.auth.exceptions", "google.auth.transport",
             "google.auth.transport.requests", "google.oauth2", "tools", "tools.google_credentials", "lib", "lib.paths", "lib.checkpoint"):
    sys.modules[name] = Absent(name)

from pathlib import Path  # noqa: E402

sys.modules["lib.paths"].REPO_ROOT = sys.modules["lib.paths"].PROJECTS_DIR = Path("/nowhere")
sys.modules["PIL"].Image = types.SimpleNamespace(Image=object, Resampling=types.SimpleNamespace(LANCZOS=1, BICUBIC=2))

from workshop import brand, control, project  # noqa: E402

# The customer of this page is the made-up one of the project's own tests.
ANSWERS = {
    "san_pham": "Máy khuếch tán tinh dầu LN-20", "thuong_hieu": "LAM NGỌC", "diem_manh": "Chạy êm dưới 30 dB\nTự ngắt khi hết nước",
    "noi_dang": "Website", "do_dai": "30 giây", "giu_dung": "Hình dáng, kích thước, Màu sắc, chất liệu",
    "hinh_dang": "Thân trụ trắng nhám cao 18 cm, nắp gỗ sồi, một nút tròn phía trước", "boi_canh": "Trong nhà, văn phòng, cửa hàng",
}
LIBRARY = [{"id": "photo1", "name": "may-that.jpg", "role": "reference", "kind": "image", "path": "assets/images/photo1.jpg"},
           {"id": "hero1", "name": "khung-dau.jpg", "role": "frame", "kind": "image", "path": "assets/images/hero1.jpg"}]


def build(data):
    answers = {**ANSWERS, "nguoi": data["people"], "ai": data["consent"]}
    profile = brand.profile_from_snapshot({"khach": {"ten_du_an": answers["san_pham"]}, "phieu": {"ten_bo": "Giới thiệu sản phẩm"}, "tom_luoc": answers})
    state = {"id": "ban-chay-thu", "title": answers["san_pham"], "aspect": "16:9", "duration": 30, "model": data["model"], "brand": profile,
             "bible": "White matte cylinder with an oak lid, one round button at the front. Bright, calm room.",
             "library": [dict(asset) for asset in LIBRARY], "scenes": [], "shots": []}
    state["branding"] = brand.branding_defaults(profile, state["aspect"], state["duration"])
    for number, wanted in enumerate(data["shots"], 1):
        shot = project.default_shot(f"SH-{number:02}", "SC-01", wanted["title"], wanted["seconds"])
        shot.update({field: wanted.get(field, "") for field in ("picture", "opening", "action", "camera", "sound", "dialogue", "continuity", "check", "avoid")})
        shot["references"] = ["photo1"] if wanted.get("product") else []
        shot["first"] = "hero1" if wanted.get("first") else None
        state["shots"].append(shot)
    state["coverage"] = [{"id": "R1", "kind": "subject", "text": answers["san_pham"], "shots": [s["id"] for s, w in zip(state["shots"], data["shots"]) if w.get("product")]}]
    return state


def main(request):
    data = json.loads(request)
    state = build(data)
    report = control.report(state)
    prompts = [control.preview(state, shot)["clip"] for shot in state["shots"]]
    return json.dumps({"project": report["project"], "shots": [report["shots"].get(shot["id"], []) for shot in state["shots"]],
                       "prompts": [{"text": p["prompt"], "negative": p["negative"]} for p in prompts]}, ensure_ascii=False)
