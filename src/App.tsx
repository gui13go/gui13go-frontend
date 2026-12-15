import { lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { StaticPage } from './pages/StaticPage'
import { DynamicItemPage } from './pages/DynamicItemPage'

// Lazy-loaded routes for optimal initial bundle size
const StatusPage = lazy(() =>
  import('./pages/StatusPage').then((m) => ({ default: m.StatusPage }))
)
const SearchPage = lazy(() =>
  import('./pages/SearchPage').then((m) => ({ default: m.SearchPage }))
)
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
)
const SwarmRoom = lazy(() =>
  import('./pages/SwarmRoom').then((m) => ({ default: m.SwarmRoom }))
)
const OpenWebUIPage = lazy(() =>
  import('./pages/OpenWebUIPage').then((m) => ({ default: m.OpenWebUIPage }))
)
const WhenAvailablePage = lazy(() =>
  import('./pages/WhenAvailablePage').then((m) => ({ default: m.WhenAvailablePage }))
)
const AIPromptsPage = lazy(() =>
  import('./pages/AIPromptsPage').then((m) => ({ default: m.AIPromptsPage }))
)
const AlgorithmsPage = lazy(() =>
  import('./pages/AlgorithmsPage').then((m) => ({ default: m.AlgorithmsPage }))
)
const AIToolsPage = lazy(() =>
  import('./pages/AIToolsPage').then((m) => ({ default: m.AIToolsPage }))
)
const WebsitesPage = lazy(() =>
  import('./pages/WebsitesPage').then((m) => ({ default: m.WebsitesPage }))
)
const LearningResourcesPage = lazy(() =>
  import('./pages/LearningResourcesPage').then((m) => ({ default: m.LearningResourcesPage }))
)
const GamesPage = lazy(() =>
  import('./pages/GamesPage').then((m) => ({ default: m.GamesPage }))
)
const TestsPage = lazy(() =>
  import('./pages/TestsPage').then((m) => ({ default: m.TestsPage }))
)
const BrowserEnginesPage = lazy(() =>
  import('./pages/BrowserEnginesPage').then((m) => ({ default: m.BrowserEnginesPage }))
)
const VideosPage = lazy(() =>
  import('./pages/VideosPage').then((m) => ({ default: m.VideosPage }))
)
const PhotosPage = lazy(() =>
  import('./pages/PhotosPage').then((m) => ({ default: m.PhotosPage }))
)
const MusicPage = lazy(() =>
  import('./pages/MusicPage').then((m) => ({ default: m.MusicPage }))
)

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route path="/" element={<Layout />}>
            {/* The Ultimate Portfolio Home Dashboard */}
            <Route index element={<HomePage />} />

            {/* Core Portfolio Sections */}
            <Route path="about" element={<StaticPage pageName="about" />} />
            <Route path="about/" element={<StaticPage pageName="about" />} />
            <Route path="agents" element={<StaticPage pageName="agents" />} />
            <Route path="agents/" element={<StaticPage pageName="agents" />} />
            <Route path="blogs" element={<StaticPage pageName="blogs" />} />
            <Route path="blogs/" element={<StaticPage pageName="blogs" />} />
            <Route path="publications" element={<StaticPage pageName="publications" />} />
            <Route path="publications/" element={<StaticPage pageName="publications" />} />
            <Route path="geolayers" element={<StaticPage pageName="geolayers" />} />
            <Route path="geolayers/" element={<StaticPage pageName="geolayers" />} />
            <Route path="gallery" element={<StaticPage pageName="gallery" />} />
            <Route path="gallery/" element={<StaticPage pageName="gallery" />} />
            <Route path="tools" element={<StaticPage pageName="tools" />} />
            <Route path="tools/" element={<StaticPage pageName="tools" />} />

            {/* Dedicated Interactive Full-Text Search & Taxonomy */}
            <Route path="search" element={<SearchPage />} />
            <Route path="search/" element={<SearchPage />} />
            <Route path="tags" element={<SearchPage />} />
            <Route path="tags/" element={<SearchPage />} />
            <Route path="tags/:tag" element={<SearchPage />} />
            <Route path="tags/:tag/" element={<SearchPage />} />

            {/* Versus Battles Gallery Sub-Routes */}
            <Route path="gallery/versus/:slug" element={<DynamicItemPage section="rendered_versus" />} />
            <Route path="gallery/versus/:slug/" element={<DynamicItemPage section="rendered_versus" />} />

            {/* Personalities Roleplay AI Chat Sub-Routes */}
            <Route path="gallery/personalities/:slug" element={<DynamicItemPage section="rendered_personalities" />} />
            <Route path="gallery/personalities/:slug/" element={<DynamicItemPage section="rendered_personalities" />} />

            {/* Timelines Gallery Sub-Routes */}
            <Route path="gallery/timelines/:slug" element={<DynamicItemPage section="rendered_timelines" />} />
            <Route path="gallery/timelines/:slug/" element={<DynamicItemPage section="rendered_timelines" />} />

            {/* Dedicated Agora Swarm Chamber */}
            <Route path="agents/agora" element={<SwarmRoom />} />
            <Route path="agents/agora/" element={<SwarmRoom />} />
            <Route path="agents/agora-swarm" element={<SwarmRoom />} />
            <Route path="agents/agora-swarm/" element={<SwarmRoom />} />

            {/* Dedicated Open WebUI Workspace Hub */}
            <Route path="tools/open-webui" element={<OpenWebUIPage />} />
            <Route path="tools/open-webui/" element={<OpenWebUIPage />} />
            <Route path="tools/openwebui" element={<OpenWebUIPage />} />
            <Route path="tools/openwebui/" element={<OpenWebUIPage />} />

            {/* Dedicated Meeting Availability Finder */}
            <Route path="tools/when-available" element={<WhenAvailablePage />} />
            <Route path="tools/when-available/" element={<WhenAvailablePage />} />

            {/* Dedicated AI Prompts Library */}
            <Route path="gallery/ai-prompts" element={<AIPromptsPage />} />
            <Route path="gallery/ai-prompts/" element={<AIPromptsPage />} />

            {/* Dedicated Algorithms Reference */}
            <Route path="gallery/algorithms" element={<AlgorithmsPage />} />
            <Route path="gallery/algorithms/" element={<AlgorithmsPage />} />

            {/* Dedicated AI Tools Directory */}
            <Route path="gallery/ai-tools" element={<AIToolsPage />} />
            <Route path="gallery/ai-tools/" element={<AIToolsPage />} />

            {/* Dedicated Websites Directory */}
            <Route path="gallery/websites" element={<WebsitesPage />} />
            <Route path="gallery/websites/" element={<WebsitesPage />} />

            {/* Dedicated Learning Resources Directory */}
            <Route path="gallery/learning-resources" element={<LearningResourcesPage />} />
            <Route path="gallery/learning-resources/" element={<LearningResourcesPage />} />

            {/* Dedicated Games Directory */}
            <Route path="gallery/games" element={<GamesPage />} />
            <Route path="gallery/games/" element={<GamesPage />} />

            {/* Dedicated Software Testing Guide */}
            <Route path="gallery/tests" element={<TestsPage />} />
            <Route path="gallery/tests/" element={<TestsPage />} />

            {/* Dedicated Browser Engines & Web Ecosystem */}
            <Route path="gallery/browser-engines" element={<BrowserEnginesPage />} />
            <Route path="gallery/browser-engines/" element={<BrowserEnginesPage />} />

            {/* Backend-Served Media Galleries */}
            <Route path="gallery/videos" element={<VideosPage />} />
            <Route path="gallery/videos/" element={<VideosPage />} />
            <Route path="gallery/photos" element={<PhotosPage />} />
            <Route path="gallery/photos/" element={<PhotosPage />} />
            <Route path="gallery/music" element={<MusicPage />} />
            <Route path="gallery/music/" element={<MusicPage />} />

            {/* Individual Interactive Items and Articles */}
            <Route path="agents/:slug" element={<DynamicItemPage section="rendered_agents" />} />
            <Route path="agents/:slug/" element={<DynamicItemPage section="rendered_agents" />} />
            <Route path="blogs/:slug" element={<DynamicItemPage section="rendered_blogs" />} />
            <Route path="blogs/:slug/" element={<DynamicItemPage section="rendered_blogs" />} />
            <Route path="tools/:slug" element={<DynamicItemPage section="rendered_tools" />} />
            <Route path="tools/:slug/" element={<DynamicItemPage section="rendered_tools" />} />
            <Route path="gallery/:slug" element={<DynamicItemPage section="rendered_gallery" />} />
            <Route path="gallery/:slug/" element={<DynamicItemPage section="rendered_gallery" />} />
            <Route path="geolayers/:slug" element={<DynamicItemPage section="rendered_geolayers" />} />
            <Route path="geolayers/:slug/" element={<DynamicItemPage section="rendered_geolayers" />} />
            <Route path="publications/:slug" element={<DynamicItemPage section="rendered_publications" />} />
            <Route path="publications/:slug/" element={<DynamicItemPage section="rendered_publications" />} />

            {/* Hardware Telemetry & Node Status */}
            <Route path="status" element={<StatusPage />} />
            <Route path="status/" element={<StatusPage />} />

            {/* 404 Fallback */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
