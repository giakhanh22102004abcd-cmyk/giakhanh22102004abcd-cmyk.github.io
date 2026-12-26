"""The steps of ExportService.analyze() and review() without the database and without the AI call.

The project first asks a language model to read every message, then lets its own rules check and
complete the answer. A visitor's browser has no key for a model, so this copy starts from an empty
answer: what comes out is what the rules find by themselves in the words of the message. trial() starts
from a made-up answer with one mistake in it, to show what the rules do about it.
Everything imported from src is the project's code, unchanged.
"""
import copy
import io
import json
import re
from datetime import date, timedelta

import openpyxl
from src.services.analysis_run import analysis_run
from src.services.event_policy import has_attendance_claim, mark_annual_leave_source_only, mark_information_only, reason_from_source
from src.services.identity_context import align_event_identities, repair_identity_evidence
from src.services.personnel_policy import candidates, classify
from src.services.source_evidence import require_source_evidence
from src.services.source_reconciliation import deduplicate_verified_ot, reconcile_explicit_records
from src.services.validation import validate_set
from src.utils.excel_export import export_to_excel, needs_excel_review

state = {}


@analysis_run()
def analyze(messages, people, month, year, confirmed=(), reply=()):
    roster = {"initialized": True, "revision": 1, "employees": people}
    events = copy.deepcopy(list(reply))
    reconcile_explicit_records(events, messages, month, year, roster_policy=True)
    for event in events:
        if not event.get("is_excluded"):
            repair_identity_evidence(event, messages)
    align_event_identities([e for e in events if not e.get("is_excluded")], messages, roster_policy=True)
    validate_set(events, messages, month, year)
    for event in events:
        try:
            day = date.fromisoformat(event.get("event_date", ""))
            outside = (day.month, day.year) != (month, year)
        except (TypeError, ValueError):
            outside = False
        event["is_excluded"] = bool(event.get("is_excluded") or outside)
        mark_information_only(event, messages)
        mark_annual_leave_source_only(event, messages)
        event["reason"] = reason_from_source(event, messages)
        if outside and not event.get("source_only"):
            event.update(is_excluded=True, source_only=True, review_state="excluded", needs_review=False,
                         review_reason="Sự kiện ngoài tháng xuất; chỉ lưu tin nguồn làm ngữ cảnh.",
                         validation_errors=[], validation_warnings=[])
    for event in events:
        classify(event, roster, messages)
    deduplicate_verified_ot(events)
    require_source_evidence(events, messages, month, year, roster)
    validate_set([e for e in events if not e.get("is_excluded")], messages, month, year)
    for number, event in enumerate(events, 1):
        event["event_id"] = f"EVT{number:05d}"
        flagged = event["validation_errors"] or event["validation_warnings"]
        event["review_state"] = "excluded" if event.get("is_excluded") else "pending" if flagged else "valid"
    # What a person decided on the page, applied the way review() does.
    for wanted in confirmed:
        row = next((e for e in events if key(e) == wanted["key"] and not e.get("is_excluded")), None)
        if row is None:
            continue
        if wanted.get("drop"):
            row.update(is_excluded=True, review_state="excluded", needs_review=False)
            continue
        classify(row, roster, messages, {"classification": wanted["group"], "employee_id": wanted.get("employee")})
        row.update(needs_review=False, identity_uncertain=False)
        validate_set([e for e in events if not e.get("is_excluded")], messages, month, year)
        if not row["validation_errors"]:
            row["review_state"] = "confirmed"
    state.update(events=events, messages=messages, roster=roster, month=month, year=year)
    rows = [view(event, people) for event in events]
    read = {i for row in rows if row["state"] != "excluded" for i in row["messages"]}
    return {"rows": rows, "unread": {m["message_id"]: silence(m["body"]) for m in messages if m["message_id"] not in read}}


