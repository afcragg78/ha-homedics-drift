"""Geometric tilings clipped to the circular bed.

Each design is a set of Cartesian strokes, split at every crossing, then
traced as one ball path. Line spacing stays wider than the ball so the
grooves do not fill in. Clipped ends travel the rim, which the preview
treats as travel rather than a groove across open sand.
"""

from __future__ import annotations

import math

from .pathing import (
    DISC,
    arc,
    chinese_postman,
    clip_polyline,
    clip_segment,
    family_segments,
    finish,
    polyline,
    rim_links,
    split_crossings,
    stitch,
)


def _trace_segments(
    segments: list[tuple[tuple[float, float], tuple[float, float]]],
    *,
    split: bool = True,
    rim: bool = True,
) -> list[tuple[float, float]]:
    pieces = split_crossings(segments) if split else list(segments)
    if rim:
        pieces.extend(rim_links(pieces))
    walks = chinese_postman(pieces)
    return finish(stitch(walks))


def _hex_centers(size: float, limit: float = 0.92) -> list[tuple[float, float]]:
    centers: list[tuple[float, float]] = []
    width = math.sqrt(3) * size
    height = 1.5 * size
    rows = int(math.ceil(limit / height)) + 1
    cols = int(math.ceil(limit / width)) + 1
    for row in range(-rows, rows + 1):
        y = row * height
        shift = (width / 2) if row % 2 else 0.0
        for col in range(-cols, cols + 1):
            x = col * width + shift
            if x * x + y * y <= (limit + size) ** 2:
                centers.append((x, y))
    return centers


def _hex_vertices(cx: float, cy: float, size: float, rotation: float = math.pi / 6) -> list[tuple[float, float]]:
    return [
        (cx + size * math.cos(rotation + math.pi * index / 3), cy + size * math.sin(rotation + math.pi * index / 3))
        for index in range(6)
    ]


def _unique_edges(
    polygons: list[list[tuple[float, float]]],
) -> list[tuple[tuple[float, float], tuple[float, float]]]:
    segments: list[tuple[tuple[float, float], tuple[float, float]]] = []
    seen: set[tuple[float, float, float, float]] = set()
    for polygon in polygons:
        ring = polygon + [polygon[0]]
        for start, end in zip(ring, ring[1:], strict=False):
            left = (round(start[0], 4), round(start[1], 4))
            right = (round(end[0], 4), round(end[1], 4))
            key = (left, right) if left <= right else (right, left)
            if key in seen:
                continue
            seen.add(key)
            clipped = clip_segment(start[0], start[1], end[0], end[1], DISC)
            if clipped:
                segments.append(clipped)
    return segments


def tumbling_blocks() -> list[tuple[float, float]]:
    """Isometric cubes: a hexagonal net with a three-spoke cube in every cell."""
    size = 0.155
    polygons: list[list[tuple[float, float]]] = []
    segments: list[tuple[tuple[float, float], tuple[float, float]]] = []
    for cx, cy in _hex_centers(size):
        verts = _hex_vertices(cx, cy, size)
        polygons.append(verts)
        for spoke in (0, 2, 4):
            vx, vy = verts[spoke]
            clipped = clip_segment(cx, cy, vx, vy, DISC)
            if clipped:
                segments.append(clipped)
    segments.extend(_unique_edges(polygons))
    return _trace_segments(segments)


def honeycomb() -> list[tuple[float, float]]:
    """Honeycomb walls with a smaller hexagon woven inside every cell."""
    size = 0.148
    rotation = math.pi / 6
    # Shift so a vertex sits on the origin. The opening stroke then stays on a wall.
    ox = size * math.cos(rotation)
    oy = size * math.sin(rotation)
    polygons: list[list[tuple[float, float]]] = []
    segments: list[tuple[tuple[float, float], tuple[float, float]]] = []
    for cx, cy in _hex_centers(size, 0.93):
        outer = _hex_vertices(cx - ox, cy - oy, size, rotation=rotation)
        inner = _hex_vertices(cx - ox, cy - oy, size * 0.52, rotation=rotation)
        polygons.append(outer)
        polygons.append(inner)
        # One short bridge ties the inner hex to the cell wall so the trace
        # can enter the weave without a jump across open sand.
        clipped = clip_segment(inner[0][0], inner[0][1], outer[0][0], outer[0][1], DISC)
        if clipped:
            segments.append(clipped)
    segments.extend(_unique_edges(polygons))
    return _trace_segments(segments, split=False)


