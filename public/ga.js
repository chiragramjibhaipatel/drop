// Google Analytics bootstrap. The measurement ID is read from the gtag.js
// script tag (rendered server-side from GA_MEASUREMENT_ID), so it lives in
// exactly one place — the env var.
window.dataLayer = window.dataLayer || []
function gtag() {
  dataLayer.push(arguments)
}
gtag('js', new Date())

var gtagScript = document.querySelector('script[src^="https://www.googletagmanager.com/gtag/js"]')
if (gtagScript) {
  gtag('config', new URL(gtagScript.src).searchParams.get('id'))
}
