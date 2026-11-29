import type { Metadata, Viewport } from 'next'
import '@fontsource/noto-serif-kr/600.css'
import './globals.css'
import Header from '@/components/Header'
import { Footer, JsonLd, MobileBar } from '@/components/ui'
import { site } from '@/lib/site'
import { clinicSchema, websiteSchema } from '@/lib/schema'
import { Analytics } from '@vercel/analytics/next'

const description =
  '대전 서구 관저동 이비인후과. 원내 수면다원검사, 원내 보청기센터, 고압산소치료, 어지럼증(기립경사검사), 돌발성 난청·이명 진료. 감기·비염·만성기침 일반 진료.'

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | 대전 관저동 이비인후과`,
    template: `%s | ${site.name}`,
  },
  description,
  applicationName: site.name,
  authors: [{ name: site.doctor.name }],
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: site.name,
    title: `${site.name} | 대전 관저동 이비인후과`,
    description,
    url: site.url,
  },
  robots: { index: true, follow: true, googleBot: { 'max-snippet': -1, 'max-image-preview': 'large' } },
  verification: {
    google: 'eOtQJBv1eSAcugsjUNxXMgV1HhObQsT8DZAkYQVhOvc',
    other: { 'naver-site-verification': '82326a63da1883b39331637f154bdd9fafc73358' },
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
  colorScheme: 'only light',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <JsonLd data={[websiteSchema(), clinicSchema()]} />
      </head>
      <body>
        <a className="skip" href="#main">본문 바로가기</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <MobileBar />
        {/* 방문 통계 (쿠키·개인정보 수집 없음) — Vercel 대시보드 Analytics 탭에서 확인 */}
        <Analytics />
      </body>
    </html>
  )
}
