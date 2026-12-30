// Scale cascade turbulence with local rain while keeping a stable dry-weather baseline.
export function getRainDrivenWaterfallIntensity(baseIntensity, rainIntensity, rainResponse = 0.85) {
  if (![baseIntensity, rainIntensity, rainResponse].every(Number.isFinite) ||
      baseIntensity < 0 || rainIntensity < 0 || rainIntensity > 1 ||
      rainResponse < 0 || rainResponse > 2) {
    throw new RangeError('Waterfall weather intensity inputs are invalid');
  }
  return baseIntensity * (1 + rainIntensity * rainResponse);
}

export function getRainDrivenSprayScale(rainIntensity, response = 0.3) {
  if (![rainIntensity, response].every(Number.isFinite) ||
      rainIntensity < 0 || rainIntensity > 1 || response < 0 || response > 1) {
    throw new RangeError('Waterfall spray weather inputs are invalid');
  }
  return 1 + rainIntensity * response;
}
