export type EngineStatus = 'Dominant' | 'Active' | 'Emerging' | 'Independent' | 'Historical'

export interface BrowserEngineItem {
  id: string
  name: string
  maintainer: string
  status: EngineStatus
  year: string
  language: string
  jsEngine: string
  lineage: string
  description: string
  highlights: string[]
  notableBrowsers: string[]
  website: string
  accent: string
}

export interface BrowserItem {
  name: string
  engine: string
  description: string
  benefits: string[]
  specialFeatures: string
  website: string
  accent: string
}

export interface SearchEngineItem {
  name: string
  description: string
  benefits: string[]
  specialFeatures: string
  website: string
  accent: string
}

export const BROWSER_ENGINES_LIST: BrowserEngineItem[] = [
  {
    id: 'blink',
    name: 'Blink',
    maintainer: 'Google / Chromium Project',
    status: 'Dominant',
    year: '2013',
    language: 'C++',
    jsEngine: 'V8',
    lineage: 'Forked from WebKit (WebCore)',
    description:
      'The most widely used rendering engine on the modern web. Forked from WebKit by Google in 2013 to enable a multi-process architecture, faster release velocity, and deep integration with the V8 JavaScript engine.',
    highlights: [
      'Multi-process sandboxing & Site Isolation',
      'Fastest adoption of new Web APIs (WebGPU, WebAssembly, PWAs)',
      'Powers Electron, Tauri (Windows WebView2), and Android WebView',
    ],
    notableBrowsers: ['Chrome', 'Edge', 'Brave', 'Opera', 'Vivaldi', 'Arc', 'Ecosia'],
    website: 'https://www.chromium.org/blink/',
    accent: '#3B82F6',
  },
  {
    id: 'webkit',
    name: 'WebKit',
    maintainer: 'Apple & Open Source Contributors',
    status: 'Active',
    year: '2001',
    language: 'C++ / Objective-C++',
    jsEngine: 'JavaScriptCore (JSC)',
    lineage: 'Forked from KDE KHTML',
    description:
      "Apple's open-source browser engine powering Safari across macOS, iOS, and iPadOS, as well as Linux browsers like GNOME Web (Epiphany). Known for high battery efficiency, tight Apple Silicon optimization, and strong privacy defaults.",
    highlights: [
      'Industry-leading battery efficiency on Apple hardware',
      'Intelligent Tracking Prevention (ITP) built into the engine',
      'Clean, fast JavaScriptCore engine (also powers Bun runtime)',
    ],
    notableBrowsers: ['Safari', 'Orion', 'GNOME Web (Epiphany)', 'DuckDuckGo (macOS/iOS)'],
    website: 'https://webkit.org/',
    accent: '#0EA5E9',
  },
  {
    id: 'gecko',
    name: 'Gecko',
    maintainer: 'Mozilla',
    status: 'Active',
    year: '1998',
    language: 'C++ & Rust',
    jsEngine: 'SpiderMonkey',
    lineage: 'Original Netscape / Mozilla engine',
    description:
      'The primary independent alternative to Blink and WebKit on the modern web. Built by Mozilla, Gecko has progressively incorporated memory-safe Rust components from Servo—including the Stylo CSS engine and GPU-accelerated WebRender.',
    highlights: [
      'Crucial for preventing a single-engine web monoculture',
      'Hybrid C++ / Rust architecture (Stylo + WebRender)',
      'Deep privacy & anti-fingerprinting controls (used by Tor Browser)',
    ],
    notableBrowsers: ['Firefox', 'Tor Browser', 'Waterfox', 'Zen Browser', 'LibreWolf'],
    website: 'https://firefox-source-docs.mozilla.org/',
    accent: '#F97316',
  },
  {
    id: 'servo',
    name: 'Servo',
    maintainer: 'Linux Foundation Europe (originally Mozilla)',
    status: 'Emerging',
    year: '2012',
    language: 'Rust',
    jsEngine: 'SpiderMonkey',
    lineage: 'Built from scratch in Rust',
    description:
      'A next-generation, parallel, memory-safe browser engine written in Rust. Originally created by Mozilla Research, Servo pioneered parallel CSS styling and GPU rendering, and is now actively developed as an embeddable web engine.',
    highlights: [
      'Memory-safe by design via Rust ownership model',
      'Parallel layout and rendering pipeline across CPU cores',
      'Designed to be easily embedded into apps, XR, and IoT devices',
    ],
    notableBrowsers: ['Servo Shell', 'Embedded WebViews'],
    website: 'https://servo.org/',
    accent: '#10B981',
  },
  {
    id: 'libweb',
    name: 'LibWeb (Ladybird)',
    maintainer: 'Ladybird Browser Initiative',
    status: 'Emerging',
    year: '2022',
    language: 'C++ (transitioning with Swift)',
    jsEngine: 'LibJS',
    lineage: 'Built 100% from scratch (originated in SerenityOS)',
    description:
      'A truly independent browser engine built completely from scratch with zero code from Chromium, WebKit, or Gecko. Backed by a non-profit initiative, Ladybird aims to create a clean, standards-compliant fourth major browser engine.',
    highlights: [
      'Zero shared code with Blink, WebKit, or Gecko',
      'Includes its own JS engine (LibJS), WebAssembly, and graphics stack',
      'Funded by a non-profit with no ad-tech conflicts of interest',
    ],
    notableBrowsers: ['Ladybird'],
    website: 'https://ladybird.org/',
    accent: '#8B5CF6',
  },
  {
    id: 'goanna',
    name: 'Goanna',
    maintainer: 'Moonchild Productions',
    status: 'Independent',
    year: '2015',
    language: 'C++',
    jsEngine: 'SpiderMonkey (forked)',
    lineage: 'Forked from Mozilla Gecko',
    description:
      'An independent open-source fork of Gecko maintained for Pale Moon and Basilisk. Goanna focuses on classic desktop efficiency, low memory usage, and retaining support for traditional XUL-based browser extensions.',
    highlights: [
      'Preserves classic XUL extension architecture',
      'Lightweight footprint on older hardware',
      'Completely independent release cycle from Mozilla',
    ],
    notableBrowsers: ['Pale Moon', 'Basilisk'],
    website: 'https://www.palemoon.org/',
    accent: '#6366F1',
  },
  {
    id: 'netsurf',
    name: 'NetSurf',
    maintainer: 'NetSurf Developers',
    status: 'Independent',
    year: '2002',
    language: 'C',
    jsEngine: 'Duktape (limited)',
    lineage: 'Built from scratch in C',
    description:
      'A tiny, fast, open-source web engine written in pure C from scratch. Designed to run smoothly on low-memory systems, RISC OS, AmigaOS, Haiku, and embedded Linux devices where Chromium or Gecko cannot fit.',
    highlights: [
      'Runs in megabytes of RAM rather than gigabytes',
      'Fast HTML/CSS rendering with minimal dependencies',
      'Portable across retro, niche, and embedded operating systems',
    ],
    notableBrowsers: ['NetSurf'],
    website: 'https://www.netsurf-browser.org/',
    accent: '#14B8A6',
  },
  {
    id: 'khtml',
    name: 'KHTML',
    maintainer: 'KDE Project',
    status: 'Historical',
    year: '1998',
    language: 'C++',
    jsEngine: 'KJS',
    lineage: 'Original KDE Konqueror engine',
    description:
      'The historic open-source engine created for KDE’s Konqueror browser. Though discontinued in 2023, KHTML is the direct ancestor of both WebKit (forked by Apple) and Blink (forked by Google), making it the lineage behind most of today’s web.',
    highlights: [
      'Direct ancestor of WebKit and Blink',
      'Proved a clean, lightweight C++ engine could rival Gecko and Trident',
      'Passed Acid2 standards test early in web history',
    ],
    notableBrowsers: ['Konqueror (legacy)'],
    website: 'https://kde.org/',
    accent: '#64748B',
  },
  {
    id: 'presto',
    name: 'Presto',
    maintainer: 'Opera Software',
    status: 'Historical',
    year: '2003',
    language: 'C++',
    jsEngine: 'Carakan / Futhark',
    lineage: 'Proprietary Opera engine',
    description:
      'Opera’s famously fast, standards-pushing proprietary engine used from Opera 7 through Opera 12 (and Opera Mini servers). Retired in 2013 when Opera transitioned to Chromium/Blink.',
    highlights: [
      'Pioneered tabbed browsing, Speed Dial, and mobile compression',
      'Tiny binary size and blazing-fast page rendering for its era',
      'Strong early champion of CSS and SVG standards',
    ],
    notableBrowsers: ['Opera (v7–v12)', 'Nintendo DS / Wii Browser'],
    website: 'https://www.opera.com/',
    accent: '#EF4444',
  },
  {
    id: 'trident-edgehtml',
    name: 'Trident & EdgeHTML',
    maintainer: 'Microsoft',
    status: 'Historical',
    year: '1997 / 2015',
    language: 'C++',
    jsEngine: 'Chakra / JScript',
    lineage: 'Proprietary Microsoft engines',
    description:
      'Trident powered Internet Explorer from 1997 to 2015 and shaped the early web (including XMLHttpRequest / AJAX). Microsoft later forked it into EdgeHTML for classic Edge before adopting Blink/Chromium in 2020.',
    highlights: [
      'Trident introduced XMLHttpRequest, enabling modern AJAX web apps',
      'EdgeHTML stripped legacy IE quirks for modern standards',
      'Replaced by Chromium/Blink in Microsoft Edge (2020)',
    ],
    notableBrowsers: ['Internet Explorer', 'Microsoft Edge Legacy'],
    website: 'https://www.microsoft.com/edge',
    accent: '#94A3B8',
  },
]

