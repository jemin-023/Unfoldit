import difflib

import pytest
from conftest import DU_HOME, ONS_NOW, ONS_V1

from app.adapters import du, ons
from app.adapters.html import Broken

ONS = "https://www.ons.gov.uk/economy/economicoutputandproductivity/publicservicesproductivity/bulletins/timeuseinthepublicsectorgreatbritain/furtheranalysisfebruary2024"
DU = "https://admission.uod.ac.in/"


def test_ons_page_names_its_correction_and_files():
    s = ons.read(ONS_NOW, ONS)
    assert (s.published, s.correction) == ("21 October 2024", "21 November 2024 15:30")
    assert {i.url for i in s.items} == {f"{ONS}/pdf", f"{ONS}/previous/v1"}


def test_the_real_correction_is_in_the_difference():
    old, new = ons.read(ONS_V1, ONS), ons.read(ONS_NOW, ONS)
    d = [x for x in difflib.unified_diff(old.text.splitlines(), new.text.splitlines(), lineterm="", n=0) if x[0] in "+-" and x[:3] not in ("+++", "---")]
    assert any(x[0] == "-" and "supervisors stated that 62%" in x for x in d) and any(x[0] == "+" and "supervisors stated that 65%" in x for x in d)
    assert old.correction is None and len(d) < 25, d


def test_ons_dataset_page():
    from conftest import RAW

    s = ons.read((RAW / "ons" / "timeuse-dataset.html").read_bytes(), "https://www.ons.gov.uk/x")
    assert len(s.items) == 1 and s.items[0].url.endswith(".xlsx") and s.published == "21 October 2024"


def test_du_list():
    urls = [i.url for i in du.read(DU_HOME, DU).items]
    assert f"{DU}userfiles/downloads/15122026_Extension_Notice.pdf" in urls and f"{DU}userfiles/downloads/2026/26112026_Extension-LastDate.pdf" in urls
    assert len(urls) == len(set(urls)) > 150 and any("www.du.ac.in" in u for u in urls)


def test_a_moving_banner_changes_nothing():
    changed = DU_HOME.replace(b"<body>", b"<body><picture><img src='banner-9.png'></picture>").replace(b"</main>", b"<img src='x.png'></main>")
    assert changed != DU_HOME and du.read(changed, DU) == du.read(DU_HOME, DU)


@pytest.mark.parametrize("body", [b"<html><body>Please sign in</body></html>", b"<main><h1>Error</h1></main>", b"", b"\xff\xfe\x00", b"<main>Admissions</main>"])
def test_another_page_is_broken_and_not_empty(body):
    for read in (du.read, ons.read):
        with pytest.raises(Broken):
            read(body, DU)
