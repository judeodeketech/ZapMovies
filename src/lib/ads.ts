export async function canLoadThirdPartyAds(): Promise<boolean> {
  if (typeof document === "undefined") return false;

  const bait = document.createElement("div");
  bait.className = "adsbox ad adsbygoogle ad-banner";
  bait.style.cssText = "position:absolute;left:-10000px;top:-10000px;width:1px;height:1px;pointer-events:none;";
  document.body.appendChild(bait);

  await new Promise((resolve) => window.requestAnimationFrame(resolve));

  const style = window.getComputedStyle(bait);
  const blocked =
    bait.offsetParent === null ||
    bait.offsetHeight === 0 ||
    bait.offsetWidth === 0 ||
    style.display === "none" ||
    style.visibility === "hidden";

  bait.remove();
  return !blocked;
}