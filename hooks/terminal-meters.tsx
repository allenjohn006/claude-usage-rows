// The hud layout's meters in a terminal, one line tall. A surface module, so it keeps its own frame clock
// and animates without the hooks module redrawing.
import type { ClientModule } from 'claude-code'

import { blockColors, colorOf } from './meter'
import type { Meter } from './meter'

const FRAME_MS = 100
/** A square ruled into 3 by 3: one character shows a whole block of the panel's pixels. */
const BLOCK = '▦'

type Props = { meters: (Meter | string)[] }

const Meters: ClientModule<Props, number> = ({ meters }, surface) => {
  const { Box, Text } = surface.elements
  if (surface.state === undefined) {
    let ms = 0
    surface.every(FRAME_MS, () => {
      // Nobody is looking at an unfocused window: leave the frame as it is.
      if (!surface.isWindowFocused || surface.isMotionReduced) return
      ms += FRAME_MS
      surface.setState(ms)
    })
    surface.setState(0)
  }
  const now = surface.isMotionReduced ? null : (surface.state ?? 0)

  const meter = (m: Meter | string, i: number) => {
    if (typeof m === 'string') return <Text key={`meter${i}`} dimColor>{m}</Text>
    return (
      <Text key={`meter${i}`}>
        <Text dimColor>{`${m.label} `}</Text>
        {blockColors(m, now).map((color, k) => <Text key={`block${k}`} color={color}>{BLOCK}</Text>)}
        <Text color={colorOf(m)} bold>{` ${m.percent}%`}</Text>
        {m.detail !== '' && <Text dimColor>{`  ${m.detail}`}</Text>}
      </Text>
    )
  }

  return (
    <Box flexDirection="row" flexWrap="wrap" columnGap={3}>
      {meters.map(meter)}
    </Box>
  )
}

export default Meters
