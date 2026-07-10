import { ImageResponse } from 'next/og'
import { portfolioMetadata } from '@/lib/site-content'

export const alt = 'Brandon Bartlett — Field Operations & Systems Builder'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          backgroundColor: '#ebe8e3',
          color: '#202124',
          fontFamily: 'monospace',
        }}
      >
        <div
          style={{
            width: 96,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '42px 0',
            borderRight: '2px solid #bdb9b1',
          }}
        >
          <div style={{ fontSize: 24, fontWeight: 700 }}>BB</div>
          <div style={{ fontSize: 18, color: '#626264' }}>F0—F4</div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>BB</div>
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            padding: '54px 62px 58px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingBottom: 28,
              borderBottom: '2px solid #bdb9b1',
              color: '#626264',
              fontSize: 18,
              letterSpacing: 3,
            }}
          >
            <div>PROJECTION: ISOMETRIC 30°</div>
            <div>DWG NO. IS-2026-001</div>
          </div>

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              borderBottom: '2px solid #bdb9b1',
            }}
          >
            <div
              style={{
                fontFamily: 'sans-serif',
                fontSize: 68,
                fontWeight: 800,
                letterSpacing: -3,
              }}
            >
              BRANDON BARTLETT
            </div>
            <div
              style={{
                marginTop: 24,
                fontSize: 25,
                letterSpacing: 4,
                color: '#626264',
              }}
            >
              FIELD OPERATIONS • SYSTEMS BUILDER
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingTop: 28,
              color: '#626264',
              fontSize: 18,
              letterSpacing: 2,
            }}
          >
            <div>OPERATIONS / SYSTEMS / EXPERIMENTS</div>
            <div>{new URL(portfolioMetadata.siteUrl).hostname}</div>
          </div>
        </div>
      </div>
    ),
    size,
  )
}
