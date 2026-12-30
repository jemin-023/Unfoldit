from conftest import DU_HOME, ONS_NOW, ONS_V1, T0, hours, source_of

from app.db import stamp
from app.watcher import check_source

DU = "https://admission.uod.ac.in/"
NOTICE = DU + "userfiles/downloads/15122026_Extension_Notice.pdf"


def page(*names):
    return ("<main><h2>Ph.D. Admissions</h2>" + "".join(f'<a href="/{n}.pdf">{n}</a>' for n in names) + "</main>").encode()


def proposals(db):
    return [(r["kind"], r["url"].rsplit("/", 1)[-1], r["state"]) for r in db.execute("SELECT * FROM proposal ORDER BY id")]


def state(db, id="du-admissions"):
    return dict(db.execute("SELECT * FROM source WHERE id = ?", (id,)).fetchone())


def test_first_run_makes_no_proposals_and_fetches_few(db, site):
    site.pages[DU] = DU_HOME
    r = check_source(db, source_of(db, "du-admissions"), site, T0)
    assert (r.ok, r.changes, proposals(db)) == (True, 0, []) and len(site.asked) <= 11
    assert not any("www.du.ac.in" in u for u in site.asked)
    for n in range(1, 4):  # the rest of the old files come in turns, still without news
        assert check_source(db, source_of(db, "du-admissions"), site, hours(6 * n)).changes == 0


def test_changed_file_at_the_same_address(db, site):
    du = source_of(db, "du-admissions")
    site.pages |= {DU: DU_HOME, NOTICE: b"%PDF one"}
    check_source(db, du, site, T0)
    assert check_source(db, du, site, hours(6)).changes == 0
    site.pages[NOTICE] = b"%PDF two"
    assert check_source(db, du, site, hours(12)).changes == 1
    assert proposals(db) == [("file-changed", "15122026_Extension_Notice.pdf", "new")]
    v = db.execute("SELECT b.body, v.before FROM version v JOIN blob b USING (sha256) WHERE url = ? ORDER BY id", (NOTICE,)).fetchall()
    assert [x["body"] for x in v] == [b"%PDF one", b"%PDF two"] and v[1]["before"] is not None
    p = db.execute("SELECT * FROM proposal").fetchone()
    assert (p["made_at"], p["due_at"]) == (stamp(hours(12)), stamp(hours(24)))


def test_the_real_correction_and_a_quiet_change_of_bytes(db, site):
    ons = source_of(db, "ons-tus-2024")
    site.pages |= {ons.url: ONS_V1, f"{ons.url}/previous/v1": ONS_V1}
    # The first edition did not link to itself, so the list is only its PDF.
    assert check_source(db, ons, site, T0).ok
    site.pages[ons.url] = ONS_V1.replace(b"<body", b"<!-- another visit --><body")
    assert check_source(db, ons, site, hours(24)).changes == 0
    site.pages[ons.url] = ONS_NOW
    assert check_source(db, ons, site, hours(48)).ok
    assert ("page-changed", "furtheranalysisfebruary2024", "new") in proposals(db)


def test_an_empty_or_shrunk_list_is_broken(db, site):
    du = source_of(db, "du-admissions")
    site.pages[DU] = page("a", "b", "c", "d")
    check_source(db, du, site, T0)
    for n, (body, code) in enumerate([(page(), "no-list"), (page("a"), "list-shrank"), (b"<html>Sign in</html>", "wrong-page"), ("timeout", "timeout")]):
        site.pages[DU] = body
        r = check_source(db, du, site, hours(6 + n))
        assert (r.ok, r.code, state(db)["problem"]) == (False, code, code)
    s = state(db)
    assert (s["failures"], s["last_success"], s["last_failure"], proposals(db)) == (4, stamp(T0), stamp(hours(9)), [])
    assert db.execute("SELECT count(*) FROM item WHERE listed = 1").fetchone()[0] == 5
    site.pages[DU] = page("a", "b", "c", "d")
    assert check_source(db, du, site, hours(12)).ok and state(db)["failures"] == 0


def test_a_file_that_left_the_list_is_a_question_for_a_person(db, site):
    du = source_of(db, "du-admissions")
    site.pages[DU] = page("a", "b", "c")
    check_source(db, du, site, T0)
    site.pages[DU] = page("a", "b", "new")
    assert check_source(db, du, site, hours(6)).changes == 2
    assert sorted(proposals(db)) == [("new-file", "new.pdf", "new"), ("no-longer-listed", "c.pdf", "new")]
    assert check_source(db, du, site, hours(12)).changes == 0


def test_the_same_is_believed_for_a_week(db, site):
    du = source_of(db, "du-admissions")
    tags = []

    def ask(url, hosts, etag=None, modified=None):
        if url == NOTICE:
            tags.append(etag)
        return site(url, hosts, etag)

    site.pages |= {DU: DU_HOME, NOTICE: b"%PDF one"}
    for h in (0, 6, 24 * 6, 24 * 8):
        check_source(db, du, ask, hours(h))
    assert [t is not None for t in tags] == [False, True, True, False]


def test_two_changes_before_review(db, site):
    du = source_of(db, "du-admissions")
    site.pages |= {DU: DU_HOME, NOTICE: b"%PDF one"}
    check_source(db, du, site, T0)
    for n, body in enumerate([b"%PDF two", b"%PDF three"]):
        site.pages[NOTICE] = body
        check_source(db, du, site, hours(6 * (n + 1)))
    rows = db.execute("SELECT p.state, o.sha256 = v1.sha256 AS from_first FROM proposal p JOIN version o ON o.id = p.old JOIN (SELECT sha256 FROM version WHERE url = ? ORDER BY id LIMIT 1) v1 ORDER BY p.id", (NOTICE,)).fetchall()
    assert [tuple(r) for r in rows] == [("superseded", 1), ("new", 1)]
    site.pages[NOTICE] = b"%PDF one"  # and back again: nothing is left to review
    check_source(db, du, site, hours(18))
    assert [p[2] for p in proposals(db)] == ["superseded", "superseded"]


def test_a_lost_lease_saves_nothing(db, site):
    site.pages[DU] = DU_HOME
    r = check_source(db, source_of(db, "du-admissions"), site, T0, still_mine=lambda _: False)
    assert not r.kept and state(db)["last_success"] is None and db.execute("SELECT (SELECT count(*) FROM item) + (SELECT count(*) FROM blob) + (SELECT count(*) FROM check_log)").fetchone()[0] == 0
