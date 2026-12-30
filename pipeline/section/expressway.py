"""The P. V. Narasimha Rao Expressway: 11.6 km of viaduct from Mehdipatnam to Aramghar, opened on 19 October 2009. Shared by every section it crosses; called from shape(), pins(), ground(), road_more() and deck_more() of a
section's facts.py (pipeline/langar-houz/facts.py shows how). Points are metres on the map, heights the game's (metres above sea less 560).

What was measured, all of it only looked at: 12 drives of Mapillary below it (June and July 2020, CC BY-SA 4.0) with the plates on the piers and the drives' clouds of 3D points; KartaView 9024217 on it (June 2024);
NASA's ICESat-2 on its deck on five passes. Details and how sure each number is: docs/research/areas/langar-houz.md."""
from geo import *
import numpy as np, shapely
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
from shapely import LineString, Point

NAME, RAMP, BELOW = 'P. V. Narasimha Rao Expressway', 'P. V. Narasimha Rao Expressway Ramp', 'Inner Ring Road'
HALF, WAY = 8.48, 7.78      # one half with its barrier and half the median: both together are 17 m wide in the clouds of points, +-.3 m; the width that the road gets for that (the deck adds .7 m of barriers)
BARRIER, MEDIAN = .42, .7

# Number on the plate, and where the pier stands. From the photos of June 2020 (every plate from 043 to 158 was read), +-4 m along the road; 095, 096, 135 and 150 to 161 are spaced evenly between read ones,
# but 043, 067, 104, 156 and 157 give way, by 2 to 3 m or a little more, to openings of the divider that OpenStreetMap has.
PIERS = [('038', 5282.7, 4691.5), ('039', 5252.2, 4674.3), ('040', 5219.8, 4664.5), ('041', 5184.1, 4666.4), ('042', 5151.1, 4680.4), ('043', 5121.2, 4708.8), ('044', 5106.2, 4739.7), ('44A', 5101.7, 4768.3),
         ('045', 5101.4, 4796.3), ('046', 5101.5, 4832.3), ('047', 5101.5, 4865.3), ('048', 5101.5, 4901.3), ('049', 5101.6, 4936.3), ('050', 5101.7, 4969.3), ('051', 5100.4, 5004.3), ('052', 5097.0, 5040.1),
         ('053', 5091.9, 5074.7), ('054', 5085.1, 5108.0), ('055', 5076.5, 5140.9), ('056', 5067.5, 5173.7), ('057', 5057.7, 5208.4), ('058', 5048.1, 5242.0), ('059', 5038.6, 5275.7), ('060', 5029.1, 5309.4),
         ('061', 5020.2, 5341.2), ('062', 5010.4, 5375.8), ('063', 5000.7, 5409.4), ('064', 4989.5, 5444.7), ('065', 4979.1, 5477.1), ('066', 4968.6, 5509.4), ('067', 4958.9, 5540.), ('068', 4949.4, 5577.7),
         ('069', 4944.5, 5613.4), ('070', 4942.5, 5651.3), ('071', 4942.0, 5682.3), ('072', 4941.5, 5715.3), ('073', 4940.9, 5749.3), ('074', 4940.4, 5786.3), ('075', 4939.8, 5825.3), ('076', 4939.2, 5866.3),
         ('077', 4938.6, 5904.3), ('078', 4938.1, 5938.3), ('079', 4937.6, 5972.3), ('080', 4937.1, 6004.3), ('081', 4936.6, 6036.3), ('082', 4936.1, 6068.3), ('083', 4935.6, 6102.3), ('084', 4935.1, 6138.3),
         ('085', 4934.5, 6176.2), ('086', 4934.0, 6212.2), ('087', 4933.5, 6245.2), ('088', 4933.0, 6281.2), ('089', 4932.4, 6314.2), ('090', 4931.8, 6347.2), ('091', 4931.2, 6381.2), ('092', 4930.6, 6415.2),
         ('093', 4930.0, 6451.2), ('094', 4929.4, 6485.2), ('095', 4928.8, 6523.2), ('096', 4928.1, 6561.2), ('097', 4927.4, 6599.2), ('098', 4926.9, 6630.2), ('099', 4926.4, 6661.2), ('100', 4925.7, 6697.2),
         ('101', 4925.1, 6735.2), ('102', 4924.4, 6773.2), ('103', 4923.8, 6809.2), ('104', 4923.2, 6842.2), ('105', 4922.5, 6877.1), ('106', 4921.8, 6911.1), ('107', 4921.1, 6946.1), ('108', 4920.3, 6983.1),
         ('109', 4918.1, 7018.0), ('110', 4914.4, 7051.9), ('111', 4908.8, 7089.4), ('112', 4905.1, 7127.2), ('113', 4903.0, 7162.2), ('114', 4901.5, 7196.1), ('115', 4901.3, 7230.1), ('116', 4902.9, 7266.1),
         ('117', 4906.6, 7304.9), ('118', 4909.3, 7335.8), ('119', 4912.0, 7367.7), ('120', 4913.4, 7400.7), ('121', 4914.7, 7436.6), ('122', 4914.3, 7466.6), ('123', 4913.2, 7498.6), ('124', 4911.5, 7531.6),
         ('125', 4908.4, 7568.4), ('126', 4904.5, 7604.2), ('127', 4900.0, 7640.9), ('128', 4894.1, 7676.5), ('129', 4887.3, 7706.7), ('130', 4881.3, 7737.1), ('131', 4874.8, 7770.5), ('132', 4868.3, 7803.9),
         ('133', 4862.6, 7835.4), ('134', 4855.9, 7870.7), ('135', 4848.8, 7910.1), ('136', 4841.7, 7952.5), ('137', 4836.3, 7985.1), ('138', 4830.7, 8018.6), ('139', 4824.7, 8054.1), ('140', 4819.6, 8084.7),
         ('141', 4813.8, 8119.2), ('142', 4808.4, 8151.7), ('143', 4802.3, 8188.2), ('144', 4796.7, 8221.8), ('145', 4790.6, 8258.2), ('146', 4784.4, 8294.7), ('147', 4778.5, 8330.2), ('148', 4772.2, 8367.7),
         ('149', 4766.0, 8405.2), ('150', 4760.0, 8440.7), ('151', 4753.9, 8476.2), ('152', 4745.6, 8510.2), ('153', 4732.0, 8542.4), ('154', 4713.1, 8571.7), ('155', 4689.3, 8597.3), ('156', 4659.6, 8622.3),
         ('157', 4633.8, 8643.0), ('158', 4608.1, 8663.9), ('159', 4581.4, 8686.5), ('160', 4555.4, 8710.0), ('161', 4530.1, 8734.1),
         # South of z 8740, for the section attapur-zoo: plates 159 to 264 read by a program on six drives of 13 June 2020, 5 to 12 times each (238 not at all); a ray from the camera through the plate meets the
         # line of the viaduct. Both directions together, then smoothed along the road; +-4 m. 162 to 164 and 238 are spaced evenly between read ones.
         ('162', 4509.7, 8754.1), ('163', 4488.8, 8774.7), ('164', 4466.8, 8796.4), ('165', 4443.3, 8819.6), ('166', 4417.6, 8844.9), ('167', 4389.6, 8872.6), ('168', 4362.2, 8899.6), ('169', 4334.7, 8926.3), ('170', 4308.9, 8951.3), ('171', 4283.9, 8975.4),
         ('172', 4259.3, 8999.2), ('173', 4233.3, 9024.3), ('174', 4206.4, 9050.3), ('175', 4177.9, 9077.8), ('176', 4150.7, 9104.3), ('177', 4124.9, 9129.9), ('178', 4101.5, 9152.9), ('179', 4079.0, 9174.5), ('180', 4055.7, 9196.2), ('181', 4031.2, 9217.9),
         ('182', 4005.5, 9240.5), ('183', 3979.0, 9263.7), ('184', 3951.7, 9287.5), ('185', 3924.2, 9311.5), ('186', 3897.1, 9335.3), ('187', 3868.7, 9360.1), ('188', 3841.7, 9383.7), ('189', 3816.6, 9405.7), ('190', 3790.0, 9429.0), ('191', 3763.3, 9453.3),
         ('192', 3738.2, 9479.0), ('193', 3714.2, 9509.0), ('194', 3693.3, 9541.7), ('195', 3675.8, 9576.8), ('196', 3661.6, 9613.4), ('197', 3649.6, 9649.6), ('198', 3638.4, 9684.5), ('199', 3628.2, 9716.3), ('200', 3617.3, 9750.2), ('201', 3606.7, 9783.3),
         ('202', 3596.7, 9814.6), ('203', 3587.0, 9844.7), ('204', 3577.6, 9873.9), ('205', 3570.9, 9895.1), ('206', 3562.1, 9922.3), ('207', 3551.4, 9955.8), ('208', 3540.9, 9988.5), ('209', 3531.3, 10018.3), ('210', 3521.1, 10050.1), ('211', 3510.3, 10084.1),
         ('212', 3500.3, 10117.7), ('213', 3493.1, 10150.9), ('214', 3490.3, 10185.3), ('215', 3493.2, 10219.3), ('216', 3502.6, 10254.0), ('217', 3518.1, 10288.7), ('218', 3540.1, 10323.2), ('219', 3564.1, 10355.8), ('220', 3587.1, 10386.8), ('221', 3609.6, 10416.8),
         ('222', 3630.2, 10442.2), ('223', 3651.1, 10463.4), ('224', 3676.9, 10482.9), ('225', 3707.5, 10499.3), ('226', 3741.4, 10512.9), ('227', 3776.3, 10525.4), ('228', 3811.3, 10536.7), ('229', 3846.8, 10545.9), ('230', 3880.9, 10553.5), ('231', 3912.9, 10560.3),
         ('232', 3944.3, 10567.1), ('233', 3976.7, 10574.0), ('234', 4009.7, 10581.0), ('235', 4042.4, 10588.0), ('236', 4073.7, 10594.7), ('237', 4104.9, 10601.4), ('238', 4136.1, 10608.1), ('239', 4167.6, 10614.8), ('240', 4199.3, 10622.0), ('241', 4232.7, 10631.8),
         ('242', 4268.2, 10647.7), ('243', 4298.8, 10669.4), ('244', 4326.4, 10698.9), ('245', 4348.5, 10730.7), ('246', 4368.1, 10762.1), ('247', 4386.4, 10792.5), ('248', 4404.4, 10824.2), ('249', 4420.9, 10855.4), ('250', 4437.1, 10887.0), ('251', 4452.6, 10917.3),
         ('252', 4467.9, 10946.7), ('253', 4484.1, 10977.3), ('254', 4501.2, 11009.3), ('255', 4518.4, 11041.5), ('256', 4533.8, 11070.3), ('257', 4549.5, 11099.8), ('258', 4566.2, 11131.1), ('259', 4582.9, 11163.6), ('260', 4598.8, 11199.2), ('261', 4610.3, 11233.5),
         ('262', 4617.5, 11264.3), ('263', 4622.0, 11294.3), ('264', 4624.9, 11326.8)]