def _weave_stroke(
    horizontal: bool,
    offset: float,
    pitch: float,
    lip: float,
    notch: float,
) -> list[tuple[float, float]]:
    """One clipped ruling. Under crossings step aside so the other strand stays clear."""
    extent = 1.2
    raw = (
        clip_segment(-extent, offset, extent, offset, DISC)
        if horizontal
        else clip_segment(offset, -extent, offset, extent, DISC)
    )
    if raw is None:
        return []
    (x0, y0), (x1, y1) = raw
    start, end = (x0, x1) if horizontal else (y0, y1)
    if start > end:
        start, end = end, start
    line_index = int(round(offset / pitch))
    points: list[tuple[float, float]] = []
    cursor = start
    count = int(math.ceil(1.05 / pitch))
    for index in range(-count, count + 1):
        cross = index * pitch
        if cross <= cursor + lip or cross >= end - lip:
            continue
        over = ((index + line_index) % 2 == 0) == horizontal
        if over:
            continue
        lip_a = cross - lip
        lip_b = cross + lip
        side = notch if (line_index + index) % 2 == 0 else -notch
        if horizontal:
            detour = [(lip_a, offset), (lip_a, offset + side), (lip_b, offset + side), (lip_b, offset)]
        else:
            detour = [(offset, lip_a), (offset + side, lip_a), (offset + side, lip_b), (offset, lip_b)]
        lead = (start, offset) if horizontal else (offset, start)
        if points:
            points.extend(polyline([points[-1], detour[0]], 0.01)[1:])
        else:
            points.extend(polyline([lead, detour[0]], 0.01))
        points.extend(polyline(detour, 0.01)[1:])
        cursor = lip_b
    finish_pt = (end, offset) if horizontal else (offset, end)
    if not points:
        lead = (start, offset) if horizontal else (offset, start)
        return polyline([lead, finish_pt], 0.01)
    points.extend(polyline([points[-1], finish_pt], 0.01)[1:])
    return points


def woven_lattice() -> list[tuple[float, float]]:
    """Basket weave: over strands stay straight, under strands notch around them."""
    pitch = 0.168
    lip = 0.038
    notch = 0.048
    strokes: list[list[tuple[float, float]]] = []
    count = int(math.ceil(1.05 / pitch))
    for index in range(-count, count + 1):
        offset = index * pitch
        horizontal = _weave_stroke(True, offset, pitch, lip, notch)
        vertical = _weave_stroke(False, offset, pitch, lip, notch)
        if len(horizontal) >= 2:
            strokes.append(horizontal)
        if len(vertical) >= 2:
            strokes.append(vertical)
    return finish(stitch(strokes))


def _rim_to(start: tuple[float, float], end: tuple[float, float]) -> list[tuple[float, float]]:
    """Leave on a radius, walk the rim, and drop back in. Never cut open sand."""
    a0 = math.atan2(start[1], start[0]) if math.hypot(*start) > 1e-6 else 0.0
    a1 = math.atan2(end[1], end[0]) if math.hypot(*end) > 1e-6 else a0
    delta = (a1 - a0 + math.pi) % (2 * math.pi) - math.pi
    steps = max(2, int(abs(delta) / 0.05))
    radius = 0.968
    path: list[tuple[float, float]] = []
    if math.hypot(*start) < radius - 0.004:
        path.extend(polyline([start, (radius * math.cos(a0), radius * math.sin(a0))], 0.01)[1:])
    for index in range(1, steps + 1):
        angle = a0 + delta * index / steps
        path.append((radius * math.cos(angle), radius * math.sin(angle)))
    if math.hypot(end[0] - path[-1][0], end[1] - path[-1][1]) > 1e-4:
        path.extend(polyline([path[-1], end], 0.01)[1:])
    return path


def _twist_point(x: float, y: float, amount: float = 0.72) -> tuple[float, float]:
    rho = math.hypot(x, y)
    if rho < 1e-9:
        return (x, y)
    angle = math.atan2(y, x) + amount * rho
    return (rho * math.cos(angle), rho * math.sin(angle))


