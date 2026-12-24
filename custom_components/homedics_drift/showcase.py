"""Dense showcase drawings for a 16-inch Drift table.

Each design is generated from geometry, sampled in Cartesian space, and
returned as one unwrapped polar path. Separate circles meet at a shared
point, so the ball does not drop from the rim across open sand.
"""

from __future__ import annotations

import math

from .pathing import (
    DISC,
    arc,
    chinese_postman,
    circle,
    clip_polyline,
    clip_segment,
    finish,
    polyline,
    rim_links,
    split_crossings,
    stitch,
)


def _circle_hits(
    a: tuple[float, float],
    b: tuple[float, float],
    radius: float,
) -> list[tuple[float, float]]:
    """The two points where equal circles centred at a and b cross."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    dist = math.hypot(dx, dy)
    if dist < 1e-6 or dist > 2 * radius - 1e-6:
        return []
    mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    height = math.sqrt(max(0.0, radius * radius - (dist / 2) ** 2))
    px, py = -dy / dist, dx / dist
    return [
        (mid[0] + px * height, mid[1] + py * height),
        (mid[0] - px * height, mid[1] - py * height),
    ]


def _circle_tour(centers: list[tuple[float, float]], radius: float) -> list[tuple[float, float]]:
    """Draw overlapping circles, moving only across a shared crossing."""
    unused = set(range(len(centers)))
    # Prefer a circle that already passes through the origin, so the path can
    # start on the design instead of cutting a spoke across open sand.
    on_origin = [
        index
        for index in unused
        if abs(math.hypot(*centers[index]) - radius) < 1e-3
    ]
    if on_origin:
        start = min(on_origin)
        cx, cy = centers[start]
        heading = math.atan2(-cy, -cx)
        path = arc(cx, cy, radius, heading, 2 * math.pi)
    else:
        start = min(unused, key=lambda index: math.hypot(*centers[index]))
        path = circle(centers[start][0], centers[start][1], radius)
    unused.remove(start)
    stack = [start]
    current = start
    while unused:
        cx, cy = centers[current]
        neighbours = [
            index
            for index in unused
            if math.hypot(centers[index][0] - cx, centers[index][1] - cy) <= radius * 1.05
        ]
        if not neighbours:
            if len(stack) < 2:
                break
            stack.pop()
            previous = stack[-1]
            # Retrace the circle already drawn until the earlier centre is current again.
            hits = _circle_hits(centers[current], centers[previous], radius)
            if hits and path:
                target = min(hits, key=lambda point: math.hypot(point[0] - path[-1][0], point[1] - path[-1][1]))
                heading = math.atan2(path[-1][1] - cy, path[-1][0] - cx)
                goal = math.atan2(target[1] - cy, target[0] - cx)
                delta = (goal - heading + math.pi) % (2 * math.pi) - math.pi
                path.extend(arc(cx, cy, radius, heading, delta)[1:])
            current = previous
            continue
        nxt = min(neighbours, key=lambda index: math.hypot(centers[index][0] - cx, centers[index][1] - cy))
        hits = _circle_hits(centers[current], centers[nxt], radius)
        if hits and path:
            target = min(hits, key=lambda point: math.hypot(point[0] - path[-1][0], point[1] - path[-1][1]))
            heading = math.atan2(path[-1][1] - cy, path[-1][0] - cx)
            goal = math.atan2(target[1] - cy, target[0] - cx)
            delta = (goal - heading + math.pi) % (2 * math.pi) - math.pi
            path.extend(arc(cx, cy, radius, heading, delta)[1:])
            start_angle = math.atan2(target[1] - centers[nxt][1], target[0] - centers[nxt][0])
        else:
            start_angle = 0.0
        path.extend(arc(centers[nxt][0], centers[nxt][1], radius, start_angle, 2 * math.pi)[1:])
        unused.remove(nxt)
        stack.append(nxt)
        current = nxt
    return path


def _frame_from_path(path: list[tuple[float, float]], frame: float = 0.935) -> list[tuple[float, float]]:
    """Retrace to the outermost point, step out on a radius, and close a frame ring."""
    outer_pt = max(path, key=lambda point: math.hypot(*point))
    nearest = min(range(len(path)), key=lambda index: math.hypot(path[index][0] - outer_pt[0], path[index][1] - outer_pt[1]))
    if nearest < len(path) - 1:
        path.extend(reversed(path[nearest:-1]))
    heading = math.atan2(path[-1][1], path[-1][0])
    path.extend(polyline([path[-1], (frame * math.cos(heading), frame * math.sin(heading))], 0.01)[1:])
    path.extend(arc(0.0, 0.0, frame, heading, 2 * math.pi)[1:])
    return path


def _leave_on_tip(path: list[tuple[float, float]], rank: list[tuple[float, float]]) -> None:
    """Walk a drawn rank out to a tip so the frame join does not cross open sand."""
    tip = max(range(len(rank)), key=lambda index: math.hypot(*rank[index]))
    path.extend(rank[1 : tip + 1])


def flower_of_life() -> list[tuple[float, float]]:
    """Nineteen overlapping circles of the Flower of Life, filling the table."""
    radius = 0.306
    centers = [(0.0, 0.0)]
    for index in range(6):
        angle = math.pi / 6 + 2 * math.pi * index / 6
        centers.append((radius * math.cos(angle), radius * math.sin(angle)))
    for index in range(6):
        angle = math.pi / 6 + 2 * math.pi * index / 6
        centers.append((2 * radius * math.cos(angle), 2 * radius * math.sin(angle)))
        mid = angle + math.pi / 6
        centers.append((math.sqrt(3) * radius * math.cos(mid), math.sqrt(3) * radius * math.sin(mid)))
    path = _circle_tour(centers, radius)
    return finish(_frame_from_path(path, 0.932))


def _petal_rank(petals: int, inner: float, outer: float, phase: float, pinch: float) -> list[tuple[float, float]]:
    rank: list[tuple[float, float]] = []
    steps = 26
    half = math.pi / petals * 0.92
    for copy in range(petals):
        center = phase + 2 * math.pi * copy / petals
        for index in range(steps + 1):
            unit = index / steps
            angle = center + (unit - 0.5) * 2 * half
            rho = inner + (outer - inner) * math.sin(math.pi * unit) ** pinch
            rank.append((rho * math.cos(angle), rho * math.sin(angle)))
    return rank


def _join_on_ring(path: list[tuple[float, float]], target: tuple[float, float], radius: float) -> None:
    """Walk the current ring to the target heading, then step out to the target."""
    heading = math.atan2(path[-1][1], path[-1][0])
    goal = math.atan2(target[1], target[0])
    delta = (goal - heading + math.pi) % (2 * math.pi) - math.pi
    path.extend(arc(0.0, 0.0, radius, heading, delta)[1:])
    path.extend(polyline([path[-1], target], 0.01)[1:])


def layered_mandala() -> list[tuple[float, float]]:
    """Concentric rings of petals and stars, joined on the rings rather than a hub spoke."""
    hub = 0.13
    path = _hub_start(hub)
    _seed_spokes(path, hub)
    ring = hub
    for petals, inner, outer, pinch in (
        (8, 0.16, 0.34, 1.35),
        (12, 0.32, 0.52, 1.15),
        (16, 0.50, 0.70, 1.05),
        (24, 0.68, 0.91, 0.95),
    ):
        rank = _petal_rank(petals, inner, outer, 0.0, pinch)
        _join_on_ring(path, rank[0], ring)
        path.extend(rank[1:])
        # Close the rank on its inner radius so the next join stays on a drawn curve.
        path.extend(polyline([path[-1], rank[0]], 0.01)[1:])
        ring = math.hypot(*rank[0])
        outer_rank = rank
    for points, radius, skip in ((12, 0.58, 5), (16, 0.8, 6)):
        verts = [
            (
                radius * math.cos(-math.pi / 2 + 2 * math.pi * index / points),
                radius * math.sin(-math.pi / 2 + 2 * math.pi * index / points),
            )
            for index in range(points)
        ]
        cursor = 0
        star = [verts[0]]
        for _ in range(points):
            cursor = (cursor + skip) % points
            star.append(verts[cursor])
        _join_on_ring(path, star[0], ring)
        path.extend(star[1:])
        ring = radius
    # Return to the outer petal rank and leave from a tip, not from a star vertex.
    _join_on_ring(path, outer_rank[0], ring)
    _leave_on_tip(path, outer_rank)
    heading = math.atan2(path[-1][1], path[-1][0])
    path.extend(polyline([path[-1], (0.93 * math.cos(heading), 0.93 * math.sin(heading))], 0.01)[1:])
    path.extend(arc(0.0, 0.0, 0.93, heading, 2 * math.pi)[1:])
    return finish(path)


def _arm_curves(
    phase: float,
    turns: float,
    core: float,
    outer: float,
    half_width: float,
    steps: int,
) -> tuple[list[tuple[float, float]], list[tuple[float, float]], list[tuple[float, float]]]:
    lead: list[tuple[float, float]] = []
    trail: list[tuple[float, float]] = []
    ridge: list[tuple[float, float]] = []
    for index in range(steps + 1):
        unit = index / steps
        theta = phase + turns * 2 * math.pi * unit
        rho = core + (outer - core) * (unit**0.82)
        ahead = min(1.0, unit + 0.004)
        theta_ahead = phase + turns * 2 * math.pi * ahead
        rho_ahead = core + (outer - core) * (ahead**0.82)
        x, y = rho * math.cos(theta), rho * math.sin(theta)
        tangent_x = rho_ahead * math.cos(theta_ahead) - x
        tangent_y = rho_ahead * math.sin(theta_ahead) - y
        length = math.hypot(tangent_x, tangent_y)
        if length < 1e-6 and lead:
            # The last sample looks ahead of itself. Keep the previous heading
            # so the arm still has width for a rounded tip.
            prev = ridge[-1]
            tangent_x, tangent_y = x - prev[0], y - prev[1]
            length = math.hypot(tangent_x, tangent_y) or 1.0
        elif length < 1e-6:
            length = 1.0
        normal_x, normal_y = -tangent_y / length, tangent_x / length
        width = half_width * (0.62 + 0.38 * math.sin(math.pi * unit))
        lead.append((x + normal_x * width, y + normal_y * width))
        trail.append((x - normal_x * width, y - normal_y * width))
        ridge.append((x, y))
    return lead, trail, ridge


def _round_tip(
    lead_end: tuple[float, float],
    trail_end: tuple[float, float],
    ridge_end: tuple[float, float],
) -> list[tuple[float, float]]:
    """Semicircle from the lead edge to the trail edge, bulging past the ridge."""
    cx = (lead_end[0] + trail_end[0]) / 2
    cy = (lead_end[1] + trail_end[1]) / 2
    radius = math.hypot(lead_end[0] - cx, lead_end[1] - cy) or 0.02
    start = math.atan2(lead_end[1] - cy, lead_end[0] - cx)
    plus = arc(cx, cy, radius, start, math.pi, steps=16)
    minus = arc(cx, cy, radius, start, -math.pi, steps=16)
    # The ridge ends on the lead-trail midpoint, so pick the semicircle that
    # continues outward from the table centre instead of folding back up the arm.
    def reach(curve: list[tuple[float, float]]) -> float:
        mid = curve[len(curve) // 2]
        return math.hypot(*mid)

    return plus if reach(plus) >= reach(minus) else minus


def spiral_galaxy() -> list[tuple[float, float]]:
    """Four ribbon arms winding out from a core, with a ridge in each arm."""
    turns = 0.95
    half_width = 0.046
    core = 0.105
    outer = 0.90
    steps = 220
    arms = [
        _arm_curves(arm * 2 * math.pi / 4 + 0.35, turns, core, outer, half_width, steps)
        for arm in range(4)
    ]
    path = [(0.0, 0.0)]
    # A short core spiral fills the nucleus, so the opening stroke is not a bare tick.
    spiral_steps = 48
    for index in range(1, spiral_steps + 1):
        unit = index / spiral_steps
        rho = core * unit
        theta = unit * 2.4 * math.pi
        path.append((rho * math.cos(theta), rho * math.sin(theta)))
    start_angle = 2.4 * math.pi
    path.extend(circle(0.0, 0.0, core, start=start_angle)[1:])
    heading = start_angle
    for lead, trail, ridge in arms:
        goal = math.atan2(lead[0][1], lead[0][0])
        delta = (goal - heading + math.pi) % (2 * math.pi) - math.pi
        path.extend(arc(0.0, 0.0, core, heading, delta)[1:])
        path.extend(polyline([path[-1], lead[0]], 0.01)[1:])
        path.extend(lead[1:])
        path.extend(_round_tip(lead[-1], trail[-1], ridge[-1])[1:])
        path.extend(list(reversed(trail))[1:])
        back = trail[0]
        path.extend(
            polyline(
                [path[-1], (core * math.cos(math.atan2(back[1], back[0])), core * math.sin(math.atan2(back[1], back[0])))],
                0.01,
            )[1:]
        )
        heading = math.atan2(path[-1][1], path[-1][0])
        # A ridge down the middle of the arm, drawn out and back on the core.
        ridge_goal = math.atan2(ridge[0][1], ridge[0][0])
        delta = (ridge_goal - heading + math.pi) % (2 * math.pi) - math.pi
        path.extend(arc(0.0, 0.0, core, heading, delta)[1:])
        path.extend(polyline([path[-1], ridge[0]], 0.01)[1:])
        # Stop the ridge short of the tip so it does not poke through the cap.
        path.extend(ridge[1:-10])
        path.extend(reversed(ridge[1:-10]))
        path.extend(
            polyline(
                [path[-1], (core * math.cos(ridge_goal), core * math.sin(ridge_goal))],
                0.01,
            )[1:]
        )
        heading = ridge_goal
    # Leave along the first arm and step out from the outer point of its cap.
    lead, trail, ridge = arms[0]
    goal = math.atan2(ridge[0][1], ridge[0][0])
    delta = (goal - heading + math.pi) % (2 * math.pi) - math.pi
    path.extend(arc(0.0, 0.0, core, heading, delta)[1:])
    path.extend(polyline([path[-1], ridge[0]], 0.01)[1:])
    path.extend(ridge[1:-10])
    cap = _round_tip(lead[-1], trail[-1], ridge[-1])
    outer_tip = max(cap, key=lambda point: math.hypot(*point))
    path.extend(polyline([path[-1], outer_tip], 0.01)[1:])
    heading = math.atan2(path[-1][1], path[-1][0])
    # The arm tips now reach the frame, so the exit is a short step, not a spoke
    # across the open sand outside the galaxy.
    frame = 0.935
    if math.hypot(*path[-1]) < frame - 0.004:
        path.extend(polyline([path[-1], (frame * math.cos(heading), frame * math.sin(heading))], 0.01)[1:])
    path.extend(arc(0.0, 0.0, frame, heading, 2 * math.pi)[1:])
    return finish(path)


def _on_hub(path: list[tuple[float, float]], angle: float, hub: float) -> None:
    """Walk the hub ring to ``angle`` without crossing the centre."""
    heading = math.atan2(path[-1][1], path[-1][0])
    delta = (angle - heading + math.pi) % (2 * math.pi) - math.pi
    path.extend(arc(0.0, 0.0, hub, heading, delta)[1:])


def _hub_start(hub: float, angle: float = 0.0) -> list[tuple[float, float]]:
    """Start at the centre and close the hub ring, so the opening stroke stays inside it."""
    path = [(0.0, 0.0)]
    tip = (hub * math.cos(angle), hub * math.sin(angle))
    path.extend(polyline([(0.0, 0.0), tip], 0.01)[1:])
    path.extend(circle(0.0, 0.0, hub, start=angle)[1:])
    return path


def _seed_spokes(path: list[tuple[float, float]], hub: float, spokes: int = 8) -> None:
    """Short rays inside the hub, so the opening stem reads as a seed mark."""
    for index in range(spokes):
        angle = 2 * math.pi * index / spokes
        _on_hub(path, angle, hub)
        inner = (0.03 * math.cos(angle), 0.03 * math.sin(angle))
        path.extend(polyline([path[-1], inner], 0.01)[1:])
        path.extend(polyline([inner, (hub * math.cos(angle), hub * math.sin(angle))], 0.01)[1:])


def _ray_reach(origin: tuple[float, float], angle: float, limit: float) -> float:
    """Distance from ``origin`` to the disc of radius ``limit`` along ``angle``."""
    ox, oy = origin
    dx, dy = math.cos(angle), math.sin(angle)
    b = ox * dx + oy * dy
    c = ox * ox + oy * oy - limit * limit
    disc = b * b - c
    if disc <= 0:
        return 0.2
    return max(0.08, -b + math.sqrt(disc))


def _chladni_value(x: float, y: float, n: int = 5, m: int = 3, reach: float = 0.94) -> float:
    """Square-plate Chladni field, mapped onto the table."""
    scale_x = x / reach
    scale_y = y / reach
    return math.sin(n * math.pi * scale_x) * math.sin(m * math.pi * scale_y) - math.sin(
        m * math.pi * scale_x
    ) * math.sin(n * math.pi * scale_y)


def _zero_crossing(
    a: tuple[float, float],
    b: tuple[float, float],
    va: float,
    vb: float,
) -> tuple[float, float]:
    if abs(va - vb) < 1e-12:
        return ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    t = va / (va - vb)
    t = min(1.0, max(0.0, t))
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


def _chladni_segments(cells: int = 84, reach: float = 0.94) -> list[tuple[tuple[float, float], tuple[float, float]]]:
    """Marching-squares segments of the Chladni nodal set, clipped to the disc."""
    step = 2 * reach / cells
    # Offset by half a cell so samples do not land on the axes, where this
    # field is exactly zero and the nodal cross would otherwise break.
    origin = -reach + step * 0.5
    grid = [
        [
            _chladni_value(origin + col * step, origin + row * step)
            for col in range(cells)
        ]
        for row in range(cells)
    ]
    segments: list[tuple[tuple[float, float], tuple[float, float]]] = []
    for row in range(cells - 1):
        for col in range(cells - 1):
            x0 = origin + col * step
            y0 = origin + row * step
            corners = (
                ((x0, y0), grid[row][col]),
                ((x0 + step, y0), grid[row][col + 1]),
                ((x0 + step, y0 + step), grid[row + 1][col + 1]),
                ((x0, y0 + step), grid[row + 1][col]),
            )
            bits = 0
            for index, (_point, value) in enumerate(corners):
                if value >= 0:
                    bits |= 1 << index
            if bits in (0, 15):
                continue
            crossings: list[tuple[float, float]] = []
            edges = ((0, 1), (1, 2), (2, 3), (3, 0))
            hit = [False, False, False, False]
            points: list[tuple[float, float] | None] = [None, None, None, None]
            for edge, (i, j) in enumerate(edges):
                va, vb = corners[i][1], corners[j][1]
                if (va >= 0) != (vb >= 0):
                    hit[edge] = True
                    points[edge] = _zero_crossing(corners[i][0], corners[j][0], va, vb)
            active = [points[edge] for edge in range(4) if hit[edge] and points[edge] is not None]
            if len(active) == 2:
                segments.append((active[0], active[1]))
            elif len(active) == 4:
                # Saddle: pair crossings by the sign of the cell centre.
                centre = _chladni_value(x0 + step / 2, y0 + step / 2)
                if (centre >= 0) == (corners[0][1] >= 0):
                    segments.append((points[0], points[3]))  # type: ignore[arg-type]
                    segments.append((points[1], points[2]))  # type: ignore[arg-type]
                else:
                    segments.append((points[0], points[1]))  # type: ignore[arg-type]
                    segments.append((points[2], points[3]))  # type: ignore[arg-type]
            del crossings
    clipped: list[tuple[tuple[float, float], tuple[float, float]]] = []
    for start, end in segments:
        piece = clip_segment(start[0], start[1], end[0], end[1], DISC)
        if piece and math.hypot(piece[1][0] - piece[0][0], piece[1][1] - piece[0][1]) > 1e-4:
            clipped.append(piece)
    # Marching squares leaves a small gap at the origin, where the axes and
    # diagonals should cross. Replace that knot with exact spokes.
    kept = [
        (start, end)
        for start, end in clipped
        if math.hypot(*start) >= 0.05 or math.hypot(*end) >= 0.05
    ]
    for index in range(8):
        angle = index * math.pi / 4
        reach = 0.056 if index % 2 == 0 else 0.056 * math.sqrt(2)
        kept.append(((0.0, 0.0), (reach * math.cos(angle), reach * math.sin(angle))))
    return kept


def chladni_field() -> list[tuple[float, float]]:
    """Nodal curves of a Chladni plate, traced as one continuous path."""
    segments = _chladni_segments()
    pieces = split_crossings(segments)
    pieces.extend(rim_links(pieces))
    return finish(stitch(chinese_postman(pieces)))


def _square_vertices(radius: float, turn: float) -> list[tuple[float, float]]:
    return [
        (
            radius * math.cos(turn + math.pi / 4 + math.pi / 2 * corner),
            radius * math.sin(turn + math.pi / 4 + math.pi / 2 * corner),
        )
        for corner in range(4)
    ]


def _nearest_on_square(
    verts: list[tuple[float, float]],
    point: tuple[float, float],
) -> tuple[tuple[float, float], int]:
    """Closest point on a square, and the edge that point sits on."""
    best: tuple[float, tuple[float, float], int] | None = None
    for edge in range(4):
        x0, y0 = verts[edge]
        x1, y1 = verts[(edge + 1) % 4]
        dx, dy = x1 - x0, y1 - y0
        span = dx * dx + dy * dy or 1.0
        along = max(0.0, min(1.0, ((point[0] - x0) * dx + (point[1] - y0) * dy) / span))
        candidate = (x0 + dx * along, y0 + dy * along)
        distance = math.hypot(candidate[0] - point[0], candidate[1] - point[1])
        if best is None or distance < best[0]:
            best = (distance, candidate, edge)
    if best is None:
        return verts[0], 0
    return best[1], best[2]


def hypnotic_tunnel() -> list[tuple[float, float]]:
    """Nested squares that rotate as they grow, joined only between neighbours."""
    path: list[tuple[float, float]] = [(0.0, 0.0)]
    rings = 18
    last_verts: list[tuple[float, float]] = []
    last_hit = (0.0, 0.0)
    last_edge = 0
    for index in range(1, rings + 1):
        radius = 0.055 + 0.84 * index / rings
        turn = index * 0.11
        verts = _square_vertices(radius, turn)
        peak = max(math.hypot(x, y) for x, y in verts)
        if peak > 0.90:
            verts = [(x * 0.90 / peak, y * 0.90 / peak) for x, y in verts]
        if index == 1:
            # Fill the first square with its inscribed circle, then step onto
            # the nearest wall. A corner diagonal left a slash across the middle.
            hub = radius / math.sqrt(2) * 0.992
            path = _hub_start(hub, angle=math.pi / 2)
            hit, edge = _nearest_on_square(verts, path[-1])
            _on_hub(path, math.atan2(hit[1], hit[0]), hub)
            path.extend(polyline([path[-1], hit], 0.01)[1:])
            order = [verts[(edge + 1 + step) % 4] for step in range(4)] + [hit]
            path.extend(polyline([hit, *order], 0.01)[1:])
        else:
            # Step to the nearest point on the next square. A shared ray from
            # the centre drew one long spoke across every ring.
            hit, edge = _nearest_on_square(verts, path[-1])
            path.extend(polyline([path[-1], hit], 0.01)[1:])
            order = [verts[(edge + 1 + step) % 4] for step in range(4)] + [hit]
            path.extend(polyline([hit, *order], 0.01)[1:])
        # Leave from a corner. Returning to the wall hit and stepping outward
        # continued the centre spoke through the inner rings.
        corner_a = verts[edge]
        corner_b = verts[(edge + 1) % 4]
        leave = corner_a if math.hypot(*corner_a) >= math.hypot(*corner_b) else corner_b
        path.extend(polyline([path[-1], leave], 0.01)[1:])
        last_verts = verts
        last_hit = leave
        last_edge = edge
    # Leave from the outer corner nearest the rim. Continuing past the last
    # square on the join cuts a line across the open sand.
    corner_a = last_verts[last_edge]
    corner_b = last_verts[(last_edge + 1) % 4]
    corner = corner_a if math.hypot(*corner_a) >= math.hypot(*corner_b) else corner_b
    # The exit corner sits on the edge just drawn, so this step retraces the square.
    path.extend(polyline([path[-1], corner], 0.01)[1:])
    heading = math.atan2(corner[1], corner[0])
    path.extend(polyline([path[-1], (0.935 * math.cos(heading), 0.935 * math.sin(heading))], 0.01)[1:])
    path.extend(arc(0.0, 0.0, 0.935, heading, 2 * math.pi)[1:])
    return finish(path)


def astrolabe() -> list[tuple[float, float]]:
    """Astrolabe rings, an offset ecliptic, and star pointers drawn out and back."""
    hub = 0.12
    path = _hub_start(hub)
    heading = 0.0
    for rho in (0.28, 0.44, 0.60, 0.76, 0.90):
        path.extend(polyline([path[-1], (rho * math.cos(heading), rho * math.sin(heading))], 0.01)[1:])
        path.extend(arc(0.0, 0.0, rho, heading, 2 * math.pi)[1:])
        heading = math.atan2(path[-1][1], path[-1][0])
        path.extend(polyline([path[-1], (hub * math.cos(heading), hub * math.sin(heading))], 0.01)[1:])
    ecliptic = circle(0.0, 0.12, 0.46)
    _join_on_ring(path, ecliptic[0], hub)
    path.extend(ecliptic[1:])
    tips = (
        (0.0, 0.74),
        (0.52, 0.4),
        (0.58, -0.16),
        (0.2, -0.66),
        (-0.36, -0.54),
        (-0.66, 0.04),
        (-0.38, 0.54),
    )
    for tx, ty in tips:
        angle = math.atan2(ty, tx)
        reach = math.hypot(tx, ty)
        _on_hub(path, angle, hub)
        path.extend(polyline([path[-1], (tx, ty)], 0.01)[1:])
        path.extend(circle(tx, ty, 0.034)[1:])
        path.extend(polyline([path[-1], (hub * math.cos(angle), hub * math.sin(angle))], 0.01)[1:])
        del reach
    _on_hub(path, 0.0, hub)
    path.extend(polyline([path[-1], (0.90, 0.0)], 0.01)[1:])
    path.extend(polyline([path[-1], (-0.90, 0.0)], 0.01)[1:])
    path.extend(polyline([path[-1], (hub * -1, 0.0)], 0.01)[1:])
    _on_hub(path, math.pi / 2, hub)
    path.extend(polyline([path[-1], (0.0, 0.90)], 0.01)[1:])
    path.extend(polyline([path[-1], (0.0, -0.90)], 0.01)[1:])
    path.extend(polyline([path[-1], (0.0, -0.935)], 0.01)[1:])
    path.extend(arc(0.0, 0.0, 0.935, -math.pi / 2, 2 * math.pi)[1:])
    return finish(path)


def _fit_to_disc(points: list[tuple[float, float]], reach: float = 0.88) -> list[tuple[float, float]]:
    """Centre a drawing on its bounding box and scale it to fill the table."""
    xs = [point[0] for point in points]
    ys = [point[1] for point in points]
    cx = (min(xs) + max(xs)) / 2
    cy = (min(ys) + max(ys)) / 2
    shifted = [(x - cx, y - cy) for x, y in points]
    peak = max(math.hypot(x, y) for x, y in shifted) or 1.0
    scale = reach / peak
    return [(x * scale, y * scale) for x, y in shifted]


def _bowed_lip(
    mouth: tuple[float, float],
    lip: tuple[float, float],
    previous: tuple[float, float],
) -> list[tuple[float, float]]:
    """A short outward curve from the outer wall to the inner wall."""
    mx = (mouth[0] + lip[0]) / 2
    my = (mouth[1] + lip[1]) / 2
    dx, dy = mouth[0] - previous[0], mouth[1] - previous[1]
    span = math.hypot(dx, dy) or 1.0
    # Bow along the shell's travel, away from the last chamber.
    ox, oy = dx / span, dy / span
    reach = 0.045
    control = (mx + ox * reach, my + oy * reach)
    curve: list[tuple[float, float]] = []
    steps = 16
    for index in range(1, steps + 1):
        t = index / steps
        u = 1 - t
        curve.append(
            (
                u * u * mouth[0] + 2 * u * t * control[0] + t * t * lip[0],
                u * u * mouth[1] + 2 * u * t * control[1] + t * t * lip[1],
            )
        )
    return curve


def nautilus_spiral() -> list[tuple[float, float]]:
    """Chambered nautilus: a golden shell, an inner wall, septa, and a frame ring."""
    # A milder growth than a golden quarter-turn keeps the previous whorl
    # large enough that the shell fills the table instead of leaving open sand.
    growth = math.log(1.48) / math.pi
    turns = 4.35
    steps = 1100
    outer: list[tuple[float, float]] = []
    inner: list[tuple[float, float]] = []
    for index in range(steps + 1):
        theta = turns * 2 * math.pi * index / steps
        rho = math.exp(growth * theta)
        angle = theta - math.pi / 2
        outer.append((rho * math.cos(angle), rho * math.sin(angle)))
        inner.append((0.62 * rho * math.cos(angle), 0.62 * rho * math.sin(angle)))
    # Keep the eye at the origin. Centring the bounding box moved the eye off
    # centre and left a spoke across open sand.
    peak = max(math.hypot(*point) for point in outer) or 1.0
    scale = 0.93 / peak
    outer = [(x * scale, y * scale) for x, y in outer]
    inner = [(x * scale, y * scale) for x, y in inner]
    steps = len(outer) - 1
    path = [(0.0, 0.0)]
    # Follow the spiral from its first turn. A straight stem to a later point
    # drew a spoke through the eye.
    path.extend(polyline([(0.0, 0.0), outer[0]], 0.01)[1:])
    path.extend(outer[1:])
    start = 0
    # Close the aperture with a bowed lip so the mouth reads as a shell.
    mouth = outer[-1]
    lip = inner[-1]
    path.extend(_bowed_lip(mouth, lip, outer[-2]))
    cursor = steps
    marks = [
        mark
        for mark in range(steps - 36, 48, -48)
        if math.hypot(*outer[mark]) >= 0.16
    ]
    for mark in marks:
        if cursor > mark:
            path.extend(reversed(inner[mark:cursor]))
        path.extend(polyline([inner[mark], outer[mark]], 0.01)[1:])
        path.extend(polyline([outer[mark], inner[mark]], 0.01)[1:])
        cursor = mark
    if cursor > start:
        path.extend(reversed(inner[start:cursor]))
    # Rejoin the outer wall at the same turn, then retrace it to the mouth.
    # Jumping back to the eye would cut a chord across the inner chambers.
    path.extend(polyline([path[-1], outer[start]], 0.01)[1:])
    path.extend(outer[start + 1 :])
    heading = math.atan2(path[-1][1], path[-1][0])
    path.extend(polyline([path[-1], (0.935 * math.cos(heading), 0.935 * math.sin(heading))], 0.01)[1:])
    path.extend(arc(0.0, 0.0, 0.935, heading, 2 * math.pi)[1:])
    return finish(path)


def lotus_bloom() -> list[tuple[float, float]]:
    """Layered lotus: broad petals in three ranks, with a seed-pod centre."""
    hub = 0.12
    path = _hub_start(hub)
    _seed_spokes(path, hub)
    ring = hub
    for petals, reach, width, phase in (
        (8, 0.42, 0.72, 0.0),
        (8, 0.66, 0.64, math.pi / 8),
        (12, 0.9, 0.50, 0.0),
    ):
        rank: list[tuple[float, float]] = []
        steps = 30
        half = math.pi / petals * width
        for copy in range(petals):
            center = phase + 2 * math.pi * copy / petals
            for index in range(steps + 1):
                unit = index / steps
                angle = center + (unit - 0.5) * 2 * half
                rho = hub + (reach - hub) * math.sin(math.pi * unit) ** 1.15
                rank.append((rho * math.cos(angle), rho * math.sin(angle)))
        _join_on_ring(path, rank[0], ring)
        path.extend(rank[1:])
        path.extend(polyline([path[-1], rank[0]], 0.01)[1:])
        ring = math.hypot(*rank[0])
        outer_rank = rank
    # Leave from a petal tip. The closed rank ends back on the hub, and a
    # radius from there would cut a spoke across the bloom.
    _leave_on_tip(path, outer_rank)
    heading = math.atan2(path[-1][1], path[-1][0])
    path.extend(polyline([path[-1], (0.93 * math.cos(heading), 0.93 * math.sin(heading))], 0.01)[1:])
    path.extend(arc(0.0, 0.0, 0.93, heading, 2 * math.pi)[1:])
    return finish(path)


def cosmic_compass() -> list[tuple[float, float]]:
    """Compass rose with open points, rings, and a north point. Rays stop at the hub ring."""
    path = _hub_start(0.14, angle=math.pi / 2)
    _seed_spokes(path, 0.14)
    heading = math.pi / 2
    for rho in (0.32, 0.52, 0.72, 0.90):
        path.extend(polyline([path[-1], (rho * math.cos(heading), rho * math.sin(heading))], 0.01)[1:])
        path.extend(arc(0.0, 0.0, rho, heading, 2 * math.pi)[1:])
        heading = math.atan2(path[-1][1], path[-1][0])
    hub = 0.14
    heading = math.atan2(path[-1][1], path[-1][0])
    for points, inner, outer in ((16, 0.30, 0.50), (8, 0.34, 0.72), (4, 0.28, 0.90)):
        for index in range(points):
            angle = -math.pi / 2 + 2 * math.pi * index / points
            left = angle - math.pi / points * 0.42
            right = angle + math.pi / points * 0.42
            tip = (outer * math.cos(angle), outer * math.sin(angle))
            start = (inner * math.cos(left), inner * math.sin(left))
            hub_pt = (hub * math.cos(left), hub * math.sin(left))
            # Walk the hub ring to the next ray instead of filling the centre.
            delta = (left - heading + math.pi) % (2 * math.pi) - math.pi
            path.extend(arc(0.0, 0.0, hub, heading, delta)[1:])
            path.extend(polyline([hub_pt, start, tip, (inner * math.cos(right), inner * math.sin(right)), (hub * math.cos(right), hub * math.sin(right))], 0.01)[1:])
            heading = right
    path.extend(polyline([path[-1], (hub * math.cos(heading), hub * math.sin(heading))], 0.01)[1:])
    path.extend(arc(0.0, 0.0, hub, heading, (math.pi / 2 - heading + math.pi) % (2 * math.pi) - math.pi)[1:])
    # The four-point north tip already reaches the outer ring. Leave along that
    # ray instead of parking a circle on the shaft.
    path.extend(polyline([path[-1], (0.0, 0.93)], 0.01)[1:])
    path.extend(arc(0.0, 0.0, 0.93, math.pi / 2, 2 * math.pi)[1:])
    return finish(path)


def _clip_to_disc(points: list[tuple[float, float]], limit: float = 0.90) -> list[tuple[float, float]]:
    """Pull any point that left the disc back onto the rim."""
    clipped: list[tuple[float, float]] = []
    for x, y in points:
        rho = math.hypot(x, y)
        if rho > limit:
            clipped.append((x * limit / rho, y * limit / rho))
        else:
            clipped.append((x, y))
    return clipped


def _ray_hit(tip: tuple[float, float], radius: float) -> tuple[float, float]:
    """Point at ``radius`` on the ray from the origin through ``tip``."""
    rho = math.hypot(*tip) or 1.0
    return (tip[0] * radius / rho, tip[1] * radius / rho)


def peacock_fan() -> list[tuple[float, float]]:
    """A wide fan of peacock feathers, each with an eye, rising from a root cup."""
    # Separate roots on a cup keep the quills from collapsing into one blot.
    root = (0.0, -0.10)
    cup = 0.12
    feathers = 11
    # Every quill stays above the horizon, so the lower arcs do not cross a feather.
    angles = [0.16 + (math.pi - 0.32) * index / (feathers - 1) for index in range(feathers)]

    def cup_point(angle: float) -> tuple[float, float]:
        return (root[0] + cup * math.cos(angle), root[1] + cup * math.sin(angle))

    path: list[tuple[float, float]] = [(0.0, 0.0)]
    tips: list[tuple[float, float]] = []
    # Enter the cup at its top and close the cup as a ring. A spoke through
    # the root drew a diameter, and stopping at the root left an L.
    cup_top = (root[0], root[1] + cup)
    path.extend(polyline([(0.0, 0.0), cup_top], 0.01)[1:])
    path.extend(circle(root[0], root[1], cup, start=math.pi / 2)[1:])
    for index, angle in enumerate(angles):
        unit = index / (feathers - 1)
        base = cup_point(angle)
        heading = math.atan2(path[-1][1] - root[1], path[-1][0] - root[0])
        delta = (angle - heading + math.pi) % (2 * math.pi) - math.pi
        path.extend(arc(root[0], root[1], cup, heading, delta)[1:])
        length = _ray_reach(base, angle, 0.88) - 0.02
        tip = (base[0] + length * math.cos(angle), base[1] + length * math.sin(angle))
        left: list[tuple[float, float]] = []
        right: list[tuple[float, float]] = []
        steps = 32
        width = 0.042 + 0.008 * math.sin(math.pi * unit)
        for step in range(steps + 1):
            t = step / steps
            x = base[0] + (tip[0] - base[0]) * t
            y = base[1] + (tip[1] - base[1]) * t
            nx, ny = -math.sin(angle), math.cos(angle)
            spread = width * math.sin(math.pi * t) ** 0.85
            left.append((x + nx * spread, y + ny * spread))
            right.append((x - nx * spread, y - ny * spread))
        outline = _clip_to_disc(left + [tip] + list(reversed(right)), 0.90)
        path.extend(outline)
        eye_t = 0.74
        eye = (
            base[0] + eye_t * (tip[0] - base[0]),
            base[1] + eye_t * (tip[1] - base[1]),
        )
        eye = _clip_to_disc([eye], 0.82)[0]
        # Reach the eye along the shaft, which sits inside the feather.
        path.extend(polyline([path[-1], base], 0.01)[1:])
        path.extend(polyline([base, eye], 0.01)[1:])
        eye_radius = 0.026
        start = math.atan2(base[1] - eye[1], base[0] - eye[0])
        path.extend(circle(eye[0], eye[1], eye_radius, start=start)[1:])
        path.extend(polyline([path[-1], base], 0.01)[1:])
        tips.append(tip)
    # Lower arcs fill the sand under the fan and meet the side feathers.
    # Stopping on the horizontal axis left a gap and a tick beside each tip.
    heading = math.atan2(path[-1][1] - root[1], path[-1][0] - root[0])
    bottom = -math.pi / 2
    delta = (bottom - heading + math.pi) % (2 * math.pi) - math.pi
    path.extend(arc(root[0], root[1], cup, heading, delta)[1:])
    first = abs(root[1] - cup) + 0.03
    radii = (first, 0.48, 0.67, 0.86)
    left_tip = tips[-1]
    right_tip = tips[0]
    left_angle = math.atan2(left_tip[1], left_tip[0])
    right_angle = math.atan2(right_tip[1], right_tip[0])
    path.extend(polyline([path[-1], (0.0, -radii[0])], 0.01)[1:])
    path.extend(arc(0.0, 0.0, radii[0], -math.pi / 2, left_angle - (-math.pi / 2) - 2 * math.pi)[1:])
    side = "left"
    for index, radius in enumerate(radii):
        if side == "left":
            sweep = (right_angle - left_angle) + 2 * math.pi
            path.extend(arc(0.0, 0.0, radius, left_angle, sweep)[1:])
            path.extend(polyline([path[-1], right_tip if radius >= 0.85 else _ray_hit(right_tip, radius)], 0.01)[1:])
            side = "right"
        else:
            sweep = (left_angle - right_angle) - 2 * math.pi
            path.extend(arc(0.0, 0.0, radius, right_angle, sweep)[1:])
            path.extend(polyline([path[-1], left_tip if radius >= 0.85 else _ray_hit(left_tip, radius)], 0.01)[1:])
            side = "left"
        if index + 1 < len(radii):
            nxt = radii[index + 1]
            target = left_tip if side == "left" else right_tip
            path.extend(polyline([path[-1], _ray_hit(target, nxt)], 0.01)[1:])
    heading = math.atan2(path[-1][1], path[-1][0])
    path.extend(polyline([path[-1], (0.93 * math.cos(heading), 0.93 * math.sin(heading))], 0.01)[1:])
    path.extend(arc(0.0, 0.0, 0.93, heading, 2 * math.pi)[1:])
    return finish(path)


def seed_of_life() -> list[tuple[float, float]]:
    """Seven circles of the Seed of Life inside an enclosing ring."""
    radius = 0.455
    centers = [(0.0, 0.0)]
    for index in range(6):
        angle = math.pi / 6 + 2 * math.pi * index / 6
        centers.append((radius * math.cos(angle), radius * math.sin(angle)))
    path = _circle_tour(centers, radius)
    return finish(_frame_from_path(path, 0.935))


def _yantra_vertices(sign: float, apex: float, base: float, half: float) -> list[tuple[float, float]]:
    return [(0.0, sign * apex), (half, -sign * base), (-half, -sign * base)]


def _nearest_on_triangle(
    triangle: list[tuple[float, float]],
    point: tuple[float, float],
) -> tuple[float, float]:
    """Closest point on a triangle's boundary."""
    best: tuple[float, tuple[float, float]] | None = None
    for index in range(3):
        x0, y0 = triangle[index]
        x1, y1 = triangle[(index + 1) % 3]
        dx, dy = x1 - x0, y1 - y0
        span = dx * dx + dy * dy
        if span < 1e-12:
            candidate = (x0, y0)
        else:
            along = max(0.0, min(1.0, ((point[0] - x0) * dx + (point[1] - y0) * dy) / span))
            candidate = (x0 + dx * along, y0 + dy * along)
        distance = math.hypot(candidate[0] - point[0], candidate[1] - point[1])
        if best is None or distance < best[0]:
            best = (distance, candidate)
    return best[1] if best else triangle[0]


