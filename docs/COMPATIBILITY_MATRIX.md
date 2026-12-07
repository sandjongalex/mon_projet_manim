# P01.01 — Compatibility matrix
All installed versions on Windows: NOT_RUN. Candidates are not lockfile selections.

| Tool | Candidate / requirement | Validation |
|---|---|---|
| Windows | Supported Windows x64 | OS, architecture, disk, RAM |
| PowerShell | Windows PowerShell 5.1 or 7 | Parse and run doctor |
| Git | Supported Git for Windows | Worktree, remote, EOL |
| Python | 3.12 x64 candidate; Manim 0.22.1 requires >=3.11 | Interpreter, pip, dependency wheels |
| uv | Supported stable release | uv --version |
| Node.js | 24 LTS candidate | Node/npm, package engines |
| npm | Bundled compatible release | npm --version |
| FFmpeg / FFprobe | Matching supported build | H.264/AAC, PCM WAV, PNG, MOV, WebM, ProRes alpha, VP9 alpha, loudnorm |
| Manim CE | 0.22.1 candidate | Cairo/Pango dependencies, square render |
| Edge-TTS | Compatible stable version to lock later | French audio and WordBoundary, network |
| Remotion | Stable release to select and lock | Node engines, renderer and browser |
| React / TypeScript | Versions matching selected Remotion peer requirements | npm dependency resolution and build |
| Browser | Remotion-supported Chrome Headless Shell | Actual executable and render test |
| Fonts | Segoe UI/Arial or redistributable alternatives, accents | Local font enumeration and text render |
| LaTeX | Optional | Only needed for TeX scenes |

Manim 0.22.1 PyPI metadata confirms Python >=3.11 and MIT. Node 24 LTS is a candidate, not a tested combination. Remotion docs list Node >=16 but use supported LTS rather than obsolete minimum; confirm chosen release package engines. No exact React/TS/Remotion versions selected yet. Browser may be downloaded by Remotion later, not by audit.

## External media and legal risks
| Service | Capability | Prerequisite |
|---|---|---|
| Pexels | Photos and videos | API key, API rules |
| Unsplash | Photos via public API | Developer app/access key; API attribution, hotlink and download tracking rules |
| Pixabay | Images and videos | API key and content/API terms |
| Wikimedia Commons | Images, audio, video | Public API, descriptive User-Agent, file-specific license and attribution |

No credentials or media downloaded. Network access from PC unknown. Remotion offers free commercial use for eligible individuals/small companies; verify actual organization and selected version terms, not assumed eligible. Edge-TTS library access to Microsoft's online service is not proof of commercial voice-output rights; confirm applicable service terms before commercial production. Internet required, endpoint can change. FFmpeg distribution licensing depends on build and codecs; review when distributing binaries. Check font redistribution permissions.

## References consulted 2026-12-07
- https://pypi.org/project/manim/0.22.1/
- https://docs.manim.community/en/stable/installation/windows.html
- https://docs.astral.sh/uv/getting-started/installation/
- https://nodejs.org/en/about/previous-releases
- https://www.remotion.dev/docs/
- https://www.remotion.dev/docs/options/browser-executable
- https://www.remotion.dev/docs/license/pricing
- https://github.com/rany2/edge-tts
- https://github.com/rany2/edge-tts/blob/master/src/edge_tts/communicate.py
- https://www.microsoft.com/en/servicesagreement
- https://www.pexels.com/api/documentation/
- https://unsplash.com/documentation
- https://pixabay.com/api/docs/
- https://commons.wikimedia.org/wiki/Commons:API