# Frames over the carriageway that passes from one side of the expressway to the other at both ends of the bridges over the Musi: x of the eastern and the western leg
FRAMES = {}

# Road surface of the deck. Laser: from (5297, 4696) to (4933, 5925) at 16 places, (4899, 7135), (4796, 8222) to (4781, 8340), (4667, 8610); +-.2 m. guess: between them it keeps 8.2 to 11 m over the street, as the
# clouds of points show it (free height 5 to 7.5 m under the girder, 10 m over the bridge)
DECK = [(5326.0, 4716.2, -21.95), (5298.1, 4700.8, -22.4), (5179.2, 4667.6, -24.2), (5108.5, 4733.1, -25.7), (5101.5, 4832.3, -27.2), (5101.6, 4932.3, -28.7), (5097.9, 5032.2, -30.2), (5079.4, 5130.3, -31.7),
        (5052.5, 5226.6, -33.1), (5025.3, 5322.9, -34.35), (4997.8, 5419.0, -35.5), (4970.8, 5502.8, -36.65), (4944.7, 5611.4, -38.95), (4941.3, 5727.3, -41.3), (4940.5, 5775.3, -42.05), (4939.8, 5823.3, -42.75),
        (4938.9, 5883.3, -43.6), (4938.3, 5923.3, -43.9), (4937.0, 6011.3, -44.15), (4935.5, 6111.3, -44.4), (4934.0, 6211.2, -44.9), (4932.4, 6311.2, -45.5), (4930.7, 6411.2, -46.3), (4929.0, 6511.2, -47.1),
        (4927.2, 6611.2, -47.8), (4925.5, 6711.2, -48.2), (4923.8, 6811.2, -48.35), (4921.8, 6911.1, -48.25), (4918.6, 7011.1, -47.95), (4905.0, 7130.2, -47.7), (4901.3, 7230.1, -48.3), (4907.0, 7309.9, -49.0),
        (4913.8, 7409.7, -49.1), (4912.7, 7509.6, -48.1), (4903.9, 7609.2, -47.1), (4887.1, 7707.7, -46.4), (4868.0, 7805.8, -45.4), (4849.8, 7904.2, -43.7), (4833.3, 8002.8, -41.5), (4816.8, 8101.4, -39.6),
        (4797.7, 8215.8, -37.8), (4792.4, 8247.4, -37.0), (4783.1, 8302.6, -36.0), (4777.8, 8334.2, -35.0), (4767.3, 8397.3, -33.05), (4749.7, 8495.7, -30.0), (4703.4, 8583.2, -26.95), (4671.1, 8613.0, -25.6),
        (4627.5, 8648.1, -25.0), (4559.1, 8706.5, -24.8),
        # Laser south of z 8740: -32.0 by (3726, 9492) and (3727, 9504), -23.2 by (3585, 9852), -22.4 by (3587, 9864), -19.05 by (3510, 10086), -15.3 to -14.95 by (3642, 10440 to 10464), -15.6 by (3821, 10536), -27.9 by
        # (4440, 10884 to 10896); +-.2 m. guess: between them it keeps the free height of these places, 8.7 to 10.8 m over the street
        (4532.8, 8731.5, -24.47), (4497.1, 8766.5, -23.95), (4461.5, 8801.6, -23.46), (4425.9, 8836.7, -23.11), (4390.3, 8871.9, -22.95), (4354.7, 8906.9, -22.94), (4318.8, 8941.7, -23.03), (4282.8, 8976.5, -23.2),
        (4246.8, 9011.2, -23.44), (4210.9, 9045.9, -23.74), (4174.9, 9080.7, -24.13), (4139.2, 9115.7, -24.65), (4103.6, 9150.8, -25.33), (4067.5, 9185.3, -26.14), (4030.3, 9218.8, -27.06), (3992.7, 9251.7, -28.07),
        (3955.0, 9284.6, -29.15), (3917.4, 9317.5, -30.2), (3879.8, 9350.4, -31.1), (3842.1, 9383.4, -31.71), (3804.5, 9416.3, -32.03), (3767.2, 9449.6, -32.11), (3732.5, 9485.6, -32.04), (3702.9, 9525.8, -31.78),
        (3679.0, 9569.6, -31.14), (3660.6, 9616.1, -30.17), (3645.1, 9663.7, -28.91), (3629.8, 9711.3, -27.49), (3614.5, 9758.9, -26.01), (3599.3, 9806.5, -24.53), (3584.0, 9854.1, -23.02), (3568.7, 9901.7, -21.73),
        (3553.5, 9949.3, -20.88), (3538.2, 9996.9, -20.23), (3522.9, 10044.5, -19.61), (3507.7, 10092.2, -18.94), (3495.0, 10140.5, -18.2), (3490.4, 10190.2, -17.5), (3497.9, 10239.5, -16.88), (3516.5, 10285.8, -16.39),
        (3543.5, 10327.9, -16.02), (3573.2, 10368.1, -15.73), (3603.1, 10408.1, -15.47), (3634.5, 10447.0, -15.2), (3672.1, 10479.7, -14.87), (3716.3, 10503.1, -14.69), (3763.0, 10520.7, -14.85), (3810.5, 10536.4, -15.46),
        (3859.0, 10548.7, -16.52), (3907.8, 10559.3, -17.72), (3956.7, 10569.7, -18.77), (4005.6, 10580.2, -19.53), (4054.5, 10590.6, -20.0), (4103.4, 10601.1, -20.26), (4152.3, 10611.5, -20.48), (4201.1, 10622.4, -20.85),
        (4248.6, 10638.0, -21.56), (4291.5, 10663.4, -22.69), (4326.4, 10698.9, -24.1), (4354.6, 10740.2, -25.52), (4380.7, 10782.9, -26.69), (4405.5, 10826.3, -27.5), (4428.7, 10870.6, -27.86), (4451.5, 10915.1, -27.69),
        (4474.6, 10959.4, -27.03), (4498.1, 11003.5, -26.01), (4521.7, 11047.6, -24.86), (4545.2, 11091.7, -23.86), (4568.7, 11135.9, -23.25), (4591.0, 11180.6, -23.07), (4608.6, 11227.4, -23.15), (4619.6, 11276.1, -23.24),
        (4624.8, 11325.8, -23.15), (4627.8, 11375.8, -22.81), (4630.8, 11425.7, -22.23), (4633.7, 11475.6, -21.56), (4636.6, 11525.5, -20.95)]