def _triangle_from(
    triangle: list[tuple[float, float]],
    entry: tuple[float, float],
) -> list[tuple[float, float]]:
    """Walk the whole triangle boundary, starting and ending at entry, then stop on a vertex."""
    edge = 0
    best = 1e9
    for index in range(3):
        x0, y0 = triangle[index]
        x1, y1 = triangle[(index + 1) % 3]
        dx, dy = x1 - x0, y1 - y0
        span = dx * dx + dy * dy or 1.0
        along = max(0.0, min(1.0, ((entry[0] - x0) * dx + (entry[1] - y0) * dy) / span))
        candidate = (x0 + dx * along, y0 + dy * along)
        distance = math.hypot(candidate[0] - entry[0], candidate[1] - entry[1])
        if distance < best:
            best = distance
            edge = index
    order = [entry]
    index = (edge + 1) % 3
    for _ in range(3):
        order.append(triangle[index])
        index = (index + 1) % 3
    order.append(entry)
    # Later joins walk from a vertex. Ending on the entry point left the next
    # triangle snapping across the interior.
    order.append(triangle[edge])
    return order


def _walk_triangle(
    triangle: list[tuple[float, float]],
    start: tuple[float, float],
    goal: tuple[float, float],
) -> list[tuple[float, float]]:
    """Shorter way around one triangle from one vertex to another."""
    start_i = min(range(3), key=lambda index: math.hypot(triangle[index][0] - start[0], triangle[index][1] - start[1]))
    goal_i = min(range(3), key=lambda index: math.hypot(triangle[index][0] - goal[0], triangle[index][1] - goal[1]))

    def walk(step: int) -> list[tuple[float, float]]:
        points = [triangle[start_i]]
        index = start_i
        while index != goal_i:
            index = (index + step) % 3
            points.append(triangle[index])
        return points

    forward, backward = walk(1), walk(-1)
    return forward if len(forward) <= len(backward) else backward


