"""Cartesian strokes to one polar ball path.

The Drift ball moves by interpolating theta and rho, so a straight Cartesian
run has to be sampled before it is converted. Theta is unwrapped. Separate
strokes meet on the rim, which the preview treats as travel rather than a
groove across open sand.
"""

from __future__ import annotations

import math
from collections import defaultdict

from .patterns import densify

RIM = 0.962
DISC = 0.94
MAX_STORED = 16_000


def clamp_rho(rho: float) -> float:
    return min(0.998, max(0.0, rho))


def inside(x: float, y: float, limit: float = DISC) -> bool:
    return x * x + y * y <= limit * limit


def polyline(points: list[tuple[float, float]], step: float = 0.01) -> list[tuple[float, float]]:
    """Even Cartesian samples along a polyline."""
    if not points:
        return []
    out = [points[0]]
    for x, y in points[1:]:
        x0, y0 = out[-1]
        dist = math.hypot(x - x0, y - y0)
        count = max(1, math.ceil(dist / step))
        for index in range(1, count + 1):
            fraction = index / count
            out.append((x0 + (x - x0) * fraction, y0 + (y - y0) * fraction))
    return out


def arc(
    cx: float,
    cy: float,
    radius: float,
    start: float,
    sweep: float,
    steps: int | None = None,
) -> list[tuple[float, float]]:
    count = steps if steps is not None else max(12, int(abs(sweep) * radius / 0.012))
    return [
        (
            cx + radius * math.cos(start + sweep * index / count),
            cy + radius * math.sin(start + sweep * index / count),
        )
        for index in range(count + 1)
    ]


def circle(cx: float, cy: float, radius: float, start: float = 0.0) -> list[tuple[float, float]]:
    return arc(cx, cy, radius, start, 2 * math.pi)


def clip_segment(
    x0: float,
    y0: float,
    x1: float,
    y1: float,
    limit: float = DISC,
) -> tuple[tuple[float, float], tuple[float, float]] | None:
    """Keep the part of a segment that lies inside the disc."""
    dx, dy = x1 - x0, y1 - y0
    a = dx * dx + dy * dy
    if a < 1e-16:
        return ((x0, y0), (x1, y1)) if inside(x0, y0, limit) else None
    b = 2 * (x0 * dx + y0 * dy)
    c = x0 * x0 + y0 * y0 - limit * limit
    disc = b * b - 4 * a * c
    hits: list[float] = []
    if disc >= 0:
        root = math.sqrt(disc)
        for t in ((-b - root) / (2 * a), (-b + root) / (2 * a)):
            if 0.0 <= t <= 1.0:
                hits.append(t)
    inside0 = inside(x0, y0, limit)
    inside1 = inside(x1, y1, limit)
    if inside0 and inside1:
        return (x0, y0), (x1, y1)
    if not hits:
        return None
    hits.sort()
    if inside0:
        t = hits[-1]
        return (x0, y0), (x0 + dx * t, y0 + dy * t)
    if inside1:
        t = hits[0]
        return (x0 + dx * t, y0 + dy * t), (x1, y1)
    if len(hits) >= 2:
        t0, t1 = hits[0], hits[-1]
        return (x0 + dx * t0, y0 + dy * t0), (x0 + dx * t1, y0 + dy * t1)
    return None


def clip_polyline(
    points: list[tuple[float, float]],
    limit: float = DISC,
) -> list[list[tuple[float, float]]]:
    """Split a polyline into the runs that stay inside the disc."""
    runs: list[list[tuple[float, float]]] = []
    current: list[tuple[float, float]] = []
    for start, end in zip(points, points[1:], strict=False):
        clipped = clip_segment(start[0], start[1], end[0], end[1], limit)
        if clipped is None:
            if len(current) >= 2:
                runs.append(current)
            current = []
            continue
        a, b = clipped
        if not current:
            current = [a, b]
        elif math.hypot(current[-1][0] - a[0], current[-1][1] - a[1]) > 1e-4:
            if len(current) >= 2:
                runs.append(current)
            current = [a, b]
        else:
            current.append(b)
    if len(current) >= 2:
        runs.append(current)
    return runs


