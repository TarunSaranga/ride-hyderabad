// What other systems may ask of the weather. Import this, not index.ts.
import type { Season } from './climate'
import { sky, type Kind } from './plan'
export const weather = {
  /** false while a test, a picture or an address with its own weather holds the sky */ on: false,
  kind: 'live' as Kind, season: 'now' as Season, /** what it is now, eased */ now: sky(),
  /** 0..11, the month whose weather it is */ month: 0,
  /** a job makes its own rain and gives the sky back afterwards */ job: false,
  /** at once, for the menu */ choose: (_kind: Kind, _season: Season) => {}, /** the sky is somebody else's from now on */ hold: () => {},
}
