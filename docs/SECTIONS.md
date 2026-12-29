# The sections

The part of Hyderabad that is still to be built, inside the ring from Miyapur to Secunderabad and Santoshnagar, divided into 51 sections. Together they are 351 km² with about 540,000 mapped buildings and 7,800 km of roads for vehicles. For comparison: the map had 34 km² when this list was made (HITEC City, Kondapur, Miyapur).

![The sections, coloured by round](pictures/sections.webp)

The list for the scripts is [pipeline/sections.json](../pipeline/sections.json). How to build one: [Adding a section](NEW-AREA.md).

## The order

Sections are built in **rounds**. Those of one round share no border and no tile of the ground, so all of them can be built at the same time without one waiting for another. A section is fitted to the neighbours that are on the map already, and stands there as something fixed for those that come later. So:

- A section can start as soon as its neighbours of **earlier** rounds are merged (column "Fitted to"). It need not wait for the rest of the round before.
- It must not start before them: both sides would lay their own roads up to the border, and they would not meet.
- If a neighbour of an earlier round is left out for a long time, yours can go first. Then change the two `round` numbers in `pipeline/sections.json`; `tests/areas.test.ts` says whether the order still holds.

**Who builds what lies on a border?** Roads end at the border and go on in the next section. A building belongs to the section that holds its centre. A landmark (a park, a palace, a stadium) is built whole by the section that holds its centre, also where it reaches over. Three do: KBR Park (Jubilee Hills), Deccan Park (Golconda), the Salar Jung Museum (Charminar).

**Issues** are those of the original project, with a list of what nobody may leave out there. *Spoken for* means that somebody said in an issue there that they want to build it. Nobody has been assigned; ask before you begin.


### Round 1