def diamond_twist() -> list[tuple[float, float]]:
    """Diamond lattice twisted around the centre, so the rulings curve."""
    spacing = 0.145
    segments: list[tuple[tuple[float, float], tuple[float, float]]] = []
    for angle in (math.pi / 4, -math.pi / 4):
        dx, dy = math.cos(angle), math.sin(angle)
        nx, ny = -dy, dx
        count = int(math.ceil(1.05 / spacing)) + 1
        for index in range(-count, count + 1):
            offset = index * spacing
            raw = [
                (nx * offset - dx * 1.2, ny * offset - dy * 1.2),
                (nx * offset + dx * 1.2, ny * offset + dy * 1.2),
            ]
            curved = [_twist_point(x, y) for x, y in polyline(raw, 0.02)]
            for run in clip_polyline(curved, DISC):
                for start, end in zip(run, run[1:], strict=False):
                    if math.hypot(end[0] - start[0], end[1] - start[1]) > 1e-4:
                        segments.append((start, end))
    return _trace_segments(segments, split=False)


def _star_points(cx: float, cy: float, size: float, heading: float) -> list[tuple[float, float]]:
    return [
        (
            cx + size * math.cos(heading + math.pi / 2 + 2 * math.pi * index / 5),
            cy + size * math.sin(heading + math.pi / 2 + 2 * math.pi * index / 5),
        )
        for index in range(5)
    ]


def _pentagram(cx: float, cy: float, size: float, heading: float) -> list[tuple[float, float]]:
    star = _star_points(cx, cy, size, heading)
    order = (0, 2, 4, 1, 3, 0)
    stroke = [star[index] for index in order]
    runs = clip_polyline(stroke, DISC)
    return max(runs, key=len) if runs else []


def _pentagon(cx: float, cy: float, size: float, heading: float) -> list[tuple[float, float]]:
    verts = _star_points(cx, cy, size, heading)
    runs = clip_polyline(verts + [verts[0]], DISC)
    return max(runs, key=len) if runs else []


def _append_star(
    path: list[tuple[float, float]],
    cx: float,
    cy: float,
    size: float,
    heading: float,
) -> None:
    """Draw one pentagram and its inner pentagon, then return to the star centre."""
    star = _star_points(cx, cy, size, heading)
    nearest = min(range(5), key=lambda index: math.hypot(star[index][0] - path[-1][0], star[index][1] - path[-1][1]))
    path.extend(polyline([path[-1], star[nearest]], 0.01)[1:])
    order = [(nearest + 2 * step) % 5 for step in range(6)]
    path.extend(polyline([star[index] for index in order], 0.01)[1:])
    pent = _star_points(cx, cy, size * 0.46, heading + math.pi / 5)
    path.extend(polyline([path[-1], pent[0]], 0.01)[1:])
    path.extend(polyline(pent + [pent[0]], 0.01)[1:])
    path.extend(polyline([path[-1], (cx, cy)], 0.01)[1:])


