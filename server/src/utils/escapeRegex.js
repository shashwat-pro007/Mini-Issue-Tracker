/**
 * Escapes every regex metacharacter so user input is matched literally.
 * Without this, "a(b" would throw and "(.*)+" could be abused.
 */
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = escapeRegex;