def _snap(point: tuple[float, float], grid: float = 0.004) -> tuple[int, int]:
    return (round(point[0] / grid), round(point[1] / grid))


def euler_walk(
    segments: list[tuple[tuple[float, float], tuple[float, float]]],
) -> list[list[tuple[float, float]]]:
    """Hierholzer walks, one per connected component, duplicating edges if needed."""
    unused: dict[tuple[int, int], list[tuple[tuple[int, int], tuple[float, float], tuple[float, float]]]] = defaultdict(list)
    nodes: dict[tuple[int, int], tuple[float, float]] = {}
    for start, end in segments:
        if math.hypot(end[0] - start[0], end[1] - start[1]) < 1e-4:
            continue
        a, b = _snap(start), _snap(end)
        nodes[a] = start
        nodes[b] = end
        unused[a].append((b, start, end))
        unused[b].append((a, end, start))

    def odd_nodes() -> list[tuple[int, int]]:
        return [node for node, edges in unused.items() if len(edges) % 2 == 1]

    walks: list[list[tuple[float, float]]] = []
    remaining = {node for node, edges in unused.items() if edges}
    while remaining:
        odds = [node for node in remaining if len(unused[node]) % 2 == 1]
        start = odds[0] if odds else next(iter(remaining))
        remaining.discard(start)
        stack = [start]
        trail: list[tuple[int, int]] = []
        while stack:
            node = stack[-1]
            if unused[node]:
                nxt, _a, _b = unused[node].pop()
                # Drop the reverse stub.
                for index, (other, _p, _q) in enumerate(unused[nxt]):
                    if other == node:
                        unused[nxt].pop(index)
                        break
                stack.append(nxt)
            else:
                trail.append(stack.pop())
        trail.reverse()
        if len(trail) >= 2:
            walks.append([nodes[node] for node in trail])
        remaining = {node for node, edges in unused.items() if edges}
    walks.sort(key=len, reverse=True)
    return walks


def _intersection(
    a: tuple[float, float],
    b: tuple[float, float],
    c: tuple[float, float],
    d: tuple[float, float],
) -> tuple[float, float] | None:
    rx, ry = b[0] - a[0], b[1] - a[1]
    sx, sy = d[0] - c[0], d[1] - c[1]
    denom = rx * sy - ry * sx
    if abs(denom) < 1e-12:
        return None
    qx, qy = c[0] - a[0], c[1] - a[1]
    t = (qx * sy - qy * sx) / denom
    u = (qx * ry - qy * rx) / denom
    if -1e-6 <= t <= 1 + 1e-6 and -1e-6 <= u <= 1 + 1e-6:
        return (a[0] + t * rx, a[1] + t * ry)
    return None


def split_crossings(
    segments: list[tuple[tuple[float, float], tuple[float, float]]],
) -> list[tuple[tuple[float, float], tuple[float, float]]]:
    """Cut segments wherever they meet, so a trace can turn at a crossing."""
    hits: list[list[tuple[float, tuple[float, float]]]] = [[] for _ in segments]
    for index, (a, b) in enumerate(segments):
        hits[index].append((0.0, a))
        hits[index].append((1.0, b))
    for i, (a, b) in enumerate(segments):
        for j in range(i + 1, len(segments)):
            c, d = segments[j]
            point = _intersection(a, b, c, d)
            if point is None:
                continue
            ab = math.hypot(b[0] - a[0], b[1] - a[1]) or 1.0
            cd = math.hypot(d[0] - c[0], d[1] - c[1]) or 1.0
            t = math.hypot(point[0] - a[0], point[1] - a[1]) / ab
            u = math.hypot(point[0] - c[0], point[1] - c[1]) / cd
            hits[i].append((min(1.0, max(0.0, t)), point))
            hits[j].append((min(1.0, max(0.0, u)), point))
    pieces: list[tuple[tuple[float, float], tuple[float, float]]] = []
    for index, (a, b) in enumerate(segments):
        ordered = sorted(hits[index], key=lambda item: item[0])
        cleaned: list[tuple[float, float]] = []
        for _t, point in ordered:
            if not cleaned or math.hypot(point[0] - cleaned[-1][0], point[1] - cleaned[-1][1]) > 1e-4:
                cleaned.append(point)
        for start, end in zip(cleaned, cleaned[1:], strict=False):
            if math.hypot(end[0] - start[0], end[1] - start[1]) > 1e-4:
                pieces.append((start, end))
    return pieces


