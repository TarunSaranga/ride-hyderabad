"""The hill of Golconda Fort. The common step lays a smooth sheet under the radar map to take roofs away; on a steep granite hill that sheet cuts off the top (44 m where the laser says 51).
Here the ground is the radar map itself, bent to the laser points of 4 December 2022 (NASA ICESat-2, track 1148, beams gt3l and gt3r), which pass right over the top.

A point: x, z, height in the game's metres (above sea less 560). TRACK: the lowest photons of the two beams, so the ground and not the walls on it. LEVEL: courts that are flat, with their height."""
import numpy as np

TRACK = [(1745, 5702, -12.5), (1742, 5730, -8.), (1740, 5755, -3.), (1738, 5775, 0.), (1735, 5800, 3.), (1733, 5826, 8.), (1730, 5845, 13.), (1729, 5860, 20.), (1727, 5880, 28.5), (1725, 5900, 37.), (1724, 5912, 40.), (1722, 5926, 51.), (1720, 5950, 51.),
         (1717, 5980, 49.), (1714, 6005, 46.), (1711, 6030, 43.5), (1708, 6060, 43.3), (1706, 6088, 43.3), (1702, 6130, 39.), (1701, 6146, 33.5), (1700, 6156, 31.5), (1698, 6166, 17.5), (1697, 6180, 13.), (1695, 6200, 5.), (1693, 6222, -3.), (1690, 6250, -13.), (1687, 6282, -21.), (1685, 6305, -28.), (1682, 6340, -34.),
         (1837, 5708, -21.), (1835, 5728, -21.5), (1833, 5747, -14.5), (1830, 5772, -4.5), (1828, 5794, 9.), (1826, 5815, 11.), (1824, 5830, 15.), (1821, 5855, 18.), (1819, 5880, 19.5), (1817, 5905, 23.), (1815, 5920, 27.), (1813, 5943, 29.), (1811, 5968, 33.), (1809, 5995, 33.), (1806, 6020, 36.), (1803, 6050, 37.), (1802, 6065, 32.5),
         (1801, 6075, 27.3), (1799, 6088, 25.), (1797, 6105, 21.), (1796, 6122, 12.), (1794, 6143, 4.5), (1792, 6152, 4.5), (1789, 6184, -5.5), (1787, 6202, -11.), (1785, 6216, -15.), (1784, 6227, -20.), (1781, 6248, -24.), (1779, 6270, -28.), (1777, 6286, -31.), (1774, 6332, -35.), (1773, 6346, -36.)]
# Off the tracks. guess: heights read from what the photographs show side by side with the measured places: the top runs level from the northern wall to the rocks above the temple; the court before the
# pavilion reaches as far as the temple wall; the way up from the gate at the wall passes the store house just below its floor
MORE = [(1745, 5940, 50.5), (1765, 5945, 49.), (1700, 5960, 50.), (1760, 5985, 48.), (1740, 6000, 46.5), (1700, 6000, 45.), (1780, 5990, 43.), (1735, 6065, 43.3), (1745, 6085, 43.2), (1725, 6050, 43.5), (1690, 6060, 43.), (1688, 6100, 42.), (1725, 6115, 42.), (1750, 6103, 40.5), (1765, 6060, 41.8), (1745, 6040, 45.),
        (1775, 6100, 33.), (1770, 6120, 27.), (1745, 6130, 31.), (1722, 6135, 37.), (1833, 6030, 25.5), (1855, 6020, 17.5), (1872, 6010, 11.5), (1893, 5995, 3.5), (1906, 5976, 0.), (1915, 5950, -1.5), (1905, 5924, -1.)]
# The man-made mount of Deccan Park, "50 feet high" in the press of 2015. The radar map shows grass 10 m above the dry basin of the boats east of it. guess: round and smooth, its foot at the drive, its top 15 m above the basin
MOUNT = dict(at=(1536., 4786.), reach=(35., 47.), foot=-18.8, top=-9.4)
CENTRE, IN, OUT = (1770., 5990.), 300., 470.      # inside IN metres the radar map as it is, from OUT on the common sheet


def ground(X, Z, bare, raw):
    """bare: the common sheet, raw: the radar map, both on the grid X, Z. Returns the ground with the hill as it is."""
    from scipy.interpolate import RegularGridInterpolator
    from scipy.ndimage import gaussian_filter
    d = np.hypot((X - CENTRE[0]) / .82, Z - CENTRE[1]); t = np.clip((OUT - d) / (OUT - IN), 0, 1); t = t * t * (3 - 2 * t); up = np.clip((bare + 24) / 10, 0, 1)      # only where the ground climbs: the houses at its foot stay on the sheet
    base = bare + (gaussian_filter(raw, 1.) - bare) * t * up
    at = RegularGridInterpolator((Z[:, 0], X[0]), base); P = np.array(TRACK + MORE, float); r = P[:, 2] - at(P[:, 1::-1]); S, L, N = 5., 42., np.r_[np.full(len(TRACK), .5), np.full(len(MORE), 1.2)]
    k = lambda a, b: S * S * (lambda q: (1 + 3 ** .5 * q) * np.exp(-3 ** .5 * q))(np.hypot(a[:, None, 0] - b[None, :, 0], a[:, None, 1] - b[None, :, 1]) / L)
    w = np.linalg.solve(k(P, P) + np.diag(N ** 2), r); near = np.hypot(X - CENTRE[0], Z - CENTRE[1]) < 480; Q = np.stack([X[near], Z[near]], 1); out = base.copy(); out[near] += k(Q, P) @ w
    v = P[:, 2] - RegularGridInterpolator((Z[:, 0], X[0]), out)(P[:, 1::-1]); print(f'    hill: {len(TRACK)} laser heights, off by {np.abs(r[:len(TRACK)]).mean():.1f} m before and {np.abs(v[:len(TRACK)]).mean():.2f} m after; top {out[near].max():.1f}')
    M = MOUNT; q = np.clip(np.hypot((X - M['at'][0]) / M['reach'][0], (Z - M['at'][1]) / M['reach'][1]), 0, 1); return np.where(q < 1, np.maximum(out, M['foot'] + (M['top'] - M['foot']) * (.5 + .5 * np.cos(np.pi * q))), out)
