// The hud layout's meters in a terminal. A surface module, so it keeps its own frame clock and animates
// without the hooks module redrawing. It draws the pixels of the panel's SVG as square characters.
import type { ClientModule } from 'claude-code'

import { colorOf, pixelRows } from './meter'
import type { Meter } from './meter'

const FRAME_MS = 100

type Props = { meters: (Meter | string)[]; stacked: boolean }

const Meters: ClientModule<Props, number> = ({ meters, stacked }, surface) => {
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
    const color = colorOf(m)
    const percent = <Text color={color} bold>{`${m.percent}%`}</Text>
    const detail = m.detail === '' ? '' : `  ${m.detail}`
    const grid = pixelRows(m, now).map(runs => runs.map((run, k) => <Text key={`run${k}`} color={run.color}>{run.text}</Text>))
    // Stacked: the figures on a line of their own, for a window too narrow to hold them beside the pixels.
    if (stacked) {
      return (
        <Box key={`meter${i}`} flexDirection="column">
          <Text>
            <Text dimColor>{`${m.label} `}</Text>
            {percent}
            <Text dimColor>{detail}</Text>
          </Text>
          {grid.map((row, r) => <Text key={`row${r}`}>{row}</Text>)}
        </Box>
      )
    }
    const indent = ' '.repeat(m.label.length + 1)
    return (
      <Box key={`meter${i}`} flexDirection="column">
        {grid.map((row, r) => (
          <Text key={`row${r}`}>
            <Text dimColor>{r === 1 ? `${m.label} ` : indent}</Text>
            {row}
            {r === 1 && <Text> </Text>}
            {r === 1 && percent}
            {r === 1 && <Text dimColor>{detail}</Text>}
          </Text>
        ))}
      </Box>
    )
  }

  return (
    <Box flexDirection="row" flexWrap="wrap" columnGap={3}>
      {meters.map(meter)}
    </Box>
  )
}

export default Meters
