"""Weather pictures, forecast mapping, and when Auto Weather should run."""

from __future__ import annotations

import math
from pathlib import Path

import pytest

from custom_components.homedics_drift.const import WEATHER_MAX_PAGES, WEATHER_MAX_POINTS
from custom_components.homedics_drift.patterns import (
    MAX_POINTS,
    PAGE_SIZE,
    PatternLibrary,
    parse_thr,
    thr_to_wire,
    wire_point,
)
from custom_components.homedics_drift.weather import (
    DesignFinish,
    WeatherDesignError,
    auto_weather_allowed,
    convert_temperature,
    forecast_high,
    initial_auto_weather,
    DRAWINGS,
    PICTURES,
    alert_active,
    choose_picture,
    convert_wind_speed,
    default_cold_threshold,
    default_hot_threshold,
    default_wind_threshold,
    map_condition,
    render_weather_thr,
    rotate_xy,
    temperature_panel_only,
    weather_options_from,
    xy_to_thr,
)
from custom_components.homedics_drift.weather_design import build


@pytest.mark.parametrize(
    ("condition", "picture"),
    [
        ("sunny", "sunny"),
        ("clear-night", "clear_night"),
        ("clear_night", "clear_night"),
        ("partlycloudy", "partlycloudy"),
        ("partly-cloudy", "partlycloudy"),
        ("cloudy", "cloudy"),
        ("fog", "fog"),
        ("windy", "windy"),
        ("windy-variant", "windy"),
        ("exceptional", "cloudy"),
        ("rainy", "rain"),
        ("pouring", "heavy_rain"),
        ("lightning", "thunderstorm"),
        ("lightning-rainy", "thunderstorm"),
        ("hail", "hail"),
        ("snowy", "snow"),
        ("snowy-rainy", "sleet"),
        ("Sunny", "sunny"),
        ("rain", "rain"),
        ("snow", "snow"),
        ("thunderstorm", "thunderstorm"),
        ("Thunderstorm", "thunderstorm"),
    ],
)
def test_forecast_conditions_map_to_pictures(condition: str, picture: str) -> None:
    assert map_condition(condition) == picture


def test_a_named_picture_including_a_wind_combo_maps_to_itself() -> None:
    assert map_condition("windy") == "windy"
    assert map_condition("rain_wind") == "rain_wind"
    assert map_condition("hot_wind") == "hot_wind"


def test_unknown_condition_is_refused() -> None:
    with pytest.raises(WeatherDesignError):
        map_condition("volcanic")


def test_daily_forecast_uses_the_first_high() -> None:
    condition, temperature = forecast_high(
        {"weather.home": {"forecast": [{"condition": "rainy", "temperature": 18.5, "templow": 9}]}},
        "weather.home",
    )
    assert condition == "rainy"
    assert temperature == 18.5


def test_auto_keeps_the_entity_unit_and_f_or_c_converts() -> None:
    assert convert_temperature(72, "°F", "auto") == 72
    assert convert_temperature(20, "°C", "auto") == 20
    assert convert_temperature(0, "°C", "F") == 32
    assert convert_temperature(20, "C", "F") == 68
    assert convert_temperature(32, "°F", "C") == 0
    assert convert_temperature(68, "fahrenheit", "C") == 20
    assert convert_temperature(20.6, "°C", "C") == 21
    # Same unit is not converted, whichever way the user asked.
    assert convert_temperature(70, "°F", "F") == 70


def test_temperature_outside_the_design_is_refused() -> None:
    with pytest.raises(WeatherDesignError):
        convert_temperature(200, "°C", "F")