def rim_links(
    segments: list[tuple[tuple[float, float], tuple[float, float]]],
    limit: float = 0.90,
) -> list[tuple[tuple[float, float], tuple[float, float]]]:
    """Join clipped ends around the rim so the trace can travel the edge."""
    ends: list[tuple[float, float]] = []
    for start, end in segments:
        for point in (start, end):
            if math.hypot(*point) >= limit:
                ends.append(point)
    unique: list[tuple[float, float]] = []
    for point in ends:
        if all(math.hypot(point[0] - other[0], point[1] - other[1]) > 0.01 for other in unique):
            unique.append(point)
    unique.sort(key=lambda point: math.atan2(point[1], point[0]))
    links: list[tuple[tuple[float, float], tuple[float, float]]] = []
    if len(unique) < 2:
        return links
    for index, point in enumerate(unique):
        nxt = unique[(index + 1) % len(unique)]
        # Only neighbouring rim ends. A long chord would cut the table.
        if math.hypot(point[0] - nxt[0], point[1] - nxt[1]) <= 0.22:
            links.append((point, nxt))
    return links


def chinese_postman(
    segments: list[tuple[tuple[float, float], tuple[float, float]]],
) -> list[list[tuple[float, float]]]:
    """Cover every segment, repeating only edges that already belong to the tiling."""
    unused: dict[tuple[int, int], list[tuple[int, int]]] = defaultdict(list)
    nodes: dict[tuple[int, int], tuple[float, float]] = {}
    graph: dict[tuple[int, int], list[tuple[int, int]]] = defaultdict(list)
    for start, end in segments:
        if math.hypot(end[0] - start[0], end[1] - start[1]) < 1e-4:
            continue
        a, b = _snap(start), _snap(end)
        if a == b:
            continue
        nodes[a] = start
        nodes[b] = end
        unused[a].append(b)
        unused[b].append(a)
        graph[a].append(b)
        graph[b].append(a)

    def odds() -> list[tuple[int, int]]:
        return [node for node, edges in unused.items() if len(edges) % 2 == 1]

    leftover = odds()
    while len(leftover) >= 2:
        origin = leftover.pop()
        # Shortest path on the tiling itself, so a repair never cuts open sand.
        prev: dict[tuple[int, int], tuple[int, int] | None] = {origin: None}
        queue = [origin]
        goal = None
        head = 0
        targets = set(leftover)
        while head < len(queue) and goal is None:
            node = queue[head]
            head += 1
            for nxt in graph[node]:
                if nxt in prev:
                    continue
                prev[nxt] = node
                if nxt in targets:
                    goal = nxt
                    break
                queue.append(nxt)
        if goal is None:
            break
        leftover.remove(goal)
        cursor = goal
        while prev[cursor] is not None:
            parent = prev[cursor]
            unused[cursor].append(parent)
            unused[parent].append(cursor)
            cursor = parent

    walks: list[list[tuple[float, float]]] = []
    remaining = {node for node, edges in unused.items() if edges}
    while remaining:
        odd = [node for node in remaining if len(unused[node]) % 2 == 1]
        pool = odd or list(remaining)
        start = min(pool, key=lambda node: math.hypot(*nodes[node]))
        stack = [start]
        trail: list[tuple[int, int]] = []
        guard = 0
        while stack and guard < 200_000:
            guard += 1
            node = stack[-1]
            if unused[node]:
                nxt = unused[node].pop()
                if node in unused[nxt]:
                    unused[nxt].remove(node)
                stack.append(nxt)
            else:
                trail.append(stack.pop())
        trail.reverse()
        if len(trail) >= 2:
            walks.append([nodes[node] for node in trail])
        leftover = {node for node, edges in unused.items() if edges}
        if leftover == remaining:
            break
        remaining = leftover
    walks.sort(key=len, reverse=True)
    return walks


