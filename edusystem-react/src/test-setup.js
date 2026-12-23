// jsdom lacks Element.getAnimations; the liquid-glass kit's motion code calls it
// in a post-test timeout, which vitest reports as an unhandled error (exit 1).
if (typeof Element !== 'undefined' && !Element.prototype.getAnimations) {
  Element.prototype.getAnimations = function getAnimations() {
    return []
  }
}