def test_rotation_is_counter_clockwise_and_zero_matches_the_txt_writer() -> None:
    assert rotate_xy([(1.0, 0.0)], 90)[0] == pytest.approx((0.0, 1.0))
    assert rotate_xy([(1.0, 0.0)], 0)[0] == pytest.approx((1.0, 0.0))
    x, y = 0.3, -0.4
    theta, rho = parse_thr(xy_to_thr([(x, y)]))[0]
    assert theta == pytest.approx(math.atan2(y, x))
    assert rho == pytest.approx(math.hypot(x, y))
    milli = round(math.degrees(math.atan2(y, x)) * 1000) % 360000
    wire_theta, wire_rho = wire_point(theta, rho)
    assert wire_theta * 6 == milli
    assert wire_rho * 2 == round(min(1.0, math.hypot(x, y)) * 100000)
    # A point past the rim is clamped. The angle is unchanged.
    outside = parse_thr(xy_to_thr([(2.0, 0.0)]))[0]
    assert outside[1] == pytest.approx(1.0)
    assert outside[0] == pytest.approx(0.0)
    # One point from the real picture, rotation 0, same millidegrees as write().
    path, _cap = build("sunny", 72)
    sample = next(point for point in path if math.hypot(*point) > 0.2)
    turned = rotate_xy([sample], 0)[0]
    polar = parse_thr(xy_to_thr([turned]))[0]
    writer = round(math.degrees(math.atan2(sample[1], sample[0])) * 1000) % 360000
    assert wire_point(*polar)[0] * 6 == writer