def _dist(a: tuple[float, float], b: tuple[float, float]) -> float:
    return math.hypot(a[0] - b[0], a[1] - b[1])


def rim_point(theta: float, radius: float = RIM) -> tuple[float, float]:
    return radius * math.cos(theta), radius * math.sin(theta)


def rim_walk(start: tuple[float, float], end: tuple[float, float], radius: float = RIM) -> list[tuple[float, float]]:
    """Travel along the rim, the short way, between two points."""
    a0 = math.atan2(start[1], start[0]) if math.hypot(*start) > 1e-6 else 0.0
    a1 = math.atan2(end[1], end[0]) if math.hypot(*end) > 1e-6 else a0
    delta = (a1 - a0 + math.pi) % (2 * math.pi) - math.pi
    steps = max(2, int(abs(delta) / 0.05))
    path = [(start[0], start[1])]
    if math.hypot(*start) < radius - 0.01:
        path.append(rim_point(a0, radius))
    for index in range(1, steps + 1):
        path.append(rim_point(a0 + delta * index / steps, radius))
    if math.hypot(end[0] - path[-1][0], end[1] - path[-1][1]) > 1e-4:
        path.append(end)
    return path


def stitch(strokes: list[list[tuple[float, float]]]) -> list[tuple[float, float]]:
    """Join strokes by retracing the path already drawn.

    A drop from the rim into open sand shows up as a chord, so a join only
    walks the rim when both ends already sit near the edge.
    """
    path: list[tuple[float, float]] = []
    deferred: list[list[tuple[float, float]]] = []
    pending = [stroke for stroke in strokes if len(stroke) >= 2]
    while pending:
        if not path:
            index = min(
                range(len(pending)),
                key=lambda item: min(math.hypot(*pending[item][0]), math.hypot(*pending[item][-1])),
            )
        else:
            index = min(
                range(len(pending)),
                key=lambda item: min(_dist(path[-1], pending[item][0]), _dist(path[-1], pending[item][-1])),
            )
        stroke = pending.pop(index)
        options = (stroke, list(reversed(stroke)))
        if not path:
            chosen = min(options, key=lambda item: math.hypot(*item[0]))
            path.extend(chosen)
            continue
        chosen = min(
            options,
            key=lambda item: min(_dist(path[-1], item[0]), _dist(path[-1], item[-1])),
        )
        if _dist(path[-1], chosen[0]) > _dist(path[-1], chosen[-1]):
            chosen = list(reversed(chosen))
        if _dist(path[-1], chosen[0]) <= 0.03:
            path.extend(chosen[1:])
            continue
        # Retrace only a short tail. Retracing the whole path on every join
        # doubles the point list and will not fit the table.
        tail = min(len(path), 160)
        window = range(len(path) - tail, len(path))
        nearest = min(window, key=lambda index: _dist(path[index], chosen[0]))
        if _dist(path[nearest], chosen[0]) <= 0.05 and nearest < len(path) - 1:
            path.extend(reversed(path[nearest:-1]))
            if _dist(path[-1], chosen[0]) > 1e-4:
                path.append(chosen[0])
            path.extend(chosen[1:])
            continue
        if math.hypot(*path[-1]) >= 0.88 and math.hypot(*chosen[0]) >= 0.88:
            path.extend(rim_walk(path[-1], chosen[0])[1:])
            path.extend(chosen)
            continue
        # A short hop is kept only when the two strokes already nearly meet.
        if _dist(path[-1], chosen[0]) <= 0.08:
            path.extend(polyline([path[-1], chosen[0]], 0.01)[1:])
            path.extend(chosen[1:])
            continue
        # Leave this stroke for a later neighbour instead of cutting open sand.
        deferred.append(chosen)
    # A second pass picks up strokes that now sit next to the finished path.
    for chosen in deferred:
        if _dist(path[-1], chosen[0]) > _dist(path[-1], chosen[-1]):
            chosen = list(reversed(chosen))
        if _dist(path[-1], chosen[0]) <= 0.04:
            path.extend(chosen[1:])
            continue
        if math.hypot(*path[-1]) >= 0.88 and math.hypot(*chosen[0]) >= 0.88:
            path.extend(rim_walk(path[-1], chosen[0])[1:])
            path.extend(chosen)
            continue
        nearest = min(range(len(path)), key=lambda index: _dist(path[index], chosen[0]))
        if _dist(path[nearest], chosen[0]) <= 0.06 and nearest < len(path) - 1:
            path.extend(reversed(path[nearest:-1]))
            path.extend(chosen[1:] if _dist(path[-1], chosen[0]) <= 1e-4 else chosen)
            continue
        # Last resort: a short sampled step, never a long cut across the bed.
        if _dist(path[-1], chosen[0]) <= 0.10:
            path.extend(polyline([path[-1], chosen[0]], 0.01)[1:])
            path.extend(chosen[1:])
            continue
        if math.hypot(*path[-1]) >= 0.86 and math.hypot(*chosen[0]) >= 0.86:
            path.extend(rim_walk(path[-1], chosen[0])[1:])
            path.extend(chosen)
            continue
        # Keep a nearby stroke. A long hop across open sand is worse than
        # leaving a fragment that never met the rest of the tiling.
        nearest = min(range(len(path)), key=lambda index: _dist(path[index], chosen[0]))
        if _dist(path[nearest], chosen[0]) <= 0.08:
            if nearest < len(path) - 1:
                path.extend(reversed(path[nearest:-1]))
            if _dist(path[-1], chosen[0]) > 1e-4:
                path.extend(polyline([path[-1], chosen[0]], 0.01)[1:])
            path.extend(chosen[1:])
    return path


