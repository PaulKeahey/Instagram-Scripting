# Instagram-Scripting
Instagram development projects software and scripts.


# Instagram Following Cleanup Helper

A small browser-console helper for **slowly unfollowing accounts from your own Instagram “Following” list** while using Instagram in a desktop web browser, especially Firefox.

This is not a standalone app, browser extension, or bot service. It is a short JavaScript snippet that you paste into the browser console while your Instagram **Following** popup is open.

> ⚠️ **Important**
>
> Instagram may restrict accounts that perform too many actions too quickly. This helper is designed for **small batches** with delays, not mass automation. Use conservative limits.

---

## What This Is

This is a JavaScript helper script meant to run inside the active Instagram webpage.

It looks for visible Instagram controls that say things like:

- `Following`
- `Unfollow`

Then it clicks them in sequence with a delay between each action.

The goal is to avoid manually clicking the same sequence over and over:

```text
Following → Unfollow confirmation → wait → next account
```

---

## What This Is Not

This is **not**:

- An Instagram API tool
- A permanent browser extension
- A phone app
- A hacking tool
- A guaranteed way to bypass Instagram limits
- A safe way to unfollow hundreds of accounts at once

It only works if the Instagram webpage exposes the right clickable elements to your browser.

---

## Required Setup

You need:

- A desktop or laptop browser
- Firefox
- Your Instagram account logged in
- Access to your own Instagram profile
- The browser Developer Console

---

## The Correct Instagram Page

The script must be run while the **Following popup list** is open.

Do **not** run it from:

- A public photo page
- A Reel
- A single post
- The raw page source
- The browser’s “View Source” page
- A static HTML copy

You need to be on your actual Instagram profile page with the live app running.

Example:

```text
https://www.instagram.com/YOUR_USERNAME/
```

Then click your **Following** count.

You should see a popup or panel with accounts you follow.

---

## Firefox Console Setup

In Firefox:

1. Open Instagram.
2. Go to your profile.
3. Click **Following**.
4. Press:

```text
Ctrl + Shift + K
```

This opens the Firefox Web Console.

If Firefox blocks pasting, manually type:

```text
allow pasting
```

Then press **Enter**.

After that, you should be able to paste JavaScript into the console.

---

## First Test: Can Firefox See the Page?

Before running the unfollow script, test whether the console can see the visible Instagram page.

Paste this:

```js
document.body.innerText.includes("Following")
```

Expected result:

```js
true
```

If it returns:

```js
false
```

then the Following popup is probably not open, or Firefox is not seeing the correct page context.

---

## Second Test: Find Visible Instagram Text

Run this:

```js
[...document.querySelectorAll('*')]
  .map(el => el.innerText?.trim())
  .filter(t => t === "Following" || t === "Unfollow")
```

If it returns something like:

```js
["Following", "Following", "Following"]
```

then the page has visible targets the script may be able to use.

If it returns:

```js
[]
```

then the script cannot currently see the buttons it needs.

---

## Basic Unfollow Script

Use a small batch first.

```js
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
```

---

## Adjusting the Batch Size

This line controls how many accounts it will try to unfollow:

```js
const MAX_UNFOLLOWS = 20;
```

Good conservative values:

```text
10
20
30
```

Avoid high numbers.

---

## Adjusting the Delay

This line controls how long the script waits between unfollows:

```js
const DELAY_MS = 15000;
```

That means:

```text
15000 milliseconds = 15 seconds
```

More conservative delays:

```js
const DELAY_MS = 30000; // 30 seconds
```

or:

```js
const DELAY_MS = 60000; // 60 seconds
```

Slower is safer.

---

## How to Stop the Script

The simplest way to stop it:

```js
location.reload()
```

Or just refresh the page normally.

You can also close the browser tab.

---

## Common Problems

### `Array []`

If your test returns:

```js
Array []
```

the console did not find the elements it was looking for.

Possible reasons:

- The Following popup is not open.
- You are on a photo/post page instead of your profile.
- You are viewing static HTML or page source.
- Instagram changed its page structure.
- Firefox is focused on the wrong frame/context.
- The popup has not fully loaded yet.

---

### “No visible Following buttons. Scrolling…”

This means the script is running, but it cannot see any clickable items labeled `Following`.

Try:

1. Stop the script by refreshing the page.
2. Reopen the Following popup.
3. Scroll the popup manually a little.
4. Run the text-detection tests again.
5. Only rerun the full script after the tests show visible `Following` text.

---

### It Clicks Nothing

Instagram may not be using real `<button>` elements.

That is why the script searches both:

```js
button
```

and:

```js
div[role="button"]
```

If Instagram changes the interface again, the selectors may need to be updated.

---

## Safer Usage Pattern

A safer routine:

1. Run 10–20 unfollows.
2. Stop.
3. Wait a while.
4. Use Instagram normally.
5. Repeat later if needed.

Do not try to unfollow hundreds of accounts in one sitting.

---

## Project Notes

This helper depends on visible text and Instagram’s current web layout. It is fragile by nature.

If Instagram changes:

- Button text
- Confirmation dialogs
- Scroll containers
- Roles like `div[role="button"]`

then the script may stop working.

That is normal for browser-console automation.

---

## Recommended Workflow

Use this order every time:

```text
1. Open Instagram profile
2. Click Following
3. Open Firefox Console
4. Unlock paste with "allow pasting"
5. Run visibility test
6. Run button/text test
7. Run small-batch unfollow script
8. Refresh page to stop or reset
```

---

## Final Reminder

Use this carefully.

The more human-like the pace, the less likely Instagram is to treat the behavior as suspicious. Small batches, long delays, and manual review are safer than trying to automate your entire Following list at once.