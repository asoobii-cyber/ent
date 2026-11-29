import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Center, Faq, Motif as MotifKind } from '@/lib/content'
import { centers } from '@/lib/content'
import { type Cert, hours, hoursFootnote, site } from '@/lib/site'
import { columns } from '@/lib/columns'

export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

export type Crumb = { label: string; href: string }

export function PageHero({
  crumbs,
  title,
  lead,
  motif,
  image,
  children,
}: {
  crumbs: Crumb[]
  title: string
  lead?: string
  motif?: MotifKind
  image?: string
  children?: ReactNode
}) {
  return (
    <section className={`phero${image ? ' phero-has-img' : ''}`}>
      <div className="wrap phero-inner">
        <div className="phero-text">
          <nav aria-label="현재 위치" className="crumbs">
            <ol>
              <li>
                <Link href="/">홈</Link>
              </li>
              {crumbs.map((c, i) => (
                <li key={c.href}>
                  {i === crumbs.length - 1 ? <span aria-current="page">{c.label}</span> : <Link href={c.href}>{c.label}</Link>}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="phero-title">{title}</h1>
          {lead && <p className="phero-lead"><Lines text={lead} /></p>}
          {children}
        </div>
        {image && (
          <figure className="arch phero-img">
            <img src={image} alt="" />
          </figure>
        )}
      </div>
    </section>
  )
}

export function FaqList({ faqs, headingId = 'faq' }: { faqs: Faq[]; headingId?: string }) {
  return (
    <div className="faq">
      {faqs.map((f, i) => (
        <details key={i} className="faq-item" id={`${headingId}-${i + 1}`}>
          <summary>
            <span className="faq-q">{f.q}</span>
          </summary>
          <p className="faq-a"><Lines text={f.a} /></p>
        </details>
      ))}
    </div>
  )
}

export function BookingBox({ center }: { center: Center }) {
  const { mode, text } = center.booking
  return (
    <aside className="book" aria-label="예약 방법">
      <p className="book-title">
        {mode === 'naver' ? '초진은 네이버예약으로 받습니다' : mode === 'phone' ? '증상에 따라 바로 오시거나 전화로 예약하세요' : '예약 없이 오시면 됩니다'}
      </p>
      <p className="book-text"><Lines text={text} /></p>
      <div className="book-actions">
        {mode === 'naver' && site.naverBooking && (
          <a className="btn btn-solid" href={site.naverBooking} target="_blank" rel="noopener noreferrer">
            네이버예약 하기
          </a>
        )}
        <a className={`btn ${mode === 'naver' && site.naverBooking ? 'btn-ghost' : 'btn-solid'}`} href={`tel:${site.phone}`}>
          전화 {site.phone}
        </a>
        <Link className="btn btn-ghost" href="/guide/#hours">
          진료시간 보기
        </Link>
      </div>
    </aside>
  )
}

export function HoursTable({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`hours${compact ? ' hours-compact' : ''}`}>
      <table>
        <caption className="sr-only">요일별 진료시간</caption>
        <tbody>
          {hours.map((h) => (
            <tr key={h.days}>
              <th scope="row">{h.days}</th>
              <td>
                <span className="hours-time">
                  {h.open} – {h.close}
                </span>
                {(h.breaks.length > 0 || h.note) && (
                  <span className="hours-sub">{[...h.breaks, h.note].filter(Boolean).join(', ')}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!compact && <p className="hours-foot">{hoursFootnote}</p>}
    </div>
  )
}

export function Footer() {
  return (
    <footer className="ft">
      <div className="wrap ft-grid">
        <div>
          <img className="ft-logo" src="/images/logo-h.png" alt={site.legalName} width={181} height={52} />
          <p className="ft-open">{site.openDateLabel} 개원</p>
          <address className="ft-addr">
            {site.address.full}
            <br />
            대표전화 <a href={`tel:${site.phone}`}>{site.phone}</a>
          </address>
          <div className="sns">
            {site.naverPlace && (
              <a href={site.naverPlace} target="_blank" rel="noopener noreferrer">네이버 플레이스</a>
            )}
            <a href={site.blog} target="_blank" rel="noopener noreferrer">네이버 블로그</a>
            <a href={site.youtube} target="_blank" rel="noopener noreferrer">유튜브</a>
            {site.kakao && (
              <a href={site.kakao} target="_blank" rel="noopener noreferrer">카카오톡 채널</a>
            )}
          </div>
        </div>
        <div>
          <p className="ft-h">진료시간</p>
          <HoursTable compact />
        </div>
        <div>
          <p className="ft-h">진료 안내</p>
          <ul className="ft-links">
            {centers.map((c) => (
              <li key={c.slug}>
                <Link href={`/${c.slug}/`}>{c.name}</Link>
              </li>
            ))}
            <li>
              <Link href="/faq/">자주 묻는 질문</Link>
            </li>
            {columns.length > 0 && (
              <li>
                <Link href="/column/">건강 칼럼</Link>
              </li>
            )}
            <li>
              <a href={site.blog} target="_blank" rel="noopener noreferrer">네이버 블로그</a>
            </li>
            <li>
              <a href={site.youtube} target="_blank" rel="noopener noreferrer">진료 영상 (유튜브)</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="wrap ft-legal">
        <p>
          {site.legalName} · 대표원장 {site.doctor.name}
        </p>
        <p>이 사이트의 의료 정보는 일반적인 안내이며, 진단과 치료는 진찰을 통해 개인별로 결정됩니다.</p>
      </div>
    </footer>
  )
}

export function MobileBar() {
  return (
    <nav className={`mbar${site.naverBooking ? '' : ' mbar-call'}`} aria-label="빠른 연결" style={{ gridTemplateColumns: `repeat(${2 + (site.naverBooking ? 1 : 0) + (site.kakao ? 1 : 0) + 1}, 1fr)` }}>
      <a href={`tel:${site.phone}`}>전화</a>
      {site.naverBooking && (
        <a href={site.naverBooking} target="_blank" rel="noopener noreferrer">네이버예약</a>
      )}
      {site.kakao && (
        <a href={site.kakao} target="_blank" rel="noopener noreferrer">카카오톡</a>
      )}
      <Link href="/faq/">자주 묻는 질문</Link>
      <Link href="/guide/#location">오시는 길</Link>
    </nav>
  )
}

export function Reviewed({ date }: { date: string }) {
  return (
    <p className="reviewed">
      작성·검수 {site.doctor.name} ({site.doctor.specialty}) · 최종 검수 {date.replace(/-/g, '.')}
    </p>
  )
}

export function CertCallout({ items }: { items: Cert[] }) {
  if (!items.length) return null
  return (
    <aside className="certcall" aria-label="원장 학회 전문 과정 수료">
      {items.map((c) => (
        <div key={c.title} className="certcall-item">
          <Link href="/about/doctor/#certs" className="certcall-img">
            <img src={c.image} alt={`${c.issuer} ${c.title}패 — ${site.doctor.name} 원장`} loading="lazy" />
          </Link>
          <div>
            <p className="certcall-kicker">
              {c.issuer} · {c.year}
            </p>
            <p className="certcall-title">{c.title}</p>
            <p className="certcall-text"><Lines text={c.blurb} /></p>
          </div>
        </div>
      ))}
    </aside>
  )
}

// 문장마다 줄을 내려 읽기 쉽게 (텍스트는 그대로)
export function Lines({ text }: { text: string }) {
  const parts = text.split(/(?<=[.?!])\s+/).filter(Boolean)
  if (parts.length < 2) return <>{text}</>
  return (
    <>
      {parts.map((t, i) => (
        <span key={i} className="ln">
          {t}
        </span>
      ))}
    </>
  )
}

// 요약 답변: 문장마다 줄을 나누고, 진료시간 문장은 칩으로 강조 (텍스트는 그대로라 검색·AI 인용에 영향 없음)
const HOURS_RE = /(밤 ?9시|진료시간|토요일|일요일|공휴일|점심시간)/
export function Answer({ text }: { text: string }) {
  const parts = text.split(/(?<=[.?!])\s+/).filter(Boolean)
  if (parts.length < 2) return <p className="answer">{text}</p>
  return (
    <div className="answer answer-lines">
      {parts.map((t, i) =>
        HOURS_RE.test(t) && i > 0 ? (
          <p key={i} className="answer-hours">
            {t}
          </p>
        ) : (
          <p key={i} className={i === 0 ? 'answer-lead' : undefined}>
            {t}
          </p>
        ),
      )}
    </div>
  )
}