def chain_segments(
    segments: list[tuple[tuple[float, float], tuple[float, float]]],
    tol: float = 0.02,
) -> list[list[tuple[float, float]]]:
    """Join segments whose ends nearly meet into continuous strokes."""
    unused = [segment for segment in segments if _dist(segment[0], segment[1]) > 1e-4]
    chains: list[list[tuple[float, float]]] = []
    while unused:
        start, end = unused.pop()
        chain = [start, end]
        grew = True
        while grew:
            grew = False
            for index, (a, b) in enumerate(unused):
                if _dist(chain[-1], a) <= tol:
                    chain.append(b)
                elif _dist(chain[-1], b) <= tol:
                    chain.append(a)
                elif _dist(chain[0], b) <= tol:
                    chain.insert(0, a)
                elif _dist(chain[0], a) <= tol:
                    chain.insert(0, b)
                else:
                    continue
                unused.pop(index)
                grew = True
                break
        chains.append(chain)
    chains.sort(key=len, reverse=True)
    return chains


def to_polar(points: list[tuple[float, float]], polar_step: float = 0.012) -> list[tuple[float, float]]:
    """Cartesian samples to unwrapped theta-rho, starting at the centre and ending on the rim."""
    if not points:
        points = [(0.0, 0.0), (0.02, 0.0)]
    sampled = polyline(points, 0.01)
    polar: list[tuple[float, float]] = []
    previous = 0.0
    for x, y in sampled:
        rho = math.hypot(x, y)
        if rho <= 1e-5:
            polar.append((previous if polar else 0.0, 0.0))
            continue
        theta = math.atan2(y, x)
        if polar and polar[-1][1] == 0.0:
            if len(polar) == 1:
                polar[0] = (theta, 0.0)
            else:
                polar.append((theta, 0.0))
            previous = theta
        while theta - previous > math.pi:
            theta -= 2 * math.pi
        while theta - previous < -math.pi:
            theta += 2 * math.pi
        previous = theta
        polar.append((theta, clamp_rho(rho)))
    if not polar:
        polar = [(0.0, 0.0)]
    if polar[0][1] != 0.0:
        polar.insert(0, (polar[0][0], 0.0))
    if polar[-1][1] < 1.0:
        polar.append((polar[-1][0], 1.0))
    fitted = densify(polar, max_step=polar_step)
    while len(fitted) > MAX_STORED and polar_step < 0.03:
        polar_step *= 1.15
        fitted = densify(_thin(polar, polar_step), max_step=polar_step)
    if len(fitted) > MAX_STORED:
        stride = math.ceil(len(fitted) / MAX_STORED)
        kept = fitted[::stride]
        if kept[-1] != fitted[-1]:
            kept.append(fitted[-1])
        fitted = kept
    fitted[0] = (fitted[0][0], 0.0)
    fitted[-1] = (fitted[-1][0], 1.0)
    return fitted