| Section | Id | Box: x0, z0, x1, z1 (m) | km² | Buildings | Fitted to | Issues |
|---|---|---|---|---|---|---|
| **Gachibowli** | `gachibowli` | -5888, -2435, -2230, 1280 | 13.6 | 6,400 | HITEC City, Kondapur | [45](https://github.com/Saimanish123/ride-hyderabad/issues/45) |
| **Manikonda and Puppalaguda** | `manikonda` | -2230, 2435, 768, 5120 | 8.0 | 9,000 | HITEC City | [43](https://github.com/Saimanish123/ride-hyderabad/issues/43) |
| **Yousufguda and Krishna Nagar** | `yousufguda` | 2230, -512, 5376, 512 | 3.2 | 5,400 | HITEC City | [58](https://github.com/Saimanish123/ride-hyderabad/issues/58) |
| **Khanamet, Izzat Nagar and KPHB 9th Phase** | `khanamet` | -1282, -5300.076, 2048, -2435 | 9.5 | 7,800 | HITEC City, Kondapur, Miyapur | [32](https://github.com/Saimanish123/ride-hyderabad/issues/32) |
| **Chandanagar and Madinaguda** | `chandanagar` | -5888, -7680, -3958.452, -5300.076 | 4.6 | 5,600 | Miyapur | [49](https://github.com/Saimanish123/ride-hyderabad/issues/49) |

### Round 2

| Section | Id | Box: x0, z0, x1, z1 (m) | km² | Buildings | Fitted to | Issues |
|---|---|---|---|---|---|---|
| **Narsingi and Manchirevula** | `narsingi` | -3840, 3584, -2230, 7680 | 6.6 | 5,100 | Manikonda | [44](https://github.com/Saimanish123/ride-hyderabad/issues/44) |
| **Shaikpet** | `shaikpet` | 768, 2435, 2816, 4608 | 4.5 | 8,600 | HITEC City, Manikonda | [20](https://github.com/Saimanish123/ride-hyderabad/issues/20), *spoken for* |
| **Borabanda and Moti Nagar** | `borabanda` | 2230, -2435, 5376, -512 | 6.0 | 17,400 | HITEC City, Yousufguda | [58](https://github.com/Saimanish123/ride-hyderabad/issues/58) |
| **KPHB Colony, JNTU and Hydernagar** | `kphb` | -502.452, -7680, 2048, -5300.076 | 6.1 | 11,600 | Miyapur, Khanamet | [32](https://github.com/Saimanish123/ride-hyderabad/issues/32) |
| **Masjid Banda and the north of the University** | `masjid-banda` | -5888, -5300.076, -3070, -2435 | 8.1 | 7,700 | Kondapur, Miyapur, Chandanagar, Gachibowli | [45](https://github.com/Saimanish123/ride-hyderabad/issues/45) |
| **Ameenpur** | `ameenpur` | -7680, -10240, -3958.452, -7680 | 9.5 | 9,100 | Chandanagar | [51](https://github.com/Saimanish123/ride-hyderabad/issues/51) |

### Round 3

| Section | Id | Box: x0, z0, x1, z1 (m) | km² | Buildings | Fitted to | Issues |
|---|---|---|---|---|---|---|
| **Financial District and Nanakramguda** | `financial-district` | -5888, 1280, -2230, 3584 | 8.4 | 4,100 | HITEC City, Gachibowli, Manikonda, Narsingi | [46](https://github.com/Saimanish123/ride-hyderabad/issues/46), *spoken for* |
| **Golconda Fort and the Qutb Shahi tombs** | `golconda` | 768, 4608, 3328, 7680 | 7.9 | 10,600 | Manikonda, Shaikpet | [26](https://github.com/Saimanish123/ride-hyderabad/issues/26), *spoken for* |
| **Jubilee Hills** | `jubilee-hills` | 2230, 512, 5376, 2435 | 6.0 | 6,900 | HITEC City, Shaikpet, Yousufguda | [23](https://github.com/Saimanish123/ride-hyderabad/issues/23), *spoken for* |
| **Moosapet and Kukatpally south** | `moosapet` | 2048, -5300.076, 5376, -2435 | 9.5 | 13,400 | HITEC City, Borabanda, Khanamet, KPHB Colony | [57](https://github.com/Saimanish123/ride-hyderabad/issues/57), [32](https://github.com/Saimanish123/ride-hyderabad/issues/32) |
| **Nallagandla** | `nallagandla` | -8960, -4096, -5888, -1536 | 7.9 | 3,500 | Gachibowli, Masjid Banda | [48](https://github.com/Saimanish123/ride-hyderabad/issues/48) |
| **Miyapur north and Bachupally road** | `bachupally` | -3958.452, -10240, -502.452, -7316.076 | 10.1 | 9,300 | Miyapur, Ameenpur, Chandanagar, KPHB Colony | [52](https://github.com/Saimanish123/ride-hyderabad/issues/52) |

### Round 4

| Section | Id | Box: x0, z0, x1, z1 (m) | km² | Buildings | Fitted to | Issues |
|---|---|---|---|---|---|---|
| **Kokapet** | `kokapet` | -7424, 3584, -3840, 6144 | 9.2 | 6,500 | Financial District, Narsingi | [47](https://github.com/Saimanish123/ride-hyderabad/issues/47) |
| **Neknampur, Ibrahim Bagh and Bairagiguda** | `neknampur` | -2230, 5120, 768, 7680 | 7.7 | 5,600 | Golconda Fort, Manikonda, Narsingi | [43](https://github.com/Saimanish123/ride-hyderabad/issues/43) |
| **Tolichowki and Film Nagar** | `tolichowki` | 2816, 2435, 5376, 4608 | 5.6 | 10,100 | Golconda Fort, Jubilee Hills, Shaikpet | [33](https://github.com/Saimanish123/ride-hyderabad/issues/33), *spoken for* |
| **Ameerpet, Punjagutta and Somajiguda** | `ameerpet` | 5376, -768, 8192, 1536 | 6.5 | 9,900 | Borabanda, Jubilee Hills, Yousufguda | [30](https://github.com/Saimanish123/ride-hyderabad/issues/30) |
| **Kukatpally and Vivekananda Nagar** | `kukatpally` | 2048, -7680, 4608, -5300.076 | 6.1 | 14,800 | Khanamet, KPHB Colony, Moosapet | [32](https://github.com/Saimanish123/ride-hyderabad/issues/32) |
| **Lingampally and BHEL Township** | `lingampally` | -8960, -7680, -5888, -4096 | 11.0 | 16,300 | Ameenpur, Chandanagar, Masjid Banda, Nallagandla | [49](https://github.com/Saimanish123/ride-hyderabad/issues/49) |
| **Balanagar and IDPL** | `balanagar` | 5376, -6144, 8192, -3584 | 7.2 | 6,600 | Moosapet | [56](https://github.com/Saimanish123/ride-hyderabad/issues/56) |

### Round 5

| Section | Id | Box: x0, z0, x1, z1 (m) | km² | Buildings | Fitted to | Issues |
|---|---|---|---|---|---|---|
| **Langar Houz, Rethibowli and Attapur** | `langar-houz` | 3328, 4608, 5376, 8704 | 8.4 | 14,400 | Golconda Fort, Tolichowki | [81](https://github.com/Saimanish123/ride-hyderabad/issues/81), [80](https://github.com/Saimanish123/ride-hyderabad/issues/80) |
| **Sanathnagar, Erragadda and SR Nagar** | `sanathnagar` | 5376, -3584, 8192, -768 | 7.9 | 11,400 | Ameerpet, Balanagar, Borabanda, Moosapet | [57](https://github.com/Saimanish123/ride-hyderabad/issues/57), [30](https://github.com/Saimanish123/ride-hyderabad/issues/30) |
| **Nizampet and Pragathi Nagar** | `nizampet` | -502.452, -10240, 2560, -7680 | 7.8 | 8,900 | Miyapur north, KPHB Colony, Kukatpally | [52](https://github.com/Saimanish123/ride-hyderabad/issues/52) |
| **Hussain Sagar, Tank Bund and Khairatabad** | `hussain-sagar` | 8192, 0, 11264, 3584 | 11.0 | 8,000 | Ameerpet | [27](https://github.com/Saimanish123/ride-hyderabad/issues/27), [29](https://github.com/Saimanish123/ride-hyderabad/issues/29) |

### Round 6

| Section | Id | Box: x0, z0, x1, z1 (m) | km² | Buildings | Fitted to | Issues |
|---|---|---|---|---|---|---|
| **Banjara Hills** | `banjara-hills` | 5376, 1536, 8192, 3584 | 5.8 | 9,200 | Ameerpet, Hussain Sagar, Jubilee Hills, Tolichowki | [24](https://github.com/Saimanish123/ride-hyderabad/issues/24) |
| **Begumpet and Rasoolpura** | `begumpet` | 8192, -2560, 11264, 0 | 7.9 | 9,300 | Ameerpet, Hussain Sagar, Sanathnagar | [31](https://github.com/Saimanish123/ride-hyderabad/issues/31) |
| **Himayatnagar and Narayanaguda** | `himayatnagar` | 10240, 3584, 12032, 5120 | 2.8 | 5,800 | Hussain Sagar | [34](https://github.com/Saimanish123/ride-hyderabad/issues/34) |
| **Tappachabutra** | `tappachabutra` | 5376, 6144, 6656, 8704 | 3.3 | 7,600 | Langar Houz | [78](https://github.com/Saimanish123/ride-hyderabad/issues/78) |

### Round 7

| Section | Id | Box: x0, z0, x1, z1 (m) | km² | Buildings | Fitted to | Issues |
|---|---|---|---|---|---|---|
| **Mehdipatnam and Masab Tank** | `mehdipatnam` | 5376, 3584, 8192, 6144 | 7.2 | 15,600 | Banjara Hills, Hussain Sagar, Langar Houz, Tappachabutra, Tolichowki | [19](https://github.com/Saimanish123/ride-hyderabad/issues/19), *spoken for* |
| **Mir Alam Tank, the zoo and Bahadurpura** | `attapur-zoo` | 3328, 8704, 8192, 11264 | 12.5 | 19,900 | Langar Houz, Tappachabutra | [76](https://github.com/Saimanish123/ride-hyderabad/issues/76), [80](https://github.com/Saimanish123/ride-hyderabad/issues/80) |
| **Secunderabad** | `secunderabad` | 11264, -1536, 13824, 1024 | 6.6 | 12,200 | Begumpet, Hussain Sagar | [22](https://github.com/Saimanish123/ride-hyderabad/issues/22), [61](https://github.com/Saimanish123/ride-hyderabad/issues/61) |
| **Kacheguda, Nallakunta and Barkatpura** | `amberpet` | 12032, 3584, 13824, 6912 | 6.0 | 13,700 | Himayatnagar | [70](https://github.com/Saimanish123/ride-hyderabad/issues/70) |

### Round 8

| Section | Id | Box: x0, z0, x1, z1 (m) | km² | Buildings | Fitted to | Issues |
|---|---|---|---|---|---|---|
| **Lakdikapul, Nampally and Basheer Bagh** | `lakdikapul` | 8192, 3584, 10240, 5120 | 3.1 | 4,200 | Banjara Hills, Himayatnagar, Hussain Sagar, Mehdipatnam | [29](https://github.com/Saimanish123/ride-hyderabad/issues/29), [28](https://github.com/Saimanish123/ride-hyderabad/issues/28) |
| **Charminar and the Old City** | `charminar` | 8192, 6912, 10496, 9472 | 5.9 | 16,500 | Mir Alam Tank | [25](https://github.com/Saimanish123/ride-hyderabad/issues/25), [78](https://github.com/Saimanish123/ride-hyderabad/issues/78) |
| **Musheerabad and Gandhi Nagar** | `musheerabad` | 11264, 1024, 12544, 3584 | 3.3 | 9,700 | Kacheguda, Himayatnagar, Hussain Sagar, Secunderabad | [69](https://github.com/Saimanish123/ride-hyderabad/issues/69) |
| **Osmania University and Tarnaka** | `osmania-university` | 13824, 512, 16896, 4608 | 12.6 | 19,100 | Kacheguda, Secunderabad | [35](https://github.com/Saimanish123/ride-hyderabad/issues/35) |
| **Malakpet and Saidabad** | `malakpet` | 12544, 6912, 14336, 9472 | 4.6 | 10,800 | Kacheguda | [74](https://github.com/Saimanish123/ride-hyderabad/issues/74) |

### Round 9

| Section | Id | Box: x0, z0, x1, z1 (m) | km² | Buildings | Fitted to | Issues |
|---|---|---|---|---|---|---|
| **Karwan and Sitarambagh** | `karwan` | 6656, 6144, 8192, 8704 | 3.9 | 10,500 | Mir Alam Tank, Charminar, Mehdipatnam, Tappachabutra | [78](https://github.com/Saimanish123/ride-hyderabad/issues/78) |
| **Falaknuma and Shah Ali Banda** | `falaknuma` | 8192, 9472, 10496, 12288 | 6.5 | 16,900 | Mir Alam Tank, Charminar | [76](https://github.com/Saimanish123/ride-hyderabad/issues/76) |
| **Santoshnagar and Champapet** | `santoshnagar` | 12544, 9472, 14848, 12288 | 6.5 | 10,800 | Malakpet | [75](https://github.com/Saimanish123/ride-hyderabad/issues/75) |
| **Ramnagar, Parsigutta and Warasiguda** | `ramnagar` | 12544, 1024, 13824, 3584 | 3.3 | 10,500 | Kacheguda, Musheerabad, Osmania University, Secunderabad | [69](https://github.com/Saimanish123/ride-hyderabad/issues/69) |
| **Amberpet** | `amberpet-east` | 13824, 4608, 15360, 6912 | 3.5 | 9,600 | Kacheguda, Malakpet, Osmania University | [70](https://github.com/Saimanish123/ride-hyderabad/issues/70) |

### Round 10

| Section | Id | Box: x0, z0, x1, z1 (m) | km² | Buildings | Fitted to | Issues |
|---|---|---|---|---|---|---|
| **Abids, Koti and Goshamahal** | `abids` | 8192, 5120, 12032, 6912 | 6.9 | 16,100 | Kacheguda, Charminar, Himayatnagar, Karwan, Lakdikapul, Mehdipatnam | [28](https://github.com/Saimanish123/ride-hyderabad/issues/28) |
| **Edi Bazaar and Gowlipura** | `edi-bazaar` | 10496, 9472, 12544, 12288 | 5.8 | 16,900 | Charminar, Falaknuma, Malakpet, Santoshnagar | [75](https://github.com/Saimanish123/ride-hyderabad/issues/75), [76](https://github.com/Saimanish123/ride-hyderabad/issues/76) |
| **Dilsukhnagar and Saroornagar** | `dilsukhnagar` | 14336, 6912, 16896, 9472 | 6.6 | 15,600 | Amberpet, Malakpet, Santoshnagar | [37](https://github.com/Saimanish123/ride-hyderabad/issues/37) |

### Round 11

| Section | Id | Box: x0, z0, x1, z1 (m) | km² | Buildings | Fitted to | Issues |
|---|---|---|---|---|---|---|
| **Yakutpura and Dabeerpura** | `yakutpura` | 10496, 6912, 12544, 9472 | 5.2 | 16,500 | Abids, Kacheguda, Charminar, Edi Bazaar, Falaknuma, Malakpet, Santoshnagar | [25](https://github.com/Saimanish123/ride-hyderabad/issues/25) |
| **Ramanthapur** | `ramanthapur` | 15360, 4608, 16896, 6912 | 3.5 | 9,500 | Amberpet, Dilsukhnagar, Osmania University | [70](https://github.com/Saimanish123/ride-hyderabad/issues/70), [36](https://github.com/Saimanish123/ride-hyderabad/issues/36) |

Kilometres of road and the box in latitude and longitude for the downloads stand in `pipeline/sections.json`. Some borders have odd figures (`-5300.076`) because Miyapur and Kondapur were measured in metres of their own.

## Not divided yet

The outer parts have issues in the original project but no box here, because nothing on the map touches them yet: Tellapur's west (48), Patancheru (50), Dundigal (53), Gajularamaram (54), Jeedimetla (55), Kompally (21), Medchal (59), Alwal (60), Trimulgherry (61), Shamirpet (62), Malkajgiri (63), Sainikpuri (64), Keesara (65), Nacharam (66), Uppal (36), Boduppal (67), Ghatkesar (68), Nagole (71), LB Nagar (38), Vanasthalipuram (72), Ramoji Film City (73), Meerpet (79), Chandrayangutta (77), Rajendranagar's south (80), Bandlaguda and Kismatpur (81), Gandipet (82), Shamshabad and the airport (83), Adibatla (84). To add one: give it a box on lines of 256 m where it touches nothing, the exact border of the neighbour where it does, a round, and run `tests/areas.test.ts`.
