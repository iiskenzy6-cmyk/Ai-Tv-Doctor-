# AI TV DOCTOR — Foundation 0.1.0

Responsive PWA foundation for TV repair troubleshooting. Designed for PC and mobile browser, with installable PWA support when served over HTTPS or localhost.

## Included
- Responsive dark navy / neon turquoise interface.
- Guided diagnosis form for common TV symptoms.
- Conservative rule-based troubleshooting suggestions.
- Offline knowledge base starter cases.
- Local diagnosis history using browser localStorage.
- JSON export of saved cases.
- PWA manifest and service worker cache.

## Run locally
Recommended: Python 3 installed.
1. Extract ZIP.
2. Open terminal in the extracted folder.
3. Run: `python -m http.server 8080`
4. Open `http://localhost:8080`.

For mobile access on the same Wi-Fi, use the PC's local IP address and allow the port in Windows Firewall. PWA installation generally requires HTTPS or localhost; local IP over plain HTTP may not permit installation.

## Important limitations
This is a working foundation/prototype, not a connected generative AI system and not an electrical measurement instrument. The current diagnostic logic is rule-based and deliberately avoids declaring a component defective from symptoms alone. Values entered by a technician are not automatically judged normal/abnormal because voltage specifications vary by board and panel.

The AI online service, user accounts, shared cloud database, board/panel-specific voltage references, image analysis, UART parser and verified repair knowledge base are not connected yet.

## Next development steps
1. Add structured case database and admin editing tools.
2. Add model/board/panel-specific reference data with source/version tracking.
3. Add online AI endpoint with evidence-grounded prompts and safety constraints.
4. Add secure sync between devices and optional account login.
5. Add image and UART log analysis.
6. Validate against real repair cases before relying on diagnostic recommendations.