def _thin(points: list[tuple[float, float]], spacing: float) -> list[tuple[float, float]]:
    if len(points) < 2:
        return points
    kept = [points[0]]
    for theta, rho in points[1:]:
        prev_theta, prev_rho = kept[-1]
        distance = math.hypot(rho - prev_rho, (theta - prev_theta) * max(rho, prev_rho, 0.02))
        if distance >= spacing * 0.7:
            kept.append((theta, rho))
    if kept[-1] != points[-1]:
        kept.append(points[-1])
    return kept


def finish(points: list[tuple[float, float]]) -> list[tuple[float, float]]:
    """Start at the centre and leave along the last heading to the rim."""
    if not points:
        points = [(0.02, 0.0)]
    if math.hypot(*points[0]) > 1e-4:
        x, y = points[0]
        heading = math.atan2(y, x)
        points = [(0.0, 0.0), (0.02 * math.cos(heading), 0.02 * math.sin(heading)), *points]
    if math.hypot(*points[-1]) < 0.90 and len(points) > 2:
        # The trace finished inland. Retrace to a point already near the rim
        # instead of running the last heading across open sand.
        rim_index = max(range(len(points)), key=lambda index: math.hypot(*points[index]))
        if math.hypot(*points[rim_index]) >= 0.86 and rim_index < len(points) - 1:
            points = points + list(reversed(points[rim_index:-1]))
    if math.hypot(*points[-1]) < 0.99:
        x1, y1 = points[-1]
        rho = math.hypot(x1, y1)
        if rho > 1e-6:
            # Leave on a radius. Continuing the last heading after a circle
            # draws a tangent across open sand.
            dx, dy = x1 / rho, y1 / rho
        else:
            dx, dy = 1.0, 0.0
        x, y = x1, y1
        extra: list[tuple[float, float]] = []
        for _ in range(220):
            x += dx * 0.01
            y += dy * 0.01
            extra.append((x, y))
            if math.hypot(x, y) >= 0.995:
                break
        if extra:
            # Keep the exit inside the table.
            trimmed = []
            for px, py in extra:
                rho = math.hypot(px, py)
                if rho > 0.998:
                    scale = 0.998 / rho
                    trimmed.append((px * scale, py * scale))
                    break
                trimmed.append((px, py))
            points = points + trimmed
    return to_polar(points)


def family_segments(
    angle: float,
    spacing: float,
    limit: float = DISC,
    extent: float = 1.05,
) -> list[tuple[tuple[float, float], tuple[float, float]]]:
    """Parallel chords of one direction, clipped to the disc."""
    nx, ny = math.cos(angle + math.pi / 2), math.sin(angle + math.pi / 2)
    dx, dy = math.cos(angle), math.sin(angle)
    segments: list[tuple[tuple[float, float], tuple[float, float]]] = []
    count = int(math.ceil(limit / spacing)) + 1
    for index in range(-count, count + 1):
        offset = index * spacing
        x0 = nx * offset - dx * extent
        y0 = ny * offset - dy * extent
        x1 = nx * offset + dx * extent
        y1 = ny * offset + dy * extent
        clipped = clip_segment(x0, y0, x1, y1, limit)
        if clipped is not None:
            segments.append(clipped)
    return segments
