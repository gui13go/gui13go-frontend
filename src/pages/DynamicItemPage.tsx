import React, { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useRenderedContent } from '../hooks/useRenderedContent'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { ContentRenderer } from '../components/ContentRenderer'

interface DynamicItemProps {
  section:
    | 'rendered_agents'
    | 'rendered_blogs'
    | 'rendered_tools'
    | 'rendered_gallery'
    | 'rendered_geolayers'
    | 'rendered_publications'
    | 'rendered_versus'
    | 'rendered_personalities'
    | 'rendered_timelines'
}

const ALIASES: Record<string, string> = {
  'pomodoro-timer': 'pomodoro',
  'pomodoro-focus': 'pomodoro',
  'currency-charter': 'currency-chart',
  'egg-cooking': 'egg-cooking-timer',
  'egg-timer': 'egg-cooking-timer',
  'berlin-wall': 'berlin-wall-comparison',
  'ecosystems-world': 'ecosystems-of-the-world',
  'usa-nuked-greenland-1968': 'usa-dropped-nukes-on-greenland',
  'usa-nuked-spain-1966': 'usa-dropped-nukes-on-spain',
  'reveolution-os-review': 'revolution-os-review',
  'turing-test': 'turing-eva-test',
  'eva-test': 'turing-eva-test',
  'turing-eva': 'turing-eva-test',
  'sren-kierkegaard': 's-ren-kierkegaard',
  'soren-kierkegaard': 's-ren-kierkegaard',
  'lech-walesa': 'lech-wa-esa',
  'lech-waesa': 'lech-wa-esa',
  'revolution-os-timeline': 'revolution-os',
  'world-war-i': 'world-war-I',
  'ww1': 'world-war-I',
  'wwi': 'world-war-I',
  'world-war-ii': 'world-war-II',
  'ww2': 'world-war-II',
  'wwii': 'world-war-II',
  'us-foreign-interventions': 'usa-foreign-interventions',
  'us-interventions': 'usa-foreign-interventions',
  'american-wars': 'usa-foreign-interventions',
  'us-history': 'usa-history',
  'american-history': 'usa-history',
  'nato': 'north-atlantic-treaty-organization',
  'renaissance': 'renaissance-history',
  'history-of-chocolate': 'chocolate-history',
  'history-of-coffee': 'coffee-history',
  'history-of-wine': 'wine-history',
  'history-of-beer': 'beer-history',
  'ai': 'artificial-intelligence',
  'ai-history': 'artificial-intelligence',
  'artificial-intelligence-history': 'artificial-intelligence',
  'ml': 'machine-learning',
  'ml-history': 'machine-learning',
  'machine-learning-history': 'machine-learning',
  'j4ck3s0n': 'j4ck3s0n-the-hacker',
  'j4ck3s0n-hacker': 'j4ck3s0n-the-hacker',
  'jack-the-hacker': 'j4ck3s0n-the-hacker',
  'jack': 'j4ck3s0n-the-hacker',
  'j4ck': 'j4ck3s0n-the-hacker',
  'robots': 'humanoids',
  'robot': 'humanoids',
  'humanoid': 'humanoids',
  'humanoid-robots': 'humanoids',
  // Merged duplicate personality slugs
  'siddhartha-gautama': 'gautama-buddha',
  'st-augustine': 'augustine-of-hippo',
  'jalal-ad-din-ar-rumi': 'rumi-jalal-al-din-rumi',
  'rumi': 'rumi-jalal-al-din-rumi',
  'ibn-battutah': 'ibn-battuta',
  'chu-yuan-chang': 'zhu-yuanzhang-hongwu-emperor',
  'tamerlane': 'timur-tamerlane',
  'christine-de-pisan': 'christine-de-pizan',
  'henry-the-navigator': 'infante-dom-henrique-henry-the-navigator',
  'saint-teresa-of-avila': 'teresa-of-avila',
  'toussaint-louvreture': 'toussaint-louverture',
  'w-e-b-dubois': 'william-edward-burghardt-du-bois',
  'khalil-gibran': 'kahlil-gibran',
  't-s-elliot': 't-s-eliot',
  'ludwig-wittenstein': 'ludwig-wittgenstein',
  'sergey-korolyov': 'sergei-korolev',
  'eva-peron-evita': 'eva-peron',
  'ernesto-che-guevera': 'che-guevara',
  'pele': 'pele-edson-arantes-do-nascimento',
  'stephen-wozniak': 'steve-wozniak',
  'mary-stuart': 'mary-queen-of-scots',
  'saint-john-the-baptist': 'john-the-baptist',
}

export const DynamicItemPage: React.FC<DynamicItemProps> = ({ section }) => {
  const { slug } = useParams<{ slug: string }>()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [section, slug])

  const resolvedSlug = slug ? ALIASES[slug] || slug : ''
  const contentUrl = resolvedSlug ? `/${section}/${resolvedSlug}.html` : null

  const { data, isLoading, isError, error } = useRenderedContent(contentUrl)

  useDocumentMeta({
    title: data?.title,
    description: data?.description,
    image: data?.image,
  })

  return (
    <ContentRenderer
      htmlContent={data?.htmlContent || ''}
      loading={isLoading}
      error={isError || !slug}
      errorMessage={error?.message || `The requested article or item (${slug}) could not be loaded.`}
    />
  )
}
