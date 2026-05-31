(async () => {
  const MAX_UNFOLLOWS = 20;
  const DELAY_MS = 15000;

  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

  function getClickableElements() {
    return [...document.querySelectorAll('button, div[role="button"]')];
  }

  function findClickableByText(text) {
    return getClickableElements().filter(el =>
      el.innerText &&
      el.innerText.trim().toLowerCase() === text.toLowerCase()
    );
  }

  function findScrollableElement() {
    const all = [...document.querySelectorAll("div")];

    return all
      .filter(el => el.scrollHeight > el.clientHeight + 100)
      .sort((a, b) => b.scrollHeight - a.scrollHeight)[0] || document.scrollingElement;
  }

  let unfollowed = 0;

  console.log(`Starting. Will unfollow up to ${MAX_UNFOLLOWS} accounts.`);

  while (unfollowed < MAX_UNFOLLOWS) {
    let followingButtons = findClickableByText("Following");

    if (followingButtons.length === 0) {
      console.log("No visible Following buttons. Scrolling...");
      const scroller = findScrollableElement();
      scroller.scrollTop += 700;
      await sleep(3000);
      continue;
    }

    const btn = followingButtons[0];
    btn.scrollIntoView({ behavior: "smooth", block: "center" });
    await sleep(1000);

    btn.click();
    await sleep(2000);

    const unfollowButtons = findClickableByText("Unfollow");

    if (unfollowButtons.length === 0) {
      console.log("Clicked Following, but could not find Unfollow confirmation.");
      await sleep(DELAY_MS);
      continue;
    }

    unfollowButtons[0].click();
    unfollowed++;

    console.log(`Unfollowed ${unfollowed}/${MAX_UNFOLLOWS}`);

    await sleep(DELAY_MS);
  }

  console.log("Done.");
})();