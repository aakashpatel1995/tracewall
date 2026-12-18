// Runs in every frame at document_start. The generic hiding rules arrive as a
// stylesheet (rules/generic.css) registered alongside this script. Here we only
// ask the service worker for the selectors specific to this site.
if (location.hostname) {
  chrome.runtime.sendMessage({ type: 'cosmetic', hostname: location.hostname }).catch(() => {});
}
