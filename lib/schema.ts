// 검색엔진·AI 검색이 읽는 구조화 데이터(schema.org JSON-LD)
import type { Center, Condition, Faq } from './content'
import { centers } from './content'
import { certs, hours, press, site, sleepCert } from './site'
import type { Column } from './columns'

const abs = (path: string) => new URL(path, site.url).toString()
export const clinicId = `${site.url}/#clinic`
export const doctorId = `${site.url}/#doctor`

export function clinicSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': ['MedicalClinic', 'Physician'],
    '@id': clinicId,
    name: site.legalName,
    alternateName: [site.name, site.nameEn],
    url: site.url,
    telephone: site.phone,
    image: abs(site.doctor.photo),
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      ...(site.address.postalCode && { postalCode: site.address.postalCode }),
      addressCountry: 'KR',
    },
    ...(site.address.geo && { geo: { '@type': 'GeoCoordinates', latitude: site.address.geo.lat, longitude: site.address.geo.lng } }),
    openingHoursSpecification: hours.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.dayCodes.map((d) => `https://schema.org/${d}`),
      opens: h.open,
      closes: h.close,
    })),
    medicalSpecialty: 'https://schema.org/Otolaryngologic',
    availableService: centers.map((c) => ({ '@type': 'MedicalTherapy', name: c.name, url: abs(`/${c.slug}/`) })),
    employee: { '@id': doctorId },
    ...((site.googleMap || site.naverMap) && { hasMap: site.googleMap || site.naverMap }),
    sameAs: [site.blog, site.youtube, site.naverPlace, site.googleMap].filter(Boolean),
  }
}

export function doctorSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Physician',
    '@id': doctorId,
    name: site.doctor.name,
    jobTitle: `${site.doctor.title}, ${site.doctor.specialty}`,
    medicalSpecialty: 'https://schema.org/Otolaryngologic',
    image: abs(site.doctor.photo),
    worksFor: { '@id': clinicId },
    affiliation: { '@type': 'CollegeOrUniversity', name: '고려대학교 의과대학', description: '외래교수 (2026.5~2028.4)' },
    alumniOf: site.doctor.alumniOf.map((n) => ({ '@type': 'CollegeOrUniversity', name: n })),
    memberOf: site.doctor.memberOf.map((n) => ({ '@type': 'MedicalOrganization', name: n })),
    hasCredential: [
      { '@type': 'EducationalOccupationalCredential', credentialCategory: '전문의 자격', name: '이비인후과 전문의', recognizedBy: { '@type': 'GovernmentOrganization', name: '보건복지부' } },
      { '@type': 'EducationalOccupationalCredential', credentialCategory: '학회 인증', name: '수면 전문의', recognizedBy: { '@type': 'MedicalOrganization', name: '대한수면연구학회' } },
      ...[...certs, sleepCert].map((c) => ({
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: '교육과정 수료',
        name: c.title,
        ...(c.issuer && { recognizedBy: { '@type': 'MedicalOrganization', name: c.issuer } }),
      })),
    ],
    subjectOf: press.map(pressSchema).filter(Boolean),
    url: abs('/about/doctor/'),
  }
}

// 유튜브 주소에서 영상 ID 꺼내기 (watch?v=, youtu.be/, shorts/, embed/)
function youtubeId(url: string) {
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/)
  return m?.[1]
}

// 언론 보도 한 건 → 기사(NewsArticle) 또는 영상(VideoObject).
// 구글은 VideoObject에 name·thumbnailUrl·uploadDate가 없으면 오류로 보므로,
// 필수값을 채울 수 없는 영상은 VideoObject로 내보내지 않습니다.
function pressSchema(p: (typeof press)[number]) {
  const publisher = { '@type': 'Organization', name: p.outlet }
  if (p.type !== 'video') return { '@type': 'NewsArticle', headline: p.title, name: p.title, url: p.url, publisher }
  const id = youtubeId(p.url)
  if (!id || !p.uploadDate) return null
  return {
    '@type': 'VideoObject',
    name: p.title,
    description: p.description || p.title,
    thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    uploadDate: p.uploadDate,
    embedUrl: `https://www.youtube.com/embed/${id}`,
    url: p.url,
    publisher,
  }
}

export function breadcrumbSchema(items: { label: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ label: '홈', href: '/' }, ...items].map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      item: abs(c.href),
    })),
  }
}

export function faqSchema(faqs: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

export function conditionPageSchema(c: Condition, center: Center, reviewed: string) {
  const url = abs(`/${center.slug}/${c.slug}/`)
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    '@id': url,
    url,
    name: `${c.name} | ${site.name}`,
    description: c.summary,
    inLanguage: 'ko',
    lastReviewed: reviewed,
    reviewedBy: { '@id': doctorId },
    author: { '@id': doctorId },
    publisher: { '@id': clinicId },
    audience: { '@type': 'MedicalAudience', audienceType: 'Patient' },
    about: {
      '@type': 'MedicalCondition',
      name: c.name,
      alternateName: c.alt,
      description: c.summary,
      ...(c.symptoms.length && {
        signOrSymptom: c.symptoms.map((s) => ({ '@type': 'MedicalSignOrSymptom', name: s })),
      }),
      ...(c.tests.length && { typicalTest: c.tests.map((t) => ({ '@type': 'MedicalTest', name: t })) }),
      possibleTreatment: c.treatment.map((t) => ({ '@type': 'MedicalTherapy', name: t.split(':')[0] })),
    },
  }
}

// 검색 결과와 AI가 '사이트 이름'으로 쓰는 값 (도메인 djkoreaent를 다른 이름으로 오해하지 않게)
export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    name: site.legalName,
    alternateName: site.name,
    url: `${site.url}/`,
    inLanguage: 'ko',
    publisher: { '@id': clinicId },
  }
}

export function columnSchema(col: Column) {
  const url = abs(`/column/${col.slug}/`)
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    '@id': url,
    url,
    headline: col.title,
    name: col.title,
    description: col.description,
    image: abs(col.cover.src),
    inLanguage: 'ko',
    datePublished: col.date,
    dateModified: col.reviewed,
    lastReviewed: col.reviewed,
    author: { '@id': doctorId },
    reviewedBy: { '@id': doctorId },
    publisher: { '@id': clinicId },
    isPartOf: { '@id': `${site.url}/#website` },
    audience: { '@type': 'MedicalAudience', audienceType: 'Patient' },
    about: { '@type': 'MedicalCondition', name: col.topic },
    abstract: col.summary.replace(/\*\*|==|\+\+/g, ''),
  }
}
