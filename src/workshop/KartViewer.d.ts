import type { ReactElement } from 'react'
import type { ColorSelections, GroupViewAngle } from './config'

export interface KartViewerProps {
  selections: ColorSelections
  viewAngle: GroupViewAngle | null
  onViewAngleChange(viewAngle: GroupViewAngle): void
}

export default function KartViewer(props: KartViewerProps): ReactElement