# The street below, on the line of the piers. The radar map saw the deck: it lies up to 3.8 m too high here. Laser between the piers: -30.8 at the northern end, -45.3 to -47.0 by z 5440 to 5530, -51.4 to -52.7 by
# z 5830 to 5990, -57.9 at 6810, -58.5 at 7004, -45.4 to -47.6 by z 8190 to 8260, -42.35 at 8396. guess: between those the error of the radar map changes evenly
STREET = [(5364.4, 4726.9, -29.6), (5304.9, 4704.9, -30.6), (5238.3, 4668.6, -31.6), (5179.2, 4667.6, -32.9), (5136.1, 4692.0, -34.2), (5108.5, 4733.1, -35.6), (5101.4, 4782.3, -36.4), (5101.5, 4832.3, -37.0),
          (5101.5, 4882.3, -37.7), (5101.6, 4932.3, -38.4), (5101.4, 4982.3, -39.1), (5097.9, 5032.2, -39.9), (5090.7, 5081.6, -40.7), (5079.4, 5130.3, -41.6), (5066.1, 5178.5, -42.8), (5052.5, 5226.6, -43.9),
          (5038.9, 5274.8, -44.7), (5025.3, 5322.9, -45.2), (5011.8, 5371.0, -45.5), (4997.8, 5419.0, -45.7), (4982.5, 5466.6, -46.2), (4967.1, 5514.2, -46.9), (4952.9, 5562.1, -48.0), (4944.7, 5611.4, -49.1),
          (4942.3, 5661.3, -50.1), (4941.5, 5711.3, -50.9), (4940.8, 5761.3, -51.3), (4940.0, 5811.3, -51.6), (4939.2, 5861.3, -51.9), (4938.5, 5911.3, -52.1), (4937.7, 5961.3, -52.25), (4937.0, 6011.3, -52.45),
          (4936.3, 6061.3, -52.6), (4935.5, 6111.3, -52.85), (4934.8, 6161.2, -53.1), (4934.0, 6211.2, -53.45), (4933.3, 6261.2, -53.8), (4932.4, 6311.2, -54.2), (4931.6, 6361.2, -54.7), (4930.7, 6411.2, -55.3),
          (4929.8, 6461.2, -56.0), (4929.0, 6511.2, -56.7), (4928.1, 6561.2, -57.3), (4927.2, 6611.2, -57.7), (4926.4, 6661.2, -57.9), (4925.5, 6711.2, -57.95), (4924.6, 6761.2, -57.95), (4923.8, 6811.2, -57.95),
          (4922.8, 6861.1, -58.0), (4921.8, 6911.1, -58.1), (4920.8, 6961.1, -58.3), (4918.6, 7011.1, -58.6), (4913.1, 7060.7, -59.4), (4907.0, 7309.9, -60.4), (4911.4, 7359.7, -59.6), (4913.8, 7409.7, -58.5),
          (4914.4, 7459.6, -57.6), (4912.7, 7509.6, -56.85), (4909.2, 7559.5, -56.3), (4903.9, 7609.2, -56.0), (4897.1, 7658.7, -56.0), (4887.1, 7707.7, -56.0), (4877.5, 7756.8, -55.7), (4868.0, 7805.8, -55.1),
          (4859.0, 7855.0, -54.1), (4849.8, 7904.2, -52.9), (4841.6, 7953.5, -51.7), (4833.3, 8002.8, -50.5), (4825.1, 8052.1, -49.5), (4816.8, 8101.4, -48.6), (4808.5, 8150.7, -48.0), (4800.3, 8200.1, -47.6),
          (4793.7, 8239.5, -46.8), (4787.1, 8279.0, -46.4), (4780.5, 8318.4, -45.7), (4773.9, 8357.9, -44.3), (4767.3, 8397.3, -42.6), (4759.0, 8446.6, -40.6), (4749.7, 8495.7, -38.7), (4732.0, 8542.4, -37.4),
          (4703.4, 8583.2, -36.7), (4666.4, 8616.7, -36.4), (4627.5, 8648.1, -36.1), (4559.1, 8706.5, -35.9),
          # Laser beside the road south of z 8740: -41.5 by z 9450 to 9510, -33.5 by 9840, -24.65 by 10464, -26.2 by 10540, -37.9 by 10908; between them the radar map 45 m to both sides, less what it lies too high there
          (4532.8, 8731.5, -35.3), (4497.1, 8766.5, -34.4), (4461.5, 8801.6, -33.7), (4425.9, 8836.7, -33.3), (4390.3, 8871.9, -33.2), (4354.7, 8906.9, -33.2), (4318.8, 8941.7, -33.2), (4282.8, 8976.5, -33.3),
          (4246.8, 9011.2, -33.6), (4210.9, 9045.9, -33.8), (4174.9, 9080.7, -34.0), (4139.2, 9115.7, -34.4), (4103.6, 9150.8, -35.2), (4067.5, 9185.3, -36.0), (4030.3, 9218.8, -36.8), (3992.7, 9251.7, -37.7),
          (3955.0, 9284.6, -38.9), (3917.4, 9317.5, -40.1), (3879.8, 9350.4, -41.1), (3842.1, 9383.4, -41.7), (3804.5, 9416.3, -41.8), (3767.2, 9449.6, -41.6), (3732.5, 9485.6, -41.6), (3702.9, 9525.8, -41.5),
          (3679.0, 9569.6, -40.7), (3660.6, 9616.1, -39.5), (3645.1, 9663.7, -38.1), (3629.8, 9711.3, -36.4), (3614.5, 9758.9, -34.7), (3599.3, 9806.5, -33.2), (3584.0, 9854.1, -31.7), (3568.7, 9901.7, -30.6),
          (3553.5, 9949.3, -30.1), (3538.2, 9996.9, -29.9), (3522.9, 10044.5, -29.6), (3507.7, 10092.2, -28.9), (3495.0, 10140.5, -28.0), (3490.4, 10190.2, -27.2), (3497.9, 10239.5, -26.5), (3516.5, 10285.8, -25.9),
          (3543.5, 10327.9, -25.4), (3573.2, 10368.1, -25.1), (3603.1, 10408.1, -24.9), (3634.5, 10447.0, -24.6), (3672.1, 10479.7, -24.3), (3716.3, 10503.1, -24.2), (3763.0, 10520.7, -24.5), (3810.5, 10536.4, -25.6),
          (3859.0, 10548.7, -27.1), (3907.8, 10559.3, -28.5), (3956.7, 10569.7, -29.7), (4005.6, 10580.2, -30.3), (4054.5, 10590.6, -30.5), (4103.4, 10601.1, -30.5), (4152.3, 10611.5, -30.5), (4201.1, 10622.4, -30.4),
          (4248.6, 10638.0, -30.8), (4291.5, 10663.4, -32.1), (4326.4, 10698.9, -33.9), (4354.6, 10740.2, -35.6), (4380.7, 10782.9, -36.7), (4405.5, 10826.3, -37.4), (4428.7, 10870.6, -37.8), (4451.5, 10915.1, -37.6),
          (4474.6, 10959.4, -36.8), (4498.1, 11003.5, -35.6), (4521.7, 11047.6, -34.0), (4545.2, 11091.7, -32.6), (4568.7, 11135.9, -31.9), (4591.0, 11180.6, -32.1), (4608.6, 11227.4, -32.5), (4619.6, 11276.1, -32.8),
          (4624.8, 11325.8, -32.8), (4627.8, 11375.8, -32.5), (4630.8, 11425.7, -31.7), (4633.7, 11475.6, -30.8), (4636.6, 11525.5, -30.0)]