def sri_yantra() -> list[tuple[float, float]]:
    """Interlocking triangles, a lotus, and square gates that fit the disc.

    The three innermost triangles of a classical yantra collapse into one
    groove on this table, so the drawing keeps the six that stay open.
    """
    specs = (
        (-1, 0.56, 0.28, 0.48),
        (1, 0.53, 0.25, 0.45),
        (-1, 0.42, 0.18, 0.36),
        (1, 0.39, 0.15, 0.33),
        (-1, 0.29, 0.10, 0.24),
        (1, 0.26, 0.07, 0.21),
    )
    path: list[tuple[float, float]] = [(0.0, 0.0)]
    # The bindu meets the base of the innermost triangle, so the join is the
    # touch point instead of a stem hanging in open sand.
    bindu = 0.068
    path.extend(polyline([(0.0, 0.0), (0.0, -bindu)], 0.01)[1:])
    path.extend(circle(0.0, 0.0, bindu, start=-math.pi / 2)[1:])
    drawn: list[list[tuple[float, float]]] = []
    for spec in reversed(specs):
        triangle = _yantra_vertices(*spec)
        drawn.append(triangle)
        if len(drawn) == 1:
            # Leave the bindu toward the nearest point on the first triangle.
            # Aiming at a vertex drew a hook beside the bindu.
            entry = _nearest_on_triangle(triangle, path[-1])
            path.extend(polyline([path[-1], entry], 0.01)[1:])
            order = _triangle_from(triangle, entry)
            path.extend(polyline(order, 0.01)[1:])
            continue
        previous = drawn[-2]
        entry = min(triangle, key=lambda point: math.hypot(point[0] - path[-1][0], point[1] - path[-1][1]))
        landing = min(previous, key=lambda point: math.hypot(point[0] - entry[0], point[1] - entry[1]))
        path.extend(polyline(_walk_triangle(previous, path[-1], landing), 0.01)[1:])
        path.extend(polyline([path[-1], entry], 0.01)[1:])
        start_i = triangle.index(entry)
        order = [triangle[(start_i + step) % 3] for step in range(3)] + [entry]
        path.extend(polyline(order, 0.01)[1:])
        leave = triangle[1] if entry != triangle[1] else triangle[2]
        path.extend(polyline(_walk_triangle(triangle, path[-1], leave), 0.01)[1:])
    outer = drawn[-1]
    path.extend(polyline(_walk_triangle(outer, path[-1], outer[0]), 0.01)[1:])
    apex = outer[0]
    heading = math.atan2(apex[1], apex[0])
    ring = 0.50
    path.extend(polyline([apex, (ring * math.cos(heading), ring * math.sin(heading))], 0.01)[1:])
    path.extend(arc(0.0, 0.0, ring, heading, 2 * math.pi)[1:])
    petal: list[tuple[float, float]] = []
    for copy in range(16):
        center = 2 * math.pi * copy / 16
        half = math.pi / 16 * 0.92
        for step in range(18):
            unit = step / 17
            angle = center + (unit - 0.5) * 2 * half
            rho = ring + 0.10 * math.sin(math.pi * unit)
            petal.append((rho * math.cos(angle), rho * math.sin(angle)))
    path.extend(polyline([path[-1], petal[0]], 0.01)[1:])
    path.extend(petal[1:])
    heading = math.atan2(path[-1][1], path[-1][0])
    half = 0.64
    square = [(-half, -half), (half, -half), (half, half), (-half, half)]
    # Leave the lotus on its ring and step onto the square. A radius to the rim
    # would cut the gates.
    delta = (0.0 - heading + math.pi) % (2 * math.pi) - math.pi
    path.extend(arc(0.0, 0.0, ring, heading, delta)[1:])
    path.extend(polyline([path[-1], (half, 0.0)], 0.01)[1:])
    path.extend(polyline([(half, 0.0), (half, half), (-half, half), (-half, -half), (half, -half), (half, 0.0)], 0.01)[1:])
    # Leave from a square corner, which already sits near the rim. A radius
    # from the side of the square would cut the open sand outside the gates.
    corner = (half, half)
    path.extend(polyline([path[-1], (half, half)], 0.01)[1:])
    frame = 0.935
    heading = math.atan2(corner[1], corner[0])
    path.extend(polyline([path[-1], (frame * math.cos(heading), frame * math.sin(heading))], 0.01)[1:])
    diamond = [(0.92 * math.cos(math.pi / 2 * index), 0.92 * math.sin(math.pi / 2 * index)) for index in range(4)]
    path.extend(arc(0.0, 0.0, frame, heading, -heading)[1:])
    target = diamond[0]
    path.extend(polyline([path[-1], target], 0.01)[1:])
    path.extend(polyline(diamond + [target], 0.01)[1:])
    path.extend(polyline([path[-1], (frame, 0.0)], 0.01)[1:])
    path.extend(arc(0.0, 0.0, frame, 0.0, 2 * math.pi)[1:])
    return finish(path)


DESIGNS = {
    "flower-of-life": flower_of_life,
    "layered-mandala": layered_mandala,
    "spiral-galaxy": spiral_galaxy,
    "chladni-field": chladni_field,
    "hypnotic-tunnel": hypnotic_tunnel,
    "astrolabe": astrolabe,
    "nautilus-spiral": nautilus_spiral,
    "lotus-bloom": lotus_bloom,
    "cosmic-compass": cosmic_compass,
    "peacock-fan": peacock_fan,
    "seed-of-life": seed_of_life,
    "sri-yantra": sri_yantra,
}


def showcase_polar(key: str) -> list[tuple[float, float]]:
    return DESIGNS[key]()
