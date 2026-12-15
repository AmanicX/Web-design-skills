"""Isolated state model. Actor is a trusted server fixture, never request data."""
from dataclasses import dataclass
from threading import Lock


@dataclass(frozen=True)
class Actor:
    user: str
    tenant: str
    role: str


class Notes:
    def __init__(self):
        self.lock = Lock()
        self.rows = {1: ("north", "ava", 1, "fold")}

    def update(self, actor, object_id, body, csrf_ok):
        if not actor:
            return 401
        if csrf_ok is not True or actor.role != "writer":
            return 403
        if type(object_id) is not int or not isinstance(body, dict) or set(body) != {"version", "note"}:
            return 400
        if type(body["version"]) is not int or body["version"] < 1:
            return 422
        note = body["note"]
        if not isinstance(note, str) or not 1 <= len(note.strip()) <= 500:
            return 422
        with self.lock:
            row = self.rows.get(object_id)
            if not row or row[:2] != (actor.tenant, actor.user):
                return 404
            if row[2] != body["version"]:
                return 409
            self.rows[object_id] = (*row[:2], row[2] + 1, note.strip())
            return 200
