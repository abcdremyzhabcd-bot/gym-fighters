for (const type of ['keydown','keyup']) {
  window.addEventListener(type, event => window.friendMatch?.key(event), true);
}