def silence(body):
    """Why a message left no row: it is a plan, it is not about attendance, or it needs the language model."""
    text = re.sub(r"\[qt\][\s\S]*?\[/qt\]", " ", body, flags=re.I)
    if not has_attendance_claim(text):
        return "info"
    return "plan" if re.search(r"\b(?:dự\s+kiến|kế\s+hoạch|sẽ)\b", text, re.I) else "free"


def key(event):
    return "|".join(str(event.get(k) or "") for k in ("source_employee_name", "event_date", "event_type", "ot_minutes")) + "|" + ",".join(event.get("source_message_ids") or [])


def view(event, people):
    """The fields the page shows."""
    wait = needs_excel_review(event)
    name = event.get("source_employee_name") or event.get("employee_name")
    return {
        "key": key(event), "name": event.get("employee_name"), "said": event.get("identity_evidence"), "source_name": name,
        "date": event.get("event_date"), "type": event.get("event_type"), "subtype": event.get("event_subtype"),
        "ot": event.get("ot_minutes") or 0, "off": event.get("minutes_not_compensated") or 0, "made_up": event.get("minutes_compensated") or 0,
        "paid": event.get("paid_break_minutes") or 0, "leave": event.get("leave_days") or 0, "group": event.get("classification"),
        "state": "excluded" if event.get("is_excluded") else "pending" if wait else "confirmed" if event.get("review_state") == "confirmed" else "counted",
        "why": event.get("classification_reason") if event.get("classification") == "unresolved" else event.get("review_reason") or event.get("classification_reason"),
        "issues": [*(event.get("validation_errors") or []), *(event.get("validation_warnings") or [])],
        "messages": event.get("source_message_ids") or [],
        "choices": [{"id": p["id"], "name": p["full_name"]} for p in candidates(name, people)] if event.get("classification") == "unresolved" else [],
    }


def workbook():
    """The five-sheet file, made by the project's own exporter, and its cells for the preview."""
    out = io.BytesIO()
    export_to_excel(state["events"], {"month": state["month"], "year": state["year"], "snapshot": state["messages"],
                                      "ai_settings": {"employee_registry": state["roster"]}}, out)
    book = openpyxl.load_workbook(io.BytesIO(out.getvalue()), data_only=True)
    sheets = []
    for sheet in book:
        rows = [[cell(value) for value in row] for row in sheet.iter_rows(min_row=4, values_only=True)]
        sheets.append({"name": sheet.title, "title": cell(sheet["A1"].value), "rows": rows})
    return out.getvalue(), sheets


def cell(value):
    if value is None:
        return ""
    if hasattr(value, "strftime"):
        return value.strftime("%d/%m/%Y")
    if isinstance(value, float):
        return round(value, 2)
    return value if isinstance(value, (int, bool)) else str(value)


def reply_row(event, **changed):
    """One entry the way the project asks the model for it, see tools/measure_ai_errors.py in its repository."""
    name = event.get("source_employee_name") or event.get("employee_name")
    row = {"person_id": "P-" + name, "employee_name": name, "identity_evidence": event.get("identity_evidence") or name,
           "identity_uncertain": False, "event_date": event["event_date"], "event_type": event["event_type"], "event_subtype": event.get("event_subtype"),
           "reason": "Theo tin nhắn", "hours_compensation": "", "minutes_not_compensated": event.get("minutes_not_compensated") or 0,
           "minutes_compensated": event.get("minutes_compensated") or 0, "ot_minutes": event.get("ot_minutes") or 0, "ot_used_minutes": 0,
           "ot_credit_date": None, "leave_days": event.get("leave_days"), "start_time": None, "end_time": None,
           "source_message_ids": list(event.get("source_message_ids") or []), "confidence": 0.95, "needs_review": False, "review_reason": None}
    row.update(changed)
    return row


def facts(event):
    return tuple(event.get(k) or 0 for k in ("employee_name", "event_date", "event_type", "ot_minutes", "minutes_not_compensated", "minutes_compensated", "leave_days"))


