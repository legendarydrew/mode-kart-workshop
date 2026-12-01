import type { ReactElement } from 'react'
import type { ColorSelections } from './config'

export interface KartViewerProps {
  selections: ColorSelections
}

export default function KartViewer(props: KartViewerProps): ReactElement
