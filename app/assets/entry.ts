import { run } from 'remix/ui'

run({
  async loadModule(moduleUrl, exportName) {
    let mod = await import(moduleUrl)
    return mod[exportName]
  },
  async resolveFrame(src, signal) {
    let response = await fetch(src, { headers: { Accept: 'text/html' }, signal })
    // A 404 still carries a real page. Streaming it is what makes the swap a
    // full-document reload; returning a placeholder string instead lands as a
    // fragment the runtime has nowhere to put, so the URL changes and the page
    // does not.
    if (response.body) return response.body
    return await response.text()
  },
})