def trial(messages, people, month, year, mistake, turn=0):
    """Give the rules an answer of a model that is right but for one mistake, and see whether it gets through."""
    kept = dict(state)
    analyze(messages, people, month, year)
    right = [e for e in state["events"] if not e.get("is_excluded")]
    sure = [e for e in right if e["review_state"] == "valid"]
    overtime = [e for e in sure if e["event_type"] == "Tăng ca"]
    answer, wrong, instead, about = [reply_row(e) for e in right], None, None, None
    if mistake == "plan":
        plans = [m for m in messages if silence(m["body"]) == "plan" and re.search(r"OT|tăng\s+ca", m["body"], re.I)]
        if plans:
            about = plans[turn % len(plans)]
            named = next((p["full_name"] for p in people if " ".join(p["full_name"].split()[-2:]) in about["body"]), None)
            said = " ".join(named.split()[-2:]) if named else about["name"]
            hours = re.search(r"(\d+)\s*h", about["body"])
            wrong = reply_row({"employee_name": said, "event_date": about["send_time"][:10], "event_type": "Tăng ca", "ot_minutes": int(hours[1]) * 60 if hours else 120,
                               "source_message_ids": [about["message_id"]]})
            answer.append(wrong)
    elif overtime:
        target = overtime[turn % len(overtime)]
        about = next(m for m in messages if m["message_id"] == target["source_message_ids"][0])
        place = next(i for i, e in enumerate(right) if e is target)
        instead = target
        if mistake == "amount":
            wrong = answer[place] = reply_row(target, ot_minutes=min(target["ot_minutes"] * 2, 720))
        elif mistake == "day":
            moved = date.fromisoformat(target["event_date"]) + timedelta(days=1)
            wrong = answer[place] = reply_row(target, event_date=(moved if moved.month == month else moved - timedelta(days=2)).isoformat())
        elif mistake == "missing":
            answer.pop(place)
        elif mistake == "ghost":
            absent = [name for name in [" ".join(p["full_name"].split()[-2:]) for p in people] + ["Hoài Nam", "Ngọc Vy"] if name not in about["body"]]
            ghost = absent[turn % len(absent)]
            wrong, instead = reply_row(target, person_id="P-" + ghost, employee_name=ghost, identity_evidence=ghost), None
            answer.append(wrong)
    if about is None:
        state.clear()
        state.update(kept)
        return {"none": True}
    before = sorted(map(facts, (e for e in sure if about["message_id"] in e["source_message_ids"])), key=str)
    allowed = {facts(e) for e in right if about["message_id"] in e["source_message_ids"]}  # two entries for one person and day: either may be the one that waits
    analyze(messages, people, month, year, reply=answer)
    after = [e for e in state["events"] if about["message_id"] in (e.get("source_message_ids") or [])]
    counted = sorted(map(facts, (e for e in after if not e.get("is_excluded") and e["review_state"] == "valid")), key=str)
    result = {"message": about["message_id"], "wrong": wrong and short(wrong), "instead": instead and short(instead),
              "rows": [view(e, people) for e in after if not e.get("is_excluded")],
              "held": [view(e, people) for e in after if not e.get("is_excluded") and e["review_state"] == "pending"],
              "leaked": any(f not in allowed for f in counted), "same": counted == before}
    state.clear()
    state.update(kept)
    return result


def short(event):
    return {"name": event.get("employee_name"), "date": event.get("event_date"), "ot": event.get("ot_minutes") or 0}


def main(request):
    data = json.loads(request)
    if data.get("mistake"):
        return json.dumps(trial(data["messages"], data["people"], data["month"], data["year"], data["mistake"], data.get("turn", 0)), ensure_ascii=False)
    return json.dumps(analyze(data["messages"], data["people"], data["month"], data["year"], data.get("confirmed", ())), ensure_ascii=False)