_A = {}
def axis():
    """Middle between both halves from north to south, off OpenStreetMap's two lines, smoothed over 20 m."""
    if 'l' in _A: return _A['l']
    E = {e['id']: way_xz(e) for e in load_osm('roads') if e['type'] == 'way' and e['tags'].get('name', '').startswith('P.V. Narasimha Rao') and e['tags'].get('highway') == 'motorway'}; key = lambda q: tuple(np.round(q, 1)); nxt = {key(p[0]): i for i, p in E.items()}; L = []
    for i in E:
        if any(key(p[-1]) == key(E[i][0]) for p in E.values()): continue
        c = [i]
        while (k := nxt.get(key(E[c[-1]][-1]))) and k not in c: c.append(k)
        L.append(LineString(np.concatenate([E[k] if n == 0 else E[k][1:] for n, k in enumerate(c)])))
    a, b = (l if l.coords[0][1] < l.coords[-1][1] else l.reverse() for l in sorted(L, key=lambda l: -l.length)[:2])
    p = shapely.get_coordinates(shapely.line_interpolate_point(a, np.arange(0, a.length, 4.))); q = shapely.get_coordinates(shapely.line_interpolate_point(b, shapely.line_locate_point(b, shapely.points(p))))
    _A['l'] = LineString(gaussian_filter1d((p + q) / 2, 5., axis=0, mode='nearest')); return _A['l']

