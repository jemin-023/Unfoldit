"""How often somebody may ask."""

from collections import deque

EACH, ALL, WINDOW = 60, 600, 60.0


class Limit:
    """How often in the last minute, by address and in total. Kept in memory only and never written down."""

    def __init__(self, each: int = EACH, all: int = ALL) -> None:
        self.most_each, self.most_all = each, all
        self.all: deque[tuple[float, str]] = deque()
        self.each: dict[str, int] = {}

    def allows(self, who: str, now: float) -> bool:
        while self.all and self.all[0][0] <= now - WINDOW:
            _, old = self.all.popleft()
            self.each[old] -= 1
            if not self.each[old]:
                del self.each[old]
        if len(self.all) >= self.most_all or self.each.get(who, 0) >= self.most_each:
            return False
        self.all.append((now, who))
        self.each[who] = self.each.get(who, 0) + 1
        return True
