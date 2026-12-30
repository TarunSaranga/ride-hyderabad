// The petrol stations OpenStreetMap knows in the ride's area (amenity=fuel, 25 December 2026), in world metres. Plain numbers, no three.js: model, walls, lamps, marks and test read them.
// Company names stand where the map has them, in plain lettering; colours of the bands by eye, no logos.
// Heights, island and pump numbers, offices, boards: guess, by the usual Indian forecourt, except where `src` names a source.
export type P = readonly [number, number]
export type Brand = 'HP' | 'IOC' | 'BP' | 'ESSAR' | 'SUPERGAS'
export interface Office { /** middle, along the front and towards the road */ u: number; v: number; w: number; d: number }
export interface Station {
  id: string; brand: Brand; /** middle of the canopy */ x: number; z: number; /** compass direction the front looks to: the road */ f: number
  /** canopy along the front and across it, metres */ L: number; W: number; /** top of the canopy in world metres, where something is known */ top?: number
  /** rows of islands, islands in a row */ rows: 1 | 2; segs?: 1 | 2; /** length of one island, and how far the islands are moved along the canopy's long side (+ towards the road if that side runs to it) */ isl?: number; shift?: number; /** pumps on one island */ pumps?: number
  office?: Office; /** price board and air post, world metres */ board?: P; air?: P
  /** the forecourt is the raised island inside the mapped lane loop (0.2 m, kerb in the ground mesh): its middle */ median?: P
  /** how far the concrete goes from the middle of the canopy: along the front to both sides, towards the road, to the back */ slab?: readonly [number, number, number]
  src: string
}
/** Stations that stand near each other share one mesh. */
export const GROUPS: readonly { id: string; name: string; at: P; r: number; list: readonly Station[] }[] = [
  { id: 'fuel-west', name: 'HP station, Hitech City Road west', at: [-1853, 33], r: 32, list: [
    { id: 'w356223445', brand: 'HP', x: -1852.9, z: 33.5, f: 218, L: 12, W: 20.4, rows: 2, isl: 7.6, shift: 3, pumps: 1, office: { u: 0, v: -6.2, w: 5.4, d: 2.8 }, slab: [13, 14, 13], board: [-1863.5, 46.2], air: [-1850.6, 20.0], src: 'outline w356223445' }] },
  { id: 'fuel-raidurg', name: 'Petrol stations round Raidurg', at: [-755, -230], r: 480, list: [
    { id: 'w1206817962', brand: 'IOC', x: -875, z: 202.4, f: 274.4, L: 24.9, W: 14.2, rows: 2, segs: 2, isl: 7.4, pumps: 1, slab: [17, 12, 9], board: [-894.4, 200.9], air: [-867.5, 215.5], src: 'outline w1206817962' },
    { id: 'w1206817963', brand: 'IOC', x: -852.9, z: 192.8, f: 41.3, L: 20.8, W: 15, rows: 2, isl: 11, pumps: 2, office: { u: -0.9, v: -11.9, w: 7.4, d: 7 }, slab: [13, 11, 16], board: [-839.4, 177.4], air: [-854.7, 203.2], src: 'outline w1206817963; its small part to the south-west taken as the office' },
    { id: 'g-662_-339', brand: 'HP', x: -662.2, z: -339, f: 90, L: 14, W: 14, top: 40.3, rows: 2, isl: 8, pumps: 1, slab: [13, 12, 14], board: [-643.7, -339.0], air: [-670.2, -331.0], src: 'node of way 1066046353; roof traced from the height raster, 4 columns, 2 pumps, no office: docs/handover/raidurg-north.md' },
    { id: 'g-670_-668', brand: 'IOC', x: -661, z: -670, f: 90, L: 12, W: 18, rows: 2, isl: 9, pumps: 1, office: { u: 0, v: -17, w: 9, d: 4.4 }, slab: [16, 15, 21], board: [-634.0, -670.0], air: [-671.5, -664.0], src: 'plot 1152313440; one roof of about 18 m near the road in aerial 19; guess: its place in the plot' }] },
  { id: 'fuel-madhapur', name: 'Petrol stations in Madhapur', at: [1040, 100], r: 885, list: [
    { id: 'n5017549934', brand: 'BP', x: 573, z: 66.9, f: 93, L: 10, W: 17, rows: 1, isl: 10, pumps: 2, slab: [7, 12, 11], board: [584.0, 67.5], air: [562.5, 75.4], src: 'node 5017549934 and its lane loop; guess: canopy' },
    { id: 'n349267514', brand: 'IOC', x: 895.4, z: -321.3, f: 7.5, L: 13, W: 8.6, rows: 1, isl: 8, pumps: 2, slab: [8, 6, 6], board: [897.7, -338.7], air: [902.5, -313.8], src: 'node 349267514 and its lane loop; guess: canopy' },
    { id: 'n344033815', brand: 'IOC', x: 1772, z: -7.6, f: 56, L: 12, W: 8.6, rows: 1, isl: 7, pumps: 2, median: [1776, -10.3], board: [1790.2, -19.9], air: [1764.1, -11.3], src: 'node 344033815 and its lane loop; guess: canopy' }] },
  { id: 'fuel-south-west', name: 'Petrol stations at Raidurg and Khajaguda', at: [-1140, 760], r: 320, list: [
    { id: 'vcfcf109fa4', brand: 'IOC', x: -901.4, z: 913.7, f: 231.8, L: 16.2, W: 16.2, rows: 2, isl: 9, pumps: 1, office: { u: 0, v: -10.6, w: 7, d: 3.8 }, slab: [12, 12, 13], board: [-922.6, 930.4], air: [-891.2, 911.4], src: 'node 4700619028; guess: the outline vcfcf109fa4 ten metres from it is the canopy' },
    { id: 'n11770988841', brand: 'BP', x: -1373, z: 606, f: 47.2, L: 20, W: 12, rows: 2, isl: 11, pumps: 2, office: { u: 0, v: -12, w: 8, d: 4 }, slab: [15, 11, 14.5], board: [-1352.8, 587.3], air: [-1376.1, 613.7], src: 'node 11770988841 and its lane loop; guess: canopy' }] },
  { id: 'fuel-south', name: 'Petrol stations in the south', at: [-390, 2230], r: 1000, list: [
    { id: 'n2217968824', brand: 'BP', x: 579.5, z: 2221.3, f: 30, L: 12, W: 9, rows: 1, isl: 6.6, pumps: 2, office: { u: 0, v: -13.4, w: 7, d: 4 }, median: [582, 2215.3], board: [585.0, 2211.8], air: [580.9, 2230.8], src: 'node 2217968824 and its lane loop; guess: canopy' },
    { id: 'v8a34b666a6', brand: 'HP', x: -1354.8, z: 2245.9, f: 122.7, L: 25.8, W: 10.9, rows: 1, segs: 2, isl: 7, pumps: 1, slab: [17, 12, 10], board: [-1344.7, 2252.4], air: [-1367.6, 2253.7], src: 'node 14022778121; guess: the outline v8a34b666a6 under it is the canopy' }] },
  { id: 'fuel-north', name: 'Petrol stations at Kondapur', at: [185, -2315], r: 85, list: [
    // The map has a second HP node (6248961888) 87 m further south on the same road, older and without a lane: guess: the same station noted twice, not built.
    { id: 'n11770993370', brand: 'HP', x: 138.2, z: -2281, f: 95, L: 13, W: 10, rows: 1, isl: 7.4, pumps: 2, office: { u: 2, v: -12, w: 7, d: 4 }, median: [149.3, -2281.3], board: [159.1, -2279.2], air: [131.8, -2288.1], src: 'node 11770993370 and its lane loop; guess: canopy' },
    { id: 'w769186091', brand: 'IOC', x: 229, z: -2353, f: 272, L: 12, W: 22, rows: 2, isl: 9, pumps: 1, office: { u: 0, v: -19.5, w: 8, d: 4.6 }, slab: [7.4, 14, 26], board: [201.0, -2354.0], air: [241.3, -2346.6], src: 'plot 769186091; guess: canopy' }] },
  { id: 'fuel-ameenpur', name: 'HP station, Ameenpur Road', at: [-6812, -8617], r: 45, list: [
    { id: 'vee82608e75', brand: 'HP', x: -6815.9, z: -8617.7, f: 98.2, L: 10.4, W: 24, rows: 1, segs: 2, isl: 7, pumps: 1, slab: [13, 26, 24], board: [-6800.7, -8614.6], median: [-6811, -8616.5], air: [-6822.5, -8626.3], src: 'price board on Mapillary, 11 February 2020, sequence ocsf; its place from four pictures, 2 m; guess: the outline vee82608e75 beside it is the canopy' }] },
  { id: 'fuel-kokapet', name: 'Indian Oil station, Shankarpalli Road', at: [-5780, 5530], r: 24, list: [
    { id: 'w356011466', brand: 'IOC', x: -5779.8, z: 5529.7, f: 225.4, L: 14.5, W: 16.6, rows: 2, isl: 8, pumps: 1, slab: [12, 16, 13], board: [-5797.5, 5543.5], src: 'node 13299230990, roof outline w356011466 (6.7 m in the height map); price board seen on Mapillary, 3 December 2026, its place +-10 m; guess: pumps' }] },
  { id: 'fuel-gandipet-road', name: 'HP station, Gandipet Road', at: [-4402, 5590], r: 30, list: [
    { id: 'w1233641190', brand: 'HP', x: -4402.5, z: 5590, f: 344.3, L: 14, W: 18, rows: 2, isl: 9, pumps: 1, office: { u: 0, v: -11.6, w: 7, d: 3 }, slab: [12, 22, 15], board: [-4406, 5568], src: 'plot 1233641190 and its lane loop; roof of about 16 x 20 m on the satellite picture of 13 December 2026; guess: canopy, office, board' }] },
  { id: 'fuel-kphb', name: 'Petrol stations on NH 65, KPHB', at: [1015, -6572], r: 455, list: [
    { id: 'w341121684', brand: 'IOC', x: 603.7, z: -6673.8, f: 6.5, L: 20.2, W: 12.5, top: 42.6, rows: 1, segs: 2, isl: 7, pumps: 1, office: { u: 0, v: -10.4, w: 18, d: 6.4 }, slab: [13, 9, 8], board: [592.7, -6683.9], air: [612.5, -6665.5], src: 'outline w341121684; front edge, height and price board solved on Mapillary 225398735652772, 238683291362014, 2983977225257022 (7 December 2019), +-0.5 m; guess: pumps, office' },
    { id: 's1423x-6471', brand: 'BP', x: 1427, z: -6473, f: 197, L: 20, W: 14, rows: 2, isl: 8, pumps: 1, slab: [13, 12, 9], board: [1404, -6452], air: [1436.5, -6464.5], src: 'node 13073959951, roof in the height raster (7.5 m); price board on Mapillary 304220371113511 and 864158564441576 (3 February 2019), +-5 m; guess: canopy' }] },
  { id: 'fuel-miyapur-depot', name: 'HP station at the bus depots, Miyapur', at: [-2366, -8323], r: 34, list: [
    { id: 'v2682abe69d', brand: 'HP', x: -2366.2, z: -8322.8, f: 82, L: 11.5, W: 8.3, rows: 1, isl: 7, pumps: 2, slab: [9, 9, 8], board: [-2352.2, -8317.3], air: [-2371.5, -8315], src: 'node 8386169031; guess: the outline v2682abe69d of 4.7 m beside it is the canopy' }] },
  { id: 'fuel-nizampet', name: 'Indian Oil, Nizampet Road', at: [-850, -9356], r: 34, list: [
    { id: 'w355726363', brand: 'IOC', x: -851.8, z: -9358.3, f: 274, L: 12.6, W: 8.6, rows: 1, isl: 7.5, pumps: 2, slab: [8, 8, 7], board: [-859.5, -9343.5], air: [-846.6, -9366.5], src: 'node 9887289842 and its lane loop, outline w355726363; place and size from the height map of 2023 (5.5 m)' }] },
  { id: 'fuel-bachupally', name: 'Indian Oil, Bachupally Road', at: [-2934, -10206], r: 40, list: [
    { id: 'g-2936_-10207', brand: 'IOC', x: -2936.3, z: -10207.4, f: 116.5, L: 13, W: 23, rows: 2, isl: 8, pumps: 1, office: { u: -15, v: -9, w: 9, d: 5 }, slab: [19.5, 17, 14], board: [-2908.5, -10211], air: [-2941, -10216], src: 'node 13189937439 and its lane loop; canopy in the height map of 2023 (22 by 13 m, 6 m); orange band with the name, tall board and white office on Mapillary 478031303410550 and 3954414391294735, 4 September 2018; guess: pumps' }] },
  { id: 'fuel-golconda', name: 'Petrol station on Chevella Road, Langar Houz', at: [2982, 7152], r: 30, list: [
    { id: 'n9914734117', brand: 'BP', x: 2982.5, z: 7153.5, f: 183, L: 24, W: 14, rows: 2, isl: 9, pumps: 2, office: { u: 1, v: -13, w: 18, d: 6 }, slab: [15, 16, 17], board: [2999, 7170], air: [2968.5, 7160], src: 'node 9914734117, yard way 1431091471, roof traced from the height raster (7.4 m); four Mapillary photos of June and July 2020, looked at only: blue and yellow canopy with gables, price board at its east end, a sandwich shop behind; guess: islands, pumps' }] },
  { id: 'fuel-moosapet', name: 'Petrol stations on NH 65, Moosapet and Balanagar', at: [4205, -4110], r: 670, list: [
    { id: 'n11770993375', brand: 'HP', x: 3736.6, z: -4544.2, f: 39, L: 13.4, W: 13.3, rows: 2, isl: 8, pumps: 1, slab: [13, 12, 9], board: [3751, -4554.5], air: [3741.5, -4534.8], src: 'node 11770993375 and its lanes; canopy in the height raster of 2023, +-2 m' },
    { id: 'w356176890', brand: 'BP', x: 4018.6, z: -4328.2, f: 32, L: 11.5, W: 27, rows: 1, segs: 2, isl: 8, pumps: 1, slab: [12, 16, 16], board: [4039.5, -4340.5], air: [4014, -4345.5], src: 'node 11770993372 and its lanes; canopy in the height raster of 2023, +-2 m; seen on Mapillary 2408078413264401 (November 2026)' },
    { id: 'n11774401371', brand: 'HP', x: 4439.6, z: -3894.4, f: 72, L: 12.3, W: 19.6, rows: 1, segs: 2, isl: 7, pumps: 1, office: { u: 0, v: -13.2, w: 9, d: 5 }, slab: [13, 13, 11], board: [4455.3, -3899.2], air: [4433, -3884], src: 'node 11774401371 and its lane; canopy in the height raster of 2023, +-2 m; seen on Mapillary 549779789338969 (September 2018)' },
    { id: 'w356453711', brand: 'BP', x: 4674.7, z: -3665.8, f: 222, L: 13, W: 14.5, rows: 2, isl: 8, pumps: 2, slab: [15, 14, 11], board: [4672.5, -3646.5], air: [4665.8, -3674.7], src: 'outline w356453711; seen on Mapillary 744008098569596 and 1750169515873083 (July 2025)' }] },
  // Lingampally: outlines are roofs of OpenStreetMap, tops from the height raster (seven canopies, six looked at on photographs of 2018 to 2025; the station at (-6637, -6265) shows no roof in the raster of 2023 and is left out).
  { id: 'fuel-nallagandla-road', name: 'Petrol stations on Nallagandla Road, Lingampally', at: [-6948, -4565], r: 262, list: [
    { id: 'w1032026208', brand: 'HP', x: -7158, z: -4595.2, f: 7.2, L: 11.1, W: 22, rows: 1, segs: 2, isl: 7, pumps: 1, office: { u: 0, v: -14.4, w: 8, d: 4.4 }, slab: [13, 19, 17], board: [-7147.5, -4614.5], air: [-7150.5, -4584], src: 'outline w1032026208; price board from Mapillary 215761573387751, 470905060873663 (3 September 2018) and 2021829621326835 (7 September 2018), 2 m; guess: pumps, office' },
    { id: 'w1032026209', brand: 'HP', x: -6740.1, z: -4518.2, f: 2.2, L: 31.8, W: 11, rows: 1, segs: 2, isl: 9, pumps: 2, slab: [19, 14, 8], board: [-6717.5, -4524], air: [-6758.5, -4513], src: 'outline w1032026209; price board from Mapillary 491868525346090 (15 September 2018), direction only; guess: pumps' },
    { id: 'w416846866', brand: 'IOC', x: -6835.7, z: -4572.3, f: 4.2, L: 17.8, W: 23.6, top: 11.8, rows: 2, segs: 1, isl: 9, pumps: 1, office: { u: 0, v: -16, w: 9, d: 4.6 }, slab: [14, 15, 19], board: [-6849.6, -4588.2], air: [-6824, -4561], src: 'outline w416846866; price board from Mapillary 794824967895797, 327325758743527 (3 September 2018), 562973718018939 (7 September 2018), 2 m; guess: pumps, office' }] },
  { id: 'fuel-nallagandla-west', name: 'IndianOil station, Nallagandla', at: [-7847, -4320], r: 48, list: [
    { id: 'w1592330534', brand: 'IOC', x: -7848.4, z: -4318.6, f: 265.5, L: 12, W: 15, top: 15.9, rows: 1, segs: 2, isl: 5, pumps: 1, slab: [12, 22, 9], board: [-7864.6, -4328.6], air: [-7841, -4311], src: 'outline w1592330534, its wide part; no photograph: guess: brand from the map node, board, pumps' }] },
  { id: 'fuel-bhel', name: 'IndianOil station at the BHEL junction', at: [-7946, -7325], r: 48, list: [
    { id: 'w339788062', brand: 'IOC', x: -7946.4, z: -7324.6, f: 31.4, L: 18, W: 18, rows: 2, isl: 11, pumps: 2, office: { u: -5, v: -13, w: 8, d: 4.4 }, slab: [14, 13, 16], board: [-7954.5, -7338.5], air: [-7932.5, -7322], src: 'outline w339788062; price board from Mapillary 219067176225460 (7 September 2018), 319408399710770 (28 December 2019) and 512442673237924 (4 December 2019), 3 m; guess: pumps, office' }] },
  { id: 'fuel-gulmohar', name: 'Bharat Petroleum station, Old Bombay Road', at: [-6708, -5254], r: 48, list: [
    { id: 'w356156607', brand: 'BP', x: -6708.9, z: -5254.4, f: 83.6, L: 14.2, W: 22.5, top: 3.4, rows: 2, isl: 9, pumps: 1, slab: [12, 21, 14], board: [-6691, -5251], air: [-6716, -5243.5], src: 'outline w356156607; blue and yellow roof and the price board on Mapillary 301926554721718 (15 September 2018), direction only; guess: pumps' }] },
  { id: 'fuel-taranagar', name: 'Essar station, Taranagar', at: [-6958, -5846], r: 40, list: [
    { id: 'w356010201', brand: 'ESSAR', x: -6957.5, z: -5846, f: 194, L: 8.5, W: 20, top: 0.6, rows: 1, segs: 2, isl: 4.4, shift: 2.5, pumps: 1, slab: [9, 15, 11], board: [-6965.7, -5836.6], air: [-6951, -5852], src: 'red and white canopy, price board and barriers on Mapillary 1247243067012102, 1436244347538002 and 1718967472025327 (7 April 2025), board to 1 m; canopy as a strip of 4 to 5 m in the height raster; the mapped lane passes between the two islands; guess: pumps' }] },
  { id: 'fuel-tolichowki', name: 'HP station, Old Bombay Highway, Tolichowki', at: [4309, 4551], r: 34, list: [
    { id: 'w357439578', brand: 'HP', x: 4310, z: 4549.1, f: 209.5, L: 15.2, W: 24, rows: 2, isl: 8, pumps: 1, slab: [8.2, 16.5, 12.5], board: [4295, 4560.2], air: [4320.8, 4551], src: 'node 2710628568 and outline w357439578 as the canopy; blue band, tall board beside the shops, open side to the highway on Mapillary 928998317899570 and 4004048403004615 (June and July 2020)' }] },
  { id: 'fuel-neknampur', name: 'Petrol stations on Gandipet Road', at: [-1730, 6270], r: 590, list: [
    { id: 'v3ec622ee4c', brand: 'HP', x: -2181.5, z: 5947, f: 206, L: 11.1, W: 32.7, rows: 1, segs: 2, isl: 10, pumps: 2, slab: [12, 34, 20], board: [-2179, 5969.2], air: [-2194.5, 5958], src: 'outline v3ec622ee4c is the canopy: both its front corners fit on Mapillary 2826377547628146 and 154605399951902 (13 June 2020); price board on the same photos, +-5 m' },
    { id: 'vba5617f5b1', brand: 'BP', x: -1748.3, z: 6314.3, f: 33.5, L: 13.9, W: 24, rows: 2, isl: 10, pumps: 2, slab: [18, 34, 14], board: [-1752.5, 6281], air: [-1737.5, 6301], src: 'outline vba5617f5b1 is the canopy; price board on Mapillary 984175785672933 (13 June 2020), +-4 m' },
    { id: 'v41c900ab37', brand: 'BP', x: -1277.4, z: 6562.6, f: 212, L: 14, W: 27, rows: 2, isl: 10, pumps: 2, slab: [13, 30, 15], board: [-1287, 6584], air: [-1291, 6577], src: 'outline v41c900ab37 is the canopy: its corners fit on Mapillary 241814527730412 and 745618409450409 (13 June 2020); guess: the price board' }] },
  { id: 'fuel-ameerpet', name: 'Petrol stations at Ameerpet and Punjagutta', at: [6535, 840], r: 885, list: [
    { id: 'w356565302', brand: 'IOC', x: 7262.7, z: 1291.2, f: 344.3, L: 14.6, W: 18.4, rows: 1, segs: 2, isl: 7, pumps: 1, slab: [8.5, 12, 10], board: [7269.4, 1280.3], air: [7255.5, 1296], src: 'node 813570842, outline w356565302 (5.4 m in the height map of 2023) as the canopy; round board and orange band on Mapillary 273251107916233 (22 November 2020)' },
    { id: 'w339879123', brand: 'IOC', x: 5995.3, z: 1158.5, f: 107.6, L: 14.8, W: 14, rows: 2, isl: 8, pumps: 1, slab: [9, 15, 9], board: [6006.6, 1167.8], air: [5990, 1167.5], src: 'node 814748141, outline w339879123 (6 m in the height map of 2023) as the canopy; board and orange canopy on Mapillary 820575698841915 (23 July 2020) and 1912701419084146 (1 May 2023)' },
    { id: 'n13531212092', brand: 'BP', x: 6341.3, z: 67.4, f: 195.5, L: 18, W: 21, rows: 2, isl: 9, pumps: 2, office: { u: 15, v: -9, w: 11, d: 5 }, slab: [22, 19, 15], board: [6361.2, 87.6], air: [6326.5, 74], src: 'node 13531212092 in the plot w31549637; canopy traced from the height map of 2023 (7.5 m); two rows of columns, blue and yellow wave, shop to the east on Mapillary 818705275685724 (18 July 2020) and 748694182488756 (3 December 2019)' }] },
  { id: 'fuel-idpl', name: 'Petrol stations at the IDPL crossing', at: [7155, -5550], r: 60, list: [
    { id: 'w355953349', brand: 'IOC', x: 7180.8, z: -5541.6, f: 284.1, L: 20.6, W: 14.5, rows: 2, isl: 9, pumps: 2, office: { u: 15, v: -1, w: 7.6, d: 11 }, slab: [19, 13, 11], board: [7178.6, -5560.5], air: [7171.8, -5532.6], src: 'node 7465741949, outline w355953349, roof in the height raster of 2023 (4 to 5 m); orange band with the name, white office at the southern end on KartaView 397579274 and 397578990 (28 April 2019), tall board in the north on Mapillary 1441615572898483 (7 February 2021); guess: islands, pumps' },
    { id: 'w355954513', brand: 'IOC', x: 7131.5, z: -5562.6, f: 104.8, L: 21, W: 17, rows: 2, isl: 9, pumps: 2, office: { u: 0, v: -11.6, w: 11, d: 4 }, slab: [11.5, 14, 13.5], board: [7119.5, -5559.5], air: [7122.5, -5572], src: 'node 7465741950, outline w355954513; roof, two rows of pillars, office with an orange band and the tall board beside the side road on KartaView 397580034 and 397578826 (28 April 2019) and 1515124169 (11 June 2022); guess: islands, pumps' }] },
  { id: 'fuel-kukatpally', name: 'Petrol station on NH 65, Kukatpally', at: [2905, -5472], r: 32, list: [
    { id: 'w913891124', brand: 'HP', x: 2907.3, z: -5472.9, f: 238, L: 20, W: 8.6, rows: 1, segs: 2, isl: 7, pumps: 1, slab: [12, 11, 7], board: [2889.6, -5487.4], air: [2913.5, -5459.5], src: 'node 2000761647, its lane loop and the outline w913891124, 5 to 7 m high in the height map of 2023: guess: that outline is the canopy, and the company (a blue canopy on a street photo)' }] },
  { id: 'fuel-gajularamaram', name: 'HP station, Gajularamaram Road', at: [2645, -7175], r: 34, list: [
    { id: 'v013333b89f', brand: 'HP', x: 2641.6, z: -7175, f: 69, L: 22, W: 13, rows: 1, segs: 2, isl: 7.5, pumps: 1, shift: -1.5, office: { u: 0, v: -11, w: 10, d: 5 }, slab: [15, 14, 14], board: [2654.4, -7187], air: [2634, -7160.5], src: 'lane loop of OpenStreetMap; blue canopy, flag and board on Mapillary 1936344250549918 (11 October 2025), direction of its two ends +-4 m; roof in the height map of 2023' }] },
  { id: 'fuel-rethibowli', name: 'Indian Oil station, Rethibowli', at: [5088.5, 4691.5], r: 36, list: [
    { id: 'n2217968817', brand: 'IOC', x: 5088.5, z: 4691.5, f: 135, L: 13, W: 9.5, rows: 1, isl: 8, pumps: 2, slab: [7, 5, 5], board: [5095.4, 4704], air: [5078, 4681.5], src: 'node 2217968817 and its lanes; orange, white and blue canopy on Mapillary 839622729987348 and 329285458638481 (27 October 2018), +-5 m; guess: size' }] },
  { id: 'fuel-langar-houz', name: 'Petrol stations on Langar House Road', at: [4280, 5270], r: 225, list: [
    { id: 's4304x5102', brand: 'IOC', x: 4303.9, z: 5102.6, f: 2, L: 11, W: 20.6, rows: 1, segs: 2, isl: 7, pumps: 1, slab: [8, 12, 12], board: [4306.8, 5083.8], air: [4296.6, 5109], src: 'node 13227600338; outline s4304x5102 is the canopy: orange front on Mapillary 317566046407501, 480586739724403 and 854868691779494 (June and July 2020); guess: board' },
    { id: 'w356568118', brand: 'ESSAR', x: 4255.1, z: 5440.9, f: 273.8, L: 26, W: 15.5, rows: 2, segs: 2, isl: 7.4, pumps: 1, office: { u: 24.5, v: -5, w: 10, d: 6.5 }, slab: [15, 8.5, 9], board: [4240.7, 5441], air: [4264.8, 5428], src: 'node 13227600337 (Nayara today, the same company); outline w356568118 is the canopy; red and white bands, tall board on the red kerb, office with its own sign on Mapillary 305880267776810 and 288330474861857 (June 2020)' }] },
  { id: 'fuel-langar-house-flyover', name: 'HP station beside Langar House Flyover', at: [3974.3, 6634.8], r: 34, list: [
    { id: 'w357381542', brand: 'HP', x: 3974.3, z: 6634.8, f: 98, L: 10.4, W: 18.9, rows: 1, isl: 9, pumps: 2, slab: [7, 11, 11], board: [3988.6, 6635.4], air: [3966.5, 6642.6], src: 'node 13227600333 and its lane; outline w357381542 is the canopy; blue edge of the roof below the flyover on Mapillary 472552494028898 and 1889388477891383 (June and July 2020); guess: board, pumps' }] },
  { id: 'fuel-attapur', name: 'Petrol stations on the Inner Ring Road, Attapur', at: [4815, 8108], r: 490, list: [
    { id: 'w356492554', brand: 'HP', x: 4847.4, z: 7668, f: 99.4, L: 18, W: 16.9, rows: 2, isl: 9, pumps: 1, slab: [11, 21, 10], board: [4860.5, 7662], air: [4857.5, 7681], src: 'node 6982993988 (Natraj Filling Centre); outline w356492554 is the canopy; blue band and board on Mapillary 306527651088993, 262117375665087 and 287281909771892 (13 June 2020), board +-3 m; guess: pumps' },
    { id: 'vb4f1fca7de', brand: 'BP', x: 4796.4, z: 7988.3, f: 99.8, L: 12.6, W: 28, rows: 2, segs: 2, isl: 7.4, pumps: 1, median: [4799, 7988.5], board: [4811.8, 7989.5], air: [4783.5, 7981.5], src: 'way 903262283 and its lanes; outline vb4f1fca7de is the canopy; blue and yellow wave on Mapillary 277843104056279 and 1235257293560155 (13 June 2020); guess: board, pumps' },
    { id: 'w903252738', brand: 'IOC', x: 4789, z: 8546.5, f: 305, L: 13, W: 12, rows: 2, isl: 7, pumps: 1, slab: [8, 8, 8], board: [4767, 8536], air: [4797.5, 8549.5], src: 'way 903252738 (the plot) and its lanes; no photo by day; guess: canopy, board, pumps' }] },
  { id: 'fuel-tappachabutra', name: 'HP station on Karwan Road, Tappachabutra', at: [5967.5, 6279], r: 34, list: [
    { id: 'n2817379324', brand: 'HP', x: 5967.5, z: 6279, f: 32, L: 12, W: 18, rows: 2, isl: 9, pumps: 1, slab: [9, 14, 12], board: [5977.4, 6269.7], air: [5968.5, 6291], src: 'node 2817379324 and its lane loop; roof of 14 by 27 m in the height map of 2023; guess: canopy, board, pumps' }] },
  { id: 'fuel-kishan-bagh', name: 'Supergas station on Hyderguda Road', at: [5771.8, 8438.5], r: 24, list: [
    { id: 'vcade6fa067', brand: 'SUPERGAS', x: 5771.8, z: 8438.5, f: 206, L: 9, W: 8, rows: 1, isl: 6, pumps: 1, slab: [10, 9, 6], board: [5763.2, 8444.2], air: [5777.5, 8433], src: 'canopy and tall green board on KartaView drive 2378430, photos 610 to 613 (12 June 2020), place from their rays, +-3 m; outline cade6fa0' }] },
  { id: 'fuel-nizampet-east', name: 'Petrol stations on Nizampet Road', at: [-284, -8809], r: 85, list: [
    { id: 's-340x-8820', brand: 'HP', x: -340.6, z: -8820.3, f: 12.6, L: 11.4, W: 19.7, rows: 1, segs: 2, isl: 7, pumps: 1, slab: [7, 20, 14], board: [-339.5, -8836.5], air: [-345.6, -8808.6], src: 'way 355676697 and its lane loop; canopy in the height map of 2023 (7.7 m); guess: board, pumps' },
    { id: 's-227x-8799', brand: 'ESSAR', x: -227.7, z: -8798.4, f: 215.6, L: 18.9, W: 13.3, rows: 2, isl: 8, pumps: 1, slab: [12, 16, 10], board: [-238.2, -8782.6], air: [-241, -8793], src: 'way 357300789 and its lane loop; canopy in the height map of 2023 (6.7 m); guess: board, pumps' }] },
  { id: 'fuel-pragathi-nagar', name: 'Bharat Petroleum station, Pragathi Nagar Road', at: [1420, -7705], r: 34, list: [
    { id: 'w845901081', brand: 'BP', x: 1420, z: -7705, f: 275, L: 10.6, W: 20.5, rows: 1, segs: 2, isl: 7, pumps: 1, slab: [6, 19, 13], board: [1405.2, -7704.2], air: [1430.8, -7704], src: 'way 845901081 and its lane loop; canopy in the height map of 2023 (6 m, 22 by 11 m); guess: board, pumps' }] },
]
export const ALL: readonly Station[] = GROUPS.flatMap(g => g.list)
/** Full name for the front of the canopy (the short one is the key, as the map and addresses in it write it), main band, second band, letters. */
export const BRAND: Record<Brand, { name: string; main: number; second: number; ink: number }> = {
  HP: { name: 'HP', main: 0x1c3f94, second: 0xd3232a, ink: 0xf2f3f3 },
  IOC: { name: 'INDIAN OIL', main: 0xe9601f, second: 0x1b2a63, ink: 0xf2f3f3 },
  BP: { name: 'BHARAT PETROLEUM', main: 0xf2c31b, second: 0x1a5ba6, ink: 0x173f7d },
  ESSAR: { name: 'ESSAR', main: 0xc92a2f, second: 0xdcdedd, ink: 0xf2f3f3 },
  SUPERGAS: { name: 'SUPERGAS', main: 0x17594d, second: 0xf0b323, ink: 0xf2f3f3 },
}
/** World place of a point of a station: u along the front (to the right for one who looks at it), v towards the road. */
export const spot = (s: Station, u: number, v: number): [number, number] => { const a = s.f * Math.PI / 180, sx = Math.sin(a), sz = -Math.cos(a); return [s.x + sz * u + sx * v, s.z - sx * u + sz * v] }
/** Long side of the canopy: does it run along the front? a runs along it, b across. */
export const wide = (s: Station) => s.L >= s.W
export const uv = (s: Station, a: number, b: number): [number, number] => wide(s) ? [a, b] : [b, a]
export const ISLAND = 1.2
/** Middles of the islands in a, b. */
export function islands(s: Station): { a: number; b: number }[] {
  const across = Math.min(s.L, s.W), n = s.segs ?? 1, o: { a: number; b: number }[] = [], long = Math.max(s.L, s.W)
  for (const b of s.rows === 2 ? [-across / 4, across / 4] : [0]) for (let i = 0; i < n; i++) o.push({ a: (s.shift ?? 0) + (i - (n - 1) / 2) * long / 2, b }); return o
}
export const length = (s: Station) => s.isl ?? 8
export const columns = (s: Station) => islands(s).flatMap(i => [-1, 1].map(k => ({ a: i.a + k * (length(s) / 2 - 0.7), b: i.b })))
/** Pumps stand between the columns. */
export const pumps = (s: Station) => islands(s).flatMap(i => (s.pumps ?? 2) === 1 ? [{ a: i.a, b: i.b }] : [-1, 1].map(k => ({ a: i.a + k * (length(s) / 2 - 2.1), b: i.b })))
/** Corners of a rectangle given in u, v. */
export const rect = (s: Station, u: number, v: number, w: number, d: number): [number, number][] => [spot(s, u - w / 2, v - d / 2), spot(s, u + w / 2, v - d / 2), spot(s, u + w / 2, v + d / 2), spot(s, u - w / 2, v + d / 2)]
/** What the ground is like for heights: base() plus what a kerb or an island adds. */
export interface Floor { base(x: number, z: number): number; surfaceAt(x: number, z: number): number }
export const stand = (g: Floor, x: number, z: number) => g.base(x, z) + ([8, 9, 11].includes(g.surfaceAt(x, z)) ? 0.2 : [6, 7, 10].includes(g.surfaceAt(x, z)) ? 0.17 : 0)
/** Underside of the canopy: clear of the highest ground below it by 4.6 m (guess), or as recorded. */
export const FASCIA = 0.95
export function topOf(s: Station, g: Floor) { if (s.top) return s.top; let y = -1e9; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) y = Math.max(y, stand(g, ...spot(s, i * s.L / 4, j * s.W / 4))); return y + 4.6 + FASCIA }