def _penrose_triangles(deflations: int = 4) -> list[tuple[int, tuple[float, float], tuple[float, float], tuple[float, float]]]:
    """Robinson triangles for a Penrose P3 sun, deflated into thin and thick rhombs."""
    phi = (1 + math.sqrt(5)) / 2
    triangles: list[tuple[int, tuple[float, float], tuple[float, float], tuple[float, float]]] = []
    for index in range(10):
        apex = (0.0, 0.0)
        left = (math.cos((2 * index - 1) * math.pi / 10), math.sin((2 * index - 1) * math.pi / 10))
        right = (math.cos((2 * index + 1) * math.pi / 10), math.sin((2 * index + 1) * math.pi / 10))
        if index % 2 == 0:
            left, right = right, left
        triangles.append((0, apex, left, right))
    for _ in range(deflations):
        nxt: list[tuple[int, tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        for color, apex, left, right in triangles:
            if color == 0:
                split = (
                    apex[0] + (left[0] - apex[0]) / phi,
                    apex[1] + (left[1] - apex[1]) / phi,
                )
                nxt.append((0, right, split, left))
                nxt.append((1, split, right, apex))
            else:
                split_a = (
                    left[0] + (apex[0] - left[0]) / phi,
                    left[1] + (apex[1] - left[1]) / phi,
                )
                split_b = (
                    left[0] + (right[0] - left[0]) / phi,
                    left[1] + (right[1] - left[1]) / phi,
                )
                nxt.append((1, split_b, right, apex))
                nxt.append((1, split_a, split_b, left))
                nxt.append((0, split_b, split_a, apex))
        triangles = nxt
    return triangles


def penrose_stars() -> list[tuple[float, float]]:
    """Penrose P3 rhomb tiling, clipped to the circular bed."""
    triangles = _penrose_triangles(4)
    scale = 1.08
    triangles = [
        (color, (a[0] * scale, a[1] * scale), (b[0] * scale, b[1] * scale), (c[0] * scale, c[1] * scale))
        for color, a, b, c in triangles
    ]

    def edge_key(start: tuple[float, float], end: tuple[float, float]) -> tuple[tuple[float, float], tuple[float, float]]:
        left = (round(start[0], 5), round(start[1], 5))
        right = (round(end[0], 5), round(end[1], 5))
        return (left, right) if left <= right else (right, left)

    owners: dict[tuple[tuple[float, float], tuple[float, float]], list[int]] = {}
    geometry: dict[tuple[tuple[float, float], tuple[float, float]], tuple[tuple[float, float], tuple[float, float]]] = {}
    for index, (_color, apex, left, right) in enumerate(triangles):
        for start, end in ((apex, left), (left, right), (right, apex)):
            key = edge_key(start, end)
            owners.setdefault(key, []).append(index)
            geometry[key] = (start, end)
    def _rhomb_diagonal(ids: list[int], shared: tuple[tuple[float, float], tuple[float, float]]) -> bool:
        """True when two triangles share the diagonal of one rhomb."""
        if len(ids) != 2:
            return False
        corners: list[tuple[float, float]] = []
        for triangle_id in ids:
            for point in triangles[triangle_id][1:]:
                if all(math.hypot(point[0] - other[0], point[1] - other[1]) > 1e-4 for other in corners):
                    corners.append(point)
        if len(corners) != 4:
            return False

        def on_shared(point: tuple[float, float]) -> bool:
            return any(math.hypot(point[0] - end[0], point[1] - end[1]) <= 1e-4 for end in shared)

        opposite = [point for point in corners if not on_shared(point)]
        if len(opposite) != 2:
            return False
        # A rhomb has four equal sides. The other diagonal is longer or shorter
        # and must not be counted as a side.
        sides = [
            math.hypot(shared_end[0] - corner[0], shared_end[1] - corner[1])
            for shared_end in shared
            for corner in opposite
        ]
        return max(sides) - min(sides) < 0.02

    segments: list[tuple[tuple[float, float], tuple[float, float]]] = []
    for key, ids in owners.items():
        # Drop the shared diagonal so each pair of Robinson triangles reads as one rhomb.
        if _rhomb_diagonal(ids, geometry[key]):
            continue
        start, end = geometry[key]
        clipped = clip_segment(start[0], start[1], end[0], end[1], DISC)
        if clipped:
            segments.append(clipped)
    return _trace_segments(segments)


def _run_length(points: list[tuple[float, float]]) -> float:
    return sum(
        math.hypot(end[0] - start[0], end[1] - start[1])
        for start, end in zip(points, points[1:], strict=False)
    )


def _scale_row(y: float, radius: float, shift: float) -> list[tuple[float, float]]:
    """One clipped row of scales. Tiny rim hooks are dropped; the row stays joined."""
    cols = int(math.ceil(1.2 / (2 * radius))) + 1
    wave: list[tuple[float, float]] = []
    for col in range(-cols, cols + 1):
        cx = col * 2 * radius + shift
        piece = arc(cx, y, radius, math.pi, -math.pi, steps=18)
        wave.extend(piece[1 if wave else 0 :])
    runs = [run for run in clip_polyline(wave, 0.948) if _run_length(run) >= radius * 0.85]
    if not runs:
        return []
    return list(max(runs, key=_run_length))


def _along_row(
    path: list[tuple[float, float]],
    stroke: list[tuple[float, float]],
    target: tuple[float, float],
) -> None:
    """Retrace a drawn row to ``target`` instead of cutting back across the sand."""
    if math.hypot(path[-1][0] - target[0], path[-1][1] - target[1]) <= 0.02:
        return
    forward = min(range(len(stroke)), key=lambda index: math.hypot(stroke[index][0] - path[-1][0], stroke[index][1] - path[-1][1]))
    goal = min(range(len(stroke)), key=lambda index: math.hypot(stroke[index][0] - target[0], stroke[index][1] - target[1]))
    if forward <= goal:
        path.extend(stroke[forward : goal + 1])
    else:
        path.extend(reversed(stroke[goal : forward + 1]))


def interlocking_scales() -> list[tuple[float, float]]:
    """Overlapping wave scales, row by row, joined only along the rim."""
    radius = 0.115
    row_step = 0.095
    rows = int(math.ceil(0.92 / row_step))
    strokes: list[list[tuple[float, float]]] = []
    for row in range(-rows, rows + 1):
        y = row * row_step
        # Even rows shift by one radius so a joint of the centre row sits on
        # the origin. The opening stroke can then start on that joint.
        shift = radius if row % 2 == 0 else 0.0
        stroke = _scale_row(y, radius, shift)
        # A rim fragment shorter than two scales reads as a loose arc or an X.
        if len(stroke) >= 2 and _run_length(stroke) >= radius * 6:
            strokes.append(stroke)
    if not strokes:
        return finish([(0.0, 0.0), (0.02, 0.0)])
    centre = min(range(len(strokes)), key=lambda index: min(abs(point[1]) for point in strokes[index]))
    drawn = strokes[centre]
    start = min(range(len(drawn)), key=lambda index: math.hypot(*drawn[index]))
    path: list[tuple[float, float]] = [(0.0, 0.0)]
    if math.hypot(*drawn[start]) > 1e-4:
        path.extend(polyline([(0.0, 0.0), drawn[start]], 0.01)[1:])
    # Draw the centre row out to one end, travel the rim to the other end,
    # and come back along the row so both halves are drawn without a chord.
    path.extend(drawn[start + 1 :])
    path.extend(_rim_to(path[-1], drawn[0]))
    path.extend(drawn[1 : start + 1])
    going_right = True
    order = list(range(centre + 1, len(strokes))) + list(range(centre - 1, -1, -1))
    for index in order:
        stroke = strokes[index]
        # Leave the row just drawn along that same row, out to the rim.
        rim_end = drawn[-1] if going_right else drawn[0]
        _along_row(path, drawn, rim_end)
        ordered = stroke if going_right else list(reversed(stroke))
        path.extend(_rim_to(path[-1], ordered[0]))
        path.extend(ordered[1:])
        drawn = stroke
        going_right = not going_right
    return finish(path)


def triangular_kaleidoscope() -> list[tuple[float, float]]:
    """Equilateral triangle lattice with six-fold symmetry."""
    spacing = 0.132
    segments = []
    for angle in (0.0, math.pi / 3, 2 * math.pi / 3):
        segments.extend(family_segments(angle, spacing * math.sqrt(3) / 2, DISC))
    return _trace_segments(segments)


def cairo_pentagon() -> list[tuple[float, float]]:
    """Cairo pentagonal tiling built from alternating segments in a square grid."""
    side = 0.172
    # Segment length that makes every pentagon side equal.
    half = side * (math.sqrt(7) - 1) / 6
    segments: list[tuple[tuple[float, float], tuple[float, float]]] = []
    seen: set[tuple[float, float, float, float]] = set()
    count = int(math.ceil(1.15 / side)) + 1

    def add(start: tuple[float, float], end: tuple[float, float]) -> None:
        left = (round(start[0], 4), round(start[1], 4))
        right = (round(end[0], 4), round(end[1], 4))
        key = (*left, *right) if left <= right else (*right, *left)
        if key in seen:
            return
        seen.add(key)
        clipped = clip_segment(start[0], start[1], end[0], end[1], DISC)
        if clipped:
            segments.append(clipped)

    # Shift by half a square so a pentagon corner sits near the origin.
    shift = side / 2
    for row in range(-count, count + 1):
        for col in range(-count, count + 1):
            x0 = col * side - shift
            y0 = row * side - shift
            cx, cy = x0 + side / 2, y0 + side / 2
            if (col + row) % 2 == 0:
                left = (cx - half, cy)
                right = (cx + half, cy)
                add(left, right)
                add(left, (x0, y0))
                add(left, (x0, y0 + side))
                add(right, (x0 + side, y0))
                add(right, (x0 + side, y0 + side))
            else:
                bottom = (cx, cy - half)
                top = (cx, cy + half)
                add(bottom, top)
                add(bottom, (x0, y0))
                add(bottom, (x0 + side, y0))
                add(top, (x0, y0 + side))
                add(top, (x0 + side, y0 + side))
    return _trace_segments(segments, split=False)


DESIGNS = {
    "tumbling-blocks": tumbling_blocks,
    "honeycomb": honeycomb,
    "woven-lattice": woven_lattice,
    "diamond-twist": diamond_twist,
    "penrose-stars": penrose_stars,
    "interlocking-scales": interlocking_scales,
    "triangular-kaleidoscope": triangular_kaleidoscope,
    "cairo-pentagon": cairo_pentagon,
}


def tessellation_polar(key: str) -> list[tuple[float, float]]:
    return DESIGNS[key]()
