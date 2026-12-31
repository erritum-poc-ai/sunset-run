const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const bundle = require("node:fs").readFileSync("play.js", "utf8");
  assert.ok(Buffer.byteLength(bundle) < 1024 * 1024, "Keep play.js under 1 MiB");
  assert.doesNotMatch(bundle, /Math\.random\s*\(/);
  assert.match(bundle, /\.getRandomValues\(/);
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    channel:
      process.platform === "win32"
        ? "msedge"
        : process.env.CI
          ? "chrome"
          : undefined,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 960, height: 600 } });
    const errors = [];
    p.on("pageerror", (e) => {
      console.error(e);
      errors.push(e);
    });
    function trackAudio() {
      window.cueLengths = [];
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        window.cueLengths.push(this.buffer.duration);
        return start.apply(this, args);
      };
    }
    await p.addInitScript(trackAudio);
    await p.goto(
      (process.env.GAME_URL ||
        require("node:url").pathToFileURL(
          require("node:path").resolve("index.html"),
        ).href) + "#test",
    );
    assert.ok(await p.locator("#portal").isHidden());
    const launch = new URL(p.url());
    launch.searchParams.set("from", "app-club");
    const opened = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    await opened.goto(launch.href);
    const back = opened.getByRole("link", { name: /Back to portal/ });
    assert.equal(await back.getAttribute("href"), "https://pucca-garu-portal.pages.dev/#apps");
    assert.ok(await back.isVisible());
    const box = await back.boundingBox();
    assert.ok(box.height >= 44 && box.y + box.height <= (await opened.locator("#game").boundingBox()).y);
    await opened.close();
    await p.screenshot({ path: "shot.png" });
    assert.match(await p.locator("#name").textContent(), /PUCCA/);
    async function checkMuted(page) {
      assert.equal(await page.locator("#sound").getAttribute("aria-pressed"), "true");
      assert.ok(await page.evaluate(() => {
        const audio = document.querySelector("audio");
        return audio.muted && audio.paused;
      }));
    }
    async function checkMusicAtRest(page) {
      await page.waitForFunction(() => {
        const audio = document.querySelector("audio");
        return !audio.muted && !audio.paused && audio.currentTime > 0;
      });
    }
    await checkMuted(p);
    await p.mouse.click(480, 255);
    assert.deepEqual(await p.evaluate(() => cueLengths), []);
    await p.locator("#sound").click();
    await checkMusicAtRest(p);
    await p.mouse.click(480, 255);
    await p.waitForFunction(() => cueLengths.some(t => Math.abs(t - 0.75) < 0.001));
    await p.evaluate(() => cueLengths.length = 0);
    await p.keyboard.press("q");
    await p
      .locator("#name")
      .filter({ hasText: "GARU" })
      .waitFor({ timeout: 15000 });
    await p.waitForFunction(() => cueLengths.some(t => Math.abs(t - 0.29) < 0.001));
    await p.screenshot({ path: "shotGaru.png" });
    await p.keyboard.press("q");
    await p.waitForFunction(() => cueLengths.some(t => Math.abs(t - 0.75) < 0.001));
    await p.keyboard.press("q");
    await p.keyboard.press("e");
    assert.deepEqual(await p.evaluate(() => [sim.drive, sim.data.who]), [
      true,
      1,
    ]);
    await p.evaluate(() => {
      let { keys, update } = sim;
      // Center the test car between lanes so runner speed cannot cause a random crash.
      sim.P.x = 0;
      keys.add("KeyW");
      for (let i = 0; i < 12; i++) update(0.05);
      keys.clear();
    });
    assert.ok(await p.evaluate(() => sim.P.z < -19));
    for (let deal = 0; deal < 2; deal++) {
      await p.evaluate((deal) => {
        const { update, P, C, keys, interact } = sim;
        function arrive() {
          keys.add("Space");
          update(0.12);
          keys.clear();
          P.set(sim.goal.x, 0, sim.goal.z);
          C.copy(P);
          update(0);
          interact();
        }
        arrive();
        document.querySelectorAll("dialog button")[deal].click();
        update(0);
        arrive();
        if (deal) {
          for (let i = 0; i < 161; i++) {
            P.x = i < 38 ? -106 : i < 90 ? -106 + (i - 38) * 2 : -2;
            P.z = i < 38 ? -140 - 2 * i : i < 90 ? -216 : -216 + (i - 90) * 2;
            update(0.1);
          }
        }
        update(0);
        arrive();
        document.querySelector("dialog button").click();
      }, deal);
      assert.equal(await p.evaluate(() => sim.data.win), deal + 1);
    }
    await p.reload();
    assert.equal(await p.locator("#sound").getAttribute("aria-pressed"), "false");
    assert.equal(await p.evaluate(() => sim.data.cash), 1150);
    await p.keyboard.press("Escape");
    await p.getByText("Garage • Upgrades").click({ timeout: 15000 });
    await p.getByText(/Turbo/).click({ timeout: 15000 });
    await p.reload();
    assert.deepEqual(await p.evaluate(() => [sim.data.engine, sim.data.cash]), [
      true,
      750,
    ]);
    const phone = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    phone.on("pageerror", (e) => errors.push(e));
    const gameUrl = p.url();
    await p.close();
    await phone.addInitScript(trackAudio);
    await phone.goto(gameUrl);
    await checkMuted(phone);
    await phone.locator("#sound").tap();
    await checkMusicAtRest(phone);
    await phone.touchscreen.tap(195, 360);
    await phone.waitForFunction(() => cueLengths.some(t => Math.abs(t - 0.75) < 0.001));
    const swap = phone.getByRole("button", { name: "Switch" });
    await swap.tap();
    await phone.waitForFunction(() => cueLengths.some(t => Math.abs(t - 0.29) < 0.001));
    await phone.evaluate(() => cueLengths.length = 0);
    await phone.getByRole("button", { name: "Hear Garu" }).tap();
    await phone.waitForFunction(() => cueLengths.some(t => Math.abs(t - 0.29) < 0.001));
    await swap.tap();
    const session = await phone.context().newCDPSession(phone);
    async function checkVisibleControls(selector) {
      await session.send("Emulation.setPageScaleFactor", {
        pageScaleFactor: 1.18,
      });
      await phone.waitForFunction(() => {
        const view = visualViewport;
        return (
          view.width < innerWidth &&
          [...document.querySelectorAll("#touch button")].every((button) => {
            const r = button.getBoundingClientRect();
            return (
              r.width >= 44 &&
              r.left >= view.offsetLeft &&
              r.top >= view.offsetTop &&
              r.right <= view.offsetLeft + view.width &&
              r.bottom <= view.offsetTop + view.height &&
              document.elementFromPoint(
                r.x + r.width / 2,
                r.y + r.height / 2,
              ) === button
            );
          })
        );
      });
      await phone.locator(selector).tap();
      await session.send("Emulation.setPageScaleFactor", {
        pageScaleFactor: 1,
      });
      await phone.waitForFunction(() => visualViewport.scale === 1);
    }
    await checkVisibleControls("#use");
    assert.ok(await phone.evaluate(() => sim.drive));
    await phone.locator("#radio").tap();
    await phone.getByText("Sol Bay Radio").waitFor();
    await phone.waitForFunction(() => {
      const audio = document.querySelector("audio");
      return audio.loop && audio.currentTime > 0;
    });
    await phone.getByText("Pause", { exact: true }).tap();
    await phone.getByText("Play", { exact: true }).waitFor();
    await phone.getByText("Resume", { exact: true }).tap();
    async function point(name, id) {
      const box = await phone
        .getByRole("button", { name, exact: true })
        .boundingBox();
      return { x: box.x + box.width / 2, y: box.y + box.height / 2, id };
    }
    const touch = (type, ...touchPoints) =>
      session.send("Input.dispatchTouchEvent", { type, touchPoints });
    const forward = await point("Forward", 1),
      right = await point("Right", 2);
    const beforeTap = await phone.evaluate(() => sim.P.z);
    await phone.getByRole("button", { name: "Forward" }).tap();
    await phone.waitForFunction((z) => sim.P.z < z, beforeTap);
    const start = await phone.evaluate(() => sim.P.toArray());
    await touch("touchStart", forward);
    await touch("touchStart", forward, right);
    await phone.waitForFunction(
      ([x, , z]) => sim.P.x > x && sim.P.z < z,
      start,
    );
    await touch("touchEnd");
    assert.equal(await phone.locator(".held").count(), 0);
    await phone.setViewportSize({ width: 844, height: 390 });
    await checkVisibleControls('[data-action="KeyQ"]');
    assert.equal(await phone.evaluate(() => sim.data.who), 1);
    await touch("touchStart", await point("Boost", 1));
    await touch("touchCancel");
    assert.equal(await phone.locator(".held").count(), 0);
    await touch("touchStart", await point("Forward", 1));
    await touch(
      "touchStart",
      await point("Forward", 1),
      await point("Menu", 2),
    );
    await touch("touchEnd");
    await phone.locator("dialog").waitFor();
    assert.equal(await phone.locator(".held").count(), 0);
    await phone.getByText("Sound & music", { exact: true }).tap();
    await phone.getByText("Sound effects · On").tap();
    await phone.getByText("Sound effects · Off").tap();
    const chooser = phone.waitForEvent("filechooser");
    await phone.getByText("Choose music").tap();
    // Pad the local test step to keep track changes deterministic on slower runners.
    const sample = Buffer.from(
      require("node:fs").readFileSync("step.js", "utf8").split('"')[1],
      "base64",
    );
    const fixture = Buffer.concat([sample, Buffer.alloc(22050 * 2 * 15)]);
    fixture.writeUInt32LE(fixture.length - 8, 4);
    const dataOffset = fixture.indexOf("data") + 4;
    fixture.writeUInt32LE(fixture.length - dataOffset - 4, dataOffset);
    await (
      await chooser
    ).setFiles(
      ["one.wav", "two.wav"].map((name) => ({
        name,
        mimeType: "audio/wav",
        buffer: fixture,
      })),
    );
    await phone.waitForFunction(
      () => document.querySelector("audio").currentTime > 0,
    );
    await phone.getByText("Pause", { exact: true }).tap();
    await phone.waitForFunction(() => document.querySelector("audio").paused);
    await phone.getByText("Next track").tap();
    await phone.getByText(/two\.wav/).waitFor();
    await phone.getByText("Previous", { exact: true }).tap();
    await phone.getByText(/one\.wav/).waitFor();
    const link = phone.locator(".deck a");
    assert.equal(await link.getAttribute("href"), "https://open.spotify.com/");
    assert.equal(await link.getAttribute("target"), "_blank");
    await link.evaluate((a) =>
      a.addEventListener("click", (e) => e.preventDefault(), { once: true }),
    );
    await link.tap();
    assert.ok(
      await phone.evaluate(() => document.querySelector("audio").paused),
    );
    await phone.getByText("Play", { exact: true }).tap();
    await phone.getByText("Resume", { exact: true }).tap();
    await phone.waitForFunction(() => !document.querySelector("audio").paused);

    await phone.locator("#radio").tap();
    await phone.getByText("Play default music").tap();
    await phone.waitForFunction(() => {
      const audio = document.querySelector("audio");
      return audio.loop && !audio.paused && audio.currentTime > 0;
    });
    await phone.getByText("Pause", { exact: true }).tap();
    await phone.getByText("Resume", { exact: true }).tap();
    await phone.locator("#sound").tap();
    await phone.reload();
    assert.equal(await phone.locator("#sound").getAttribute("aria-pressed"), "true");
    assert.ok(await phone.evaluate(() => document.querySelector("audio").muted));
    await phone.locator("#sound").tap();
    assert.ok(await phone.evaluate(() => !document.querySelector("audio").muted));
    await phone.getByRole("button", {name: "Menu", exact: true}).tap();
    await phone.getByText("Sound & music", {exact: true}).tap();
    await phone.getByText("Play", { exact: true }).waitFor();
    assert.ok(await phone.evaluate(() => document.querySelector("audio").paused));
    await phone.close();
    assert.deepEqual(errors, []);
    console.log(
      "Passed both jobs, switching, driving, save reload touch controls and local audio",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