export const WEB_BROWSERS_LIST: BrowserItem[] = [
  {
    name: 'Chrome',
    engine: 'Blink',
    description:
      'A fast, secure, and free web browser built by Google—the most widely used browser globally, known for speed, simplicity, and its massive extension ecosystem.',
    benefits: ['Unmatched Speed', 'Extensive Extension Library', 'Google Integration', 'Robust Security'],
    specialFeatures: 'Deep ecosystem integration and cross-device syncing.',
    website: 'https://www.google.com/chrome/',
    accent: '#3B82F6',
  },
  {
    name: 'Firefox',
    engine: 'Gecko',
    description:
      'Free and open-source browser by Mozilla known for strong user privacy, deep customization, and maintaining an independent rendering engine.',
    benefits: ['Open-Source', 'Strong Privacy Protection', 'Highly Customizable', 'Independent Engine (Gecko)'],
    specialFeatures: 'Enhanced Tracking Protection by default.',
    website: 'https://www.mozilla.org/firefox/',
    accent: '#F97316',
  },
  {
    name: 'Brave',
    engine: 'Blink',
    description:
      'Open-source Chromium-based browser that prioritizes privacy by automatically blocking ads and trackers out of the box.',
    benefits: ['Built-in Ad & Tracker Blocking', 'Faster Page Loads', 'Chromium Compatibility', 'Brave Rewards'],
    specialFeatures: 'Brave Shields for immediate privacy protection.',
    website: 'https://brave.com/',
    accent: '#FB923C',
  },
  {
    name: 'Vivaldi',
    engine: 'Blink',
    description:
      'Power-user browser created by a co-founder of Opera, offering unmatched customization, built-in mail/calendar, and advanced tab workflows.',
    benefits: ['Extreme Customization', 'Built-in Mail & Calendar', 'Advanced Tab Management', 'No Tracking'],
    specialFeatures: 'Two-level tab stacks and customizable split-screen views.',
    website: 'https://vivaldi.com/',
    accent: '#EF4444',
  },
  {
    name: 'Tor Browser',
    engine: 'Gecko',
    description:
      'Designed for anonymous browsing and defending against traffic analysis by routing connections through the volunteer Tor onion network.',
    benefits: ['Ultimate Anonymity', 'Bypasses Censorship', 'Anti-Fingerprinting', 'Onion Services Access'],
    specialFeatures: 'Multi-layered encryption through the Tor network.',
    website: 'https://www.torproject.org/',
    accent: '#8B5CF6',
  },
  {
    name: 'DuckDuckGo Browser',
    engine: 'WebKit / Blink (OS WebView)',
    description:
      'Privacy-focused browser for desktop and mobile featuring automatic tracker blocking, smarter encryption, and one-tap data clearing.',
    benefits: ['Fire Button Quick Clear', 'Automatic Tracker Blocking', 'Smarter Encryption', 'Email Protection'],
    specialFeatures: "The 'Fire Button' to burn all tabs and browsing data in one tap.",
    website: 'https://duckduckgo.com/app',
    accent: '#F59E0B',
  },
  {
    name: 'Waterfox',
    engine: 'Gecko',
    description:
      'Open-source Firefox-based browser focused on privacy, speed, zero telemetry, and broader extension compatibility.',
    benefits: ['No Telemetry', 'Legacy Add-on Support', 'Speed Optimized', 'Firefox-Compatible'],
    specialFeatures: 'Retains support for bootstrapped and legacy add-ons.',
    website: 'https://www.waterfox.net/',
    accent: '#0EA5E9',
  },
  {
    name: 'Pale Moon',
    engine: 'Goanna',
    description:
      'Open-source browser built on its own independent Goanna layout engine, emphasizing efficiency, customization, and a classic UI.',
    benefits: ['Independent Goanna Engine', 'Classic UI Interface', 'Legacy Extensions', 'No Telemetry'],
    specialFeatures: 'Fully independent, lightweight layout engine.',
    website: 'https://www.palemoon.org/',
    accent: '#6366F1',
  },
  {
    name: 'Ecosia',
    engine: 'Blink',
    description:
      'Sustainability-focused Chromium browser that blocks ads by default and uses search revenue to fund global reforestation.',
    benefits: ['Tree Planting per Search', 'Carbon-Negative Operations', 'Built-in Ad Blocker', 'Privacy Protection'],
    specialFeatures: 'Profits go directly to reforestation projects worldwide.',
    website: 'https://www.ecosia.org/',
    accent: '#10B981',
  },
  {
    name: 'Qwant',
    engine: 'Gecko / Blink',
    description:
      'European privacy-first search and browsing ecosystem enforcing strict GDPR compliance with zero user profiling.',
    benefits: ['No Tracking', 'European Privacy Standards', 'Neutral Search Results', 'Qwant Junior Filtering'],
    specialFeatures: 'Strict GDPR adherence and zero user profiling.',
    website: 'https://www.qwant.com/',
    accent: '#EC4899',
  },
  {
    name: 'Midori',
    engine: 'Gecko (formerly WebKit)',
    description:
      'Lightweight, fast, open-source browser designed to consume minimal system resources while respecting user privacy.',
    benefits: ['Lightweight & Fast', 'Low Resource Consumption', 'Privacy Respecting', 'Open Source'],
    specialFeatures: 'Efficient resource management for older or low-spec hardware.',
    website: 'https://astian.org/midori-browser/',
    accent: '#22C55E',
  },
  {
    name: 'Internet Explorer',
    engine: 'Trident (Historical)',
    description:
      'Retired legacy browser by Microsoft that once dominated the web and shaped early web standards before being replaced by Edge.',
    benefits: ['Historical Significance', 'Legacy Enterprise Support', 'Early Web Standards', 'Windows Integration'],
    specialFeatures: 'ActiveX controls for legacy enterprise applications.',
    website: 'https://support.microsoft.com/en-us/windows/internet-explorer-downloads-d49e1f0d-571c-9a7b-d97e-be248806d704',
    accent: '#64748B',
  },
]