def along(p): return shapely.line_locate_point(axis(), shapely.points(np.asarray(p, float)[..., :2]))

def frame(s):
    """Points on the axis and the unit vectors to its right (west, going south)."""
    l = axis(); s = np.atleast_1d(s); a, b = (shapely.get_coordinates(shapely.line_interpolate_point(l, np.clip(s + k, 0, l.length))) for k in (-1., 1.)); u = b - a; return shapely.get_coordinates(shapely.line_interpolate_point(l, s)), np.stack([-u[:, 1], u[:, 0]], 1) / np.hypot(*u.T)[:, None]

def _curve(P): P = [p for p in P if axis().distance(Point(p[:2])) < 9]; t = along([p[:2] for p in P]); k = np.r_[True, np.diff(t) > .5]; return PchipInterpolator(t[k], np.array([p[2] for p in P])[k], extrapolate=False)      # what the section's map does not reach is left out
def deck(s): f = _A.setdefault('deck', _curve(DECK)); return f(s)

def middle():
    """The median where it lies inside this section: [[x, z, height of the deck]], for POTS."""
    l = axis(); s = np.arange(0, l.length, 4.); p = shapely.get_coordinates(shapely.line_interpolate_point(l, s)); y = deck(s); k = np.isfinite(y) & (p[:, 0] > PX0) & (p[:, 0] < PX1) & (p[:, 1] > PZ0) & (p[:, 1] < PZ1); return [[*map(float, q), float(v)] for q, v in zip(p[k], y[k])]

