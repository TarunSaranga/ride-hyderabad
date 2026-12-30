"""What is known of Manikonda's roads beyond OpenStreetMap. Ways are OpenStreetMap's numbers; `guess:` marks what nobody has measured."""

# Chitrapuri Colony stands on the slope between Khajaguda's hill and Manikonda Cheruvu: the open elevation model (Copernicus) falls 32 m over the 250 m from the villas (z 2450) to
# the lowest lane (z 2700), 13 in 100 on average and 15 in 100 in the middle. With the usual limit for lanes, 10.5 in 100, two rows of houses ended up five metres apart in height.
# guess: that the lanes run straight down the slope; there may be terraces with walls between them that the elevation model, one height every 30 m, cannot show.
CHITRAPURI = (822482401, 826118806, 826118807, 826118808, 901113773, 416318906,      # villas, from z 2451 to 2560
              1188562275, 1188562758, 1188562842, 1188562963, 1188563142, 1188563623, 1188563767, 1188563916, 1188564382, 1271935720,      # towers, z 2560 to 2635
              1188568087, 1188568088, 1188571850, 1188572108, 1188572200, 1188572354, 1271933760)      # lowest rows, z 2645 to 2700
WAYS = {w: dict(grade=.15) for w in CHITRAPURI}
