// Configuration helpers for API URLs and settings
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'https://ollama.guilhermeviegas.dev'
).replace(/\/$/, '')

export const OPEN_WEBUI_URL = (
  import.meta.env.VITE_OPEN_WEBUI_URL || 'https://openwebui.guilhermeviegas.dev'
).replace(/\/$/, '')

export const DEFAULT_MODEL = import.meta.env.VITE_DEFAULT_MODEL || 'gemma4:latest'
export const SITE_TITLE = import.meta.env.VITE_SITE_TITLE || 'Gui13go'
export const MEDIA_BASE_URL = (
  import.meta.env.VITE_MEDIA_BASE_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'https://ollama.guilhermeviegas.dev'
).replace(/\/+$/, '')