def follow(E, pos, mine, moved):
    """Side roads and crossings after the roads `mine` were moved. `moved`: {node: (old place, new place)}; the first 30 m of a side road take up the difference."""
    for e in E:
        if e.get('given') or any(e is f for f in mine): continue
        for k, i in ((e['a'], 0), (e['b'], -1)):
            if k not in moved or np.hypot(*(d := moved[k][1] - moved[k][0])) < .05: continue
            q = shapely.get_coordinates(LineString(e['p']).segmentize(5.)); s = cum(q); s = s if i == 0 else s[-1] - s; t = np.clip(1 - s / min(30., max(s.max(), .1)), 0, 1); e['p'] = q + (t * t * (3 - 2 * t))[:, None] * d
    for k, (_, q) in moved.items(): pos[k] = q

def lay(E, pos, pick, side, table, c, what, most=9.):
    """Roads beside the axis get the distance from it that was seen. `side`: 1 = west of it, -1 = east; `table`: [(z of a point of the axis, metres from it, share 0 to 1)], in between evenly. Crossings and side roads follow."""
    l = axis(); zs = shapely.get_coordinates(shapely.line_interpolate_point(l, np.arange(0, l.length, 2.)))[:, 1]; at = [float(np.abs(zs - z).argmin() * 2.) for z, *_ in table]; moved, mine = {}, []
    fixed = {f[k] for f in E if f.get('given') for k in ('a', 'b')}      # crossings on the border belong to the neighbour: the shift begins behind them
    for e in E:
        if e.get('given') or not pick(e): continue
        q = shapely.get_coordinates(LineString(e['p']).segmentize(6.)); s = along(q); m, n = frame(s); v = ((q - m) * n).sum(1) * side; off, w = (np.interp(s, at, [r[k] for r in table]) for k in (1, 2)); w = w * w * (3 - 2 * w)
        for k, d in (('a', cum(q)), ('b', cum(q[::-1])[::-1])):
            if e[k] in fixed: w = w * np.clip(d / 45., 0, 1)
        if w.max() < .01 or np.abs(v - off)[w > .3].max(initial=0) > most or np.percentile(v, 25) < 0: continue
        g = q + n * side * ((off - v) * w)[:, None]; mine.append(e)
        for k, i in ((e['a'], 0), (e['b'], -1)): g[i] = moved.setdefault(k, (np.array(pos[k], float), g[i].copy()))[1]
        e['p'] = g
    follow(E, pos, mine, moved)
    c(what + ':', len(mine), 'pieces laid beside the axis of the expressway, crossings moved by up to', round(max((float(np.hypot(*(b - a))) for a, b in moved.values()), default=0), 1), 'm'); return mine

