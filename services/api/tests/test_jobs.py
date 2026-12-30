from datetime import timedelta

from conftest import T0, hours

from app.db import stamp, writing
from app.jobs import finish, lease, next_try, plan_due


def done(db, job, now):
    with writing(db):
        return finish(db, job, "ok", now)


def test_two_workers_never_get_the_same_job_and_one_per_site(db):
    assert plan_due(db, T0) == 3 and plan_due(db, T0) == 0
    a, b = lease(db, "a", T0), lease(db, "b", T0)
    # Two of the three sources are on one site, so a third worker has to wait.
    assert {a.source, b.source} == {"ons-tus-2024", "du-admissions"} and lease(db, "c", T0) is None
    assert done(db, a, T0) and lease(db, "c", T0).source == "ons-tus-dataset"


def test_a_dead_workers_job_is_taken_over_and_the_late_worker_cannot_finish_it(db):
    plan_due(db, T0)
    first = lease(db, "a", T0, seconds=60)
    later = T0 + timedelta(seconds=61)
    again = lease(db, "a", later)
    assert again.id == first.id and again.tries == 2
    assert not done(db, first, later) and done(db, again, later) and not done(db, again, later)


def test_after_a_week_off_each_source_is_checked_once(db):
    db.execute("UPDATE source SET next_try = ?", (stamp(T0),))
    assert plan_due(db, hours(24 * 7)) == 3
    assert db.execute("SELECT count(*) FROM job").fetchone()[0] == 3


def test_a_paused_source_is_left_alone(db):
    db.execute("UPDATE source SET paused = 1")
    assert plan_due(db, T0) == 0


def test_waits_grow_and_obey_the_site():
    assert [next_try(n, None, 360).total_seconds() / 60 for n in range(6)] == [360, 5, 30, 120, 360, 360]
    assert next_try(1, 7200, 360) == timedelta(hours=2)


def test_checking_at_once_works_again_and_again(db):
    for n in range(3):
        db.execute("UPDATE source SET next_try = NULL WHERE id = 'du-admissions'")
        db.execute("UPDATE source SET next_try = '2099-01-01T00:00:00Z' WHERE id <> 'du-admissions'")
        now = T0 + timedelta(seconds=n)
        plan_due(db, now)
        assert done(db, lease(db, "a", now), now)
