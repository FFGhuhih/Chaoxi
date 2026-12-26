import { a as e, i as t, n, o, p, t as a, u } from "./dist-BuvGOitR.js";
// holographic-card/examples/holographic-card/lettering.ts
var s = [1024, 1456], 
// holographic-card/examples/holographic-card/shader.wgsl
c = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(c), e), l = /* @__PURE__ */ c({
	version: 2,
	wgsl: "struct Params {\n  resolution: vec2f,\n  tilt: vec2f,\n  pointer: vec2f,\n  hover: f32,\n}\n@group(0) @binding(0) var<uniform> params: Params;\n@group(0) @binding(1) var lettering: texture_2d<f32>;\n@group(0) @binding(2) var linear: sampler;\n\nfn roundedBox(p: vec2f, halfSize: vec2f, radius: f32) -> f32 {\n  let q = abs(p) - halfSize + radius;\n  return length(max(q, vec2f(0))) + min(max(q.x, q.y), 0.0) - radius;\n}\n\nfn segment(p: vec2f, a: vec2f, b: vec2f) -> f32 {\n  let v = b - a;\n  return length(p - a - v * clamp(dot(p - a, v) / dot(v, v), 0.0, 1.0));\n}\n\nfn stroke(distance: f32, width: f32, aa: f32) -> f32 {\n  return 1.0 - smoothstep(width, width + aa, abs(distance));\n}\n\n// Approximate visible wavelengths in micrometers with smooth display RGB responses.\nfn wavelengthColor(wavelength: f32) -> vec3f {\n  let response = (vec3f(wavelength) - vec3f(0.610, 0.545, 0.460)) / vec3f(0.045, 0.038, 0.032);\n  let visible = smoothstep(0.380, 0.410, wavelength) * (1.0 - smoothstep(0.700, 0.780, wavelength));\n  return exp(-0.5 * response * response) * visible;\n}\n\n// Reflection grating approximation: m * wavelength = d * dot(L + V, across).\n// L and V point away from the surface; across is perpendicular to the grooves.\n// Based on the diffraction-order model in GPU Gems, chapter 8 (Jos Stam).\nfn diffraction(across: vec2f, lightAndView: vec2f, spacing: f32) -> vec3f {\n  let pathDifference = spacing * abs(dot(lightAndView, across));\n  let along = dot(lightAndView, vec2f(-across.y, across.x));\n  // Finite, imperfect groove patches broaden the directional reflection.\n  let envelope = exp(-along * along / 0.36);\n  var reflected = vec3f(0);\n  for (var order = 1; order <= 3; order++) {\n    let m = f32(order);\n    reflected += wavelengthColor(pathDifference / m) / (m * m);\n  }\n  return reflected * envelope;\n}\n\n// Broad, art-directed pearlescence underneath the finer diffraction detail.\nfn pearlColor(phase: f32) -> vec3f {\n  return vec3f(0.55, 0.52, 0.64) + vec3f(0.43, 0.40, 0.34)\n    * cos(6.2831853 * (phase + vec3f(0.05, 0.38, 0.63)));\n}\n\nfn grain(point: vec2f) -> f32 {\n  let p = vec2u(abs(point) * 2400.0);\n  var n = (p.x * 1597334677u) ^ (p.y * 3812015801u);\n  n = (n ^ (n >> 16u)) * 2246822519u;\n  return f32(n & 1023u) / 1023.0 - 0.5;\n}\n\nfn etchedPhase(p: vec2f) -> f32 {\n  // Warp the surface before tracing contours, so their spacing flows in soft waves.\n  let warp = vec2f(\n    sin(p.y * 7.0 + sin(p.x * 4.0)) * 0.085,\n    sin(p.x * 6.0 - p.y * 3.0) * 0.07\n  );\n  let q = p + warp - vec2f(0.13, 0.08);\n  let radius = length(q * vec2f(1.0, 0.76));\n  return radius * 142.0 + sin(atan2(q.y, q.x) * 3.0 + radius * 8.0) * 1.7;\n}\n\n// Signed edge distance inside an equilateral triangle centered at its centroid.\nfn triangleBoundary(p: vec2f, height: f32) -> f32 {\n  return max((abs(p.x) * sqrt(3.0) - p.y - height * (2.0 / 3.0)) * 0.5, p.y - height / 3.0);\n}\n\nfn triangleGrooves(edgeDistances: vec3f) -> vec2f {\n  if (edgeDistances.x <= edgeDistances.y && edgeDistances.x <= edgeDistances.z) {\n    return vec2f(0, -1);\n  }\n  if (edgeDistances.y <= edgeDistances.z) {\n    return vec2f(-sqrt(3.0) * 0.5, 0.5);\n  }\n  return vec2f(sqrt(3.0) * 0.5, 0.5);\n}\n\nstruct FractalMark {\n  coverage: f32,\n  across: vec2f,\n}\n\n// Recursive triangular engraving, with screen-space antialiasing at every scale.\nfn fractalEngraving(p: vec2f, halfWidth: f32, height: f32, aa: f32) -> FractalMark {\n  let apex = (height / 3.0 - p.y) / height;\n  var barycentric = vec3f(apex, (1.0 - apex - p.x / halfWidth) * 0.5, (1.0 - apex + p.x / halfWidth) * 0.5);\n  var cellHeight = height;\n  for (var level = 0; level < 6; level++) {\n    let largest = max(barycentric.x, max(barycentric.y, barycentric.z));\n    if (largest < 0.5) {\n      // Each removed central triangle leaves a fine foil border.\n      return FractalMark(stroke((0.5 - largest) * cellHeight, 0.0008, aa * 0.65), triangleGrooves(0.5 - barycentric));\n    }\n    var corner = vec3f(0, 0, 1);\n    if (barycentric.x >= barycentric.y && barycentric.x >= barycentric.z) {\n      corner = vec3f(1, 0, 0);\n    } else if (barycentric.y >= barycentric.z) {\n      corner = vec3f(0, 1, 0);\n    }\n    barycentric = barycentric * 2.0 - corner;\n    cellHeight *= 0.5;\n  }\n  let leafEdge = min(barycentric.x, min(barycentric.y, barycentric.z)) * cellHeight;\n  return FractalMark(stroke(leafEdge, 0.0006, aa * 0.5) * 0.65, triangleGrooves(barycentric));\n}\n\n@fragment\nfn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {\n  let resolution = max(params.resolution, vec2f(1));\n  let scale = min(resolution.y, resolution.x * 1.35);\n  let screen = (uv - 0.5) * resolution / scale * 2.5;\n  let sx = sin(params.tilt.y);\n  let cx = cos(params.tilt.y);\n  let sy = sin(params.tilt.x);\n  let cy = cos(params.tilt.x);\n  let right = vec3f(cy, 0, -sy);\n  let down = vec3f(sy * sx, cx, cy * sx);\n  let normal = cross(right, down);\n  let eye = vec3f(0, 0, 4.5);\n  let ray = normalize(vec3f(screen, -4.5));\n  let hit = eye - ray * (dot(eye, normal) / dot(ray, normal));\n  let p = vec2f(dot(hit, right), dot(hit, down));\n  let aa = max(length(fwidth(p)), 0.0006);\n  let edge = roundedBox(p, vec2f(0.64, 0.91), 0.055);\n  let silhouette = 1.0 - smoothstep(-aa, aa, edge);\n\n  let halo = exp(-dot(screen, screen) * 0.8);\n  var background = vec3f(0.027, 0.031, 0.038) + 0.009 * halo;\n  let shadow = exp(-max(roundedBox(screen - vec2f(0.025, 0.06), vec2f(0.63, 0.9), 0.055), 0.0) * 22.0);\n  background *= 1.0 - 0.7 * shadow;\n\n  // Matte graphite remains dark; only the cursor's grazing light reveals the foil.\n  let hover = clamp(params.hover, 0.0, 1.0);\n  let lightCenter = params.pointer * vec2f(0.64, 0.91);\n  let delta = p - lightCenter;\n  let sweepDistance = delta.x * 0.72 + delta.y * 0.52 + sin(p.y * 4.0 + p.x * 3.0) * 0.08;\n  let bandDistance = sweepDistance / 0.36;\n  let lightBand = exp(-bandDistance * bandDistance);\n  let glintDistance = sweepDistance / 0.085;\n  let glint = exp(-glintDistance * glintDistance);\n  let spotlight = exp(-dot(delta * vec2f(1.05, 0.72), delta * vec2f(1.05, 0.72)) * 2.6);\n  let light = lightBand * spotlight * hover;\n  let lightDirection = normalize(vec3f(lightCenter, 1.2) - hit);\n  let viewDirection = normalize(eye - hit);\n  let lightAndView = vec2f(dot(lightDirection + viewDirection, right), dot(lightDirection + viewDirection, down));\n  let illumination = max(dot(normal, lightDirection), 0.0) * max(dot(normal, viewDirection), 0.0);\n  let tint = vec3f(0.72, 0.76, 0.8);\n  let noise = grain(p + vec2f(2));\n  var color = vec3f(0.062, 0.068, 0.078) + 0.008 * (0.9 - p.y);\n  // Fine, surface-locked grain catches the grazing reflection without animated static.\n  color += noise * (0.022 + light * 0.085);\n  color += light * (vec3f(0.045) + tint * 0.065);\n\n  let halfWidth = 0.38;\n  let triangleHeight = halfWidth * sqrt(3.0);\n  let top = vec2f(0, -triangleHeight * (2.0 / 3.0));\n  let left = vec2f(-halfWidth, triangleHeight / 3.0);\n  let rightCorner = vec2f(halfWidth, triangleHeight / 3.0);\n  let triangleDistance = min(segment(p, top, left), min(segment(p, left, rightCorner), segment(p, rightCorner, top)));\n  let innerBoundary = triangleBoundary(p, triangleHeight);\n  let outerScale = 1.12;\n  let outerBoundary = triangleBoundary(p, triangleHeight * outerScale);\n  let inside = 1.0 - smoothstep(-aa * 1.5, -aa * 0.5, innerBoundary);\n  let outside = smoothstep(aa * 0.5, aa * 1.5, outerBoundary);\n\n  // Separate engravings leave a clear graphite gap between the two outlines.\n  let contour = etchedPhase(p);\n  // Transform screen derivatives back into the card plane: microscopic grooves\n  // follow the visible contours, but their 1.65um spacing is independent of zoom.\n  let dx = dpdx(p);\n  let dy = dpdy(p);\n  let gradient = vec2f(dpdx(contour) * dy.y - dpdy(contour) * dx.y, dpdy(contour) * dx.x - dpdx(contour) * dy.x);\n  let across = gradient / max(length(gradient), 0.00000001);\n  let outerDiffraction = diffraction(across, lightAndView, 1.65) * illumination;\n  let contours = stroke(sin(contour), 0.06, min(fwidth(contour), 1.0));\n  let reveal = hover * (0.06 + 0.24 * spotlight + light * 1.15);\n  let fractal = fractalEngraving(p, halfWidth, triangleHeight, aa);\n  let innerDiffraction = diffraction(fractal.across, lightAndView, 1.35) * illumination;\n  let pearlPhase = dot(lightAndView, vec2f(0.48, -0.32)) + p.y * 0.32 + contour * 0.003;\n  let outerPearl = pearlColor(pearlPhase);\n  let innerPearl = pearlColor(pearlPhase + dot(fractal.across, lightAndView) * 0.32 + 0.12);\n  // Color washes over the material between etched lines, with a narrower silver\n  // flash moving through it. Both layers respect the empty gap between outlines.\n  let pearl = outerPearl * outside + innerPearl * inside;\n  color += pearl * light * 0.24;\n  color += (pearl * 0.5 + vec3f(0.5) * (inside + outside)) * glint * spotlight * hover * 0.12;\n  let sparkle = pow(max(noise + 0.5, 0.0), 24.0) * glint * spotlight * hover;\n  color += pearl * sparkle * 0.22;\n  let outerFoil = vec3f(0.12, 0.14, 0.18) + outerPearl * 0.65 + outerDiffraction * 0.12;\n  let innerFoil = vec3f(0.12, 0.14, 0.18) + innerPearl * 0.65 + innerDiffraction * 0.12;\n  color += (contours * 0.65 * outside * outerFoil + fractal.coverage * inside * innerFoil) * reveal;\n\n  // A delicate spectral echo stays clipped to the same engraving regions.\n  let foilOffset = vec2f(0.007, -0.004) + params.tilt * 0.012;\n  let foilPoint = p - foilOffset;\n  let foilPhase = etchedPhase(foilPoint);\n  let foilLines = stroke(sin(foilPhase), 0.025, min(fwidth(foilPhase), 1.0));\n  let foilFractal = fractalEngraving(foilPoint, halfWidth, triangleHeight, aa);\n  let echoDiffraction = diffraction(foilFractal.across, lightAndView, 1.35) * illumination;\n  color += (foilLines * 0.65 * outside * (outerPearl + outerDiffraction * 0.2)\n    + foilFractal.coverage * inside * (innerPearl + echoDiffraction * 0.2)) * reveal * 0.22;\n  // Scale every vertex around the shared centroid, keeping the outer foil centered.\n  let foilEdge = min(segment(p, top * outerScale, left * outerScale), min(segment(p, left * outerScale, rightCorner * outerScale), segment(p, rightCorner * outerScale, top * outerScale)));\n  let foilAcross = triangleGrooves(vec3f(triangleHeight * outerScale / 3.0 - p.y,\n    (p.y + triangleHeight * outerScale * (2.0 / 3.0) - p.x * sqrt(3.0)) * 0.5,\n    (p.y + triangleHeight * outerScale * (2.0 / 3.0) + p.x * sqrt(3.0)) * 0.5));\n  let foilTint = outerPearl * 0.8 + vec3f(0.2) + diffraction(foilAcross, lightAndView, 1.65) * illumination * 0.15;\n  color += stroke(foilEdge, 0.0007, aa * 0.5) * foilTint * hover * (0.12 + light * 0.5);\n\n  // Sparse microdots and registration ticks emerge in the surrounding foil.\n  let grid = (fract((p + 1.0) * 20.0) - 0.5) / 20.0;\n  let dots = stroke(length(grid), 0.0008, aa * 0.4);\n  color += dots * outside * reveal * 0.17;\n  let guide = abs(p) - vec2f(0.49, 0.37);\n  let horizontal = stroke(guide.y, 0.0006, aa * 0.5) * (1.0 - smoothstep(0.012, 0.017, abs(guide.x)));\n  let vertical = stroke(guide.x, 0.0006, aa * 0.5) * (1.0 - smoothstep(0.012, 0.017, abs(guide.y)));\n  color += max(horizontal, vertical) * hover * (0.12 + light * 0.22);\n\n  // Always-visible outline: its baseline contrast does not depend on hover or light.\n  let outline = stroke(triangleDistance, 0.0012, aa * 0.65);\n  color = mix(color, vec3f(0.29, 0.32, 0.36) + tint * light * 0.16, outline);\n\n  // Runtime identity lettering is sampled in card-plane coordinates, so the\n  // display name and roles follow the same 3D tilt and surface lighting.\n  let artworkUv = p / vec2f(1.28, 1.82) + 0.5;\n  let text = textureSampleLevel(lettering, linear, clamp(artworkUv, vec2f(0), vec2f(1)), 0.0).r;\n  let engravingTint = vec3f(0.58, 0.66, 0.70) + outerPearl * (0.16 + light * 0.34) + tint * light * 0.12;\n  color = mix(color, engravingTint, text);\n  let mark = p - vec2f(0.505, -0.765);\n  let crossMark = min(segment(mark, vec2f(-0.024, 0), vec2f(0.024, 0)), segment(mark, vec2f(0, -0.024), vec2f(0, 0.024)));\n  color = mix(color, vec3f(0.48, 0.51, 0.55), stroke(crossMark, 0.0007, aa * 0.65));\n\n  let rim = stroke(edge + 0.002, 0.0008, aa * 0.7);\n  let rimLight = pow(max(0.0, 1.0 - length(delta) * 0.65), 3.0) * hover;\n  color = mix(color, vec3f(0.25, 0.28, 0.32) + (outerPearl * 0.7 + tint * 0.3) * rimLight * 0.6, rim);\n  return vec4f(mix(background, color, silhouette), 1);\n}\n",
	reflection: {
		bindings: [
			{
				group: 0,
				binding: 0,
				name: "params",
				mangledName: "params",
				type: {
					kind: "identifier",
					name: "Params",
					mangledName: "_vgsl_03e43714__Params"
				},
				kind: "buffer",
				addressSpace: "uniform",
				struct: {
					name: "Params",
					mangledName: "_vgsl_03e43714__Params",
					members: [
						{
							name: "resolution",
							type: {
								kind: "vector",
								width: 2,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "tilt",
							type: {
								kind: "vector",
								width: 2,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "pointer",
							type: {
								kind: "vector",
								width: 2,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "hover",
							type: {
								kind: "scalar",
								name: "f32"
							}
						}
					]
				},
				layout: {
					name: "params",
					mangledName: "params",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "identifier",
						name: "Params",
						mangledName: "_vgsl_03e43714__Params"
					},
					align: 8,
					size: 32,
					members: [
						{
							name: "resolution",
							offset: 0,
							align: 8,
							size: 8,
							type: {
								kind: "vector",
								width: 2,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "resolution",
								mangledName: "resolution",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 2,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 8,
								size: 8
							}
						},
						{
							name: "tilt",
							offset: 8,
							align: 8,
							size: 8,
							type: {
								kind: "vector",
								width: 2,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "tilt",
								mangledName: "tilt",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 2,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 8,
								size: 8
							}
						},
						{
							name: "pointer",
							offset: 16,
							align: 8,
							size: 8,
							type: {
								kind: "vector",
								width: 2,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "pointer",
								mangledName: "pointer",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 2,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 8,
								size: 8
							}
						},
						{
							name: "hover",
							offset: 24,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "hover",
								mangledName: "hover",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						}
					]
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "uniform",
						hasDynamicOffset: !1,
						minBindingSize: 32
					}
				}
			},
			{
				group: 0,
				binding: 1,
				name: "lettering",
				mangledName: "lettering",
				type: {
					kind: "texture",
					textureKind: "texture_2d",
					dimension: "2d",
					sampleType: {
						kind: "scalar",
						name: "f32"
					}
				},
				kind: "texture",
				bindingLayout: {
					kind: "texture",
					texture: {
						sampleType: "unfilterable-float",
						viewDimension: "2d",
						multisampled: !1
					}
				}
			},
			{
				group: 0,
				binding: 2,
				name: "linear",
				mangledName: "linear",
				type: {
					kind: "sampler",
					comparison: !1
				},
				kind: "sampler",
				bindingLayout: {
					kind: "sampler",
					sampler: { type: "filtering" }
				}
			}
		],
		entryPoints: [{
			name: "fs_main",
			mangledName: "fs_main",
			stage: "fragment",
			bindings: [
				{
					group: 0,
					binding: 0
				},
				{
					group: 0,
					binding: 1
				},
				{
					group: 0,
					binding: 2
				}
			],
			samplingPairs: [{
				texture: {
					group: 0,
					binding: 1
				},
				sampler: {
					group: 0,
					binding: 2
				},
				mode: "filtering"
			}]
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [{
			name: "Params",
			mangledName: "_vgsl_03e43714__Params",
			members: [
				{
					name: "resolution",
					type: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "tilt",
					type: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "pointer",
					type: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "hover",
					type: {
						kind: "scalar",
						name: "f32"
					}
				}
			]
		}, {
			name: "FractalMark",
			mangledName: "_vgsl_03e43714__FractalMark",
			members: [{
				name: "coverage",
				type: {
					kind: "scalar",
					name: "f32"
				}
			}, {
				name: "across",
				type: {
					kind: "vector",
					width: 2,
					element: {
						kind: "scalar",
						name: "f32"
					}
				}
			}]
		}],
		hostShareableLayouts: [{
			name: "params",
			mangledName: "params",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "identifier",
				name: "Params",
				mangledName: "_vgsl_03e43714__Params"
			},
			align: 8,
			size: 32,
			members: [
				{
					name: "resolution",
					offset: 0,
					align: 8,
					size: 8,
					type: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "resolution",
						mangledName: "resolution",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 8,
						size: 8
					}
				},
				{
					name: "tilt",
					offset: 8,
					align: 8,
					size: 8,
					type: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "tilt",
						mangledName: "tilt",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 8,
						size: 8
					}
				},
				{
					name: "pointer",
					offset: 16,
					align: 8,
					size: 8,
					type: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "pointer",
						mangledName: "pointer",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 8,
						size: 8
					}
				},
				{
					name: "hover",
					offset: 24,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "hover",
						mangledName: "hover",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				}
			]
		}]
	},
	sourceChecksum: "fnv1a64-utf16le-v1:3a1d00b2622def5e",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: []
});
// src/holographic-card.ts
function r(c, r) {
	return (
	// holographic-card/examples/holographic-card/renderer.ts
	function(c, r) {
		let d = !1, f, i = () => {}, m = () => {
			d || (d = !0, i(), f?.dispose());
		};
		return {
			ready: (async () => {
				let m = await a();
				if (d) {
					m.dispose();
					return;
				}
				f = m;
				let h = p(m, c, { dpr: [1, 2] }), g = function(e, t, p) {
					let a = n(e, {
						kind: "2d",
						size: s,
						format: "r8unorm",
						usage: ["texture_binding", "copy_dst"],
						label: "identity-card-engraving"
					});
					return e.gpu.queue.writeTexture({ texture: a.gpu }, (
					// holographic-card/examples/holographic-card/scene.ts
					function(e) {
						let t = document.createElement("canvas");
						t.width = s[0], t.height = s[1];
						let n = t.getContext("2d", { willReadFrequently: !0 });
						if (!n) throw Error("Unable to create the identity engraving mask.");
						n.clearRect(0, 0, t.width, t.height), n.fillStyle = "#fff", n.textBaseline = "top", n.textAlign = "left";
						let o = (e, t, o, p, a, u) => {
							let s = a;
							do {
								if (n.font = `600 ${s}px "Noto Sans TC", "Microsoft JhengHei", sans-serif`, n.measureText(e).width <= p || s <= u) break;
								s -= 2;
							} while (s >= u);
							n.fillText(e, t, o, p);
						};
						n.font = "500 27px Arial, sans-serif", n.fillText("CHAOXI STUDIO / IDENTITY", 120, 128, 760), n.textAlign = "right", n.font = "500 24px Arial, sans-serif", n.fillText("MEMBER CARD", 904, 132, 350), n.textAlign = "left", n.font = "500 25px Arial, sans-serif", n.fillText("CARD HOLDER", 120, 1e3, 720), o(e.name || "Discord 使用者", 120, 1043, 784, 76, 38), o((e.roles.length ? e.roles : ["訪客"]).join("  ·  "), 120, 1153, 784, 37, 22), n.font = "400 24px Arial, sans-serif", n.fillText(`DISCORD ID  /  ${e.discordId}`, 120, 1230, 784);
						let p = n.getImageData(0, 0, t.width, t.height).data, a = new Uint8Array(t.width * t.height);
						for (let e = 0; e < a.length; e++) a[e] = p[e * 4 + 3];
						return a;
					})(p), { bytesPerRow: s[0] }, [...s, 1]), o(e, l, {
						label: "holographic-card",
						set: {
							params: {
								resolution: t.size,
								tilt: [0, 0],
								pointer: [.2, -.25],
								hover: 0
							},
							lettering: a,
							linear: u(e, {
								minFilter: "linear",
								magFilter: "linear"
							})
						}
					});
				}(m, h, r);
				if (await g.compile({ colors: [h.format] }), d) return;
				let _ = window.matchMedia("(prefers-reduced-motion: reduce)"), v = 0, y = 0, b = 0, x = 0, S = 0, C = 0, w = .2, T = -.25, E = (e) => {
					if (!e.isPrimary) return;
					let t = c.getBoundingClientRect(), n = Math.min(t.height, t.width * 1.35);
					y = (e.clientX - t.left - t.width / 2) / Math.max(1, n) * 2.5 / .64, b = (e.clientY - t.top - t.height / 2) / Math.max(1, n) * 2.5 / .91;
					let o = Math.max(0, Math.abs(y) - 1) * n * .64 / 2.5, p = Math.max(0, Math.abs(b) - 1) * n * .91 / 2.5, a = Math.max(1, n) * 1.28 / 2.5, u = Math.max(0, 1 - Math.hypot(o, p) / a);
					v = u * u * (3 - 2 * u);
				}, D = () => {
					v = 0;
				}, O = (e) => {
					e.pointerType !== "mouse" && D();
				};
				c.addEventListener("pointermove", E, { passive: !0 }), c.addEventListener("pointerdown", E, { passive: !0 }), c.addEventListener("pointerleave", D), c.addEventListener("pointercancel", D), c.addEventListener("pointerup", O);
				let k = h.onResize(() => {
					g.set({ params: { resolution: h.size } });
				});
				i = () => {
					c.removeEventListener("pointermove", E), c.removeEventListener("pointerdown", E), c.removeEventListener("pointerleave", D), c.removeEventListener("pointercancel", D), c.removeEventListener("pointerup", O), k();
				};
				let A = e(m);
				t(m, (e) => {
					let t = _.matches ? 0 : Math.max(-1, Math.min(1, y)) * .16 * v, n = _.matches ? 0 : -Math.max(-1, Math.min(1, b)) * .12 * v, o = _.matches ? 1 : 1 - Math.exp(-10 * Math.min(A.deltaTime, .1));
					x += (t - x) * o, S += (n - S) * o, C += (v - C) * o, v > 0 && (w += (y - w) * o, T += (b - T) * o), g.set({ params: {
						tilt: [x, S],
						pointer: [w, T],
						hover: C
					} }), e.pass(h, g);
				}, { fps: 60 });
			})().catch((e) => {
				if (!d) throw m(), e;
			}),
			dispose: m
		};
	})(c, r);
}
export { r as mountHolographicCard };
