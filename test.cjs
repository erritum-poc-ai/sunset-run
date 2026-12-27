const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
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
    await p.goto(
      require("node:url").pathToFileURL(
        require("node:path").resolve("index.html"),
      ).href + "#test",
    );
    await p.screenshot({ path: "shot.png" });
    assert.match(await p.locator("#name").textContent(), /PUCCA/);
    await p.keyboard.press("q");
    await p
      .locator("#name")
      .filter({ hasText: "GARU" })
      .waitFor({ timeout: 15000 });
    await p.screenshot({ path: "shotGaru.png" });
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
        document.querySelectorAll("button")[deal].click();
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
        document.querySelector("button").click();
      }, deal);
      assert.equal(await p.evaluate(() => sim.data.win), deal + 1);
    }
    await p.reload();
    assert.equal(await p.evaluate(() => sim.data.cash), 1150);
    await p.keyboard.press("Escape");
    await p.getByText("Garage • Upgrades").click({ timeout: 15000 });
    await p.getByText(/Turbo/).click({ timeout: 15000 });
    await p.reload();
    assert.deepEqual(await p.evaluate(() => [sim.data.engine, sim.data.cash]), [
      true,
      750,
    ]);
    assert.deepEqual(errors, []);
    console.log("Passed both jobs, switching, driving and save reload");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
