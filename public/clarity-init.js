/* global window, document, localStorage, setTimeout */
// Microsoft Clarity init, loaded as a same-origin file so no inline script is needed.
// The remote tag is fetched only after analytics consent is granted, so nothing is recorded first.
;(function () {
  var s = document.currentScript
  var id = s && s.getAttribute('data-clarity-id')
  if (!id || !/^[a-z0-9]+$/i.test(id)) return
  // Do Not Track / Global Privacy Control: no Clarity at all
  var nav = window.navigator || {}
  if (nav.doNotTrack === '1' || nav.doNotTrack === 'yes' || window.doNotTrack === '1' || nav.globalPrivacyControl === true) return
  window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments) }
  function granted() {
    try {
      var c = JSON.parse(localStorage.getItem('iiraan-consent') || 'null')
      return !!(c && c.choice === 'granted')
    } catch { return false }
  }
  var started = false
  function loadTag() {
    if (started) return
    started = true
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' })
    var t = document.createElement('script')
    t.async = 1
    t.src = 'https://www.clarity.ms/tag/' + encodeURIComponent(id)
    var y = document.getElementsByTagName('script')[0]
    if (y && y.parentNode) y.parentNode.insertBefore(t, y)
    else (document.head || document.documentElement).appendChild(t)
  }
  // Banner "Accept" calls this so the tag can start without waiting for a later page load.
  window.__iiraanLoadClarity = loadTag
  if (!granted()) return
  function whenIdle() {
    if (window.requestIdleCallback) window.requestIdleCallback(loadTag, { timeout: 4000 })
    else setTimeout(loadTag, 1500)
  }
  if (document.readyState === 'complete') whenIdle()
  else window.addEventListener('load', whenIdle, { once: true })
})()
