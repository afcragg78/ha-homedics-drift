"""The dashboard card is the studio layout and still binds any Drift table."""

from __future__ import annotations

import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CARD = ROOT / "custom_components" / "homedics_drift" / "www" / "drift-table-card.js"
RESOLVE = ROOT / "custom_components" / "homedics_drift" / "www" / "drift-table-resolve.js"


def test_card_keeps_the_existing_lovelace_tag_and_studio_layout() -> None:
    text = CARD.read_text(encoding="utf-8")
    init = (ROOT / "custom_components" / "homedics_drift" / "__init__.py").read_text(encoding="utf-8")
    assert "drift-table-card.js?v=8" in init
    assert 'customElements.define("drift-table-card"' in text
    assert 'type: "drift-table-card"' in text
    assert "homedics-drift-studio-card" not in text
    assert "resolveDriftEntities" in text
    assert "requestAnimationFrame" in text
    assert "path_known" in text
    assert "view_rotation" in text
    assert "default_size" in text
    assert "force_full" in text
    assert "start_expanded" in text
    assert "device_id" in text
    assert "backdrop-filter: none" in text
    assert "data-size-toggle" in text
    assert "_renderSkipped" in text
    assert "!data.entity_id && !data.device_id" in text
    for size in ("mini", "medium", "full"):
        assert size in text
    for banned in (
        "living_room_ks2206011280",
        "ks2206011280",
        "living_room_drift_table",
        "62_00_a1_20_99_74",
        "homedics-drift-studio-card",
    ):
        assert banned not in text
    resolve = RESOLVE.read_text(encoding="utf-8")
    assert "Add your Drift table" in resolve
    assert "more than one Drift table" in resolve
    assert "could not find the Drift player" in resolve
    assert "drawWeather" in resolve
    assert "photoPreview" in resolve
    subprocess.run(["node", "--check", str(CARD)], cwd=ROOT, check=True)
    subprocess.run(["node", "--check", str(RESOLVE)], cwd=ROOT, check=True)


def test_card_resolves_entities_without_unique_id() -> None:
    """Frontend registry entries omit unique_id. The matcher must still bind."""
    subprocess.run(["node", "tests/test_card_resolve.mjs"], cwd=ROOT, check=True)