def halves(E, pos, c):
    """Both halves of the viaduct at their real distance: OpenStreetMap's lines lie 7 to 9 m apart."""
    for side in (1, -1): lay(E, pos, lambda e: e['name'] == NAME, side, [(-1e6, HALF / 2 + .01, 1), (1e6, HALF / 2 + .01, 1)], c, 'western half' if side > 0 else 'eastern half', 5.)

def pins(E, e, p, ramps={}):
    """Heights of the deck as laser and photos have them: (sample, share of the way to the next one, height, weight). `ramps`: {way: [(z, height)]}"""
    r = next((ramps[w] for w in e['ways'] if w in ramps), None)
    if e.get('name') != NAME and r is None: return []
    y = deck(along(p)) if r is None else np.interp(p[:, 1], *zip(*sorted(r)), left=np.nan, right=np.nan)
    return [(k, 0., float(y[k]), 2500.) for k in range(0, len(p) - 1, 3 if r is None else 2) if np.isfinite(y[k])]

def road_more(o):
    if o['name'] == NAME and o['bridge']: o['w'] = round(HALF - BARRIER - MEDIAN, 1)
    if o['name'] == RAMP and o['bridge']: o['w'] = round(o['w'] - .2, 1)

def deck_more(o):
    """Cross-section, piers with their numbers, colours. The half that goes south draws the piers."""
    if o['name'] not in (NAME, RAMP): return
    o.update(paint=1, pipe='red', lines='yellow')      # the common step gives all pieces that hang together one name: the ramps are the narrow ones
    o['name'] = NAME if o['w'] > HALF - .1 else RAMP
    if o['name'] == RAMP: return
    o.update(median=1, spine=1); p = np.array(o['pts'])[:, [0, 2]]
    if p[0][1] > p[-1][1]: return
    l = LineString(p); s = cum(p); L = []
    for n, x, z in PIERS:
        q = Point(x, z); t = l.project(q)
        if not .6 < t < l.length - .6 or l.distance(q) > 9: continue
        v = [round(float(t), 1), n]
        if n in FRAMES: a, b = (l.interpolate(t + k) for k in (-1, 1)); u = np.array([b.x - a.x, b.y - a.y]); u /= np.hypot(*u); m, r = frame(along([(x, z)])); v += [round(float((w - m[0, 0]) * r[0, 0]), 1) for w in FRAMES[n]]
        L.append(v)
    o['piers'] = sorted(L)


def plates():
    """Piers of this section with their plates for src/landmarks/pvnr-expressway: [number, x, z, compass direction of the way south, height of the road above it]. Frames of two columns carry none.

        HYD_AREA=<id> data/.venv/bin/python pipeline/section/expressway.py"""
    f = os.path.join(ROOT, 'src/landmarks/pvnr-expressway/piers.json'); T = json.load(open(f)) if os.path.exists(f) else {}; own('facts'); L = []
    for n, x, z in PIERS:
        if n in FRAMES or not (PX0 <= x < PX1 and PZ0 <= z < PZ1): continue
        s = along([(x, z)]); m, r = frame(s); y = float(deck(s)[0])
        if np.isfinite(y): L.append([n, round(float(m[0, 0]), 1), round(float(m[0, 1]), 1), round(float(np.degrees(np.arctan2(r[0, 1], r[0, 0]))) % 360, 1), round(y, 2)])
    T[AREA] = L; open(f, 'w').write('{\n' + ',\n'.join(f'{json.dumps(k)}: [\n ' + ',\n '.join(json.dumps(r) for r in v) + ']' for k, v in sorted(T.items())) + '\n}\n'); print(AREA, len(L), 'piers with a plate')


if __name__ == '__main__': plates()