def test_card_preview_turns_with_the_table_rotation() -> None:
    """Rotation 270 keeps the forecast upright on the table, and on the card."""
    from PIL import Image
    import io

    from custom_components.homedics_drift.preview import render_thr

    def ink_offset(png: bytes) -> tuple[float, float]:
        image = Image.open(io.BytesIO(png)).convert("L")
        width, height = image.size
        pixels = image.load()
        center = (width - 1) / 2
        radius = center - max(6, width // 16)
        total = sx = sy = 0.0
        for y in range(height):
            for x in range(width):
                if math.hypot(x - center, y - center) > radius * 0.92:
                    continue
                if pixels[x, y] < 90:
                    total += 1
                    sx += x
                    sy += y
        assert total > 5
        return sx / total - center, sy / total - center

    mark = [(0.0, 0.62), (0.05, 0.60), (0.0, 0.58)]
    upright_x, upright_y = ink_offset(render_thr(xy_to_thr(mark), size=240))
    raw_x, raw_y = ink_offset(render_thr(xy_to_thr(rotate_xy(mark, 270)), size=240))
    card_x, card_y = ink_offset(
        render_thr(xy_to_thr(rotate_xy(mark, 270)), size=240, view_rotation=270)
    )
    # Image y grows downward, so the top of the card is a negative offset.
    assert upright_y < -20
    assert raw_x > 20
    assert card_y < -20
    assert abs(card_x) < 30


def test_theta_is_unwrapped_across_the_negative_x_axis() -> None:
    """A short arc past the branch cut must not become a full orbit."""
    points = [
        (0.8 * math.cos(theta), 0.8 * math.sin(theta))
        for theta in (math.pi - 0.3 + 0.6 * index / 20 for index in range(21))
    ]
    text = xy_to_thr(points)
    thetas = [theta for theta, _rho in parse_thr(text)]
    assert all(abs(b - a) < math.pi for a, b in zip(thetas, thetas[1:]))
    assert thetas[-1] == pytest.approx(math.pi + 0.3)
    assert len(thr_to_wire(text)) < 200


def test_draw_weather_lists_every_picture() -> None:
    text = (
        Path(__file__).resolve().parents[1]
        / "custom_components"
        / "homedics_drift"
        / "services.yaml"
    ).read_text()
    block = text.split("draw_weather:", 1)[1].split("draw_photo:", 1)[0]
    for name in PICTURES:
        assert f"- {name}\n" in block


def _forecast(**overrides: object) -> str:
    values: dict[str, object] = {
        "condition": "sunny",
        "wind_speed": None,
        "wind_threshold": 15,
        "temperature_high": 70,
        "temperature_low": 50,
        "hot_threshold": 90,
        "cold_threshold": 32,
        "precipitation_probability": None,
        "heavy_threshold": 70,
        "alert": False,
    }
    values.update(overrides)
    return choose_picture(**values)  # type: ignore[arg-type]


def test_wind_replaces_a_fair_sky_and_joins_the_other_symbols() -> None:
    assert _forecast(condition="sunny", wind_speed=15) == "windy"
    assert _forecast(condition="clear-night", wind_speed=20) == "windy"
    assert _forecast(condition="partlycloudy", wind_speed=16) == "windy"
    assert _forecast(condition="cloudy", wind_speed=15) == "windy"
    assert _forecast(condition="sunny", wind_speed=14.9) == "sunny"
    assert _forecast(condition="rainy", wind_speed=30) == "rain_wind"
    assert _forecast(condition="lightning-rainy", wind_speed=40) == "thunderstorm_wind"
    assert _forecast(condition="snowy", wind_speed=20) == "snow_wind"
    assert _forecast(condition="fog", wind_speed=30) == "fog_wind"
    assert _forecast(condition="hail", wind_speed=20) == "hail_wind"
    assert _forecast(condition="snowy-rainy", wind_speed=20) == "sleet_wind"
    assert _forecast(condition="hail", wind_speed=10) == "hail"
    assert _forecast(condition="sunny", wind_speed=None) == "sunny"
    assert _forecast(condition="windy", wind_speed=0) == "windy"
    assert _forecast(condition="windy-variant", wind_speed=1) == "windy"


def test_symbol_precedence_and_the_new_triggers() -> None:
    assert _forecast(alert=True, condition="sunny") == "alert"
    assert _forecast(alert=True, condition="rainy", wind_speed=40) == "alert_wind"
    assert _forecast(condition="lightning") == "thunderstorm"
    assert _forecast(condition="hail") == "hail"
    assert _forecast(condition="snowy-rainy") == "sleet"
    assert _forecast(condition="snowy") == "snow"
    assert _forecast(condition="pouring") == "heavy_rain"
    assert _forecast(condition="rainy", precipitation_probability=70) == "heavy_rain"
    assert _forecast(condition="rainy", precipitation_probability=69) == "rain"
    assert _forecast(condition="rainy", precipitation_probability=None) == "rain"
    assert _forecast(condition="snowy", precipitation_probability=90) == "snow"
    assert _forecast(condition="fog") == "fog"
    assert _forecast(condition="sunny", temperature_high=90) == "hot"
    assert _forecast(condition="sunny", temperature_high=89) == "sunny"
    assert _forecast(condition="rainy", temperature_high=100) == "rain"
    assert _forecast(condition="cloudy", temperature_low=32) == "cold"
    assert _forecast(condition="clear-night", temperature_low=31) == "cold"
    assert _forecast(condition="cloudy", temperature_low=33) == "cloudy"
    assert _forecast(condition="fog", temperature_low=0) == "fog"
    assert _forecast(condition="sunny", temperature_high=95, temperature_low=20) == "hot"
    assert _forecast(condition="sunny", temperature_high=95, wind_speed=20) == "hot_wind"
    assert _forecast(condition="cloudy", temperature_low=20, wind_speed=20) == "cold_wind"


def test_wind_units_match_home_assistant_speed_ratios() -> None:
    assert convert_wind_speed(1, "m/s", "km/h") == pytest.approx(3.6)
    assert convert_wind_speed(15, "mph", "km/h") == pytest.approx(24.14016, rel=1e-4)
    assert convert_wind_speed(25, "km/h", "m/s") == pytest.approx(25 / 3.6)
    assert convert_wind_speed(10, "kn", "km/h") == pytest.approx(18.52)
    assert convert_wind_speed(1, "ft/s", "m/s") == pytest.approx(0.3048, rel=1e-4)
    assert convert_wind_speed(10, "m/s", "mph") == pytest.approx(22.36936, rel=1e-4)
    assert default_wind_threshold("mph") == 15
    assert default_wind_threshold("km/h") == 25
    assert default_hot_threshold("F") == 90
    assert default_hot_threshold("C") == 32
    assert default_cold_threshold("F") == 32
    assert default_cold_threshold("C") == 0
    # 10 m/s is a moderate breeze in both conventions.
    assert _forecast(condition="sunny", wind_speed=convert_wind_speed(10, "m/s", "mph")) == "windy"
    assert _forecast(
        condition="sunny",
        wind_speed=convert_wind_speed(5, "m/s", "km/h"),
        wind_threshold=25,
    ) == "sunny"
    assert alert_active("on") is True
    assert alert_active("off") is False
    assert alert_active("2") is True
    assert alert_active("0") is False
    assert alert_active("unknown") is False


@pytest.mark.parametrize("condition", DRAWINGS)
def test_each_picture_fits_on_the_table(condition: str) -> None:
    text = render_weather_thr(condition, 55, 0, panel_only=False)
    parsed = parse_thr(text)
    thetas = [theta for theta, _rho in parsed]
    assert all(abs(b - a) < math.pi for a, b in zip(thetas, thetas[1:]))
    wire = thr_to_wire(text, max_points=WEATHER_MAX_POINTS)
    assert 0 < len(wire) <= WEATHER_MAX_POINTS
    assert math.ceil(len(wire) / PAGE_SIZE) <= WEATHER_MAX_PAGES
    length = 0.0
    previous = parsed[0]
    for theta, rho in parsed[1:]:
        prev_theta, prev_rho = previous
        length += math.hypot(rho - prev_rho, (theta - prev_theta) * max(rho, prev_rho))
        previous = (theta, rho)
    assert length / 0.115 / 60 < 17


# Digit widths and panel shapes that can change the path length.
WEATHER_CAP_TEMPERATURES = (
    -99, -80, -40, -20, -11, -10, -9, -5, -1,
    0, 1, 5, 9, 10, 11, 19, 20, 25, 32, 40, 55, 72, 88, 90, 99,
    100, 101, 110, 111, 155, 188, 199,
)


@pytest.mark.parametrize("condition", DRAWINGS)
@pytest.mark.parametrize("temperature", WEATHER_CAP_TEMPERATURES)
def test_every_weather_picture_and_temperature_stays_under_the_page_cap(
    condition: str, temperature: int
) -> None:
    text = render_weather_thr(condition, temperature, 0, panel_only=False)
    wire = thr_to_wire(text, max_points=WEATHER_MAX_POINTS)
    pages = math.ceil(len(wire) / PAGE_SIZE)
    assert len(wire) <= WEATHER_MAX_POINTS
    assert pages <= WEATHER_MAX_PAGES


def test_temperature_panel_is_shorter_than_the_whole_picture() -> None:
    full = len(thr_to_wire(render_weather_thr("sunny", 72, 0, panel_only=False), max_points=WEATHER_MAX_POINTS))
    panel = len(thr_to_wire(render_weather_thr("sunny", 75, 0, panel_only=True), max_points=WEATHER_MAX_POINTS))
    assert 0 < panel < full
    assert panel <= WEATHER_MAX_POINTS


def test_options_default_to_auto_unit_no_rotation_and_weather_off() -> None:
    assert weather_options_from({}) == {
        "weather_entity": "",
        "weather_unit": "auto",
        "weather_rotation": 0,
        "weather_after_pattern": False,
        "weather_cooldown_min": 30,
        "weather_wind_threshold": None,
        "weather_hot_threshold": None,
        "weather_cold_threshold": None,
        "weather_heavy_probability": None,
        "weather_alert_entity": "",
    }
    assert weather_options_from({"weather_rotation": 400, "weather_unit": "Kelvin"}) == {
        "weather_entity": "",
        "weather_unit": "auto",
        "weather_rotation": 359,
        "weather_after_pattern": False,
        "weather_cooldown_min": 30,
        "weather_wind_threshold": None,
        "weather_hot_threshold": None,
        "weather_cold_threshold": None,
        "weather_heavy_probability": None,
        "weather_alert_entity": "",
    }


def test_switch_remembers_on_or_off_and_the_option_is_only_the_first_value() -> None:
    assert initial_auto_weather(None, False) is False
    assert initial_auto_weather(None, True) is True
    assert initial_auto_weather("on", False) is True
    assert initial_auto_weather("off", True) is False
    assert initial_auto_weather("unknown", False) is False
    assert initial_auto_weather("unavailable", True) is True


def test_last_weather_time_is_stored_with_the_library() -> None:
    library = PatternLibrary()
    library.last_weather_at = 1_700_000_000.0
    library.last_weather_condition = "rain"
    library.last_weather_temperature = 48
    restored = PatternLibrary.from_dict(library.to_dict())
    assert restored.last_weather_at == 1_700_000_000.0
    assert restored.last_weather_condition == "rain"
    assert restored.last_weather_temperature == 48
    blank = PatternLibrary.from_dict({"records": [], "clean_before": False})
    assert blank.last_weather_at is None


def _allow(**overrides: object) -> bool:
    values: dict[str, object] = {
        "auto_on": True,
        "session_on": True,
        "draw_active": False,
        "finished_pattern_id": 12,
        "weather_pattern_id": 50010,
        "clean_pattern_ids": {50000},
        "now": 10_000.0,
        "last_weather_at": None,
        "cooldown_min": 30,
    }
    values.update(overrides)
    return auto_weather_allowed(**values)  # type: ignore[arg-type]


def test_auto_weather_skips_power_off_busy_weather_clean_and_cooldown() -> None:
    assert _allow() is True
    assert _allow(auto_on=False) is False
    assert _allow(session_on=False) is False
    assert _allow(draw_active=True) is False
    assert _allow(finished_pattern_id=50010) is False
    assert _allow(finished_pattern_id=50000) is False
    assert _allow(last_weather_at=10_000.0 - 29 * 60) is False
    assert _allow(last_weather_at=10_000.0 - 31 * 60) is True
    assert _allow(last_weather_at=None) is True


def test_a_finished_design_is_progress_then_a_new_pattern_or_drawing_stopping() -> None:
    watch = DesignFinish()
    assert watch.observe(session_on=True, drawing=True, progress=0.4, pattern_id=3) is None
    assert watch.observe(session_on=True, drawing=True, progress=1.0, pattern_id=3) is None
    assert watch.observe(session_on=True, drawing=True, progress=0.1, pattern_id=8) == 3
    assert watch.observe(session_on=True, drawing=True, progress=0.2, pattern_id=8) is None

    stopped = DesignFinish()
    assert stopped.observe(session_on=True, drawing=True, progress=0.5, pattern_id=4) is None
    assert stopped.observe(session_on=True, drawing=True, progress=0.995, pattern_id=4) is None
    assert stopped.observe(session_on=True, drawing=False, progress=0.995, pattern_id=4) == 4
    assert stopped.observe(session_on=True, drawing=False, progress=0.995, pattern_id=4) is None

    early = DesignFinish()
    assert early.observe(session_on=True, drawing=True, progress=0.5, pattern_id=4) is None
    assert early.observe(session_on=True, drawing=False, progress=0.5, pattern_id=4) is None

    jumped = DesignFinish()
    assert jumped.observe(session_on=True, drawing=True, progress=0.4, pattern_id=4) is None
    assert jumped.observe(session_on=True, drawing=False, progress=1.0, pattern_id=4) == 4

    # A pause right after the table switches design still reports the old 100%.
    # That is not the new design finishing (it looped Auto Weather forever).
    stale = DesignFinish()
    assert stale.observe(session_on=True, drawing=True, progress=0.5, pattern_id=50009) is None
    assert stale.observe(session_on=True, drawing=True, progress=1.0, pattern_id=50009) is None
    assert stale.observe(session_on=True, drawing=True, progress=1.0, pattern_id=40) == 50009
    assert stale.observe(session_on=True, drawing=False, progress=1.0, pattern_id=40) is None
    assert stale.observe(session_on=True, drawing=True, progress=0.02, pattern_id=40) is None
    assert stale.observe(session_on=True, drawing=True, progress=0.999, pattern_id=40) is None
    assert stale.observe(session_on=True, drawing=True, progress=0.1, pattern_id=41) == 40

    powered = DesignFinish()
    assert powered.observe(session_on=True, drawing=True, progress=1.0, pattern_id=4) is None
    assert powered.observe(session_on=False, drawing=False, progress=1.0, pattern_id=4) is None


def test_digits_only_when_the_high_changed_and_weather_is_idle_on_the_sand() -> None:
    assert temperature_panel_only(
        condition="sunny",
        temperature=75,
        last_condition="sunny",
        last_temperature=72,
        weather_pattern_id=50010,
        current_pattern_id=50010,
        drawing=False,
    )
    assert not temperature_panel_only(
        condition="rain",
        temperature=75,
        last_condition="sunny",
        last_temperature=72,
        weather_pattern_id=50010,
        current_pattern_id=50010,
        drawing=False,
    )
    assert not temperature_panel_only(
        condition="sunny",
        temperature=75,
        last_condition="sunny",
        last_temperature=72,
        weather_pattern_id=50010,
        current_pattern_id=50010,
        drawing=True,
    )
    assert not temperature_panel_only(
        condition="sunny",
        temperature=72,
        last_condition="sunny",
        last_temperature=72,
        weather_pattern_id=50010,
        current_pattern_id=50010,
        drawing=False,
    )