export const SEARCH_ENGINES_LIST: SearchEngineItem[] = [
  {
    name: 'Kagi',
    description:
      'Premium, ad-free search engine prioritizing user privacy and high-signal results, with deep domain customization to boost or block sites.',
    benefits: ['Ad-Free Experience', 'High Privacy Standards', 'Domain Customization', 'High-Quality Sources'],
    specialFeatures: 'Lenses for topical searches and zero telemetry.',
    website: 'https://kagi.com/',
    accent: '#F59E0B',
  },
  {
    name: 'Google',
    description:
      'The dominant global search engine, known for massive index coverage, semantic understanding, local search, and rich knowledge panels.',
    benefits: ['Unmatched Index Size', 'Local & Semantic Search', 'Ecosystem Integration', 'Fast, Accurate Results'],
    specialFeatures: 'Knowledge Graph, Google Lens, and AI Overviews.',
    website: 'https://google.com/',
    accent: '#3B82F6',
  },
  {
    name: 'DuckDuckGo',
    description:
      'Privacy-focused search engine that avoids user tracking and filter bubbles while sourcing results from hundreds of indexes.',
    benefits: ['No Tracking', 'No Search History Kept', 'Escapes Filter Bubbles', 'Instant !bangs'],
    specialFeatures: '!bang shortcuts to search directly on thousands of sites.',
    website: 'https://duckduckgo.com/',
    accent: '#F97316',
  },
  {
    name: 'Bing',
    description:
      'Microsoft’s search engine featuring strong image/video search and deep generative AI integration via Copilot.',
    benefits: ['Strong Media Search', 'Copilot AI Integration', 'Microsoft Rewards', 'Windows Integration'],
    specialFeatures: 'Bing Copilot and visually rich search cards.',
    website: 'https://bing.com/',
    accent: '#0EA5E9',
  },
  {
    name: 'Yahoo',
    description:
      'One of the original web portals—now powered by Bing under the hood—combining search with finance, news, and sports.',
    benefits: ['Integrated Web Portal', 'Finance & News Links', 'Familiar Interface', 'Bing-Powered Search'],
    specialFeatures: 'Yahoo Finance integration and trending news.',
    website: 'https://yahoo.com/',
    accent: '#8B5CF6',
  },
  {
    name: 'Ask',
    description:
      'Originally launched as Ask Jeeves for natural-language Q&A, now operating as a general question-centric search directory.',
    benefits: ['Q&A Format', 'Curated Topic Pages', 'Simplified Interface', 'Alternative Web Discovery'],
    specialFeatures: 'Historical focus on natural-language questions.',
    website: 'https://ask.com/',
    accent: '#EF4444',
  },
]

