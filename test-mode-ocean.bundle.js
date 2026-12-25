// node_modules/@vgpu/core/dist/errors.js
var ur = class extends Error {
	code;
	severity;
	fix;
	where;
	cause;
	detail;
	constructor(e) {
		super(e.message, { cause: e.cause }), this.name = "VGPUError", this.code = e.code, this.severity = e.severity ?? "error", this.fix = e.fix, this.where = e.where, this.cause = e.cause, this.detail = e.detail;
	}
}, Z = class extends ur {
	constructor(e) {
		super({
			...e,
			severity: "error"
		}), this.name = "ValidationError";
	}
}, 
// node_modules/@vgpu/core/dist/gpu-constants.js
sb = {
	map_read: 1,
	map_write: 2,
	copy_src: 4,
	copy_dst: 8,
	index: 16,
	vertex: 32,
	uniform: 64,
	storage: 128,
	indirect: 256,
	query_resolve: 512
};
function cb(e) {
	let t = globalThis.GPUBufferUsage;
	return e.reduce((e, n) => e | function(e, t) {
		let n = e.toUpperCase();
		return t?.[n] ?? sb[e];
	}(n, t), 0);
}
function i() {
	return globalThis.GPUMapMode?.READ ?? 1;
}
var a = {
	copy_src: 1,
	copy_dst: 2,
	texture_binding: 4,
	storage_binding: 8,
	render_attachment: 16
};
function o(e) {
	let t = globalThis.GPUTextureUsage;
	return e.reduce((e, n) => e | function(e, t) {
		let n = e.toUpperCase();
		return t?.[n] ?? a[e];
	}(n, t), 0);
}
// node_modules/@vgpu/core/dist/mock-gpu-storage.js
function s(e) {
	return "__vgpuMockBytes" in e;
}
function c(e) {
	return "__vgpuMockBytes" in e;
}
// node_modules/@vgpu/core/dist/resource-lifecycle.js
var l = 1;
function u(e) {
	return Object.freeze({
		kind: e,
		id: l++
	});
}
var d = class {
	callbacks = /* @__PURE__ */ new Set();
	destroyed = !1;
	onDestroy(e, t) {
		return this.destroyed ? (t(e), () => void 0) : (this.callbacks.add(t), () => {
			this.callbacks.delete(t);
		});
	}
	emit(e) {
		if (this.destroyed) return !1;
		this.destroyed = !0;
		let t = [...this.callbacks];
		this.callbacks.clear();
		let n = [];
		for (let r of t) try {
			r(e);
		} catch (e) {
			n.push(e);
		}
		if (n.length) throw n[0];
		return !0;
	}
}, 
// node_modules/@vgpu/core/dist/buffer.js
f = class {
	device;
	gpu;
	options;
	ownership;
	destroySignal = new d();
	identity = u("buffer");
	destroyed = !1;
	constructor(e, t, n, r = "owned") {
		this.device = e, this.gpu = t, this.options = n, this.ownership = r, Object.defineProperty(this, "assertUsable", { value: (e, t) => this.#e(e, t) });
	}
	get resourceIdentity() {
		return this.identity;
	}
	onDestroy(e) {
		return this.destroySignal.onDestroy(this, e);
	}
	#e(e = "Buffer", t) {
		if (t && t.gpu !== this.device.gpu) throw new Z({
			code: "VGPU-BUFFER-DEVICE-MISMATCH",
			message: "Buffer belongs to a different GPU device.",
			where: e
		});
		if (this.destroyed) throw new Z({
			code: "VGPU-BUFFER-DISPOSED",
			message: "Buffer is destroyed.",
			where: e,
			fix: "Wrap or create a live GPUBuffer before using it."
		});
		this.device.assertUsable(e);
	}
	write(e, t = 0) {
		this.#e("Buffer.write"), this.ownership === "external" && this.validateExternalOperation("write", t, e.byteLength, "copy_dst");
		try {
			this.device.queue.writeBuffer(this.gpu, t, e);
		} catch (e) {
			throw this.ownership === "external" ? p("Buffer.write", "The external GPUBuffer rejected the write operation.", e) : e;
		}
	}
	async read(e, t = 0) {
		this.#e("Buffer.read"), this.ownership === "external" && this.validateExternalOperation("read", t, e, "copy_src");
		try {
			let n = await this.device.readback.read(this.gpu, e, t);
			return this.#e("Buffer.read"), n;
		} catch (e) {
			throw e instanceof Z || this.ownership !== "external" ? e : p("Buffer.read", "The external GPUBuffer rejected the read operation.", e);
		}
	}
	destroy() {
		this.destroyed || (this.destroyed = !0, this.destroySignal.emit(this), this.ownership === "owned" && !s(this.gpu) && this.gpu.destroy());
	}
	dispose() {
		this.destroy();
	}
	validateExternalOperation(e, t, n, r) {
		if (!(Number.isSafeInteger(t) && t >= 0 && t % 4 == 0 && Number.isSafeInteger(n) && n >= 0 && n % 4 == 0 && t <= this.options.size && n <= this.options.size - t)) throw p(`Buffer.${e}`, "External buffer offsets and lengths must be non-negative, 4-byte aligned, and within the buffer size.");
		if ((this.gpu.usage & cb([r])) === 0) throw p(`Buffer.${e}`, `External buffer is missing ${r.toUpperCase()} usage.`);
	}
};
function p(e, t, n) {
	return new Z({
		code: "VGPU-EXTERNAL-BUFFER-VALIDATION",
		message: t,
		where: e,
		cause: n,
		fix: "Use a buffer with the required usage flags and an aligned in-range operation."
	});
}
var m = /[_\p{XID_Start}]\p{XIDC}*/uy;
function h(e) {
	let t = 1;
	for (let n = e(); n !== void 0; n = e()) if (n === "(") t++;
	else if (n === ")" && --t === 0) return !0;
	return !1;
}
function g(e, t) {
	let n = 0;
	for (let r = t; r !== void 0; r = e()) if (r === "{") n++;
	else if (r === "}" && n > 0 && --n === 0) return;
	else if (r === ";" && n === 0) return;
}
function _(e, t, n) {
	let r = (e) => {
		throw new Z({
			code: "VGPU-CORE-TEXTURE-READ-INVALID",
			where: n,
			message: e,
			fix: "Select an allocated mip and an in-bounds region on a single-sample texture with usage \"copy_src\"."
		});
	};
	(!t || !Number.isSafeInteger(t.mipLevel) || t.mipLevel < 0 || t.mipLevel >= e.mipLevelCount) && r("mipLevel must select an allocated mip using a nonnegative safe integer."), e.sampleCount !== 1 && r("Texture readback requires sampleCount 1; resolve multisampled textures explicitly before reading."), e.usage & o(["copy_src"]) || r("Texture readback requires explicit \"copy_src\" usage.");
	let i = (
	// node_modules/@vgpu/core/dist/texture-read-selection.js
	function(e, t) {
		let n = 2 ** t;
		return [
			Math.max(1, Math.floor(e.width / n)),
			Math.max(1, Math.floor(e.height / n)),
			e.dimension === "3d" ? Math.max(1, Math.floor(e.depthOrArrayLayers / n)) : e.depthOrArrayLayers
		];
	})(e, t.mipLevel), a = t.region === "all" ? [
		0,
		0,
		0
	] : t.region?.origin, s = t.region === "all" ? i : t.region?.size;
	Array.isArray(a) && a.length === 3 && Array.isArray(s) && s.length === 3 || r("region must be \"all\" or contain origin and size triples.");
	for (let e = 0; e < 3; e++) {
		let n = a[e], o = s[e];
		(!Number.isSafeInteger(n) || n < 0 || !Number.isSafeInteger(o) || o <= 0 || n > i[e] || o > i[e] - n) && r(`Read region axis ${e} is outside mip ${t.mipLevel} extent [${i}].`);
	}
	return {
		mipLevel: t.mipLevel,
		origin: [...a],
		size: [...s],
		extent: i
	};
}
function v(e, t, n) {
	let r = Math.min(t ?? 0xffffffff, 0xffffffff);
	if (!Number.isSafeInteger(e) || e <= 0 || e > r) throw new Z({
		code: "VGPU-CORE-TEXTURE-READ-INVALID",
		where: n,
		message: `Readback allocation of ${e} bytes exceeds the supported limit (${r}).`,
		fix: "Read a smaller region or a higher mip level."
	});
}
// node_modules/@vgpu/core/dist/readback.js
var y = cb(["copy_dst", "map_read"]), b = class {
	device;
	constructor(e) {
		this.device = e;
	}
	async read(e, t, n) {
		if (s(e)) return e.__vgpuMockBytes.slice(n, n + t).buffer;
		let r = this.device.createBuffer({
			size: t,
			usage: y
		});
		try {
			let a = this.device.createCommandEncoder();
			a.copyBufferToBuffer(e, n, r, 0, t), this.device.queue.submit([a.finish()]), await r.mapAsync(i());
			let o = r.getMappedRange().slice(0);
			return x(r), o;
		} finally {
			S(r);
		}
	}
	async readTexture(e, t) {
		let n = C(e.format, "Readback.readTexture"), r = _(e, t, "Readback.readTexture"), [a, o, s] = r.size, l = n.bytesPerPixel, u = function(e, t) {
			return Math.ceil(e / t) * t;
		}(a * l, 256), d = u * o * s;
		if (v(d, this.device.limits?.maxBufferSize, "Readback.readTexture"), c(e)) {
			let t = e.__vgpuMockMips?.[r.mipLevel] ?? (r.mipLevel === 0 ? e.__vgpuMockBytes : void 0);
			if (!t) throw Error("Mock texture has no storage for the selected mip.");
			return function(e, t, n) {
				let { size: [r, i, a], origin: [o, s, c], extent: l } = t, u = r * n.bytesPerPixel, d = new Uint8Array(u * i * a);
				for (let t = 0; t < a; t++) for (let r = 0; r < i; r++) {
					let a = (((c + t) * l[1] + s + r) * l[0] + o) * n.bytesPerPixel;
					d.set(e.subarray(a, a + u), (t * i + r) * u);
				}
				return n.swizzle === "bgra-to-rgba" && re(d), d;
			}(t, r, n);
		}
		let f = this.device.createBuffer({
			size: d,
			usage: y
		}), p;
		try {
			let t = this.device.createCommandEncoder();
			t.copyTextureToBuffer({
				texture: e,
				mipLevel: r.mipLevel,
				origin: r.origin
			}, {
				buffer: f,
				bytesPerRow: u,
				rowsPerImage: o
			}, {
				width: a,
				height: o,
				depthOrArrayLayers: s
			}), this.device.queue.submit([t.finish()]), await f.mapAsync(i());
			let n = new Uint8Array(f.getMappedRange());
			p = new Uint8Array(a * o * s * l);
			for (let e = 0; e < o * s; e++) {
				let t = e * u, r = e * a * l;
				p.set(n.subarray(t, t + a * l), r);
			}
			x(f);
		} finally {
			S(f);
		}
		return n.swizzle === "bgra-to-rgba" && re(p), p;
	}
	destroy() {}
};
function x(e) {
	try {
		e.unmap();
	} catch {}
}
function S(e) {
	try {
		e.destroy();
	} catch {}
}
var ee = {
	r8unorm: {
		bytesPerPixel: 1,
		components: 1,
		componentType: "unorm8"
	},
	rg8unorm: {
		bytesPerPixel: 2,
		components: 2,
		componentType: "unorm8"
	},
	rgba8unorm: {
		bytesPerPixel: 4,
		components: 4,
		componentType: "unorm8"
	},
	"rgba8unorm-srgb": {
		bytesPerPixel: 4,
		components: 4,
		componentType: "unorm8"
	},
	bgra8unorm: {
		bytesPerPixel: 4,
		components: 4,
		componentType: "unorm8",
		swizzle: "bgra-to-rgba"
	},
	"bgra8unorm-srgb": {
		bytesPerPixel: 4,
		components: 4,
		componentType: "unorm8",
		swizzle: "bgra-to-rgba"
	},
	r16float: {
		bytesPerPixel: 2,
		components: 1,
		componentType: "float16"
	},
	rg16float: {
		bytesPerPixel: 4,
		components: 2,
		componentType: "float16"
	},
	rgba16float: {
		bytesPerPixel: 8,
		components: 4,
		componentType: "float16"
	},
	r32float: {
		bytesPerPixel: 4,
		components: 1,
		componentType: "float32"
	},
	rg32float: {
		bytesPerPixel: 8,
		components: 2,
		componentType: "float32"
	},
	rgba32float: {
		bytesPerPixel: 16,
		components: 4,
		componentType: "float32"
	}
};
function C(e, t) {
	let n = ee[e];
	if (n) return n;
	throw new Z({
		code: "VGPU-CORE-UNSUPPORTED-FORMAT",
		message: `Texture.read does not support format ${e}. Supported formats: ${Object.keys(ee).join(", ")}.`,
		where: t
	});
}
function w(e, t, n = "Texture.readFloats") {
	let r = C(t, n), i = r.bytesPerPixel / r.components, a = Math.floor(e.byteLength / i), o = new Float32Array(a);
	if (r.componentType === "unorm8") {
		for (let t = 0; t < a; t++) o[t] = e[t] / 255;
		return o;
	}
	let s = new DataView(e.buffer, e.byteOffset, e.byteLength);
	if (r.componentType === "float32") {
		for (let e = 0; e < a; e++) o[e] = s.getFloat32(e * 4, !0);
		return o;
	}
	let c = function() {
		if (!T) {
			T = /* @__PURE__ */ new Float32Array(65536);
			for (let e = 0; e < 65536; e++) T[e] = ne(e);
		}
		return T;
	}();
	if (te && e.byteOffset % 2 == 0) {
		let t = new Uint16Array(e.buffer, e.byteOffset, a);
		for (let e = 0; e < a; e++) o[e] = c[t[e]];
	} else for (let e = 0; e < a; e++) o[e] = c[s.getUint16(e * 2, !0)];
	return o;
}
var te = new Uint8Array(new Uint16Array([1]).buffer)[0] === 1, T;
function ne(e) {
	let t = e & 32768 ? -1 : 1, n = e >> 10 & 31, r = e & 1023;
	return n === 0 ? t * r * 2 ** -24 : n === 31 ? r === 0 ? t * 1e400 : NaN : t * (r + 1024) * 2 ** (n - 25);
}
function re(e) {
	for (let t = 0; t < e.length; t += 4) {
		let n = e[t];
		e[t] = e[t + 2], e[t + 2] = n;
	}
}
// node_modules/@vgpu/core/dist/queue.js
var ie = class {
	gpu;
	guard;
	constructor(e, t = () => void 0) {
		this.gpu = e, this.guard = t;
	}
	writeBuffer(e, t, n) {
		this.guard("Queue.writeBuffer"), this.gpu.writeBuffer(e, t, n);
	}
	async flush() {
		this.guard("Queue.flush"), await this.gpu.onSubmittedWorkDone?.(), this.guard("Queue.flush");
	}
}, 
// node_modules/@vgpu/core/dist/shader.js
ae = class {
	gpu;
	resolved;
	constructor(e, t) {
		this.gpu = e, this.resolved = t;
	}
	dispose() {}
	get kind() {
		return this.resolved.kind;
	}
	get source() {
		return this.resolved.source;
	}
	get code() {
		return this.resolved.wgsl;
	}
	get entryPoints() {
		return this.resolved.entryPoints;
	}
	get stats() {
		return this.resolved.stats;
	}
}, 
// node_modules/@vgpu/core/dist/texture-options.js
oe = /* @__PURE__ */ new Set([
	"copy_src",
	"copy_dst",
	"texture_binding",
	"storage_binding",
	"render_attachment"
]), se = /* @__PURE__ */ new Set([
	"rgba8unorm",
	"rgba8snorm",
	"rgba8uint",
	"rgba8sint",
	"rgba16float",
	"rgba16uint",
	"rgba16sint",
	"rgba32float",
	"rgba32uint",
	"rgba32sint",
	"r32float",
	"r32uint",
	"r32sint",
	"rg32float",
	"rg32uint",
	"rg32sint"
]), ce = /* @__PURE__ */ new Set([
	"r8unorm",
	"r8snorm",
	"r8uint",
	"r8sint",
	"rg8unorm",
	"rg8snorm",
	"rg8uint",
	"rg8sint",
	"r16uint",
	"r16sint",
	"r16float",
	"rg16uint",
	"rg16sint",
	"rg16float",
	"rgb10a2uint",
	"rgb10a2unorm",
	"rg11b10ufloat",
	"r16unorm",
	"r16snorm",
	"rg16unorm",
	"rg16snorm",
	"rgba16unorm",
	"rgba16snorm"
]);
function le(e) {
	return Object.freeze({
		...e,
		size: Object.freeze([...e.size]),
		usage: Object.freeze([...e.usage]),
		...e.viewFormats === void 0 ? {} : { viewFormats: Object.freeze([...e.viewFormats]) }
	});
}
function ue(e) {
	return [
		e.size[0],
		e.kind === "1d" ? 1 : e.size[1],
		e.kind === "2d-array" ? e.layers : e.kind === "3d" ? e.size[2] : 1
	];
}
function de(e) {
	return typeof e == "number" && Number.isSafeInteger(e) && e > 0;
}
// node_modules/@vgpu/core/dist/texture.js
var fe = Symbol.for("vgpu/Texture"), pe = class {
	device;
	ownership;
	[fe] = !0;
	destroySignal = new d();
	identity = u("texture");
	currentGpu;
	currentOptions;
	defaultView = null;
	destroyed = !1;
	constructor(e, t, n, r = "owned") {
		this.device = e, this.ownership = r, this.currentGpu = t, this.currentOptions = le(n);
	}
	get gpu() {
		return this.currentGpu;
	}
	get options() {
		return this.currentOptions;
	}
	get size() {
		return this.options.size;
	}
	get format() {
		return this.options.format;
	}
	get usage() {
		return this.options.usage;
	}
	get mipLevelCount() {
		return this.options.mipLevelCount ?? 1;
	}
	get sampleCount() {
		return this.options.sampleCount ?? 1;
	}
	get kind() {
		return this.options.kind;
	}
	get layers() {
		return this.options.kind === "2d-array" ? this.options.layers : 1;
	}
	get dimension() {
		return this.options.kind === "2d-array" ? "2d" : this.options.kind;
	}
	get viewFormats() {
		return this.options.viewFormats ?? [];
	}
	get label() {
		return this.options.label;
	}
	get resourceIdentity() {
		return this.identity;
	}
	onDestroy(e) {
		return this.destroySignal.onDestroy(this, e);
	}
	get view() {
		return this.assertAlive(), this.defaultView ??= this.createView(), this.defaultView;
	}
	createView(e) {
		return this.assertAlive("Texture.createView"), this.gpu.createView(this.kind === "2d-array" ? {
			...e,
			dimension: e?.dimension ?? "2d-array"
		} : e);
	}
	async read(e) {
		this.assertAlive("Texture.read");
		let t = await this.device.readback.readTexture(this.gpu, e);
		return this.assertAlive("Texture.read"), t;
	}
	async readFloats(e) {
		this.assertAlive("Texture.readFloats");
		let t = C(this.options.format, "Texture.readFloats"), { size: n } = _(this.gpu, e, "Texture.readFloats");
		return v(n[0] * n[1] * n[2] * t.components * 4, this.device.gpu.limits?.maxBufferSize, "Texture.readFloats"), w(await this.read(e), this.options.format);
	}
	destroy() {
		if (!this.destroyed) {
			this.destroyed = !0, this.defaultView = null;
			try {
				this.destroySignal.emit(this);
			} finally {
				this.ownership !== "external" && !c(this.gpu) && this.gpu.destroy();
			}
		}
	}
	dispose() {
		this.destroy();
	}
	assertAlive(e = "Texture") {
		if (this.destroyed) throw new Z({
			code: "VGPU-CORE-TEXTURE-DESTROYED",
			message: "Texture is destroyed",
			where: e
		});
		this.device.assertUsable?.(e);
	}
}, 
// node_modules/@vgpu/core/dist/device.js
me = class {
	gpu;
	adapterInfo;
	queue;
	readback;
	isCompatibilityMode;
	scopes = [];
	ownership;
	state = "alive";
	lossInfo;
	observeLoss = !0;
	lossObservers = /* @__PURE__ */ new Set();
	constructor(e, t = null, n = "owned", r = {}) {
		this.gpu = e, this.adapterInfo = t, Object.defineProperty(this, "assertUsable", { value: (e) => this.#e(e) }), Object.defineProperty(this, "onObservedLoss", { value: (e) => this.state === "lost" && this.lossInfo ? (e(this.lossInfo), () => void 0) : !this.observeLoss || this.state !== "alive" ? () => void 0 : (this.lossObservers.add(e), () => {
			this.lossObservers.delete(e);
		}) }), this.ownership = typeof n == "string" ? n : "owned";
		let i = typeof n == "string" ? r : n;
		this.isCompatibilityMode = i.isCompatibilityMode ?? !1, this.queue = new ie(e.queue, (e) => this.#e(e)), this.readback = new b(e);
		let a = e.lost;
		a && typeof a.then == "function" && Promise.resolve(a).then((e) => {
			if (!this.observeLoss || this.state !== "alive") return;
			this.lossInfo = e, this.state = "lost";
			let t = [...this.lossObservers];
			this.lossObservers.clear();
			for (let n of t) try {
				n(e);
			} catch {}
		}, () => void 0);
	}
	get limits() {
		return this.#e("Device.limits"), this.gpu.limits;
	}
	get features() {
		return this.#e("Device.features"), this.gpu.features;
	}
	createShader(e) {
		this.#e("Device.createShader");
		let t = typeof e == "string" ? (
		// node_modules/@vgpu/wgsl/dist/compile.js
		function(e) {
			if (function(e) {
				let t = e.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").trimStart();
				return t.startsWith("import ") || t.startsWith("import{");
			}(e)) throw function() {
				let e = /* @__PURE__ */ Error("Runtime WGSL strings cannot contain import statements. Use a build-time loader or @vgpu/wgsl/runtime.");
				return e.name = "VGPUWGSLRuntimeImportError", e.code = "VGPU-WGSL-RUNTIME-IMPORT", e.severity = "error", e.source = "wgsl", e;
			}();
			let t = {
				version: 1,
				mappings: []
			}, n = {
				version: 1,
				modules: [{
					path: "<runtime>",
					text: e
				}],
				diagnostics: [],
				sourceMap: t,
				cacheKey: function(e) {
					let t = 0x811c9dc5;
					for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
					return { default: `vgpu-wgsl-1:${(t >>> 0).toString(16).padStart(8, "0")}` };
				}(e)
			};
			return {
				kind: "wgsl",
				wgsl: e,
				source: {
					text: e,
					path: "<runtime>",
					imports: []
				},
				ast: n,
				sourceMap: t,
				diagnostics: [],
				cacheKey: n.cacheKey,
				entryPoints: function(e) {
					let t = [], n = function(e) {
						let t = 0;
						return () => {
							for (; t < e.length;) {
								let n = t;
								if (/\p{Pat_WS}/u.test(e[n])) {
									t++;
									continue;
								}
								if (e.startsWith("//", n)) {
									for (; t < e.length && !/[\n-\r\u0085\u2028\u2029]/.test(e[t]);) t++;
									continue;
								}
								if (e.startsWith("/*", n)) {
									t += 2;
									let n = 1;
									for (; t < e.length && n > 0;) e.startsWith("/*", t) ? (n++, t += 2) : e.startsWith("*/", t) ? (n--, t += 2) : t++;
									continue;
								}
								m.lastIndex = n;
								let r = m.exec(e);
								return r ? (t = m.lastIndex, r[0]) : (t++, e[n]);
							}
						};
					}(e);
					for (let e = n(); e !== void 0; e = n()) {
						let r = !1;
						for (; e === "@";) if (/^(vertex|fragment|compute)$/.test(n()) && (r = !0), (e = n()) === "(") {
							if (!h(n)) return t;
							e = n();
						}
						if (e === "fn") {
							let i = n();
							e = n(), r && e === "(" && i && m.test(i) && t.push(i);
						}
						g(n, e);
					}
					return t;
				}(e),
				stats: {
					lines: e.split(/\r?\n/).length,
					bytes: new TextEncoder().encode(e).byteLength,
					bindGroups: 0
				}
			};
		})(e) : e;
		return new ae(this.gpu.createShaderModule({ code: t.wgsl }), t);
	}
	createTexture(e) {
		this.#e("Device.createTexture"), function(e, t) {
			let n = (e, t, n) => {
				throw new Z({
					code: e,
					message: t,
					fix: n,
					where: "Device.createTexture"
				});
			};
			e && [
				"1d",
				"2d",
				"3d",
				"2d-array"
			].includes(e.kind) || n("VGPU-TEXTURE-KIND-REQUIRED", "Texture kind must be explicit.", "Pass kind: \"1d\", \"2d\", \"3d\", or \"2d-array\"."), "dimension" in e && n("VGPU-TEXTURE-KIND-REQUIRED", "Texture dimension has been replaced by kind.", "Use kind and, for \"2d-array\", a separate layers count.");
			let r = e.kind === "1d" ? 1 : e.kind === "3d" ? 3 : 2;
			Array.isArray(e.size) && e.size.length === r && Array.from(e.size).every(de) || n("VGPU-TEXTURE-SIZE-REQUIRED", `Texture ${e.kind} needs ${r} positive integer spatial dimensions.`, "Pass size with exactly the spatial dimensions of kind; put array layers in layers."), (e.kind === "2d-array" ? !de(e.layers) : e.layers !== void 0) && n("VGPU-TEXTURE-LAYERS-INVALID", "Only 2d-array textures take a positive integer layers count.", "Use kind: \"2d-array\", size: [width, height], layers: count."), Array.isArray(e.usage) && e.usage.length !== 0 && Array.from(e.usage).every((e) => oe.has(e)) || n("VGPU-TEXTURE-USAGE-REQUIRED", "Texture usage must be a nonempty list of known capabilities.", "Pass explicit usage, such as [\"texture_binding\", \"copy_dst\"]. No capabilities are added automatically."), typeof e.format == "string" && e.format || n("VGPU-TEXTURE-FORMAT-REQUIRED", "Texture format is required.", "Pass an explicit GPUTextureFormat, such as \"rgba16float\".");
			let i = e.mipLevelCount ?? 1, a = e.kind === "1d" ? 1 : Math.floor(Math.log2(Math.max(...e.size))) + 1;
			(!de(i) || i > a) && n("VGPU-TEXTURE-MIPS-INVALID", `mipLevelCount must be between 1 and ${a}.`, "Omit mipLevelCount for the base level, or request a valid allocation count. Contents are not generated automatically.");
			let o = e.sampleCount ?? 1;
			o !== 1 && o !== 4 && n("VGPU-TEXTURE-SAMPLES-INVALID", "sampleCount must be 1 or 4.", "Omit sampleCount for single-sample storage."), o === 4 && (e.kind !== "2d" || i !== 1 || !e.usage.includes("render_attachment") || e.usage.includes("storage_binding")) && n("VGPU-TEXTURE-SAMPLES-INVALID", "MSAA requires a 2d render attachment with one mip and no storage_binding.", "Use a single-sample texture for storage, arrays or volumes; resolve MSAA into a separate texture."), e.kind === "1d" && (e.usage.includes("render_attachment") || /^(depth|stencil|bc|etc2|eac|astc)/.test(e.format)) && n("VGPU-TEXTURE-KIND-INVALID", "1d textures cannot be render attachments or use depth/stencil/compressed formats.", "Use a 2d texture or a plain color format with non-attachment usage.");
			let s = ue(e), c = e.kind === "1d" ? "maxTextureDimension1D" : e.kind === "3d" ? "maxTextureDimension3D" : "maxTextureDimension2D", l = t.limits?.[c];
			(l !== void 0 && e.size.some((e) => e > l) || e.kind === "2d-array" && t.limits?.maxTextureArrayLayers !== void 0 && s[2] > t.limits.maxTextureArrayLayers) && n("VGPU-TEXTURE-LIMIT", "Texture dimensions or layers exceed enabled device limits.", "Reduce the allocation or request sufficient limits when initializing the device.");
			let u = (e) => t.features?.has(e) ?? !1;
			e.usage.includes("storage_binding") && !se.has(e.format) && !(e.format === "bgra8unorm" && u("bgra8unorm-storage")) && !(ce.has(e.format) && u("texture-formats-tier1")) && n("VGPU-TEXTURE-STORAGE-FORMAT", `Format ${e.format} does not support storage_binding with the enabled features.`, "Choose a supported storage format, enable the required format feature, or explicitly omit storage_binding from usage."), e.viewFormats === void 0 || Array.isArray(e.viewFormats) && Array.from(e.viewFormats).every((t) => typeof t == "string" && t.replace(/-srgb$/, "") === e.format.replace(/-srgb$/, "")) || n("VGPU-TEXTURE-VIEW-FORMAT", "viewFormats must list formats compatible with the texture format.", "Only the same format or its compatible linear/sRGB counterpart is allowed; native device restrictions also apply.");
		}(e, this.gpu);
		let t = le(e);
		return new pe(this, this.gpu.createTexture(function(e) {
			let [t, n, r] = ue(e), i = {
				label: e.label,
				size: {
					width: t,
					height: n,
					depthOrArrayLayers: r
				},
				dimension: e.kind === "2d-array" ? "2d" : e.kind,
				format: e.format,
				usage: o(e.usage)
			};
			return e.mipLevelCount !== void 0 && (i.mipLevelCount = e.mipLevelCount), e.sampleCount !== void 0 && (i.sampleCount = e.sampleCount), e.viewFormats !== void 0 && (i.viewFormats = [...e.viewFormats]), e.kind === "2d-array" && (i.textureBindingViewDimension = "2d-array"), i;
		}(t)), t);
	}
	createBuffer(e) {
		this.#e("Device.createBuffer");
		let t = !Number.isFinite(e.size) || e.size <= 0 ? he("Buffer size must be greater than zero.") : e.usage.length === 0 ? he("Buffer usage must not be empty.") : null;
		t && this.captureError(t);
		let n = t ? (
		// node_modules/@vgpu/core/dist/mock-gpu.js
		function(e) {
			return {
				size: e,
				usage: cb(["copy_src", "copy_dst"])
			};
		})(Math.max(4, e.size || 4)) : {
			label: e.label,
			size: e.size,
			usage: cb(e.usage)
		};
		return new f(this, this.gpu.createBuffer(n), e);
	}
	wrapBuffer(e) {
		if (this.#e("Device.wrapBuffer"), !(!(typeof e != "object" && typeof e != "function" || e === null) && Number.isSafeInteger(e.size) && (e.size ?? -1) >= 0 && Number.isSafeInteger(e.usage) && (e.usage ?? -1) >= 0 && typeof e.destroy == "function")) throw new Z({
			code: "VGPU-EXTERNAL-BUFFER-INVALID",
			message: "Device.wrapBuffer requires a GPUBuffer with finite size and usage properties.",
			where: "Device.wrapBuffer",
			fix: "Pass a live GPUBuffer created for this GPUDevice."
		});
		let t = {
			size: e.size,
			usage: function(e) {
				return ge.filter((t) => (e & cb([t])) !== 0);
			}(e.usage),
			...e.label ? { label: e.label } : {}
		};
		return new f(this, e, t, "external");
	}
	pushErrorScope(e) {
		this.#e("Device.pushErrorScope"), this.scopes.push([]), this.gpu.pushErrorScope?.(e);
	}
	async popErrorScope() {
		this.#e("Device.popErrorScope");
		let e = this.scopes.pop(), t = await this.gpu.popErrorScope?.();
		return this.#e("Device.popErrorScope"), e?.[0] ?? (t ? new Z({
			code: "VGPU-CORE-VALIDATION",
			message: t.message,
			where: "GPUDevice.popErrorScope",
			cause: t
		}) : null) ?? null;
	}
	#e(e) {
		if (this.state === "alive") return;
		if (this.state === "disposed") throw new Z({
			code: "VGPU-DEVICE-DISPOSED",
			message: "The GPU device wrapper has been disposed.",
			where: e,
			fix: "Create a new Gpu instance before performing more work."
		});
		let t = this.lossInfo?.reason, n = this.lossInfo?.message;
		throw new Z({
			code: "VGPU-DEVICE-LOST",
			message: `The GPU device was lost${t ? ` (${t})` : ""}${n ? `: ${n}` : "."}`,
			where: e,
			cause: this.lossInfo,
			fix: "Create a new Gpu with init(), then recreate its resources and restart the loop."
		});
	}
	destroy() {
		if (this.state === "disposed") return;
		let e = this.state === "lost";
		this.state = "disposed", this.observeLoss = !1, this.lossObservers.clear(), this.scopes.length = 0, this.readback.destroy(), this.ownership === "owned" && !e && this.gpu.destroy();
	}
	dispose() {
		this.destroy();
	}
	captureError(e) {
		let t = this.scopes.at(-1);
		if (t) t.push(e);
		else throw e;
	}
};
function he(e) {
	return new Z({
		code: "VGPU-CORE-INVALID-USAGE",
		message: e,
		where: "Device.createBuffer"
	});
}
var ge = [
	"map_read",
	"map_write",
	"copy_src",
	"copy_dst",
	"index",
	"vertex",
	"uniform",
	"storage",
	"indirect",
	"query_resolve"
], 
// node_modules/@vgpu/core/dist/bind-group-metadata.js
_e = /* @__PURE__ */ new WeakMap(), et = /* @__PURE__ */ new WeakMap();
function tt(e) {
	return _e.get(e);
}
function nt(e) {
	return et.get(e);
}
// node_modules/vgpu/dist/errors.js
var E = class extends ur {};
function rt(e, t, n = "resource") {
	return new E({
		code: "VGPU-R1-BINDING-DESTROYED",
		message: `Binding '${t.name}' (@group(${t.group}) @binding(${t.binding})) in '${e}' refers to destroyed resource '${n}'.`,
		where: `${e}.${t.name}`,
		fix: `Create a live resource and call set({ ${t.name}: replacement }). Direct attachment references do not follow target.resize(); bind the Target itself to follow replacements. Re-record bundles that captured the old resource.`,
		detail: {
			binding: t.binding,
			bindingName: t.name,
			resourceName: n
		}
	});
}
function it(e, t, n, r, i, a) {
	let o = t === "vertex" ? "Vertex" : "Fragment", s = t === "vertex" ? "VERTEX" : "FRAGMENT", c = `maxStorageBuffersIn${o}Stage`;
	return new E({
		code: `VGPU-LIMIT-STORAGE-${s}`,
		message: `${o} entry '${n}' in '${e}' uses ${r} storage buffer(s), but device limit ${c} is ${i}.`,
		fix: t === "vertex" ? `Request init({ requiredLimits: { ${c}: ${r} } }) if the adapter supports it, or move vertex data to geometry(gpu, ...) vertex streams.` : `Request init({ requiredLimits: { ${c}: ${r} } }) if the adapter supports it, or reduce fragment storage buffers.`,
		where: `${e}.pipelineLayout`,
		detail: {
			stage: t,
			entryPoint: n,
			count: r,
			limit: i,
			bindings: a.map(({ name: e, group: t, binding: n }) => ({
				name: e,
				group: t,
				binding: n
			}))
		}
	});
}
function at(e, t) {
	return new E({
		code: "VGPU-R1-OWNERSHIP-FLIP",
		message: `\`${e}\` is ${t === "lib" ? "lib-owned by its first JS set()" : "user-owned by its first resource set()"}; ownership cannot change. ${t === "lib" ? `Fix: pass a resource from the start: wave.set({ ${e}: new Uniform(gpu.device, { size: 4 }) }).` : `Fix: pass JS values from the first set(): wave.set({ ${e}: jsValue }).`}`,
		where: "set"
	});
}
function ot(e, t, n) {
	return new E({
		code: "VGPU-R4-GROUP-VALIDATION",
		message: `WebGPU rejected claimed group ${t} in '${e}'.`,
		fix: `Build from ${e}.layout(${t}); pass offsets via p.draw(draw, { offsets: { ${t}: [...] } }).`,
		where: `${e}.draw`,
		cause: n,
		detail: {
			drawLabel: e,
			group: t
		}
	});
}
function st(e, t) {
	return new E({
		code: "VGPU-BLEND-INVALID",
		message: `Invalid blend '${String(t)}' in '${e}'.`,
		fix: "Use \"alpha\", \"additive\", \"premultiplied\", or { color, alpha? } components.",
		where: "draw"
	});
}
function ct(e, t) {
	return new E({
		code: "VGPU-BLEND-CONSTANT-INVALID",
		message: `Invalid blendConstant in '${e}': ${t}`,
		fix: "Use [r, g, b, a] finite numbers with a blend whose color or alpha uses \"constant\"/\"one-minus-constant\"; omit it to keep the pass default (0, 0, 0, 0).",
		where: "draw"
	});
}
function lt(e, t) {
	return new E({
		code: "VGPU-DRAW-DISPOSED",
		message: `Draw '${e}' has been disposed.`,
		where: `${e}.${t}`,
		fix: "Create a new draw(gpu, ...) or effect(gpu, ...); disposed render units cannot be reused.",
		detail: { label: e }
	});
}
function ut(e, t) {
	return new E({
		code: "VGPU-COMPUTE-DISPOSED",
		message: `Compute '${e}' has been disposed.`,
		where: `${e}.${t}`,
		fix: "Create a new compute(gpu, ...); disposed computes cannot be reused.",
		detail: { label: e }
	});
}
function dt(e, t) {
	return new E({
		code: "VGPU-WRITEMASK-INVALID",
		message: `Invalid writeMask ${t} in '${e}'.`,
		fix: "Use an array of r/g/b/a; omit it for all channels.",
		where: "draw"
	});
}
function ft(e, t, n = "draw") {
	return new E({
		code: "VGPU-COLORS-INVALID",
		message: `Invalid colors in '${e}': ${t}`,
		fix: "Use one { blend?, writeMask? } or null entry per color attachment of the target, aligned by index; omit colors to apply the top-level blend/writeMask to every attachment.",
		where: n
	});
}
function pt(e, t) {
	return new E({
		code: "VGPU-UNCLIPPED-DEPTH-INVALID",
		message: `Invalid unclippedDepth in '${e}': ${t}`,
		fix: "Use a boolean. unclippedDepth: true needs the \"depth-clip-control\" device feature — request it with init({ requiredFeatures: [\"depth-clip-control\"] }) on an adapter that supports it. Omit the option to keep depth clipping.",
		where: "draw"
	});
}
function mt(e, t) {
	return new E({
		code: "VGPU-DEPTH-INVALID",
		message: `Invalid depth in '${e}': ${t}`,
		fix: "Use false or { write?, compare?, bias?, biasSlopeScale?, biasClamp? }; omit it for { write: true, compare: \"less-equal\" }.",
		where: "draw"
	});
}
function ht(e, t, n = "draw") {
	return new E({
		code: "VGPU-STENCIL-INVALID",
		message: `Invalid stencil in '${e}': ${t}`,
		fix: "Use { front?, back?, readMask?, writeMask?, ref? } with GPUCompareFunction/GPUStencilOperation faces and u32 masks, against a target whose depth format has a stencil aspect (depth: \"depth24plus-stencil8\"); omit it for WebGPU's pass-through defaults.",
		where: n
	});
}
function gt(e, t, n = "draw") {
	return new E({
		code: "VGPU-MULTISAMPLE-INVALID",
		message: `Invalid multisample in '${e}': ${t}`,
		fix: "Use { alphaToCoverage?, mask? }: alphaToCoverage needs a target created with msaa: true, and mask must be an integer in [0, 0xFFFFFFFF] (bits above the target's sampleCount are ignored). Omit multisample for full-coverage defaults.",
		where: n
	});
}
function _t(e, t, n = "draw") {
	return new E({
		code: "VGPU-CONSTANTS-INVALID",
		message: `Invalid constants in '${e}': ${t}`,
		fix: "Key WGSL `override` constants by name, or by the decimal string of N when the declaration has @id(N); values are finite numbers or booleans, converted to the override's WGSL type (bool/i32/u32/f32/f16). Every override without a default value must be provided. Omit constants to keep the WGSL defaults.",
		where: n
	});
}
function en(e, t, n = "draw") {
	return new E({
		code: "VGPU-ENTRY-INVALID",
		message: `Invalid entry in '${e}': ${t}`,
		fix: "Use a matching stage name: draw { vertex?, fragment? }, effect { fragment? }, compute string. Defaults prefer vs_main/fs_main/cs_main, otherwise first-in-stage.",
		where: n
	});
}
function tn(e, t, n) {
	return new E({
		code: "VGPU-INDIRECT-INVALID",
		message: `Invalid indirect in '${e}': ${t}`,
		fix: "Pass a storage buffer created with storage(gpu, bytes, { indirect: true }) — bare, or as { buffer, offset? } with a 4-aligned byte offset — sized so the GPU-read arguments fit: 16 bytes for drawIndirect, 20 for drawIndexedIndirect, 12 for dispatchWorkgroupsIndirect. Omit indirect to use CPU-side counts.",
		where: n
	});
}
function nn(e, t = "expected a number in [0, 1].", n = "Use 1 (default), or 0 with depth: { compare: \"greater\" } for reversed-Z.") {
	return new E({
		code: "VGPU-PASS-CLEARDEPTH-INVALID",
		message: `clearDepth received ${String(e)}; ${t}`,
		fix: n,
		where: "Frame.pass"
	});
}
function rn(e) {
	return new E({
		code: "VGPU-PASS-VIEWPORT-INVALID",
		message: `Invalid viewport: ${e}`,
		fix: "Use { x?, y?, width, height, minDepth?, maxDepth? } finite numbers within device limits; omit it for the full target.",
		where: "Frame.pass"
	});
}
function an(e) {
	return new E({
		code: "VGPU-PASS-SCISSOR-INVALID",
		message: `Invalid scissor: ${e}`,
		fix: "Use [x, y, width, height] non-negative integers with x + width and y + height within the target's current pixel size; omit it for the full target.",
		where: "Frame.pass"
	});
}
function on(e) {
	return new E({
		code: "VGPU-PASS-CLEARSTENCIL-INVALID",
		message: `clearStencil ${e}`,
		fix: "Use an integer in [0, 0xFFFFFFFF] on a target whose depth format has a stencil aspect, e.g. depth: \"depth24plus-stencil8\"; the value is masked to the stencil aspect's bit width.",
		where: "Frame.pass"
	});
}
function sn(e, t, n = "Frame.pass") {
	return new E({
		code: "VGPU-PASS-DEPTH-READONLY",
		message: `depthReadOnly ${e}`,
		fix: t,
		where: n
	});
}
function cn(e, t, n = "timer") {
	return new E({
		code: "VGPU-TIMER-INVALID",
		message: `Invalid timer use: ${e}`,
		fix: t,
		where: n
	});
}
function ln(e, t, n = "visibility") {
	return new E({
		code: "VGPU-VIS-INVALID",
		message: `Invalid visibility use: ${e}`,
		fix: t,
		where: n
	});
}
function un(e = "Frame.pass") {
	return new E({
		code: "VGPU-TARGET-REQUIRED",
		message: "Target required. Fix: pass surface(gpu, canvas) or target(gpu, { size }) as { target }.",
		where: e
	});
}
function dn(e, t) {
	return function(e, t, n, r) {
		return new E({
			code: e,
			message: `${e}: ${n}`,
			fix: r,
			where: t
		});
	}("VGPU-MESH-RANGE-INVALID", e, t, "Use index ranges for indexed geometries, vertex ranges otherwise, within geometry counts.");
}
function fn(e, t, n) {
	return new E({
		code: "VGPU-COMPILE-FAILED",
		message: "WebGPU pipeline compilation failed.",
		fix: "Check WGSL, pipeline bindings, device limits, and render target/vertex layouts when applicable.",
		where: e,
		cause: t,
		detail: n ? { signature: n } : void 0
	});
}
function pn(e) {
	return new E({
		code: "VGPU-COMPILE-DISPOSED",
		message: "GPU disposed during pipeline compilation.",
		where: e
	});
}
function mn(e, t) {
	return new E({
		code: "VGPU-COMPILE-SIGNATURE-INVALID",
		message: `Invalid TargetSignature: ${t}`,
		fix: "Pass { colors, depth?, sampleCount?:1|4 } or a Target.",
		where: e
	});
}
function hn() {
	return new E({
		code: "VGPU-TARGET-SIZE-REQUIRED",
		message: "Target size required. Fix: target(gpu, { size: [w,h] }); update surface-derived targets in onResize.",
		where: "target"
	});
}
function gn(e) {
	return new E({
		code: "VGPU-SURFACE-NOT-IN-FRAME",
		message: "Surface targets are only available inside frame(gpu).",
		fix: "Encode surface draws inside frame(gpu, ...); compile(surface) and bundle(gpu, { target: surface }, ...) can prepare outside a frame.",
		where: e
	});
}
function _n(e) {
	return new E({
		code: "VGPU-ASYNC-FRAME-CALLBACK",
		message: `${e} callbacks must be synchronous.`,
		where: e,
		fix: "Await preparation before frame()/frameLoop(); keep the frame callback synchronous."
	});
}
function er() {
	return new E({
		code: "VGPU-FRAME-REENTRANT",
		message: "Nested frame(gpu) is invalid. Fix: queue work for the next frame.",
		where: "frame"
	});
}
function tr(e) {
	return new E({
		code: "VGPU-FRAME-CANCELED",
		message: "the frame was canceled; its command encoder was dropped and nothing more can be encoded or submitted on it.",
		fix: "Open a new frame(gpu) for further work; cancel() is the last operation on a frame.",
		where: e
	});
}
function nr(e) {
	return new E({
		code: "VGPU-FRAME-PASS-ACTIVE",
		message: "the frame cannot be canceled while a pass callback is active.",
		fix: "Return from the frame.pass(...) callback first, then call frame.cancel(); this keeps pass descriptor resources alive until the pass is closed.",
		where: e
	});
}
function rr(e) {
	return new E({
		code: "VGPU-FRAME-SUBMITTED",
		message: "the frame was already submitted; submitted GPU work cannot be canceled.",
		fix: "Call cancel() only on a frame you decided not to submit; the frame you did submit needs no cleanup.",
		where: e
	});
}
function D(e, t, n) {
	return new E({
		code: "VGPU-R1-BINDING-INCOMPATIBLE-RESOURCE",
		message: `binding \`${e.name}\` @group(${e.group}) @binding(${e.binding}) needs ${t}.`,
		fix: n,
		where: "set"
	});
}
function O(e, t, n) {
	return new E({
		code: "VGPU-RING1-UNSUPPORTED",
		message: t,
		fix: n,
		where: e
	});
}
function ir() {
	return new E({
		code: "VGPU-SHADER-SOURCE-UNPREPARED",
		message: "The renderer requires a prepared ShaderSource v2, but received raw WGSL or a v1 artifact.",
		fix: "Use a compatible @vgpu/wgsl loader, rebuild shader assets, or call prepareShader() from @vgpu/wgsl/prepare.",
		where: "shader source"
	});
}
function ar(e, t) {
	return new E({
		code: "VGPU-SHADER-SOURCE-INVALID",
		message: `Invalid ShaderSource field '${e}': ${t}.`,
		fix: "Regenerate the shader artifact with a compatible @vgpu/wgsl producer.",
		where: "shader source",
		detail: {
			path: e,
			reason: t
		}
	});
}
function or(e) {
	return new E({
		code: "VGPU-R1-STORAGE-ALIASING",
		message: "`src` and writable `dst` alias. Fix: alternate them with pingPongStorage(gpu).",
		where: e
	});
}
// node_modules/vgpu/dist/lifecycle.js
function k(e, t) {
	e.assertUsable(t);
}
function sr(e, t, n) {
	e.assertUsable(t, n);
}
// node_modules/vgpu/dist/submitted-work-done.js
function cr(e) {
	try {
		return e.gpu.queue.onSubmittedWorkDone?.() ?? Promise.resolve();
	} catch (e) {
		return Promise.reject(e);
	}
}
// node_modules/vgpu/dist/kernel.js
var lr = [
	"scheduler",
	"resource",
	"service"
];
function e(e) {
	return { name: e };
}
var dr = /* @__PURE__ */ new WeakMap(), fr = class {
	device;
	#e = /* @__PURE__ */ new Map();
	#t = new Map(lr.map((e) => [e, /* @__PURE__ */ new Set()]));
	#n = /* @__PURE__ */ new Set();
	#r = /* @__PURE__ */ new Set();
	#i = /* @__PURE__ */ new Set();
	#a = /* @__PURE__ */ new Set();
	#o;
	#s;
	lost;
	#c = !1;
	#l;
	constructor(e) {
		this.device = e;
		let t;
		this.lost = new Promise((e) => {
			t = e;
		}), this.#s = t, this.#o = function(e, t) {
			return e.onObservedLoss(t);
		}(e, (e) => {
			if (this.#c || this.#l) return;
			this.#l = e;
			let t = [...this.#a];
			this.#a.clear();
			for (let e of t) try {
				e();
			} catch {}
			this.#s(e);
		});
	}
	get disposed() {
		return this.#c;
	}
	service(e, t) {
		let n = this.#e.get(e);
		if (n !== void 0) return n;
		let r = t(this);
		return this.#e.set(e, r), r;
	}
	peekService(e) {
		return this.#e.get(e);
	}
	own(e, t) {
		let n = this.#t.get(e);
		return n.add(t), () => {
			n.delete(t);
		};
	}
	stopOnLoss(e) {
		return this.#l || this.#c ? (e(), () => void 0) : (this.#a.add(e), () => {
			this.#a.delete(e);
		});
	}
	addErrorListener(e) {
		return this.#n.add(e), () => {
			this.#n.delete(e);
		};
	}
	reportError(e) {
		if (this.#c) return Promise.resolve();
		let t = Promise.resolve().then(() => {
			let t = [...this.#n];
			if (!t.length) console.error(e);
			else for (let n of t) try {
				n(e);
			} catch (e) {
				console.error(e);
			}
		});
		return this.trackDelivery(t);
	}
	trackDelivery(e) {
		let t = Promise.resolve(e).then(() => void 0, (e) => {
			console.error(e);
		});
		return this.#r.add(t), t.finally(() => this.#r.delete(t)), t;
	}
	registerSettledSource(e) {
		return this.#i.add(e), () => {
			this.#i.delete(e);
		};
	}
	async settled() {
		let e = !this.#c && function(e) {
			try {
				return k(e, "Device"), !0;
			} catch {
				return !1;
			}
		}(this.device) ? cr(this.device) : void 0, t = [...this.#i], n = [...this.#r, ...t.flatMap((e) => {
			try {
				return e();
			} catch (e) {
				return [Promise.reject(e)];
			}
		})];
		e && n.push(e), await Promise.allSettled(n);
	}
	dispose() {
		if (!this.#c) {
			this.#c = !0, this.#o();
			for (let e of lr) {
				let t = this.#t.get(e);
				for (let e of [...t]) e();
				t.clear();
			}
			this.#e.clear(), this.#i.clear(), this.#a.clear(), this.#n.clear(), this.device.dispose();
		}
	}
};
async function pr(e, t = {}, n) {
	return function(e) {
		let t = new fr(e), n = {
			device: e,
			gpu: e.gpu,
			lost: t.lost,
			get disposed() {
				return t.disposed;
			},
			onError: (e) => t.addErrorListener(e),
			settled: () => t.settled(),
			dispose: () => {
				t.dispose();
			}
		};
		return dr.set(n, t), n;
	}(await mr(e, t, n));
}
async function mr(e, t, n) {
	if (t.adapter || n) return (t.adapter ?? n()).requestDevice(t);
	if (e === "browser") return hr(t);
	throw O("init", `init(${e}) requires adapterFactory.`);
}
async function hr(e) {
	let t = await globalThis.navigator.gpu?.requestAdapter({ powerPreference: e.powerPreference });
	if (!t) throw O("init", "navigator.gpu.requestAdapter() returned null.");
	return function(e, t) {
		if (!e) return;
		let n = (t ?? []).filter((t) => !e.has(t));
		if (n.length) throw function(e) {
			return new ur({
				code: "VGPU-FEATURE-UNSUPPORTED",
				message: `Adapter does not support requested feature(s): ${e.map((e) => `"${e}"`).join(", ")}.`,
				fix: "Remove the unsupported name(s) from init({ requiredFeatures: [...] }) or run on an adapter that supports them; gate optional code paths on device.features after init.",
				where: "init"
			});
		}(n);
	}(t.features, e.requiredFeatures), new me(await t.requestDevice({
		requiredFeatures: e.requiredFeatures,
		requiredLimits: e.requiredLimits
	}), t.info ?? null);
}
// node_modules/vgpu/dist/draw-protocols.js
var gr = Symbol("vgpu.bindingResource");
function _r(e) {
	return typeof (typeof e == "object" && e ? e[gr] : void 0) == "function" ? e : void 0;
}
var ei = Symbol("vgpu.surfaceTarget"), ti = Symbol("vgpu.targetSignature");
function ni(e) {
	let t = typeof e == "object" && e ? e[ti] : void 0;
	return typeof t == "function" ? t.call(e) : void 0;
}
var ri = Symbol("vgpu.geometry.layoutResolver"), ii = Symbol("vgpu.geometry.liveness");
// node_modules/vgpu/dist/live-kernel.js
function A(e, t) {
	let n = function(e) {
		let t = dr.get(e);
		if (!t) throw new E({
			code: "VGPU-GPU-FOREIGN",
			message: "This object was not created by init(); it has no vgpu kernel.",
			fix: "Pass the gpu returned by init() from vgpu, vgpu/node or vgpu/mock.",
			where: "gpu"
		});
		return t;
	}(e);
	if (n.disposed) throw ai(t);
	return k(n.device, t), n;
}
function ai(e) {
	return new E({
		code: "VGPU-GPU-DISPOSED",
		message: `${e}() ran after gpu.dispose(); the device and everything it owned are gone.`,
		fix: "Create resources before disposing the gpu, or init() a new one.",
		where: e
	});
}
function oi(e, t, n, r) {
	let i = e.own("resource", () => n(t));
	return r?.(i), t;
}
// node_modules/vgpu/dist/binding-lifetime.js
var si = 16, ci = /* @__PURE__ */ new WeakMap();
function li(e, t) {
	let n = e.records.get(t);
	if (n) {
		e.finalizer.unregister(n.token);
		for (let r of n.dependencies) {
			let n = e.dependencies.get(r);
			n?.delete(t), n?.size === 0 && e.dependencies.delete(r);
		}
		if (n.next === t) e.head = void 0, e.cursor = void 0;
		else {
			let r = e.records.get(n.previous), i = e.records.get(n.next);
			r && (r.next = n.next), i && (i.previous = n.previous), e.head === t && (e.head = n.next), e.cursor === t && (e.cursor = n.next);
		}
		e.records.delete(t);
	}
}
// node_modules/vgpu/dist/bind-cache.js
var ui = "uniform-page", di = class {
	cache;
	shard;
	group;
	layout;
	key;
	capture;
	bindGroup;
	record;
	used = ++pi;
	constructor(e, t, n, r, i, a, o) {
		this.cache = e, this.shard = t, this.group = n, this.layout = r, this.key = i, this.capture = a, this.bindGroup = o;
	}
	invalidateLifetime() {
		ra(this.cache, this);
	}
}, fi = /* @__PURE__ */ new WeakMap(), pi = 0;
function mi() {
	let e = {
		lifetime: function() {
			let e = /* @__PURE__ */ new WeakMap(), t = {
				records: /* @__PURE__ */ new Map(),
				dependencies: /* @__PURE__ */ new Map(),
				markerRefs: /* @__PURE__ */ new Map(),
				markerFinalizer: new FinalizationRegistry((e) => t.markerRefs.delete(e)),
				finalizer: new FinalizationRegistry((e) => li(t, e)),
				nextRecord: 1,
				nextMarker: 1,
				maintenanceVisits: 0,
				targetedVisits: 0,
				disposed: !1
			}, n = {
				destroyEpoch: 0,
				marker(r, i, a) {
					let o = e.get(r);
					if (o) return o;
					n.maintain(), o = {
						dependency: i,
						destroyed: !1
					}, e.set(r, o);
					let s = t.nextMarker++, c = new WeakRef(o);
					t.markerRefs.set(s, c), t.markerFinalizer.register(o, s, c);
					let l = new WeakRef(n);
					return o.unsubscribe = function(e, t, n, r, i) {
						return e(() => {
							if (t.destroyed) return;
							t.destroyed = !0;
							let e = i.deref(), a = e && ci.get(e);
							e && a && (a.markerFinalizer.unregister(r), a.markerRefs.delete(n), e.destroyEpoch++, e.invalidate(t.dependency));
						});
					}(a, o, s, c, l), o;
				},
				register(e, r) {
					if (t.disposed || (n.maintain(), r.length === 0)) return;
					let i = t.nextRecord++, a = {
						id: i,
						target: new WeakRef(e),
						dependencies: [...new Set(r)],
						token: {}
					};
					{
						let e = t;
						if (e.head === void 0) a.previous = a.id, a.next = a.id, e.head = a.id, e.cursor = a.id;
						else {
							let t = e.records.get(e.head), n = e.records.get(t.previous);
							a.previous = n.id, a.next = t.id, n.next = a.id, t.previous = a.id;
						}
						e.records.set(a.id, a);
					}
					for (let e of a.dependencies) {
						let n = t.dependencies.get(e);
						n || t.dependencies.set(e, n = /* @__PURE__ */ new Set()), n.add(i);
					}
					return t.finalizer.register(e, i, a.token), i;
				},
				unregister(e) {
					e !== void 0 && li(t, e);
				},
				invalidate(e, r) {
					n.maintain();
					let i = t.dependencies.get(e);
					if (i) for (let n of [...i]) {
						t.targetedVisits += 1;
						let i = t.records.get(n);
						if (!i) continue;
						let a = i.target.deref();
						a && r && !r(a) || (a && a.invalidateLifetime(n, e), li(t, n));
					}
				},
				maintain() {
					if (t.disposed || t.head === void 0) return;
					let e = t.cursor ?? t.head;
					for (let n = 0; n < si && t.head !== void 0; n += 1) {
						let n = t.records.get(e);
						if (!n) {
							e = t.head;
							continue;
						}
						t.maintenanceVisits += 1;
						let r = n.next ?? t.head;
						if (n.target.deref() || li(t, e), t.head === void 0) break;
						e = t.records.has(r) ? r : t.head;
					}
					t.cursor = t.head === void 0 ? void 0 : e;
				},
				dispose() {
					if (!t.disposed) {
						t.disposed = !0, n.destroyEpoch++;
						for (let e of t.markerRefs.values()) t.markerFinalizer.unregister(e), e.deref()?.unsubscribe?.();
						t.markerRefs.clear();
						for (let e of [...t.records.keys()]) li(t, e);
						t.dependencies.clear(), t.head = void 0, t.cursor = void 0;
					}
				}
			};
			return ci.set(n, t), n;
		}(),
		shards: /* @__PURE__ */ new WeakMap(),
		disposed: !1
	}, t = {
		lifetime: e.lifetime,
		getOrCreate(t, n, r, i, a, o, s = na(i)) {
			let c = e.shards.get(t);
			c || (c = {
				groups: /* @__PURE__ */ new Map(),
				lru: /* @__PURE__ */ new Map(),
				captures: /* @__PURE__ */ new Map()
			}, e.shards.set(t, c));
			let l = c.groups.get(n);
			l || c.groups.set(n, l = /* @__PURE__ */ new Map());
			let u = l.get(r);
			u || l.set(r, u = /* @__PURE__ */ new Map());
			let d = u.get(s);
			if (d) return d.used = ++pi, d.bindGroup;
			let f = i.some(({ key: e }) => typeof e == "object" && e.kind === "uniform-page"), p = new di(e, new WeakRef(c), n, r, s, f, o());
			if (u.set(s, p), c.lru.set(p, !0), p.record = e.lifetime.register(p, a.map(ea)), f) {
				let t = c.captures.get(n);
				t || c.captures.set(n, t = /* @__PURE__ */ new Map()), t.set(p, !0), t.size > 16 && ra(e, ta(t));
			}
			return c.lru.size > 64 && ra(e, ta(c.lru)), p.bindGroup;
		},
		marker(t, n, r) {
			return e.lifetime.marker(t, ea(n), r);
		},
		evictIdentity(t, n) {
			e.lifetime.invalidate(ea(t), n === void 0 ? void 0 : (e) => !(e instanceof di) || e.used <= n);
		},
		clearOwner(t, n) {
			e.lifetime.maintain();
			let r = e.shards.get(t);
			if (r) {
				for (let t of [...r.lru.keys()]) (n === void 0 || t.group === n) && ra(e, t);
				n === void 0 && e.shards.delete(t);
			}
		},
		dispose() {
			e.disposed || (e.disposed = !0, e.shards = /* @__PURE__ */ new WeakMap(), e.lifetime.dispose());
		}
	};
	return fi.set(t, e), t;
}
var hi = /* @__PURE__ */ new WeakMap(), gi = 0;
function _i(e) {
	if (typeof e == "string" || typeof e == "number") return `${typeof e}:${String(e)}`;
	let t = hi.get(e);
	return t === void 0 && (t = `${e.kind}:${e.id}`, "offset" in e && (t += `@${e.offset}+${e.size}`), hi.set(e, t)), t;
}
function ea(e) {
	return typeof e == "string" || typeof e == "number" ? `${typeof e}:${String(e)}` : `${e.kind}:${e.id}`;
}
function ta(e) {
	let t;
	for (let n of e.keys()) (!t || n.used < t.used) && (t = n);
	return t;
}
function na(e) {
	gi++;
	let t = !0;
	for (let n = 1; n < e.length; n++) e[n - 1].binding > e[n].binding && (t = !1);
	let n = t ? e : [...e].sort((e, t) => e.binding - t.binding), r = "";
	for (let { binding: e, key: t } of n) {
		let n = _i(t);
		r += `${e}:${n.length}:${n}`;
	}
	return r;
}
function ra(e, t) {
	e.lifetime.unregister(t.record), t.record = void 0;
	let n = t.shard.deref();
	if (!n) return;
	let r = n.groups.get(t.group), i = r?.get(t.layout);
	if (i?.get(t.key) !== t) return;
	i.delete(t.key), n.lru.delete(t);
	let a = t.capture ? n.captures.get(t.group) : void 0;
	a?.delete(t), a?.size === 0 && n.captures.delete(t.group), i.size === 0 && r.delete(t.layout), r?.size === 0 && n.groups.delete(t.group);
}
// node_modules/vgpu/dist/entry-metadata.js
function ia(e, t, n) {
	let r = e[t];
	if (!r) throw new E({
		code: "VGPU-REFLECT-ENTRY-METADATA-MISSING",
		message: `Entry point '${e.name}' has no reflected ${t}.`,
		fix: "Pass the reflection from reflectSource()/resolveShader().",
		where: n
	});
	return r;
}
// node_modules/vgpu/dist/claim-validation.js
var aa = /* @__PURE__ */ new WeakMap();
function oa(e, t) {
	if (!e.gpu.pushErrorScope || !e.gpu.popErrorScope) return;
	e.gpu.pushErrorScope("validation");
	let n = aa.get(e.gpu);
	n ? n.push(t) : aa.set(e.gpu, [t]);
}
function j(e) {
	let t = aa.get(e.gpu);
	if (!t?.length || !e.gpu.popErrorScope) return;
	let n = t.pop();
	return t.length || aa.delete(e.gpu), {
		context: n,
		error: e.gpu.popErrorScope()
	};
}
function sa(e) {
	let t = [], n = j(e);
	for (; n;) t.push(n), n = j(e);
	return t;
}
function ca(e) {
	let t = j(e);
	t && ma(t);
}
function la(e) {
	for (let t of sa(e)) ma(t);
}
function M(e) {
	for (let t of e) ma(t);
}
function ua(e, t = [], n = {}) {
	return pa(e, t, n.errorSink ?? ha);
}
function da(e, t) {
	return {
		context: e.context,
		error: fa(e.error, t.error)
	};
}
async function fa(e, t) {
	let n = await Promise.allSettled([e, t]);
	for (let e of n) if (e.status === "fulfilled" && e.value) return e.value;
	let r = n.find((e) => e.status === "rejected");
	if (r?.status === "rejected") throw r.reason;
	return null;
}
async function pa(e, t, n) {
	await cr(e);
	for (let e of t) try {
		let t = await e.error;
		t && await n(ot(e.context.label, e.context.group, t));
	} catch (t) {
		await n(ot(e.context.label, e.context.group, t));
	}
}
function ma(e) {
	e.error.catch(() => void 0);
}
function ha(e) {
	console.error(e);
}
// node_modules/vgpu/dist/claim-validation-encode.js
function ga(e, t, n, r) {
	try {
		t.end();
	} catch (t) {
		let i = sa(e);
		M(n), M(i), n.length = 0;
		let a = i[0]?.context ?? r;
		throw a ? ot(a.label, a.group, t) : t;
	}
}
// node_modules/vgpu/dist/binding-views.js
var _a = class {
	views = /* @__PURE__ */ new Map();
	registered = /* @__PURE__ */ new WeakSet();
	destroyed = !1;
	invalidateLifetime() {
		this.destroyed = !0, this.views.clear();
	}
}, eo = /* @__PURE__ */ new WeakMap();
function to(e, t, n, r) {
	let i = function(e, t) {
		let n = t?.dimension ?? no(e), r = t?.baseMipLevel ?? 0, i = t?.mipLevelCount ?? e.mipLevelCount - r, a = t?.baseArrayLayer ?? 0, o = t?.arrayLayerCount ?? ro(e, n, a), s = t?.aspect ?? "all", c = t?.usage === void 0 || t.usage === 0 ? e.gpu.usage : t.usage, l = t?.swizzle ?? "rgba", u = {
			format: t?.format ?? "@default",
			dimension: n,
			aspect: s,
			baseMipLevel: r,
			mipLevelCount: i,
			baseArrayLayer: a,
			arrayLayerCount: o,
			usage: c,
			swizzle: l
		}, d = {
			format: "@default",
			dimension: no(e),
			aspect: "all",
			baseMipLevel: 0,
			mipLevelCount: e.mipLevelCount,
			baseArrayLayer: 0,
			arrayLayerCount: ro(e, no(e), 0),
			usage: e.gpu.usage,
			swizzle: "rgba"
		};
		return {
			key: JSON.stringify(u),
			defaultEquivalent: JSON.stringify(u) === JSON.stringify(d)
		};
	}(e, t);
	if (i.defaultEquivalent) return {
		view: e.view,
		key: i.key
	};
	e.view, r.limits;
	let a = eo.get(e);
	if (a || (a = new _a(), eo.set(e, a)), !a.registered.has(n.lifetime)) {
		let t = n.marker(e, e.resourceIdentity, (t) => e.onDestroy(t));
		n.lifetime.register(a, [t.dependency]), a.registered.add(n.lifetime);
	}
	if (a.destroyed) return {
		view: e.createView(t),
		key: i.key
	};
	let o = a.views.get(i.key)?.deref();
	return o || (o = e.createView(t), a.views.set(i.key, new WeakRef(o))), {
		view: o,
		key: i.key
	};
}
function no(e) {
	return e.kind === "2d-array" ? "2d-array" : e.kind;
}
function ro(e, t, n) {
	return t === "2d-array" || t === "cube" || t === "cube-array" ? e.layers - n : 1;
}
// node_modules/vgpu/dist/set-resources.js
var io = 1, ao = /* @__PURE__ */ new WeakMap();
function oo(e) {
	return typeof e != "object" || !e || Array.isArray(e) || ArrayBuffer.isView(e) || e instanceof ArrayBuffer || e instanceof f || e instanceof pe || _r(e) || ls(e) || cs(e) ? !1 : !is(e);
}
function so(e, t, n) {
	lo(e, t, n.sourceHint);
	try {
		return co(e, t, n);
	} catch (r) {
		let i = r?.code;
		if (i === "VGPU-CORE-TEXTURE-DESTROYED" || i === "VGPU-BUFFER-DISPOSED") {
			let r = i === "VGPU-BUFFER-DISPOSED" ? ns(t) : t instanceof pe ? t.label : rs(t)?.color.label;
			throw rt(n.sourceHint, e, r);
		}
		throw r;
	}
}
function co(e, t, n) {
	switch (lo(e, t, n.sourceHint), e.bindingLayout?.kind) {
		case "buffer": return uo(e, t, n);
		case "texture": return po(e, t, n);
		case "sampler": return go(e, t);
		case "storageTexture": return mo(e, t, n);
		case "externalTexture": throw D(e, "external texture", "Pass a compatible GPUExternalTexture.");
		default: throw D(e, "reflected resource", "Fix shader reflection bindingLayout.");
	}
}
function lo(e, t, n) {
	if (typeof t == "object" && t && t[ei] === !0) throw new E({
		code: "VGPU-SURFACE-NOT-BINDABLE",
		message: `Binding '${e.name}' (@group(${e.group}) @binding(${e.binding})) in '${n}' cannot use a Surface as an input.`,
		where: `${n}.${e.name}`,
		fix: "Render to an offscreen target and bind that target or its texture. Use Surface only as a render destination.",
		detail: {
			binding: e.binding,
			bindingName: e.name
		}
	});
}
function uo(e, t, n) {
	let r = _r(t);
	if (r) return fo(e, r[gr](e, n.sourceHint), n);
	if (t instanceof f) return sr(t, `${n.sourceHint}.set`), fo(e, {
		resourceLabel: t.options.label ?? t.gpu.label,
		resource: { buffer: t.gpu },
		identity: t.resourceIdentity,
		tracked: [ts(t, t.resourceIdentity)]
	}, n);
	if (typeof t == "object" && t && "gpu" in t && "size" in t && "buffer" in t && t.buffer instanceof f) return sr(t.buffer, `${n.sourceHint}.set`), fo(e, {
		resourceLabel: t.buffer.options.label ?? t.buffer.gpu.label,
		resource: {
			buffer: t.gpu,
			offset: 0,
			size: t.size
		},
		identity: t.buffer.resourceIdentity,
		tracked: [ts(t.buffer, t.buffer.resourceIdentity)]
	}, n);
	if (cs(t)) return fo(e, {
		resource: t,
		identity: as(t.buffer)
	}, n);
	if (ls(t)) return fo(e, {
		resource: { buffer: t },
		identity: as(t)
	}, n);
	throw D(e, "buffer", `Pass a compatible Buffer/Uniform: ${e.name}.set({ ${e.name}: gpu.device.createBuffer(...) }).`);
}
function fo(e, t, n) {
	if (!cs(t.resource)) return t;
	let { buffer: r } = t.resource, i = t.resource.offset === void 0 ? 0 : t.resource.offset, a = t.resource.size === void 0 ? r.size - i : t.resource.size;
	return function(e, t, n, r, i, a) {
		let o = e.bindingLayout?.kind === "buffer" ? e.bindingLayout.buffer : void 0, s = o?.type === "storage" || o?.type === "read-only-storage", c = s ? "storage" : "uniform", l = globalThis.GPUBufferUsage?.[s ? "STORAGE" : "UNIFORM"] ?? (s ? 128 : 64), u = s ? i.minStorageBufferOffsetAlignment : i.minUniformBufferOffsetAlignment, d = s ? i.maxStorageBufferBindingSize : i.maxUniformBufferBindingSize, f = Math.max(o?.minBindingSize ?? 0, e.layout?.size ?? 0), p = `Create the buffer with ${c} usage and use a safe integer offset aligned to ${u} bytes plus a positive size from ${Math.max(1, f)} to ${d} bytes within buffer.size.`, m = (t) => {
			throw D(e, `a valid ${c} buffer range (${t})`, p);
		};
		if ((t.usage & l) === 0) {
			let t = a ? `Create with usage: ['${c}','copy_dst'].` : p;
			throw D(e, `a valid ${c} buffer range (buffer usage is missing ${c})`, t);
		}
		(!Number.isFinite(n) || !Number.isSafeInteger(n) || n < 0) && m("offset must be a non-negative safe integer"), (!Number.isFinite(r) || !Number.isSafeInteger(r) || r <= 0) && m("size must be a positive safe integer"), n > t.size && m("offset exceeds buffer.size"), r > t.size - n && m("offset + size exceeds buffer.size"), n % u !== 0 && m(`offset must be aligned to ${u} bytes`), r < f && m(`size is below the reflected minimum of ${f} bytes`), r > d && m(`size exceeds the granted maximum of ${d} bytes`), s && r % 4 != 0 && m("storage size must be a multiple of 4 bytes");
	}(e, r, i, a, n.device.limits, t.tracked !== void 0), {
		...t,
		resource: {
			buffer: r,
			offset: i,
			size: a
		},
		identity: function(e, t, n) {
			return `buffer-range:${JSON.stringify([
				_i(as(e)),
				t,
				n
			])}`;
		}(r, i, a),
		underlyingBuffer: r
	};
}
function po(e, t, n) {
	let r = e.bindingLayout?.kind === "texture" && e.bindingLayout.texture.sampleType === "depth", i = rs(t);
	if (i) {
		if (r && !i.depth) throw D(e, "a target with a depth attachment", `Create it with target(gpu, { size, depth: true }) or bind a Texture: set({ ${e.name}: scene.depth }).`);
		let t = r ? i.depth : i.color;
		_o(e, t, n);
		let a = to(t, es(t), n.cache, n.device);
		return {
			resourceLabel: t.label,
			resource: a.view,
			identity: t.resourceIdentity,
			cacheIdentity: os(t.resourceIdentity, a.key),
			tracked: [ts(i, i.resourceIdentity), ts(t, t.resourceIdentity)],
			followedTarget: {
				target: i,
				depth: r
			}
		};
	}
	if (t instanceof pe) {
		(function(e, t) {
			if (!t.includes("texture_binding") && !t.includes("render_attachment")) throw D(e, "sampled texture", "Use texture_binding usage or a sampleable Target.");
		})(e, t.usage), _o(e, t, n);
		let r = to(t, es(t), n.cache, n.device);
		return {
			resourceLabel: t.label,
			resource: r.view,
			identity: t.resourceIdentity,
			cacheIdentity: os(t.resourceIdentity, r.key),
			tracked: [ts(t, t.resourceIdentity)]
		};
	}
	if (ss(t)) return {
		resource: t.createView(),
		identity: t.resourceIdentity ?? as(t)
	};
	if (typeof t == "object" && t) return {
		resource: t,
		identity: as(t)
	};
	throw D(e, "texture/target", `Pass a Texture or Target: ${e.name}.set({ ${e.name}: scene.color }) or set({ ${e.name}: scene }).`);
}
function mo(e, t, n) {
	let r = e.bindingLayout?.kind === "storageTexture" ? e.bindingLayout.storageTexture : void 0, i = {
		format: r?.format,
		viewDimension: r?.viewDimension ?? "2d"
	}, a = `texture(gpu, { kind: "${i.viewDimension}", size${i.viewDimension === "2d-array" ? ", layers" : ""}, format: "${i.format ?? "rgba8unorm"}", usage: ["storage_binding"] })`;
	if (rs(t)) throw D(e, "a storage texture, not a Target", `Render targets are not storage textures. Create one with ${a} and set({ ${e.name}: texture }).`);
	if (t instanceof pe) {
		{
			let n = t.label ?? "texture";
			if (!t.usage.includes("storage_binding")) throw D(e, "a texture with storage_binding usage", `Create it with ${a}; include texture_binding too if you also sample it.`);
			if (i.format && t.format !== i.format) throw D(e, `format ${i.format}`, `Texture '${n}' is ${t.format}. Create it with ${a} or declare texture_storage_${i.viewDimension.replace("-", "_")}<${t.format}, ...> in WGSL.`);
			let r = function(e) {
				switch (e) {
					case "1d": return "1d";
					case "2d":
					case "2d-array": return "2d";
					case "3d": return "3d";
				}
			}(i.viewDimension);
			if (r && t.dimension !== r) throw D(e, `dimension "${r}"`, `Texture '${n}' has kind "${t.kind}". Create it with ${a}.`);
		}
		let r = to(t, ho(i.viewDimension), n.cache, n.device);
		return {
			resourceLabel: t.label,
			resource: r.view,
			identity: t.resourceIdentity,
			cacheIdentity: os(t.resourceIdentity, r.key),
			tracked: [ts(t, t.resourceIdentity)]
		};
	}
	if (ss(t)) return {
		resource: t.createView(ho(i.viewDimension)),
		identity: t.resourceIdentity ?? as(t)
	};
	if (typeof t == "object" && t) return {
		resource: t,
		identity: as(t)
	};
	throw D(e, "a storage texture", `Pass a Texture from ${a}: set({ ${e.name}: texture }).`);
}
function ho(e) {
	return {
		dimension: e,
		baseMipLevel: 0,
		mipLevelCount: 1
	};
}
function go(e, t) {
	if (!(typeof t != "object" || !t || t instanceof f || t instanceof pe) && !ls(t) && !cs(t) && !ss(t) && !rs(t)) return {
		resource: t,
		identity: as(t)
	};
	throw D(e, "sampler", `Use the cached sampler: set({ ${e.name}: sampler(gpu) }).`);
}
function _o(e, t, n) {
	if (n.filterableTexture && !n.float32Filterable && (t.format === "r32float" || t.format === "rg32float" || t.format === "rgba32float")) throw function(e, t, n, r, i) {
		return new E({
			code: "VGPU-SET-TEXTURE-FILTERABILITY",
			message: `${r} (${n}) cannot satisfy filtering texture '${t.name}' @group(${t.group}) @binding(${t.binding}).`,
			fix: "Use a filterable format; request float32-filterable for rgba32float when supported; or use textureLoad without a sampler.",
			where: `${e}.set`,
			detail: {
				format: n,
				group: t.group,
				binding: t.binding,
				bindingName: t.name,
				resourceName: r,
				samplerName: i?.name,
				samplerGroup: i?.group,
				samplerBinding: i?.binding
			}
		});
	}(n.sourceHint, e, t.format, t.label ?? "texture", n.pairedSampler);
}
function es(e) {
	return e.format.includes("stencil") ? { aspect: "depth-only" } : void 0;
}
function ts(e, t) {
	return {
		resource: e,
		identity: t,
		subscribe: (t) => e.onDestroy(t)
	};
}
function ns(e) {
	try {
		let t = e instanceof f ? e : typeof e == "object" && e && "buffer" in e ? e.buffer : void 0;
		return t instanceof f ? t.options.label ?? t.gpu.label : void 0;
	} catch {}
}
function rs(e) {
	if (typeof e == "object" && e && e.resourceIdentity && e.color && typeof e.onDestroy == "function") return e;
}
function is(e) {
	return "gpu" in e || "bindGroup" in e || "createView" in e || "resourceIdentity" in e;
}
function as(e) {
	if (typeof e != "object" || !e) return `value:${String(e)}`;
	let t = ao.get(e);
	return t || (t = {
		kind: "external",
		id: io++
	}, ao.set(e, t)), t;
}
function os(e, t) {
	return `texture-view:${JSON.stringify([_i(e), t])}`;
}
function ss(e) {
	return typeof e == "object" && !!e && typeof e.createView == "function";
}
function cs(e) {
	return typeof e == "object" && !!e && "buffer" in e && ls(e.buffer);
}
function ls(e) {
	return typeof e != "object" || !e ? !1 : Number.isSafeInteger(e.size) && e.size >= 0 && typeof e.usage == "number" && typeof e.destroy == "function" && typeof e.mapAsync == "function" && typeof e.getMappedRange == "function" && typeof e.unmap == "function";
}
function us(e, t, n, r) {
	if (t.members) return function(e, t, n, r) {
		for (let i of t) us(e, i.layout, n + i.offset, r?.[i.name]);
	}(e, t.members, n, r);
	(function(e, t, n, r) {
		switch (t.type.kind) {
			case "scalar": return ds(e, n, t.type.name, r);
			case "atomic": return fs(e, n, t.type, r);
			case "vector": return ps(e, n, t.type, r);
			case "matrix": return ms(e, t, n, r);
			case "array": return hs(e, t, n, r);
			default: throw O("set", `No hay writer para layout ${t.type.kind}.`);
		}
	})(e, t, n, r);
}
function ds(e, t, n, r) {
	n === "f32" ? e.setFloat32(t, r, !0) : n === "i32" ? e.setInt32(t, r, !0) : n === "u32" || n === "bool" ? e.setUint32(t, n === "bool" ? +!!r : r, !0) : e.setUint16(t, function(e) {
		let t = /* @__PURE__ */ new Float32Array(1), n = new Uint32Array(t.buffer);
		t[0] = e;
		let r = n[0], i = r >> 16 & 32768, a = r & 8388607, o = r >> 23 & 255;
		if (o === 255) return i | (a ? 32256 : 31744);
		let s = o - 127 + 15;
		if (s >= 31) return i | 31744;
		if (s <= 0) return s < -10 ? i : i | lc(a | 8388608, 14 - s);
		let c = lc(a, 13);
		if (c === 1024) {
			let e = s + 1;
			return e >= 31 ? i | 31744 : i | e << 10;
		}
		return i | s << 10 | c;
	}(r), !0);
}
function fs(e, t, n, r) {
	ds(e, t, cc(n.element), r);
}
function ps(e, t, n, r) {
	let i = sc(n.element);
	for (let a = 0; a < n.width; a++) ds(e, t + a * i, cc(n.element), r?.[a] ?? 0);
}
function ms(e, t, n, r) {
	let i = t.type, a = sc(i.element), o = t.stride ?? 16;
	for (let t = 0; t < i.columns; t++) for (let s = 0; s < i.rows; s++) ds(e, n + t * o + s * a, cc(i.element), r?.[t * i.rows + s] ?? 0);
}
function hs(e, t, n, r) {
	let i = t.stride ?? t.element?.size ?? 0;
	if (!t.element) throw O("set", "Array layout sin element layout.");
	for (let a = 0; a < r.length; a++) us(e, t.element, n + a * i, r[a]);
}
function gs(e, t, n, r, i) {
	if (e.members) {
		let a = e.members;
		(function(e) {
			if (typeof e != "object" || !e || Array.isArray(e) || ArrayBuffer.isView(e)) return !1;
			let t = Object.getPrototypeOf(e);
			return t === Object.prototype || t === null;
		})(t) || N("type", n, "an object", oc(t));
		let o = new Set(a.map((e) => e.name)), s = Object.keys(t).find((e) => !o.has(e));
		s !== void 0 && N("unknown-field", `${n}.${s}`, "a declared field", s);
		for (let e of a) {
			let a = `${n}.${e.name}`;
			Object.hasOwn(t, e.name) || N("missing-field", a, "a required field", "missing"), gs(e.layout, t[e.name], a, r + e.offset, i);
		}
	} else switch (e.type.kind) {
		case "scalar":
			nc(e.type.name, t, n), ac(n, r, sc(e.type), i);
			return;
		case "atomic":
			nc(cc(e.type.element), t, n), ac(n, r, 4, i);
			return;
		case "vector":
			_s(e.type, t, n, r, i);
			return;
		case "matrix":
			ec(e, t, n, r, i);
			return;
		case "array":
			tc(e, t, n, r, i);
			return;
		default: throw O("set", `No hay validator para layout ${e.type.kind}.`);
	}
}
function _s(e, t, n, r, i) {
	let a = rc(t, n, e.width), o = cc(e.element), s = sc(e.element);
	for (let t = 0; t < e.width; t++) nc(o, a[t], `${n}[${t}]`), ac(`${n}[${t}]`, r + t * s, s, i);
}
function ec(e, t, n, r, i) {
	let a = e.type, o = rc(t, n, a.columns * a.rows), s = cc(a.element), c = sc(a.element), l = e.stride;
	if (l === void 0) throw O("set", `Matrix layout '${e.name}' sin stride.`);
	for (let e = 0; e < a.columns; e++) for (let t = 0; t < a.rows; t++) {
		let u = e * a.rows + t, d = `${n}[${e}][${t}]`;
		nc(s, o[u], d), ac(d, r + e * l + t * c, c, i);
	}
}
function tc(e, t, n, r, i) {
	let a = ic(t, n), o = e.type;
	o.count !== void 0 && a.length !== o.count && N("shape", n, o.count, a.length);
	let s = e.stride;
	if (s === void 0 || !e.element) throw O("set", `Array layout '${e.name}' sin stride o element layout.`);
	if (e.runtimeSized) {
		let t = function(e, t, n) {
			let r = e * t;
			return (!Number.isSafeInteger(e) || e < 0 || !Number.isSafeInteger(r)) && N("extent", n, "a safe byte extent", String(r)), r;
		}(s, a.length, n), o = e.size ?? i - r;
		o !== t && N("extent", n, t, o);
	}
	for (let t = 0; t < a.length; t++) gs(e.element, a[t], `${n}[${t}]`, r + t * s, i);
}
function nc(e, t, n) {
	e === "bool" ? typeof t != "boolean" && N("type", n, "bool", oc(t), e) : (typeof t != "number" && N("type", n, e, oc(t), e), e === "i32" && (!Number.isInteger(t) || t < -0x80000000 || t > 0x7fffffff) && N("integer-range", n, "an integer in [-2147483648, 2147483647]", String(t), e), e === "u32" && (!Number.isInteger(t) || t < 0 || t > 0xffffffff) && N("integer-range", n, "an integer in [0, 4294967295]", String(t), e));
}
function rc(e, t, n) {
	let r = ic(e, t);
	return r.length !== n && N("shape", t, n, r.length), r;
}
function ic(e, t) {
	if (Array.isArray(e) || ArrayBuffer.isView(e) && !(e instanceof DataView) && "length" in e) return e;
	N("type", t, "an array or typed array", oc(e));
}
function ac(e, t, n, r) {
	(!Number.isSafeInteger(t) || !Number.isSafeInteger(n) || t < 0 || n < 0 || t > r - n) && N("buffer-range", e, `${n} bytes inside ${r}`, t);
}
function N(e, t, n, r, i) {
	let a = e === "shape" ? `expected exactly ${n} values, received ${r}` : e === "missing-field" ? "required field is missing" : e === "unknown-field" ? `field '${r}' is not declared by the layout` : e === "integer-range" ? `${r} is outside the exact ${i} range` : e === "extent" ? `runtime extent requires ${n} bytes, received ${r}` : e === "buffer-range" ? `write at byte ${r} exceeds ${n}` : `expected ${n}, received ${r}`;
	throw function(e, t) {
		return new E({
			code: "VGPU-SET-VALUE-INVALID",
			message: `Invalid WGSL value at '${e.path}': ${t}.`,
			fix: "Pass the exact reflected structure, vector, matrix, and array shapes; use integral in-range values for i32/u32.",
			where: "set",
			detail: e
		});
	}(i === void 0 ? {
		reason: e,
		path: t,
		expected: n,
		actual: r
	} : {
		reason: e,
		path: t,
		expected: n,
		actual: r,
		type: i
	}, a);
}
function oc(e) {
	return e === null ? "null" : Array.isArray(e) ? "array" : ArrayBuffer.isView(e) ? e.constructor.name : typeof e;
}
function sc(e) {
	return cc(e) === "f16" ? 2 : 4;
}
function cc(e) {
	if (e.kind !== "scalar") throw O("set", `Expected scalar, got ${e.kind}`);
	return e.name;
}
function lc(e, t) {
	let n = e >>> t, r = e & (1 << t) - 1, i = 1 << t - 1;
	return r > i || r === i && (n & 1) == 1 ? n + 1 : n;
}
// node_modules/vgpu/dist/native-validation.js
function uc(e, t) {
	let n = e.gpu, r = typeof n.pushErrorScope == "function" && typeof n.popErrorScope == "function";
	r && n.pushErrorScope("validation");
	let i = r, a = () => {
		if (!i) return Promise.resolve(null);
		i = !1;
		try {
			return n.popErrorScope().then((e) => e, (e) => e);
		} catch (e) {
			return Promise.resolve(e);
		}
	};
	try {
		return {
			value: t(),
			error: a()
		};
	} catch (e) {
		throw a(), e;
	}
}
var dc = /* @__PURE__ */ new WeakMap();
function fc(e, t, n = []) {
	let r;
	try {
		r = uc(e, t);
	} catch (e) {
		throw e instanceof E ? e : fn("pipeline.setup", e);
	}
	let { value: i, error: a } = r;
	return dc.set(i, {
		error: Promise.all([pc(n), a]).then((e) => e.find(Boolean) ?? null),
		claimed: !1
	}), i;
}
function pc(e) {
	return Promise.all(e.map((e) => {
		let t = dc.get(e);
		return t && (t.claimed = !0), t?.error;
	})).then((e) => e.find(Boolean) ?? null);
}
async function mc(e, t, n) {
	let r = dc.get(e), i = await r?.error;
	i && !r?.claimed && await n(fn(t, i));
}
function P(e, t, n, r, i) {
	try {
		let { value: a, error: o } = uc(e, r);
		return t.push({
			error: o,
			where: n,
			origin: i
		}), a;
	} catch (e) {
		throw e instanceof E ? e : hc(n, e);
	}
}
function hc(e, t) {
	return new E({
		code: "VGPU-COMPUTE-VALIDATION",
		message: "WebGPU compute operation failed validation.",
		where: e,
		cause: t,
		fix: "Check pipeline compilation, resource compatibility, dispatch counts, and device limits."
	});
}
async function gc(e, t) {
	let n = await Promise.all(e.map((e) => e.origin?.())), r = !1;
	for (let [i, a] of e.entries()) {
		let e = await a.error;
		n[i] ? r = !0 : e && (!r || a.origin) && (await t(hc(a.where, e)), r = !0);
	}
}
// node_modules/vgpu/dist/set-layouts.js
var _c = /* @__PURE__ */ new WeakMap();
function el(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), a = new Set(e.filter((e) => e.bindingLayout?.kind === "texture" && e.bindingLayout.texture.sampleType === "depth").map((e) => `${e.group}:${e.binding}`));
	for (let e of t) {
		let t = e.stage === "vertex" ? 1 : e.stage === "fragment" ? 2 : 4;
		for (let r of ia(e, "bindings", "visibility")) {
			let e = `${r.group}:${r.binding}`;
			n.set(e, (n.get(e) ?? 0) | t);
		}
		for (let t of ia(e, "samplingPairs", "visibility")) {
			if (t.mode !== "filtering") continue;
			let e = `${t.texture.group}:${t.texture.binding}`;
			a.has(e) ? i.add(`${t.sampler.group}:${t.sampler.binding}`) : r.add(e);
		}
	}
	let o = (e) => n.get(`${e.group}:${e.binding}`) ?? 0;
	return Object.defineProperty(o, "filterable", { value: r }), Object.defineProperty(o, "nonFilteringSamplers", { value: i }), o;
}
function tl(e, t, n = al) {
	return e.flatMap((e) => {
		if (e.group !== t) return [];
		let r = n(e), i = `${e.group}:${e.binding}`;
		return r === 0 ? [] : [{
			binding: e.binding,
			visibility: r,
			...function(e, t, n) {
				let r = e.bindingLayout;
				if (!r) throw O("bindGroupLayout", `Binding '${e.name}' does not have a reflected bindingLayout.`);
				return t && r.kind === "texture" && r.texture.sampleType === "unfilterable-float" && !r.texture.multisampled ? { texture: {
					...r.texture,
					sampleType: "float"
				} } : n && r.kind === "sampler" && r.sampler.type === "filtering" ? { sampler: { type: "non-filtering" } } : function(e) {
					switch (e.kind) {
						case "buffer": return { buffer: { ...e.buffer } };
						case "sampler": return { sampler: { ...e.sampler } };
						case "texture": return { texture: { ...e.texture } };
						case "storageTexture": return { storageTexture: { ...e.storageTexture } };
						case "externalTexture": return { externalTexture: {} };
					}
				}(r);
			}(e, n.filterable?.has(i) ?? !1, n.nonFilteringSamplers?.has(i) ?? !1)
		}];
	});
}
function nl(e, t, n, r = al) {
	let i = /* @__PURE__ */ new Map(), a = n.bindings.filter((e) => r(e) !== 0).map((e) => e.group), o = Math.max(-1, ...a);
	for (let a = 0; a <= o; a++) i.set(a, rl(e, t, n, a, r));
	return i;
}
function rl(e, t, n, r, i = al) {
	return il(e, `${t}.group${r}.bgl`, tl(n.bindings, r, i));
}
function il(e, t, n) {
	let r = _c.get(e.gpu);
	r || (r = /* @__PURE__ */ new Map(), _c.set(e.gpu, r));
	let i = JSON.stringify(n), a = r.get(i);
	if (a) return a;
	let o = function(e, t) {
		return _e.set(e, function(e) {
			return { entries: e.entries.map((e) => ({ ...e })) };
		}(t)), e;
	}(fc(e, () => e.gpu.createBindGroupLayout({
		label: t,
		entries: n
	})), { entries: n });
	return r.set(i, o), o;
}
function al(e) {
	let t = globalThis.GPUShaderStage, n = t?.VERTEX ?? 1, r = t?.FRAGMENT ?? 2, i = t?.COMPUTE ?? 4;
	return e.kind === "buffer" ? n | r | i : r | i;
}
// node_modules/vgpu/dist/set-core.js
var ol = Object.freeze([]), sl = /* @__PURE__ */ new WeakMap(), cl = Symbol("no cleanup failure");
function ll(e) {
	let t = e, n = e.label, r = e.disposedError, i = function(e) {
		return new Map(e.bindings.map((e) => [e.name, {
			info: e,
			memberOwnership: /* @__PURE__ */ new Map(),
			captureToken: {}
		}]));
	}(e.reflection), a = [...e.bindGroupLayouts.keys()].sort((e, t) => e - t), o = /* @__PURE__ */ new Map(), s = {}, c = /* @__PURE__ */ new Map(), l = {
		fullVerifications: 0,
		groupPlanBuilds: 0
	}, u = -1, d = [], f = /* @__PURE__ */ new Map();
	g();
	function p() {
		u = -1, f.clear();
	}
	function m(e) {
		if (!t) throw r(e);
		return t;
	}
	function h(e) {
		return c.get(e.info.group)?.active.has(e.info.binding) ?? !1;
	}
	function g() {
		let e = m("layout");
		for (let [t, n] of e.bindGroupLayouts) {
			let r = c.get(t);
			if (r?.layout === n) continue;
			r && (e.cache.clearOwner(s, t), p());
			let i = new Set(tt(n)?.entries.map((e) => e.binding) ?? []), a = e.reflection.bindings.filter((e) => e.group === t && i.has(e.binding));
			c.set(t, {
				layout: n,
				active: i,
				bindings: a
			});
		}
	}
	function _(e, t) {
		let r = i.get(e);
		if (r) return function(e, t, r) {
			lo(e.info, r, n), T(e.info.group);
			let i = dl(e.info, r);
			fl(e, t, i);
			let a = gl(e.identity);
			return i === "lib" ? v(e, function(e, t) {
				return oo(e) && oo(t) ? {
					...e,
					...t
				} : t;
			}(e.libValue, r)) : x(e, r, so(e.info, r, b(e.info))), e.ownership ??= i, h(e) ? hl(e, a) : [];
		}(r, e, t);
		let a = function(e, t, n) {
			let r;
			for (let i of t.values()) if (i.info.layout?.members?.some((t) => t.name === e)) {
				if (r) throw O(`${n}.set`, `Binding member '${e}' is ambiguous in '${n}'; set the complete binding.`);
				r = i;
			}
			return r;
		}(e, i, n);
		if (!a) throw O(`${n}.set`, `Binding '${e}' does not exist in '${n}'.`);
		return function(e, t, r) {
			var i;
			T(e.info.group);
			let a = dl(e.info, r);
			if (fl(e, t, a), function(e, t, n) {
				let r = e.memberOwnership.get(t);
				if (r && r !== n) throw at(t, r);
			}(e, t, a), a !== "lib") throw O(`${n}.set`, `Member '${t}' needs a JS value; set resource '${e.info.name}' instead.`);
			let o = gl(e.identity);
			return v(e, {
				...(i = e.libValue ?? _l(ne(e)), oo(i) ? i : {}),
				[t]: r
			}), e.ownership ??= a, e.memberOwnership.set(t, a), h(e) ? hl(e, o) : [];
		}(a, e, t);
	}
	function v(e, t) {
		let r = ne(e), i = (
		// node_modules/vgpu/dist/set-packing.js
		function(e, t) {
			(function(e) {
				if (e.size === void 0) throw O("set", `No se puede inferir byteLength para layout runtime-sized '${e.name}'.`);
			})(e), gs(e, t, "$", 0, e.size);
			let n = new ArrayBuffer(e.size);
			return us(new DataView(n), e, 0, t), n;
		})(r, t);
		e.libValue = t, e.buffer || function(e, t) {
			let r = m("set");
			p(), e.buffer = r.device.createBuffer({
				size: t,
				usage: ["uniform", "copy_dst"],
				label: `${n}.${e.info.name}`
			}), e.resource = {
				buffer: e.buffer.gpu,
				offset: 0,
				size: t
			}, e.identity = e.buffer.resourceIdentity, e.markers = [r.cache.marker(e.buffer, e.buffer.resourceIdentity, (t) => e.buffer.onDestroy(t))], e.dependencies = [e.buffer.resourceIdentity], e.underlyingBuffer = e.buffer.gpu;
		}(e, r.size), e.bytes && (
		// node_modules/vgpu/dist/bytes-equal.js
		function(e, t) {
			let n = e instanceof Uint8Array ? e : new Uint8Array(e), r = t instanceof Uint8Array ? t : new Uint8Array(t);
			if (n.byteLength !== r.byteLength) return !1;
			for (let e = 0; e < n.byteLength; e++) if (n[e] !== r[e]) return !1;
			return !0;
		})(e.bytes, i) || (e.bytes = i, e.revision = (e.revision ?? 0) + 1, e.dirtyUniform = !0), (e.liveUniform || e.info.addressSpace !== "uniform") && (e.dirtyUniform = !0, y(e, !1));
	}
	function y(e, t) {
		e.prepareUniform?.(t), e.dirtyUniform &&= (e.buffer.write(e.bytes, 0), !1), t && (e.liveUniform = !0);
	}
	function b(e) {
		let t = m("set"), r = tt(t.bindGroupLayouts.get(e.group))?.entries.find((t) => t.binding === e.binding), i = t.reflection.entryPoints.flatMap((e) => ia(e, "samplingPairs", n)).find((t) => t.mode === "filtering" && t.texture.group === e.group && t.texture.binding === e.binding), a = i && t.reflection.bindings.find((e) => e.group === i.sampler.group && e.binding === i.sampler.binding);
		return {
			device: t.device,
			cache: t.cache,
			sourceHint: n,
			filterableTexture: r?.texture?.sampleType === "float",
			float32Filterable: t.device.features.has("float32-filterable"),
			pairedSampler: a
		};
	}
	function x(e, t, n) {
		let r = m("set");
		p(), e.resource = n.resource, e.uniformValue = n.uniformValue, e.prepareUniform = n.prepareUniform, e.identity = n.identity, e.cacheIdentity = n.cacheIdentity, e.resourceLabel = n.resourceLabel, e.sourceValue = t, e.followedTarget = n.followedTarget, e.markers = n.tracked?.map(({ resource: e, identity: t, subscribe: n }) => r.cache.marker(e, t, n)), e.dependencies = n.tracked?.map(({ identity: e }) => e) ?? [], e.underlyingBuffer = n.underlyingBuffer;
	}
	function S(e) {
		let t = e.followedTarget;
		if (!t) return;
		if (e.markers?.[0]?.destroyed) throw rt(n, e.info, e.resourceLabel);
		let r = t.depth ? t.target.depth : t.target.color;
		r && _i(r.resourceIdentity) !== gl(e.identity) && x(e, t.target, so(e.info, t.target, b(e.info)));
	}
	function ee() {
		m("bindingState");
		let e = [];
		for (let t of i.values()) if (h(t) && !o.has(t.info.group) && t.resource && (S(t), t.followedTarget && e.push(t), t.markers?.some((e) => e.destroyed))) throw rt(n, t.info, t.resourceLabel);
		return e;
	}
	function C() {
		let e = m("preflight").cache.lifetime.destroyEpoch;
		if (u === e) {
			for (let e of d) S(e);
			if (u === e) return;
		}
		l.fullVerifications++, d = ee();
		for (let e of i.values()) h(e) && !o.has(e.info.group) && te(e.info);
		u = e;
	}
	function w(e) {
		let t = m("layout").bindGroupLayouts.get(e);
		if (!t) throw O(`${n}.layout`, `@group(${e}) does not exist in '${n}'.`);
		return t;
	}
	function te(e) {
		let t = i.get(e.name);
		if (!t?.resource || !t.identity) throw function(e, t) {
			let n = function(e, t) {
				switch (t.kind) {
					case "sampler": return `${e}.set({${t.name}:sampler(gpu)})`;
					case "texture": return `${e}.set({${t.name}:scene.color})`;
					case "buffer": return t.addressSpace === "uniform" ? `${e}.set({${t.name}:{ /* values */ }})` : `${e}.set({${t.name}:buffer})`;
					default: return `${e}.set({${t.name}:resource})`;
				}
			}(e, t);
			return new E({
				code: "VGPU-R1-BINDING-NEVER-SET",
				message: `Unset \`${t.name}\` @group(${t.group}) @binding(${t.binding}) in '${e}'. Fix: ${n}; or ${e}.group(${t.group}, bindGroup).`,
				where: `${e}.draw`
			});
		}(n, e);
		return t;
	}
	function T(e) {
		if (o.has(e)) throw function(e, t) {
			return new E({
				code: "VGPU-R4-GROUP-CLAIMED",
				message: `group ${t} of '${e}' is claimed; set() cannot update it.`,
				fix: `Call set() first, or build from ${e}.layout(${t}); pass dynamic offsets to p.draw().`,
				where: `${e}.set`
			});
		}(n, e);
	}
	function ne(e) {
		if (e.info.kind !== "buffer" || !e.info.layout?.size) throw O(`${n}.set`, `Binding '${e.info.name}' needs a compatible resource, not JS.`);
		return e.info.layout;
	}
	let re = {
		dispose() {
			let e = t;
			if (!e) return;
			t = void 0, sl.set(re, { disposedError: r });
			let n = cl;
			try {
				e.cache.clearOwner(s);
			} catch (e) {
				n = e;
			}
			for (let e of i.values()) if (e.buffer && !e.mayHaveNativeConsumers) try {
				e.buffer.destroy();
			} catch (e) {
				n === cl && (n = e);
			}
			if (i.clear(), o.clear(), c.clear(), f.clear(), d = [], n !== cl) throw n;
		},
		assertUsable: ee,
		preflight: C,
		refreshLayouts: g,
		captureResources: function() {
			let e = m("resourceSnapshots");
			C();
			let t = [];
			for (let n of i.values()) h(n) && !o.has(n.info.group) && (n.info.addressSpace === "uniform" && y(n, !0), n.markers?.length || n.followedTarget) && t.push({
				lifetime: e.cache.lifetime,
				markers: n.markers ?? [],
				group: n.info.group,
				binding: n.info.binding,
				bindingName: n.info.name,
				bindingKind: n.info.kind,
				capturedIdentity: gl(n.identity),
				resourceLabel: n.resourceLabel,
				followedTarget: n.followedTarget
			});
			return t;
		},
		get groups() {
			return m("groups"), a;
		},
		set: function(e) {
			m("set");
			let t = [];
			for (let [n, r] of Object.entries(e)) t.push(..._(n, r));
			return t;
		},
		claimGroup: function(e, t, r) {
			w(e), function(e, t, n, r) {
				let i = nt(n);
				if (!i) return;
				let a = tt(r);
				if (!a) return;
				let o = function(e, t) {
					if (e.length !== t.length) return `expected ${e.length} bindings and received ${t.length}`;
					let n = pl(e), r = pl(t);
					for (let [e, t] of n) {
						let n = r.get(e);
						if (!n) return `missing @binding(${e})`;
						if (ml(t) !== ml(n)) return `@binding(${e}) does not match the reflected layout`;
					}
				}(a.entries, i.layout.entries);
				if (o) throw new E({
					code: "VGPU-R4-GROUP-INCOMPATIBLE",
					message: `claimed group ${t} in '${e}' is incompatible: ${o}.`,
					fix: `Build from ${e}.layout(${t}, { dynamicOffsets? }) then call ${e}.group(${t}, bindGroup).`,
					where: `${e}.group`,
					cause: void 0
				});
			}(n, e, t, r);
			let i = o.has(e) ? `claimed-group:${e}` : void 0;
			return o.set(e, t), p(), i;
		},
		layout: w,
		bindGroups: function(e) {
			return m("bindGroups"), C(), a.map((t) => function(e, t) {
				let r = m("bindGroups"), i = o.get(e);
				if (i) return {
					group: e,
					bindGroup: i,
					offsets: ol,
					claimValidation: nt(i) ? void 0 : {
						label: n,
						group: e
					}
				};
				let a = f.get(e);
				if (a) return a();
				l.groupPlanBuilds++;
				let u = c.get(e)?.bindings ?? [], d = [], p = [], h = [], g = !0;
				for (let e of u) {
					let n = te(e), i = n.uniformValue?.() ?? (n.bytes && e.addressSpace === "uniform" ? ul(n) : void 0);
					g &&= !i && !n.uniformValue && !n.prepareUniform;
					let a = t && i ? t.capture(i, r.cache) : void 0;
					a || y(n, !1), !a && n.buffer && (n.mayHaveNativeConsumers = !0), d.push(a?.resource ?? n.resource), p.push({
						binding: e.binding,
						key: a?.identity ?? n.cacheIdentity ?? n.identity
					}), a ? h.push(a.identity) : n.dependencies && h.push(...n.dependencies);
				}
				let _ = w(e), v = () => r.device.gpu.createBindGroup({
					label: `${n}.group${e}`,
					layout: _,
					entries: u.map((e, t) => ({
						binding: e.binding,
						resource: d[t]
					}))
				}), b = na(p), x = () => ({
					group: e,
					bindGroup: r.cache.getOrCreate(s, e, _, p, h, v, b),
					offsets: ol
				});
				return g && f.set(e, x), x();
			}(t, e));
		},
		bindingState(e) {
			m("bindingState");
			let t = i.get(e);
			if (t?.ownership && t.resource && t.identity) return t.buffer && (t.mayHaveNativeConsumers = !0), {
				info: t.info,
				ownership: t.ownership,
				resource: t.resource,
				identity: t.identity,
				underlyingBuffer: t.underlyingBuffer
			};
		}
	};
	return sl.set(re, {
		cache: e.cache,
		owner: s,
		stats: l
	}), re;
}
function ul(e) {
	let t = e.ownedValue;
	return t && t.revision === e.revision ? t : e.ownedValue = {
		owner: e.captureToken,
		revision: e.revision,
		bytes: new Uint8Array(e.bytes)
	};
}
function dl(e, t) {
	return e.bindingLayout?.kind === "buffer" && (typeof t != "object" || !t || ArrayBuffer.isView(t) || t instanceof ArrayBuffer || Array.isArray(t) || !(t instanceof f || t instanceof pe || _r(t) || ls(t) || cs(t)) && !is(t)) ? "lib" : "user";
}
function fl(e, t, n) {
	if (e.ownership && e.ownership !== n) throw at(t, e.ownership);
}
function pl(e) {
	return new Map(e.map((e) => [e.binding, e]));
}
function ml(e) {
	return JSON.stringify({
		binding: e.binding,
		visibility: e.visibility,
		buffer: e.buffer,
		sampler: e.sampler,
		texture: e.texture,
		storageTexture: e.storageTexture,
		externalTexture: e.externalTexture ? {} : void 0
	});
}
function hl(e, t) {
	let n = gl(e.identity);
	return !n || t === n ? [] : [{
		group: e.info.group,
		binding: e.info.binding,
		bindingName: e.info.name,
		bindingKind: e.info.kind,
		previousIdentity: t,
		newIdentity: n
	}];
}
function gl(e) {
	return e === void 0 ? void 0 : _i(e);
}
function _l(e) {
	if (e.members) return Object.fromEntries(e.members.map((e) => [e.name, _l(e.layout)]));
	switch (e.type.kind) {
		case "scalar":
		case "atomic": return 0;
		case "vector": return Array.from({ length: e.type.width }, () => 0);
		case "matrix": return Array.from({ length: e.type.columns * e.type.rows }, () => 0);
		case "array": {
			let t = e.element;
			return e.type.count === void 0 || !t ? [] : Array.from({ length: e.type.count }, () => _l(t));
		}
	}
}
var eu = Object.freeze([
	0,
	0,
	0,
	1
]);
function tu(e, t) {
	let n = Array.isArray(e) ? e : [
		e?.r,
		e?.g,
		e?.b,
		e?.a
	];
	if (n.length !== 4 || !n.every((e) => typeof e == "number" && Number.isFinite(e))) throw new E({
		code: "VGPU-CLEAR-COLOR-INVALID",
		message: `Invalid ${t}: expected four finite numbers.`,
		fix: "Assign [r, g, b, a] or a GPUColor object ({ r, g, b, a }).",
		where: t
	});
	return nu(e);
}
function nu(e) {
	return Array.isArray(e) ? [
		e[0],
		e[1],
		e[2],
		e[3]
	] : {
		r: e.r,
		g: e.g,
		b: e.b,
		a: e.a
	};
}
function ru(e) {
	return e.colors ?? [{ format: e.format ?? "rgba8unorm" }];
}
function iu(e) {
	return e.depth === !0 ? "depth24plus" : e.depth || void 0;
}
function au(e) {
	let t = e.msaa;
	if (t === !0 || t === 4) return 4;
	if (t === void 0 || t === !1) return 1;
	let n = hn();
	throw n.code = "VGPU-TARGET-MSAA-INVALID", n.message = `msaa received ${t}; WebGPU 1|4; use true`, n;
}
function ou(e, t) {
	if (!Array.isArray(e?.size) || e.size.length !== 2 || !Array.from(e.size).every((e) => Number.isSafeInteger(e) && e > 0)) throw hn();
	let n = iu(e);
	if (n === "stencil8") throw function(e) {
		return new E({
			code: "VGPU-TARGET-DEPTH-STENCIL-ONLY",
			message: `depth received '${e}'; stencil-only depth targets are not supported yet.`,
			fix: "Use a format with a depth aspect such as \"depth24plus\" or \"depth24plus-stencil8\".",
			where: "target"
		});
	}(n);
	if (au(e) === 4) for (let n of ru(e)) su(n.format, t);
}
function su(e, t) {
	if (t.isCompatibilityMode && e === "rgba16float") throw O("target", "Dawn compatibility mode does not support rgba16float+msaa.", "Use rgba8unorm for MSAA here, or disable msaa.");
}
function cu(e, t, n, r) {
	let i = {
		view: (t ?? e).createView(),
		resolveTarget: t ? e.createView() : void 0,
		loadOp: r ? "load" : "clear",
		storeOp: t ? "discard" : "store"
	};
	return r || (i.clearValue = Array.isArray(n) ? {
		r: n[0],
		g: n[1],
		b: n[2],
		a: n[3]
	} : n), i;
}
function lu(e, t, n, r, i) {
	if (i) {
		let t = {
			view: e.createView(),
			depthReadOnly: !0
		};
		return uu(e.format) && (t.stencilReadOnly = !0), t;
	}
	let a = {
		view: e.createView(),
		depthLoadOp: t ? "load" : "clear",
		depthStoreOp: e.sampleCount > 1 ? "discard" : "store"
	};
	return t || (a.depthClearValue = n ?? 1), e.format && uu(e.format) && (a.stencilLoadOp = t ? "load" : "clear", a.stencilStoreOp = e.sampleCount > 1 ? "discard" : "store", t || (a.stencilClearValue = r ?? 0)), a;
}
function uu(e) {
	return !!e && e.includes("stencil");
}
function du(e, t) {
	return e[0] === t[0] && e[1] === t[1];
}
function fu(e) {
	return typeof e == "object" && !!e && typeof e.renderPassDescriptor == "function";
}
// node_modules/vgpu/dist/pipeline-store.js
var pu = 1, mu = 1, hu = /* @__PURE__ */ new WeakMap(), gu = /* @__PURE__ */ new WeakMap();
function _u(e) {
	return `${e.colors.join(",")}:${e.depth ?? "none"}:${e.sampleCount ?? 1}`;
}
function ed(e, t, n, r = "") {
	return `compute|${fd(hu, e, () => pu++)}|${fd(gu, t, () => mu++)}|${n}|${r}`;
}
function td(e, t, n, r, i) {
	if (r === void 0) {
		let e = {
			vertex: "vs_main",
			fragment: "fs_main",
			compute: "cs_main"
		}[n], r;
		for (let i of t) if (i.stage === n && (r ??= i, i.name === e)) return i;
		return r;
	}
	if (typeof r != "string") throw en(e, `${n} received ${od(r)}; expected an entry point name string.`, i);
	let a = t.find((e) => e.name === r);
	if (!a) throw en(e, `"${r}" matches no entry point in the shader; available entry points: ${nd(t)}.`, i);
	if (a.stage !== n) throw en(e, `"${r}" is a @${a.stage} entry point, not @${n}; available entry points: ${nd(t)}.`, i);
	return a;
}
function nd(e) {
	return e.length ? e.map((e) => `"${e.name}" (@${e.stage})`).join(", ") : "none";
}
function rd(e, t, n, r) {
	if (t !== void 0 && (typeof t != "object" || !t || Array.isArray(t))) throw _t(e, `received ${od(t)}; expected { overrideNameOrId: number | boolean }.`, r);
	let i = new Map(n.map((e) => [id(e), e])), a = {};
	for (let [o, s] of Object.entries(t ?? {})) {
		if (!i.has(o)) throw _t(e, `"${o}" matches no override in the shader; available overrides: ${ad(n)}.`, r);
		if (typeof s == "boolean") a[o] = +!!s;
		else {
			if (typeof s != "number" || !Number.isFinite(s)) throw _t(e, `"${o}" received ${od(s)}; use a finite number or a boolean (WebGPU converts the value to the override's WGSL type, and NaN/Infinity fail that conversion).`, r);
			a[o] = s;
		}
	}
	for (let t of n) {
		let n = id(t);
		if (t.defaultValue === void 0 && !(n in a)) throw _t(e, `override '${t.name}' has no default value and must be provided; add constants: { "${n}": value }.`, r);
	}
	return Object.keys(a).length === 0 ? {} : {
		constants: a,
		constantsKey: function(e) {
			return `cn~${Object.entries(e).sort(([e], [t]) => e < t ? -1 : +(e > t)).map(([e, t]) => `${e}=${t}`).join("~")}`;
		}(a)
	};
}
function id(e) {
	return e.id === void 0 ? e.name : String(e.id);
}
function ad(e) {
	return e.length ? e.map((e) => e.id === void 0 ? `"${e.name}"` : `"${e.id}" (@id of ${e.name})`).join(", ") : "none";
}
function od(e) {
	if (typeof e == "string") return `"${e}"`;
	try {
		return JSON.stringify(e) ?? String(e);
	} catch {
		return String(e);
	}
}
function sd(e, t) {
	let n = /* @__PURE__ */ new Map();
	return {
		get(r, i) {
			let a = n.get(r);
			return a || (a = fc(e, () => e.gpu.createShaderModule({
				label: i,
				code: r
			})), n.set(r, a), t?.(a, i)), a;
		},
		dispose() {
			n.clear();
		}
	};
}
function cd(e, t) {
	let n = /* @__PURE__ */ new Map();
	return {
		get(r) {
			let i = function(e) {
				return JSON.stringify([...e.entries()].map(([e, t]) => ({
					group: e,
					entries: function(e) {
						return (tt(e)?.entries ?? []).map((e) => ({
							binding: e.binding,
							visibility: e.visibility,
							buffer: e.buffer ? { ...e.buffer } : void 0,
							sampler: e.sampler ? { ...e.sampler } : void 0,
							texture: e.texture ? { ...e.texture } : void 0,
							storageTexture: e.storageTexture ? { ...e.storageTexture } : void 0,
							externalTexture: e.externalTexture ? { ...e.externalTexture } : void 0
						}));
					}(t)
				})));
			}(r), a = n.get(i);
			return a || (a = fc(e, () => e.gpu.createPipelineLayout({ bindGroupLayouts: function(e) {
				let t = Math.max(-1, ...e.keys()), n = [];
				for (let r = 0; r <= t; r++) n.push(pd(e, r));
				return n;
			}(r) }), [...r.values()]), n.set(i, a), t?.(a, "pipeline.layout")), a;
		},
		dispose() {
			n.clear();
		}
	};
}
function ld(e, t = {}) {
	return new ud(e, t);
}
var ud = class {
	device;
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Set();
	#n;
	#r;
	#i = !1;
	constructor(e, t) {
		this.device = e, this.#n = t.errorSink ?? (() => void 0), this.#r = t.registerSettledSource?.(() => [...this.#t]);
	}
	getReady(e) {
		return this.#e.get(e)?.pipeline;
	}
	async failure(e) {
		let t = this.#e.get(e);
		return await t?.validation, t?.failure ?? null;
	}
	getSync(e, t, n) {
		this.#a(n.where);
		let r = this.#e.get(e);
		if (r?.failure && !n.retry) throw r.failure;
		if (r?.pipeline) return r.pipeline;
		(!r || r.failure) && (r = { generation: 0 }, this.#e.set(e, r));
		let i = r, a = ++i.generation;
		try {
			let { value: e, error: r } = uc(this.device, t);
			i.pipeline = e;
			let o = Promise.all([pc(n.dependencies ?? []), r]).then(async (t) => {
				if (this.#i || i.generation !== a) return;
				let r = t.find(Boolean);
				if (r) {
					let e = fn(n.where, r, n.signature);
					i.failure = e, i.pipeline = void 0, i.pending?.reject(e), i.pending = void 0, await this.#n(e);
				} else i.validated = !0, i.pending?.resolve(e), i.pending = void 0;
			});
			return i.validation = o, this.#o(o), e;
		} catch (e) {
			let t = fn(n.where, e, n.signature);
			throw i.failure = t, i.pending?.reject(t), i.pending = void 0, t;
		}
	}
	getAsync(e, t, n) {
		this.#a(n.where);
		let r = this.#e.get(e);
		if (r?.pipeline) return r.validated ? Promise.resolve(r.pipeline) : (r.pending ??= dd(), r.pending.promise);
		if (r?.pending) return r.pending.promise;
		r = {
			generation: 0,
			pending: dd()
		}, this.#e.set(e, r);
		let i = r, a = i.pending, o = ++i.generation, s, c;
		try {
			let e = uc(this.device, t);
			s = e.value, c = e.error;
		} catch (e) {
			s = Promise.reject(e), c = Promise.resolve(null);
		}
		let l = Promise.all([
			s.then((e) => ({ value: e }), (e) => ({ cause: e })),
			pc(n.dependencies ?? []),
			c
		]).then(([e, t, r]) => {
			if (this.#i || i.generation !== o) return;
			let s = t ?? r ?? ("cause" in e ? e.cause : void 0);
			s || "cause" in e ? (i.failure = fn(n.where, s, n.signature), a.reject(i.failure)) : (i.pipeline = e.value, i.validated = !0, a.resolve(i.pipeline)), i.pending = void 0;
		});
		return this.#o(l), a.promise;
	}
	dispose() {
		if (!this.#i) {
			this.#i = !0;
			for (let e of this.#e.values()) e.pending?.reject(pn("gpu.dispose"));
			this.#e.clear(), this.#t.clear(), this.#r?.();
		}
	}
	#a(e) {
		if (this.#i) throw pn(e);
	}
	#o(e) {
		this.#t.add(e), e.then(() => this.#t.delete(e), () => this.#t.delete(e));
	}
};
function dd() {
	let e, t, n = new Promise((n, r) => {
		e = n, t = r;
	});
	return n.catch(() => void 0), {
		promise: n,
		resolve: e,
		reject: t
	};
}
function fd(e, t, n) {
	let r = e.get(t);
	return r || (r = n(), e.set(t, r)), r;
}
function pd(e, t) {
	let n = e.get(t);
	if (!n) throw function(e) {
		return new E({
			code: "VGPU-PIPELINE-LAYOUT-GAP",
			message: `Pipeline bind group ${e} is missing.`,
			fix: "Use consecutive @group() indices starting at 0.",
			where: "pipeline layout"
		});
	}(t);
	return n;
}
// node_modules/vgpu/dist/frame-state.js
var md = e("frame-state");
function hd(e) {
	return e.service(md, gd);
}
function gd() {
	let e = /* @__PURE__ */ new Set(), t = _d(), n = !1, r = !1, i = {
		time: 0,
		deltaTime: 0,
		frameCount: 0,
		advanceBy(e) {
			i.deltaTime = e, i.time += e, r = !0;
		},
		tick() {
			if (n) throw er();
			n = !0;
			try {
				let n = _d();
				r ? r = !1 : (i.deltaTime = Math.max(0, (n - t) / 1e3), i.time += i.deltaTime), t = n, i.frameCount += 1;
				for (let t of [...e]) t();
			} finally {
				n = !1;
			}
		},
		onAdvance(t) {
			return e.add(t), () => {
				e.delete(t);
			};
		}
	};
	return i;
}
function _d() {
	return globalThis.performance?.now?.() ?? Date.now();
}
// node_modules/vgpu/dist/surface.js
function ef(e, t, n = {}) {
	var r;
	let i = A(e, "surface"), a = i.service(tf, () => /* @__PURE__ */ new Map()), o = a.get(t);
	if (o && !o.disposed) throw r = o.label, new E({
		code: "VGPU-SURFACE-DUPLICATE",
		message: `Canvas already has surface${r ? ` '${r}'` : ""}. Fix: reuse or dispose it.`,
		where: "surface"
	});
	let s = new sf(i.device, t, n, (e) => {
		a.get(e.canvas) === e && a.delete(e.canvas), c(), l();
	}), c = hd(i).onAdvance(() => s.applyAutoResize()), l = i.own("resource", () => s.dispose());
	return a.set(t, s), s;
}
var tf = e("surfaces"), nf = 0, rf = 0;
function af() {
	--rf;
}
function of(e) {
	return e instanceof sf;
}
var sf = class {
	device;
	canvas;
	options;
	unregister;
	[ei] = !0;
	resourceIdentity = u("render-target");
	label;
	context;
	autoResize;
	layoutBacked;
	format;
	#e;
	#t;
	#n;
	#r = new d();
	#i = /* @__PURE__ */ new Set();
	#a = /* @__PURE__ */ new Set();
	#o;
	#s;
	#c;
	#l;
	#u = !1;
	#d = !1;
	constructor(e, t, n, r) {
		this.device = e, this.canvas = t, this.options = n, this.unregister = r, this.label = n.label, this.#s = n.clearColor === void 0 ? eu : tu(n.clearColor, "surface.clearColor");
		let i = t.getContext("webgpu");
		if (!i) throw new E({
			code: "VGPU-SURFACE-CONTEXT",
			message: "Canvas WebGPU context failed. Fix: check navigator.gpu and remove any existing 2d/webgl context.",
			where: "surface"
		});
		if (this.context = i, this.layoutBacked = function(e) {
			return typeof e.clientWidth == "number";
		}(t), n.autoResize === !0 && !this.layoutBacked) throw new E({
			code: "VGPU-SURFACE-AUTORESIZE-UNSUPPORTED",
			message: "autoResize needs clientWidth. Fix: call surface.resize([w,h]) for OffscreenCanvas; onResize still fires.",
			where: "surface"
		});
		this.autoResize = n.autoResize ?? (!n.size && this.layoutBacked), this.#o = mf(n.dpr), this.format = n.format ?? globalThis.navigator?.gpu?.getPreferredCanvasFormat?.() ?? "bgra8unorm", this.#t = function(e) {
			if (e !== void 0 && e !== !1) {
				if (e === !0) return "depth24plus";
				if (cf.has(e)) return e;
				throw function(e) {
					return new E({
						code: "VGPU-SURFACE-DEPTH-INVALID",
						message: "Surface depth must be false, true, or a depth-aspect texture format.",
						fix: "Use depth: true, a depth-aspect format such as \"depth24plus\", or omit depth.",
						where: "surface",
						detail: {
							actual: typeof e == "string" || typeof e == "number" ? e : void 0,
							type: typeof e
						}
					});
				}(e);
			}
		}(n.depth), this.#n = function(e) {
			if (e === void 0 || e === !1) return 1;
			if (e === !0 || e === 4) return 4;
			throw new E({
				code: "VGPU-SURFACE-MSAA-INVALID",
				message: "Surface msaa must be false, true, or 4.",
				fix: "Use msaa: false for one sample, msaa: true or msaa: 4 for four samples, or omit msaa.",
				where: "surface",
				detail: {
					actual: typeof e == "string" || typeof e == "number" ? e : void 0,
					type: typeof e
				}
			});
		}(n.msaa), this.#e = Object.freeze({
			colors: Object.freeze([this.format]),
			depth: this.#t,
			sampleCount: this.#n
		});
		let a = df(t), o = function(e, t, n, r) {
			return t.size ? pf(t.size) : n ? uf(e, r) : pf(df(e));
		}(t, n, this.layoutBacked, this.#o);
		(n.size || this.layoutBacked) && ff(t, o);
		try {
			i.configure({
				device: e.gpu,
				format: this.format,
				alphaMode: n.alphaMode ?? "premultiplied",
				colorSpace: n.colorSpace ?? "srgb",
				usage: hf()
			}), this.#c = this.#_(o), this.#l = Object.freeze([...o]);
		} catch (e) {
			try {
				i.unconfigure?.();
			} catch {}
			if (n.size || this.layoutBacked) try {
				ff(t, a);
			} catch {}
			throw e;
		}
	}
	get gpu() {
		return this.context;
	}
	get size() {
		return this.#g(), df(this.canvas);
	}
	get texelSize() {
		let e = this.size;
		return [1 / e[0], 1 / e[1]];
	}
	get color() {
		return this.#g(), new pe(this.device, this.context.getCurrentTexture(), {
			kind: "2d",
			size: this.size,
			format: this.format,
			usage: [
				"render_attachment",
				"texture_binding",
				"copy_src"
			],
			label: this.options.label ? `${this.options.label}.color` : "surface.color"
		}, "external");
	}
	get colors() {
		return [this.color];
	}
	get depth() {
		return this.#g(), this.#c.depth;
	}
	get sampleCount() {
		return this.#g(), this.#n;
	}
	get dpr() {
		return this.#o;
	}
	get clearColor() {
		return nu(this.#s);
	}
	set clearColor(e) {
		this.#s = tu(e, "surface.clearColor");
	}
	get disposed() {
		return this.#u;
	}
	[ti]() {
		return this.#g(), this.#e;
	}
	resize(e) {
		var t;
		if (this.#g(), this.#d) throw t = this.options.label, new E({
			code: "VGPU-SURFACE-RESIZE-REENTRANT",
			message: `Cannot resize this surface${t ? ` '${t}'` : ""} in onResize. Fix: resize derived targets only.`,
			where: "surface.resize"
		});
		this.#f(pf(e), this.#o, !0);
	}
	applyAutoResize() {
		if (this.#u) return;
		if (this.autoResize && this.layoutBacked) {
			let e = mf(this.options.dpr), t = uf(this.canvas, e);
			this.#f(t, e, !0);
			return;
		}
		let e = pf(df(this.canvas));
		du(this.#l, e) || this.#f(e, this.#o, !1);
	}
	onResize(e) {
		this.#g(), this.#i.add(e);
		let t = this.#d;
		this.#d = !0, nf += 1;
		try {
			e(this.#h());
		} finally {
			--nf, this.#d = t;
		}
		return () => {
			this.#i.delete(e);
		};
	}
	onDestroy(e) {
		return this.#g(), this.#r.onDestroy(this, e);
	}
	onTexturesRecreated(e) {
		return this.#g(), this.#a.add(e), () => {
			this.#a.delete(e);
		};
	}
	renderPassDescriptor(e = {}) {
		let { clear: t = [
			0,
			0,
			0,
			1
		], preserve: n, clearDepth: r, clearStencil: i, depthReadOnly: a } = e;
		this.#g();
		let o = pf(df(this.canvas));
		return du(this.#l, o) || this.#f(o, this.#o, !1), {
			colorAttachments: [cu(this.context.getCurrentTexture(), this.#c.msaaColor, t, n)],
			depthStencilAttachment: this.#c.depth ? lu(this.#c.depth, n, r, i, a) : void 0
		};
	}
	dispose() {
		if (this.#u) return;
		this.#u = !0;
		try {
			this.context.unconfigure?.();
		} catch {}
		let e = [];
		try {
			this.unregister(this);
		} catch (t) {
			e.push(t);
		}
		this.#i.clear(), this.#a.clear();
		try {
			this.#r.emit(this);
		} catch (t) {
			e.push(t);
		}
		try {
			lf(this.#c.all);
		} catch (t) {
			e.push(t);
		}
		if (e.length) throw e[0];
	}
	#f(e, t, n) {
		let r = !du(this.#l, e), i = !du(df(this.canvas), e);
		if (!r && !i) {
			this.#o = t;
			return;
		}
		let a = Object.freeze([...e]), o = r ? this.#_(a) : this.#c, s = this.#c, c = n && (i || r && s.all.length > 0), l = this.#d;
		this.#d = !0, nf += 1;
		try {
			i && ff(this.canvas, a), this.#o = t, this.#l = a, this.#c = o;
			let e = [];
			try {
				this.#p();
			} catch (t) {
				e.push(t);
			}
			if (c) try {
				this.#m();
			} catch (t) {
				e.push(t);
			}
			if (r) try {
				lf(s.all);
			} catch (t) {
				e.push(t);
			}
			if (e.length) throw e[0];
		} finally {
			--nf, this.#d = l;
		}
	}
	#p() {
		let e = [];
		for (let t of [...this.#a]) try {
			t();
		} catch (t) {
			e.push(t);
		}
		if (e.length) throw e[0];
	}
	#m() {
		let e = this.#h(), t = [];
		for (let n of [...this.#i]) try {
			n(e);
		} catch (e) {
			t.push(e);
		}
		if (t.length) throw t[0];
	}
	#h() {
		let e = df(this.canvas);
		return {
			width: e[0],
			height: e[1],
			dpr: this.#o,
			surface: this
		};
	}
	#g() {
		if (this.#u) throw function(e) {
			return new E({
				code: "VGPU-SURFACE-DISPOSED",
				message: `Surface '${e ?? "surface"}' is disposed. Fix: call surface(gpu, canvas).`,
				where: "surface"
			});
		}(this.options.label);
	}
	#_(e) {
		let t = [], n = (e) => {
			let n = this.device.createTexture(e);
			return t.push(n), n;
		};
		try {
			return {
				msaaColor: this.#n === 4 ? n({
					kind: "2d",
					size: e,
					format: this.format,
					usage: ["render_attachment"],
					sampleCount: 4,
					label: this.options.label ? `${this.options.label}.color.msaa` : "surface.color.msaa"
				}) : void 0,
				depth: this.#t ? n({
					kind: "2d",
					size: e,
					format: this.#t,
					usage: ["render_attachment", "texture_binding"],
					sampleCount: this.#n,
					label: this.options.label ? `${this.options.label}.depth` : "surface.depth"
				}) : void 0,
				all: t
			};
		} catch (e) {
			try {
				lf(t);
			} catch {}
			throw e;
		}
	}
}, cf = /* @__PURE__ */ new Set([
	"depth16unorm",
	"depth24plus",
	"depth24plus-stencil8",
	"depth32float",
	"depth32float-stencil8"
]);
function lf(e) {
	let t = [];
	for (let n of e) try {
		n.destroy();
	} catch (e) {
		t.push(e);
	}
	if (t.length) throw t[0];
}
function uf(e, t) {
	return pf([Math.round(e.clientWidth * t), Math.round(e.clientHeight * t)]);
}
function df(e) {
	return [e.width, e.height];
}
function ff(e, t) {
	let n = e;
	n.width = t[0], n.height = t[1];
}
function pf(e) {
	return [Math.max(1, Math.floor(e[0])), Math.max(1, Math.floor(e[1]))];
}
function mf(e) {
	let t = globalThis.devicePixelRatio ?? 1;
	return Array.isArray(e) ? Math.min(e[1], Math.max(e[0], t)) : typeof e == "number" ? e : t;
}
function hf() {
	let e = globalThis.GPUTextureUsage;
	return e ? e.RENDER_ATTACHMENT | e.TEXTURE_BINDING | e.COPY_SRC : void 0;
}
// node_modules/vgpu/dist/indirect.js
var gf = {
	drawIndirect: {
		bytes: 16,
		args: "4 u32 values: vertexCount, instanceCount, firstVertex, firstInstance"
	},
	drawIndexedIndirect: {
		bytes: 20,
		args: "5 32-bit values: indexCount, instanceCount, firstIndex, baseVertex (signed), firstInstance"
	},
	dispatchWorkgroupsIndirect: {
		bytes: 12,
		args: "3 u32 values: workgroupCountX, workgroupCountY, workgroupCountZ"
	}
};
function _f(e, t, n, r, i) {
	let a = typeof n == "object" && n ? n.buffer : void 0, o = ep(n) ? n : ep(a) ? a : void 0;
	if (!o) throw tn(e, `received ${tp(n)}; expected a StorageBuffer or { buffer, offset? }.`, t);
	sr(o.buffer, t, i);
	let s = o === n ? 0 : n.offset ?? 0;
	if (typeof s != "number" || !Number.isInteger(s) || s < 0) throw tn(e, `offset must be an integer >= 0; received ${tp(s)}.`, t);
	if (s % 4 != 0) throw tn(e, `offset must be a multiple of 4 (WebGPU requires "indirectOffset is a multiple of 4"); received ${s}.`, t);
	if (!o.buffer.options.usage.includes("indirect")) throw tn(e, `the buffer lacks the "indirect" usage (WebGPU requires "indirectBuffer.usage contains INDIRECT"); create it with storage(gpu, ${o.size}, { indirect: true }).`, t);
	let { bytes: c, args: l } = gf[r];
	if (s + c > o.size) throw tn(e, `${r} reads ${c} bytes (${l}) at offset ${s}, but offset + ${c} = ${s + c} exceeds the buffer size ${o.size}.`, t);
	return {
		buffer: o.gpu,
		offset: s
	};
}
function ep(e) {
	return typeof e == "object" && !!e && "gpu" in e && "size" in e && e.buffer instanceof f;
}
function tp(e) {
	if (typeof e == "string") return `"${e}"`;
	try {
		return JSON.stringify(e) ?? String(e);
	} catch {
		return String(e);
	}
}
// node_modules/vgpu/dist/frame-protocols.js
var np = Symbol("vgpu.frame.drawable"), rp = Symbol("vgpu.frame.bundle"), ip = Symbol("vgpu.frame.passAttachment"), ap = Symbol("vgpu.frame.compute");
// node_modules/vgpu/dist/sampler.js
function op(e, t) {
	return up(A(e, "sampler")).sampler(t);
}
var sp = 1;
function cp(e) {
	if (typeof e != "object" || !e) return JSON.stringify(e);
	if (Array.isArray(e)) return `[${e.map(cp).join(",")}]`;
	let t = e;
	return `{${Object.keys(t).sort().map((e) => `${JSON.stringify(e)}:${cp(t[e])}`).join(",")}}`;
}
// node_modules/vgpu/dist/render-service.js
var lp = e("render-service");
function up(e) {
	return e.service(lp, dp);
}
function dp(e) {
	let t = e.device, n = mi(), r = ld(t, {
		errorSink: (t) => e.reportError(t),
		registerSettledSource: (t) => e.registerSettledSource(t)
	}), i = ld(t, {
		errorSink: (t) => e.reportError(t),
		registerSettledSource: (t) => e.registerSettledSource(t)
	}), a = /* @__PURE__ */ new Set(), o = e.registerSettledSource(() => [...a]), s = (t, n) => {
		let r = mc(t, n, (t) => e.reportError(t));
		a.add(r), r.then(() => a.delete(r), () => a.delete(r));
	}, c = sd(t, s), l = cd(t, s), u = function(e) {
		let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new WeakMap();
		return {
			sampler(r = {}) {
				let i = cp(r), a = t.get(i);
				return a || (a = e.gpu.createSampler(r), t.set(i, a), n.set(a, {
					kind: "sampler",
					id: sp++
				})), a;
			},
			identity(e) {
				let t = n.get(e);
				return t || (t = {
					kind: "sampler",
					id: sp++
				}, n.set(e, t)), t;
			}
		};
	}(t);
	return e.own("service", () => {
		a.clear(), o(), r.dispose(), i.dispose(), c.dispose(), l.dispose(), n.dispose();
	}), {
		binds: n,
		pipelines: r,
		computePipelines: i,
		shaderModules: c,
		pipelineLayouts: l,
		sampler: (e) => u.sampler(e)
	};
}
// node_modules/vgpu/dist/shader-source-snapshot.js
var fp = /* @__PURE__ */ new WeakSet(), pp = !0;
function mp(e) {
	try {
		return Object.isFrozen(e);
	} catch {
		return !1;
	}
}
function hp(e) {
	mp(e) || (pp = !1);
}
function gp(e, t) {
	return L(e, t, (e) => ({
		bindings: I(R(e, "bindings", `${t}.bindings`), `${t}.bindings`, _p),
		entryPoints: I(R(e, "entryPoints", `${t}.entryPoints`), `${t}.entryPoints`, em),
		overrides: I(R(e, "overrides", `${t}.overrides`), `${t}.overrides`, im),
		featuresRequired: I(R(e, "featuresRequired", `${t}.featuresRequired`), `${t}.featuresRequired`, ih),
		aliases: I(R(e, "aliases", `${t}.aliases`), `${t}.aliases`, am),
		structs: I(R(e, "structs", `${t}.structs`), `${t}.structs`, om),
		hostShareableLayouts: I(R(e, "hostShareableLayouts", `${t}.hostShareableLayouts`), `${t}.hostShareableLayouts`, lm)
	}));
}
function _p(e, t) {
	return L(e, t, (e) => {
		let n = z(e, "addressSpace", `${t}.addressSpace`), r = z(e, "access", `${t}.access`), i = z(e, "struct", `${t}.struct`), a = z(e, "layout", `${t}.layout`), o = z(e, "bindingLayout", `${t}.bindingLayout`);
		return {
			group: H(R(e, "group", `${t}.group`), `${t}.group`),
			binding: H(R(e, "binding", `${t}.binding`), `${t}.binding`),
			name: B(e, "name", `${t}.name`),
			mangledName: B(e, "mangledName", `${t}.mangledName`),
			type: F(R(e, "type", `${t}.type`), `${t}.type`),
			kind: U(R(e, "kind", `${t}.kind`), `${t}.kind`, [
				"buffer",
				"texture",
				"sampler",
				"externalTexture",
				"unknown"
			]),
			...n.present ? { addressSpace: U(n.value, `${t}.addressSpace`, [
				"function",
				"private",
				"workgroup",
				"uniform",
				"storage",
				"handle"
			]) } : {},
			...r.present ? { access: U(r.value, `${t}.access`, [
				"read",
				"write",
				"read_write"
			]) } : {},
			...i.present ? { struct: om(i.value, `${t}.struct`) } : {},
			...a.present ? { layout: lm(a.value, `${t}.layout`) } : {},
			...o.present ? { bindingLayout: function(e, t) {
				return L(e, t, (e) => {
					let n = V(R(e, "kind", `${t}.kind`), `${t}.kind`);
					switch (n) {
						case "buffer": return {
							kind: n,
							buffer: L(R(e, "buffer", `${t}.buffer`), `${t}.buffer`, (e) => {
								let n = z(e, "minBindingSize", `${t}.buffer.minBindingSize`);
								return R(e, "hasDynamicOffset", `${t}.buffer.hasDynamicOffset`) !== !1 && W(`${t}.buffer.hasDynamicOffset`, "prepared layouts require false"), {
									type: U(R(e, "type", `${t}.buffer.type`), `${t}.buffer.type`, [
										"uniform",
										"storage",
										"read-only-storage"
									]),
									hasDynamicOffset: !1,
									...n.present ? { minBindingSize: H(n.value, `${t}.buffer.minBindingSize`) } : {}
								};
							})
						};
						case "sampler": return {
							kind: n,
							sampler: L(R(e, "sampler", `${t}.sampler`), `${t}.sampler`, (e) => ({ type: U(R(e, "type", `${t}.sampler.type`), `${t}.sampler.type`, [
								"filtering",
								"non-filtering",
								"comparison"
							]) }))
						};
						case "texture": return {
							kind: n,
							texture: L(R(e, "texture", `${t}.texture`), `${t}.texture`, (e) => ({
								sampleType: U(R(e, "sampleType", `${t}.texture.sampleType`), `${t}.texture.sampleType`, [
									"float",
									"unfilterable-float",
									"depth",
									"sint",
									"uint"
								]),
								viewDimension: U(R(e, "viewDimension", `${t}.texture.viewDimension`), `${t}.texture.viewDimension`, [
									"1d",
									"2d",
									"2d-array",
									"cube",
									"cube-array",
									"3d"
								]),
								multisampled: sh(R(e, "multisampled", `${t}.texture.multisampled`), `${t}.texture.multisampled`)
							}))
						};
						case "storageTexture": return {
							kind: n,
							storageTexture: L(R(e, "storageTexture", `${t}.storageTexture`), `${t}.storageTexture`, (e) => ({
								access: U(R(e, "access", `${t}.storageTexture.access`), `${t}.storageTexture.access`, [
									"write-only",
									"read-only",
									"read-write"
								]),
								format: B(e, "format", `${t}.storageTexture.format`),
								viewDimension: U(R(e, "viewDimension", `${t}.storageTexture.viewDimension`), `${t}.storageTexture.viewDimension`, [
									"1d",
									"2d",
									"2d-array",
									"cube",
									"cube-array",
									"3d"
								])
							}))
						};
						case "externalTexture": return {
							kind: n,
							externalTexture: L(R(e, "externalTexture", `${t}.externalTexture`), `${t}.externalTexture`, () => ({}))
						};
						default: return W(`${t}.kind`, `unknown binding layout '${n}'`);
					}
				});
			}(o.value, `${t}.bindingLayout`) } : {}
		};
	});
}
function em(e, t) {
	return L(e, t, (e) => {
		let n = U(R(e, "stage", `${t}.stage`), `${t}.stage`, [
			"vertex",
			"fragment",
			"compute"
		]), r = z(e, "workgroupSize", `${t}.workgroupSize`), i = z(e, "inputs", `${t}.inputs`);
		n === "vertex" && !i.present && W(`${t}.inputs`, "vertex entries require input metadata"), n !== "compute" && r.present && W(`${t}.workgroupSize`, "only compute entries may declare a workgroup size");
		let a = r.present ? function(e, t) {
			let n = I(e, t, (e, t) => e === "unresolved" ? NaN : (typeof e == "number" && Number.isFinite(e) || W(t, "expected a finite number or 'unresolved'"), e));
			return n.length !== 3 && W(t, "expected exactly three workgroup axes"), n;
		}(r.value, `${t}.workgroupSize`) : void 0;
		return n === "compute" && a === void 0 && W(`${t}.workgroupSize`, "compute entries require workgroup metadata"), {
			name: B(e, "name", `${t}.name`),
			mangledName: B(e, "mangledName", `${t}.mangledName`),
			stage: n,
			...a ? { workgroupSize: a } : {},
			bindings: I(R(e, "bindings", `${t}.bindings`), `${t}.bindings`, nm),
			samplingPairs: I(R(e, "samplingPairs", `${t}.samplingPairs`), `${t}.samplingPairs`, rm),
			...i.present ? { inputs: I(i.value, `${t}.inputs`, tm) } : {}
		};
	});
}
function tm(e, t) {
	return L(e, t, (e) => ({
		name: B(e, "name", `${t}.name`),
		location: H(R(e, "location", `${t}.location`), `${t}.location`),
		type: F(R(e, "type", `${t}.type`), `${t}.type`)
	}));
}
function nm(e, t) {
	return L(e, t, (e) => ({
		group: H(R(e, "group", `${t}.group`), `${t}.group`),
		binding: H(R(e, "binding", `${t}.binding`), `${t}.binding`)
	}));
}
function rm(e, t) {
	return L(e, t, (e) => ({
		texture: nm(R(e, "texture", `${t}.texture`), `${t}.texture`),
		sampler: nm(R(e, "sampler", `${t}.sampler`), `${t}.sampler`),
		mode: U(R(e, "mode", `${t}.mode`), `${t}.mode`, ["filtering", "comparison"])
	}));
}
function im(e, t) {
	return L(e, t, (e) => {
		let n = z(e, "id", `${t}.id`), r = z(e, "defaultValue", `${t}.defaultValue`);
		return {
			name: B(e, "name", `${t}.name`),
			mangledName: B(e, "mangledName", `${t}.mangledName`),
			...n.present ? { id: H(n.value, `${t}.id`) } : {},
			...r.present ? { defaultValue: V(r.value, `${t}.defaultValue`) } : {}
		};
	});
}
function am(e, t) {
	return L(e, t, (e) => ({
		name: B(e, "name", `${t}.name`),
		mangledName: B(e, "mangledName", `${t}.mangledName`),
		target: F(R(e, "target", `${t}.target`), `${t}.target`)
	}));
}
function om(e, t) {
	return L(e, t, (e) => ({
		name: B(e, "name", `${t}.name`),
		mangledName: B(e, "mangledName", `${t}.mangledName`),
		members: I(R(e, "members", `${t}.members`), `${t}.members`, sm)
	}));
}
function sm(e, t) {
	return L(e, t, (e) => {
		let n = z(e, "align", `${t}.align`), r = z(e, "size", `${t}.size`);
		return {
			name: B(e, "name", `${t}.name`),
			type: F(R(e, "type", `${t}.type`), `${t}.type`),
			...n.present ? { align: oh(n.value, `${t}.align`) } : {},
			...r.present ? { size: H(r.value, `${t}.size`) } : {}
		};
	});
}
function cm(e, t) {
	return L(e, t, (e) => ({
		name: B(e, "name", `${t}.name`),
		resolvedName: B(e, "resolvedName", `${t}.resolvedName`),
		parameterNames: I(R(e, "parameterNames", `${t}.parameterNames`), `${t}.parameterNames`, ih)
	}));
}
function F(e, t) {
	return L(e, t, (e) => {
		let n = V(R(e, "kind", `${t}.kind`), `${t}.kind`);
		switch (n) {
			case "scalar": return {
				kind: n,
				name: U(R(e, "name", `${t}.name`), `${t}.name`, [
					"f32",
					"f16",
					"i32",
					"u32",
					"bool"
				])
			};
			case "atomic": return {
				kind: n,
				element: F(R(e, "element", `${t}.element`), `${t}.element`)
			};
			case "vector": return {
				kind: n,
				width: U(R(e, "width", `${t}.width`), `${t}.width`, [
					2,
					3,
					4
				]),
				element: F(R(e, "element", `${t}.element`), `${t}.element`)
			};
			case "matrix": return {
				kind: n,
				columns: U(R(e, "columns", `${t}.columns`), `${t}.columns`, [
					2,
					3,
					4
				]),
				rows: U(R(e, "rows", `${t}.rows`), `${t}.rows`, [
					2,
					3,
					4
				]),
				element: F(R(e, "element", `${t}.element`), `${t}.element`)
			};
			case "array": {
				let r = z(e, "count", `${t}.count`), i = z(e, "countExpression", `${t}.countExpression`);
				return {
					kind: n,
					element: F(R(e, "element", `${t}.element`), `${t}.element`),
					...r.present ? { count: ah(r.value, `${t}.count`) } : {},
					...i.present ? { countExpression: V(i.value, `${t}.countExpression`) } : {}
				};
			}
			case "ptr": {
				let r = z(e, "access", `${t}.access`);
				return {
					kind: n,
					addressSpace: V(R(e, "addressSpace", `${t}.addressSpace`), `${t}.addressSpace`),
					element: F(R(e, "element", `${t}.element`), `${t}.element`),
					...r.present ? { access: V(r.value, `${t}.access`) } : {}
				};
			}
			case "sampler": return {
				kind: n,
				comparison: sh(R(e, "comparison", `${t}.comparison`), `${t}.comparison`)
			};
			case "texture": {
				let r = z(e, "dimension", `${t}.dimension`), i = z(e, "sampleType", `${t}.sampleType`), a = z(e, "texelFormat", `${t}.texelFormat`), o = z(e, "access", `${t}.access`);
				return {
					kind: n,
					textureKind: V(R(e, "textureKind", `${t}.textureKind`), `${t}.textureKind`),
					...r.present ? { dimension: U(r.value, `${t}.dimension`, [
						"1d",
						"2d",
						"2d_array",
						"3d",
						"cube",
						"cube_array",
						"multisampled_2d",
						"depth_2d",
						"depth_2d_array",
						"depth_cube",
						"depth_cube_array",
						"depth_multisampled_2d"
					]) } : {},
					...i.present ? { sampleType: F(i.value, `${t}.sampleType`) } : {},
					...a.present ? { texelFormat: V(a.value, `${t}.texelFormat`) } : {},
					...o.present ? { access: U(o.value, `${t}.access`, [
						"read",
						"write",
						"read_write"
					]) } : {}
				};
			}
			case "identifier": {
				let r = z(e, "mangledName", `${t}.mangledName`);
				return {
					kind: n,
					name: B(e, "name", `${t}.name`),
					...r.present ? { mangledName: V(r.value, `${t}.mangledName`) } : {}
				};
			}
			default: return W(`${t}.kind`, `unknown WGSL type '${n}'`);
		}
	});
}
function lm(e, t) {
	return L(e, t, (e) => {
		let n = z(e, "size", `${t}.size`), r = z(e, "stride", `${t}.stride`), i = z(e, "members", `${t}.members`), a = z(e, "element", `${t}.element`), o = z(e, "runtimeSized", `${t}.runtimeSized`), s = {
			name: B(e, "name", `${t}.name`),
			mangledName: B(e, "mangledName", `${t}.mangledName`),
			layoutMode: U(R(e, "layoutMode", `${t}.layoutMode`), `${t}.layoutMode`, ["wgsl-host-shareable-v1"]),
			type: F(R(e, "type", `${t}.type`), `${t}.type`),
			align: oh(R(e, "align", `${t}.align`), `${t}.align`),
			...n.present ? { size: H(n.value, `${t}.size`) } : {},
			...r.present ? { stride: ah(r.value, `${t}.stride`) } : {},
			...i.present ? { members: I(i.value, `${t}.members`, um) } : {},
			...a.present ? { element: lm(a.value, `${t}.element`) } : {},
			...o.present ? { runtimeSized: sh(o.value, `${t}.runtimeSized`) } : {}
		};
		return function(e, t) {
			let n = e.element !== void 0 || e.stride !== void 0 || e.members !== void 0;
			switch (e.stride !== void 0 && (e.element || W(`${t}.element`, "stride requires element metadata"), e.stride % e.element.align !== 0 && W(`${t}.stride`, "must be aligned to the element alignment"), e.element.size !== void 0 && e.stride < e.element.size && W(`${t}.stride`, "must not be smaller than the element size")), e.runtimeSized && (e.type.kind !== "array" || e.type.count !== void 0 || e.size !== void 0 || !e.element || e.stride === void 0) && W(`${t}.runtimeSized`, "is inconsistent with runtime-sized array metadata"), (e.type.kind === "array" || e.type.kind === "matrix") && (e.element && e.stride !== void 0 || W(t, `${e.type.kind} layout requires element and stride metadata`), e.type.kind === "array" && e.type.count !== void 0 && e.size !== e.stride * e.type.count && W(`${t}.size`, "does not match array count and stride")), e.type.kind) {
				case "scalar": {
					e.type.name === "bool" && W(`${t}.type`, "bool is not host-shareable");
					let r = e.type.name === "f16" ? 2 : 4;
					mm(e, t, r, r, n);
					break;
				}
				case "atomic":
					(e.type.element.kind !== "scalar" || e.type.element.name !== "i32" && e.type.element.name !== "u32") && W(`${t}.type.element`, "atomic layout requires i32 or u32 scalar storage"), mm(e, t, 4, 4, n);
					break;
				case "vector": {
					let r = e.type.element;
					(r.kind !== "scalar" || r.name === "bool") && W(`${t}.type.element`, "vector layout requires a numeric scalar");
					let i = r.name === "f16" ? 2 : 4;
					mm(e, t, e.type.width === 2 ? i * 2 : i * 4, i * e.type.width, n);
					break;
				}
				case "matrix": {
					let n = e.type.element;
					(n.kind !== "scalar" || n.name !== "f32" && n.name !== "f16") && W(`${t}.type.element`, "matrix layout requires an f32 or f16 scalar"), e.element && e.element.type.kind === "vector" && e.element.type.width === e.type.rows && th(e.element.type.element, n) || W(`${t}.element.type`, "does not match the matrix column vector");
					let r = gm(e.element.align, hm(e.element, `${t}.element`));
					e.align !== e.element.align && W(`${t}.align`, "does not match the matrix column alignment"), e.stride !== r && W(`${t}.stride`, "does not match the matrix column stride"), e.size !== r * e.type.columns && W(`${t}.size`, "does not match matrix columns and stride"), e.members && W(`${t}.members`, "matrix layouts cannot contain struct members");
					break;
				}
				case "array": {
					e.element && th(e.element.type, e.type.element) || W(`${t}.element.type`, "does not match the array element type");
					let n = gm(e.element.align, hm(e.element, `${t}.element`));
					e.align !== e.element.align && W(`${t}.align`, "does not match the array element alignment"), e.stride !== n && W(`${t}.stride`, "does not match the array element stride"), e.runtimeSized !== (e.type.count === void 0) && W(`${t}.runtimeSized`, "does not match the array count"), e.members && W(`${t}.members`, "array layouts cannot contain struct members");
					break;
				}
				case "identifier":
					(!e.members || e.element || e.stride !== void 0 || e.runtimeSized !== void 0) && W(t, "struct layout shape is incomplete or contains array metadata");
					break;
				default: W(`${t}.type`, `type '${e.type.kind}' cannot have a host-shareable layout`);
			}
			if (!e.members) return;
			let r = 0, i = 1;
			for (let [n, a] of e.members.entries()) {
				let o = `${t}.members[${n}]`, s = Math.max(a.layout.align, a.explicitAlign ?? 1), c = Math.max(a.layout.size ?? 0, a.explicitSize ?? 0);
				a.align !== s && W(`${o}.align`, "does not match intrinsic/explicit alignment"), a.size !== c && W(`${o}.size`, "does not match intrinsic/explicit size");
				let l = gm(a.align, r);
				a.offset !== l && W(`${o}.offset`, "does not match the aligned preceding bound"), r = a.offset + (a.size ?? 0), a.layout.runtimeSized && n !== e.members.length - 1 && W(o, "runtime-sized arrays must be the final member"), i = Math.max(i, a.align);
			}
			e.align !== i && W(`${t}.align`, "does not match the maximum member alignment"), e.size !== gm(i, r) && W(`${t}.size`, "does not match the rounded containing bound");
		}(s, t), s;
	});
}
function um(e, t) {
	return L(e, t, (e) => {
		let n = z(e, "size", `${t}.size`), r = z(e, "explicitAlign", `${t}.explicitAlign`), i = z(e, "explicitSize", `${t}.explicitSize`);
		return {
			name: B(e, "name", `${t}.name`),
			offset: H(R(e, "offset", `${t}.offset`), `${t}.offset`),
			align: oh(R(e, "align", `${t}.align`), `${t}.align`),
			...n.present ? { size: H(n.value, `${t}.size`) } : {},
			type: F(R(e, "type", `${t}.type`), `${t}.type`),
			layout: lm(R(e, "layout", `${t}.layout`), `${t}.layout`),
			...r.present ? { explicitAlign: oh(r.value, `${t}.explicitAlign`) } : {},
			...i.present ? { explicitSize: H(i.value, `${t}.explicitSize`) } : {}
		};
	});
}
function dm(e) {
	let t = /* @__PURE__ */ new Map();
	for (let [n, r] of e.bindings.entries()) {
		let e = eh(r);
		if (t.has(e) && W(`reflection.bindings[${n}]`, `duplicate binding coordinate ${e}`), t.set(e, r), r.kind === "buffer") {
			let e = `reflection.bindings[${n}]`, t = r.bindingLayout;
			t?.kind !== "buffer" && W(`${e}.bindingLayout`, "does not match binding kind 'buffer'"), r.addressSpace !== "uniform" && r.addressSpace !== "storage" && W(`${e}.addressSpace`, "buffer bindings require a uniform or storage address space"), r.layout || W(`${e}.layout`, "buffer bindings require host-shareable packing metadata");
			let i = r.addressSpace === "uniform" ? "uniform" : r.access === "read" ? "read-only-storage" : "storage";
			t.buffer.type !== i && W(`${e}.bindingLayout.buffer.type`, `does not match ${r.addressSpace}${r.access ? `/${r.access}` : ""} buffer metadata`);
		} else {
			let e = r.kind === "sampler" ? "sampler" : r.kind === "externalTexture" ? "externalTexture" : void 0;
			e && r.bindingLayout?.kind !== e && W(`reflection.bindings[${n}].bindingLayout`, `does not match binding kind '${r.kind}'`), r.kind === "texture" && r.bindingLayout && r.bindingLayout.kind !== "texture" && r.bindingLayout.kind !== "storageTexture" && W(`reflection.bindings[${n}].bindingLayout`, "does not describe a texture binding");
		}
	}
	_m(e.structs, "reflection.structs"), _m(e.aliases, "reflection.aliases"), _m(e.overrides, "reflection.overrides"), function(e, t) {
		let n = /* @__PURE__ */ new Set();
		for (let [r, i] of e.entries()) n.has(i) && W(`${t}[${r}]`, `duplicate value '${i}'`), n.add(i);
	}(e.featuresRequired, "reflection.featuresRequired");
	let n = /* @__PURE__ */ new Set();
	for (let [r, i] of e.entryPoints.entries()) {
		n.has(i.name) && W(`reflection.entryPoints[${r}].name`, `duplicate entry identity '${i.name}'`), n.add(i.name);
		let e = /* @__PURE__ */ new Set();
		for (let [n, a] of (i.bindings ?? []).entries()) {
			let i = eh(a);
			t.has(i) || W(`reflection.entryPoints[${r}].bindings[${n}]`, `dangling binding reference ${i}`), e.has(i) && W(`reflection.entryPoints[${r}].bindings[${n}]`, `duplicate binding reference ${i}`), e.add(i);
		}
		let a = /* @__PURE__ */ new Set();
		for (let [e, t] of (i.inputs ?? []).entries()) a.has(t.location) && W(`reflection.entryPoints[${r}].inputs[${e}].location`, `duplicate vertex input location ${t.location}`), a.add(t.location);
		let o = /* @__PURE__ */ new Set();
		for (let [n, a] of (i.samplingPairs ?? []).entries()) {
			let i = eh(a.texture), s = eh(a.sampler), c = t.get(i), l = t.get(s);
			e.has(i) && c || W(`reflection.entryPoints[${r}].samplingPairs[${n}].texture`, `dangling or inactive texture reference ${i}`), e.has(s) && l || W(`reflection.entryPoints[${r}].samplingPairs[${n}].sampler`, `dangling or inactive sampler reference ${s}`), c.bindingLayout?.kind !== "texture" && c.bindingLayout?.kind !== "externalTexture" && W(`reflection.entryPoints[${r}].samplingPairs[${n}].texture`, "reference is not a sampled texture"), l.bindingLayout?.kind !== "sampler" && W(`reflection.entryPoints[${r}].samplingPairs[${n}].sampler`, "reference is not a sampler"), a.mode === "comparison" != (l.bindingLayout.sampler.type === "comparison") && W(`reflection.entryPoints[${r}].samplingPairs[${n}].mode`, "does not match the referenced sampler type");
			let u = `${i}|${s}|${a.mode}`;
			o.has(u) && W(`reflection.entryPoints[${r}].samplingPairs[${n}]`, "duplicate sampling relationship"), o.add(u);
		}
	}
	let r = /* @__PURE__ */ new Map();
	for (let t of e.structs) r.set(t.name, t), r.set(t.mangledName, t);
	let i = /* @__PURE__ */ new Map();
	for (let t of e.aliases) i.set(t.name, t), i.set(t.mangledName, t);
	(function(e, t) {
		let n = (e, r) => {
			t(e, r), "element" in e && n(e.element, `${r}.element`), e.kind === "texture" && e.sampleType && n(e.sampleType, `${r}.sampleType`);
		};
		e.bindings.forEach((e, t) => n(e.type, `reflection.bindings[${t}].type`)), e.entryPoints.forEach((e, t) => e.inputs?.forEach((e, r) => n(e.type, `reflection.entryPoints[${t}].inputs[${r}].type`))), e.aliases.forEach((e, t) => n(e.target, `reflection.aliases[${t}].target`)), e.structs.forEach((e, t) => e.members.forEach((e, r) => n(e.type, `reflection.structs[${t}].members[${r}].type`)));
		let r = (e, t) => {
			n(e.type, `${t}.type`), e.members?.forEach((e, i) => {
				n(e.type, `${t}.members[${i}].type`), r(e.layout, `${t}.members[${i}].layout`);
			}), e.element && r(e.element, `${t}.element`);
		};
		e.hostShareableLayouts.forEach((e, t) => r(e, `reflection.hostShareableLayouts[${t}]`));
	})(e, (e, t) => {
		e.kind === "identifier" && !r.has(e.mangledName ?? e.name) && !i.has(e.mangledName ?? e.name) && W(t, `unknown type reference '${e.mangledName ?? e.name}'`);
	});
	for (let [t, n] of e.bindings.entries()) {
		let a = `reflection.bindings[${t}]`, o = pm(n.type, r, i, /* @__PURE__ */ new Set(), `${a}.type`);
		if (n.struct) {
			let e = r.get(n.struct.mangledName) ?? r.get(n.struct.name);
			e && th(e, n.struct) || W(`${a}.struct`, "does not match a canonical reflected struct");
			let t = o.kind === "identifier" ? r.get(o.mangledName ?? o.name) : void 0;
			t && th(t, n.struct) || W(`${a}.struct`, "does not match the alias-resolved binding type");
		}
		if (n.layout) {
			(n.layout.name !== n.name || n.layout.mangledName !== n.mangledName) && W(`${a}.layout`, "does not belong to the binding identity");
			let t = e.hostShareableLayouts.find((e) => e.name === n.layout.name && e.mangledName === n.layout.mangledName);
			t && th(t, n.layout) || W(`${a}.layout`, "does not match a canonical host-shareable layout"), th(o, n.layout.type) || W(`${a}.layout.type`, "does not match the alias-resolved binding type"), n.bindingLayout?.kind === "buffer" && n.bindingLayout.buffer.minBindingSize !== n.layout.size && W(`${a}.bindingLayout.buffer.minBindingSize`, "does not match the host-shareable layout size");
		}
	}
	e.hostShareableLayouts.forEach((e, t) => fm(e, `reflection.hostShareableLayouts[${t}]`, r, i));
}
function fm(e, t, n, r) {
	let i = pm(e.type, n, r, /* @__PURE__ */ new Set(), `${t}.type`);
	if (i.kind === "identifier") {
		let a = n.get(i.mangledName ?? i.name);
		a || W(`${t}.type`, `unknown struct '${i.mangledName ?? i.name}'`), e.members && e.members.length === a.members.length || W(`${t}.members`, "does not match the canonical struct member count");
		for (let i = 0; i < a.members.length; i++) {
			let o = a.members[i], s = e.members[i];
			s.name === o.name && th(s.type, o.type) || W(`${t}.members[${i}]`, "does not match the canonical struct member"), s.explicitAlign !== o.align && W(`${t}.members[${i}].explicitAlign`, "does not match the canonical struct member align attribute"), s.explicitSize !== o.size && W(`${t}.members[${i}].explicitSize`, "does not match the canonical struct member size attribute"), th(pm(o.type, n, r, /* @__PURE__ */ new Set(), `${t}.members[${i}].type`), s.layout.type) || W(`${t}.members[${i}].layout.type`, "does not match the resolved member type");
		}
	}
	e.members?.forEach((e, i) => fm(e.layout, `${t}.members[${i}].layout`, n, r)), e.element && fm(e.element, `${t}.element`, n, r);
}
function pm(e, t, n, r, i) {
	switch (e.kind) {
		case "identifier": {
			let a = e.mangledName ?? e.name;
			if (t.has(a)) return e;
			let o = n.get(a);
			o || W(i, `unknown type reference '${a}'`), r.has(a) && W(i, `cyclic alias reference '${a}'`), r.add(a);
			try {
				return pm(o.target, t, n, r, i);
			} finally {
				r.delete(a);
			}
		}
		case "array":
		case "atomic":
		case "vector":
		case "matrix":
		case "ptr": return {
			...e,
			element: pm(e.element, t, n, r, `${i}.element`)
		};
		case "texture": return {
			...e,
			...e.sampleType ? { sampleType: pm(e.sampleType, t, n, r, `${i}.sampleType`) } : {}
		};
		default: return e;
	}
}
function mm(e, t, n, r, i) {
	e.align !== n && W(`${t}.align`, `expected intrinsic alignment ${n}`), e.size !== r && W(`${t}.size`, `expected intrinsic size ${r}`), (i || e.runtimeSized !== void 0) && W(t, "leaf layout contains composite metadata");
}
function hm(e, t) {
	return e.size === void 0 && W(`${t}.size`, "element layout must have a fixed size"), e.size;
}
function gm(e, t) {
	return Math.ceil(t / e) * e;
}
function _m(e, t) {
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
	for (let [i, a] of e.entries()) n.has(a.name) && W(`${t}[${i}].name`, `duplicate identity '${a.name}'`), r.has(a.mangledName) && W(`${t}[${i}].mangledName`, `duplicate identity '${a.mangledName}'`), n.add(a.name), r.add(a.mangledName);
}
function eh(e) {
	return `${e.group}:${e.binding}`;
}
function th(e, t) {
	if (Object.is(e, t)) return !0;
	if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
	if (Array.isArray(e) || Array.isArray(t)) return Array.isArray(e) && Array.isArray(t) && e.length === t.length && e.every((e, n) => th(e, t[n]));
	let n = Object.entries(e), r = Object.entries(t);
	return n.length === r.length && n.every(([e, n]) => Object.hasOwn(t, e) && th(n, t[e]));
}
function I(e, t, n) {
	return Array.isArray(e) || W(t, "expected an array"), hp(e), nh(e, t, () => {
		let r = [];
		for (let i = 0; i < e.length; i++) {
			let a = rh(e, String(i), `${t}[${i}]`);
			a || W(`${t}[${i}]`, "sparse arrays are not allowed"), "value" in a || W(`${t}[${i}]`, "accessor array elements are not allowed"), r.push(n(a.value, `${t}[${i}]`));
		}
		return r;
	});
}
function L(e, t, n) {
	(typeof e != "object" || !e || Array.isArray(e)) && W(t, "expected a plain data object"), hp(e);
	let r;
	try {
		r = Object.getPrototypeOf(e);
	} catch {
		return W(t, "could not inspect object prototype");
	}
	return r !== Object.prototype && r !== null && W(t, "expected a plain data object"), nh(e, t, () => n(e));
}
function nh(e, t, n) {
	fp.has(e) && W(t, "cyclic metadata is not allowed"), fp.add(e);
	try {
		return n();
	} finally {
		fp.delete(e);
	}
}
function R(e, t, n) {
	let r = rh(e, t, n);
	return r || W(n, "missing required own data property"), "value" in r || W(n, "accessor properties are not allowed"), r.value === void 0 && W(n, "undefined is not JSON-compatible"), r.value;
}
function z(e, t, n) {
	let r = rh(e, t, n);
	return r ? ("value" in r || W(n, "accessor properties are not allowed"), r.value === void 0 && W(n, "optional undefined properties must be omitted"), {
		present: !0,
		value: r.value
	}) : { present: !1 };
}
function rh(e, t, n) {
	try {
		return Object.getOwnPropertyDescriptor(e, t);
	} catch {
		return W(n, "could not read its own property descriptor");
	}
}
function B(e, t, n, r = !1) {
	let i = R(e, t, n);
	return r && typeof i == "string" ? i : V(i, n);
}
function ih(e, t) {
	return V(e, t);
}
function V(e, t) {
	return (typeof e != "string" || e.length === 0) && W(t, "expected a nonempty string"), e;
}
function H(e, t) {
	return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && W(t, "expected a non-negative safe integer"), e;
}
function ah(e, t) {
	let n = H(e, t);
	return n === 0 && W(t, "expected a positive integer"), n;
}
function oh(e, t) {
	let n = ah(e, t);
	return Number.isInteger(Math.log2(n)) || W(t, "expected a positive power of two"), n;
}
function sh(e, t) {
	return typeof e != "boolean" && W(t, "expected a boolean"), e;
}
function U(e, t, n) {
	return n.includes(e) || W(t, `expected one of ${n.map(String).join(", ")}`), e;
}
function W(e, t) {
	throw ar(e, t);
}
function ch(e, t) {
	return (e ^ BigInt(t)) * 1099511628211n & 18446744073709551615n;
}
// node_modules/vgpu/dist/shader-source.js
var lh = /* @__PURE__ */ new WeakMap();
function uh(e) {
	if (typeof e == "string") throw ir();
	if (typeof e != "object" || !e || Array.isArray(e)) throw ar("shader", "expected a prepared ShaderSource object");
	let t = lh.get(e);
	if (t?.snapshot) return t.snapshot;
	let n = mp(e), r = function(e, t) {
		let n;
		try {
			n = Object.getOwnPropertyDescriptor(e, t);
		} catch {
			throw ar(t, "could not read its own property descriptor");
		}
		if (!n) throw ar(t, "missing required own data property");
		if (!("value" in n)) throw ar(t, "accessor properties are not allowed");
		return n.value;
	}(e, "version");
	if (r === 1) throw ir();
	if (typeof r == "number" && Number.isInteger(r) && r !== 2) throw function(e, t) {
		return new E({
			code: "VGPU-SHADER-SOURCE-VERSION",
			message: `ShaderSource version ${e} is unsupported; this runtime supports version 2${t ? ` (producer: ${t})` : ""}.`,
			fix: "Align the shader producer and vgpu runtime versions, then regenerate the artifact.",
			where: "shader source",
			detail: {
				actual: e,
				expected: 2,
				reason: t ? `producer: ${t}` : void 0
			}
		});
	}(r, function(e, t) {
		let n;
		try {
			n = Object.getOwnPropertyDescriptor(e, t);
		} catch {
			return;
		}
		return n && "value" in n && typeof n.value == "string" && n.value.length > 0 ? n.value : void 0;
	}(e, "producer"));
	if (r !== 2) throw ar("version", "expected integer artifact version 2");
	let [i, a] = function(e) {
		let t = pp;
		pp = !0;
		try {
			return [L(e, "shader", (e) => {
				let t = z(e, "functionExports", "functionExports"), n = gp(R(e, "reflection", "reflection"), "reflection");
				return dm(n), {
					wgsl: B(e, "wgsl", "wgsl", !0),
					reflection: n,
					sourceChecksum: B(e, "sourceChecksum", "sourceChecksum"),
					producer: B(e, "producer", "producer"),
					...t.present ? { functionExports: I(t.value, "functionExports", cm) } : {}
				};
			}), pp];
		} finally {
			pp = t;
		}
	}(e);
	if (!/^fnv1a64-utf16le-v1:[0-9a-f]{16}$/.test(i.sourceChecksum)) throw ar("sourceChecksum", "expected fnv1a64-utf16le-v1 followed by 16 lowercase hexadecimal digits");
	if (t?.wgsl !== i.wgsl && lh.set(e, t = {
		wgsl: i.wgsl,
		checksum: function(e) {
			let t = 14695981039346656037n;
			for (let n = 0; n < e.length; n++) {
				let r = e.charCodeAt(n);
				t = ch(t, r & 255), t = ch(t, r >>> 8);
			}
			return `fnv1a64-utf16le-v1:${t.toString(16).padStart(16, "0")}`;
		}(i.wgsl)
	}), i.sourceChecksum !== t.checksum) throw ar("sourceChecksum", "checksum does not match wgsl");
	let o = dh({
		wgsl: i.wgsl,
		reflection: i.reflection,
		...i.functionExports === void 0 ? {} : { functionExports: i.functionExports }
	});
	return n && a && (t.snapshot = o), o;
}
function dh(e) {
	if (typeof e != "object" || !e || Object.isFrozen(e)) return e;
	for (let t of Object.values(e)) dh(t);
	return Object.freeze(e);
}
// node_modules/vgpu/dist/draw.js
function fh(e, t) {
	let n = A(e, "draw"), r = up(n), i = uh(t.shader), { shader: a, ...o } = t;
	return new gh(n.device, i, o, r.binds, void 0, r.pipelines, r.shaderModules, r.pipelineLayouts, (e) => n.reportError(e), (e) => {
		n.trackDelivery(e);
	});
}
var ph = 1, mh = /* @__PURE__ */ new WeakMap(), hh = Symbol("no cleanup failure"), gh = class {
	label;
	#e = /* @__PURE__ */ new Map();
	constructor(e, t, n, r = mi(), i, a = ld(e), o = sd(e), s = cd(e), c, l, u) {
		k(e, "Draw.constructor"), this.label = n.label ?? "draw";
		let d = ph++, f = t.reflection, p = function(e, t) {
			if (t === void 0) return {};
			if (typeof t != "object" || !t || Array.isArray(t)) throw en(e, `received ${G(t)}; expected { vertex?, fragment? } entry point names.`);
			return t;
		}(this.label, n.entry), m = u?.entry ?? td(this.label, f.entryPoints, "vertex", p.vertex, "draw"), h = td(this.label, f.entryPoints, "fragment", p.fragment, "draw"), g = `en~${m?.name ?? ""}~${h?.name ?? ""}`, _ = [m, h].filter((e) => !!e), v = el(f.bindings, _);
		{
			let t = this.label, n = f.bindings, r = v, i = e.limits;
			for (let [e, a, o] of [[
				"vertex",
				1,
				"maxStorageBuffersInVertexStage"
			], [
				"fragment",
				2,
				"maxStorageBuffersInFragmentStage"
			]]) {
				let s = _.find((t) => t.stage === e);
				if (!s) continue;
				let c = n.filter((e) => e.bindingLayout?.kind === "buffer" && e.bindingLayout.buffer.type !== "uniform" && r(e) & a), l = i[o] ?? i.maxStorageBuffersPerShaderStage;
				if (l !== void 0 && c.length > l) throw it(t, e, s.name, c.length, l, c);
			}
		}
		let y = n.geometry, b = m ? ia(m, "inputs", this.label) : [], x = y && ri in y ? y[ri](b, `${this.label}.geometry`) : y?.vertexBufferLayouts, S = new Map(nl(e, this.label, f, v)), ee = s.get(S), C = o.get(t.wgsl, `${this.label}.shader`), w = u ? o.get(u.source, `${this.label}.fullscreen.shader`) : C, te = function() {
			let e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new WeakMap(), n;
			function r(t = 16) {
				for (let r = 0; r < t; r += 1) {
					n ??= e.values();
					let t = n.next();
					if (t.done && (n = e.values(), t = n.next(), t.done)) return;
					t.value.deref() || e.delete(t.value);
				}
			}
			function i() {
				let t = [];
				for (let n of e) {
					let r = n.deref();
					r ? t.push(r) : e.delete(n);
				}
				return n = void 0, t;
			}
			return {
				add(n) {
					if (r(), t.has(n)) return;
					let i = new WeakRef(n);
					t.set(n, i), e.add(i);
				},
				delete(n) {
					let r = t.get(n);
					r && e.delete(r), t.delete(n);
				},
				list: i,
				markStale(e) {
					let t = hh;
					for (let n of i()) try {
						n.markStale(e);
					} catch (e) {
						t === hh && (t = e);
					}
					if (t !== hh) throw t;
				}
			};
		}(), T = {
			label: this.label,
			recordedIn: te
		}, ne = function(e, t) {
			let n = t.blend === void 0 ? void 0 : ig(e, t.blend), r = t.writeMask === void 0 ? void 0 : _g(e, t.writeMask), i = t.colors === void 0 ? void 0 : function(e, t) {
				if (!Array.isArray(t)) throw ft(e, `colors must be an array; received ${G(t)}.`);
				return t.map((t, n) => {
					if (t == null) return null;
					if (typeof t != "object" || Array.isArray(t)) throw ft(e, `colors[${n}] must be null or { blend?, writeMask? }; received ${G(t)}.`);
					let r = t.blend === void 0 ? void 0 : ig(`${e}.colors[${n}]`, t.blend), i = t.writeMask === void 0 ? void 0 : _g(`${e}.colors[${n}]`, t.writeMask);
					return !r && i === void 0 ? null : {
						blendState: r,
						writeMask: i
					};
				});
			}(e, t.colors);
			return {
				blendState: n,
				writeMask: r,
				colorStates: i,
				fragmentKey: i ? `${e_(n, r)}@${i.map(n_).join("@")}` : n || r !== void 0 ? e_(n, r) : void 0
			};
		}(this.label, n), re = function(e, t, n) {
			if (t.blendConstant === void 0) return {};
			let r = t.blendConstant;
			if (!Array.isArray(r) || r.length !== 4 || r.some((e) => typeof e != "number" || !Number.isFinite(e))) throw ct(e, `received ${G(r)}; expected [r, g, b, a] finite numbers.`);
			if (!function(e) {
				return e.colorStates ? e.colorStates.map((t) => t?.blendState ?? e.blendState) : [e.blendState];
			}(n).some((e) => e && [
				e.color.srcFactor,
				e.color.dstFactor,
				e.alpha.srcFactor,
				e.alpha.dstFactor
			].some((e) => e === "constant" || e === "one-minus-constant"))) throw ct(e, "no color target's effective blend uses a \"constant\"/\"one-minus-constant\" factor (colors[i].blend replaces the top-level blend for that target), so blendConstant would have no effect.");
			return { blendConstant: {
				r: r[0],
				g: r[1],
				b: r[2],
				a: r[3]
			} };
		}(this.label, n, ne), ie = function(e, t, n) {
			return {
				cullMode: n.cull === void 0 ? void 0 : function(e, t) {
					if (t === "none" || t === "front" || t === "back") return t;
					throw new E({
						code: "VGPU-CULL-INVALID",
						message: `Invalid cull '${String(t)}' in '${e}'.`,
						fix: "Use \"none\", \"front\", or \"back\"; omit it for no culling.",
						where: "draw"
					});
				}(t, n.cull),
				frontFace: n.frontFace === void 0 ? void 0 : function(e, t) {
					if (t === "ccw" || t === "cw") return t;
					throw new E({
						code: "VGPU-FRONTFACE-INVALID",
						message: `Invalid frontFace '${String(t)}' in '${e}'.`,
						fix: "Use \"ccw\" or \"cw\"; omit it for counter-clockwise.",
						where: "draw"
					});
				}(t, n.frontFace),
				unclippedDepth: n.unclippedDepth === void 0 ? void 0 : function(e, t, n) {
					if (typeof n != "boolean") throw pt(t, `received ${G(n)}; expected a boolean.`);
					if (n) {
						if (!e.features.has("depth-clip-control")) throw pt(t, "the device lacks the \"depth-clip-control\" feature; request it at init: init({ requiredFeatures: [\"depth-clip-control\"] }) on an adapter that supports it.");
						return !0;
					}
				}(e, t, n.unclippedDepth)
			};
		}(e, this.label, n), ae = function(e, t, n) {
			if (n.depth === void 0) return {};
			let r = function(e, t, n, r) {
				if (n === !1) return {
					depthWriteEnabled: !1,
					depthCompare: "always"
				};
				if (typeof n != "object" || !n) throw mt(t, `received ${G(n)}.`);
				if (n.write !== void 0 && typeof n.write != "boolean") throw mt(t, `write must be a boolean; received ${G(n.write)}.`);
				if (n.compare !== void 0 && !ug.includes(n.compare)) throw mt(t, `compare must be a GPUCompareFunction; received ${G(n.compare)}.`);
				if (n.bias !== void 0 && !Number.isInteger(n.bias)) throw mt(t, `bias must be an integer (WebGPU depthBias is i32); received ${G(n.bias)}.`);
				if (n.bias !== void 0 && (n.bias < dg || n.bias > fg)) throw mt(t, `bias must fit in the i32 range [${dg}, ${fg}] (WebGPU depthBias is i32); received ${G(n.bias)}.`);
				if (n.biasSlopeScale !== void 0 && !Number.isFinite(n.biasSlopeScale)) throw mt(t, `biasSlopeScale must be a finite number; received ${G(n.biasSlopeScale)}.`);
				if (n.biasClamp !== void 0 && !Number.isFinite(n.biasClamp)) throw mt(t, `biasClamp must be a finite number; received ${G(n.biasClamp)}.`);
				let i = n.bias ?? 0, a = n.biasSlopeScale ?? 0, o = n.biasClamp ?? 0;
				if ((i !== 0 || a !== 0 || o !== 0) && !r.startsWith("triangle")) throw mt(t, `bias, biasSlopeScale, and biasClamp must be 0 for "${r}" topology.`);
				if (o !== 0 && e.isCompatibilityMode) throw mt(t, `biasClamp must be 0 on a compatibility-mode device; received ${G(n.biasClamp)}.`);
				return {
					depthWriteEnabled: n.write ?? !0,
					depthCompare: n.compare ?? "less-equal",
					...i === 0 ? {} : { depthBias: i },
					...a === 0 ? {} : { depthBiasSlopeScale: a },
					...o === 0 ? {} : { depthBiasClamp: o }
				};
			}(e, t, n.depth, n.geometry?.topology ?? "triangle-list");
			return {
				depthState: r,
				depthKey: `${+!!r.depthWriteEnabled}~${r.depthCompare}~${r.depthBias ?? 0}~${r.depthBiasSlopeScale ?? 0}~${r.depthBiasClamp ?? 0}`
			};
		}(e, this.label, n), oe = function(e, t) {
			if (t.stencil === void 0) return {};
			let n = t.stencil;
			if (typeof n != "object" || !n || Array.isArray(n)) throw ht(e, `received ${G(n)}; expected { front?, back?, readMask?, writeMask?, ref? }.`);
			let r = n.front === void 0 ? void 0 : mg(e, "front", n.front), i = n.back === void 0 ? void 0 : mg(e, "back", n.back);
			hg(e, "readMask", n.readMask), hg(e, "writeMask", n.writeMask), hg(e, "ref", n.ref);
			let a = {
				...r ? { stencilFront: r } : {},
				...i ?? r ? { stencilBack: i ?? { ...r } } : {},
				...n.readMask === void 0 ? {} : { stencilReadMask: n.readMask },
				...n.writeMask === void 0 ? {} : { stencilWriteMask: n.writeMask }
			}, o = a.stencilFront !== void 0 || a.stencilBack !== void 0 || a.stencilReadMask !== void 0 || a.stencilWriteMask !== void 0;
			return !o && n.ref === void 0 ? {} : {
				...o ? {
					stencilState: a,
					stencilKey: `st~${gg(a.stencilFront)}~${gg(a.stencilBack)}~${a.stencilReadMask ?? 0xffffffff}~${a.stencilWriteMask ?? 0xffffffff}`
				} : {},
				...n.ref === void 0 ? {} : { stencilRef: n.ref }
			};
		}(this.label, n), se = function(e, t) {
			if (t.multisample === void 0) return {};
			let n = t.multisample;
			if (typeof n != "object" || !n || Array.isArray(n)) throw gt(e, `received ${G(n)}; expected { alphaToCoverage?, mask? }.`);
			if (n.alphaToCoverage !== void 0 && typeof n.alphaToCoverage != "boolean") throw gt(e, `alphaToCoverage must be a boolean; received ${G(n.alphaToCoverage)}.`);
			if (n.mask !== void 0 && (typeof n.mask != "number" || !Number.isInteger(n.mask) || n.mask < 0 || n.mask > 0xffffffff)) throw gt(e, `mask must be an integer in [0, 0xFFFFFFFF] (WebGPU GPUSampleMask is u32); received ${G(n.mask)}.`);
			let r = {
				...n.alphaToCoverage === void 0 ? {} : { alphaToCoverageEnabled: n.alphaToCoverage },
				...n.mask === void 0 ? {} : { mask: n.mask }
			};
			return r.alphaToCoverageEnabled === void 0 && r.mask === void 0 ? {} : {
				multisampleState: r,
				multisampleKey: `ms~${+!!r.alphaToCoverageEnabled}~${r.mask ?? 0xffffffff}`
			};
		}(this.label, n), ce = rd(this.label, n.constants, f.overrides, "draw"), le = this.label, ue = ll({
			device: e,
			label: this.label,
			reflection: f,
			bindGroupLayouts: S,
			cache: r,
			disposedError: (e) => lt(le, e)
		}), { set: de, ...fe } = n;
		mh.set(this, {
			id: d,
			device: e,
			opts: fe,
			vertexBufferLayouts: x,
			cache: r,
			defaultTarget: i,
			reflection: f,
			visibility: v,
			vertexEntry: m?.name ?? "vs_main",
			fragmentEntry: h?.name ?? "fs_main",
			entryKey: g,
			setCore: ue,
			bindGroupLayouts: S,
			pipelineLayout: ee,
			vertexShaderModule: w,
			fragmentShaderModule: C,
			pipelineStore: a,
			pipelineLayouts: s,
			errorSink: c,
			trackSettled: l,
			resolvedPipelineKeys: /* @__PURE__ */ new Set(),
			pipelineKeys: !x || ri in y ? /* @__PURE__ */ new WeakMap() : void 0,
			pipelineKeyDerivations: 0,
			lifecycle: T,
			...ne,
			...re,
			...ie,
			...ae,
			...oe,
			...se,
			...ce
		}), de && this.set(de);
		for (let e of n.targets ?? []) this.compileSync(e);
	}
	get gpu() {
		let e = K(this, "gpu");
		for (let t of e.resolvedPipelineKeys) {
			let n = e.pipelineStore.getReady(t);
			if (n) return n;
		}
	}
	get targets() {
		return K(this, "targets").opts.targets;
	}
	dispose() {
		let e = i_(this);
		if ("disposed" in e) return;
		mh.set(this, {
			disposed: !0,
			label: this.label
		});
		let t = hh;
		try {
			e.lifecycle.recordedIn.markStale({
				kind: "draw-disposed",
				drawLabel: e.lifecycle.label
			});
		} catch (e) {
			t = e;
		}
		this.#e.clear();
		try {
			e.setCore.dispose();
		} catch (e) {
			t === hh && (t = e);
		}
		if (t !== hh) throw t;
	}
	assertUsable(e) {
		K(this, e);
	}
	get [np]() {
		return K(this, "drawable"), this;
	}
	writesDepth() {
		return function(e) {
			return (K(e, "writesDepth").depthState ?? lg).depthWriteEnabled;
		}(this);
	}
	stencilWritingOps() {
		return function(e) {
			let t = K(e, "stencilWritingOps"), n = t.stencilState;
			if (!n || n.stencilWriteMask === 0) return [];
			let r = t.cullMode ?? "none", i = [], a = (e, t) => {
				if (t) for (let [n, r] of [
					["fail", t.failOp],
					["depthFail", t.depthFailOp],
					["pass", t.passOp]
				]) r !== void 0 && r !== "keep" && i.push(`${e}.${n}: "${r}"`);
			};
			return r !== "front" && a("front", n.stencilFront), r !== "back" && a("back", n.stencilBack), i;
		}(this);
	}
	set(e) {
		let t = K(this, "set");
		k(t.device, `${this.label}.set`);
		for (let n of t.setCore.set(e)) t.lifecycle.recordedIn.markStale({
			kind: "binding-identity",
			drawLabel: t.lifecycle.label,
			...n
		});
		return this;
	}
	group(e, t) {
		let n = K(this, "group");
		k(n.device, `${this.label}.group`);
		let r = this.#e.get(e) ?? this.layout(e), i = n.setCore.claimGroup(e, t, r);
		return n.lifecycle.recordedIn.markStale({
			kind: "group-claim",
			drawLabel: n.lifecycle.label,
			group: e,
			previousIdentity: i,
			newIdentity: `claimed-group:${e}`
		}), this;
	}
	layout(e, t = {}) {
		let n = K(this, "layout");
		return k(n.device, `${this.label}.layout`), t.dynamicOffsets ? this.#t(e) : n.setCore.layout(e);
	}
	#t(e) {
		let t = K(this);
		t.setCore.layout(e);
		let n = this.#e.get(e);
		if (n) return n;
		let r = function(e, t) {
			let n = K(e);
			return tl(n.reflection.bindings, t, n.visibility).map(o_);
		}(this, e), i = il(t.device, `${this.label}.group${e}.dynamic.bgl`, r);
		return this.#e.set(e, i), t.bindGroupLayouts.set(e, i), t.setCore.refreshLayouts(), t.pipelineLayout = t.pipelineLayouts.get(t.bindGroupLayouts), i;
	}
	draw(e = {}) {
		k(K(this, "draw").device, `${this.label}.draw`);
		let t = fu(e) ? { target: e } : e, n = K(this, "draw"), r = t.target ?? n.defaultTarget;
		if (!r) throw un(`${this.label}.draw`);
		(function(e, t) {
			if (of(e) && !(rf > 0)) throw gn(t);
		})(r, `${this.label}.draw`), n.setCore.preflight();
		let i = n.device.gpu.createCommandEncoder(), a = i.beginRenderPass(r.renderPassDescriptor()), o = [];
		try {
			this.encode(a, r, t, (e) => o.push(e));
		} catch (e) {
			M(o), la(n.device);
			try {
				a.end();
			} catch {}
			throw e;
		}
		ga(n.device, a, o, o[0]?.context);
		let s, c = o[0]?.context;
		c && oa(n.device, c);
		try {
			s = i.finish();
		} catch (e) {
			let t = c ? j(n.device) : void 0;
			M(o), t && M([t]);
			let r = t?.context ?? c;
			if (r) {
				a_(n, r.label, r.group, e);
				return;
			}
			throw e;
		}
		if (c) {
			let e = j(n.device);
			e && (o[0] = o[0] ? da(e, o[0]) : e);
		}
		let l = o[0]?.context;
		l && oa(n.device, l);
		try {
			n.device.gpu.queue.submit([s]);
		} catch (e) {
			let t = l ? j(n.device) : void 0;
			M(o), t && M([t]);
			let r = t?.context ?? l;
			if (r) {
				a_(n, r.label, r.group, e);
				return;
			}
			throw e;
		}
		if (l) {
			let e = j(n.device);
			e && (o[0] = o[0] ? da(e, o[0]) : e);
		}
		if (o.length) {
			let e = ua(n.device, o, { errorSink: n.errorSink });
			n.trackSettled?.(e);
		}
	}
	encode(e, t, n = {}, r, i) {
		let a = K(this, "encode");
		k(a.device, `${this.label}.encode`), a.setCore.preflight();
		let o = this.pipelineFor(t);
		if (o) {
			e.setPipeline(o), a.blendConstant && e.setBlendConstant(a.blendConstant), a.stencilRef !== void 0 && e.setStencilReference(a.stencilRef);
			for (let t of a.setCore.bindGroups(i)) this.#n(a, e, t, n, r);
			this.#c(a, e, n);
		}
	}
	#n(e, t, n, r, i) {
		let a = function(e, t, n) {
			return e ? Array.isArray(e) ? e : e[t] ?? n : n;
		}(r.offsets, n.group, n.offsets);
		if (!n.claimValidation || !i) {
			t.setBindGroup(n.group, n.bindGroup, a);
			return;
		}
		oa(e.device, n.claimValidation);
		try {
			t.setBindGroup(n.group, n.bindGroup, a);
		} catch (t) {
			throw ca(e.device), ot(n.claimValidation.label, n.claimValidation.group, t);
		}
		let o = j(e.device);
		o && i(o);
	}
	compile(e) {
		return this.#r("compile", e, () => this);
	}
	#r(e, t, n) {
		let r = K(this, e);
		k(r.device, `${this.label}.${e}`);
		let { key: i, signature: a, signatureKey: o } = this.#a(r, t, e);
		return r.pipelineStore.getAsync(i, () => r.device.gpu.createRenderPipelineAsync(this.#u(r, a)), {
			where: `${this.label}.${e}`,
			signature: o,
			dependencies: cg(r)
		}).then((t) => {
			let r = K(this, e);
			return k(r.device, `${this.label}.${e}`), r.resolvedPipelineKeys.add(i), n(t);
		}, (t) => {
			throw K(this, e), t;
		});
	}
	compileSync(e) {
		return this.#i("compileSync", e, !0), this;
	}
	pipelineFor(e) {
		return this.#i("pipelineFor", e);
	}
	#i(e, t, n) {
		let r = K(this, e);
		k(r.device, `${this.label}.${e}`);
		let { key: i, create: a, ctx: o } = this.#a(r, t, e), s = r.pipelineStore.getSync(i, a, n ? {
			...o,
			where: `${this.label}.${e}`,
			retry: n
		} : o);
		return s && r.resolvedPipelineKeys.add(i), s;
	}
	pipelineForAsync(e) {
		return this.#r("pipelineForAsync", e, (e) => e);
	}
	#a(e, t, n) {
		let r = t ?? e.defaultTarget, i = e.opts.geometry, a = r && e.pipelineKeys?.get(r);
		if (a && a.pipelineLayout === e.pipelineLayout && a.topology === i?.topology && a.stripIndexFormat === eg(i) && function(e, t) {
			let n = ni(e), r = n ?? e, i = !n && fu(e), a = r.colors;
			if (!Array.isArray(a) || a.length !== t.colors.length) return !1;
			for (let e = 0; e < a.length; e++) if ((i ? a[e]?.format : a[e]) !== t.colors[e]) return !1;
			return (i ? r.depth?.format : r.depth) === t.depth && (i ? r.sampleCount : r.sampleCount ?? 1) === t.sampleCount;
		}(r, a.signature)) return a;
		e.pipelineKeyDerivations++;
		let o = this.#o(e, t, `${this.label}.${n}`), s = _u(o), c = {
			signature: o,
			signatureKey: s,
			key: this.#s(e, o),
			pipelineLayout: e.pipelineLayout,
			topology: i?.topology,
			stripIndexFormat: eg(i),
			create: () => e.device.gpu.createRenderPipeline(this.#u(e, o)),
			ctx: {
				where: `${this.label}.pipelineFor`,
				signature: s,
				dependencies: cg(e)
			}
		};
		return e.pipelineKeys?.set(r, c), c;
	}
	#o(e, t, n) {
		let r = t ?? e.defaultTarget;
		if (!r) throw un(n);
		let i = function(e) {
			let t = ni(e);
			return t ? {
				colors: [...t.colors],
				depth: t.depth,
				sampleCount: t.sampleCount ?? 1
			} : fu(e) ? {
				colors: e.colors.map((e) => e.format),
				depth: e.depth?.format,
				sampleCount: e.sampleCount
			} : typeof e != "object" || !e ? { colors: [] } : {
				colors: Array.isArray(e.colors) ? [...e.colors] : e.colors ?? [],
				depth: e.depth,
				sampleCount: e.sampleCount ?? 1
			};
		}(r);
		if (function(e, t) {
			if (!Array.isArray(e.colors) || e.colors.length === 0) throw mn(t, "colors must be a non-empty array.");
			let n = e.colors.find((e) => typeof e != "string" || e.length === 0);
			if (n !== void 0) throw mn(t, `colors must contain only GPUTextureFormat strings; received ${String(n)}.`);
			if (e.depth !== void 0 && (typeof e.depth != "string" || e.depth.length === 0)) throw mn(t, "depth must be a GPUTextureFormat string.");
			let r = e.sampleCount ?? 1;
			if (r !== 1 && r !== 4) throw mn(t, `sampleCount must be 1 or 4; received ${String(r)}.`);
		}(i, n), e.colorStates && e.colorStates.length !== i.colors.length) throw ft(this.label, `expected one entry per color attachment; colors has ${e.colorStates.length}, but the target signature has ${i.colors.length}.`, n);
		if (e.multisampleState?.alphaToCoverageEnabled && (i.sampleCount ?? 1) <= 1) throw gt(this.label, `alphaToCoverage requires a multisampled target, but the target signature has sampleCount ${i.sampleCount ?? 1}; create the target with msaa: true.`, n);
		if ((e.stencilState || e.stencilRef !== void 0) && !uu(i.depth)) throw ht(this.label, `stencil requires a depth format with a stencil aspect, but the target signature has ${i.depth ? `"${i.depth}"` : "no depth"}; create the target with depth: "depth24plus-stencil8".`, n);
		return i;
	}
	#s(e, t) {
		let n = e.opts.geometry;
		return function(e) {
			let t = `${fd(hu, e.vertexModule, () => pu++)}|${fd(hu, e.fragmentModule, () => pu++)}|${fd(gu, e.pipelineLayout, () => mu++)}|${function(e) {
				return JSON.stringify(e.map((e) => ({
					arrayStride: e.arrayStride,
					stepMode: e.stepMode ?? "vertex",
					attributes: [...e.attributes].map((e) => ({
						shaderLocation: e.shaderLocation,
						offset: e.offset,
						format: e.format
					}))
				})));
			}(e.vertexBufferLayouts ?? [])}|${_u(e.signature)}`;
			(e.topology || e.stripIndexFormat) && (t += `|${e.topology ?? "triangle-list"}|${e.stripIndexFormat ?? "none"}`), (e.cullMode || e.frontFace) && (t += `|${e.cullMode ?? "none"}|${e.frontFace ?? "ccw"}`), e.unclippedDepth && (t += "|unclipped");
			for (let n of [
				e.depthKey,
				e.stencilKey,
				e.multisampleKey,
				e.constantsKey,
				e.entryKey,
				e.fragmentKey
			]) n && (t += `|${n}`);
			return t;
		}({
			vertexModule: e.vertexShaderModule,
			fragmentModule: e.fragmentShaderModule,
			pipelineLayout: e.pipelineLayout,
			vertexBufferLayouts: e.vertexBufferLayouts,
			signature: t,
			fragmentKey: e.fragmentKey,
			topology: n?.topology,
			stripIndexFormat: eg(n),
			cullMode: e.cullMode,
			frontFace: e.frontFace,
			unclippedDepth: e.unclippedDepth,
			depthKey: e.depthKey,
			stencilKey: e.stencilKey,
			multisampleKey: e.multisampleKey,
			constantsKey: e.constantsKey,
			entryKey: e.entryKey
		});
	}
	#c(e, t, n) {
		let r = e.opts.geometry;
		if ((typeof (typeof r == "object" && r ? r[ii] : void 0) == "function" ? r : void 0)?.[ii](`${this.label}.geometry`), r?.vertexBuffers && r.vertexBuffers.forEach((e, n) => t.setVertexBuffer(n, e)), n.indirect !== void 0) return this.#l(t, r, n);
		let i = function(e, t, n, r) {
			rg(e, "DrawOptions.instances", n.instances), rg(e, "DrawOptions.vertices", n.vertices), rg(e, "DrawOptions.firstInstance", n.firstInstance), rg(e, "DrawCallOptions.instances", r.instances), ng(e, "DrawCallOptions.vertices", r.vertices), ng(e, "DrawCallOptions.indices", r.indices), ng(e, "DrawCallOptions.firstVertex", r.firstVertex), ng(e, "DrawCallOptions.firstIndex", r.firstIndex), ng(e, "DrawCallOptions.baseVertex", r.baseVertex), rg(e, "DrawCallOptions.firstInstance", r.firstInstance), rg(e, "GeometryLike.vertexCount", t?.vertexCount), rg(e, "GeometryLike.indexCount", t?.indexCount), rg(e, "GeometryLike.instanceCount", t?.instanceCount), ng(e, "GeometryLike.firstVertex", t?.firstVertex), ng(e, "GeometryLike.firstIndex", t?.firstIndex), ng(e, "GeometryLike.baseVertex", t?.baseVertex);
			let i = !!t?.indexBuffer, a = t?.geometry ?? (t && ri in t ? t : void 0), o = r.firstVertex ?? t?.firstVertex ?? 0, s = r.vertices ?? t?.vertexCount ?? n.vertices ?? 3, c = r.firstIndex ?? t?.firstIndex ?? 0, l = r.indices ?? t?.indexCount ?? 0, u = r.baseVertex ?? t?.baseVertex ?? 0;
			if (i) tg(e, "index", c, l, a?.indexCount);
			else if (r.indices !== void 0 || r.firstIndex !== void 0 || r.baseVertex !== void 0) throw dn(`${e}.draw`, "Index range needs an indexed geometry.");
			return i || tg(e, "vertex", o, s, a?.vertexCount), {
				instanceCount: r.instances ?? n.instances ?? t?.instanceCount ?? 1,
				firstInstance: r.firstInstance ?? n.firstInstance ?? 0,
				vertexCount: s,
				firstVertex: o,
				indexCount: l,
				firstIndex: c,
				baseVertex: u
			};
		}(this.label, r, e.opts, n);
		if (!r?.indexBuffer) return t.draw(i.vertexCount, i.instanceCount, i.firstVertex, i.firstInstance);
		t.setIndexBuffer(r.indexBuffer, r.indexFormat ?? "uint32"), t.drawIndexed(i.indexCount, i.instanceCount, i.firstIndex, i.baseVertex, i.firstInstance);
	}
	#l(e, t, n) {
		let r = `${this.label}.draw`, i = _h.find((e) => n[e] !== void 0);
		if (i !== void 0) throw tn(this.label, `indirect cannot be combined with ${i} in the same call; the GPU reads the draw arguments from the buffer, so the CPU-side value would be ignored.`, r);
		let a = !!t?.indexBuffer, { buffer: o, offset: s } = _f(this.label, r, n.indirect, a ? "drawIndexedIndirect" : "drawIndirect");
		if (!a) return e.drawIndirect(o, s);
		e.setIndexBuffer(t.indexBuffer, t.indexFormat ?? "uint32"), e.drawIndexedIndirect(o, s);
	}
	#u(e, t) {
		return {
			label: `${this.label}.pipeline`,
			layout: e.pipelineLayout,
			vertex: {
				module: e.vertexShaderModule,
				entryPoint: e.vertexEntry,
				buffers: [...e.vertexBufferLayouts ?? []],
				...e.vertexShaderModule === e.fragmentShaderModule && e.constants ? { constants: e.constants } : {}
			},
			fragment: {
				module: e.fragmentShaderModule,
				entryPoint: e.fragmentEntry,
				targets: function(e, t) {
					return e.colors.map((e, n) => {
						let r = t.colorStates?.[n], i = r?.blendState ?? t.blendState, a = r?.writeMask ?? t.writeMask, o = { format: e };
						return i && (o.blend = i), a !== void 0 && (o.writeMask = a), o;
					});
				}(t, e),
				...e.constants ? { constants: e.constants } : {}
			},
			primitive: function(e, t, n, r) {
				let i = e?.topology ?? "triangle-list", a = eg(e), o = a ? {
					topology: i,
					stripIndexFormat: a
				} : { topology: i };
				return t !== void 0 && (o.cullMode = t), n !== void 0 && (o.frontFace = n), r && (o.unclippedDepth = !0), o;
			}(e.opts.geometry, e.cullMode, e.frontFace, e.unclippedDepth),
			depthStencil: function(e, t) {
				if (e.depth) return {
					format: e.depth,
					...t.depthState ?? lg,
					...t.stencilState ?? {}
				};
			}(t, e),
			multisample: {
				count: t.sampleCount ?? 1,
				...e.multisampleState ?? {}
			}
		};
	}
}, _h = [
	"vertices",
	"indices",
	"instances",
	"firstVertex",
	"firstIndex",
	"baseVertex",
	"firstInstance"
];
function eg(e) {
	let t = e?.topology ?? "triangle-list";
	return e?.stripIndexFormat ?? (t.endsWith("strip") ? e?.indexFormat : void 0);
}
function tg(e, t, n, r, i) {
	if (!(i === void 0 || n + r <= i)) throw dn(`${e}.draw`, `${t} range [${n}, ${n + r}) exceeds parent geometry ${t} count ${i}.`);
}
function ng(e, t, n) {
	if (!(n === void 0 || Number.isInteger(n) && n >= 0)) throw dn(`${e}.draw`, `${t} must be an integer >= 0; received ${String(n)}.`);
}
function rg(e, t, n) {
	if (n !== void 0 && !(Number.isInteger(n) && n >= 0)) throw new E({
		code: "VGPU-R1-DRAW-COUNT",
		message: `${t} of '${e}' must be an integer >= 0; received ${String(n)}. Use 0 only when you want to issue a valid draw with no vertices/instances.`,
		where: `${e}.draw`
	});
}
function ig(e, t) {
	if (t === "alpha") return og({
		src: "src-alpha",
		dst: "one-minus-src-alpha"
	}, {
		src: "one",
		dst: "one-minus-src-alpha"
	});
	if (t === "premultiplied") return og({
		src: "one",
		dst: "one-minus-src-alpha"
	}, {
		src: "one",
		dst: "one-minus-src-alpha"
	});
	if (t === "additive") return og({
		src: "one",
		dst: "one"
	}, {
		src: "one",
		dst: "one"
	});
	if (typeof t != "object" || !t || !ag(t.color)) throw st(e, t);
	let n = t.color, r = t.alpha;
	if (r !== void 0 && !ag(r)) throw st(e, t);
	return og(n, r ?? n);
}
function ag(e) {
	return typeof e == "object" && !!e && typeof e.src == "string" && typeof e.dst == "string";
}
function og(e, t) {
	return {
		color: sg(e),
		alpha: sg(t)
	};
}
function sg(e) {
	return {
		srcFactor: e.src,
		dstFactor: e.dst,
		operation: e.op ?? "add"
	};
}
function cg(e) {
	return e.vertexShaderModule === e.fragmentShaderModule ? [e.vertexShaderModule, e.pipelineLayout] : [
		e.vertexShaderModule,
		e.fragmentShaderModule,
		e.pipelineLayout
	];
}
var lg = {
	depthWriteEnabled: !0,
	depthCompare: "less-equal"
}, ug = [
	"never",
	"less",
	"equal",
	"less-equal",
	"greater",
	"not-equal",
	"greater-equal",
	"always"
], dg = -0x80000000, fg = 0x7fffffff, pg = [
	"keep",
	"zero",
	"replace",
	"invert",
	"increment-clamp",
	"decrement-clamp",
	"increment-wrap",
	"decrement-wrap"
];
function mg(e, t, n) {
	if (typeof n != "object" || !n || Array.isArray(n)) throw ht(e, `${t} must be a { compare?, fail?, depthFail?, pass? } object; received ${G(n)}.`);
	if (n.compare !== void 0 && !ug.includes(n.compare)) throw ht(e, `${t}.compare must be a GPUCompareFunction; received ${G(n.compare)}.`);
	for (let [r, i] of [
		["fail", n.fail],
		["depthFail", n.depthFail],
		["pass", n.pass]
	]) if (i !== void 0 && !pg.includes(i)) throw ht(e, `${t}.${r} must be a GPUStencilOperation; received ${G(i)}.`);
	return {
		compare: n.compare ?? "always",
		failOp: n.fail ?? "keep",
		depthFailOp: n.depthFail ?? "keep",
		passOp: n.pass ?? "keep"
	};
}
function hg(e, t, n) {
	if (n !== void 0 && (typeof n != "number" || !Number.isInteger(n) || n < 0 || n > 0xffffffff)) throw ht(e, `${t} must be an integer in [0, 0xFFFFFFFF] (WebGPU GPUStencilValue is u32); received ${G(n)}.`);
}
function gg(e) {
	return e ? `${e.compare},${e.failOp},${e.depthFailOp},${e.passOp}` : "default";
}
function _g(e, t) {
	if (!Array.isArray(t)) throw dt(e, G(t));
	let n = 0;
	for (let r of t) if (r === "r") n |= 1;
	else if (r === "g") n |= 2;
	else if (r === "b") n |= 4;
	else if (r === "a") n |= 8;
	else throw dt(e, G(r));
	return n;
}
function e_(e, t) {
	return `${t_(e)};${t ?? 15}`;
}
function t_(e) {
	if (!e) return "none;none";
	let t = e.color, n = e.alpha;
	return `${t.srcFactor},${t.dstFactor},${t.operation};${n.srcFactor},${n.dstFactor},${n.operation}`;
}
function n_(e) {
	return e ? `${e.blendState ? t_(e.blendState) : "inherit"};${e.writeMask ?? "inherit"}` : "inherit";
}
function G(e) {
	if (typeof e == "string") return `"${e}"`;
	try {
		return JSON.stringify(e) ?? String(e);
	} catch {
		return String(e);
	}
}
function r_(e, t, n, r = {}, i, a) {
	e.encode(t, n, r, i, a);
}
function i_(e) {
	let t = mh.get(e);
	if (!t) throw TypeError("Invalid Draw instance");
	return t;
}
function K(e, t = "access") {
	let n = i_(e);
	if ("disposed" in n) throw lt(n.label, t);
	return n;
}
function a_(e, t, n, r) {
	let i = (async () => {
		await cr(e.device), k(e.device, `${t}.validation`);
		let i = ot(t, n, r);
		e.errorSink ? await e.errorSink(i) : console.error(i);
	})();
	return e.trackSettled?.(i), i;
}
function o_(e) {
	return e.buffer ? {
		...e,
		buffer: {
			...e.buffer,
			hasDynamicOffset: !0
		}
	} : e;
}
// node_modules/vgpu/dist/fullscreen-stage.js
var s_ = "\nstruct VgpuFullscreenVertexOut {\n  @builtin(position) position: vec4f,\n  @location(0) uv: vec2f,\n};\n@vertex fn vgpu_fullscreen_vs(@builtin(vertex_index) vi: u32) -> VgpuFullscreenVertexOut {\n  var pos = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));\n  var uv = array<vec2f, 3>(vec2f(0.0, 1.0), vec2f(2.0, 1.0), vec2f(0.0, -1.0));\n  var out: VgpuFullscreenVertexOut;\n  out.position = vec4f(pos[vi], 0.0, 1.0);\n  out.uv = uv[vi];\n  return out;\n}\n", c_ = l_({
	name: "vgpu_fullscreen_vs",
	mangledName: "vgpu_fullscreen_vs",
	stage: "vertex",
	bindings: [],
	samplingPairs: [],
	inputs: []
});
function l_(e) {
	if (typeof e != "object" || !e || Object.isFrozen(e)) return e;
	for (let t of Object.values(e)) l_(t);
	return Object.freeze(e);
}
// node_modules/vgpu/dist/effect.js
function u_(e, t, n = {}) {
	if ("geometry" in n) throw O("effect", "effect() never accepts vertex buffers; use draw(gpu, { shader, geometry: geometry(gpu, descriptor) }).");
	let r = A(e, "effect"), i = up(r);
	return new f_(r.device, uh(t), n, i.binds, void 0, i.pipelines, i.shaderModules, i.pipelineLayouts, (e) => r.reportError(e), (e) => {
		r.trackDelivery(e);
	});
}
var d_ = /* @__PURE__ */ new WeakMap(), f_ = class {
	get gpu() {
		return p_(this).gpu;
	}
	dispose() {
		p_(this).dispose();
	}
	constructor(e, t, n = {}, r, i, a, o, s, c, l) {
		let u = n.entry;
		if (u && typeof u == "object" && "vertex" in u) throw en(n.label ?? "effect", "effect does not support vertex entry overrides.", "effect");
		let d = t.reflection.entryPoints.some((e) => e.stage === "vertex") ? void 0 : {
			source: s_,
			entry: c_
		}, f = new gh(e, t, {
			entry: u,
			set: n.set,
			label: n.label ?? "effect",
			blend: n.blend,
			writeMask: n.writeMask
		}, r, i, a, o, s, c, l, d);
		d_.set(this, f);
	}
	set(e) {
		return p_(this).set(e), this;
	}
	draw(e = {}) {
		p_(this).draw(e);
	}
	compile(e) {
		return p_(this).compile(e).then(() => this);
	}
	compileSync(e) {
		return p_(this).compileSync(e), this;
	}
	encode(e, t, n = {}, r) {
		r_(p_(this), e, t, n, r);
	}
	get [np]() {
		return p_(this)[np];
	}
};
function p_(e) {
	let t = d_.get(e);
	if (!t) throw TypeError("Invalid Effect instance");
	return t;
}
// node_modules/vgpu/dist/clock.js
var m_ = e("clock");
function h_(e) {
	return A(e, "clock").service(m_, (e) => {
		let t = hd(e), n = (t) => {
			if (e.disposed) throw ai(t);
			k(e.device, t);
		};
		return {
			get time() {
				return n("clock.time"), t.time;
			},
			get deltaTime() {
				return n("clock.deltaTime"), t.deltaTime;
			},
			get frameCount() {
				return n("clock.frameCount"), t.frameCount;
			},
			advance(e) {
				if (n("clock.advance"), typeof e != "number" || !Number.isFinite(e) || e < 0) throw function(e) {
					return new E({
						code: "VGPU-CLOCK-DELTA-INVALID",
						message: `clock.advance() received ${String(e)}; expected a finite, non-negative number of seconds.`,
						fix: "Pass the elapsed seconds, e.g. clock(gpu).advance(1 / 60); use frame(gpu) alone to advance with wall-clock time.",
						where: "clock.advance"
					});
				}(e);
				t.advanceBy(e);
			}
		};
	});
}
// node_modules/vgpu/dist/compute.js
function g_(e, t, n = {}) {
	let r = A(e, "compute"), i = up(r);
	return new t1(r.device, uh(t), n, i.binds, i.computePipelines, i.shaderModules, i.pipelineLayouts, (e) => r.reportError(e), (e) => {
		r.trackDelivery(e);
	});
}
var __ = 1, e1 = /* @__PURE__ */ new WeakMap(), t1 = class {
	id = __++;
	label;
	constructor(e, t, n = {}, r = mi(), i = ld(e), a = sd(e), o = cd(e), s = (e) => console.error(e), c) {
		k(e, "Compute.constructor"), this.label = n.label ?? "compute";
		let l = this.label, u = t.reflection, d = function(e, t, n) {
			let r = td(t, e.entryPoints, "compute", n, "compute");
			if (!r) throw O(`${t}.compute`, "The compute shader requires a @compute entry point.");
			return r;
		}(u, l, n.entry), f = d.name, { constants: p, constantsKey: m } = rd(l, n.constants, u.overrides, "compute"), h = nl(e, l, u, el(u.bindings, [d])), g = o.get(h), _ = a.get(t.wgsl, `${l}.shader`), v = {
			label: `${l}.pipeline`,
			layout: g,
			compute: {
				module: _,
				entryPoint: f,
				...p ? { constants: { ...p } } : {}
			}
		}, y = ed(_, g, f, m), b = ll({
			device: e,
			label: l,
			reflection: u,
			bindGroupLayouts: h,
			cache: r,
			disposedError: (e) => ut(l, e)
		}), x = new Set(ia(d, "bindings", l).map((e) => `${e.group}:${e.binding}`)), S = u.bindings.filter((e) => e.kind === "buffer" && e.addressSpace === "storage" && x.has(`${e.group}:${e.binding}`));
		e1.set(this, {
			device: e,
			reflection: u,
			entryPoint: f,
			setCore: b,
			bindGroupLayouts: h,
			pipelineLayout: g,
			shaderModule: _,
			descriptor: v,
			key: y,
			entry: d,
			storageBindings: S,
			pipelines: i,
			errorSink: s,
			trackSettled: c
		}), n.set && this.set(n.set);
	}
	get device() {
		return q(this, "device").device;
	}
	get reflection() {
		return q(this, "reflection").reflection;
	}
	get entryPoint() {
		return q(this, "entryPoint").entryPoint;
	}
	get setCore() {
		return q(this, "setCore").setCore;
	}
	get bindGroupLayouts() {
		return q(this, "bindGroupLayouts").bindGroupLayouts;
	}
	get pipelineLayout() {
		return q(this, "pipelineLayout").pipelineLayout;
	}
	get shaderModule() {
		return q(this, "shaderModule").shaderModule;
	}
	dispose() {
		let e = n1(this);
		"disposed" in e || (e1.set(this, {
			disposed: !0,
			label: this.label
		}), e.setCore.dispose());
	}
	set(e) {
		let t = q(this, "set");
		return k(t.device, `${this.label}.set`), t.setCore.set(e), this;
	}
	get [ap]() {
		return q(this, "frame"), this;
	}
	get pipeline() {
		let e = q(this, "pipeline");
		return e.pipelines.getReady(e.key);
	}
	compile() {
		let e = q(this, "compile");
		k(e.device, `${this.label}.compile`);
		let t = function(e, t) {
			let n = t.device.limits;
			return {
				label: e,
				entryPoint: t.entryPoint,
				size: t.entry.workgroupSize ? [...t.entry.workgroupSize] : void 0,
				limits: {
					maxComputeWorkgroupSizeX: n.maxComputeWorkgroupSizeX,
					maxComputeWorkgroupSizeY: n.maxComputeWorkgroupSizeY,
					maxComputeWorkgroupSizeZ: n.maxComputeWorkgroupSizeZ,
					maxComputeInvocationsPerWorkgroup: n.maxComputeInvocationsPerWorkgroup
				}
			};
		}(this.label, e), { descriptor: n, device: r, key: i, pipelines: a } = e;
		return a.getAsync(i, () => (function(e) {
			i1(e.label, e.entryPoint, e.size, e.limits);
		}(t), r.gpu.createComputePipelineAsync(n)), this.#e(e, "compile")).then(() => (k(q(this, "compile").device, `${this.label}.compile`), this), (e) => {
			throw q(this, "compile"), e;
		});
	}
	compileSync() {
		let e = q(this, "compileSync");
		return k(e.device, `${this.label}.compileSync`), r1(this.label, e), e.pipelines.getSync(e.key, () => e.device.gpu.createComputePipeline(e.descriptor), {
			...this.#e(e, "compileSync"),
			retry: !0
		}), this;
	}
	dispatch(e, t, n) {
		let r = q(this, "dispatch");
		k(r.device, `${this.label}.dispatch`), r.setCore.preflight(), this.#n(r);
		let i = [], a = r.device.gpu.createCommandEncoder({ label: `${this.label}.encoder` }), o = P(r.device, i, `${this.label}.begin`, () => a.beginComputePass({ label: `${this.label}.pass` }));
		try {
			this.encode(o, e, t, n, i);
		} catch (e) {
			try {
				P(r.device, [], `${this.label}.end`, () => o.end());
			} catch {}
			throw e;
		}
		P(r.device, i, `${this.label}.end`, () => o.end());
		let s = P(r.device, i, `${this.label}.finish`, () => a.finish());
		P(r.device, i, `${this.label}.submit`, () => r.device.gpu.queue.submit([s]));
		let { device: c, errorSink: l, trackSettled: u } = r, d = Promise.all([cr(c), gc(i, l)]).then(() => void 0, (e) => l(hc(`${this.label}.completion`, e)));
		u?.(d), d.catch(() => void 0);
	}
	encode(e, t, n, r, i, a) {
		let o = q(this, "encode");
		k(o.device, `${this.label}.dispatch`), o.setCore.preflight();
		let s = typeof t == "object" && t ? this.#t(o, t, n, r) : void 0;
		if (!s) for (let [e, i] of [
			["x", t],
			["y", n ?? 1],
			["z", r ?? 1]
		]) {
			let t = o.device.limits.maxComputeWorkgroupsPerDimension;
			if (typeof i != "number" || !Number.isInteger(i) || i < 0 || i > t) throw new E({
				code: "VGPU-COMPUTE-DISPATCH-INVALID",
				message: `Dispatch ${e} must be an integer in [0, ${t}]; received ${String(i)}.`,
				where: `${this.label}.dispatch`,
				detail: {
					label: this.label,
					entry: this.entryPoint,
					axis: e,
					limit: t
				},
				fix: "Pass workgroup counts within the granted device limit."
			});
		}
		this.#n(o), r1(this.label, o);
		let c = o.pipelines.getSync(o.key, () => o.device.gpu.createComputePipeline(o.descriptor), this.#e(o, "dispatch")), l = o.pipelines.failure(o.key);
		P(o.device, i, `${this.label}.dispatch`, () => {
			let i = o.setCore.bindGroups(a);
			e.setPipeline(c);
			for (let t of i) e.setBindGroup(t.group, t.bindGroup, t.offsets);
			s ? e.dispatchWorkgroupsIndirect(s.buffer, s.offset) : e.dispatchWorkgroups(t, n ?? 1, r ?? 1);
		}, () => l);
	}
	#e(e, t) {
		return {
			where: `${this.label}.${t}`,
			dependencies: [e.shaderModule, e.pipelineLayout]
		};
	}
	#t(e, t, n, r) {
		let i = `${this.label}.dispatch`;
		if (n !== void 0 || r !== void 0) throw tn(this.label, "indirect cannot be combined with explicit workgroup counts in the same call; the GPU reads the counts from the buffer, so the CPU-side values would be ignored.", i);
		return _f(this.label, i, t.indirect, "dispatchWorkgroupsIndirect", e.device);
	}
	#n(e) {
		if (!e.storageBindings.length) return;
		let t = /* @__PURE__ */ new Map();
		for (let n of e.storageBindings) {
			let r = e.setCore.bindingState(n.name);
			if (!r) continue;
			let i = r.underlyingBuffer;
			i && (t.has(i) || t.set(i, []), t.get(i).push({ writable: n.access !== "read" }));
		}
		for (let e of t.values()) if (!(e.length < 2) && e.some((e) => e.writable)) throw or(`${this.label}.dispatch`);
	}
};
function n1(e) {
	let t = e1.get(e);
	if (!t) throw TypeError("Invalid Compute instance");
	return t;
}
function q(e, t) {
	let n = n1(e);
	if ("disposed" in n) throw ut(n.label, t);
	return n;
}
function r1(e, t) {
	i1(e, t.entryPoint, t.entry.workgroupSize, t.device.limits);
}
function i1(e, t, n, r) {
	if (!n || !n.every(Number.isFinite)) return;
	let i = [
		[
			"maxComputeWorkgroupSizeX",
			n[0],
			r.maxComputeWorkgroupSizeX
		],
		[
			"maxComputeWorkgroupSizeY",
			n[1],
			r.maxComputeWorkgroupSizeY
		],
		[
			"maxComputeWorkgroupSizeZ",
			n[2],
			r.maxComputeWorkgroupSizeZ
		],
		[
			"maxComputeInvocationsPerWorkgroup",
			n[0] * n[1] * n[2],
			r.maxComputeInvocationsPerWorkgroup
		]
	];
	for (let [r, a, o] of i) if (!Number.isInteger(a) || a < 1 || a > o) throw new E({
		code: "VGPU-COMPUTE-WORKGROUP-INVALID",
		message: `Compute workgroup requires ${a} for ${r}; granted limit is ${o}.`,
		where: `${e}.compile`,
		detail: {
			label: e,
			entry: t,
			workgroupSize: [...n],
			limitName: r,
			limit: o
		},
		fix: `Reduce @workgroup_size or request a supported ${r} using init({ requiredLimits: ... }).`
	});
}
var a1 = /* @__PURE__ */ new WeakMap(), o1 = /* @__PURE__ */ new WeakSet(), s1 = 1, c1 = class {
	device;
	#e = [];
	#t = /* @__PURE__ */ new Map();
	#n = !1;
	constructor(e) {
		this.device = e;
	}
	capture(e, t) {
		let n = this.#t.get(e.owner);
		return n?.revision !== e.revision && (n = this.#r(e), this.#t.set(e.owner, n)), n.page.caches.add(t), n;
	}
	flush() {
		for (let e of this.#e) this.device.gpu.queue.writeBuffer(e.buffer, 0, e.bytes.buffer, 0, Math.ceil(e.used / 4) * 4);
	}
	release() {
		if (this.#n) return;
		this.#n = !0;
		let e = o1.has(this.device) ? void 0 : a1.get(this.device);
		for (let t of this.#e) if (e && e.pages.length < 256 && e.bytes + t.bytes.byteLength <= 16777216) {
			for (let e of t.caches) e.evictIdentity(l1(t), t.taken);
			e.pages.push(t), e.bytes += t.bytes.byteLength;
		} else u1(t);
		this.#e.length = 0, this.#t.clear();
	}
	#r(e) {
		let t = this.device.limits.minUniformBufferOffsetAlignment || 256, n = e.bytes.byteLength, r = this.#e.at(-1), i = Math.ceil((r?.used ?? 0) / t) * t;
		(!r || i + n > r.bytes.byteLength) && (r = this.#i(n), this.#e.push(r), i = 0), r.bytes.set(e.bytes, i), r.used = i + n;
		let a = r.ranges.get(i);
		return a?.identity.size !== n && (a = {
			resource: {
				buffer: r.buffer,
				offset: i,
				size: n
			},
			identity: {
				kind: ui,
				id: r.id,
				offset: i,
				size: n
			}
		}, r.ranges.set(i, a)), {
			revision: e.revision,
			page: r,
			resource: a.resource,
			identity: a.identity
		};
	}
	#i(e) {
		let t = a1.get(this.device);
		!t && !o1.has(this.device) && a1.set(this.device, t = {
			pages: [],
			bytes: 0
		});
		let n = t?.pages.findIndex((t) => t.bytes.byteLength >= e) ?? -1, r = n >= 0 ? t.pages.splice(n, 1)[0] : this.#a(e);
		return n >= 0 && (t.bytes -= r.bytes.byteLength), r.used = 0, r.taken = pi, r;
	}
	#a(e) {
		let t = Math.min(this.device.limits.maxBufferSize, Math.max(65536, Math.ceil(e / 4) * 4)), n = this.device.gpu.createBuffer({
			label: "vgpu.frame.uniforms",
			size: t,
			usage: 72
		});
		return {
			id: s1++,
			buffer: n,
			bytes: new Uint8Array(t),
			used: 0,
			taken: 0,
			caches: /* @__PURE__ */ new Set(),
			ranges: /* @__PURE__ */ new Map()
		};
	}
};
function l1(e) {
	return {
		kind: ui,
		id: e.id
	};
}
function u1(e) {
	for (let t of e.caches) t.evictIdentity(l1(e));
	e.caches.clear(), e.buffer.destroy();
}
// node_modules/vgpu/dist/frame.js
function d1(e, t) {
	return h1(A(e, "frame")).frame(t);
}
function f1(e, t, n = {}) {
	return h1(A(e, "frameLoop")).loop(t, n);
}
var p1, m1 = e("frame-runner");
function h1(e) {
	return e.service(m1, (e) => {
		let t = hd(e);
		return e.own("service", () => function(e) {
			o1.add(e);
			for (let t of a1.get(e)?.pages ?? []) u1(t);
			a1.delete(e);
		}(e.device)), new i0(() => {
			let t = () => {}, n = new g1(e.device, void 0, (t) => e.reportError(t), (t) => {
				e.trackDelivery(t);
			}, () => t());
			return t = e.own("scheduler", () => n.cancel()), n;
		}, () => t.tick(), (t) => {
			let n = e.own("scheduler", () => t.stop()), r = e.stopOnLoss(() => t.stop());
			return () => {
				n(), r();
			};
		}, (t) => k(e.device, t));
	});
}
var g1 = class {
	device;
	defaultTarget;
	errorSink;
	trackSettled;
	releaseLifecycle;
	done = Promise.resolve();
	#e;
	#t = [];
	#n = [];
	#r;
	#i = { capture: (e, t) => (this.#r ??= new c1(this.device)).capture(e, t) };
	#a = /* @__PURE__ */ new Set();
	#o = /* @__PURE__ */ new Set();
	#s = !1;
	#c = !1;
	#l = !1;
	static {
		p1 = (e) => !(#s in e) || !e.#s && !e.#c;
	}
	constructor(e, t, n, r, i) {
		this.device = e, this.defaultTarget = t, this.errorSink = n, this.trackSettled = r, this.releaseLifecycle = i, k(e, "Frame.constructor"), this.#e = e.gpu.createCommandEncoder({ label: "vgpu.frame" });
	}
	computePass(e, t) {
		this.#u("Frame.computePass");
		let n = typeof e == "function" ? e : t;
		if (typeof n != "function") throw new E({
			code: "VGPU-COMPUTE-PASS-INVALID",
			message: "computePass requires a synchronous callback.",
			where: "Frame.computePass"
		});
		let r = typeof e == "function" ? "vgpu.computePass" : e.label ?? "vgpu.computePass", i = P(this.device, this.#n, `${r}.begin`, () => this.#e.beginComputePass({ label: r }));
		this.#l = !0;
		let a = !0, o = { dispatch: (e, t, n, o) => {
			if (!a) throw new E({
				code: "VGPU-COMPUTE-PASS-CLOSED",
				message: "The compute pass callback has ended.",
				where: `${r}.dispatch`
			});
			k(this.device, `${r}.dispatch`);
			let s = function(e) {
				return e?.[ap];
			}(e);
			if (!s || s.device.gpu !== this.device.gpu) throw new E({
				code: "VGPU-COMPUTE-DEVICE-MISMATCH",
				message: "Expected a compute pipeline created for this frame's GPU device.",
				where: `${r}.dispatch`
			});
			s.encode(i, t, n, o, this.#n, this.#i);
		} }, s = !1;
		try {
			let e = n(o);
			if (e && typeof e.then == "function") throw Promise.resolve(e).catch(() => void 0), new E({
				code: "VGPU-COMPUTE-PASS-ASYNC",
				message: "computePass callbacks must be synchronous; await preparation before opening the frame.",
				where: "Frame.computePass"
			});
		} catch (e) {
			throw s = !0, e;
		} finally {
			a = !1, this.#l = !1;
			try {
				P(this.device, this.#n, `${r}.end`, () => i.end());
			} catch (e) {
				if (!s) throw e;
			}
		}
	}
	#u(e) {
		if (this.#c) throw tr(e);
		if (this.#s) throw rr(e);
		if (k(this.device, e), this.#l) throw nr(e);
	}
	pass(e, t) {
		if (this.#c) throw tr("Frame.pass");
		if (k(this.device, "Frame.pass"), this.#l) throw nr("Frame.pass");
		if (this.#s && !of(fu(e) ? e : e.target)) throw rr("Frame.pass");
		let n = fu(e), r = typeof t == "function" ? t : (e) => e.draw(t), i = n ? e : e.target ?? this.defaultTarget;
		if (!i) throw un("Frame.pass");
		if (of(i) && this.#s) throw gn("Frame.pass");
		let a = n ? void 0 : e.clear, o = a === !1;
		if (o && i.sampleCount === 4) throw new E({
			code: "VGPU-PASS-PRESERVE-MSAA",
			message: "clear:false cannot preserve MSAA; use a non-MSAA target.",
			fix: "Use non-MSAA for accumulation.",
			where: "Frame.pass"
		});
		let s = n ? void 0 : e.clearDepth;
		if (s !== void 0) {
			if (typeof s != "number" || !(s >= 0 && s <= 1)) throw nn(s);
			if (o) throw new E({
				code: "VGPU-PASS-PRESERVE-CLEARDEPTH",
				message: "clear:false preserves depth; clearDepth cannot apply.",
				fix: "Remove clearDepth, or let the pass clear.",
				where: "Frame.pass"
			});
			if (!i.depth) throw nn(s, "but the target has no depth attachment, so clearDepth would have no effect.", "Create the target with depth: true (or a depth format), or drop clearDepth.");
		}
		let c = n ? void 0 : e.clearStencil;
		if (c !== void 0) {
			if (typeof c != "number" || !Number.isInteger(c) || c < 0 || c > 0xffffffff) throw on(`received ${String(c)}; expected an integer in [0, 0xFFFFFFFF] (WebGPU GPUStencilValue).`);
			if (o) throw new E({
				code: "VGPU-PASS-PRESERVE-CLEARSTENCIL",
				message: "clear:false preserves stencil; clearStencil cannot apply.",
				fix: "Remove clearStencil, or let the pass clear.",
				where: "Frame.pass"
			});
			let e = i.depth?.format;
			if (!uu(e)) throw on(`received ${String(c)}, but the target's depth format ${e ? `"${e}"` : "(none)"} has no stencil aspect, so clearStencil would have no effect.`);
		}
		let l = n ? void 0 : e.depthReadOnly;
		if (l !== void 0 && typeof l != "boolean") throw sn(`received ${n0(l)}; expected a boolean.`, "Pass depthReadOnly: true to open the pass with a read-only depth attachment, or omit it.");
		if (l) {
			if (!i.depth) throw sn("is set, but the target has no depth attachment, so there is nothing to make read-only.", "Create the target with depth: true (or a depth format), or drop depthReadOnly.");
			if (i.sampleCount === 4) throw new E({
				code: "VGPU-PASS-DEPTH-READONLY-MSAA",
				message: "depthReadOnly cannot read an MSAA target's depth: multisampled depth is stored with storeOp \"discard\", so a read-only pass tests against discarded contents.",
				fix: "Use a non-MSAA target for read-only depth, or drop depthReadOnly and let the pass own its depth.",
				where: "Frame.pass"
			});
			if (s !== void 0) throw sn("cannot be combined with clearDepth; a read-only depth aspect omits its load/store ops and is never cleared.", "Remove clearDepth, or drop depthReadOnly.");
			if (c !== void 0) throw sn("cannot be combined with clearStencil; a read-only stencil aspect omits its load/store ops and is never cleared.", "Remove clearStencil, or drop depthReadOnly.");
		}
		let u = n ? void 0 : function(e, t, n) {
			if (e === void 0) return;
			if (typeof e != "object" || !e || Array.isArray(e)) throw rn(`received ${n0(e)}; expected { x?, y?, width, height, minDepth?, maxDepth? }.`);
			let { x: r = 0, y: i = 0, width: a, height: o, minDepth: s = 0, maxDepth: c = 1 } = e;
			for (let [e, t] of [
				["x", r],
				["y", i],
				["width", a],
				["height", o],
				["minDepth", s],
				["maxDepth", c]
			]) if (typeof t != "number" || !Number.isFinite(t)) throw rn(`${e} received ${n0(t)}; expected a finite number.`);
			let l = t.maxTextureDimension2D, u = l * 2, d = `target is ${n[0]}x${n[1]}px, device maxTextureDimension2D is ${l}`;
			if (!(a >= 0 && a <= l)) throw rn(`width ${a} is outside [0, ${l}] (${d}).`);
			if (!(o >= 0 && o <= l)) throw rn(`height ${o} is outside [0, ${l}] (${d}).`);
			if (!(r >= -u && r + a <= u - 1)) throw rn(`x ${r} with width ${a} is outside [${-u}, ${u - 1}] (${d}).`);
			if (!(i >= -u && i + o <= u - 1)) throw rn(`y ${i} with height ${o} is outside [${-u}, ${u - 1}] (${d}).`);
			if (!(s >= 0 && s <= 1)) throw rn(`minDepth ${s} is outside [0, 1].`);
			if (!(c >= 0 && c <= 1)) throw rn(`maxDepth ${c} is outside [0, 1].`);
			if (!(s <= c)) throw rn(`minDepth ${s} exceeds maxDepth ${c}.`);
			return {
				x: r,
				y: i,
				width: a,
				height: o,
				minDepth: s,
				maxDepth: c
			};
		}(e.viewport, this.device.gpu.limits, i.size), d = n ? void 0 : function(e, t) {
			if (e === void 0) return;
			if (!Array.isArray(e) || e.length !== 4) throw an(`received ${n0(e)}; expected [x, y, width, height].`);
			let [n, r, i, a] = e;
			for (let [e, t] of [
				["x", n],
				["y", r],
				["width", i],
				["height", a]
			]) if (typeof t != "number" || !Number.isInteger(t) || t < 0) throw an(`${e} received ${n0(t)}; expected a non-negative integer.`);
			let [o, s] = t;
			if (n + i > o || r + a > s) throw an(`[${n}, ${r}, ${i}, ${a}] exceeds the target's current size ${o}x${s}px (x + width <= ${o}, y + height <= ${s}).`);
			return [
				n,
				r,
				i,
				a
			];
		}(e.scissor, i.size), f = [], p;
		try {
			let t = n || e.timer === void 0 ? void 0 : this.#h(e.timer, i, f, e0), m = (n || e.visibility === void 0 ? void 0 : this.#h(e.visibility, i, f, t0))?.occlusion, h = i.renderPassDescriptor({
				clear: a === void 0 || a === !0 || a === !1 ? i.clearColor ?? eu : a,
				preserve: o,
				clearDepth: s,
				clearStencil: c,
				depthReadOnly: l
			});
			t?.timestampWrites && (h = {
				...h,
				timestampWrites: t.timestampWrites
			}), m && (h = {
				...h,
				occlusionQuerySet: m.querySet
			}), p = this.#e.beginRenderPass(h), u && p.setViewport(u.x, u.y, u.width, u.height, u.minDepth, u.maxDepth), d && p.setScissorRect(d[0], d[1], d[2], d[3]), this.#l = !0;
			try {
				r(new _1(p, i, this.#t, l === !0, m, this, (e) => {
					if (k(this.device, e), this.#c) throw tr(e);
					if (!this.#l) throw nr(e);
				}, this.#i));
			} finally {
				this.#l = !1;
			}
		} catch (e) {
			this.#p(f), M(this.#t), this.#t.length = 0, la(this.device);
			try {
				p?.end();
			} catch {}
			throw e;
		}
		ga(this.device, p, this.#t);
	}
	submit() {
		if (this.#s || this.#c) return;
		if (k(this.device, "Frame.submit"), this.#l) throw nr("Frame.submit");
		this.#s = !0, this.releaseLifecycle?.();
		try {
			for (let e of this.#m()) e.finalizeFrame(this, this.#e);
		} catch (e) {
			throw this.#r?.release(), this.#d(this.#f()), e;
		}
		try {
			this.#r?.flush();
		} catch (e) {
			throw this.#r?.release(), this.#d(this.#f()), e;
		}
		let e, t = this.#t[0]?.context;
		t && oa(this.device, t);
		try {
			e = this.#n.length ? P(this.device, this.#n, "Frame.finish", () => this.#e.finish()) : this.#e.finish();
		} catch (e) {
			this.#d(this.#f());
			let n = t ? j(this.device) : void 0;
			M(this.#t), n && M([n]);
			let r = n?.context ?? t;
			if (!r) throw this.#r?.release(), e;
			this.done = this.#_(this.#g(r.label, r.group, e));
			return;
		}
		if (t) {
			let e = j(this.device);
			e && (this.#t[0] = this.#t[0] ? da(e, this.#t[0]) : e);
		}
		let n = this.#t[0]?.context;
		n && oa(this.device, n);
		try {
			this.#n.length ? P(this.device, this.#n, "Frame.submit", () => this.device.gpu.queue.submit([e])) : this.device.gpu.queue.submit([e]);
		} catch (e) {
			this.#d(this.#f());
			let t = n ? j(this.device) : void 0;
			M(this.#t), t && M([t]);
			let r = t?.context ?? n;
			if (!r) throw this.#r?.release(), e;
			this.done = this.#_(this.#g(r.label, r.group, e));
			return;
		}
		if (n) {
			let e = j(this.device);
			e && (this.#t[0] = this.#t[0] ? da(e, this.#t[0]) : e);
		}
		for (let e of this.#m()) e.frameSubmitted(this);
		this.#d(this.#o), this.done = this.#_(Promise.all([ua(this.device, this.#t, { errorSink: this.errorSink }), gc(this.#n, this.errorSink ?? ((e) => console.error(e)))]).then(() => void 0));
	}
	cancel() {
		if (!this.#c) {
			if (this.#s) throw rr("Frame.cancel");
			if (this.#l) throw nr("Frame.cancel");
			this.#c = !0, this.#r?.release(), this.#n.length = 0, this.releaseLifecycle?.(), this.#d(this.#f()), this.#a.clear(), this.#o.clear(), M(this.#t), this.#t.length = 0;
		}
	}
	#d(e) {
		for (let t of [...e]) t.frameAbandoned(this);
	}
	#f() {
		return [...this.#a, ...this.#o];
	}
	#p(e) {
		for (let t of [...e]) this.#a.delete(t), this.#o.add(t);
	}
	#m() {
		return [...this.#a].filter((e) => !this.#o.has(e));
	}
	#h(e, t, n, r) {
		let i = typeof e?.[ip] == "function" ? e : void 0, a;
		if (!i) throw r(e);
		try {
			a = i[ip]({
				frame: this,
				device: this.device,
				target: t
			});
		} catch (e) {
			throw this.#p(this.#a), e;
		}
		return this.#a.add(a.owner), n.push(a.owner), a;
	}
	async #g(e, t, n) {
		await cr(this.device), k(this.device, "Frame.validation");
		let r = ot(e, t, n);
		this.errorSink ? await this.errorSink(r) : console.error(r);
	}
	#_(e) {
		let t = e.catch((e) => {
			let t = e instanceof E ? e : new E({
				code: "VGPU-FRAME-COMPLETION",
				message: "GPU frame completion failed.",
				where: "Frame.done",
				cause: e
			});
			return this.errorSink ? this.errorSink(t) : console.error(t);
		}).finally(() => this.#r?.release());
		return this.trackSettled?.(t), t;
	}
}, _1 = class {
	encoder;
	target;
	validations;
	depthReadOnly;
	occlusionSource;
	frame;
	assertFrameOpen;
	capture;
	#e = !1;
	constructor(e, t, n, r = !1, i, a, o, s) {
		this.encoder = e, this.target = t, this.validations = n, this.depthReadOnly = r, this.occlusionSource = i, this.frame = a, this.assertFrameOpen = o, this.capture = s;
	}
	draw(e, t = {}) {
		this.assertFrameOpen?.("FramePass.draw");
		let n = function(e) {
			let t = function(e) {
				return e?.[np];
			}(e);
			if (!t) throw TypeError("Invalid Effect instance: pass.draw() expects a Draw or an Effect created by this library.");
			return t;
		}(e);
		this.depthReadOnly && function(e, t) {
			if (e.writesDepth()) throw sn(`pass cannot encode draw '${e.label}': its depth state writes depth (the default is write: true). Give the draw depth: { write: false } (or depth: false to disable depth testing).`, "Use depth: { write: false } on the draw, or open the pass without depthReadOnly.", "FramePass.draw");
			if (uu(t.depth?.format)) {
				let t = e.stencilWritingOps();
				if (t.length) throw sn(`pass cannot encode draw '${e.label}': its stencil ops can write (${t.join(", ")}), and the pass's stencil aspect is read-only too.`, "Use \"keep\" for those ops or stencil writeMask: 0, or open the pass without depthReadOnly.", "FramePass.draw");
			}
		}(n, this.target), n.encode(this.encoder, this.target, t, (e) => this.validations.push(e), this.capture);
	}
	occlusion(e, t) {
		if (this.assertFrameOpen?.("FramePass.occlusion"), !this.occlusionSource) throw new E({
			code: "VGPU-QUERY-NO-VISIBILITY",
			message: "occlusion() needs the pass to be opened with a visibility instance; the render pass has no occlusionQuerySet to write into.",
			fix: "Open the pass with f.pass({ target, visibility: vis }, ...) using the visibility(gpu) instance that created the query handle.",
			where: "FramePass.occlusion"
		});
		if (this.#e) throw new E({
			code: "VGPU-QUERY-NESTED",
			message: "occlusion() cannot nest inside an active occlusion() body; WebGPU allows one active occlusion query per pass at a time.",
			fix: "Encode each occlusion scope sequentially: p.occlusion(a, ...); p.occlusion(b, ...).",
			where: "FramePass.occlusion"
		});
		let n = this.occlusionSource.beginQuery(e, this.frame);
		this.encoder.beginOcclusionQuery(n), this.#e = !0;
		try {
			typeof t == "function" ? t() : this.draw(t);
		} finally {
			this.#e = !1, this.encoder.endOcclusionQuery();
		}
	}
	bundles(...e) {
		if (this.assertFrameOpen?.("FramePass.bundles"), this.depthReadOnly) throw sn("pass cannot replay bundles: bundle records bundles with writable depth/stencil, and WebGPU only executes read-only-recorded bundles in a read-only pass.", "Encode the draws directly with pass.draw(...) inside the depthReadOnly pass.", "FramePass.bundles");
		let t = e.map((e) => function(e) {
			return e?.[rp];
		}(e) ?? function() {
			throw new E({
				code: "VGPU-R3-BUNDLE-INVALID",
				message: "p.bundles() expected bundles created by bundle(gpu, { target }, cb).",
				where: "FramePass.bundles"
			});
		}());
		for (let e of t) e.assertReplayable(this.target);
		this.encoder.executeBundles(t.map((e) => e.gpu));
	}
};
function e0(e) {
	return cn(`FramePassOptions.timer received ${n0(e)}; expected a TimerSpan from timer.span(name).`, "Create const passTimer = timer(gpu) once, then pass passTimer.span(\"name\") per pass.", "Frame.pass");
}
function t0(e) {
	return ln(`FramePassOptions.visibility received ${n0(e)}; expected a Visibility from visibility(gpu).`, "Create const vis = visibility(gpu) once, then pass { target, visibility: vis } per pass.", "Frame.pass");
}
function n0(e) {
	return typeof e == "string" ? `'${e}'` : Array.isArray(e) ? `[${e.map((e) => n0(e)).join(", ")}]` : typeof e == "object" && e ? "an object" : String(e);
}
function r0(e) {
	return e !== null && (typeof e == "object" || typeof e == "function") && typeof e.then == "function";
}
var i0 = class {
	createFrame;
	advance;
	trackLoop;
	assertActive;
	#e = !1;
	constructor(e, t, n, r) {
		this.createFrame = e, this.advance = t, this.trackLoop = n, this.assertActive = r;
	}
	frame(e) {
		return this.#t(e, "frame");
	}
	#t(e, t) {
		if (this.#e || nf > 0) throw er();
		this.assertActive?.(t), this.#e = !0, rf += 1;
		try {
			this.advance();
			let n = this.createFrame();
			if (e) {
				try {
					let r = e(n);
					if (r0(r)) throw Promise.resolve(r).catch(() => void 0), _n(t);
				} catch (e) {
					if (p1(n)) try {
						n.cancel();
					} catch {}
					throw e;
				}
				n.submit();
			}
			return n;
		} finally {
			af(), this.#e = !1;
		}
	}
	loop(e, t = {}) {
		let n = !1, r = globalThis.requestAnimationFrame ?? ((e) => setTimeout(() => e(performance.now()), 16)), i = globalThis.cancelAnimationFrame ?? ((e) => clearTimeout(e)), a = t.fps && t.fps > 0 ? 1e3 / t.fps : 0, o, s = 0, c, l = () => {
			n = !0, i(s), c?.(), c = void 0;
		}, u = (t) => {
			if (!n) {
				if (function(e, t, n) {
					return t === void 0 || n <= 0 || e - t >= n - a0;
				}(t, o, a)) {
					o = t;
					try {
						this.#t(e, "frameLoop");
					} catch (e) {
						throw l(), e;
					}
				}
				n || (s = r(u));
			}
		};
		s = r(u);
		let d = { stop: l };
		return c = this.trackLoop?.(d), d;
	}
}, a0 = 1;
// node_modules/vgpu/dist/target-offscreen.js
function o0(e) {
	let t = [];
	for (let n of e) try {
		n.destroy();
	} catch (e) {
		t.push(e);
	}
	if (t.length) throw t[0];
}
function s0(e, t) {
	return new c0(A(e, "target").device, t);
}
var c0 = class {
	device;
	resourceIdentity = u("render-target");
	#e = new d();
	#t = /* @__PURE__ */ new Set();
	#n;
	#r;
	#i;
	#a = !1;
	#o = !1;
	options;
	constructor(e, t) {
		this.device = e, ou(t, e), this.options = Object.freeze({
			...t,
			size: Object.freeze([...t.size]),
			...t.colors ? { colors: Object.freeze(t.colors.map((e) => Object.freeze({ ...e }))) } : {}
		}), this.#i = t.clearColor === void 0 ? eu : tu(t.clearColor, "target.clearColor"), this.#n = this.options.size, this.#r = this.#l(this.#n);
	}
	get gpu() {
		return this.color.gpu;
	}
	get size() {
		return this.#n;
	}
	get texelSize() {
		return [1 / this.#n[0], 1 / this.#n[1]];
	}
	get color() {
		return this.#r.colors[0];
	}
	get colors() {
		return this.#r.colors;
	}
	get depth() {
		return this.#r.depth;
	}
	get format() {
		return ru(this.options)[0]?.format ?? "rgba8unorm";
	}
	get clearColor() {
		return nu(this.#i);
	}
	set clearColor(e) {
		this.#i = tu(e, "target.clearColor");
	}
	get sampleCount() {
		return au(this.options);
	}
	resize(e) {
		if (this.#s("Target.resize"), this.#o) throw new E({
			code: "VGPU-TARGET-RESIZE-REENTRANT",
			message: "Cannot resize a target from its replacement callbacks.",
			where: "Target.resize"
		});
		if (ou({
			...this.options,
			size: e
		}, this.device), !du(this.#n, e)) {
			this.#o = !0;
			try {
				let t = Object.freeze([...e]), n = this.#l(t), r = this.#r;
				this.#n = t, this.#r = n;
				try {
					this.#c();
				} finally {
					o0(r.all);
				}
			} finally {
				this.#o = !1;
			}
		}
	}
	onDestroy(e) {
		return this.#e.onDestroy(this, e);
	}
	onTexturesRecreated(e) {
		return this.#s("Target.onTexturesRecreated"), this.#t.add(e), () => {
			this.#t.delete(e);
		};
	}
	destroy() {
		if (!this.#a) {
			this.#a = !0;
			try {
				this.#e.emit(this);
			} finally {
				this.#t.clear(), o0(this.#r.all);
			}
		}
	}
	renderPassDescriptor(e = {}) {
		this.#s("Target.renderPassDescriptor");
		let { clear: t = [
			0,
			0,
			0,
			1
		], preserve: n, clearDepth: r, clearStencil: i, depthReadOnly: a } = e;
		return {
			colorAttachments: this.colors.map((e, r) => cu(e, this.#r.msaaColors?.[r], t, n)),
			depthStencilAttachment: this.depth ? lu(this.depth, n, r, i, a) : void 0
		};
	}
	#s(e) {
		if (this.#a) throw new E({
			code: "VGPU-TARGET-DESTROYED",
			message: `Target '${this.options.label ?? "target"}' is destroyed.`,
			where: e,
			fix: "Create a new target; destroyed targets cannot be resized or rendered."
		});
		k(this.device, e);
	}
	#c() {
		let e = [];
		for (let t of [...this.#t]) try {
			t();
		} catch (t) {
			e.push(t);
		}
		if (e.length) throw e[0];
	}
	#l(e) {
		let t = [], n = (e) => {
			let n = this.device.createTexture(e);
			return t.push(n), n;
		};
		try {
			let r = this.#u(e, n), i = this.sampleCount === 4 ? this.#d(e, n) : void 0, a = this.#f(e, n);
			return {
				colors: Object.freeze(r),
				msaaColors: i && Object.freeze(i),
				depth: a,
				all: t
			};
		} catch (e) {
			try {
				o0(t);
			} catch {}
			throw e;
		}
	}
	#u(e, t) {
		return ru(this.options).map((n, r) => t({
			kind: "2d",
			size: e,
			format: n.format,
			usage: [
				"render_attachment",
				"texture_binding",
				"copy_src"
			],
			sampleCount: 1,
			label: this.options.label ? `${this.options.label}.color${r}.resolve` : void 0
		}));
	}
	#d(e, t) {
		return ru(this.options).map((n, r) => t({
			kind: "2d",
			size: e,
			format: n.format,
			usage: ["render_attachment"],
			sampleCount: 4,
			label: this.options.label ? `${this.options.label}.color${r}` : void 0
		}));
	}
	#f(e, t) {
		let n = iu(this.options);
		return n ? t({
			kind: "2d",
			size: e,
			format: n,
			usage: ["render_attachment", "texture_binding"],
			sampleCount: this.sampleCount,
			label: this.options.label ? `${this.options.label}.depth` : void 0
		}) : void 0;
	}
};
// node_modules/vgpu/dist/storage.js
function l0(e, t, n = "read-write") {
	let r = A(e, "storage"), i = typeof n == "string" ? { access: n } : n, a = d0(r.device, t, i.access ?? "read-write", void 0, i.indirect ?? !1);
	return oi(r, a, (e) => e.destroy(), (e) => {
		a.onDestroy(e);
	});
}
var u0 = class e {
	size;
	access;
	buffer;
	constructor(e, t) {
		this.buffer = e, this.access = t, this.size = e.options.size;
	}
	static create(t, n, r, i, a = !1) {
		let o = a ? [
			"storage",
			"copy_dst",
			"copy_src",
			"indirect"
		] : [
			"storage",
			"copy_dst",
			"copy_src"
		], s = t.createBuffer({
			size: n,
			usage: o,
			label: i
		});
		return new e(s, r);
	}
	read() {
		return this.buffer.read(this.size);
	}
	write(e, t = 0) {
		this.buffer.write(function(e) {
			if (e instanceof ArrayBuffer || ArrayBuffer.isView(e)) return e;
			throw TypeError("StorageBuffer.write() requires ArrayBuffer or ArrayBufferView.");
		}(e), t);
	}
	get gpu() {
		return this.buffer.gpu;
	}
	get resourceIdentity() {
		return this.buffer.resourceIdentity;
	}
	onDestroy(e) {
		return this.buffer.onDestroy(e);
	}
	destroy() {
		this.buffer.destroy();
	}
};
function d0(e, t, n, r, i = !1) {
	return u0.create(e, t, n, r, i);
}
// node_modules/vgpu/dist/ping-pong.js
function f0(e, t, n, r = {}) {
	let i = A(e, "pingPong");
	return p0(i.device, t, n, r, (e) => function(e, t) {
		return oi(e, t, (e) => e.destroy(), (e) => {
			t.onDestroy(e);
		});
	}(i, e));
}
function p0(e, t, n, r = {}, i = m0) {
	let a = [g0(t), g0(n)], o = {
		...r,
		size: a
	}, s = i(new c0(e, _0(o, r.label, "ping")));
	try {
		return new h0([s, i(new c0(e, _0(o, r.label, "pong")))]);
	} catch (e) {
		try {
			s.destroy();
		} catch {}
		throw e;
	}
}
function m0(e) {
	return e;
}
var h0 = class {
	halves;
	#e = 0;
	constructor(e) {
		this.halves = e;
	}
	get read() {
		return this.halves[this.#e];
	}
	get write() {
		return this.halves[this.#e ^ 1];
	}
	swap() {
		this.#e ^= 1;
	}
};
function g0(e) {
	return Math.max(1, Math.floor(e));
}
function _0(e, t, n) {
	return t ? {
		...e,
		label: `${t}.${n}`
	} : e;
}
// node_modules/vgpu/dist/texture.js
function ev(e, t) {
	let n = A(e, "texture"), r = n.device.createTexture(t);
	return oi(n, r, (e) => e.destroy(), (e) => {
		r.onDestroy(e);
	});
}
// node_modules/vgpu/dist/index.js
function tv(e) {
	return pr("browser", e);
}
// realistic-ocean/fft-ocean/passes/bake.wgsl
var nv = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(nv), e), rv = /* @__PURE__ */ nv({
	version: 2,
	wgsl: "// Bake the compute buffer into a texture that the vertex shader can sample.\n\nconst NU: u32 = 256u;\n\n@group(0) @binding(0) var<storage, read> disp: array<vec4f>;\n\n@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {\n  let x = min(u32(uv.x * f32(NU)), NU - 1u);\n  let z = min(u32(uv.y * f32(NU)), NU - 1u);\n  return disp[z * NU + x];\n}\n",
	reflection: {
		bindings: [{
			group: 0,
			binding: 0,
			name: "disp",
			mangledName: "disp",
			type: {
				kind: "array",
				element: {
					kind: "vector",
					width: 4,
					element: {
						kind: "scalar",
						name: "f32"
					}
				}
			},
			kind: "buffer",
			addressSpace: "storage",
			access: "read",
			layout: {
				name: "disp",
				mangledName: "disp",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				align: 16,
				stride: 16,
				element: {
					name: "disp[]",
					mangledName: "disp[]",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					align: 16,
					size: 16
				},
				runtimeSized: !0
			},
			bindingLayout: {
				kind: "buffer",
				buffer: {
					type: "read-only-storage",
					hasDynamicOffset: !1
				}
			}
		}],
		entryPoints: [{
			name: "fs_main",
			mangledName: "fs_main",
			stage: "fragment",
			bindings: [{
				group: 0,
				binding: 0
			}],
			samplingPairs: []
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [],
		hostShareableLayouts: [{
			name: "disp",
			mangledName: "disp",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "array",
				element: {
					kind: "vector",
					width: 4,
					element: {
						kind: "scalar",
						name: "f32"
					}
				}
			},
			align: 16,
			stride: 16,
			element: {
				name: "disp[]",
				mangledName: "disp[]",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "vector",
					width: 4,
					element: {
						kind: "scalar",
						name: "f32"
					}
				},
				align: 16,
				size: 16
			},
			runtimeSized: !0
		}]
	},
	sourceChecksum: "fnv1a64-utf16le-v1:3d21d779dba6d44b",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: []
}), 
// realistic-ocean/fft-ocean/passes/fft-col.wgsl
iv = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(iv), e), av = /* @__PURE__ */ iv({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\fft-ocean\\passes\\fft-col.wgsl\n// Pass 2: transform each column and write spatial displacement.\n\n      \n     \n\n@group(0) @binding(0) var<storage, read> inX: array<vec2f>;\n@group(0) @binding(1) var<storage, read> inY: array<vec2f>;\n@group(0) @binding(2) var<storage, read> inZ: array<vec2f>;\n@group(0) @binding(3) var<storage, read_write> disp: array<vec4f>;\n\nvar<workgroup> _vgsl_f08531fb__shX: array<vec2f, 256>;\nvar<workgroup> _vgsl_f08531fb__shY: array<vec2f, 256>;\nvar<workgroup> _vgsl_f08531fb__shZ: array<vec2f, 256>;\n\nfn _vgsl_f08531fb__writeRow(colx: u32, row: u32, norm: f32) {\n  let sign = select(1.0, -1.0, ((colx + row) & 1u) == 1u);\n  let s = norm * sign;\n  disp[row * _vgsl_8c75b133__N + colx] = vec4f(_vgsl_f08531fb__shX[row].x * s, _vgsl_f08531fb__shY[row].x * s, _vgsl_f08531fb__shZ[row].x * s, 0.0);\n}\n\n@compute @workgroup_size(128)\nfn fftCol(\n  @builtin(workgroup_id) wid: vec3u,\n  @builtin(local_invocation_id) lid: vec3u,\n) {\n  let colx = wid.x;\n  let t = lid.x;\n  let z0 = t;\n  let z1 = t + 128u;\n\n  let r0 = _vgsl_c2acf4d4__bitrev(z0);\n  let r1 = _vgsl_c2acf4d4__bitrev(z1);\n  _vgsl_f08531fb__shX[r0] = inX[z0 * _vgsl_8c75b133__N + colx];\n  _vgsl_f08531fb__shY[r0] = inY[z0 * _vgsl_8c75b133__N + colx];\n  _vgsl_f08531fb__shZ[r0] = inZ[z0 * _vgsl_8c75b133__N + colx];\n  _vgsl_f08531fb__shX[r1] = inX[z1 * _vgsl_8c75b133__N + colx];\n  _vgsl_f08531fb__shY[r1] = inY[z1 * _vgsl_8c75b133__N + colx];\n  _vgsl_f08531fb__shZ[r1] = inZ[z1 * _vgsl_8c75b133__N + colx];\n  workgroupBarrier();\n\n  _vgsl_c2acf4d4__fftStages3(&_vgsl_f08531fb__shX, &_vgsl_f08531fb__shY, &_vgsl_f08531fb__shZ, t);\n\n  let norm = 1.0 / f32(_vgsl_8c75b133__N);\n  _vgsl_f08531fb__writeRow(colx, z0, norm);\n  _vgsl_f08531fb__writeRow(colx, z1, norm);\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\fft-ocean\\passes\\fft-core.wgsl\nfn _vgsl_c2acf4d4__cmul(a: vec2f, b: vec2f) -> vec2f {\n  return vec2f(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);\n}\n\n fn _vgsl_c2acf4d4__bitrev(i: u32) -> u32 {\n  return reverseBits(i) >> (32u - _vgsl_8c75b133__LOG2N);\n}\n\n// Run one 256-point inverse FFT over three displacement fields.\n fn _vgsl_c2acf4d4__fftStages3(\n  a: ptr<workgroup, array<vec2f, 256>>,\n  b: ptr<workgroup, array<vec2f, 256>>,\n  c: ptr<workgroup, array<vec2f, 256>>,\n  lid: u32,\n) {\n  for (var s: u32 = 0u; s < _vgsl_8c75b133__LOG2N; s = s + 1u) {\n    let half = 1u << s;\n    let m = half << 1u;\n    if (lid < 128u) {\n      let k = lid & (half - 1u);\n      let base = (lid >> s) << (s + 1u);\n      let i0 = base + k;\n      let i1 = i0 + half;\n      let ang = _vgsl_8c75b133__TWO_PI * f32(k) / f32(m);\n      let w = vec2f(cos(ang), sin(ang));\n\n      let a0 = (*a)[i0];\n      let a1 = _vgsl_c2acf4d4__cmul(w, (*a)[i1]);\n      (*a)[i0] = a0 + a1;\n      (*a)[i1] = a0 - a1;\n      let b0 = (*b)[i0];\n      let b1 = _vgsl_c2acf4d4__cmul(w, (*b)[i1]);\n      (*b)[i0] = b0 + b1;\n      (*b)[i1] = b0 - b1;\n      let c0 = (*c)[i0];\n      let c1 = _vgsl_c2acf4d4__cmul(w, (*c)[i1]);\n      (*c)[i0] = c0 + c1;\n      (*c)[i1] = c0 - c1;\n    }\n    workgroupBarrier();\n  }\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\fft-ocean\\passes\\params.wgsl\nconst _vgsl_8c75b133__TWO_PI: f32 = 6.28318530718;\n const _vgsl_8c75b133__N: u32 = 256u;\n const _vgsl_8c75b133__LOG2N: u32 = 8u;\n \n\n \n",
	reflection: {
		bindings: [
			{
				group: 0,
				binding: 0,
				name: "inX",
				mangledName: "inX",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				kind: "buffer",
				addressSpace: "storage",
				access: "read",
				layout: {
					name: "inX",
					mangledName: "inX",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "array",
						element: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					align: 8,
					stride: 8,
					element: {
						name: "inX[]",
						mangledName: "inX[]",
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
					},
					runtimeSized: !0
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "read-only-storage",
						hasDynamicOffset: !1
					}
				}
			},
			{
				group: 0,
				binding: 1,
				name: "inY",
				mangledName: "inY",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				kind: "buffer",
				addressSpace: "storage",
				access: "read",
				layout: {
					name: "inY",
					mangledName: "inY",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "array",
						element: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					align: 8,
					stride: 8,
					element: {
						name: "inY[]",
						mangledName: "inY[]",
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
					},
					runtimeSized: !0
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "read-only-storage",
						hasDynamicOffset: !1
					}
				}
			},
			{
				group: 0,
				binding: 2,
				name: "inZ",
				mangledName: "inZ",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				kind: "buffer",
				addressSpace: "storage",
				access: "read",
				layout: {
					name: "inZ",
					mangledName: "inZ",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "array",
						element: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					align: 8,
					stride: 8,
					element: {
						name: "inZ[]",
						mangledName: "inZ[]",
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
					},
					runtimeSized: !0
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "read-only-storage",
						hasDynamicOffset: !1
					}
				}
			},
			{
				group: 0,
				binding: 3,
				name: "disp",
				mangledName: "disp",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				kind: "buffer",
				addressSpace: "storage",
				access: "read_write",
				layout: {
					name: "disp",
					mangledName: "disp",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "array",
						element: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					align: 16,
					stride: 16,
					element: {
						name: "disp[]",
						mangledName: "disp[]",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					},
					runtimeSized: !0
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "storage",
						hasDynamicOffset: !1
					}
				}
			}
		],
		entryPoints: [{
			name: "fftCol",
			mangledName: "fftCol",
			stage: "compute",
			workgroupSize: [
				128,
				1,
				1
			],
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
				},
				{
					group: 0,
					binding: 3
				}
			],
			samplingPairs: []
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [],
		hostShareableLayouts: [
			{
				name: "inX",
				mangledName: "inX",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				align: 8,
				stride: 8,
				element: {
					name: "inX[]",
					mangledName: "inX[]",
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
				},
				runtimeSized: !0
			},
			{
				name: "inY",
				mangledName: "inY",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				align: 8,
				stride: 8,
				element: {
					name: "inY[]",
					mangledName: "inY[]",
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
				},
				runtimeSized: !0
			},
			{
				name: "inZ",
				mangledName: "inZ",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				align: 8,
				stride: 8,
				element: {
					name: "inZ[]",
					mangledName: "inZ[]",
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
				},
				runtimeSized: !0
			},
			{
				name: "disp",
				mangledName: "disp",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				align: 16,
				stride: 16,
				element: {
					name: "disp[]",
					mangledName: "disp[]",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					align: 16,
					size: 16
				},
				runtimeSized: !0
			}
		]
	},
	sourceChecksum: "fnv1a64-utf16le-v1:556251311c5f2594",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [{
		name: "bitrev",
		resolvedName: "_vgsl_c2acf4d4__bitrev",
		parameterNames: ["i"]
	}, {
		name: "fftStages3",
		resolvedName: "_vgsl_c2acf4d4__fftStages3",
		parameterNames: [
			"a",
			"b",
			"c",
			"lid"
		]
	}]
}), 
// realistic-ocean/fft-ocean/passes/fft-row.wgsl
ov = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(ov), e), sv = /* @__PURE__ */ ov({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\fft-ocean\\passes\\fft-row.wgsl\n// Pass 1: one inverse transform per row.\n\n      \n     \n\n@group(0) @binding(0) var<storage, read> inX: array<vec2f>;\n@group(0) @binding(1) var<storage, read> inY: array<vec2f>;\n@group(0) @binding(2) var<storage, read> inZ: array<vec2f>;\n@group(0) @binding(3) var<storage, read_write> outX: array<vec2f>;\n@group(0) @binding(4) var<storage, read_write> outY: array<vec2f>;\n@group(0) @binding(5) var<storage, read_write> outZ: array<vec2f>;\n\nvar<workgroup> _vgsl_dd70d221__shX: array<vec2f, 256>;\nvar<workgroup> _vgsl_dd70d221__shY: array<vec2f, 256>;\nvar<workgroup> _vgsl_dd70d221__shZ: array<vec2f, 256>;\n\n@compute @workgroup_size(128)\nfn fftRow(\n  @builtin(workgroup_id) wid: vec3u,\n  @builtin(local_invocation_id) lid: vec3u,\n) {\n  let base = wid.x * _vgsl_8c75b133__N;\n  let t = lid.x;\n  let i0 = t;\n  let i1 = t + 128u;\n\n  let r0 = _vgsl_c2acf4d4__bitrev(i0);\n  let r1 = _vgsl_c2acf4d4__bitrev(i1);\n  _vgsl_dd70d221__shX[r0] = inX[base + i0];\n  _vgsl_dd70d221__shY[r0] = inY[base + i0];\n  _vgsl_dd70d221__shZ[r0] = inZ[base + i0];\n  _vgsl_dd70d221__shX[r1] = inX[base + i1];\n  _vgsl_dd70d221__shY[r1] = inY[base + i1];\n  _vgsl_dd70d221__shZ[r1] = inZ[base + i1];\n  workgroupBarrier();\n\n  _vgsl_c2acf4d4__fftStages3(&_vgsl_dd70d221__shX, &_vgsl_dd70d221__shY, &_vgsl_dd70d221__shZ, t);\n\n  let norm = 1.0 / f32(_vgsl_8c75b133__N);\n  outX[base + i0] = _vgsl_dd70d221__shX[i0] * norm;\n  outY[base + i0] = _vgsl_dd70d221__shY[i0] * norm;\n  outZ[base + i0] = _vgsl_dd70d221__shZ[i0] * norm;\n  outX[base + i1] = _vgsl_dd70d221__shX[i1] * norm;\n  outY[base + i1] = _vgsl_dd70d221__shY[i1] * norm;\n  outZ[base + i1] = _vgsl_dd70d221__shZ[i1] * norm;\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\fft-ocean\\passes\\fft-core.wgsl\nfn _vgsl_c2acf4d4__cmul(a: vec2f, b: vec2f) -> vec2f {\n  return vec2f(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);\n}\n\n fn _vgsl_c2acf4d4__bitrev(i: u32) -> u32 {\n  return reverseBits(i) >> (32u - _vgsl_8c75b133__LOG2N);\n}\n\n// Run one 256-point inverse FFT over three displacement fields.\n fn _vgsl_c2acf4d4__fftStages3(\n  a: ptr<workgroup, array<vec2f, 256>>,\n  b: ptr<workgroup, array<vec2f, 256>>,\n  c: ptr<workgroup, array<vec2f, 256>>,\n  lid: u32,\n) {\n  for (var s: u32 = 0u; s < _vgsl_8c75b133__LOG2N; s = s + 1u) {\n    let half = 1u << s;\n    let m = half << 1u;\n    if (lid < 128u) {\n      let k = lid & (half - 1u);\n      let base = (lid >> s) << (s + 1u);\n      let i0 = base + k;\n      let i1 = i0 + half;\n      let ang = _vgsl_8c75b133__TWO_PI * f32(k) / f32(m);\n      let w = vec2f(cos(ang), sin(ang));\n\n      let a0 = (*a)[i0];\n      let a1 = _vgsl_c2acf4d4__cmul(w, (*a)[i1]);\n      (*a)[i0] = a0 + a1;\n      (*a)[i1] = a0 - a1;\n      let b0 = (*b)[i0];\n      let b1 = _vgsl_c2acf4d4__cmul(w, (*b)[i1]);\n      (*b)[i0] = b0 + b1;\n      (*b)[i1] = b0 - b1;\n      let c0 = (*c)[i0];\n      let c1 = _vgsl_c2acf4d4__cmul(w, (*c)[i1]);\n      (*c)[i0] = c0 + c1;\n      (*c)[i1] = c0 - c1;\n    }\n    workgroupBarrier();\n  }\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\fft-ocean\\passes\\params.wgsl\nconst _vgsl_8c75b133__TWO_PI: f32 = 6.28318530718;\n const _vgsl_8c75b133__N: u32 = 256u;\n const _vgsl_8c75b133__LOG2N: u32 = 8u;\n \n\n \n",
	reflection: {
		bindings: [
			{
				group: 0,
				binding: 0,
				name: "inX",
				mangledName: "inX",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				kind: "buffer",
				addressSpace: "storage",
				access: "read",
				layout: {
					name: "inX",
					mangledName: "inX",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "array",
						element: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					align: 8,
					stride: 8,
					element: {
						name: "inX[]",
						mangledName: "inX[]",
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
					},
					runtimeSized: !0
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "read-only-storage",
						hasDynamicOffset: !1
					}
				}
			},
			{
				group: 0,
				binding: 1,
				name: "inY",
				mangledName: "inY",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				kind: "buffer",
				addressSpace: "storage",
				access: "read",
				layout: {
					name: "inY",
					mangledName: "inY",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "array",
						element: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					align: 8,
					stride: 8,
					element: {
						name: "inY[]",
						mangledName: "inY[]",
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
					},
					runtimeSized: !0
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "read-only-storage",
						hasDynamicOffset: !1
					}
				}
			},
			{
				group: 0,
				binding: 2,
				name: "inZ",
				mangledName: "inZ",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				kind: "buffer",
				addressSpace: "storage",
				access: "read",
				layout: {
					name: "inZ",
					mangledName: "inZ",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "array",
						element: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					align: 8,
					stride: 8,
					element: {
						name: "inZ[]",
						mangledName: "inZ[]",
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
					},
					runtimeSized: !0
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "read-only-storage",
						hasDynamicOffset: !1
					}
				}
			},
			{
				group: 0,
				binding: 3,
				name: "outX",
				mangledName: "outX",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				kind: "buffer",
				addressSpace: "storage",
				access: "read_write",
				layout: {
					name: "outX",
					mangledName: "outX",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "array",
						element: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					align: 8,
					stride: 8,
					element: {
						name: "outX[]",
						mangledName: "outX[]",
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
					},
					runtimeSized: !0
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "storage",
						hasDynamicOffset: !1
					}
				}
			},
			{
				group: 0,
				binding: 4,
				name: "outY",
				mangledName: "outY",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				kind: "buffer",
				addressSpace: "storage",
				access: "read_write",
				layout: {
					name: "outY",
					mangledName: "outY",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "array",
						element: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					align: 8,
					stride: 8,
					element: {
						name: "outY[]",
						mangledName: "outY[]",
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
					},
					runtimeSized: !0
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "storage",
						hasDynamicOffset: !1
					}
				}
			},
			{
				group: 0,
				binding: 5,
				name: "outZ",
				mangledName: "outZ",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				kind: "buffer",
				addressSpace: "storage",
				access: "read_write",
				layout: {
					name: "outZ",
					mangledName: "outZ",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "array",
						element: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					align: 8,
					stride: 8,
					element: {
						name: "outZ[]",
						mangledName: "outZ[]",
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
					},
					runtimeSized: !0
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "storage",
						hasDynamicOffset: !1
					}
				}
			}
		],
		entryPoints: [{
			name: "fftRow",
			mangledName: "fftRow",
			stage: "compute",
			workgroupSize: [
				128,
				1,
				1
			],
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
				},
				{
					group: 0,
					binding: 3
				},
				{
					group: 0,
					binding: 4
				},
				{
					group: 0,
					binding: 5
				}
			],
			samplingPairs: []
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [],
		hostShareableLayouts: [
			{
				name: "inX",
				mangledName: "inX",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				align: 8,
				stride: 8,
				element: {
					name: "inX[]",
					mangledName: "inX[]",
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
				},
				runtimeSized: !0
			},
			{
				name: "inY",
				mangledName: "inY",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				align: 8,
				stride: 8,
				element: {
					name: "inY[]",
					mangledName: "inY[]",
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
				},
				runtimeSized: !0
			},
			{
				name: "inZ",
				mangledName: "inZ",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				align: 8,
				stride: 8,
				element: {
					name: "inZ[]",
					mangledName: "inZ[]",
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
				},
				runtimeSized: !0
			},
			{
				name: "outX",
				mangledName: "outX",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				align: 8,
				stride: 8,
				element: {
					name: "outX[]",
					mangledName: "outX[]",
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
				},
				runtimeSized: !0
			},
			{
				name: "outY",
				mangledName: "outY",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				align: 8,
				stride: 8,
				element: {
					name: "outY[]",
					mangledName: "outY[]",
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
				},
				runtimeSized: !0
			},
			{
				name: "outZ",
				mangledName: "outZ",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				align: 8,
				stride: 8,
				element: {
					name: "outZ[]",
					mangledName: "outZ[]",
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
				},
				runtimeSized: !0
			}
		]
	},
	sourceChecksum: "fnv1a64-utf16le-v1:60b7d712a97d3e14",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [{
		name: "bitrev",
		resolvedName: "_vgsl_c2acf4d4__bitrev",
		parameterNames: ["i"]
	}, {
		name: "fftStages3",
		resolvedName: "_vgsl_c2acf4d4__fftStages3",
		parameterNames: [
			"a",
			"b",
			"c",
			"lid"
		]
	}]
}), 
// realistic-ocean/fft-ocean/passes/spectrum-init.wgsl
cv = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(cv), e), lv = /* @__PURE__ */ cv({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\fft-ocean\\passes\\spectrum-init.wgsl\n@group(0) @binding(0) var<storage, read_write> h0: array<vec4f>;\n@group(0) @binding(1) var<uniform> sim: _vgsl_8c75b133__SimParams;\n\nfn _vgsl_67f337a8__uhash(x: u32) -> u32 {\n  var v = x;\n  v ^= v >> 16u;\n  v *= 0x7feb352du;\n  v ^= v >> 15u;\n  v *= 0x846ca68bu;\n  v ^= v >> 16u;\n  return v;\n}\n\n// The cell part of the hash input is below 2.9e6; seeds step it by 0x9e3779b9 (2654435769), so\n// seeds 0, 1 and 2 hash disjoint ranges. Seed 0 adds nothing: the example's numbers.\nfn _vgsl_67f337a8__rand(seed: vec2u, salt: u32) -> f32 {\n  let h = _vgsl_67f337a8__uhash(seed.x * 1973u + seed.y * 9277u + salt * 26699u + 1u + sim.seed * 0x9e3779b9u);\n  return f32(h) * (1.0 / 4294967296.0);\n}\n\nfn _vgsl_67f337a8__gauss(seed: vec2u) -> vec2f {\n  let u1 = max(_vgsl_67f337a8__rand(seed, 0u), 1e-6);\n  let u2 = _vgsl_67f337a8__rand(seed, 1u);\n  let r = sqrt(-2.0 * log(u1));\n  return vec2f(r * cos(_vgsl_8c75b133__TWO_PI * u2), r * sin(_vgsl_8c75b133__TWO_PI * u2));\n}\n\nfn _vgsl_67f337a8__phillips(k: vec2f) -> f32 {\n  let kmag = length(k);\n  if (kmag < 1e-4) { return 0.0; }\n  // Outside the band (written so that a NaN edge also gives 0). The default (0, 1e30) keeps all.\n  if (!(kmag >= sim.band.x && kmag < sim.band.y)) { return 0.0; }\n  let kmag2 = kmag * kmag;\n  let bigL = sim.windSpeed * sim.windSpeed / _vgsl_8c75b133__GRAVITY;\n  let khat = k / kmag;\n  let kdotw = dot(khat, normalize(sim.windDir));\n\n  var ph = sim.amplitude * exp(-1.0 / (kmag2 * bigL * bigL)) / (kmag2 * kmag2);\n  ph *= kdotw * kdotw;\n  // Default (negative sentinel): patchSize / 2000, the example's expression, so it follows\n  // set({ patchSize }).\n  var small = sim.patchSize / 2000.0;\n  if (sim.smallWaveCutoff >= 0.0) { small = sim.smallWaveCutoff; }\n  ph *= exp(-kmag2 * small * small);\n  if (kdotw < 0.0) { ph *= 0.07; }\n  return ph;\n}\n\n@compute @workgroup_size(8, 8)\nfn init(@builtin(global_invocation_id) gid: vec3u) {\n  let x = gid.x;\n  let z = gid.y;\n  if (x >= _vgsl_8c75b133__N || z >= _vgsl_8c75b133__N) { return; }\n  let idx = z * _vgsl_8c75b133__N + x;\n\n  let nx = f32(i32(x) - i32(_vgsl_8c75b133__N) / 2);\n  let nz = f32(i32(z) - i32(_vgsl_8c75b133__N) / 2);\n  let k = _vgsl_8c75b133__TWO_PI * vec2f(nx, nz) / sim.patchSize;\n\n  let phK = _vgsl_67f337a8__phillips(k);\n  let phMK = _vgsl_67f337a8__phillips(-k);\n\n  let h0k = sqrt(phK * 0.5) * _vgsl_67f337a8__gauss(vec2u(x, z));\n  let mx = (_vgsl_8c75b133__N - x) % _vgsl_8c75b133__N;\n  let mz = (_vgsl_8c75b133__N - z) % _vgsl_8c75b133__N;\n  let h0mk = sqrt(phMK * 0.5) * _vgsl_67f337a8__gauss(vec2u(mx, mz));\n\n  h0[idx] = vec4f(h0k, vec2f(h0mk.x, -h0mk.y));\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\fft-ocean\\passes\\params.wgsl\nconst _vgsl_8c75b133__TWO_PI: f32 = 6.28318530718;\n const _vgsl_8c75b133__N: u32 = 256u;\n \n const _vgsl_8c75b133__GRAVITY: f32 = 9.81;\n\n struct _vgsl_8c75b133__SimParams {\n  windDir: vec2f,\n  windSpeed: f32,\n  amplitude: f32,\n  patchSize: f32,\n  time: f32,\n  // Wave numbers kept by the initial spectrum, rad/m: a cell keeps its energy when\n  // band.x <= |k| < band.y. Default (0, 1e30): every cell.\n  band: vec2f,\n  // `l` of the small-wave factor exp(-|k|^2 l^2), metres. Negative (TypeScript sends -1 while the\n  // option was never given): use patchSize / 2000, as the example does.\n  smallWaveCutoff: f32,\n  // Added to the hash input as seed * 0x9e3779b9 (wrapping). 0 gives the example's random numbers.\n  seed: u32,\n  depth: f32, // metres; zero selects deep water\n}\n",
	reflection: {
		bindings: [{
			group: 0,
			binding: 0,
			name: "h0",
			mangledName: "h0",
			type: {
				kind: "array",
				element: {
					kind: "vector",
					width: 4,
					element: {
						kind: "scalar",
						name: "f32"
					}
				}
			},
			kind: "buffer",
			addressSpace: "storage",
			access: "read_write",
			layout: {
				name: "h0",
				mangledName: "h0",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				align: 16,
				stride: 16,
				element: {
					name: "h0[]",
					mangledName: "h0[]",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					align: 16,
					size: 16
				},
				runtimeSized: !0
			},
			bindingLayout: {
				kind: "buffer",
				buffer: {
					type: "storage",
					hasDynamicOffset: !1
				}
			}
		}, {
			group: 0,
			binding: 1,
			name: "sim",
			mangledName: "sim",
			type: {
				kind: "identifier",
				name: "_vgsl_8c75b133__SimParams",
				mangledName: "_vgsl_2393c199___vgsl_8c75b133__SimParams"
			},
			kind: "buffer",
			addressSpace: "uniform",
			struct: {
				name: "_vgsl_8c75b133__SimParams",
				mangledName: "_vgsl_2393c199___vgsl_8c75b133__SimParams",
				members: [
					{
						name: "windDir",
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
						name: "windSpeed",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "amplitude",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "patchSize",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "time",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "band",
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
						name: "smallWaveCutoff",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "seed",
						type: {
							kind: "scalar",
							name: "u32"
						}
					},
					{
						name: "depth",
						type: {
							kind: "scalar",
							name: "f32"
						}
					}
				]
			},
			layout: {
				name: "sim",
				mangledName: "sim",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "identifier",
					name: "_vgsl_8c75b133__SimParams",
					mangledName: "_vgsl_2393c199___vgsl_8c75b133__SimParams"
				},
				align: 8,
				size: 48,
				members: [
					{
						name: "windDir",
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
							name: "windDir",
							mangledName: "windDir",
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
						name: "windSpeed",
						offset: 8,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "windSpeed",
							mangledName: "windSpeed",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "amplitude",
						offset: 12,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "amplitude",
							mangledName: "amplitude",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "patchSize",
						offset: 16,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "patchSize",
							mangledName: "patchSize",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "time",
						offset: 20,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "time",
							mangledName: "time",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "band",
						offset: 24,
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
							name: "band",
							mangledName: "band",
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
						name: "smallWaveCutoff",
						offset: 32,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "smallWaveCutoff",
							mangledName: "smallWaveCutoff",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "seed",
						offset: 36,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "u32"
						},
						layout: {
							name: "seed",
							mangledName: "seed",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "u32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "depth",
						offset: 40,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "depth",
							mangledName: "depth",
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
					minBindingSize: 48
				}
			}
		}],
		entryPoints: [{
			name: "init",
			mangledName: "init",
			stage: "compute",
			workgroupSize: [
				8,
				8,
				1
			],
			bindings: [{
				group: 0,
				binding: 0
			}, {
				group: 0,
				binding: 1
			}],
			samplingPairs: []
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [{
			name: "_vgsl_8c75b133__SimParams",
			mangledName: "_vgsl_2393c199___vgsl_8c75b133__SimParams",
			members: [
				{
					name: "windDir",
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
					name: "windSpeed",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "amplitude",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "patchSize",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "time",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "band",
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
					name: "smallWaveCutoff",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "seed",
					type: {
						kind: "scalar",
						name: "u32"
					}
				},
				{
					name: "depth",
					type: {
						kind: "scalar",
						name: "f32"
					}
				}
			]
		}],
		hostShareableLayouts: [{
			name: "h0",
			mangledName: "h0",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "array",
				element: {
					kind: "vector",
					width: 4,
					element: {
						kind: "scalar",
						name: "f32"
					}
				}
			},
			align: 16,
			stride: 16,
			element: {
				name: "h0[]",
				mangledName: "h0[]",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "vector",
					width: 4,
					element: {
						kind: "scalar",
						name: "f32"
					}
				},
				align: 16,
				size: 16
			},
			runtimeSized: !0
		}, {
			name: "sim",
			mangledName: "sim",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "identifier",
				name: "_vgsl_8c75b133__SimParams",
				mangledName: "_vgsl_2393c199___vgsl_8c75b133__SimParams"
			},
			align: 8,
			size: 48,
			members: [
				{
					name: "windDir",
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
						name: "windDir",
						mangledName: "windDir",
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
					name: "windSpeed",
					offset: 8,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "windSpeed",
						mangledName: "windSpeed",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "amplitude",
					offset: 12,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "amplitude",
						mangledName: "amplitude",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "patchSize",
					offset: 16,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "patchSize",
						mangledName: "patchSize",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "time",
					offset: 20,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "time",
						mangledName: "time",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "band",
					offset: 24,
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
						name: "band",
						mangledName: "band",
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
					name: "smallWaveCutoff",
					offset: 32,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "smallWaveCutoff",
						mangledName: "smallWaveCutoff",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "seed",
					offset: 36,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "u32"
					},
					layout: {
						name: "seed",
						mangledName: "seed",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "u32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "depth",
					offset: 40,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "depth",
						mangledName: "depth",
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
	sourceChecksum: "fnv1a64-utf16le-v1:a78a956f727c7983",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: []
}), 
// realistic-ocean/fft-ocean/passes/spectrum-update.wgsl
uv = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(uv), e), dv = /* @__PURE__ */ uv({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\fft-ocean\\passes\\spectrum-update.wgsl\n@group(0) @binding(0) var<storage, read> h0: array<vec4f>;\n@group(0) @binding(1) var<storage, read_write> specX: array<vec2f>;\n@group(0) @binding(2) var<storage, read_write> specY: array<vec2f>;\n@group(0) @binding(3) var<storage, read_write> specZ: array<vec2f>;\n@group(0) @binding(4) var<uniform> sim: _vgsl_8c75b133__SimParams;\n\nfn _vgsl_be82bec0__cmul(a: vec2f, b: vec2f) -> vec2f {\n  return vec2f(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);\n}\n\nfn _vgsl_be82bec0__cexp(theta: f32) -> vec2f {\n  return vec2f(cos(theta), sin(theta));\n}\n\n@compute @workgroup_size(8, 8)\nfn update(@builtin(global_invocation_id) gid: vec3u) {\n  let x = gid.x;\n  let z = gid.y;\n  if (x >= _vgsl_8c75b133__N || z >= _vgsl_8c75b133__N) { return; }\n  let idx = z * _vgsl_8c75b133__N + x;\n\n  let nx = f32(i32(x) - i32(_vgsl_8c75b133__N) / 2);\n  let nz = f32(i32(z) - i32(_vgsl_8c75b133__N) / 2);\n  let k = _vgsl_8c75b133__TWO_PI * vec2f(nx, nz) / sim.patchSize;\n  let kmag = length(k);\n\n  let pair = h0[idx];\n  let ex = pair.xy;\n  let emk = pair.zw;\n\n  // Horvath (2015), equations 7 and 8. Keep the deep-water arithmetic unchanged.\n  var w = sqrt(_vgsl_8c75b133__GRAVITY * kmag);\n  // tanh(10) rounds to 1 in f32. Beyond it some adapters lose the short waves.\n  let kh = kmag * sim.depth;\n  if (sim.depth > 0.0 && kh < 10.0) {\n    w = sqrt(_vgsl_8c75b133__GRAVITY * kmag * tanh(kh));\n  }\n  let e = _vgsl_be82bec0__cexp(w * sim.time);\n  let ec = vec2f(e.x, -e.y);\n  let htilde = _vgsl_be82bec0__cmul(ex, e) + _vgsl_be82bec0__cmul(emk, ec);\n\n  specY[idx] = htilde;\n\n  let khat = select(vec2f(0.0), k / kmag, kmag > 1e-6);\n  let nih = vec2f(htilde.y, -htilde.x);\n  specX[idx] = nih * khat.x;\n  specZ[idx] = nih * khat.y;\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\fft-ocean\\passes\\params.wgsl\nconst _vgsl_8c75b133__TWO_PI: f32 = 6.28318530718;\n const _vgsl_8c75b133__N: u32 = 256u;\n \n const _vgsl_8c75b133__GRAVITY: f32 = 9.81;\n\n struct _vgsl_8c75b133__SimParams {\n  windDir: vec2f,\n  windSpeed: f32,\n  amplitude: f32,\n  patchSize: f32,\n  time: f32,\n  // Wave numbers kept by the initial spectrum, rad/m: a cell keeps its energy when\n  // band.x <= |k| < band.y. Default (0, 1e30): every cell.\n  band: vec2f,\n  // `l` of the small-wave factor exp(-|k|^2 l^2), metres. Negative (TypeScript sends -1 while the\n  // option was never given): use patchSize / 2000, as the example does.\n  smallWaveCutoff: f32,\n  // Added to the hash input as seed * 0x9e3779b9 (wrapping). 0 gives the example's random numbers.\n  seed: u32,\n  depth: f32, // metres; zero selects deep water\n}\n",
	reflection: {
		bindings: [
			{
				group: 0,
				binding: 0,
				name: "h0",
				mangledName: "h0",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				kind: "buffer",
				addressSpace: "storage",
				access: "read",
				layout: {
					name: "h0",
					mangledName: "h0",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "array",
						element: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					align: 16,
					stride: 16,
					element: {
						name: "h0[]",
						mangledName: "h0[]",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					},
					runtimeSized: !0
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "read-only-storage",
						hasDynamicOffset: !1
					}
				}
			},
			{
				group: 0,
				binding: 1,
				name: "specX",
				mangledName: "specX",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				kind: "buffer",
				addressSpace: "storage",
				access: "read_write",
				layout: {
					name: "specX",
					mangledName: "specX",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "array",
						element: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					align: 8,
					stride: 8,
					element: {
						name: "specX[]",
						mangledName: "specX[]",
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
					},
					runtimeSized: !0
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "storage",
						hasDynamicOffset: !1
					}
				}
			},
			{
				group: 0,
				binding: 2,
				name: "specY",
				mangledName: "specY",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				kind: "buffer",
				addressSpace: "storage",
				access: "read_write",
				layout: {
					name: "specY",
					mangledName: "specY",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "array",
						element: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					align: 8,
					stride: 8,
					element: {
						name: "specY[]",
						mangledName: "specY[]",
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
					},
					runtimeSized: !0
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "storage",
						hasDynamicOffset: !1
					}
				}
			},
			{
				group: 0,
				binding: 3,
				name: "specZ",
				mangledName: "specZ",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				kind: "buffer",
				addressSpace: "storage",
				access: "read_write",
				layout: {
					name: "specZ",
					mangledName: "specZ",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "array",
						element: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					align: 8,
					stride: 8,
					element: {
						name: "specZ[]",
						mangledName: "specZ[]",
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
					},
					runtimeSized: !0
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "storage",
						hasDynamicOffset: !1
					}
				}
			},
			{
				group: 0,
				binding: 4,
				name: "sim",
				mangledName: "sim",
				type: {
					kind: "identifier",
					name: "_vgsl_8c75b133__SimParams",
					mangledName: "_vgsl_dc923882___vgsl_8c75b133__SimParams"
				},
				kind: "buffer",
				addressSpace: "uniform",
				struct: {
					name: "_vgsl_8c75b133__SimParams",
					mangledName: "_vgsl_dc923882___vgsl_8c75b133__SimParams",
					members: [
						{
							name: "windDir",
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
							name: "windSpeed",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "amplitude",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "patchSize",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "time",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "band",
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
							name: "smallWaveCutoff",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "seed",
							type: {
								kind: "scalar",
								name: "u32"
							}
						},
						{
							name: "depth",
							type: {
								kind: "scalar",
								name: "f32"
							}
						}
					]
				},
				layout: {
					name: "sim",
					mangledName: "sim",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "identifier",
						name: "_vgsl_8c75b133__SimParams",
						mangledName: "_vgsl_dc923882___vgsl_8c75b133__SimParams"
					},
					align: 8,
					size: 48,
					members: [
						{
							name: "windDir",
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
								name: "windDir",
								mangledName: "windDir",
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
							name: "windSpeed",
							offset: 8,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "windSpeed",
								mangledName: "windSpeed",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "amplitude",
							offset: 12,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "amplitude",
								mangledName: "amplitude",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "patchSize",
							offset: 16,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "patchSize",
								mangledName: "patchSize",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "time",
							offset: 20,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "time",
								mangledName: "time",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "band",
							offset: 24,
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
								name: "band",
								mangledName: "band",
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
							name: "smallWaveCutoff",
							offset: 32,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "smallWaveCutoff",
								mangledName: "smallWaveCutoff",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "seed",
							offset: 36,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "u32"
							},
							layout: {
								name: "seed",
								mangledName: "seed",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "u32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "depth",
							offset: 40,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "depth",
								mangledName: "depth",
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
						minBindingSize: 48
					}
				}
			}
		],
		entryPoints: [{
			name: "update",
			mangledName: "update",
			stage: "compute",
			workgroupSize: [
				8,
				8,
				1
			],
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
				},
				{
					group: 0,
					binding: 3
				},
				{
					group: 0,
					binding: 4
				}
			],
			samplingPairs: []
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [{
			name: "_vgsl_8c75b133__SimParams",
			mangledName: "_vgsl_dc923882___vgsl_8c75b133__SimParams",
			members: [
				{
					name: "windDir",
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
					name: "windSpeed",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "amplitude",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "patchSize",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "time",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "band",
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
					name: "smallWaveCutoff",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "seed",
					type: {
						kind: "scalar",
						name: "u32"
					}
				},
				{
					name: "depth",
					type: {
						kind: "scalar",
						name: "f32"
					}
				}
			]
		}],
		hostShareableLayouts: [
			{
				name: "h0",
				mangledName: "h0",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				align: 16,
				stride: 16,
				element: {
					name: "h0[]",
					mangledName: "h0[]",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					align: 16,
					size: 16
				},
				runtimeSized: !0
			},
			{
				name: "specX",
				mangledName: "specX",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				align: 8,
				stride: 8,
				element: {
					name: "specX[]",
					mangledName: "specX[]",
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
				},
				runtimeSized: !0
			},
			{
				name: "specY",
				mangledName: "specY",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				align: 8,
				stride: 8,
				element: {
					name: "specY[]",
					mangledName: "specY[]",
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
				},
				runtimeSized: !0
			},
			{
				name: "specZ",
				mangledName: "specZ",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				align: 8,
				stride: 8,
				element: {
					name: "specZ[]",
					mangledName: "specZ[]",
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
				},
				runtimeSized: !0
			},
			{
				name: "sim",
				mangledName: "sim",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "identifier",
					name: "_vgsl_8c75b133__SimParams",
					mangledName: "_vgsl_dc923882___vgsl_8c75b133__SimParams"
				},
				align: 8,
				size: 48,
				members: [
					{
						name: "windDir",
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
							name: "windDir",
							mangledName: "windDir",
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
						name: "windSpeed",
						offset: 8,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "windSpeed",
							mangledName: "windSpeed",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "amplitude",
						offset: 12,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "amplitude",
							mangledName: "amplitude",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "patchSize",
						offset: 16,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "patchSize",
							mangledName: "patchSize",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "time",
						offset: 20,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "time",
							mangledName: "time",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "band",
						offset: 24,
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
							name: "band",
							mangledName: "band",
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
						name: "smallWaveCutoff",
						offset: 32,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "smallWaveCutoff",
							mangledName: "smallWaveCutoff",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "seed",
						offset: 36,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "u32"
						},
						layout: {
							name: "seed",
							mangledName: "seed",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "u32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "depth",
						offset: 40,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "depth",
							mangledName: "depth",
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
			}
		]
	},
	sourceChecksum: "fnv1a64-utf16le-v1:828b82c2f08a19ed",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: []
}), fv = 18 * Math.PI / 180, pv = [0, 1e400], mv = 524288, hv = 1048576, gv = /* @__PURE__ */ new WeakMap();
function _v(e = 1e400) {
	if (e === 1e400) return e;
	if (typeof e != "number" || !(Math.fround(e) > 0) || !Number.isFinite(Math.fround(e))) throw RangeError("fft-ocean: depth must be positive in f32 metres or Infinity.");
	return e;
}
var ey = /* @__PURE__ */ new WeakMap();
async function ty(e, t = {}) {
	let n = t.initialSpectrum;
	if (n !== void 0 && n?.size !== hv) throw RangeError(`fft-ocean: initialSpectrum must hold exactly ${hv} bytes.`);
	let r = _v(t.depth), i = py(t.windDirection ?? [Math.cos(fv), Math.sin(fv)]), a = t.windSpeed ?? 24, o = t.amplitude ?? 4, s = t.patchSize ?? 265, c = t.band === void 0 ? pv : hy(t.band), l = t.smallWaveCutoff, u = t.seed ?? 0;
	my("windSpeed", a), e2("amplitude", o), my("patchSize", s), l !== void 0 && gy(l), _y(u);
	let d = [], f = [], p = [], m = [], h = (e, t) => (e.push(t), t), g = (t) => h(d, l0(e, t, "read-write")), _ = () => function(e) {
		for (let t of e.kernels) t.dispose();
		for (let t of e.effects) t.dispose();
		for (let t of e.buffers) t.destroy?.();
		for (let t of e.targets) {
			let e = t;
			if (e.destroy) e.destroy();
			else for (let e of t.colors) e.destroy();
		}
	}({
		buffers: d,
		kernels: f,
		effects: p,
		targets: m
	}), v = op(e, {
		minFilter: "linear",
		magFilter: "linear",
		addressModeU: "repeat",
		addressModeV: "repeat"
	}), y, b, x, S, ee, C;
	try {
		let t = n ?? g(hv), r = g(mv), i = g(mv), a = g(mv), o = g(mv), s = g(mv), c = g(mv), l = g(hv);
		n || (b = h(f, g_(e, lv, {
			label: "fft-ocean-init",
			set: {
				h0: t,
				sim: T(0)
			}
		}))), y = h(f, g_(e, dv, {
			label: "fft-ocean-update",
			set: {
				h0: t,
				specX: r,
				specY: i,
				specZ: a,
				sim: T(0)
			}
		})), x = h(f, g_(e, sv, {
			label: "fft-ocean-rows",
			set: {
				inX: r,
				inY: i,
				inZ: a,
				outX: o,
				outY: s,
				outZ: c
			}
		})), S = h(f, g_(e, av, {
			label: "fft-ocean-columns",
			set: {
				inX: o,
				inY: s,
				inZ: c,
				disp: l
			}
		})), C = h(m, s0(e, {
			size: [256, 256],
			format: "rgba16float",
			label: "fft-ocean-field"
		})), ee = h(p, u_(e, rv, {
			label: "fft-ocean-bake",
			set: { disp: l }
		})), await Promise.all(f.map((e) => e.compile()));
	} catch (e) {
		try {
			_();
		} catch {}
		throw e;
	}
	let w = !0, te = !1;
	function T(e) {
		return {
			windDir: [0 - i[0], 0 - i[1]],
			windSpeed: a,
			amplitude: o,
			patchSize: s,
			time: e,
			depth: r === 1e400 ? 0 : r,
			band: [c[0], Number.isFinite(c[1]) ? c[1] : 1e30],
			smallWaveCutoff: l ?? -1,
			seed: u
		};
	}
	function ne(e) {
		if (te) throw Error(`fft-ocean: ${e} called after dispose().`);
	}
	function re() {
		return JSON.stringify([
			i,
			a,
			o,
			s,
			String(c[0]),
			String(c[1]),
			String(l)
		]);
	}
	let ie = {
		options: () => {
			if (n) throw Error("fft-ocean: slope variance unavailable with initialSpectrum.");
			return {
				windDirection: i,
				windSpeed: a,
				amplitude: o,
				patchSize: s,
				band: c,
				smallWaveCutoff: l
			};
		},
		cached: void 0
	}, ae = {
		encode(e, t) {
			if (ne("encode"), !Number.isFinite(t)) throw Error(`fft-ocean: time must be a finite number of seconds, got ${t}.`);
			let n = w ? b : void 0;
			n && n.set({ sim: T(0) }), y.set({ sim: T(t) }), e.computePass({ label: "fft-ocean" }, (e) => {
				n && e.dispatch(n, 32, 32), e.dispatch(y, 32, 32), e.dispatch(x, 256, 1), e.dispatch(S, 256, 1);
			}), e.pass(C, ee), w = !1;
		},
		set(e) {
			ne("set");
			let t = e.windDirection === void 0 ? void 0 : py(e.windDirection);
			e.windSpeed !== void 0 && my("windSpeed", e.windSpeed), e.amplitude !== void 0 && e2("amplitude", e.amplitude), e.patchSize !== void 0 && my("patchSize", e.patchSize);
			let n = e.band === void 0 ? void 0 : hy(e.band);
			e.smallWaveCutoff !== void 0 && gy(e.smallWaveCutoff), e.seed !== void 0 && _y(e.seed);
			let d = e.depth === void 0 ? r : _v(e.depth), f = re(), p = d !== r;
			if (r = d, t && (t[0] !== i[0] || t[1] !== i[1]) && (i = t, w = !0, p = !0), e.windSpeed !== void 0 && e.windSpeed !== a && (a = e.windSpeed, w = !0, p = !0), e.amplitude !== void 0 && e.amplitude !== o && (o = e.amplitude, w = !0, p = !0), e.patchSize !== void 0 && e.patchSize !== s && (s = e.patchSize, w = !0, p = !0), n && (n[0] !== c[0] || n[1] !== c[1]) && (c = n, w = !0, p = !0), e.smallWaveCutoff !== void 0 && e.smallWaveCutoff !== l && (l = e.smallWaveCutoff, w = !0, p = !0), e.seed !== void 0 && e.seed !== u && (u = e.seed, w = !0, p = !0), re() !== f && (ie.cached = void 0), p) for (let e of ey.get(ae) ?? []) e();
		},
		dispose() {
			te || (te = !0, _());
		},
		get texture() {
			return ne("texture"), C;
		},
		sampler: v,
		get patchSize() {
			return s;
		},
		resolution: 256
	};
	return ey.set(ae, /* @__PURE__ */ new Set()), gv.set(ae, ie), ae;
}
var ny = [
	265,
	43,
	7
], ry = [
	1,
	1,
	0
];
function iy(e, t, n) {
	let r = [
		0,
		13 * Math.PI / e[1],
		13 * Math.PI / e[2],
		1e400
	];
	return e.map((e, i) => ({
		patchSize: e,
		amplitude: t * (265 / e) ** 2,
		band: [r[i], r[i + 1]],
		smallWaveCutoff: n
	}));
}
async function ay(e, t = {}) {
	let n = dy(t.patchSizes ?? ny), r = t.windSpeed ?? 24, i = t.amplitude ?? 4, a = i;
	my("windSpeed", r), e2("amplitude", i), t.windDirection !== void 0 && py(t.windDirection);
	let o = t.smallWaveCutoff;
	o !== void 0 && gy(o);
	let s = o ?? n[2] / 400, c = iy(n, i, s);
	fy(c);
	let l = await Promise.allSettled(c.map((n, i) => ty(e, {
		...n,
		windSpeed: r,
		seed: i,
		...t.windDirection === void 0 ? {} : { windDirection: t.windDirection }
	}))), u = l.flatMap((e) => e.status === "fulfilled" ? [e.value] : []), d = l.find((e) => e.status === "rejected");
	if (d) {
		for (let e of u) try {
			e.dispose();
		} catch {}
		throw d.reason;
	}
	let f = u, p = !1;
	function m(e) {
		if (p) throw Error(`fft-ocean: ${e} called after dispose().`);
	}
	return {
		encode(e, t) {
			if (m("encode"), !Number.isFinite(t)) throw Error(`fft-ocean: time must be a finite number of seconds, got ${t}.`);
			for (let n of f) n.encode(e, t);
		},
		set(e) {
			m("set");
			let t = e.patchSizes === void 0 ? void 0 : dy(e.patchSizes);
			e.windDirection !== void 0 && py(e.windDirection), e.windSpeed !== void 0 && my("windSpeed", e.windSpeed), e.amplitude !== void 0 && e2("amplitude", e.amplitude), e.smallWaveCutoff !== void 0 && gy(e.smallWaveCutoff);
			let r = t ?? n, i = e.amplitude ?? a, s = e.smallWaveCutoff ?? o, c = iy(r, i, s ?? r[2] / 400);
			fy(c);
			let l = t !== void 0;
			f.forEach((t, n) => {
				let r = {};
				e.windDirection !== void 0 && (r.windDirection = e.windDirection), e.windSpeed !== void 0 && (r.windSpeed = e.windSpeed), (e.amplitude !== void 0 || l) && (r.amplitude = c[n].amplitude), l && (r.patchSize = c[n].patchSize, r.band = c[n].band), (e.smallWaveCutoff !== void 0 || l && o === void 0) && (r.smallWaveCutoff = c[n].smallWaveCutoff), t.set(r);
			}), n = r, a = i, o = s;
		},
		dispose() {
			if (!p) {
				p = !0;
				for (let e of f) e.dispose();
			}
		},
		cascades: f,
		sampler: f[0].sampler,
		get patchSizes() {
			return n;
		}
	};
}
function oy(e, t = {}) {
	let n = t.weights ?? ry;
	if (!Array.isArray(n) || n.length !== 3 || n.some((e) => typeof e != "number" || !Number.isFinite(e) || e < 0)) throw RangeError(`fft-ocean: weights must be three finite numbers of at least 0, got ${JSON.stringify(n)}.`);
	return {
		patchSizes: [...e.patchSizes],
		heightScale: t.height ?? 34,
		weights: [
			n[0],
			n[1],
			n[2]
		],
		choppyScale: t.choppy ?? 14
	};
}
function sy(e, t, n, r, i, a, o) {
	let s = e * e + t * t, c = Math.sqrt(s);
	if (c < 1e-4 || !(c >= a[0] && c < a[1])) return 0;
	let l = e / c * n[0] + t / c * n[1], u = r * r / 9.81, d = i * Math.exp(-1 / (s * u * u)) / (s * s) * l * l * Math.exp(-s * o * o);
	return l < 0 ? d * .07 : d;
}
function cy(e) {
	let t = e.height ?? 34;
	if (typeof t != "number" || !Number.isFinite(t)) throw RangeError(`fft-ocean: height must be a finite number, got ${String(t)}.`);
	return t;
}
function ly(e, t = {}) {
	let n = function(e) {
		let t = typeof e == "object" && e ? gv.get(e) : void 0;
		if (!t) throw TypeError("fft-ocean: fftOceanSlopeVariance needs an object made by createFftOcean.");
		return t;
	}(e), r = cy(t);
	return r * r * function(e) {
		if (e.cached !== void 0) return e.cached;
		let { windDirection: t, windSpeed: n, amplitude: r, patchSize: i, band: a, smallWaveCutoff: o } = e.options(), s = [0 - t[0], 0 - t[1]], c = o ?? i / 2e3, l = 0;
		for (let e = 0; e < 256; e++) for (let t = 0; t < 256; t++) {
			let o = 2 * Math.PI * (t - 128) / i, u = 2 * Math.PI * (e - 128) / i, d = sy(o, u, s, n, r, a, c) + sy(-o, -u, s, n, r, a, c);
			l += .5 * (o * o + u * u) * d;
		}
		return e.cached = l / 256 ** 4, e.cached;
	}(n);
}
function uy(e, t = {}) {
	let n = typeof e == "object" && e ? e.cascades : void 0;
	if (!Array.isArray(n) || n.length !== 3) throw TypeError("fft-ocean: fftOceanSlopeVariance needs an object made by createFftOcean.");
	let r = cy(t);
	return [
		ly(n[0], { height: r }),
		ly(n[1], { height: r }),
		ly(n[2], { height: r })
	];
}
function dy(e) {
	let t = (t) => {
		throw RangeError(`fft-ocean: patchSizes ${t}, got ${JSON.stringify(e)}.`);
	};
	if (!Array.isArray(e) || e.length !== 3) return t("must be exactly three numbers");
	if (e.some((e) => typeof e != "number" || !Number.isFinite(e) || e <= 0)) return t("must be finite numbers above 0");
	for (let n of [0, 1]) {
		let r = e[n] / e[n + 1];
		if (!(r > 1)) return t("must be strictly decreasing, largest first");
		if (r < 2 || r > 9) return t("must have a ratio from 2 to 9 between neighbours");
	}
	return [
		e[0],
		e[1],
		e[2]
	];
}
function fy(e) {
	if (e.some((e) => !Number.isFinite(e.amplitude))) throw RangeError("fft-ocean: amplitude is too large for the smallest patch size: a field's amplitude is not finite.");
}
new Uint8Array(new Uint16Array([1]).buffer)[0];
function py(e) {
	let t = Math.hypot(e[0], e[1]);
	if (!Number.isFinite(t) || t === 0) throw Error(`fft-ocean: windDirection must be two finite numbers that are not both 0, got [${e[0]}, ${e[1]}].`);
	return [e[0] / t, e[1] / t];
}
function my(e, t) {
	if (!Number.isFinite(t) || t <= 0) throw Error(`fft-ocean: ${e} must be a finite number above 0, got ${t}.`);
}
function hy(e) {
	let [t, n] = Array.isArray(e) ? e : [NaN, NaN];
	if (typeof t != "number" || typeof n != "number" || !Number.isFinite(t) || !(t >= 0) || !(t < n)) throw RangeError(`fft-ocean: band must be [kMin, kMax] with 0 <= kMin < kMax and kMin finite, got [${String(t)}, ${String(n)}].`);
	return [t, n];
}
function gy(e) {
	if (typeof e != "number" || !Number.isFinite(e) || e < 0) throw RangeError(`fft-ocean: smallWaveCutoff must be a finite number of metres of at least 0, got ${String(e)}.`);
}
function _y(e) {
	if (!Number.isInteger(e) || e < 0 || e > 0xffffffff) throw RangeError(`fft-ocean: seed must be an integer from 0 to 4294967295, got ${String(e)}.`);
}
function e2(e, t) {
	if (!Number.isFinite(t) || t < 0) throw Error(`fft-ocean: ${e} must be a finite number of at least 0, got ${t}.`);
}
// realistic-ocean/jacobian-foam/passes/accumulate.wgsl
var t2 = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(t2), e), n2 = /* @__PURE__ */ t2({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\jacobian-foam\\passes\\accumulate.wgsl\n// Entry shader of the one jacobian-foam pass (fullscreen effect over the size x size rg16float map).\n// For each texel: Jacobian of the displacement at the texel's rest position, coverage of this\n// instant, fade of the previous map, max of the two, packed into (r, g).\n         \n\nstruct _vgsl_7921f2b5__JacobianFoamAccumulate {\n  // Multiplier of the displacement texture to metres; only x and z are used (fft-ocean: -choppy, height, -choppy).\n  scale: vec3f,\n  // Side of the repeating patch, in metres.\n  patchSize: f32,\n  // Jacobian below which foam starts.\n  threshold: f32,\n  // Width of the ramp from 0 to full coverage, in Jacobian units; > 0.\n  softness: f32,\n  // Seconds for the foam to fall to 1/e; > 0.\n  lifetime: f32,\n  // Seconds since the previous pass; >= 0.\n  deltaSeconds: f32,\n  // Non-zero: the previous map is treated as 0 (first pass after reset()).\n  discardPrevious: u32,\n}\n\n@group(0) @binding(0) var<uniform> params: _vgsl_7921f2b5__JacobianFoamAccumulate;\n// rgb = unscaled displacement of the patch; square; filterable.\n@group(0) @binding(1) var displacement: texture_2d<f32>;\n// Linear, repeat in both directions.\n@group(0) @binding(2) var displacementSampler: sampler;\n// The map written by the previous pass (same size as the target), read with textureLoad.\n@group(0) @binding(3) var previous: texture_2d<f32>;\n\n@fragment\nfn fs_main(@builtin(position) position: vec4f) -> @location(0) vec4f {\n  let size = f32(textureDimensions(previous).x);\n  // Texel (i, j) centre: position.xy = (i + 0.5, j + 0.5), rest position in metres.\n  let p = position.xy * params.patchSize / size;\n  let texelMetres = params.patchSize / f32(textureDimensions(displacement).x);\n  let jacobian = _vgsl_cce6b003__jacobianFoamJacobian(displacement, displacementSampler, params.scale, params.patchSize, texelMetres, p);\n  let coverage = _vgsl_cce6b003__jacobianFoamCoverage(jacobian, params.threshold, params.softness);\n  var before = 0.0;\n  if (params.discardPrevious == 0u) {\n    before = _vgsl_cce6b003__jacobianFoamUnpack(textureLoad(previous, vec2i(position.xy), 0).rg);\n  }\n  let foam = _vgsl_cce6b003__jacobianFoamFade(before, coverage, params.deltaSeconds, params.lifetime);\n  return vec4f(_vgsl_cce6b003__jacobianFoamPack(foam), 0.0, 1.0);\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\jacobian-foam\\jacobian-foam.wgsl\n// Jacobian foam: where waves break, and a trail that fades for a few seconds afterwards.\n// Pure primitive module: structs and functions only; the entry shader declares the textures, samplers and uniforms.\n//\n// Where foam appears: J. Tessendorf, \"Simulating Ocean Water\", SIGGRAPH course notes 2001/2004,\n// section 4.6 \"Choppy waves\" (https://jtessen.people.clemson.edu/reports/papers_files/coursenotes2004.pdf):\n// the horizontal displacement folds the surface where the Jacobian determinant of x -> x + D(x)\n// falls below zero. A threshold above zero starts the foam before the fold.\n// How long it stays: this item's own design (an exponential fade kept in a texture), not a paper.\n//\n// Conventions: world y up, metres. Rest position p = (x, z); the patch covers `patchSize` metres\n// and repeats; uv = p / patchSize. The displacement texture holds the unscaled displacement in\n// rgb; `scale` multiplies it to metres, and the scaled horizontal displacement is\n// D = (scale.x * r, scale.z * b): D.x along world x (texture u), D.z along world z (texture v).\n// For fft-ocean pass scale = (-choppy, height, -choppy), the signs fftOceanDisplacement applies.\n//\n// The foam map is rg16float. A foam value f in 0..1 is stored as r = floor(f * 1024 + 0.5) / 1024\n// (a multiple of 1/1024, exact in a half float) and g = f - r (|g| <= 1/2048), so a slow fade does\n// not stall on half-float rounding. The foam is r + g, before and after linear filtering.\n\n// D(p): the scaled horizontal displacement at rest position p (metres), level 0, through `samp`\n// (linear, repeat). Returns (D.x, D.z).\nfn _vgsl_cce6b003__jacobianFoamHorizontal(field: texture_2d<f32>, samp: sampler, scale: vec3f, patchSize: f32, p: vec2f) -> vec2f {\n  let t = textureSampleLevel(field, samp, p / patchSize, 0.0);\n  return vec2f(scale.x * t.r, scale.z * t.b);\n}\n\n// Jacobian determinant of the horizontal map x -> x + D(x) at rest position p, by central\n// differences d = texelMetres apart (texelMetres = patchSize / displacement width):\n//   dDa/dx = (D(p + (d, 0)).a - D(p - (d, 0)).a) / (2 d),  dDa/dz = (D(p + (0, d)).a - D(p - (0, d)).a) / (2 d)\n//   J = (1 + dDx/dx) (1 + dDz/dz) - (dDx/dz) (dDz/dx)\n// 1 on a flat sea, below 1 where the surface is compressed, at or below 0 where it folds.\n// Uses textureSampleLevel, so it is valid in a vertex shader and in non-uniform control flow.\n fn _vgsl_cce6b003__jacobianFoamJacobian(\n  field: texture_2d<f32>, samp: sampler, scale: vec3f,\n  patchSize: f32, texelMetres: f32, p: vec2f) -> f32 {\n  let d = texelMetres;\n  let xPlus = _vgsl_cce6b003__jacobianFoamHorizontal(field, samp, scale, patchSize, p + vec2f(d, 0.0));\n  let xMinus = _vgsl_cce6b003__jacobianFoamHorizontal(field, samp, scale, patchSize, p - vec2f(d, 0.0));\n  let zPlus = _vgsl_cce6b003__jacobianFoamHorizontal(field, samp, scale, patchSize, p + vec2f(0.0, d));\n  let zMinus = _vgsl_cce6b003__jacobianFoamHorizontal(field, samp, scale, patchSize, p - vec2f(0.0, d));\n  let dx = (xPlus - xMinus) / (2.0 * d); // (dDx/dx, dDz/dx)\n  let dz = (zPlus - zMinus) / (2.0 * d); // (dDx/dz, dDz/dz)\n  return (1.0 + dx.x) * (1.0 + dz.y) - dz.x * dx.y;\n}\n\n// Foam of this instant: 0 for J >= threshold, 1 for J <= threshold - softness, linear between.\n// softness must be > 0.\n fn _vgsl_cce6b003__jacobianFoamCoverage(jacobian: f32, threshold: f32, softness: f32) -> f32 {\n  return saturate((threshold - jacobian) / softness);\n}\n\n// One step of the trail: the previous foam decays by exp(-deltaSeconds / lifetime) (to 1/e after\n// `lifetime` seconds) and never drops below this instant's coverage. deltaSeconds 0 keeps it.\n fn _vgsl_cce6b003__jacobianFoamFade(previous: f32, coverage: f32, deltaSeconds: f32, lifetime: f32) -> f32 {\n  return max(coverage, previous * exp(-deltaSeconds / lifetime));\n}\n\n// (r, g) to store in the rg16float map: r a multiple of 1/1024, g = foam - r.\n fn _vgsl_cce6b003__jacobianFoamPack(foam: f32) -> vec2f {\n  let r = floor(foam * 1024.0 + 0.5) / 1024.0;\n  return vec2f(r, foam - r);\n}\n\n// The foam value of a texel (or of a filtered sample) of the map: r + g.\n fn _vgsl_cce6b003__jacobianFoamUnpack(texel: vec2f) -> f32 {\n  return texel.x + texel.y;\n}\n\n// The foam amount, 0..1, at rest position p (metres): the same p given to fftOceanSample, not the\n// displaced world position. `samp` must filter linearly and repeat (the item's `sampler`).\n// Uses textureSampleLevel, so it is valid in a vertex shader and in non-uniform control flow.\n \n\n// --- Lace: the density drawn as foam --------------------------------------------------------------\n//\n// This item's own design, tuned by eye in the realistic-ocean example, not a paper's model. The cell\n// noise is S. Worley, \"A Cellular Texture Basis Function\", SIGGRAPH 1996.\n\n// How the density is worn into lace. Fill it with `jacobianFoamLaceUniform` (32 bytes).\n \n\n// Integer hash (pcg-style): identical on every GPU.\n\n\n// Two values in 0..1 for the integer cell c.\n\n\n// Value noise, 0..1, smooth between integer lattice points.\n\n\n// Distances to the nearest and second-nearest feature point of a jittered grid (Worley 1996):\n// 9 hashes.\n\n\n// Visible foam, 0..1, from the density (0..1) `jacobianFoamSample` returns at rest position p (metres,\n// the same p). The density erodes a lacy structure of cells and threads, so thin old foam keeps only\n// threads and fresh dense foam is solid with holes. `footprint` is the metres of water one pixel\n// covers; let it grow at grazing angles, e.g. sqrt(sqrt(pixel area) * long axis), so a pixel row that\n// squeezes the cells counts as large. Once it covers a good part of a cell the structure fades to a\n// lace of cells four times larger, then to its mean, so threads never shrink to single pixels.\n// Cost: 3 cell lookups and 4 value-noise lookups near the camera, one more cell lookup far away.\n \n",
	reflection: {
		bindings: [
			{
				group: 0,
				binding: 0,
				name: "params",
				mangledName: "params",
				type: {
					kind: "identifier",
					name: "_vgsl_7921f2b5__JacobianFoamAccumulate",
					mangledName: "_vgsl_3f9fa95e___vgsl_7921f2b5__JacobianFoamAccumulate"
				},
				kind: "buffer",
				addressSpace: "uniform",
				struct: {
					name: "_vgsl_7921f2b5__JacobianFoamAccumulate",
					mangledName: "_vgsl_3f9fa95e___vgsl_7921f2b5__JacobianFoamAccumulate",
					members: [
						{
							name: "scale",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "patchSize",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "threshold",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "softness",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "lifetime",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "deltaSeconds",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "discardPrevious",
							type: {
								kind: "scalar",
								name: "u32"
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
						name: "_vgsl_7921f2b5__JacobianFoamAccumulate",
						mangledName: "_vgsl_3f9fa95e___vgsl_7921f2b5__JacobianFoamAccumulate"
					},
					align: 16,
					size: 48,
					members: [
						{
							name: "scale",
							offset: 0,
							align: 16,
							size: 12,
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "scale",
								mangledName: "scale",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 3,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 12
							}
						},
						{
							name: "patchSize",
							offset: 12,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "patchSize",
								mangledName: "patchSize",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "threshold",
							offset: 16,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "threshold",
								mangledName: "threshold",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "softness",
							offset: 20,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "softness",
								mangledName: "softness",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "lifetime",
							offset: 24,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "lifetime",
								mangledName: "lifetime",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "deltaSeconds",
							offset: 28,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "deltaSeconds",
								mangledName: "deltaSeconds",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "discardPrevious",
							offset: 32,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "u32"
							},
							layout: {
								name: "discardPrevious",
								mangledName: "discardPrevious",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "u32"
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
						minBindingSize: 48
					}
				}
			},
			{
				group: 0,
				binding: 1,
				name: "displacement",
				mangledName: "displacement",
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
				name: "displacementSampler",
				mangledName: "displacementSampler",
				type: {
					kind: "sampler",
					comparison: !1
				},
				kind: "sampler",
				bindingLayout: {
					kind: "sampler",
					sampler: { type: "filtering" }
				}
			},
			{
				group: 0,
				binding: 3,
				name: "previous",
				mangledName: "previous",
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
				},
				{
					group: 0,
					binding: 3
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
			name: "_vgsl_7921f2b5__JacobianFoamAccumulate",
			mangledName: "_vgsl_3f9fa95e___vgsl_7921f2b5__JacobianFoamAccumulate",
			members: [
				{
					name: "scale",
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "patchSize",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "threshold",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "softness",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "lifetime",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "deltaSeconds",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "discardPrevious",
					type: {
						kind: "scalar",
						name: "u32"
					}
				}
			]
		}],
		hostShareableLayouts: [{
			name: "params",
			mangledName: "params",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "identifier",
				name: "_vgsl_7921f2b5__JacobianFoamAccumulate",
				mangledName: "_vgsl_3f9fa95e___vgsl_7921f2b5__JacobianFoamAccumulate"
			},
			align: 16,
			size: 48,
			members: [
				{
					name: "scale",
					offset: 0,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "scale",
						mangledName: "scale",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "patchSize",
					offset: 12,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "patchSize",
						mangledName: "patchSize",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "threshold",
					offset: 16,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "threshold",
						mangledName: "threshold",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "softness",
					offset: 20,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "softness",
						mangledName: "softness",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "lifetime",
					offset: 24,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "lifetime",
						mangledName: "lifetime",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "deltaSeconds",
					offset: 28,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "deltaSeconds",
						mangledName: "deltaSeconds",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "discardPrevious",
					offset: 32,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "u32"
					},
					layout: {
						name: "discardPrevious",
						mangledName: "discardPrevious",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "u32"
						},
						align: 4,
						size: 4
					}
				}
			]
		}]
	},
	sourceChecksum: "fnv1a64-utf16le-v1:7bfed2f9a2c4d25a",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [
		{
			name: "jacobianFoamJacobian",
			resolvedName: "_vgsl_cce6b003__jacobianFoamJacobian",
			parameterNames: [
				"field",
				"samp",
				"scale",
				"patchSize",
				"texelMetres",
				"p"
			]
		},
		{
			name: "jacobianFoamCoverage",
			resolvedName: "_vgsl_cce6b003__jacobianFoamCoverage",
			parameterNames: [
				"jacobian",
				"threshold",
				"softness"
			]
		},
		{
			name: "jacobianFoamFade",
			resolvedName: "_vgsl_cce6b003__jacobianFoamFade",
			parameterNames: [
				"previous",
				"coverage",
				"deltaSeconds",
				"lifetime"
			]
		},
		{
			name: "jacobianFoamPack",
			resolvedName: "_vgsl_cce6b003__jacobianFoamPack",
			parameterNames: ["foam"]
		},
		{
			name: "jacobianFoamUnpack",
			resolvedName: "_vgsl_cce6b003__jacobianFoamUnpack",
			parameterNames: ["texel"]
		}
	]
});
async function r2(e, t) {
	let n = t.size ?? 256;
	(function(e) {
		if (!Number.isInteger(e) || e < 16 || e > 2048) throw RangeError(`jacobian-foam: size must be an integer from 16 to 2048, got ${e}.`);
	})(n), c2(t.displacement);
	let r = t.displacement, i = t.patchSize;
	l2(i);
	let a = s2(t.scale), o = t.threshold ?? .9;
	u2(o);
	let s = t.softness ?? .325;
	d2(s);
	let c = t.lifetime ?? 4;
	f2(c);
	let l = op(e, {
		minFilter: "linear",
		magFilter: "linear",
		addressModeU: "repeat",
		addressModeV: "repeat"
	}), u = f0(e, n, n, {
		format: "rg16float",
		label: "jacobian-foam"
	}), d;
	try {
		await (d = u_(e, n2, {
			label: "jacobian-foam-accumulate",
			set: {
				params: h(0, !1),
				displacement: r,
				displacementSampler: l,
				previous: u.read
			}
		})).compile(u.write);
	} catch (e) {
		try {
			o2(d, u);
		} catch {}
		throw e;
	}
	let f = d, p = !1, m = !1;
	function h(e, t) {
		return {
			scale: [
				a[0],
				a[1],
				a[2]
			],
			patchSize: i,
			threshold: o,
			softness: s,
			lifetime: c,
			deltaSeconds: e,
			discardPrevious: +!!t
		};
	}
	function g(e) {
		if (m) throw Error(`jacobian-foam: ${e} called after the item was disposed.`);
	}
	return {
		encode(e, t) {
			if (g("encode"), typeof t != "number" || !Number.isFinite(t) || t < 0) throw RangeError(`jacobian-foam: deltaSeconds must be a finite number of seconds, 0 or more, got ${t}.`);
			c2(r), f.set({
				params: h(t, p),
				displacement: r,
				previous: u.read
			}), e.pass(u.write, f), u.swap(), p = !1;
		},
		set(e) {
			if (g("set"), "size" in e && e.size !== void 0 && e.size !== n) throw RangeError(`jacobian-foam: size cannot be changed after creation (it is ${n}).`);
			e.displacement !== void 0 && c2(e.displacement), e.patchSize !== void 0 && l2(e.patchSize);
			let t = e.scale === void 0 ? void 0 : s2(e.scale);
			e.threshold !== void 0 && u2(e.threshold), e.softness !== void 0 && d2(e.softness), e.lifetime !== void 0 && f2(e.lifetime), e.displacement !== void 0 && f.set({ displacement: e.displacement }), e.displacement !== void 0 && (r = e.displacement), e.patchSize !== void 0 && (i = e.patchSize), t !== void 0 && (a = t), e.threshold !== void 0 && (o = e.threshold), e.softness !== void 0 && (s = e.softness), e.lifetime !== void 0 && (c = e.lifetime);
		},
		reset() {
			g("reset"), p = !0;
		},
		dispose() {
			m || (m = !0, o2(f, u));
		},
		get texture() {
			return g("texture"), u.read;
		},
		sampler: l,
		get patchSize() {
			return i;
		},
		size: n
	};
}
var i2 = [Math.cos(Math.PI / 10), Math.sin(Math.PI / 10)];
function a2(e = {}) {
	let t = e.windDirection === void 0 ? i2 : e.windDirection, n = e.cellSize === void 0 ? .8 : e.cellSize, r = e.stretch === void 0 ? 1.8 : e.stretch, i = e.softness === void 0 ? .09 : e.softness;
	if (typeof t != "object" || !t || t.length !== 2 || typeof t[0] != "number" || typeof t[1] != "number" || !Number.isFinite(t[0]) || !Number.isFinite(t[1])) throw RangeError(`jacobian-foam: windDirection must be two finite numbers [x, z], got ${m2(t)}.`);
	let a = Math.hypot(t[0], t[1]);
	if (!(a > 0) || !Number.isFinite(a)) throw RangeError(`jacobian-foam: windDirection must not be zero, got ${m2(t)}.`);
	if (!p2(n) || n <= 0) throw RangeError(`jacobian-foam: cellSize must be a finite number of metres above 0, got ${n}.`);
	if (!p2(r) || r < 1) throw RangeError(`jacobian-foam: stretch must be a finite number of at least 1, got ${r}.`);
	if (!p2(i) || i <= 0) throw RangeError(`jacobian-foam: softness must be a finite number above 0, got ${i}.`);
	return {
		windDirection: [t[0] / a, t[1] / a],
		cellSize: n,
		stretch: r,
		softness: i,
		_pad0: 0,
		_pad1: 0,
		_pad2: 0
	};
}
function o2(e, t) {
	e?.dispose();
	for (let e of [t.read, t.write]) {
		let t = e;
		if (t.destroy) t.destroy();
		else for (let t of e.colors) t.destroy();
	}
}
function s2(e) {
	if (typeof e != "object" || !e || e.length !== 3 || !Array.from(e).every((e) => typeof e == "number" && Number.isFinite(e))) throw RangeError(`jacobian-foam: scale must be three finite numbers [sx, sy, sz], got ${m2(e)}.`);
	return [
		e[0],
		e[1],
		e[2]
	];
}
function c2(e) {
	let t = e?.size;
	if (!t || typeof t.length != "number" || t.length < 2) throw RangeError("jacobian-foam: displacement must be a texture or a target.");
	if (!Number.isInteger(t[0]) || t[0] < 1 || t[0] !== t[1]) throw RangeError(`jacobian-foam: displacement must be square, got ${t[0]} x ${t[1]}.`);
}
function l2(e) {
	if (!p2(e) || e <= 0) throw RangeError(`jacobian-foam: patchSize must be a finite number above 0, got ${e}.`);
}
function u2(e) {
	if (!p2(e)) throw RangeError(`jacobian-foam: threshold must be a finite number, got ${e}.`);
}
function d2(e) {
	if (!p2(e) || e <= 0) throw RangeError(`jacobian-foam: softness must be a finite number above 0, got ${e}.`);
}
function f2(e) {
	if (!p2(e) || e <= 0) throw RangeError(`jacobian-foam: lifetime must be a finite number of seconds above 0, got ${e}.`);
}
function p2(e) {
	return typeof e == "number" && Number.isFinite(e);
}
function m2(e) {
	try {
		return JSON.stringify(e) ?? String(e);
	} catch {
		return String(e);
	}
}
// realistic-ocean/microfacet-water/microfacet-water.ts
var h2 = Object.freeze({
	scatterColor: Object.freeze([
		.004,
		.016,
		.047
	]),
	roughness: .2,
	foamColor: Object.freeze([
		.85,
		.85,
		.85
	]),
	f0: .02,
	crestStrength: 2,
	crestHeight: 2
});
function g2(e, t) {
	if (typeof t != "number" || !Number.isFinite(t)) throw RangeError(`microfacetWaterUniform: ${e} must be a finite number, got ${String(t)}.`);
	return t;
}
function _2(e, t) {
	if (!Array.isArray(t) || t.length !== 3) throw RangeError(`microfacetWaterUniform: ${e} must be three numbers, got ${JSON.stringify(t)}.`);
	let n = t.map((t, n) => {
		let r = g2(`${e}[${n}]`, t);
		if (r < 0) throw RangeError(`microfacetWaterUniform: ${e}[${n}] must not be negative, got ${r}.`);
		return r;
	});
	return [
		n[0],
		n[1],
		n[2]
	];
}
function e4(e = {}) {
	let t = h2, n = _2("scatterColor", e.scatterColor ?? t.scatterColor), r = _2("foamColor", e.foamColor ?? t.foamColor), i = g2("roughness", e.roughness ?? t.roughness), a = g2("f0", e.f0 ?? t.f0), o = g2("crestStrength", e.crestStrength ?? t.crestStrength), s = g2("crestHeight", e.crestHeight ?? t.crestHeight);
	if (i < .08 || i > 1) throw RangeError(`microfacetWaterUniform: roughness must be between 0.08 and 1, got ${i}.`);
	if (a < 0 || a > 1) throw RangeError(`microfacetWaterUniform: f0 must be between 0 and 1, got ${a}.`);
	if (Math.fround(s) <= 0) throw RangeError(`microfacetWaterUniform: crestHeight must be above 0, got ${s}.`);
	if (o < 0) throw RangeError(`microfacetWaterUniform: crestStrength must not be negative, got ${o}.`);
	return {
		scatterColor: n,
		roughness: i,
		foamColor: r,
		f0: a,
		crestStrength: o,
		crestHeight: s,
		_pad0: 0,
		_pad1: 0
	};
}
// realistic-ocean/pyramid-bloom/passes/composite.wgsl
var t4 = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(t4), e), n4 = /* @__PURE__ */ t4({
	version: 2,
	wgsl: "// Entry shader of the final mix (fullscreen effect): output = mix(scene, bloom * scale, intensity).\n// `bloom` is level 0 (up[0], half the size of `scene`), sampled bilinearly; `scale` is 1 / levels,\n// which turns up[0] into the normalized bloom image. Alpha is taken from `scene`.\n\nstruct CompositeParams {\n  // Mix factor in [0, 1]; 0 returns `scene` unchanged.\n  intensity: f32,\n  // 1 / levels.\n  scale: f32,\n}\n\n@group(0) @binding(0) var scene: texture_2d<f32>;\n@group(0) @binding(1) var samp: sampler;\n@group(0) @binding(2) var<uniform> params: CompositeParams;\n@group(0) @binding(3) var bloom: texture_2d<f32>;\n\n@fragment\nfn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {\n  let base = textureSampleLevel(scene, samp, uv, 0.0);\n  let glow = textureSampleLevel(bloom, samp, uv, 0.0).rgb * params.scale;\n  return vec4f(mix(base.rgb, glow, params.intensity), base.a);\n}\n",
	reflection: {
		bindings: [
			{
				group: 0,
				binding: 0,
				name: "scene",
				mangledName: "scene",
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
				binding: 1,
				name: "samp",
				mangledName: "samp",
				type: {
					kind: "sampler",
					comparison: !1
				},
				kind: "sampler",
				bindingLayout: {
					kind: "sampler",
					sampler: { type: "filtering" }
				}
			},
			{
				group: 0,
				binding: 2,
				name: "params",
				mangledName: "params",
				type: {
					kind: "identifier",
					name: "CompositeParams",
					mangledName: "_vgsl_24b4c974__CompositeParams"
				},
				kind: "buffer",
				addressSpace: "uniform",
				struct: {
					name: "CompositeParams",
					mangledName: "_vgsl_24b4c974__CompositeParams",
					members: [{
						name: "intensity",
						type: {
							kind: "scalar",
							name: "f32"
						}
					}, {
						name: "scale",
						type: {
							kind: "scalar",
							name: "f32"
						}
					}]
				},
				layout: {
					name: "params",
					mangledName: "params",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "identifier",
						name: "CompositeParams",
						mangledName: "_vgsl_24b4c974__CompositeParams"
					},
					align: 4,
					size: 8,
					members: [{
						name: "intensity",
						offset: 0,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "intensity",
							mangledName: "intensity",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					}, {
						name: "scale",
						offset: 4,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "scale",
							mangledName: "scale",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					}]
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "uniform",
						hasDynamicOffset: !1,
						minBindingSize: 8
					}
				}
			},
			{
				group: 0,
				binding: 3,
				name: "bloom",
				mangledName: "bloom",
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
				},
				{
					group: 0,
					binding: 3
				}
			],
			samplingPairs: [{
				texture: {
					group: 0,
					binding: 0
				},
				sampler: {
					group: 0,
					binding: 1
				},
				mode: "filtering"
			}, {
				texture: {
					group: 0,
					binding: 3
				},
				sampler: {
					group: 0,
					binding: 1
				},
				mode: "filtering"
			}]
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [{
			name: "CompositeParams",
			mangledName: "_vgsl_24b4c974__CompositeParams",
			members: [{
				name: "intensity",
				type: {
					kind: "scalar",
					name: "f32"
				}
			}, {
				name: "scale",
				type: {
					kind: "scalar",
					name: "f32"
				}
			}]
		}],
		hostShareableLayouts: [{
			name: "params",
			mangledName: "params",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "identifier",
				name: "CompositeParams",
				mangledName: "_vgsl_24b4c974__CompositeParams"
			},
			align: 4,
			size: 8,
			members: [{
				name: "intensity",
				offset: 0,
				align: 4,
				size: 4,
				type: {
					kind: "scalar",
					name: "f32"
				},
				layout: {
					name: "intensity",
					mangledName: "intensity",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "scalar",
						name: "f32"
					},
					align: 4,
					size: 4
				}
			}, {
				name: "scale",
				offset: 4,
				align: 4,
				size: 4,
				type: {
					kind: "scalar",
					name: "f32"
				},
				layout: {
					name: "scale",
					mangledName: "scale",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "scalar",
						name: "f32"
					},
					align: 4,
					size: 4
				}
			}]
		}]
	},
	sourceChecksum: "fnv1a64-utf16le-v1:4f09a761072ef749",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: []
}), 
// realistic-ocean/pyramid-bloom/passes/downsample.wgsl
r4 = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(r4), e), i4 = /* @__PURE__ */ r4({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\pyramid-bloom\\passes\\downsample.wgsl\n// Entry shader of one downsample pass (fullscreen effect). Renders level i from `src`, which is the\n// input (for level 0) or level i-1. The output target is half the size of `src`.\n      \n\nstruct _vgsl_b6d9643b__DownsampleParams {\n  // Size of one texel of `src` in uv units: 1 / textureDimensions(src).\n  texel: vec2f,\n  // Non-zero enables firefly suppression; the wiring sets it only for the first downsample.\n  firefly: u32,\n}\n\n@group(0) @binding(0) var src: texture_2d<f32>;\n@group(0) @binding(1) var samp: sampler;\n@group(0) @binding(2) var<uniform> params: _vgsl_b6d9643b__DownsampleParams;\n\n@fragment\nfn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {\n  var color: vec3f;\n  if (params.firefly != 0u) {\n    color = _vgsl_d094f826__pyramidBloomDownsampleFirefly(src, samp, uv, params.texel);\n  } else {\n    color = _vgsl_d094f826__pyramidBloomDownsample(src, samp, uv, params.texel);\n  }\n  return vec4f(color, 1.0);\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\pyramid-bloom\\pyramid-bloom.wgsl\n// Pyramid bloom filters, after J. Jimenez 2014, \"Next Generation Post Processing in Call of Duty:\n// Advanced Warfare\" (https://advances.realtimerendering.com/s2014/index.html). Pure primitive module:\n// functions only; the entry shaders declare the texture, the sampler and the uniforms.\n//\n// Colours are linear HDR RGB. `samp` must be a bilinear, clamp-to-edge sampler. `texel` is the size\n// of one texel of `src` (the texture being sampled) in uv units: 1 / textureDimensions(src).\n//\n// Downsample, 13 taps at these offsets in source texels, around the output uv:\n//   a(-2,-2) b(0,-2) c(2,-2)\n//      j(-1,-1)  k(1,-1)\n//   d(-2, 0) e(0, 0) f(2, 0)\n//      l(-1, 1)  m(1, 1)\n//   g(-2, 2) h(0, 2) i(2, 2)\n//   result = 0.125 e + 0.03125 (a+c+g+i) + 0.0625 (b+d+f+h) + 0.125 (j+k+l+m)     (sums to 1)\n//\n// Firefly variant (first downsample only): five boxes, each the mean of four taps:\n//   centre (j,k,l,m) weight 0.5; corners (a,b,d,e) (b,c,e,f) (d,e,g,h) (e,f,h,i) weight 0.125 each.\n//   result = sum weight * box / (1 + luma(box)); not renormalized, so bright areas come out darker.\n//\n// Upsample, 3 x 3 tent at offsets (dx, dy) * radius * texel, weights (1 2 1; 2 4 2; 1 2 1) / 16.\n\nconst _vgsl_d094f826__PYRAMID_BLOOM_LUMA: vec3f = vec3f(0.2126, 0.7152, 0.0722);\n\n// Rec. 709 luminance of a linear RGB colour.\n fn _vgsl_d094f826__pyramidBloomLuma(rgb: vec3f) -> f32 {\n  return dot(rgb, _vgsl_d094f826__PYRAMID_BLOOM_LUMA);\n}\n\nfn _vgsl_d094f826__pyramidBloomTap(src: texture_2d<f32>, samp: sampler, uv: vec2f, texel: vec2f, offset: vec2f) -> vec3f {\n  return textureSampleLevel(src, samp, uv + offset * texel, 0.0).rgb;\n}\n\n// Box weight 1 / (1 + luma). Negative luma (invalid input) is treated as 0 so the weight stays <= 1.\nfn _vgsl_d094f826__pyramidBloomKarisWeight(box: vec3f) -> f32 {\n  return 1.0 / (1.0 + max(_vgsl_d094f826__pyramidBloomLuma(box), 0.0));\n}\n\n// 13-tap downsample of `src` at `uv`; `texel` is the source texel size.\n fn _vgsl_d094f826__pyramidBloomDownsample(src: texture_2d<f32>, samp: sampler, uv: vec2f, texel: vec2f) -> vec3f {\n  let a = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(-2.0, -2.0));\n  let b = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(0.0, -2.0));\n  let c = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(2.0, -2.0));\n  let d = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(-2.0, 0.0));\n  let e = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(0.0, 0.0));\n  let f = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(2.0, 0.0));\n  let g = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(-2.0, 2.0));\n  let h = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(0.0, 2.0));\n  let i = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(2.0, 2.0));\n  let j = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(-1.0, -1.0));\n  let k = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(1.0, -1.0));\n  let l = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(-1.0, 1.0));\n  let m = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(1.0, 1.0));\n  return 0.125 * e\n    + 0.03125 * (a + c + g + i)\n    + 0.0625 * (b + d + f + h)\n    + 0.125 * (j + k + l + m);\n}\n\n// 13-tap downsample with firefly suppression (luma-weighted boxes); `texel` is the source texel size.\n fn _vgsl_d094f826__pyramidBloomDownsampleFirefly(src: texture_2d<f32>, samp: sampler, uv: vec2f, texel: vec2f) -> vec3f {\n  let a = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(-2.0, -2.0));\n  let b = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(0.0, -2.0));\n  let c = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(2.0, -2.0));\n  let d = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(-2.0, 0.0));\n  let e = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(0.0, 0.0));\n  let f = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(2.0, 0.0));\n  let g = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(-2.0, 2.0));\n  let h = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(0.0, 2.0));\n  let i = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(2.0, 2.0));\n  let j = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(-1.0, -1.0));\n  let k = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(1.0, -1.0));\n  let l = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(-1.0, 1.0));\n  let m = _vgsl_d094f826__pyramidBloomTap(src, samp, uv, texel, vec2f(1.0, 1.0));\n  let centre = 0.25 * (j + k + l + m);\n  let topLeft = 0.25 * (a + b + d + e);\n  let topRight = 0.25 * (b + c + e + f);\n  let bottomLeft = 0.25 * (d + e + g + h);\n  let bottomRight = 0.25 * (e + f + h + i);\n  return 0.5 * centre * _vgsl_d094f826__pyramidBloomKarisWeight(centre)\n    + 0.125 * topLeft * _vgsl_d094f826__pyramidBloomKarisWeight(topLeft)\n    + 0.125 * topRight * _vgsl_d094f826__pyramidBloomKarisWeight(topRight)\n    + 0.125 * bottomLeft * _vgsl_d094f826__pyramidBloomKarisWeight(bottomLeft)\n    + 0.125 * bottomRight * _vgsl_d094f826__pyramidBloomKarisWeight(bottomRight);\n}\n\n// 3 x 3 tent upsample of the smaller level `src` at `uv`; `texel` is the texel size of `src` and\n// `radius` scales the tap spacing in those texels.\n \n",
	reflection: {
		bindings: [
			{
				group: 0,
				binding: 0,
				name: "src",
				mangledName: "src",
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
				binding: 1,
				name: "samp",
				mangledName: "samp",
				type: {
					kind: "sampler",
					comparison: !1
				},
				kind: "sampler",
				bindingLayout: {
					kind: "sampler",
					sampler: { type: "filtering" }
				}
			},
			{
				group: 0,
				binding: 2,
				name: "params",
				mangledName: "params",
				type: {
					kind: "identifier",
					name: "_vgsl_b6d9643b__DownsampleParams",
					mangledName: "_vgsl_bf40da27___vgsl_b6d9643b__DownsampleParams"
				},
				kind: "buffer",
				addressSpace: "uniform",
				struct: {
					name: "_vgsl_b6d9643b__DownsampleParams",
					mangledName: "_vgsl_bf40da27___vgsl_b6d9643b__DownsampleParams",
					members: [{
						name: "texel",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}, {
						name: "firefly",
						type: {
							kind: "scalar",
							name: "u32"
						}
					}]
				},
				layout: {
					name: "params",
					mangledName: "params",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "identifier",
						name: "_vgsl_b6d9643b__DownsampleParams",
						mangledName: "_vgsl_bf40da27___vgsl_b6d9643b__DownsampleParams"
					},
					align: 8,
					size: 16,
					members: [{
						name: "texel",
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
							name: "texel",
							mangledName: "texel",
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
					}, {
						name: "firefly",
						offset: 8,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "u32"
						},
						layout: {
							name: "firefly",
							mangledName: "firefly",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "u32"
							},
							align: 4,
							size: 4
						}
					}]
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "uniform",
						hasDynamicOffset: !1,
						minBindingSize: 16
					}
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
					binding: 0
				},
				sampler: {
					group: 0,
					binding: 1
				},
				mode: "filtering"
			}]
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [{
			name: "_vgsl_b6d9643b__DownsampleParams",
			mangledName: "_vgsl_bf40da27___vgsl_b6d9643b__DownsampleParams",
			members: [{
				name: "texel",
				type: {
					kind: "vector",
					width: 2,
					element: {
						kind: "scalar",
						name: "f32"
					}
				}
			}, {
				name: "firefly",
				type: {
					kind: "scalar",
					name: "u32"
				}
			}]
		}],
		hostShareableLayouts: [{
			name: "params",
			mangledName: "params",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "identifier",
				name: "_vgsl_b6d9643b__DownsampleParams",
				mangledName: "_vgsl_bf40da27___vgsl_b6d9643b__DownsampleParams"
			},
			align: 8,
			size: 16,
			members: [{
				name: "texel",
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
					name: "texel",
					mangledName: "texel",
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
			}, {
				name: "firefly",
				offset: 8,
				align: 4,
				size: 4,
				type: {
					kind: "scalar",
					name: "u32"
				},
				layout: {
					name: "firefly",
					mangledName: "firefly",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "scalar",
						name: "u32"
					},
					align: 4,
					size: 4
				}
			}]
		}]
	},
	sourceChecksum: "fnv1a64-utf16le-v1:31970898cc4763d5",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [
		{
			name: "pyramidBloomLuma",
			resolvedName: "_vgsl_d094f826__pyramidBloomLuma",
			parameterNames: ["rgb"]
		},
		{
			name: "pyramidBloomDownsample",
			resolvedName: "_vgsl_d094f826__pyramidBloomDownsample",
			parameterNames: [
				"src",
				"samp",
				"uv",
				"texel"
			]
		},
		{
			name: "pyramidBloomDownsampleFirefly",
			resolvedName: "_vgsl_d094f826__pyramidBloomDownsampleFirefly",
			parameterNames: [
				"src",
				"samp",
				"uv",
				"texel"
			]
		}
	]
}), 
// realistic-ocean/pyramid-bloom/passes/upsample.wgsl
a4 = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(a4), e), o4 = /* @__PURE__ */ a4({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\pyramid-bloom\\passes\\upsample.wgsl\n// Entry shader of one upsample pass (fullscreen effect). Samples `src`, the smaller level up[i+1],\n// and is drawn with additive blending (src * 1 + dst * 1) into the level-i target, which already\n// holds down[i], so the target ends up holding up[i] = down[i] + upsample(up[i+1]).\n     \n\nstruct _vgsl_66b8f318__UpsampleParams {\n  // Size of one texel of `src` (the smaller level) in uv units: 1 / textureDimensions(src).\n  texel: vec2f,\n  // Tent radius in texels of `src`; 1 by default.\n  radius: f32,\n}\n\n@group(0) @binding(0) var src: texture_2d<f32>;\n@group(0) @binding(1) var samp: sampler;\n@group(0) @binding(2) var<uniform> params: _vgsl_66b8f318__UpsampleParams;\n\n@fragment\nfn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {\n  return vec4f(_vgsl_d094f826__pyramidBloomUpsample(src, samp, uv, params.texel, params.radius), 1.0);\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\pyramid-bloom\\pyramid-bloom.wgsl\n// Pyramid bloom filters, after J. Jimenez 2014, \"Next Generation Post Processing in Call of Duty:\n// Advanced Warfare\" (https://advances.realtimerendering.com/s2014/index.html). Pure primitive module:\n// functions only; the entry shaders declare the texture, the sampler and the uniforms.\n//\n// Colours are linear HDR RGB. `samp` must be a bilinear, clamp-to-edge sampler. `texel` is the size\n// of one texel of `src` (the texture being sampled) in uv units: 1 / textureDimensions(src).\n//\n// Downsample, 13 taps at these offsets in source texels, around the output uv:\n//   a(-2,-2) b(0,-2) c(2,-2)\n//      j(-1,-1)  k(1,-1)\n//   d(-2, 0) e(0, 0) f(2, 0)\n//      l(-1, 1)  m(1, 1)\n//   g(-2, 2) h(0, 2) i(2, 2)\n//   result = 0.125 e + 0.03125 (a+c+g+i) + 0.0625 (b+d+f+h) + 0.125 (j+k+l+m)     (sums to 1)\n//\n// Firefly variant (first downsample only): five boxes, each the mean of four taps:\n//   centre (j,k,l,m) weight 0.5; corners (a,b,d,e) (b,c,e,f) (d,e,g,h) (e,f,h,i) weight 0.125 each.\n//   result = sum weight * box / (1 + luma(box)); not renormalized, so bright areas come out darker.\n//\n// Upsample, 3 x 3 tent at offsets (dx, dy) * radius * texel, weights (1 2 1; 2 4 2; 1 2 1) / 16.\n\n\n\n// Rec. 709 luminance of a linear RGB colour.\n \n\n\n\n// Box weight 1 / (1 + luma). Negative luma (invalid input) is treated as 0 so the weight stays <= 1.\n\n\n// 13-tap downsample of `src` at `uv`; `texel` is the source texel size.\n \n\n// 13-tap downsample with firefly suppression (luma-weighted boxes); `texel` is the source texel size.\n \n\n// 3 x 3 tent upsample of the smaller level `src` at `uv`; `texel` is the texel size of `src` and\n// `radius` scales the tap spacing in those texels.\n fn _vgsl_d094f826__pyramidBloomUpsample(src: texture_2d<f32>, samp: sampler, uv: vec2f, texel: vec2f, radius: f32) -> vec3f {\n  let s = texel * radius;\n  var sum = 4.0 * textureSampleLevel(src, samp, uv, 0.0).rgb;\n  sum += 2.0 * textureSampleLevel(src, samp, uv + vec2f(-s.x, 0.0), 0.0).rgb;\n  sum += 2.0 * textureSampleLevel(src, samp, uv + vec2f(s.x, 0.0), 0.0).rgb;\n  sum += 2.0 * textureSampleLevel(src, samp, uv + vec2f(0.0, -s.y), 0.0).rgb;\n  sum += 2.0 * textureSampleLevel(src, samp, uv + vec2f(0.0, s.y), 0.0).rgb;\n  sum += textureSampleLevel(src, samp, uv + vec2f(-s.x, -s.y), 0.0).rgb;\n  sum += textureSampleLevel(src, samp, uv + vec2f(s.x, -s.y), 0.0).rgb;\n  sum += textureSampleLevel(src, samp, uv + vec2f(-s.x, s.y), 0.0).rgb;\n  sum += textureSampleLevel(src, samp, uv + vec2f(s.x, s.y), 0.0).rgb;\n  return sum * (1.0 / 16.0);\n}\n",
	reflection: {
		bindings: [
			{
				group: 0,
				binding: 0,
				name: "src",
				mangledName: "src",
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
				binding: 1,
				name: "samp",
				mangledName: "samp",
				type: {
					kind: "sampler",
					comparison: !1
				},
				kind: "sampler",
				bindingLayout: {
					kind: "sampler",
					sampler: { type: "filtering" }
				}
			},
			{
				group: 0,
				binding: 2,
				name: "params",
				mangledName: "params",
				type: {
					kind: "identifier",
					name: "_vgsl_66b8f318__UpsampleParams",
					mangledName: "_vgsl_bc99ccde___vgsl_66b8f318__UpsampleParams"
				},
				kind: "buffer",
				addressSpace: "uniform",
				struct: {
					name: "_vgsl_66b8f318__UpsampleParams",
					mangledName: "_vgsl_bc99ccde___vgsl_66b8f318__UpsampleParams",
					members: [{
						name: "texel",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}, {
						name: "radius",
						type: {
							kind: "scalar",
							name: "f32"
						}
					}]
				},
				layout: {
					name: "params",
					mangledName: "params",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "identifier",
						name: "_vgsl_66b8f318__UpsampleParams",
						mangledName: "_vgsl_bc99ccde___vgsl_66b8f318__UpsampleParams"
					},
					align: 8,
					size: 16,
					members: [{
						name: "texel",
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
							name: "texel",
							mangledName: "texel",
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
					}, {
						name: "radius",
						offset: 8,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "radius",
							mangledName: "radius",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					}]
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "uniform",
						hasDynamicOffset: !1,
						minBindingSize: 16
					}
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
					binding: 0
				},
				sampler: {
					group: 0,
					binding: 1
				},
				mode: "filtering"
			}]
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [{
			name: "_vgsl_66b8f318__UpsampleParams",
			mangledName: "_vgsl_bc99ccde___vgsl_66b8f318__UpsampleParams",
			members: [{
				name: "texel",
				type: {
					kind: "vector",
					width: 2,
					element: {
						kind: "scalar",
						name: "f32"
					}
				}
			}, {
				name: "radius",
				type: {
					kind: "scalar",
					name: "f32"
				}
			}]
		}],
		hostShareableLayouts: [{
			name: "params",
			mangledName: "params",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "identifier",
				name: "_vgsl_66b8f318__UpsampleParams",
				mangledName: "_vgsl_bc99ccde___vgsl_66b8f318__UpsampleParams"
			},
			align: 8,
			size: 16,
			members: [{
				name: "texel",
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
					name: "texel",
					mangledName: "texel",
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
			}, {
				name: "radius",
				offset: 8,
				align: 4,
				size: 4,
				type: {
					kind: "scalar",
					name: "f32"
				},
				layout: {
					name: "radius",
					mangledName: "radius",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "scalar",
						name: "f32"
					},
					align: 4,
					size: 4
				}
			}]
		}]
	},
	sourceChecksum: "fnv1a64-utf16le-v1:561ec537a9641258",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [{
		name: "pyramidBloomUpsample",
		resolvedName: "_vgsl_d094f826__pyramidBloomUpsample",
		parameterNames: [
			"src",
			"samp",
			"uv",
			"texel",
			"radius"
		]
	}]
}), s4 = "rgba16float", c4 = {
	color: {
		src: "one",
		dst: "one"
	},
	alpha: {
		src: "zero",
		dst: "one"
	}
};
function l4(e, t = 6) {
	if (f4(e), !Number.isInteger(t) || t < 1) throw Error(`pyramid-bloom: levels must be an integer of at least 1, got ${t}.`);
	let n = [], r = e[0], i = e[1];
	for (; n.length < t && (r = Math.floor(r / 2), i = Math.floor(i / 2), !(r < 2 || i < 2));) n.push([r, i]);
	if (n.length === 0) throw Error(`pyramid-bloom: an input of ${e[0]} x ${e[1]} is too small; the first level would be under 2 px. Use at least 4 x 4.`);
	return n;
}
function u4(e) {
	return [
		...e.down,
		...e.up,
		e.composite
	];
}
function d4({ effects: e, targets: t }) {
	for (let t of e) t.dispose();
	for (let e of t) {
		let t = e;
		if (t.destroy) t.destroy();
		else for (let t of e.colors) t.destroy();
	}
}
function f4(e) {
	if (!Number.isInteger(e[0]) || !Number.isInteger(e[1]) || e[0] < 1 || e[1] < 1) throw Error(`pyramid-bloom: size must be two positive integers, got [${e[0]}, ${e[1]}].`);
}
function p4(e) {
	if (!Number.isFinite(e) || e < 0 || e > 1) throw Error(`pyramid-bloom: intensity must be a number from 0 to 1, got ${e}.`);
}
function m4(e) {
	if (!Number.isFinite(e) || e <= 0) throw Error(`pyramid-bloom: radius must be a finite number above 0, got ${e}.`);
}
// realistic-ocean/sky-view-lut/passes/multiscatter-lut.wgsl
var h4 = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(h4), e), g4 = /* @__PURE__ */ h4({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\sky-view-lut\\passes\\multiscatter-lut.wgsl\n// Entry shader of the multi-scattering pass (compute, writes the 32 x 32 rgba16float storage texture).\n// Dispatch (32, 32, 1): one workgroup per texel, each of its 64 threads integrates one direction of\n// an 8 x 8 grid on the sphere. Psi = L / (1 - F), the geometric series of scattering orders (paper,\n// eq. 5 to 10). Psi is a property of the medium alone: it is integrated for a unit sun whatever\n// `sky.sunIlluminance` holds, and the sky-view pass applies the illuminance once.\n// Extracted from apps/docs/registry/examples/atmosphere/multiscatter-lut.wgsl.\n \n    \n    \n  \n\n@group(0) @binding(0) var<uniform> sky: _vgsl_1d0ab8be__SkyViewLut;\n@group(0) @binding(1) var transmittance: texture_2d<f32>;\n@group(0) @binding(2) var samp: sampler;\n@group(0) @binding(3) var multiScatter: texture_storage_2d<rgba16float, write>;\n\nconst _vgsl_6015aec4__DIRECTIONS: u32 = 64u;\nconst _vgsl_6015aec4__SQRT_DIRECTIONS: f32 = 8.0;\n\nvar<workgroup> _vgsl_6015aec4__sharedLuminance: array<vec3f, 64>;\nvar<workgroup> _vgsl_6015aec4__sharedFraction: array<vec3f, 64>;\n\n@compute @workgroup_size(1, 1, 64)\nfn main(@builtin(global_invocation_id) id: vec3u, @builtin(local_invocation_id) local: vec3u) {\n  var p = sky;\n  p.sunIlluminance = vec3f(1.0);\n  let uv = vec2f(\n    _vgsl_1d0ab8be__skyViewLutFromSubUv((f32(id.x) + 0.5) / _vgsl_1d0ab8be__SKY_VIEW_LUT_MULTI_SCATTER_SIZE, _vgsl_1d0ab8be__SKY_VIEW_LUT_MULTI_SCATTER_SIZE),\n    _vgsl_1d0ab8be__skyViewLutFromSubUv((f32(id.y) + 0.5) / _vgsl_1d0ab8be__SKY_VIEW_LUT_MULTI_SCATTER_SIZE, _vgsl_1d0ab8be__SKY_VIEW_LUT_MULTI_SCATTER_SIZE),\n  );\n  let sunZenithCos = clamp(uv.x * 2.0 - 1.0, -1.0, 1.0);\n  let viewHeight = p.groundRadius + saturate(uv.y + _vgsl_1d0ab8be__SKY_VIEW_LUT_PLANET_RADIUS_OFFSET) * (p.atmosphereRadius - p.groundRadius);\n  let sunDir = normalize(vec3f(0.0, sunZenithCos, -sqrt(saturate(1.0 - sunZenithCos * sunZenithCos))));\n  let origin = vec3f(0.0, viewHeight, 0.0);\n\n  let i = f32(local.z % 8u);\n  let j = f32(local.z / 8u);\n  let theta = 2.0 * _vgsl_1d0ab8be__SKY_VIEW_LUT_PI * (i + 0.5) / _vgsl_6015aec4__SQRT_DIRECTIONS;\n  let phi = acos(1.0 - 2.0 * (j + 0.5) / _vgsl_6015aec4__SQRT_DIRECTIONS);\n  let dir = vec3f(cos(theta) * sin(phi), cos(phi), sin(theta) * sin(phi));\n\n  // No multi-scatter input yet: the transmittance texture stands in for the unused argument.\n  let result = _vgsl_1d0ab8be__skyViewLutIntegrate(p, origin, dir, sunDir, 20u, false, true, false, transmittance, transmittance, samp);\n  // Sphere solid angle (4 pi) / 64 directions times the isotropic phase 1 / (4 pi): net 1 / 64.\n  _vgsl_6015aec4__sharedLuminance[local.z] = result.luminance / f32(_vgsl_6015aec4__DIRECTIONS);\n  _vgsl_6015aec4__sharedFraction[local.z] = result.scatteredFraction / f32(_vgsl_6015aec4__DIRECTIONS);\n  workgroupBarrier();\n\n  if (local.z != 0u) { return; }\n  var luminance = vec3f(0.0);\n  var fraction = vec3f(0.0);\n  for (var k = 0u; k < _vgsl_6015aec4__DIRECTIONS; k++) {\n    luminance += _vgsl_6015aec4__sharedLuminance[k];\n    fraction += _vgsl_6015aec4__sharedFraction[k];\n  }\n  // L * (1 + F + F^2 + ...) = L / (1 - F).\n  let series = 1.0 / max(vec3f(1e-4), 1.0 - fraction);\n  textureStore(multiScatter, id.xy, vec4f(luminance * series, 1.0));\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\sky-view-lut\\sky-view-lut.wgsl\n// Physically based clear sky: S. Hillaire, \"A Scalable and Production Ready Sky and Atmosphere\n// Rendering Technique\", EGSR 2020. Extracted from apps/docs/registry/examples/atmosphere/ (MIT), reduced to\n// the transmittance, multi-scattering and sky-view tables.\n//\n// Pure module: no bindings, no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up; the observer stands at (0, observerHeight, 0). Directions are unit\n// vectors; `direction` points from the observer out into the sky and `sunDirection` towards the sun.\n// Radiance is relative to `sunIlluminance`; every output is linear.\n\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_PI: f32 = 3.14159265358979;\n// Samples of the planet-shadow test start this far (km) above the sample point.\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_PLANET_RADIUS_OFFSET: f32 = 0.01;\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_MULTI_SCATTER_SIZE: f32 = 32.0;\n \n \n\n// 128 bytes, eight rows of vec3f + f32. The caller's uniform; `skyViewLutUniform(sky)` fills it.\n struct _vgsl_1d0ab8be__SkyViewLut {\n  rayleighScattering: vec3f, rayleighScaleHeight: f32,\n  mieScattering: vec3f, mieScaleHeight: f32,\n  mieAbsorption: vec3f, mieG: f32,\n  ozoneAbsorption: vec3f, ozoneCenter: f32,\n  groundAlbedo: vec3f, ozoneWidth: f32,\n  sunIlluminance: vec3f, groundRadius: f32,\n  sunDirection: vec3f, atmosphereRadius: f32,\n  // Km from the planet centre: groundRadius + altitude / 1000.\n  observerHeight: f32, sunAngularRadius: f32, _pad0: f32, _pad1: f32,\n}\n\n// Scattering and extinction coefficients (per km) at one point.\n struct _vgsl_1d0ab8be__SkyViewLutMediumSample { scattering: vec3f, extinction: vec3f, mie: vec3f, rayleigh: vec3f }\n// Result of one integration along a ray: in-scattered luminance, transmittance to the ray's end, and\n// the fraction of light scattered once (the ratio of the multiple-scattering series).\n struct _vgsl_1d0ab8be__SkyViewLutIntegration { luminance: vec3f, transmittance: vec3f, scatteredFraction: vec3f }\n \n \n\n// ---------------------------------------------------------------------------------------------\n// What an experience calls.\n\n// Radiance of the sky seen along unit world `direction`, without the sun disc. Below the horizon\n// only the air between the observer and the ground: cover it, or clamp direction.y to 0 first.\n \n\n// Radiance of the sun disc along `direction`: sunIlluminance * T / solidAngle inside the disc,\n// smoothed over the outer 10% of its radius, 0 outside and 0 below the horizon. Not clamped.\n \n\n// Sunlight reaching the observer, per unit area facing the sun. Fades out as the disc sets: half\n// when its centre is on the horizon, 0 once the whole disc is below it.\n \n\n// Mean sky radiance of five directions (the zenith and four 30 degrees above the horizon, every\n// 90 degrees of azimuth from the sun's): the sky irradiance on a horizontal surface over pi, without\n// the sun. Five lookups: call it per vertex or once per frame.\n \n\n// NOT physical: an artistic fade of a distant surface into the sky just above the horizon, so a sea\n// does not end in a hard line. `direction` points from the eye to the surface point (unit);\n// `halfDistance` is the distance in metres at which half of `surface` has been replaced: the sky\n// takes 1 - 2^(-distance / halfDistance) of the result. Returns `surface` unchanged when\n// `distance <= 0` or `halfDistance <= 0`. A `direction` with no horizontal part (length under 1e-6)\n// fades towards the sun's azimuth, as skyViewLutLuminance reads such a direction (+x when the sun\n// has none either). Aerial perspective is not this: see the README.\n \n\n// ---------------------------------------------------------------------------------------------\n// What the passes use.\n\n// Cosine between the horizontal parts of `a` and `b`; 1 when either has (almost) none.\n \n\n// Nearest non-negative distance along unit `dir` from `origin` to the sphere of `radius` centred at\n// the origin, or -1 when the ray misses it. Written to keep its digits in f32: c = (r - R)(r + R)\n// instead of r^2 - R^2 (both about 4e7 here), and the near root as c / q instead of -b - sqrt(...).\n fn _vgsl_1d0ab8be__skyViewLutRaySphere(origin: vec3f, dir: vec3f, radius: f32) -> f32 {\n  let r = length(origin);\n  let b = dot(dir, origin);\n  let c = (r - radius) * (r + radius);\n  let delta = b * b - c;\n  if (delta < 0.0) { return -1.0; }\n  let root = sqrt(delta);\n  let q = -(b + select(-root, root, b >= 0.0));\n  if (q == 0.0) { return 0.0; }\n  let sol0 = q;\n  let sol1 = c / q;\n  if (sol0 < 0.0 && sol1 < 0.0) { return -1.0; }\n  if (sol0 < 0.0) { return max(0.0, sol1); }\n  if (sol1 < 0.0) { return max(0.0, sol0); }\n  return max(0.0, min(sol0, sol1));\n}\n\n// The same distance for a ray from a point at radius `r` km on the y axis (the observer), with\n// `cosZenith` = dir.y. `r` is passed instead of taken as length(origin): near the planet's radius,\n// length(vec3f(0, r, 0)) can come back one f32 step (0.49 m) off at about a quarter of heights, which\n// moves a ground hit seen from a few metres up by 15 to 35%.\n fn _vgsl_1d0ab8be__skyViewLutRaySphereRadial(r: f32, cosZenith: f32, radius: f32) -> f32 {\n  let b = r * cosZenith;\n  let c = (r - radius) * (r + radius);\n  let delta = b * b - c;\n  if (delta < 0.0) { return -1.0; }\n  let root = sqrt(delta);\n  let q = -(b + select(-root, root, b >= 0.0));\n  if (q == 0.0) { return 0.0; }\n  let sol0 = q;\n  let sol1 = c / q;\n  if (sol0 < 0.0 && sol1 < 0.0) { return -1.0; }\n  if (sol0 < 0.0) { return max(0.0, sol1); }\n  if (sol1 < 0.0) { return max(0.0, sol0); }\n  return max(0.0, min(sol0, sol1));\n}\n\n fn _vgsl_1d0ab8be__skyViewLutMedium(sky: _vgsl_1d0ab8be__SkyViewLut, position: vec3f) -> _vgsl_1d0ab8be__SkyViewLutMediumSample {\n  let h = max(0.0, length(position) - sky.groundRadius);\n  let rayleighDensity = exp(-h / sky.rayleighScaleHeight);\n  let mieDensity = exp(-h / sky.mieScaleHeight);\n  let ozoneDensity = max(0.0, 1.0 - abs(h - sky.ozoneCenter) / sky.ozoneWidth);\n  var medium: _vgsl_1d0ab8be__SkyViewLutMediumSample;\n  medium.mie = sky.mieScattering * mieDensity;\n  medium.rayleigh = sky.rayleighScattering * rayleighDensity;\n  medium.scattering = medium.mie + medium.rayleigh;\n  medium.extinction = medium.scattering + sky.mieAbsorption * mieDensity + sky.ozoneAbsorption * ozoneDensity;\n  return medium;\n}\n\n// cosTheta = dot(dir, sunDir): 1 looking straight at the sun.\n fn _vgsl_1d0ab8be__skyViewLutRayleighPhase(cosTheta: f32) -> f32 {\n  return 3.0 / (16.0 * _vgsl_1d0ab8be__SKY_VIEW_LUT_PI) * (1.0 + cosTheta * cosTheta);\n}\n\n// Cornette-Shanks; forward scattering peaks at cosTheta = 1.\n fn _vgsl_1d0ab8be__skyViewLutMiePhase(g: f32, cosTheta: f32) -> f32 {\n  let g2 = g * g;\n  let denom = 1.0 + g2 - 2.0 * g * cosTheta;\n  return 3.0 / (8.0 * _vgsl_1d0ab8be__SKY_VIEW_LUT_PI) * ((1.0 - g2) * (1.0 + cosTheta * cosTheta)) / ((2.0 + g2) * denom * sqrt(denom));\n}\n\n// Unit coordinate in [0, 1] to a coordinate that lands on the first and last texel centres.\n fn _vgsl_1d0ab8be__skyViewLutToSubUv(u: f32, resolution: f32) -> f32 { return (u + 0.5 / resolution) * (resolution / (resolution + 1.0)); }\n fn _vgsl_1d0ab8be__skyViewLutFromSubUv(u: f32, resolution: f32) -> f32 { return (u - 0.5 / resolution) * (resolution / (resolution - 1.0)); }\n\n// Bruneton's parametrisation: u = distance to the top boundary, v = height. Used as is (no\n// half-texel correction); u = 1 is the ray that grazes the ground.\n fn _vgsl_1d0ab8be__skyViewLutTransmittanceUv(sky: _vgsl_1d0ab8be__SkyViewLut, viewHeight: f32, viewZenithCos: f32) -> vec2f {\n  let rg = sky.groundRadius;\n  let rt = sky.atmosphereRadius;\n  let h = sqrt(max(0.0, (rt - rg) * (rt + rg)));\n  let rho = sqrt(max(0.0, (viewHeight - rg) * (viewHeight + rg)));\n  let discriminant = viewHeight * viewHeight * (viewZenithCos * viewZenithCos - 1.0) + rt * rt;\n  let d = max(0.0, -viewHeight * viewZenithCos + sqrt(max(0.0, discriminant)));\n  let dMin = rt - viewHeight;\n  let dMax = rho + h;\n  return vec2f((d - dMin) / (dMax - dMin), rho / h);\n}\n\n// Inverse of skyViewLutTransmittanceUv, for the texel at `uv`.\n \n\n// Transmittance from height `viewHeight` (km from the centre) to the top of the atmosphere along\n// the direction with zenith cosine `viewZenithCos`. Below the horizon it clamps to the grazing ray.\n fn _vgsl_1d0ab8be__skyViewLutTransmittance(sky: _vgsl_1d0ab8be__SkyViewLut, transmittance: texture_2d<f32>, samp: sampler, viewHeight: f32, viewZenithCos: f32) -> vec3f {\n  return textureSampleLevel(transmittance, samp, _vgsl_1d0ab8be__skyViewLutTransmittanceUv(sky, viewHeight, viewZenithCos), 0.0).rgb;\n}\n\n// Psi(r, muS): multiple-scattering luminance for a unit sun. The published mapping (saturate then\n// sub-uv), which is not the exact inverse of the table's texel mapping; kept on purpose.\n fn _vgsl_1d0ab8be__skyViewLutMultiScatter(sky: _vgsl_1d0ab8be__SkyViewLut, multiScatter: texture_2d<f32>, samp: sampler, viewHeight: f32, sunZenithCos: f32) -> vec3f {\n  let uv = saturate(vec2f(sunZenithCos * 0.5 + 0.5, (viewHeight - sky.groundRadius) / (sky.atmosphereRadius - sky.groundRadius)));\n  let sub = vec2f(\n    _vgsl_1d0ab8be__skyViewLutToSubUv(uv.x, _vgsl_1d0ab8be__SKY_VIEW_LUT_MULTI_SCATTER_SIZE),\n    _vgsl_1d0ab8be__skyViewLutToSubUv(uv.y, _vgsl_1d0ab8be__SKY_VIEW_LUT_MULTI_SCATTER_SIZE),\n  );\n  return textureSampleLevel(multiScatter, samp, sub, 0.0).rgb;\n}\n\n// Sky-view table lookup: latitude folded at the horizon (v = 0.5) so the horizon keeps most texels;\n// u = 0 towards the sun's azimuth, u = 1 away from it.\n \n\n// Inverse of skyViewLutSkyViewUv, for the texel at `uv`.\n \n\n// One pass of Hillaire's integrator along the ray from `origin` (km) in unit `dir` to the nearest of\n// the ground and the top of the atmosphere. `phases`: Rayleigh + Mie phases, else isotropic.\n// `ground`: add the sunlit ground where the ray ends on it. `multi`: add the multi-scatter term read\n// from `multiScatter` (any texture may be passed when false). Scales with sky.sunIlluminance.\n fn _vgsl_1d0ab8be__skyViewLutIntegrate(\n  sky: _vgsl_1d0ab8be__SkyViewLut, origin: vec3f, dir: vec3f, sunDir: vec3f, sampleCount: u32,\n  phases: bool, ground: bool, multi: bool,\n  transmittance: texture_2d<f32>, multiScatter: texture_2d<f32>, samp: sampler,\n) -> _vgsl_1d0ab8be__SkyViewLutIntegration {\n  var result = _vgsl_1d0ab8be__SkyViewLutIntegration(vec3f(0.0), vec3f(1.0), vec3f(0.0));\n  // Every caller passes an origin on the y axis (the observer, or a table's sample height): its radius\n  // is then origin.y exactly, which length(origin) is not always (see skyViewLutRaySphereRadial).\n  let onAxis = origin.x == 0.0 && origin.z == 0.0;\n  let r = select(length(origin), abs(origin.y), onAxis);\n  let cosZenith = select(dot(dir, origin) / r, dir.y * sign(origin.y), onAxis);\n  let tBottom = _vgsl_1d0ab8be__skyViewLutRaySphereRadial(r, cosZenith, sky.groundRadius);\n  let tTop = _vgsl_1d0ab8be__skyViewLutRaySphereRadial(r, cosZenith, sky.atmosphereRadius);\n  var tMax = 0.0;\n  if (tBottom < 0.0) {\n    if (tTop < 0.0) { return result; }\n    tMax = tTop;\n  } else {\n    tMax = tBottom;\n    if (tTop > 0.0) { tMax = min(tTop, tBottom); }\n  }\n  let hitsGround = tBottom >= 0.0 && tMax >= tBottom;\n\n  let cosTheta = dot(dir, sunDir);\n  let phaseMie = _vgsl_1d0ab8be__skyViewLutMiePhase(sky.mieG, cosTheta);\n  let phaseRayleigh = _vgsl_1d0ab8be__skyViewLutRayleighPhase(cosTheta);\n  let isotropic = 1.0 / (4.0 * _vgsl_1d0ab8be__SKY_VIEW_LUT_PI);\n\n  let dt = tMax / f32(sampleCount);\n  var throughput = vec3f(1.0);\n  var luminance = vec3f(0.0);\n  var scatteredFraction = vec3f(0.0);\n  for (var i = 0u; i < sampleCount; i++) {\n    let t = (f32(i) + 0.3) * dt;\n    let position = origin + t * dir;\n    let medium = _vgsl_1d0ab8be__skyViewLutMedium(sky, position);\n    let viewHeight = length(position);\n    let up = position / viewHeight;\n    let sunZenithCos = dot(sunDir, up);\n    let sunTransmittance = _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, samp, viewHeight, sunZenithCos);\n    let planetShadow = select(1.0, 0.0, _vgsl_1d0ab8be__skyViewLutRaySphere(position + up * _vgsl_1d0ab8be__SKY_VIEW_LUT_PLANET_RADIUS_OFFSET, sunDir, sky.groundRadius) >= 0.0);\n    var multiScattered = vec3f(0.0);\n    if (multi) { multiScattered = _vgsl_1d0ab8be__skyViewLutMultiScatter(sky, multiScatter, samp, viewHeight, sunZenithCos); }\n    var phaseTimesScattering = medium.scattering * isotropic;\n    if (phases) { phaseTimesScattering = medium.mie * phaseMie + medium.rayleigh * phaseRayleigh; }\n    let scattered = sky.sunIlluminance * (planetShadow * sunTransmittance * phaseTimesScattering + multiScattered * medium.scattering);\n    let extinction = max(medium.extinction, vec3f(1e-7));\n    let stepTransmittance = exp(-extinction * dt);\n    // Energy-conserving step: integral of scattered * transmittance over the segment.\n    luminance += throughput * (scattered - scattered * stepTransmittance) / extinction;\n    scatteredFraction += throughput * (medium.scattering - medium.scattering * stepTransmittance) / extinction;\n    throughput *= stepTransmittance;\n  }\n\n  if (ground && hitsGround) {\n    let position = origin + tBottom * dir;\n    let up = normalize(position);\n    let sunZenithCos = dot(sunDir, up);\n    let sunTransmittance = _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, samp, sky.groundRadius, sunZenithCos);\n    luminance += sky.sunIlluminance * sunTransmittance * throughput * max(sunZenithCos, 0.0) * sky.groundAlbedo / _vgsl_1d0ab8be__SKY_VIEW_LUT_PI;\n  }\n\n  result.luminance = luminance;\n  result.transmittance = throughput;\n  result.scatteredFraction = scatteredFraction;\n  return result;\n}\n",
	reflection: {
		bindings: [
			{
				group: 0,
				binding: 0,
				name: "sky",
				mangledName: "sky",
				type: {
					kind: "identifier",
					name: "_vgsl_1d0ab8be__SkyViewLut",
					mangledName: "_vgsl_87a04df3___vgsl_1d0ab8be__SkyViewLut"
				},
				kind: "buffer",
				addressSpace: "uniform",
				struct: {
					name: "_vgsl_1d0ab8be__SkyViewLut",
					mangledName: "_vgsl_87a04df3___vgsl_1d0ab8be__SkyViewLut",
					members: [
						{
							name: "rayleighScattering",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "rayleighScaleHeight",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "mieScattering",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "mieScaleHeight",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "mieAbsorption",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "mieG",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "ozoneAbsorption",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "ozoneCenter",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "groundAlbedo",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "ozoneWidth",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "sunIlluminance",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "groundRadius",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "sunDirection",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "atmosphereRadius",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "observerHeight",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "sunAngularRadius",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "_pad0",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "_pad1",
							type: {
								kind: "scalar",
								name: "f32"
							}
						}
					]
				},
				layout: {
					name: "sky",
					mangledName: "sky",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "identifier",
						name: "_vgsl_1d0ab8be__SkyViewLut",
						mangledName: "_vgsl_87a04df3___vgsl_1d0ab8be__SkyViewLut"
					},
					align: 16,
					size: 128,
					members: [
						{
							name: "rayleighScattering",
							offset: 0,
							align: 16,
							size: 12,
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "rayleighScattering",
								mangledName: "rayleighScattering",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 3,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 12
							}
						},
						{
							name: "rayleighScaleHeight",
							offset: 12,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "rayleighScaleHeight",
								mangledName: "rayleighScaleHeight",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "mieScattering",
							offset: 16,
							align: 16,
							size: 12,
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "mieScattering",
								mangledName: "mieScattering",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 3,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 12
							}
						},
						{
							name: "mieScaleHeight",
							offset: 28,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "mieScaleHeight",
								mangledName: "mieScaleHeight",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "mieAbsorption",
							offset: 32,
							align: 16,
							size: 12,
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "mieAbsorption",
								mangledName: "mieAbsorption",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 3,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 12
							}
						},
						{
							name: "mieG",
							offset: 44,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "mieG",
								mangledName: "mieG",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "ozoneAbsorption",
							offset: 48,
							align: 16,
							size: 12,
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "ozoneAbsorption",
								mangledName: "ozoneAbsorption",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 3,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 12
							}
						},
						{
							name: "ozoneCenter",
							offset: 60,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "ozoneCenter",
								mangledName: "ozoneCenter",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "groundAlbedo",
							offset: 64,
							align: 16,
							size: 12,
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "groundAlbedo",
								mangledName: "groundAlbedo",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 3,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 12
							}
						},
						{
							name: "ozoneWidth",
							offset: 76,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "ozoneWidth",
								mangledName: "ozoneWidth",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "sunIlluminance",
							offset: 80,
							align: 16,
							size: 12,
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "sunIlluminance",
								mangledName: "sunIlluminance",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 3,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 12
							}
						},
						{
							name: "groundRadius",
							offset: 92,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "groundRadius",
								mangledName: "groundRadius",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "sunDirection",
							offset: 96,
							align: 16,
							size: 12,
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "sunDirection",
								mangledName: "sunDirection",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 3,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 12
							}
						},
						{
							name: "atmosphereRadius",
							offset: 108,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "atmosphereRadius",
								mangledName: "atmosphereRadius",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "observerHeight",
							offset: 112,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "observerHeight",
								mangledName: "observerHeight",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "sunAngularRadius",
							offset: 116,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "sunAngularRadius",
								mangledName: "sunAngularRadius",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "_pad0",
							offset: 120,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "_pad0",
								mangledName: "_pad0",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "_pad1",
							offset: 124,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "_pad1",
								mangledName: "_pad1",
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
						minBindingSize: 128
					}
				}
			},
			{
				group: 0,
				binding: 1,
				name: "transmittance",
				mangledName: "transmittance",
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
				name: "samp",
				mangledName: "samp",
				type: {
					kind: "sampler",
					comparison: !1
				},
				kind: "sampler",
				bindingLayout: {
					kind: "sampler",
					sampler: { type: "filtering" }
				}
			},
			{
				group: 0,
				binding: 3,
				name: "multiScatter",
				mangledName: "multiScatter",
				type: {
					kind: "texture",
					textureKind: "texture_storage_2d",
					dimension: "2d",
					texelFormat: "rgba16float",
					access: "write"
				},
				kind: "texture",
				bindingLayout: {
					kind: "storageTexture",
					storageTexture: {
						access: "write-only",
						format: "rgba16float",
						viewDimension: "2d"
					}
				}
			}
		],
		entryPoints: [{
			name: "main",
			mangledName: "main",
			stage: "compute",
			workgroupSize: [
				1,
				1,
				64
			],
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
				},
				{
					group: 0,
					binding: 3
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
		structs: [
			{
				name: "_vgsl_1d0ab8be__SkyViewLut",
				mangledName: "_vgsl_87a04df3___vgsl_1d0ab8be__SkyViewLut",
				members: [
					{
						name: "rayleighScattering",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "rayleighScaleHeight",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "mieScattering",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "mieScaleHeight",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "mieAbsorption",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "mieG",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "ozoneAbsorption",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "ozoneCenter",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "groundAlbedo",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "ozoneWidth",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "sunIlluminance",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "groundRadius",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "sunDirection",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "atmosphereRadius",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "observerHeight",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "sunAngularRadius",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "_pad0",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "_pad1",
						type: {
							kind: "scalar",
							name: "f32"
						}
					}
				]
			},
			{
				name: "_vgsl_1d0ab8be__SkyViewLutMediumSample",
				mangledName: "_vgsl_87a04df3___vgsl_1d0ab8be__SkyViewLutMediumSample",
				members: [
					{
						name: "scattering",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "extinction",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "mie",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "rayleigh",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			},
			{
				name: "_vgsl_1d0ab8be__SkyViewLutIntegration",
				mangledName: "_vgsl_87a04df3___vgsl_1d0ab8be__SkyViewLutIntegration",
				members: [
					{
						name: "luminance",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "transmittance",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "scatteredFraction",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			}
		],
		hostShareableLayouts: [{
			name: "sky",
			mangledName: "sky",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "identifier",
				name: "_vgsl_1d0ab8be__SkyViewLut",
				mangledName: "_vgsl_87a04df3___vgsl_1d0ab8be__SkyViewLut"
			},
			align: 16,
			size: 128,
			members: [
				{
					name: "rayleighScattering",
					offset: 0,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "rayleighScattering",
						mangledName: "rayleighScattering",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "rayleighScaleHeight",
					offset: 12,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "rayleighScaleHeight",
						mangledName: "rayleighScaleHeight",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "mieScattering",
					offset: 16,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "mieScattering",
						mangledName: "mieScattering",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "mieScaleHeight",
					offset: 28,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "mieScaleHeight",
						mangledName: "mieScaleHeight",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "mieAbsorption",
					offset: 32,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "mieAbsorption",
						mangledName: "mieAbsorption",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "mieG",
					offset: 44,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "mieG",
						mangledName: "mieG",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "ozoneAbsorption",
					offset: 48,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "ozoneAbsorption",
						mangledName: "ozoneAbsorption",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "ozoneCenter",
					offset: 60,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "ozoneCenter",
						mangledName: "ozoneCenter",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "groundAlbedo",
					offset: 64,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "groundAlbedo",
						mangledName: "groundAlbedo",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "ozoneWidth",
					offset: 76,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "ozoneWidth",
						mangledName: "ozoneWidth",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "sunIlluminance",
					offset: 80,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "sunIlluminance",
						mangledName: "sunIlluminance",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "groundRadius",
					offset: 92,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "groundRadius",
						mangledName: "groundRadius",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "sunDirection",
					offset: 96,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "sunDirection",
						mangledName: "sunDirection",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "atmosphereRadius",
					offset: 108,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "atmosphereRadius",
						mangledName: "atmosphereRadius",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "observerHeight",
					offset: 112,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "observerHeight",
						mangledName: "observerHeight",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "sunAngularRadius",
					offset: 116,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "sunAngularRadius",
						mangledName: "sunAngularRadius",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "_pad0",
					offset: 120,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "_pad0",
						mangledName: "_pad0",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "_pad1",
					offset: 124,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "_pad1",
						mangledName: "_pad1",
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
	sourceChecksum: "fnv1a64-utf16le-v1:1074101086242ada",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [
		{
			name: "skyViewLutRaySphere",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutRaySphere",
			parameterNames: [
				"origin",
				"dir",
				"radius"
			]
		},
		{
			name: "skyViewLutRaySphereRadial",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutRaySphereRadial",
			parameterNames: [
				"r",
				"cosZenith",
				"radius"
			]
		},
		{
			name: "skyViewLutMedium",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutMedium",
			parameterNames: ["sky", "position"]
		},
		{
			name: "skyViewLutRayleighPhase",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutRayleighPhase",
			parameterNames: ["cosTheta"]
		},
		{
			name: "skyViewLutMiePhase",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutMiePhase",
			parameterNames: ["g", "cosTheta"]
		},
		{
			name: "skyViewLutToSubUv",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutToSubUv",
			parameterNames: ["u", "resolution"]
		},
		{
			name: "skyViewLutFromSubUv",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutFromSubUv",
			parameterNames: ["u", "resolution"]
		},
		{
			name: "skyViewLutTransmittanceUv",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutTransmittanceUv",
			parameterNames: [
				"sky",
				"viewHeight",
				"viewZenithCos"
			]
		},
		{
			name: "skyViewLutTransmittance",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutTransmittance",
			parameterNames: [
				"sky",
				"transmittance",
				"samp",
				"viewHeight",
				"viewZenithCos"
			]
		},
		{
			name: "skyViewLutMultiScatter",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutMultiScatter",
			parameterNames: [
				"sky",
				"multiScatter",
				"samp",
				"viewHeight",
				"sunZenithCos"
			]
		},
		{
			name: "skyViewLutIntegrate",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutIntegrate",
			parameterNames: [
				"sky",
				"origin",
				"dir",
				"sunDir",
				"sampleCount",
				"phases",
				"ground",
				"multi",
				"transmittance",
				"multiScatter",
				"samp"
			]
		}
	]
}), 
// realistic-ocean/sky-view-lut/passes/sky-view-lut.wgsl
_4 = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(_4), e), e3 = /* @__PURE__ */ _4({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\sky-view-lut\\passes\\sky-view-lut.wgsl\n// Entry shader of the sky-view pass (fullscreen effect into the 192 x 108 rgba16float target).\n// The sky seen by the observer at `sky.observerHeight`, latitude folded at the horizon (v = 0.5),\n// the sun in the +x, y plane of the table. rgb: luminance (single scattering with phases plus the\n// multi-scatter term, 30 steps); alpha: mean transmittance along the ray.\n// Extracted from apps/docs/registry/examples/atmosphere/sky-view-lut.wgsl; the observer comes from the uniform\n// instead of the example's Camera.\n       \n\n@group(0) @binding(0) var<uniform> sky: _vgsl_1d0ab8be__SkyViewLut;\n@group(0) @binding(1) var transmittance: texture_2d<f32>;\n@group(0) @binding(2) var multiScatter: texture_2d<f32>;\n@group(0) @binding(3) var samp: sampler;\n\n@fragment\nfn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {\n  let p = sky;\n  let viewHeight = p.observerHeight;\n  let params = _vgsl_1d0ab8be__skyViewLutSkyViewParams(p, viewHeight, uv);\n  // The observer's up is +y, so the sun's zenith cosine is sunDirection.y.\n  let sunZenithCos = p.sunDirection.y;\n  let sunDir = normalize(vec3f(sqrt(saturate(1.0 - sunZenithCos * sunZenithCos)), sunZenithCos, 0.0));\n  let viewZenithSin = sqrt(saturate(1.0 - params.viewZenithCos * params.viewZenithCos));\n  let lightViewSin = sqrt(saturate(1.0 - params.lightViewCos * params.lightViewCos));\n  let dir = vec3f(viewZenithSin * params.lightViewCos, params.viewZenithCos, viewZenithSin * lightViewSin);\n  let origin = vec3f(0.0, viewHeight, 0.0);\n  let result = _vgsl_1d0ab8be__skyViewLutIntegrate(p, origin, dir, sunDir, 30u, true, false, true, transmittance, multiScatter, samp);\n  return vec4f(result.luminance, dot(result.transmittance, vec3f(1.0 / 3.0)));\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\sky-view-lut\\sky-view-lut.wgsl\n// Physically based clear sky: S. Hillaire, \"A Scalable and Production Ready Sky and Atmosphere\n// Rendering Technique\", EGSR 2020. Extracted from apps/docs/registry/examples/atmosphere/ (MIT), reduced to\n// the transmittance, multi-scattering and sky-view tables.\n//\n// Pure module: no bindings, no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up; the observer stands at (0, observerHeight, 0). Directions are unit\n// vectors; `direction` points from the observer out into the sky and `sunDirection` towards the sun.\n// Radiance is relative to `sunIlluminance`; every output is linear.\n\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_PI: f32 = 3.14159265358979;\n// Samples of the planet-shadow test start this far (km) above the sample point.\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_PLANET_RADIUS_OFFSET: f32 = 0.01;\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_MULTI_SCATTER_SIZE: f32 = 32.0;\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_WIDTH: f32 = 192.0;\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_HEIGHT: f32 = 108.0;\n\n// 128 bytes, eight rows of vec3f + f32. The caller's uniform; `skyViewLutUniform(sky)` fills it.\n struct _vgsl_1d0ab8be__SkyViewLut {\n  rayleighScattering: vec3f, rayleighScaleHeight: f32,\n  mieScattering: vec3f, mieScaleHeight: f32,\n  mieAbsorption: vec3f, mieG: f32,\n  ozoneAbsorption: vec3f, ozoneCenter: f32,\n  groundAlbedo: vec3f, ozoneWidth: f32,\n  sunIlluminance: vec3f, groundRadius: f32,\n  sunDirection: vec3f, atmosphereRadius: f32,\n  // Km from the planet centre: groundRadius + altitude / 1000.\n  observerHeight: f32, sunAngularRadius: f32, _pad0: f32, _pad1: f32,\n}\n\n// Scattering and extinction coefficients (per km) at one point.\n struct _vgsl_1d0ab8be__SkyViewLutMediumSample { scattering: vec3f, extinction: vec3f, mie: vec3f, rayleigh: vec3f }\n// Result of one integration along a ray: in-scattered luminance, transmittance to the ray's end, and\n// the fraction of light scattered once (the ratio of the multiple-scattering series).\n struct _vgsl_1d0ab8be__SkyViewLutIntegration { luminance: vec3f, transmittance: vec3f, scatteredFraction: vec3f }\n struct _vgsl_1d0ab8be__SkyViewLutSkyViewParams { viewZenithCos: f32, lightViewCos: f32 }\n \n\n// ---------------------------------------------------------------------------------------------\n// What an experience calls.\n\n// Radiance of the sky seen along unit world `direction`, without the sun disc. Below the horizon\n// only the air between the observer and the ground: cover it, or clamp direction.y to 0 first.\n \n\n// Radiance of the sun disc along `direction`: sunIlluminance * T / solidAngle inside the disc,\n// smoothed over the outer 10% of its radius, 0 outside and 0 below the horizon. Not clamped.\n \n\n// Sunlight reaching the observer, per unit area facing the sun. Fades out as the disc sets: half\n// when its centre is on the horizon, 0 once the whole disc is below it.\n \n\n// Mean sky radiance of five directions (the zenith and four 30 degrees above the horizon, every\n// 90 degrees of azimuth from the sun's): the sky irradiance on a horizontal surface over pi, without\n// the sun. Five lookups: call it per vertex or once per frame.\n \n\n// NOT physical: an artistic fade of a distant surface into the sky just above the horizon, so a sea\n// does not end in a hard line. `direction` points from the eye to the surface point (unit);\n// `halfDistance` is the distance in metres at which half of `surface` has been replaced: the sky\n// takes 1 - 2^(-distance / halfDistance) of the result. Returns `surface` unchanged when\n// `distance <= 0` or `halfDistance <= 0`. A `direction` with no horizontal part (length under 1e-6)\n// fades towards the sun's azimuth, as skyViewLutLuminance reads such a direction (+x when the sun\n// has none either). Aerial perspective is not this: see the README.\n \n\n// ---------------------------------------------------------------------------------------------\n// What the passes use.\n\n// Cosine between the horizontal parts of `a` and `b`; 1 when either has (almost) none.\n \n\n// Nearest non-negative distance along unit `dir` from `origin` to the sphere of `radius` centred at\n// the origin, or -1 when the ray misses it. Written to keep its digits in f32: c = (r - R)(r + R)\n// instead of r^2 - R^2 (both about 4e7 here), and the near root as c / q instead of -b - sqrt(...).\n fn _vgsl_1d0ab8be__skyViewLutRaySphere(origin: vec3f, dir: vec3f, radius: f32) -> f32 {\n  let r = length(origin);\n  let b = dot(dir, origin);\n  let c = (r - radius) * (r + radius);\n  let delta = b * b - c;\n  if (delta < 0.0) { return -1.0; }\n  let root = sqrt(delta);\n  let q = -(b + select(-root, root, b >= 0.0));\n  if (q == 0.0) { return 0.0; }\n  let sol0 = q;\n  let sol1 = c / q;\n  if (sol0 < 0.0 && sol1 < 0.0) { return -1.0; }\n  if (sol0 < 0.0) { return max(0.0, sol1); }\n  if (sol1 < 0.0) { return max(0.0, sol0); }\n  return max(0.0, min(sol0, sol1));\n}\n\n// The same distance for a ray from a point at radius `r` km on the y axis (the observer), with\n// `cosZenith` = dir.y. `r` is passed instead of taken as length(origin): near the planet's radius,\n// length(vec3f(0, r, 0)) can come back one f32 step (0.49 m) off at about a quarter of heights, which\n// moves a ground hit seen from a few metres up by 15 to 35%.\n fn _vgsl_1d0ab8be__skyViewLutRaySphereRadial(r: f32, cosZenith: f32, radius: f32) -> f32 {\n  let b = r * cosZenith;\n  let c = (r - radius) * (r + radius);\n  let delta = b * b - c;\n  if (delta < 0.0) { return -1.0; }\n  let root = sqrt(delta);\n  let q = -(b + select(-root, root, b >= 0.0));\n  if (q == 0.0) { return 0.0; }\n  let sol0 = q;\n  let sol1 = c / q;\n  if (sol0 < 0.0 && sol1 < 0.0) { return -1.0; }\n  if (sol0 < 0.0) { return max(0.0, sol1); }\n  if (sol1 < 0.0) { return max(0.0, sol0); }\n  return max(0.0, min(sol0, sol1));\n}\n\n fn _vgsl_1d0ab8be__skyViewLutMedium(sky: _vgsl_1d0ab8be__SkyViewLut, position: vec3f) -> _vgsl_1d0ab8be__SkyViewLutMediumSample {\n  let h = max(0.0, length(position) - sky.groundRadius);\n  let rayleighDensity = exp(-h / sky.rayleighScaleHeight);\n  let mieDensity = exp(-h / sky.mieScaleHeight);\n  let ozoneDensity = max(0.0, 1.0 - abs(h - sky.ozoneCenter) / sky.ozoneWidth);\n  var medium: _vgsl_1d0ab8be__SkyViewLutMediumSample;\n  medium.mie = sky.mieScattering * mieDensity;\n  medium.rayleigh = sky.rayleighScattering * rayleighDensity;\n  medium.scattering = medium.mie + medium.rayleigh;\n  medium.extinction = medium.scattering + sky.mieAbsorption * mieDensity + sky.ozoneAbsorption * ozoneDensity;\n  return medium;\n}\n\n// cosTheta = dot(dir, sunDir): 1 looking straight at the sun.\n fn _vgsl_1d0ab8be__skyViewLutRayleighPhase(cosTheta: f32) -> f32 {\n  return 3.0 / (16.0 * _vgsl_1d0ab8be__SKY_VIEW_LUT_PI) * (1.0 + cosTheta * cosTheta);\n}\n\n// Cornette-Shanks; forward scattering peaks at cosTheta = 1.\n fn _vgsl_1d0ab8be__skyViewLutMiePhase(g: f32, cosTheta: f32) -> f32 {\n  let g2 = g * g;\n  let denom = 1.0 + g2 - 2.0 * g * cosTheta;\n  return 3.0 / (8.0 * _vgsl_1d0ab8be__SKY_VIEW_LUT_PI) * ((1.0 - g2) * (1.0 + cosTheta * cosTheta)) / ((2.0 + g2) * denom * sqrt(denom));\n}\n\n// Unit coordinate in [0, 1] to a coordinate that lands on the first and last texel centres.\n fn _vgsl_1d0ab8be__skyViewLutToSubUv(u: f32, resolution: f32) -> f32 { return (u + 0.5 / resolution) * (resolution / (resolution + 1.0)); }\n fn _vgsl_1d0ab8be__skyViewLutFromSubUv(u: f32, resolution: f32) -> f32 { return (u - 0.5 / resolution) * (resolution / (resolution - 1.0)); }\n\n// Bruneton's parametrisation: u = distance to the top boundary, v = height. Used as is (no\n// half-texel correction); u = 1 is the ray that grazes the ground.\n fn _vgsl_1d0ab8be__skyViewLutTransmittanceUv(sky: _vgsl_1d0ab8be__SkyViewLut, viewHeight: f32, viewZenithCos: f32) -> vec2f {\n  let rg = sky.groundRadius;\n  let rt = sky.atmosphereRadius;\n  let h = sqrt(max(0.0, (rt - rg) * (rt + rg)));\n  let rho = sqrt(max(0.0, (viewHeight - rg) * (viewHeight + rg)));\n  let discriminant = viewHeight * viewHeight * (viewZenithCos * viewZenithCos - 1.0) + rt * rt;\n  let d = max(0.0, -viewHeight * viewZenithCos + sqrt(max(0.0, discriminant)));\n  let dMin = rt - viewHeight;\n  let dMax = rho + h;\n  return vec2f((d - dMin) / (dMax - dMin), rho / h);\n}\n\n// Inverse of skyViewLutTransmittanceUv, for the texel at `uv`.\n \n\n// Transmittance from height `viewHeight` (km from the centre) to the top of the atmosphere along\n// the direction with zenith cosine `viewZenithCos`. Below the horizon it clamps to the grazing ray.\n fn _vgsl_1d0ab8be__skyViewLutTransmittance(sky: _vgsl_1d0ab8be__SkyViewLut, transmittance: texture_2d<f32>, samp: sampler, viewHeight: f32, viewZenithCos: f32) -> vec3f {\n  return textureSampleLevel(transmittance, samp, _vgsl_1d0ab8be__skyViewLutTransmittanceUv(sky, viewHeight, viewZenithCos), 0.0).rgb;\n}\n\n// Psi(r, muS): multiple-scattering luminance for a unit sun. The published mapping (saturate then\n// sub-uv), which is not the exact inverse of the table's texel mapping; kept on purpose.\n fn _vgsl_1d0ab8be__skyViewLutMultiScatter(sky: _vgsl_1d0ab8be__SkyViewLut, multiScatter: texture_2d<f32>, samp: sampler, viewHeight: f32, sunZenithCos: f32) -> vec3f {\n  let uv = saturate(vec2f(sunZenithCos * 0.5 + 0.5, (viewHeight - sky.groundRadius) / (sky.atmosphereRadius - sky.groundRadius)));\n  let sub = vec2f(\n    _vgsl_1d0ab8be__skyViewLutToSubUv(uv.x, _vgsl_1d0ab8be__SKY_VIEW_LUT_MULTI_SCATTER_SIZE),\n    _vgsl_1d0ab8be__skyViewLutToSubUv(uv.y, _vgsl_1d0ab8be__SKY_VIEW_LUT_MULTI_SCATTER_SIZE),\n  );\n  return textureSampleLevel(multiScatter, samp, sub, 0.0).rgb;\n}\n\n// Sky-view table lookup: latitude folded at the horizon (v = 0.5) so the horizon keeps most texels;\n// u = 0 towards the sun's azimuth, u = 1 away from it.\n \n\n// Inverse of skyViewLutSkyViewUv, for the texel at `uv`.\n fn _vgsl_1d0ab8be__skyViewLutSkyViewParams(sky: _vgsl_1d0ab8be__SkyViewLut, viewHeight: f32, uvIn: vec2f) -> _vgsl_1d0ab8be__SkyViewLutSkyViewParams {\n  let uv = vec2f(\n    _vgsl_1d0ab8be__skyViewLutFromSubUv(uvIn.x, _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_WIDTH),\n    _vgsl_1d0ab8be__skyViewLutFromSubUv(uvIn.y, _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_HEIGHT),\n  );\n  let rg = sky.groundRadius;\n  let vHorizon = sqrt(max(0.0, (viewHeight - rg) * (viewHeight + rg)));\n  // Angle from straight down to the horizon.\n  let beta = acos(clamp(vHorizon / viewHeight, -1.0, 1.0));\n  let zenithHorizon = _vgsl_1d0ab8be__SKY_VIEW_LUT_PI - beta;\n  var viewZenithCos = 0.0;\n  if (uv.y < 0.5) {\n    let coord = 1.0 - 2.0 * uv.y;\n    viewZenithCos = cos(zenithHorizon * (1.0 - coord * coord));\n  } else {\n    let coord = uv.y * 2.0 - 1.0;\n    viewZenithCos = cos(zenithHorizon + beta * coord * coord);\n  }\n  let lightViewCos = 1.0 - 2.0 * uv.x * uv.x;\n  return _vgsl_1d0ab8be__SkyViewLutSkyViewParams(viewZenithCos, lightViewCos);\n}\n\n// One pass of Hillaire's integrator along the ray from `origin` (km) in unit `dir` to the nearest of\n// the ground and the top of the atmosphere. `phases`: Rayleigh + Mie phases, else isotropic.\n// `ground`: add the sunlit ground where the ray ends on it. `multi`: add the multi-scatter term read\n// from `multiScatter` (any texture may be passed when false). Scales with sky.sunIlluminance.\n fn _vgsl_1d0ab8be__skyViewLutIntegrate(\n  sky: _vgsl_1d0ab8be__SkyViewLut, origin: vec3f, dir: vec3f, sunDir: vec3f, sampleCount: u32,\n  phases: bool, ground: bool, multi: bool,\n  transmittance: texture_2d<f32>, multiScatter: texture_2d<f32>, samp: sampler,\n) -> _vgsl_1d0ab8be__SkyViewLutIntegration {\n  var result = _vgsl_1d0ab8be__SkyViewLutIntegration(vec3f(0.0), vec3f(1.0), vec3f(0.0));\n  // Every caller passes an origin on the y axis (the observer, or a table's sample height): its radius\n  // is then origin.y exactly, which length(origin) is not always (see skyViewLutRaySphereRadial).\n  let onAxis = origin.x == 0.0 && origin.z == 0.0;\n  let r = select(length(origin), abs(origin.y), onAxis);\n  let cosZenith = select(dot(dir, origin) / r, dir.y * sign(origin.y), onAxis);\n  let tBottom = _vgsl_1d0ab8be__skyViewLutRaySphereRadial(r, cosZenith, sky.groundRadius);\n  let tTop = _vgsl_1d0ab8be__skyViewLutRaySphereRadial(r, cosZenith, sky.atmosphereRadius);\n  var tMax = 0.0;\n  if (tBottom < 0.0) {\n    if (tTop < 0.0) { return result; }\n    tMax = tTop;\n  } else {\n    tMax = tBottom;\n    if (tTop > 0.0) { tMax = min(tTop, tBottom); }\n  }\n  let hitsGround = tBottom >= 0.0 && tMax >= tBottom;\n\n  let cosTheta = dot(dir, sunDir);\n  let phaseMie = _vgsl_1d0ab8be__skyViewLutMiePhase(sky.mieG, cosTheta);\n  let phaseRayleigh = _vgsl_1d0ab8be__skyViewLutRayleighPhase(cosTheta);\n  let isotropic = 1.0 / (4.0 * _vgsl_1d0ab8be__SKY_VIEW_LUT_PI);\n\n  let dt = tMax / f32(sampleCount);\n  var throughput = vec3f(1.0);\n  var luminance = vec3f(0.0);\n  var scatteredFraction = vec3f(0.0);\n  for (var i = 0u; i < sampleCount; i++) {\n    let t = (f32(i) + 0.3) * dt;\n    let position = origin + t * dir;\n    let medium = _vgsl_1d0ab8be__skyViewLutMedium(sky, position);\n    let viewHeight = length(position);\n    let up = position / viewHeight;\n    let sunZenithCos = dot(sunDir, up);\n    let sunTransmittance = _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, samp, viewHeight, sunZenithCos);\n    let planetShadow = select(1.0, 0.0, _vgsl_1d0ab8be__skyViewLutRaySphere(position + up * _vgsl_1d0ab8be__SKY_VIEW_LUT_PLANET_RADIUS_OFFSET, sunDir, sky.groundRadius) >= 0.0);\n    var multiScattered = vec3f(0.0);\n    if (multi) { multiScattered = _vgsl_1d0ab8be__skyViewLutMultiScatter(sky, multiScatter, samp, viewHeight, sunZenithCos); }\n    var phaseTimesScattering = medium.scattering * isotropic;\n    if (phases) { phaseTimesScattering = medium.mie * phaseMie + medium.rayleigh * phaseRayleigh; }\n    let scattered = sky.sunIlluminance * (planetShadow * sunTransmittance * phaseTimesScattering + multiScattered * medium.scattering);\n    let extinction = max(medium.extinction, vec3f(1e-7));\n    let stepTransmittance = exp(-extinction * dt);\n    // Energy-conserving step: integral of scattered * transmittance over the segment.\n    luminance += throughput * (scattered - scattered * stepTransmittance) / extinction;\n    scatteredFraction += throughput * (medium.scattering - medium.scattering * stepTransmittance) / extinction;\n    throughput *= stepTransmittance;\n  }\n\n  if (ground && hitsGround) {\n    let position = origin + tBottom * dir;\n    let up = normalize(position);\n    let sunZenithCos = dot(sunDir, up);\n    let sunTransmittance = _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, samp, sky.groundRadius, sunZenithCos);\n    luminance += sky.sunIlluminance * sunTransmittance * throughput * max(sunZenithCos, 0.0) * sky.groundAlbedo / _vgsl_1d0ab8be__SKY_VIEW_LUT_PI;\n  }\n\n  result.luminance = luminance;\n  result.transmittance = throughput;\n  result.scatteredFraction = scatteredFraction;\n  return result;\n}\n",
	reflection: {
		bindings: [
			{
				group: 0,
				binding: 0,
				name: "sky",
				mangledName: "sky",
				type: {
					kind: "identifier",
					name: "_vgsl_1d0ab8be__SkyViewLut",
					mangledName: "_vgsl_bc04a43b___vgsl_1d0ab8be__SkyViewLut"
				},
				kind: "buffer",
				addressSpace: "uniform",
				struct: {
					name: "_vgsl_1d0ab8be__SkyViewLut",
					mangledName: "_vgsl_bc04a43b___vgsl_1d0ab8be__SkyViewLut",
					members: [
						{
							name: "rayleighScattering",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "rayleighScaleHeight",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "mieScattering",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "mieScaleHeight",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "mieAbsorption",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "mieG",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "ozoneAbsorption",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "ozoneCenter",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "groundAlbedo",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "ozoneWidth",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "sunIlluminance",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "groundRadius",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "sunDirection",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "atmosphereRadius",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "observerHeight",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "sunAngularRadius",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "_pad0",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "_pad1",
							type: {
								kind: "scalar",
								name: "f32"
							}
						}
					]
				},
				layout: {
					name: "sky",
					mangledName: "sky",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "identifier",
						name: "_vgsl_1d0ab8be__SkyViewLut",
						mangledName: "_vgsl_bc04a43b___vgsl_1d0ab8be__SkyViewLut"
					},
					align: 16,
					size: 128,
					members: [
						{
							name: "rayleighScattering",
							offset: 0,
							align: 16,
							size: 12,
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "rayleighScattering",
								mangledName: "rayleighScattering",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 3,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 12
							}
						},
						{
							name: "rayleighScaleHeight",
							offset: 12,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "rayleighScaleHeight",
								mangledName: "rayleighScaleHeight",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "mieScattering",
							offset: 16,
							align: 16,
							size: 12,
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "mieScattering",
								mangledName: "mieScattering",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 3,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 12
							}
						},
						{
							name: "mieScaleHeight",
							offset: 28,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "mieScaleHeight",
								mangledName: "mieScaleHeight",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "mieAbsorption",
							offset: 32,
							align: 16,
							size: 12,
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "mieAbsorption",
								mangledName: "mieAbsorption",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 3,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 12
							}
						},
						{
							name: "mieG",
							offset: 44,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "mieG",
								mangledName: "mieG",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "ozoneAbsorption",
							offset: 48,
							align: 16,
							size: 12,
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "ozoneAbsorption",
								mangledName: "ozoneAbsorption",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 3,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 12
							}
						},
						{
							name: "ozoneCenter",
							offset: 60,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "ozoneCenter",
								mangledName: "ozoneCenter",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "groundAlbedo",
							offset: 64,
							align: 16,
							size: 12,
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "groundAlbedo",
								mangledName: "groundAlbedo",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 3,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 12
							}
						},
						{
							name: "ozoneWidth",
							offset: 76,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "ozoneWidth",
								mangledName: "ozoneWidth",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "sunIlluminance",
							offset: 80,
							align: 16,
							size: 12,
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "sunIlluminance",
								mangledName: "sunIlluminance",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 3,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 12
							}
						},
						{
							name: "groundRadius",
							offset: 92,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "groundRadius",
								mangledName: "groundRadius",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "sunDirection",
							offset: 96,
							align: 16,
							size: 12,
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "sunDirection",
								mangledName: "sunDirection",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 3,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 12
							}
						},
						{
							name: "atmosphereRadius",
							offset: 108,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "atmosphereRadius",
								mangledName: "atmosphereRadius",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "observerHeight",
							offset: 112,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "observerHeight",
								mangledName: "observerHeight",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "sunAngularRadius",
							offset: 116,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "sunAngularRadius",
								mangledName: "sunAngularRadius",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "_pad0",
							offset: 120,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "_pad0",
								mangledName: "_pad0",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "_pad1",
							offset: 124,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "_pad1",
								mangledName: "_pad1",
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
						minBindingSize: 128
					}
				}
			},
			{
				group: 0,
				binding: 1,
				name: "transmittance",
				mangledName: "transmittance",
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
				name: "multiScatter",
				mangledName: "multiScatter",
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
				binding: 3,
				name: "samp",
				mangledName: "samp",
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
				},
				{
					group: 0,
					binding: 3
				}
			],
			samplingPairs: [{
				texture: {
					group: 0,
					binding: 1
				},
				sampler: {
					group: 0,
					binding: 3
				},
				mode: "filtering"
			}, {
				texture: {
					group: 0,
					binding: 2
				},
				sampler: {
					group: 0,
					binding: 3
				},
				mode: "filtering"
			}]
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [
			{
				name: "_vgsl_1d0ab8be__SkyViewLut",
				mangledName: "_vgsl_bc04a43b___vgsl_1d0ab8be__SkyViewLut",
				members: [
					{
						name: "rayleighScattering",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "rayleighScaleHeight",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "mieScattering",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "mieScaleHeight",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "mieAbsorption",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "mieG",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "ozoneAbsorption",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "ozoneCenter",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "groundAlbedo",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "ozoneWidth",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "sunIlluminance",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "groundRadius",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "sunDirection",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "atmosphereRadius",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "observerHeight",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "sunAngularRadius",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "_pad0",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "_pad1",
						type: {
							kind: "scalar",
							name: "f32"
						}
					}
				]
			},
			{
				name: "_vgsl_1d0ab8be__SkyViewLutMediumSample",
				mangledName: "_vgsl_bc04a43b___vgsl_1d0ab8be__SkyViewLutMediumSample",
				members: [
					{
						name: "scattering",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "extinction",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "mie",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "rayleigh",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			},
			{
				name: "_vgsl_1d0ab8be__SkyViewLutIntegration",
				mangledName: "_vgsl_bc04a43b___vgsl_1d0ab8be__SkyViewLutIntegration",
				members: [
					{
						name: "luminance",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "transmittance",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "scatteredFraction",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			},
			{
				name: "_vgsl_1d0ab8be__SkyViewLutSkyViewParams",
				mangledName: "_vgsl_bc04a43b___vgsl_1d0ab8be__SkyViewLutSkyViewParams",
				members: [{
					name: "viewZenithCos",
					type: {
						kind: "scalar",
						name: "f32"
					}
				}, {
					name: "lightViewCos",
					type: {
						kind: "scalar",
						name: "f32"
					}
				}]
			}
		],
		hostShareableLayouts: [{
			name: "sky",
			mangledName: "sky",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "identifier",
				name: "_vgsl_1d0ab8be__SkyViewLut",
				mangledName: "_vgsl_bc04a43b___vgsl_1d0ab8be__SkyViewLut"
			},
			align: 16,
			size: 128,
			members: [
				{
					name: "rayleighScattering",
					offset: 0,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "rayleighScattering",
						mangledName: "rayleighScattering",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "rayleighScaleHeight",
					offset: 12,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "rayleighScaleHeight",
						mangledName: "rayleighScaleHeight",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "mieScattering",
					offset: 16,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "mieScattering",
						mangledName: "mieScattering",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "mieScaleHeight",
					offset: 28,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "mieScaleHeight",
						mangledName: "mieScaleHeight",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "mieAbsorption",
					offset: 32,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "mieAbsorption",
						mangledName: "mieAbsorption",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "mieG",
					offset: 44,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "mieG",
						mangledName: "mieG",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "ozoneAbsorption",
					offset: 48,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "ozoneAbsorption",
						mangledName: "ozoneAbsorption",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "ozoneCenter",
					offset: 60,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "ozoneCenter",
						mangledName: "ozoneCenter",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "groundAlbedo",
					offset: 64,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "groundAlbedo",
						mangledName: "groundAlbedo",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "ozoneWidth",
					offset: 76,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "ozoneWidth",
						mangledName: "ozoneWidth",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "sunIlluminance",
					offset: 80,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "sunIlluminance",
						mangledName: "sunIlluminance",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "groundRadius",
					offset: 92,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "groundRadius",
						mangledName: "groundRadius",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "sunDirection",
					offset: 96,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "sunDirection",
						mangledName: "sunDirection",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "atmosphereRadius",
					offset: 108,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "atmosphereRadius",
						mangledName: "atmosphereRadius",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "observerHeight",
					offset: 112,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "observerHeight",
						mangledName: "observerHeight",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "sunAngularRadius",
					offset: 116,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "sunAngularRadius",
						mangledName: "sunAngularRadius",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "_pad0",
					offset: 120,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "_pad0",
						mangledName: "_pad0",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "_pad1",
					offset: 124,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "_pad1",
						mangledName: "_pad1",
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
	sourceChecksum: "fnv1a64-utf16le-v1:6213315731d79839",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [
		{
			name: "skyViewLutRaySphere",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutRaySphere",
			parameterNames: [
				"origin",
				"dir",
				"radius"
			]
		},
		{
			name: "skyViewLutRaySphereRadial",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutRaySphereRadial",
			parameterNames: [
				"r",
				"cosZenith",
				"radius"
			]
		},
		{
			name: "skyViewLutMedium",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutMedium",
			parameterNames: ["sky", "position"]
		},
		{
			name: "skyViewLutRayleighPhase",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutRayleighPhase",
			parameterNames: ["cosTheta"]
		},
		{
			name: "skyViewLutMiePhase",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutMiePhase",
			parameterNames: ["g", "cosTheta"]
		},
		{
			name: "skyViewLutToSubUv",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutToSubUv",
			parameterNames: ["u", "resolution"]
		},
		{
			name: "skyViewLutFromSubUv",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutFromSubUv",
			parameterNames: ["u", "resolution"]
		},
		{
			name: "skyViewLutTransmittanceUv",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutTransmittanceUv",
			parameterNames: [
				"sky",
				"viewHeight",
				"viewZenithCos"
			]
		},
		{
			name: "skyViewLutTransmittance",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutTransmittance",
			parameterNames: [
				"sky",
				"transmittance",
				"samp",
				"viewHeight",
				"viewZenithCos"
			]
		},
		{
			name: "skyViewLutMultiScatter",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutMultiScatter",
			parameterNames: [
				"sky",
				"multiScatter",
				"samp",
				"viewHeight",
				"sunZenithCos"
			]
		},
		{
			name: "skyViewLutSkyViewParams",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutSkyViewParams",
			parameterNames: [
				"sky",
				"viewHeight",
				"uvIn"
			]
		},
		{
			name: "skyViewLutIntegrate",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutIntegrate",
			parameterNames: [
				"sky",
				"origin",
				"dir",
				"sunDir",
				"sampleCount",
				"phases",
				"ground",
				"multi",
				"transmittance",
				"multiScatter",
				"samp"
			]
		}
	]
}), 
// realistic-ocean/sky-view-lut/passes/transmittance-lut.wgsl
t3 = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(t3), e), n3 = /* @__PURE__ */ t3({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\sky-view-lut\\passes\\transmittance-lut.wgsl\n// Entry shader of the transmittance pass (fullscreen effect into the 256 x 64 rgba16float target).\n// Texel (i, j) holds exp(-optical depth) from its (height, zenith cosine) to the top of the\n// atmosphere, integrated with 40 midpoint steps. Extracted from\n// apps/docs/registry/examples/atmosphere/transmittance-lut.wgsl.\n        \n\n@group(0) @binding(0) var<uniform> sky: _vgsl_1d0ab8be__SkyViewLut;\n\nconst _vgsl_2d397ec8__STEPS: u32 = 40u;\n\n@fragment\nfn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {\n  let p = sky;\n  let params = _vgsl_1d0ab8be__skyViewLutTransmittanceParams(p, uv);\n  let origin = vec3f(0.0, params.viewHeight, 0.0);\n  let dir = vec3f(sqrt(max(0.0, 1.0 - params.viewZenithCos * params.viewZenithCos)), params.viewZenithCos, 0.0);\n  let tTop = _vgsl_1d0ab8be__skyViewLutRaySphere(origin, dir, p.atmosphereRadius);\n  if (tTop <= 0.0) { return vec4f(1.0); }\n  let dt = tTop / f32(_vgsl_2d397ec8__STEPS);\n  var opticalDepth = vec3f(0.0);\n  for (var i = 0u; i < _vgsl_2d397ec8__STEPS; i++) {\n    let position = origin + (f32(i) + 0.5) * dt * dir;\n    opticalDepth += _vgsl_1d0ab8be__skyViewLutMedium(p, position).extinction * dt;\n  }\n  return vec4f(exp(-opticalDepth), 1.0);\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\sky-view-lut\\sky-view-lut.wgsl\n// Physically based clear sky: S. Hillaire, \"A Scalable and Production Ready Sky and Atmosphere\n// Rendering Technique\", EGSR 2020. Extracted from apps/docs/registry/examples/atmosphere/ (MIT), reduced to\n// the transmittance, multi-scattering and sky-view tables.\n//\n// Pure module: no bindings, no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up; the observer stands at (0, observerHeight, 0). Directions are unit\n// vectors; `direction` points from the observer out into the sky and `sunDirection` towards the sun.\n// Radiance is relative to `sunIlluminance`; every output is linear.\n\n \n// Samples of the planet-shadow test start this far (km) above the sample point.\n \n \n \n \n\n// 128 bytes, eight rows of vec3f + f32. The caller's uniform; `skyViewLutUniform(sky)` fills it.\n struct _vgsl_1d0ab8be__SkyViewLut {\n  rayleighScattering: vec3f, rayleighScaleHeight: f32,\n  mieScattering: vec3f, mieScaleHeight: f32,\n  mieAbsorption: vec3f, mieG: f32,\n  ozoneAbsorption: vec3f, ozoneCenter: f32,\n  groundAlbedo: vec3f, ozoneWidth: f32,\n  sunIlluminance: vec3f, groundRadius: f32,\n  sunDirection: vec3f, atmosphereRadius: f32,\n  // Km from the planet centre: groundRadius + altitude / 1000.\n  observerHeight: f32, sunAngularRadius: f32, _pad0: f32, _pad1: f32,\n}\n\n// Scattering and extinction coefficients (per km) at one point.\n struct _vgsl_1d0ab8be__SkyViewLutMediumSample { scattering: vec3f, extinction: vec3f, mie: vec3f, rayleigh: vec3f }\n// Result of one integration along a ray: in-scattered luminance, transmittance to the ray's end, and\n// the fraction of light scattered once (the ratio of the multiple-scattering series).\n \n \n struct _vgsl_1d0ab8be__SkyViewLutTransmittanceParams { viewHeight: f32, viewZenithCos: f32 }\n\n// ---------------------------------------------------------------------------------------------\n// What an experience calls.\n\n// Radiance of the sky seen along unit world `direction`, without the sun disc. Below the horizon\n// only the air between the observer and the ground: cover it, or clamp direction.y to 0 first.\n \n\n// Radiance of the sun disc along `direction`: sunIlluminance * T / solidAngle inside the disc,\n// smoothed over the outer 10% of its radius, 0 outside and 0 below the horizon. Not clamped.\n \n\n// Sunlight reaching the observer, per unit area facing the sun. Fades out as the disc sets: half\n// when its centre is on the horizon, 0 once the whole disc is below it.\n \n\n// Mean sky radiance of five directions (the zenith and four 30 degrees above the horizon, every\n// 90 degrees of azimuth from the sun's): the sky irradiance on a horizontal surface over pi, without\n// the sun. Five lookups: call it per vertex or once per frame.\n \n\n// NOT physical: an artistic fade of a distant surface into the sky just above the horizon, so a sea\n// does not end in a hard line. `direction` points from the eye to the surface point (unit);\n// `halfDistance` is the distance in metres at which half of `surface` has been replaced: the sky\n// takes 1 - 2^(-distance / halfDistance) of the result. Returns `surface` unchanged when\n// `distance <= 0` or `halfDistance <= 0`. A `direction` with no horizontal part (length under 1e-6)\n// fades towards the sun's azimuth, as skyViewLutLuminance reads such a direction (+x when the sun\n// has none either). Aerial perspective is not this: see the README.\n \n\n// ---------------------------------------------------------------------------------------------\n// What the passes use.\n\n// Cosine between the horizontal parts of `a` and `b`; 1 when either has (almost) none.\n \n\n// Nearest non-negative distance along unit `dir` from `origin` to the sphere of `radius` centred at\n// the origin, or -1 when the ray misses it. Written to keep its digits in f32: c = (r - R)(r + R)\n// instead of r^2 - R^2 (both about 4e7 here), and the near root as c / q instead of -b - sqrt(...).\n fn _vgsl_1d0ab8be__skyViewLutRaySphere(origin: vec3f, dir: vec3f, radius: f32) -> f32 {\n  let r = length(origin);\n  let b = dot(dir, origin);\n  let c = (r - radius) * (r + radius);\n  let delta = b * b - c;\n  if (delta < 0.0) { return -1.0; }\n  let root = sqrt(delta);\n  let q = -(b + select(-root, root, b >= 0.0));\n  if (q == 0.0) { return 0.0; }\n  let sol0 = q;\n  let sol1 = c / q;\n  if (sol0 < 0.0 && sol1 < 0.0) { return -1.0; }\n  if (sol0 < 0.0) { return max(0.0, sol1); }\n  if (sol1 < 0.0) { return max(0.0, sol0); }\n  return max(0.0, min(sol0, sol1));\n}\n\n// The same distance for a ray from a point at radius `r` km on the y axis (the observer), with\n// `cosZenith` = dir.y. `r` is passed instead of taken as length(origin): near the planet's radius,\n// length(vec3f(0, r, 0)) can come back one f32 step (0.49 m) off at about a quarter of heights, which\n// moves a ground hit seen from a few metres up by 15 to 35%.\n \n\n fn _vgsl_1d0ab8be__skyViewLutMedium(sky: _vgsl_1d0ab8be__SkyViewLut, position: vec3f) -> _vgsl_1d0ab8be__SkyViewLutMediumSample {\n  let h = max(0.0, length(position) - sky.groundRadius);\n  let rayleighDensity = exp(-h / sky.rayleighScaleHeight);\n  let mieDensity = exp(-h / sky.mieScaleHeight);\n  let ozoneDensity = max(0.0, 1.0 - abs(h - sky.ozoneCenter) / sky.ozoneWidth);\n  var medium: _vgsl_1d0ab8be__SkyViewLutMediumSample;\n  medium.mie = sky.mieScattering * mieDensity;\n  medium.rayleigh = sky.rayleighScattering * rayleighDensity;\n  medium.scattering = medium.mie + medium.rayleigh;\n  medium.extinction = medium.scattering + sky.mieAbsorption * mieDensity + sky.ozoneAbsorption * ozoneDensity;\n  return medium;\n}\n\n// cosTheta = dot(dir, sunDir): 1 looking straight at the sun.\n \n\n// Cornette-Shanks; forward scattering peaks at cosTheta = 1.\n \n\n// Unit coordinate in [0, 1] to a coordinate that lands on the first and last texel centres.\n \n \n\n// Bruneton's parametrisation: u = distance to the top boundary, v = height. Used as is (no\n// half-texel correction); u = 1 is the ray that grazes the ground.\n \n\n// Inverse of skyViewLutTransmittanceUv, for the texel at `uv`.\n fn _vgsl_1d0ab8be__skyViewLutTransmittanceParams(sky: _vgsl_1d0ab8be__SkyViewLut, uv: vec2f) -> _vgsl_1d0ab8be__SkyViewLutTransmittanceParams {\n  let rg = sky.groundRadius;\n  let rt = sky.atmosphereRadius;\n  let h = sqrt((rt - rg) * (rt + rg));\n  let rho = h * uv.y;\n  let viewHeight = sqrt(rho * rho + rg * rg);\n  let dMin = rt - viewHeight;\n  let dMax = rho + h;\n  let d = dMin + uv.x * (dMax - dMin);\n  var viewZenithCos = 1.0;\n  if (d > 0.0) { viewZenithCos = (h * h - rho * rho - d * d) / (2.0 * viewHeight * d); }\n  return _vgsl_1d0ab8be__SkyViewLutTransmittanceParams(viewHeight, clamp(viewZenithCos, -1.0, 1.0));\n}\n\n// Transmittance from height `viewHeight` (km from the centre) to the top of the atmosphere along\n// the direction with zenith cosine `viewZenithCos`. Below the horizon it clamps to the grazing ray.\n \n\n// Psi(r, muS): multiple-scattering luminance for a unit sun. The published mapping (saturate then\n// sub-uv), which is not the exact inverse of the table's texel mapping; kept on purpose.\n \n\n// Sky-view table lookup: latitude folded at the horizon (v = 0.5) so the horizon keeps most texels;\n// u = 0 towards the sun's azimuth, u = 1 away from it.\n \n\n// Inverse of skyViewLutSkyViewUv, for the texel at `uv`.\n \n\n// One pass of Hillaire's integrator along the ray from `origin` (km) in unit `dir` to the nearest of\n// the ground and the top of the atmosphere. `phases`: Rayleigh + Mie phases, else isotropic.\n// `ground`: add the sunlit ground where the ray ends on it. `multi`: add the multi-scatter term read\n// from `multiScatter` (any texture may be passed when false). Scales with sky.sunIlluminance.\n \n",
	reflection: {
		bindings: [{
			group: 0,
			binding: 0,
			name: "sky",
			mangledName: "sky",
			type: {
				kind: "identifier",
				name: "_vgsl_1d0ab8be__SkyViewLut",
				mangledName: "_vgsl_441816b2___vgsl_1d0ab8be__SkyViewLut"
			},
			kind: "buffer",
			addressSpace: "uniform",
			struct: {
				name: "_vgsl_1d0ab8be__SkyViewLut",
				mangledName: "_vgsl_441816b2___vgsl_1d0ab8be__SkyViewLut",
				members: [
					{
						name: "rayleighScattering",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "rayleighScaleHeight",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "mieScattering",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "mieScaleHeight",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "mieAbsorption",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "mieG",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "ozoneAbsorption",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "ozoneCenter",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "groundAlbedo",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "ozoneWidth",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "sunIlluminance",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "groundRadius",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "sunDirection",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "atmosphereRadius",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "observerHeight",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "sunAngularRadius",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "_pad0",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "_pad1",
						type: {
							kind: "scalar",
							name: "f32"
						}
					}
				]
			},
			layout: {
				name: "sky",
				mangledName: "sky",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "identifier",
					name: "_vgsl_1d0ab8be__SkyViewLut",
					mangledName: "_vgsl_441816b2___vgsl_1d0ab8be__SkyViewLut"
				},
				align: 16,
				size: 128,
				members: [
					{
						name: "rayleighScattering",
						offset: 0,
						align: 16,
						size: 12,
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "rayleighScattering",
							mangledName: "rayleighScattering",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 12
						}
					},
					{
						name: "rayleighScaleHeight",
						offset: 12,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "rayleighScaleHeight",
							mangledName: "rayleighScaleHeight",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "mieScattering",
						offset: 16,
						align: 16,
						size: 12,
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "mieScattering",
							mangledName: "mieScattering",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 12
						}
					},
					{
						name: "mieScaleHeight",
						offset: 28,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "mieScaleHeight",
							mangledName: "mieScaleHeight",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "mieAbsorption",
						offset: 32,
						align: 16,
						size: 12,
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "mieAbsorption",
							mangledName: "mieAbsorption",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 12
						}
					},
					{
						name: "mieG",
						offset: 44,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "mieG",
							mangledName: "mieG",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "ozoneAbsorption",
						offset: 48,
						align: 16,
						size: 12,
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "ozoneAbsorption",
							mangledName: "ozoneAbsorption",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 12
						}
					},
					{
						name: "ozoneCenter",
						offset: 60,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "ozoneCenter",
							mangledName: "ozoneCenter",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "groundAlbedo",
						offset: 64,
						align: 16,
						size: 12,
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "groundAlbedo",
							mangledName: "groundAlbedo",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 12
						}
					},
					{
						name: "ozoneWidth",
						offset: 76,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "ozoneWidth",
							mangledName: "ozoneWidth",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "sunIlluminance",
						offset: 80,
						align: 16,
						size: 12,
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "sunIlluminance",
							mangledName: "sunIlluminance",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 12
						}
					},
					{
						name: "groundRadius",
						offset: 92,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "groundRadius",
							mangledName: "groundRadius",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "sunDirection",
						offset: 96,
						align: 16,
						size: 12,
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "sunDirection",
							mangledName: "sunDirection",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 12
						}
					},
					{
						name: "atmosphereRadius",
						offset: 108,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "atmosphereRadius",
							mangledName: "atmosphereRadius",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "observerHeight",
						offset: 112,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "observerHeight",
							mangledName: "observerHeight",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "sunAngularRadius",
						offset: 116,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "sunAngularRadius",
							mangledName: "sunAngularRadius",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "_pad0",
						offset: 120,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "_pad0",
							mangledName: "_pad0",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "_pad1",
						offset: 124,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "_pad1",
							mangledName: "_pad1",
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
					minBindingSize: 128
				}
			}
		}],
		entryPoints: [{
			name: "fs_main",
			mangledName: "fs_main",
			stage: "fragment",
			bindings: [{
				group: 0,
				binding: 0
			}],
			samplingPairs: []
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [
			{
				name: "_vgsl_1d0ab8be__SkyViewLut",
				mangledName: "_vgsl_441816b2___vgsl_1d0ab8be__SkyViewLut",
				members: [
					{
						name: "rayleighScattering",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "rayleighScaleHeight",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "mieScattering",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "mieScaleHeight",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "mieAbsorption",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "mieG",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "ozoneAbsorption",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "ozoneCenter",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "groundAlbedo",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "ozoneWidth",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "sunIlluminance",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "groundRadius",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "sunDirection",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "atmosphereRadius",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "observerHeight",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "sunAngularRadius",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "_pad0",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "_pad1",
						type: {
							kind: "scalar",
							name: "f32"
						}
					}
				]
			},
			{
				name: "_vgsl_1d0ab8be__SkyViewLutMediumSample",
				mangledName: "_vgsl_441816b2___vgsl_1d0ab8be__SkyViewLutMediumSample",
				members: [
					{
						name: "scattering",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "extinction",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "mie",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "rayleigh",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			},
			{
				name: "_vgsl_1d0ab8be__SkyViewLutTransmittanceParams",
				mangledName: "_vgsl_441816b2___vgsl_1d0ab8be__SkyViewLutTransmittanceParams",
				members: [{
					name: "viewHeight",
					type: {
						kind: "scalar",
						name: "f32"
					}
				}, {
					name: "viewZenithCos",
					type: {
						kind: "scalar",
						name: "f32"
					}
				}]
			}
		],
		hostShareableLayouts: [{
			name: "sky",
			mangledName: "sky",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "identifier",
				name: "_vgsl_1d0ab8be__SkyViewLut",
				mangledName: "_vgsl_441816b2___vgsl_1d0ab8be__SkyViewLut"
			},
			align: 16,
			size: 128,
			members: [
				{
					name: "rayleighScattering",
					offset: 0,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "rayleighScattering",
						mangledName: "rayleighScattering",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "rayleighScaleHeight",
					offset: 12,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "rayleighScaleHeight",
						mangledName: "rayleighScaleHeight",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "mieScattering",
					offset: 16,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "mieScattering",
						mangledName: "mieScattering",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "mieScaleHeight",
					offset: 28,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "mieScaleHeight",
						mangledName: "mieScaleHeight",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "mieAbsorption",
					offset: 32,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "mieAbsorption",
						mangledName: "mieAbsorption",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "mieG",
					offset: 44,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "mieG",
						mangledName: "mieG",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "ozoneAbsorption",
					offset: 48,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "ozoneAbsorption",
						mangledName: "ozoneAbsorption",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "ozoneCenter",
					offset: 60,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "ozoneCenter",
						mangledName: "ozoneCenter",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "groundAlbedo",
					offset: 64,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "groundAlbedo",
						mangledName: "groundAlbedo",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "ozoneWidth",
					offset: 76,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "ozoneWidth",
						mangledName: "ozoneWidth",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "sunIlluminance",
					offset: 80,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "sunIlluminance",
						mangledName: "sunIlluminance",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "groundRadius",
					offset: 92,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "groundRadius",
						mangledName: "groundRadius",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "sunDirection",
					offset: 96,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "sunDirection",
						mangledName: "sunDirection",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "atmosphereRadius",
					offset: 108,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "atmosphereRadius",
						mangledName: "atmosphereRadius",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "observerHeight",
					offset: 112,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "observerHeight",
						mangledName: "observerHeight",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "sunAngularRadius",
					offset: 116,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "sunAngularRadius",
						mangledName: "sunAngularRadius",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "_pad0",
					offset: 120,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "_pad0",
						mangledName: "_pad0",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "_pad1",
					offset: 124,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "_pad1",
						mangledName: "_pad1",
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
	sourceChecksum: "fnv1a64-utf16le-v1:d9382c78580cac28",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [
		{
			name: "skyViewLutRaySphere",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutRaySphere",
			parameterNames: [
				"origin",
				"dir",
				"radius"
			]
		},
		{
			name: "skyViewLutMedium",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutMedium",
			parameterNames: ["sky", "position"]
		},
		{
			name: "skyViewLutTransmittanceParams",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutTransmittanceParams",
			parameterNames: ["sky", "uv"]
		}
	]
}), 
// realistic-ocean/sky-view-lut/sky-view-lut.ts
r3 = [256, 64], i3 = [192, 108], a3 = "rgba16float", o3 = "sky-view-lut", s3 = {
	groundRadius: 6360,
	atmosphereRadius: 6460,
	rayleighScattering: [
		.005802,
		.013558,
		.0331
	],
	rayleighScaleHeight: 8,
	mieScattering: [
		.003996,
		.003996,
		.003996
	],
	mieAbsorption: [
		.0044,
		.0044,
		.0044
	],
	mieScaleHeight: 1.2,
	mieG: .8,
	ozoneAbsorption: [
		65e-5,
		.001881,
		85e-6
	],
	ozoneCenter: 25,
	ozoneWidth: 15,
	groundAlbedo: [
		.3,
		.3,
		.3
	]
}, c3 = [
	"rayleighScattering",
	"mieScattering",
	"mieAbsorption",
	"ozoneAbsorption",
	"groundAlbedo"
], l3 = [
	"groundRadius",
	"atmosphereRadius",
	"rayleighScaleHeight",
	"mieScaleHeight",
	"mieG",
	"ozoneCenter",
	"ozoneWidth"
], u3 = c3, d3 = [
	"rayleighScaleHeight",
	"mieScaleHeight",
	"ozoneWidth"
], f3 = /* @__PURE__ */ new WeakMap();
async function p3(e, t) {
	let n = e6(void 0, t), r = [], i = [], a = [], o = [], s = () => function(e) {
		for (let t of e.kernels) t.dispose();
		for (let t of e.effects) t.dispose();
		for (let t of e.targets) {
			let e = t;
			if (e.destroy) e.destroy();
			else for (let e of t.colors) e.destroy();
		}
		for (let t of e.textures) t.destroy();
	}({
		effects: r,
		kernels: i,
		targets: a,
		textures: o
	}), c = op(e, {
		minFilter: "linear",
		magFilter: "linear",
		addressModeU: "clamp-to-edge",
		addressModeV: "clamp-to-edge"
	}), l, u, d, f, p, m;
	try {
		let t = _3(n);
		l = h3(a, s0(e, {
			size: r3,
			format: a3,
			label: `${o3}-transmittance`
		})), u = h3(o, ev(e, {
			kind: "2d",
			usage: ["texture_binding", "storage_binding"],
			size: [32, 32],
			format: a3,
			label: `${o3}-multiscatter`
		})), d = h3(a, s0(e, {
			size: i3,
			format: a3,
			label: `${o3}-sky-view`
		})), f = h3(r, u_(e, n3, {
			label: `${o3}-transmittance`,
			set: { sky: t }
		})), p = h3(i, g_(e, g4, {
			label: `${o3}-multiscatter`,
			set: {
				sky: t,
				transmittance: l,
				samp: c,
				multiScatter: u
			}
		})), m = h3(r, u_(e, e3, {
			label: `${o3}-sky-view`,
			set: {
				sky: t,
				transmittance: l,
				multiScatter: u,
				samp: c
			}
		})), await Promise.all([
			f.compile(l),
			p.compile(),
			m.compile(d)
		]);
	} catch (e) {
		try {
			s();
		} catch {}
		throw e;
	}
	let h, g = !1;
	function _(e) {
		if (g) throw Error(`${o3}: ${e} called after dispose(): the item was disposed.`);
	}
	let v = {
		encode(e) {
			_("encode");
			let t = h === void 0 || !function(e, t) {
				return l3.every((n) => e[n] === t[n]) && c3.every((n) => i6(e[n], t[n]));
			}(h.medium, n.medium);
			if (!t && h.sunY === n.sunDirection[1] && h.observerHeight === g3(n) && i6(h.sunIlluminance, n.sunIlluminance)) return;
			let r = _3(n);
			t && (f.set({ sky: r }), e.pass(l, f), p.set({ sky: r }), e.computePass({ label: `${o3}-multiscatter` }, (e) => {
				e.dispatch(p, 32, 32, 1);
			})), m.set({ sky: r }), e.pass(d, m), h = {
				medium: r6(n.medium),
				sunY: n.sunDirection[1],
				observerHeight: g3(n),
				sunIlluminance: [...n.sunIlluminance]
			};
		},
		set(e) {
			_("set"), n = e6(n, e);
		},
		dispose() {
			g || (g = !0, s());
		},
		transmittance: l,
		multiScatter: u,
		skyView: d,
		sampler: c
	};
	return f3.set(v, () => (_("skyViewLutUniform"), _3(n))), v;
}
function m3(e) {
	let t = f3.get(e);
	if (!t) throw Error(`${o3}: skyViewLutUniform needs an item made by createSkyViewLut.`);
	return t();
}
function h3(e, t) {
	return e.push(t), t;
}
function g3(e) {
	return Math.fround(e.medium.groundRadius + e.altitude / 1e3);
}
function _3(e) {
	let { medium: t } = e;
	return {
		rayleighScattering: [...t.rayleighScattering],
		rayleighScaleHeight: t.rayleighScaleHeight,
		mieScattering: [...t.mieScattering],
		mieScaleHeight: t.mieScaleHeight,
		mieAbsorption: [...t.mieAbsorption],
		mieG: t.mieG,
		ozoneAbsorption: [...t.ozoneAbsorption],
		ozoneCenter: t.ozoneCenter,
		groundAlbedo: [...t.groundAlbedo],
		ozoneWidth: t.ozoneWidth,
		sunIlluminance: [...e.sunIlluminance],
		groundRadius: t.groundRadius,
		sunDirection: [...e.sunDirection],
		atmosphereRadius: t.atmosphereRadius,
		observerHeight: t.groundRadius + e.altitude / 1e3,
		sunAngularRadius: e.sunAngularRadius,
		_pad0: 0,
		_pad1: 0
	};
}
function e6(e, t) {
	var n;
	t.sunDirection === void 0 && e === void 0 && J("sunDirection", "is required", void 0);
	let r = t.sunDirection === void 0 ? e.sunDirection : function(e) {
		let [t, n, r] = t6("sunDirection", e), i = Math.hypot(t, n, r);
		return Number.isFinite(i) && i !== 0 || J("sunDirection", "must have a length above 0", [
			t,
			n,
			r
		]), [
			t / i,
			n / i,
			r / i
		];
	}(t.sunDirection), i = r6(e?.medium ?? s3);
	for (let [e, n] of Object.entries(t.medium ?? {})) n !== void 0 && (e in s3 || J(`medium.${e}`, "is not a field of the medium", n), i[e] = Array.isArray(n) ? [...n] : n);
	let a = {
		sunDirection: [...r],
		altitude: (n = t.altitude ?? e?.altitude ?? 2, n6("altitude", n), Math.max(1, n)),
		sunIlluminance: t6("sunIlluminance", t.sunIlluminance ?? e?.sunIlluminance ?? [
			1,
			1,
			1
		]),
		sunAngularRadius: t.sunAngularRadius ?? e?.sunAngularRadius ?? .004651,
		medium: function(e) {
			for (let t of l3) n6(`medium.${t}`, e[t]);
			for (let t of c3) t6(`medium.${t}`, e[t]);
			e.groundRadius <= 0 && J("medium.groundRadius", "must be above 0", e.groundRadius), e.atmosphereRadius <= e.groundRadius && J("medium.atmosphereRadius", `must be above groundRadius (${e.groundRadius})`, e.atmosphereRadius);
			for (let t of d3) e[t] <= 0 && J(`medium.${t}`, "must be above 0", e[t]);
			(e.mieG < -.99 || e.mieG > .99) && J("medium.mieG", "must be from -0.99 to 0.99", e.mieG);
			for (let t of u3) for (let [n, r] of e[t].entries()) r < 0 && J(`medium.${t}[${n}]`, "must be at least 0", r);
			return e;
		}(i)
	};
	n6("sunAngularRadius", a.sunAngularRadius), a.sunAngularRadius > 0 && a.sunAngularRadius <= .1 || J("sunAngularRadius", "must be above 0 and at most 0.1 radians", a.sunAngularRadius);
	for (let [e, t] of a.sunIlluminance.entries()) t < 0 && J(`sunIlluminance[${e}]`, "must be at least 0", t);
	let o = (a.medium.atmosphereRadius - a.medium.groundRadius) * 1e3;
	return a.altitude >= o && J("altitude", `must be below the top of the atmosphere, ${o} m above the ground`, a.altitude), a;
}
function t6(e, t) {
	Array.isArray(t) && t.length === 3 || J(e, "must be an array of 3 numbers", t);
	for (let [n, r] of t.entries()) n6(`${e}[${n}]`, r);
	return [
		t[0],
		t[1],
		t[2]
	];
}
function n6(e, t) {
	typeof t == "number" && Number.isFinite(t) || J(e, "must be a finite number", t);
}
function J(e, t, n) {
	let r = Array.isArray(n) ? `[${n.join(", ")}]` : String(n);
	throw RangeError(`${o3}: ${e} ${t}${n === void 0 ? "" : `, got ${r}`}.`);
}
function r6(e) {
	return {
		...e,
		rayleighScattering: [...e.rayleighScattering],
		mieScattering: [...e.mieScattering],
		mieAbsorption: [...e.mieAbsorption],
		ozoneAbsorption: [...e.ozoneAbsorption],
		groundAlbedo: [...e.groundAlbedo]
	};
}
function i6(e, t) {
	return e[0] === t[0] && e[1] === t[1] && e[2] === t[2];
}
// realistic-ocean/raymarched-cloud-layer/passes/curl-noise.wgsl
var a6 = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(a6), e), o6 = /* @__PURE__ */ a6({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\raymarched-cloud-layer\\passes\\curl-noise.wgsl\n// Entry shader of the curl-noise pass (compute, writes the 128^2 rgba8unorm storage texture).\n// Dispatch (16, 16, 1) of 8 x 8 workgroups. Extracted from apps/docs/registry/examples/atmosphere/\n// curl-noise.wgsl; imports renamed only, arithmetic unchanged.\n     \n\n@group(0) @binding(0) var curlNoise: texture_storage_2d<rgba8unorm, write>;\n\nconst _vgsl_01cafec7__SIZE: f32 = 128.0;\n\n// Tileable 2D curl field (rg, centred at 0.5): the divergence-free flow that distorts cloud edges into wisps.\n@compute @workgroup_size(8, 8)\nfn main(@builtin(global_invocation_id) id: vec3u) {\n  let p = (vec2f(id.xy) + 0.5) / _vgsl_01cafec7__SIZE;\n  let e = 1.0 / _vgsl_01cafec7__SIZE;\n  // Curl of a scalar potential: (dP/dy, -dP/dx). Finite differences on the tileable fbm keep it seamless.\n  let potentialX0 = _vgsl_832ad506__raymarchedCloudLayerPerlinFbm(vec3f(p.x - e, p.y, 0.61), 4.0, 4);\n  let potentialX1 = _vgsl_832ad506__raymarchedCloudLayerPerlinFbm(vec3f(p.x + e, p.y, 0.61), 4.0, 4);\n  let potentialY0 = _vgsl_832ad506__raymarchedCloudLayerPerlinFbm(vec3f(p.x, p.y - e, 0.61), 4.0, 4);\n  let potentialY1 = _vgsl_832ad506__raymarchedCloudLayerPerlinFbm(vec3f(p.x, p.y + e, 0.61), 4.0, 4);\n  let curl = vec2f(potentialY1 - potentialY0, -(potentialX1 - potentialX0)) / (2.0 * e);\n  // Normalise to roughly [-1, 1] before packing.\n  let packed = clamp(curl * 0.02, vec2f(-1.0), vec2f(1.0)) * 0.5 + 0.5;\n  textureStore(curlNoise, id.xy, vec4f(packed, 0.0, 1.0));\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\raymarched-cloud-layer\\raymarched-cloud-layer.wgsl\n// Volumetric cumulus/stratus clouds between 1.6 and 4.2 km, lit by sky-view-lut's sun and sky.\n// A. Schneider and N. Vos, \"The Real-Time Volumetric Cloudscapes of Horizon: Zero Dawn\" (SIGGRAPH\n// 2015) for the noise, weather, height gradient, coverage remap and erosion; M. Wrenninge, \"Oz: The\n// Great and Volumetric\" (SIGGRAPH 2013) for the multiple-scattering octaves; S. Hillaire (SIGGRAPH\n// 2016) section 5.6.3 for the energy-conserving step. Extracted from apps/docs/registry/examples/atmosphere/\n// (MIT): noise-common.wgsl, clouds-common.wgsl and clouds-march.wgsl, renamed with the prefix.\n//\n// Pure module: no resources and no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up. Directions are unit vectors; `dir` points from the eye outwards and\n// `sunDirection` towards the sun. Radiance is relative to the sky's sunIlluminance, linear.\n \n     \n  \n\n// 64 bytes; same field order as the example's `Clouds`, with `shadows` and `pad1` replaced by\n// `offsetX` and `offsetZ` (the camera's horizontal position, km, a lookup offset). Km.\n \n\n// 80 bytes; the march pass's uniform. origin in km, planet-centric; size of the view target.\n \n\n// Entry/exit of the cloud shell along a ray (km). `valid` is false when the ray misses the shell\n// or hits the planet; `end` is already capped at start + 70 km.\n \n\n// Step budget from horizon to zenith rays (the example's fast mode, never doubled here).\n\n\n\n// Densities below this are treated as the cloud surface and marched with half steps.\n\n\n\n// Extinction per unit density, 1/km (cumulus, ~0.03/m).\n\n\n\n\n// Multiple-scattering octaves (Wrenninge): per-octave scattering, extinction and phase-eccentricity\n// multipliers. Scattering 0.5: thick bases darken with the column above them.\n\n\n\n\n// Mean of the detail fbm over the noise volume (measured 0.494): what the erosion applies where its\n// pattern has faded out.\n\n\n// Samples of the planet-shadow test start this far (km) above the sample point.\n\n// Largest finite half float.\n\n\n// ---------------------------------------------------------------------------------------------\n// What a caller uses.\n\n// The cloud texel for a full-resolution pixel: uv = fragCoord.xy / outputSize, with the item's\n// linear clamp sampler (bilinear upsample).\n \n\n// What is behind the clouds (the sky, the sun disc) seen through them: rgb is premultiplied.\n \n\n// Factor for a sun disc behind the clouds: 0 where the march stopped at its 1% transmittance cut-off,\n// so the disc (about 14000 times sunIlluminance) cannot show through thick cloud.\n \n\n// ---------------------------------------------------------------------------------------------\n// Tileable 3D noise for the cloud textures. Every function wraps its lattice at `period`, so a\n// texture filled over [0, 1) with an integer frequency repeats seamlessly.\n\n fn _vgsl_832ad506__raymarchedCloudLayerPcg3d(input: vec3u) -> vec3u {\n  var v = input * 1664525u + 1013904223u;\n  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;\n  v ^= v >> vec3u(16u);\n  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;\n  return v;\n}\n\n fn _vgsl_832ad506__raymarchedCloudLayerHashCell(cell: vec3i, period: i32) -> vec3f {\n  let wrapped = vec3u((cell % period + period) % period);\n  return vec3f((_vgsl_832ad506__raymarchedCloudLayerPcg3d(wrapped) >> vec3u(8u)) & vec3u(0xffffffu)) / 16777215.0;\n}\n\n// Tileable gradient noise in roughly [-1, 1].\n fn _vgsl_832ad506__raymarchedCloudLayerPerlin3(p: vec3f, period: f32) -> f32 {\n  let cell = floor(p);\n  let f = p - cell;\n  let w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);\n  let base = vec3i(cell);\n  let n = i32(period);\n  var corners: array<f32, 8>;\n  for (var i = 0; i < 8; i += 1) {\n    let offset = vec3i(i & 1, (i >> 1) & 1, (i >> 2) & 1);\n    let gradient = normalize(_vgsl_832ad506__raymarchedCloudLayerHashCell(base + offset, n) * 2.0 - 1.0);\n    corners[i] = dot(gradient, f - vec3f(offset));\n  }\n  let x0 = mix(corners[0], corners[1], w.x);\n  let x1 = mix(corners[2], corners[3], w.x);\n  let x2 = mix(corners[4], corners[5], w.x);\n  let x3 = mix(corners[6], corners[7], w.x);\n  return mix(mix(x0, x1, w.y), mix(x2, x3, w.y), w.z) * 1.4;\n}\n\n// Tileable cellular noise: distance to the nearest feature point, in [0, ~1].\n \n\n fn _vgsl_832ad506__raymarchedCloudLayerPerlinFbm(p: vec3f, frequency: f32, octaves: i32) -> f32 {\n  var f = frequency;\n  var amplitude = 1.0;\n  var sum = 0.0;\n  var norm = 0.0;\n  for (var i = 0; i < octaves; i += 1) {\n    sum += _vgsl_832ad506__raymarchedCloudLayerPerlin3(p * f, f) * amplitude;\n    norm += amplitude;\n    f *= 2.0;\n    amplitude *= 0.5;\n  }\n  return sum / norm;\n}\n\n \n\n// ---------------------------------------------------------------------------------------------\n// Weather and density.\n\n \n\n// Weather texel at tangent-plane `xz` (km, the offset already added). The seed walks the tileable\n// map; the wind moves the lookup towards +x/+z, so the field drifts towards -x/-z.\n \n\n// Cumulus grows tall, stratus stays flat; both vanish at the layer bounds. A long taper raises the\n// iso-surface threshold with height, so the 3D noise decides where each column's top sits.\n \n\n// Cloud density in [0, layer.density]. `position` is planet-centric (km); its xz plus the layer's\n// offset is the tangent-plane coordinate. `cheap` skips the erosion detail (light marches).\n// `viewDistance` from the camera drives the detail LOD rings (coarse to 4x, curl to 2x, fine to 1x\n// detailLodDistance); past a ring the erosion continues at its mean.\n \n\n// ---------------------------------------------------------------------------------------------\n// Range along a ray.\n\n// Both intersections with a sphere at the origin: (near, far), or (-1, -1) when missed. Written as\n// the example (r^2 - R^2 in f32): about 0.3 m lost at the zenith, 14 m at the horizon.\n\n\n// Entry/exit of the cloud shell for a camera below, inside or above it; invalid when the ray hits\n// the planet. `end` is capped at start + 70 km.\n \n\n// ---------------------------------------------------------------------------------------------\n// Phase, multiple scattering, light.\n\n \n\n\n\n// Per-octave phase times scattering weight. Depends only on the ray/sun angle: built once per ray.\n \n\n// Sum of attenuated scattering octaves; octave k sees exp(-od / 2^k): one exp for the last octave,\n// then squaring going down.\n \n\n// Optical depth towards the sun (already times the extinction) with doubling steps (20 m to 640 m).\n// The three nearest samples use the full, eroded density and are jittered by `noise`; the far ones\n// skip erosion and are weighted 0.75.\n \n\n// pcg2d (Jarzynski & Olano 2020).\n\n\n// March offset per view texel in [0, 1): white noise across texels, static over time (the example's\n// marchNoise at frame 0).\n \n\n// ---------------------------------------------------------------------------------------------\n// The march.\n\n// Premultiplied in-scattered radiance (rgb) and transmittance (a) of the cloud layer along the ray\n// from `origin` (km, planet-centric) in unit `dir`; (0, 0, 0, 1) when empty. `noise` in [0, 1)\n// offsets the first sample. The sky's sun, illuminance and tables light the clouds.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\sky-view-lut\\sky-view-lut.wgsl\n// Physically based clear sky: S. Hillaire, \"A Scalable and Production Ready Sky and Atmosphere\n// Rendering Technique\", EGSR 2020. Extracted from apps/docs/registry/examples/atmosphere/ (MIT), reduced to\n// the transmittance, multi-scattering and sky-view tables.\n//\n// Pure module: no bindings, no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up; the observer stands at (0, observerHeight, 0). Directions are unit\n// vectors; `direction` points from the observer out into the sky and `sunDirection` towards the sun.\n// Radiance is relative to `sunIlluminance`; every output is linear.\n\n \n// Samples of the planet-shadow test start this far (km) above the sample point.\n \n \n \n \n\n// 128 bytes, eight rows of vec3f + f32. The caller's uniform; `skyViewLutUniform(sky)` fills it.\n \n\n// Scattering and extinction coefficients (per km) at one point.\n \n// Result of one integration along a ray: in-scattered luminance, transmittance to the ray's end, and\n// the fraction of light scattered once (the ratio of the multiple-scattering series).\n \n \n \n\n// ---------------------------------------------------------------------------------------------\n// What an experience calls.\n\n// Radiance of the sky seen along unit world `direction`, without the sun disc. Below the horizon\n// only the air between the observer and the ground: cover it, or clamp direction.y to 0 first.\n \n\n// Radiance of the sun disc along `direction`: sunIlluminance * T / solidAngle inside the disc,\n// smoothed over the outer 10% of its radius, 0 outside and 0 below the horizon. Not clamped.\n \n\n// Sunlight reaching the observer, per unit area facing the sun. Fades out as the disc sets: half\n// when its centre is on the horizon, 0 once the whole disc is below it.\n \n\n// Mean sky radiance of five directions (the zenith and four 30 degrees above the horizon, every\n// 90 degrees of azimuth from the sun's): the sky irradiance on a horizontal surface over pi, without\n// the sun. Five lookups: call it per vertex or once per frame.\n \n\n// NOT physical: an artistic fade of a distant surface into the sky just above the horizon, so a sea\n// does not end in a hard line. `direction` points from the eye to the surface point (unit);\n// `halfDistance` is the distance in metres at which half of `surface` has been replaced: the sky\n// takes 1 - 2^(-distance / halfDistance) of the result. Returns `surface` unchanged when\n// `distance <= 0` or `halfDistance <= 0`. A `direction` with no horizontal part (length under 1e-6)\n// fades towards the sun's azimuth, as skyViewLutLuminance reads such a direction (+x when the sun\n// has none either). Aerial perspective is not this: see the README.\n \n\n// ---------------------------------------------------------------------------------------------\n// What the passes use.\n\n// Cosine between the horizontal parts of `a` and `b`; 1 when either has (almost) none.\n \n\n// Nearest non-negative distance along unit `dir` from `origin` to the sphere of `radius` centred at\n// the origin, or -1 when the ray misses it. Written to keep its digits in f32: c = (r - R)(r + R)\n// instead of r^2 - R^2 (both about 4e7 here), and the near root as c / q instead of -b - sqrt(...).\n \n\n// The same distance for a ray from a point at radius `r` km on the y axis (the observer), with\n// `cosZenith` = dir.y. `r` is passed instead of taken as length(origin): near the planet's radius,\n// length(vec3f(0, r, 0)) can come back one f32 step (0.49 m) off at about a quarter of heights, which\n// moves a ground hit seen from a few metres up by 15 to 35%.\n \n\n \n\n// cosTheta = dot(dir, sunDir): 1 looking straight at the sun.\n \n\n// Cornette-Shanks; forward scattering peaks at cosTheta = 1.\n \n\n// Unit coordinate in [0, 1] to a coordinate that lands on the first and last texel centres.\n \n \n\n// Bruneton's parametrisation: u = distance to the top boundary, v = height. Used as is (no\n// half-texel correction); u = 1 is the ray that grazes the ground.\n \n\n// Inverse of skyViewLutTransmittanceUv, for the texel at `uv`.\n \n\n// Transmittance from height `viewHeight` (km from the centre) to the top of the atmosphere along\n// the direction with zenith cosine `viewZenithCos`. Below the horizon it clamps to the grazing ray.\n \n\n// Psi(r, muS): multiple-scattering luminance for a unit sun. The published mapping (saturate then\n// sub-uv), which is not the exact inverse of the table's texel mapping; kept on purpose.\n \n\n// Sky-view table lookup: latitude folded at the horizon (v = 0.5) so the horizon keeps most texels;\n// u = 0 towards the sun's azimuth, u = 1 away from it.\n \n\n// Inverse of skyViewLutSkyViewUv, for the texel at `uv`.\n \n\n// One pass of Hillaire's integrator along the ray from `origin` (km) in unit `dir` to the nearest of\n// the ground and the top of the atmosphere. `phases`: Rayleigh + Mie phases, else isotropic.\n// `ground`: add the sunlit ground where the ray ends on it. `multi`: add the multi-scatter term read\n// from `multiScatter` (any texture may be passed when false). Scales with sky.sunIlluminance.\n \n",
	reflection: {
		bindings: [{
			group: 0,
			binding: 0,
			name: "curlNoise",
			mangledName: "curlNoise",
			type: {
				kind: "texture",
				textureKind: "texture_storage_2d",
				dimension: "2d",
				texelFormat: "rgba8unorm",
				access: "write"
			},
			kind: "texture",
			bindingLayout: {
				kind: "storageTexture",
				storageTexture: {
					access: "write-only",
					format: "rgba8unorm",
					viewDimension: "2d"
				}
			}
		}],
		entryPoints: [{
			name: "main",
			mangledName: "main",
			stage: "compute",
			workgroupSize: [
				8,
				8,
				1
			],
			bindings: [{
				group: 0,
				binding: 0
			}],
			samplingPairs: []
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [],
		hostShareableLayouts: []
	},
	sourceChecksum: "fnv1a64-utf16le-v1:9672e85938a72a89",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [
		{
			name: "raymarchedCloudLayerPcg3d",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerPcg3d",
			parameterNames: ["input"]
		},
		{
			name: "raymarchedCloudLayerHashCell",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerHashCell",
			parameterNames: ["cell", "period"]
		},
		{
			name: "raymarchedCloudLayerPerlin3",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerPerlin3",
			parameterNames: ["p", "period"]
		},
		{
			name: "raymarchedCloudLayerPerlinFbm",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerPerlinFbm",
			parameterNames: [
				"p",
				"frequency",
				"octaves"
			]
		}
	]
}), 
// realistic-ocean/raymarched-cloud-layer/passes/detail-noise.wgsl
s6 = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(s6), e), c6 = /* @__PURE__ */ s6({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\raymarched-cloud-layer\\passes\\detail-noise.wgsl\n// Entry shader of the detail-noise pass (compute, writes the 32^3 rgba8unorm storage texture).\n// Dispatch (8, 8, 8) of 4^3 workgroups. Extracted from apps/docs/registry/examples/atmosphere/\n// cloud-detail-noise.wgsl; imports renamed only, arithmetic unchanged.\n     \n\n@group(0) @binding(0) var detailNoise: texture_storage_3d<rgba8unorm, write>;\n\nconst _vgsl_eb226b35__SIZE: f32 = 32.0;\n\n// High-frequency erosion detail: inverted Worley at 2, 4 and 8 cells.\n@compute @workgroup_size(4, 4, 4)\nfn main(@builtin(global_invocation_id) id: vec3u) {\n  let p = (vec3f(id) + 0.5) / _vgsl_eb226b35__SIZE;\n  let worley2 = 1.0 - _vgsl_832ad506__raymarchedCloudLayerWorley3(p * 2.0, 2.0);\n  let worley4 = 1.0 - _vgsl_832ad506__raymarchedCloudLayerWorley3(p * 4.0, 4.0);\n  let worley8 = 1.0 - _vgsl_832ad506__raymarchedCloudLayerWorley3(p * 8.0, 8.0);\n  textureStore(detailNoise, id, vec4f(worley2, worley4, worley8, 1.0));\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\raymarched-cloud-layer\\raymarched-cloud-layer.wgsl\n// Volumetric cumulus/stratus clouds between 1.6 and 4.2 km, lit by sky-view-lut's sun and sky.\n// A. Schneider and N. Vos, \"The Real-Time Volumetric Cloudscapes of Horizon: Zero Dawn\" (SIGGRAPH\n// 2015) for the noise, weather, height gradient, coverage remap and erosion; M. Wrenninge, \"Oz: The\n// Great and Volumetric\" (SIGGRAPH 2013) for the multiple-scattering octaves; S. Hillaire (SIGGRAPH\n// 2016) section 5.6.3 for the energy-conserving step. Extracted from apps/docs/registry/examples/atmosphere/\n// (MIT): noise-common.wgsl, clouds-common.wgsl and clouds-march.wgsl, renamed with the prefix.\n//\n// Pure module: no resources and no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up. Directions are unit vectors; `dir` points from the eye outwards and\n// `sunDirection` towards the sun. Radiance is relative to the sky's sunIlluminance, linear.\n \n     \n  \n\n// 64 bytes; same field order as the example's `Clouds`, with `shadows` and `pad1` replaced by\n// `offsetX` and `offsetZ` (the camera's horizontal position, km, a lookup offset). Km.\n \n\n// 80 bytes; the march pass's uniform. origin in km, planet-centric; size of the view target.\n \n\n// Entry/exit of the cloud shell along a ray (km). `valid` is false when the ray misses the shell\n// or hits the planet; `end` is already capped at start + 70 km.\n \n\n// Step budget from horizon to zenith rays (the example's fast mode, never doubled here).\n\n\n\n// Densities below this are treated as the cloud surface and marched with half steps.\n\n\n\n// Extinction per unit density, 1/km (cumulus, ~0.03/m).\n\n\n\n\n// Multiple-scattering octaves (Wrenninge): per-octave scattering, extinction and phase-eccentricity\n// multipliers. Scattering 0.5: thick bases darken with the column above them.\n\n\n\n\n// Mean of the detail fbm over the noise volume (measured 0.494): what the erosion applies where its\n// pattern has faded out.\n\n\n// Samples of the planet-shadow test start this far (km) above the sample point.\n\n// Largest finite half float.\n\n\n// ---------------------------------------------------------------------------------------------\n// What a caller uses.\n\n// The cloud texel for a full-resolution pixel: uv = fragCoord.xy / outputSize, with the item's\n// linear clamp sampler (bilinear upsample).\n \n\n// What is behind the clouds (the sky, the sun disc) seen through them: rgb is premultiplied.\n \n\n// Factor for a sun disc behind the clouds: 0 where the march stopped at its 1% transmittance cut-off,\n// so the disc (about 14000 times sunIlluminance) cannot show through thick cloud.\n \n\n// ---------------------------------------------------------------------------------------------\n// Tileable 3D noise for the cloud textures. Every function wraps its lattice at `period`, so a\n// texture filled over [0, 1) with an integer frequency repeats seamlessly.\n\n fn _vgsl_832ad506__raymarchedCloudLayerPcg3d(input: vec3u) -> vec3u {\n  var v = input * 1664525u + 1013904223u;\n  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;\n  v ^= v >> vec3u(16u);\n  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;\n  return v;\n}\n\n fn _vgsl_832ad506__raymarchedCloudLayerHashCell(cell: vec3i, period: i32) -> vec3f {\n  let wrapped = vec3u((cell % period + period) % period);\n  return vec3f((_vgsl_832ad506__raymarchedCloudLayerPcg3d(wrapped) >> vec3u(8u)) & vec3u(0xffffffu)) / 16777215.0;\n}\n\n// Tileable gradient noise in roughly [-1, 1].\n \n\n// Tileable cellular noise: distance to the nearest feature point, in [0, ~1].\n fn _vgsl_832ad506__raymarchedCloudLayerWorley3(p: vec3f, period: f32) -> f32 {\n  let cell = floor(p);\n  let f = p - cell;\n  let base = vec3i(cell);\n  let n = i32(period);\n  var minDistance = 1e9;\n  for (var z = -1; z <= 1; z += 1) {\n    for (var y = -1; y <= 1; y += 1) {\n      for (var x = -1; x <= 1; x += 1) {\n        let offset = vec3i(x, y, z);\n        let feature = _vgsl_832ad506__raymarchedCloudLayerHashCell(base + offset, n) + vec3f(offset) - f;\n        minDistance = min(minDistance, dot(feature, feature));\n      }\n    }\n  }\n  return sqrt(minDistance);\n}\n\n \n\n \n\n// ---------------------------------------------------------------------------------------------\n// Weather and density.\n\n \n\n// Weather texel at tangent-plane `xz` (km, the offset already added). The seed walks the tileable\n// map; the wind moves the lookup towards +x/+z, so the field drifts towards -x/-z.\n \n\n// Cumulus grows tall, stratus stays flat; both vanish at the layer bounds. A long taper raises the\n// iso-surface threshold with height, so the 3D noise decides where each column's top sits.\n \n\n// Cloud density in [0, layer.density]. `position` is planet-centric (km); its xz plus the layer's\n// offset is the tangent-plane coordinate. `cheap` skips the erosion detail (light marches).\n// `viewDistance` from the camera drives the detail LOD rings (coarse to 4x, curl to 2x, fine to 1x\n// detailLodDistance); past a ring the erosion continues at its mean.\n \n\n// ---------------------------------------------------------------------------------------------\n// Range along a ray.\n\n// Both intersections with a sphere at the origin: (near, far), or (-1, -1) when missed. Written as\n// the example (r^2 - R^2 in f32): about 0.3 m lost at the zenith, 14 m at the horizon.\n\n\n// Entry/exit of the cloud shell for a camera below, inside or above it; invalid when the ray hits\n// the planet. `end` is capped at start + 70 km.\n \n\n// ---------------------------------------------------------------------------------------------\n// Phase, multiple scattering, light.\n\n \n\n\n\n// Per-octave phase times scattering weight. Depends only on the ray/sun angle: built once per ray.\n \n\n// Sum of attenuated scattering octaves; octave k sees exp(-od / 2^k): one exp for the last octave,\n// then squaring going down.\n \n\n// Optical depth towards the sun (already times the extinction) with doubling steps (20 m to 640 m).\n// The three nearest samples use the full, eroded density and are jittered by `noise`; the far ones\n// skip erosion and are weighted 0.75.\n \n\n// pcg2d (Jarzynski & Olano 2020).\n\n\n// March offset per view texel in [0, 1): white noise across texels, static over time (the example's\n// marchNoise at frame 0).\n \n\n// ---------------------------------------------------------------------------------------------\n// The march.\n\n// Premultiplied in-scattered radiance (rgb) and transmittance (a) of the cloud layer along the ray\n// from `origin` (km, planet-centric) in unit `dir`; (0, 0, 0, 1) when empty. `noise` in [0, 1)\n// offsets the first sample. The sky's sun, illuminance and tables light the clouds.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\sky-view-lut\\sky-view-lut.wgsl\n// Physically based clear sky: S. Hillaire, \"A Scalable and Production Ready Sky and Atmosphere\n// Rendering Technique\", EGSR 2020. Extracted from apps/docs/registry/examples/atmosphere/ (MIT), reduced to\n// the transmittance, multi-scattering and sky-view tables.\n//\n// Pure module: no bindings, no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up; the observer stands at (0, observerHeight, 0). Directions are unit\n// vectors; `direction` points from the observer out into the sky and `sunDirection` towards the sun.\n// Radiance is relative to `sunIlluminance`; every output is linear.\n\n \n// Samples of the planet-shadow test start this far (km) above the sample point.\n \n \n \n \n\n// 128 bytes, eight rows of vec3f + f32. The caller's uniform; `skyViewLutUniform(sky)` fills it.\n \n\n// Scattering and extinction coefficients (per km) at one point.\n \n// Result of one integration along a ray: in-scattered luminance, transmittance to the ray's end, and\n// the fraction of light scattered once (the ratio of the multiple-scattering series).\n \n \n \n\n// ---------------------------------------------------------------------------------------------\n// What an experience calls.\n\n// Radiance of the sky seen along unit world `direction`, without the sun disc. Below the horizon\n// only the air between the observer and the ground: cover it, or clamp direction.y to 0 first.\n \n\n// Radiance of the sun disc along `direction`: sunIlluminance * T / solidAngle inside the disc,\n// smoothed over the outer 10% of its radius, 0 outside and 0 below the horizon. Not clamped.\n \n\n// Sunlight reaching the observer, per unit area facing the sun. Fades out as the disc sets: half\n// when its centre is on the horizon, 0 once the whole disc is below it.\n \n\n// Mean sky radiance of five directions (the zenith and four 30 degrees above the horizon, every\n// 90 degrees of azimuth from the sun's): the sky irradiance on a horizontal surface over pi, without\n// the sun. Five lookups: call it per vertex or once per frame.\n \n\n// NOT physical: an artistic fade of a distant surface into the sky just above the horizon, so a sea\n// does not end in a hard line. `direction` points from the eye to the surface point (unit);\n// `halfDistance` is the distance in metres at which half of `surface` has been replaced: the sky\n// takes 1 - 2^(-distance / halfDistance) of the result. Returns `surface` unchanged when\n// `distance <= 0` or `halfDistance <= 0`. A `direction` with no horizontal part (length under 1e-6)\n// fades towards the sun's azimuth, as skyViewLutLuminance reads such a direction (+x when the sun\n// has none either). Aerial perspective is not this: see the README.\n \n\n// ---------------------------------------------------------------------------------------------\n// What the passes use.\n\n// Cosine between the horizontal parts of `a` and `b`; 1 when either has (almost) none.\n \n\n// Nearest non-negative distance along unit `dir` from `origin` to the sphere of `radius` centred at\n// the origin, or -1 when the ray misses it. Written to keep its digits in f32: c = (r - R)(r + R)\n// instead of r^2 - R^2 (both about 4e7 here), and the near root as c / q instead of -b - sqrt(...).\n \n\n// The same distance for a ray from a point at radius `r` km on the y axis (the observer), with\n// `cosZenith` = dir.y. `r` is passed instead of taken as length(origin): near the planet's radius,\n// length(vec3f(0, r, 0)) can come back one f32 step (0.49 m) off at about a quarter of heights, which\n// moves a ground hit seen from a few metres up by 15 to 35%.\n \n\n \n\n// cosTheta = dot(dir, sunDir): 1 looking straight at the sun.\n \n\n// Cornette-Shanks; forward scattering peaks at cosTheta = 1.\n \n\n// Unit coordinate in [0, 1] to a coordinate that lands on the first and last texel centres.\n \n \n\n// Bruneton's parametrisation: u = distance to the top boundary, v = height. Used as is (no\n// half-texel correction); u = 1 is the ray that grazes the ground.\n \n\n// Inverse of skyViewLutTransmittanceUv, for the texel at `uv`.\n \n\n// Transmittance from height `viewHeight` (km from the centre) to the top of the atmosphere along\n// the direction with zenith cosine `viewZenithCos`. Below the horizon it clamps to the grazing ray.\n \n\n// Psi(r, muS): multiple-scattering luminance for a unit sun. The published mapping (saturate then\n// sub-uv), which is not the exact inverse of the table's texel mapping; kept on purpose.\n \n\n// Sky-view table lookup: latitude folded at the horizon (v = 0.5) so the horizon keeps most texels;\n// u = 0 towards the sun's azimuth, u = 1 away from it.\n \n\n// Inverse of skyViewLutSkyViewUv, for the texel at `uv`.\n \n\n// One pass of Hillaire's integrator along the ray from `origin` (km) in unit `dir` to the nearest of\n// the ground and the top of the atmosphere. `phases`: Rayleigh + Mie phases, else isotropic.\n// `ground`: add the sunlit ground where the ray ends on it. `multi`: add the multi-scatter term read\n// from `multiScatter` (any texture may be passed when false). Scales with sky.sunIlluminance.\n \n",
	reflection: {
		bindings: [{
			group: 0,
			binding: 0,
			name: "detailNoise",
			mangledName: "detailNoise",
			type: {
				kind: "texture",
				textureKind: "texture_storage_3d",
				dimension: "3d",
				texelFormat: "rgba8unorm",
				access: "write"
			},
			kind: "texture",
			bindingLayout: {
				kind: "storageTexture",
				storageTexture: {
					access: "write-only",
					format: "rgba8unorm",
					viewDimension: "3d"
				}
			}
		}],
		entryPoints: [{
			name: "main",
			mangledName: "main",
			stage: "compute",
			workgroupSize: [
				4,
				4,
				4
			],
			bindings: [{
				group: 0,
				binding: 0
			}],
			samplingPairs: []
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [],
		hostShareableLayouts: []
	},
	sourceChecksum: "fnv1a64-utf16le-v1:34269046d9d45383",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [
		{
			name: "raymarchedCloudLayerPcg3d",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerPcg3d",
			parameterNames: ["input"]
		},
		{
			name: "raymarchedCloudLayerHashCell",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerHashCell",
			parameterNames: ["cell", "period"]
		},
		{
			name: "raymarchedCloudLayerWorley3",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerWorley3",
			parameterNames: ["p", "period"]
		}
	]
}), 
// node_modules/@vgpu/wgsl/dist/packed/format.js
Y = {
	tables: 17,
	shapes: 4096,
	nodes: 65536,
	encodedSlots: 1048576,
	expandedValues: 1048576,
	expandedStringUnits: 8388608,
	depth: 128
}, l6 = "VGPU-WGSL-PACKED-METADATA-INVALID", u6 = "Rebuild with compatible @vgpu/wgsl loader assets.";
function X(e) {
	return Object.assign(/* @__PURE__ */ Error(`Invalid packed WGSL metadata: ${e}. ${u6}`), {
		code: l6,
		fix: u6
	});
}
var d6 = "Rebuild with compatible @vgpu/wgsl loader assets.";
function t(e, t = []) {
	try {
		let n = tb(t, "table", Y.tables - 1), r = new f6();
		r.addSlots(n.length);
		let i = n.map((e) => p6(e, !1, n.length, r));
		for (let e of i) h6(e, []);
		let a = p6(e, !0, i.length, r);
		return h6(a, i.map((e) => e.rootCost)), eb(a.root, a, i);
	} catch (e) {
		throw ob(e) ? e : X("table");
	}
}
var f6 = class {
	#e = 0;
	#t = 0;
	#n = 0;
	#r = 0;
	addShapes(e) {
		this.#e = nb(this.#e, e, Y.shapes);
	}
	addNodes(e) {
		this.#t = nb(this.#t, e, Y.nodes);
	}
	addSlots(e) {
		this.#n = nb(this.#n, e, Y.encodedSlots);
	}
	addStrings(e) {
		this.#r = nb(this.#r, e, Y.expandedStringUnits);
	}
};
function p6(e, t, n, r) {
	let i = tb(e, "table", Y.encodedSlots, [4]);
	if (r.addSlots(i.length), i[0] !== 1) throw X("version");
	let a = tb(i[1], "shape", Y.shapes);
	r.addShapes(a.length), r.addSlots(a.length);
	let o = a.map((e) => function(e, t) {
		let n = tb(e, "shape", Y.encodedSlots);
		t.addSlots(n.length);
		let r = [], i = /* @__PURE__ */ new Set(), a = -1, o = !1;
		for (let e of n) {
			if (typeof e != "string" || i.has(e)) throw X("shape");
			let n = ab(e);
			if (n === void 0) o = !0;
			else {
				if (o || n <= a) throw X("shape");
				a = n;
			}
			i.add(e), t.addStrings(e.length), r.push(e);
		}
		return r;
	}(e, r)), s = tb(i[2], "node", Y.nodes);
	r.addNodes(s.length), r.addSlots(s.length);
	let c = [];
	return s.forEach((e, i) => {
		c.push(function(e, t, n, r, i, a) {
			let o = tb(e, "node", Y.encodedSlots);
			if (a.addSlots(o.length), o.length === 0) throw X("node");
			let s = o[0];
			if (s !== -1 && (!ib(s) || s >= n.length) || s !== -1 && o.length - 1 !== n[s].length) throw X("node");
			return {
				shape: s,
				cells: o.slice(1).map((e) => m6(e, t, r, i, a))
			};
		}(e, i, o, t, n, r));
	}), {
		shapes: o,
		nodes: c,
		root: m6(i[3], c.length, t, n, r)
	};
}
function m6(e, t, n, r, i) {
	if (e === null || typeof e == "boolean" || typeof e == "string" || typeof e == "number" && Number.isFinite(e) && !Object.is(e, -0)) return typeof e == "string" && i.addStrings(e.length), {
		kind: "scalar",
		value: e
	};
	if (!Array.isArray(e)) throw X("value");
	let a = tb(e, "reference", Y.encodedSlots, [1, 2]);
	if (i.addSlots(a.length), a.length === 1) {
		let e = a[0];
		if (!ib(e) || e >= t) throw X("reference");
		return {
			kind: "local",
			node: e
		};
	}
	if (a.length === 2 && a[0] === -1) {
		let e = a[1];
		if (!n || !ib(e) || e >= r) throw X("reference");
		return {
			kind: "external",
			block: e
		};
	}
	throw X("reference");
}
function h6(e, t) {
	let n = [];
	e.nodes.forEach((r) => {
		let i = 1, a = r.shape === -1 ? 0 : e.shapes[r.shape].reduce((e, t) => rb(e, t.length, Y.expandedStringUnits), 0), o = 1;
		for (let e of r.cells) {
			let r = g6(e, n, t);
			i = rb(i, r.values, Y.expandedValues), a = rb(a, r.strings, Y.expandedStringUnits), o = Math.max(o, r.depth + 1);
		}
		let s = {
			values: i,
			strings: a,
			depth: o
		};
		_6(s), n.push(s);
	});
	let r = g6(e.root, n, t);
	_6(r), e.rootCost = r;
}
function g6(e, t, n) {
	return e.kind === "scalar" ? {
		values: 1,
		strings: typeof e.value == "string" ? e.value.length : 0,
		depth: 0
	} : e.kind === "local" ? t[e.node] : n[e.block];
}
function _6(e) {
	if (e.values > Y.expandedValues || e.strings > Y.expandedStringUnits || e.depth > Y.depth) throw X("limit");
}
function eb(e, t, n) {
	if (e.kind === "scalar") return e.value;
	if (e.kind === "external") {
		let t = n[e.block];
		return eb(t.root, t, n);
	}
	let r = t.nodes[e.node];
	if (r.shape === -1) return r.cells.map((e) => eb(e, t, n));
	let i = {};
	return t.shapes[r.shape].forEach((e, a) => {
		Object.defineProperty(i, e, {
			value: eb(r.cells[a], t, n),
			enumerable: !0,
			writable: !0,
			configurable: !0
		});
	}), i;
}
function tb(e, t, n, r) {
	try {
		if (!Array.isArray(e) || Object.getPrototypeOf(e) !== Array.prototype) throw X(t);
		let i = Object.getOwnPropertyDescriptor(e, "length");
		if (i === void 0 || !("value" in i) || !Number.isSafeInteger(i.value) || i.value < 0) throw X(t);
		let a = i.value;
		if (r !== void 0 && !r.includes(a)) throw X(t);
		if (a > n) throw X("limit");
		if (Reflect.ownKeys(e).length !== a + 1) throw X(t);
		let o = [];
		for (let n = 0; n < a; n++) {
			let r = Object.getOwnPropertyDescriptor(e, String(n));
			if (r === void 0 || !("value" in r) || !r.enumerable) throw X(t);
			o.push(r.value);
		}
		return o;
	} catch (e) {
		throw ob(e) ? e : X(t);
	}
}
function nb(e, t, n) {
	if (e > n - t) throw X("limit");
	return e + t;
}
function rb(e, t, n) {
	return e > n - t ? n + 1 : e + t;
}
function ib(e) {
	return typeof e == "number" && Number.isSafeInteger(e) && e >= 0 && !Object.is(e, -0);
}
function ab(e) {
	let t = Number(e);
	return Number.isInteger(t) && t >= 0 && t < 0xffffffff && String(t) === e ? t : void 0;
}
function ob(e) {
	return e instanceof Error && e.code === "VGPU-WGSL-PACKED-METADATA-INVALID" && e.fix === d6 && e.message.startsWith("Invalid packed WGSL metadata: ") && e.message.endsWith(`. ${d6}`);
}
// node_modules/@vgpu/wgsl/src/metadata.wgsl?__vgpu_packed_v1=WzEsW1sibmFtZSIsIm1hbmdsZWROYW1lIiwic3RhZ2UiLCJiaW5kaW5ncyIsInNhbXBsaW5nUGFpcnMiXSxbImdyb3VwIiwiYmluZGluZyJdLFsidGV4dHVyZSIsInNhbXBsZXIiLCJtb2RlIl1dLFtbMSwwLDBdLFsxLDAsMV0sWzEsMCwyXSxbMSwwLDNdLFsxLDAsNF0sWzEsMCw1XSxbMSwwLDZdLFsxLDAsN10sWzEsMCw4XSxbMSwwLDldLFsxLDAsMTBdLFstMSxbMF0sWzFdLFsyXSxbM10sWzRdLFs1XSxbNl0sWzddLFs4XSxbOV0sWzEwXV0sWzIsWzldLFsxMF0sImZpbHRlcmluZyJdLFsyLFs4XSxbMTBdLCJmaWx0ZXJpbmciXSxbMixbNV0sWzddLCJmaWx0ZXJpbmciXSxbMixbM10sWzddLCJmaWx0ZXJpbmciXSxbMixbNl0sWzddLCJmaWx0ZXJpbmciXSxbMixbNF0sWzddLCJmaWx0ZXJpbmciXSxbLTEsWzEyXSxbMTNdLFsxNF0sWzE1XSxbMTZdLFsxN11dLFswLCJmc19tYWluIiwiZnNfbWFpbiIsImZyYWdtZW50IixbMTFdLFsxOF1dLFstMSxbMTldXV0sWzIwXV0
var n = [
	1,
	[
		[
			"name",
			"mangledName",
			"stage",
			"bindings",
			"samplingPairs"
		],
		["group", "binding"],
		[
			"texture",
			"sampler",
			"mode"
		]
	],
	[
		[
			1,
			0,
			0
		],
		[
			1,
			0,
			1
		],
		[
			1,
			0,
			2
		],
		[
			1,
			0,
			3
		],
		[
			1,
			0,
			4
		],
		[
			1,
			0,
			5
		],
		[
			1,
			0,
			6
		],
		[
			1,
			0,
			7
		],
		[
			1,
			0,
			8
		],
		[
			1,
			0,
			9
		],
		[
			1,
			0,
			10
		],
		[
			-1,
			[0],
			[1],
			[2],
			[3],
			[4],
			[5],
			[6],
			[7],
			[8],
			[9],
			[10]
		],
		[
			2,
			[9],
			[10],
			"filtering"
		],
		[
			2,
			[8],
			[10],
			"filtering"
		],
		[
			2,
			[5],
			[7],
			"filtering"
		],
		[
			2,
			[3],
			[7],
			"filtering"
		],
		[
			2,
			[6],
			[7],
			"filtering"
		],
		[
			2,
			[4],
			[7],
			"filtering"
		],
		[
			-1,
			[12],
			[13],
			[14],
			[15],
			[16],
			[17]
		],
		[
			0,
			"fs_main",
			"fs_main",
			"fragment",
			[11],
			[18]
		],
		[-1, [19]]
	],
	[20]
], 
// node_modules/@vgpu/wgsl/src/metadata.wgsl?__vgpu_packed_v1=WzEsW1sibmFtZSIsIm9mZnNldCIsImFsaWduIiwic2l6ZSIsInR5cGUiLCJsYXlvdXQiXSxbImtpbmQiLCJ3aWR0aCIsImVsZW1lbnQiXSxbImtpbmQiLCJuYW1lIl0sWyJuYW1lIiwibWFuZ2xlZE5hbWUiLCJsYXlvdXRNb2RlIiwidHlwZSIsImFsaWduIiwic2l6ZSJdXSxbWzIsInNjYWxhciIsImYzMiJdLFsxLCJ2ZWN0b3IiLDMsWzBdXSxbMywib3JpZ2luIiwib3JpZ2luIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzFdLDE2LDEyXSxbMCwib3JpZ2luIiwwLDE2LDEyLFsxXSxbMl1dLFszLCJfcGFkMCIsIl9wYWQwIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzBdLDQsNF0sWzAsIl9wYWQwIiwxMiw0LDQsWzBdLFs0XV0sWzMsInJheUZvcndhcmQiLCJyYXlGb3J3YXJkIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzFdLDE2LDEyXSxbMCwicmF5Rm9yd2FyZCIsMTYsMTYsMTIsWzFdLFs2XV0sWzMsIl9wYWQxIiwiX3BhZDEiLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMF0sNCw0XSxbMCwiX3BhZDEiLDI4LDQsNCxbMF0sWzhdXSxbMywicmF5UmlnaHQiLCJyYXlSaWdodCIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFsxXSwxNiwxMl0sWzAsInJheVJpZ2h0IiwzMiwxNiwxMixbMV0sWzEwXV0sWzMsIl9wYWQyIiwiX3BhZDIiLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMF0sNCw0XSxbMCwiX3BhZDIiLDQ0LDQsNCxbMF0sWzEyXV0sWzMsInJheVVwIiwicmF5VXAiLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMV0sMTYsMTJdLFswLCJyYXlVcCIsNDgsMTYsMTIsWzFdLFsxNF1dLFszLCJfcGFkMyIsIl9wYWQzIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzBdLDQsNF0sWzAsIl9wYWQzIiw2MCw0LDQsWzBdLFsxNl1dLFsxLCJ2ZWN0b3IiLDIsWzBdXSxbMywic2l6ZSIsInNpemUiLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMThdLDgsOF0sWzAsInNpemUiLDY0LDgsOCxbMThdLFsxOV1dLFszLCJfcGFkNCIsIl9wYWQ0Iiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzE4XSw4LDhdLFswLCJfcGFkNCIsNzIsOCw4LFsxOF0sWzIxXV0sWy0xLFszXSxbNV0sWzddLFs5XSxbMTFdLFsxM10sWzE1XSxbMTddLFsyMF0sWzIyXV1dLFsyM11d
r = [
	1,
	[
		[
			"name",
			"offset",
			"align",
			"size",
			"type",
			"layout"
		],
		[
			"kind",
			"width",
			"element"
		],
		["kind", "name"],
		[
			"name",
			"mangledName",
			"layoutMode",
			"type",
			"align",
			"size"
		]
	],
	[
		[
			2,
			"scalar",
			"f32"
		],
		[
			1,
			"vector",
			3,
			[0]
		],
		[
			3,
			"origin",
			"origin",
			"wgsl-host-shareable-v1",
			[1],
			16,
			12
		],
		[
			0,
			"origin",
			0,
			16,
			12,
			[1],
			[2]
		],
		[
			3,
			"_pad0",
			"_pad0",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"_pad0",
			12,
			4,
			4,
			[0],
			[4]
		],
		[
			3,
			"rayForward",
			"rayForward",
			"wgsl-host-shareable-v1",
			[1],
			16,
			12
		],
		[
			0,
			"rayForward",
			16,
			16,
			12,
			[1],
			[6]
		],
		[
			3,
			"_pad1",
			"_pad1",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"_pad1",
			28,
			4,
			4,
			[0],
			[8]
		],
		[
			3,
			"rayRight",
			"rayRight",
			"wgsl-host-shareable-v1",
			[1],
			16,
			12
		],
		[
			0,
			"rayRight",
			32,
			16,
			12,
			[1],
			[10]
		],
		[
			3,
			"_pad2",
			"_pad2",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"_pad2",
			44,
			4,
			4,
			[0],
			[12]
		],
		[
			3,
			"rayUp",
			"rayUp",
			"wgsl-host-shareable-v1",
			[1],
			16,
			12
		],
		[
			0,
			"rayUp",
			48,
			16,
			12,
			[1],
			[14]
		],
		[
			3,
			"_pad3",
			"_pad3",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"_pad3",
			60,
			4,
			4,
			[0],
			[16]
		],
		[
			1,
			"vector",
			2,
			[0]
		],
		[
			3,
			"size",
			"size",
			"wgsl-host-shareable-v1",
			[18],
			8,
			8
		],
		[
			0,
			"size",
			64,
			8,
			8,
			[18],
			[19]
		],
		[
			3,
			"_pad4",
			"_pad4",
			"wgsl-host-shareable-v1",
			[18],
			8,
			8
		],
		[
			0,
			"_pad4",
			72,
			8,
			8,
			[18],
			[21]
		],
		[
			-1,
			[3],
			[5],
			[7],
			[9],
			[11],
			[13],
			[15],
			[17],
			[20],
			[22]
		]
	],
	[23]
], 
// node_modules/@vgpu/wgsl/src/metadata.wgsl?__vgpu_packed_v1=WzEsW1sibmFtZSIsIm9mZnNldCIsImFsaWduIiwic2l6ZSIsInR5cGUiLCJsYXlvdXQiXSxbImtpbmQiLCJ3aWR0aCIsImVsZW1lbnQiXSxbImtpbmQiLCJuYW1lIl0sWyJuYW1lIiwibWFuZ2xlZE5hbWUiLCJsYXlvdXRNb2RlIiwidHlwZSIsImFsaWduIiwic2l6ZSJdXSxbWzIsInNjYWxhciIsImYzMiJdLFsxLCJ2ZWN0b3IiLDMsWzBdXSxbMywicmF5bGVpZ2hTY2F0dGVyaW5nIiwicmF5bGVpZ2hTY2F0dGVyaW5nIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzFdLDE2LDEyXSxbMCwicmF5bGVpZ2hTY2F0dGVyaW5nIiwwLDE2LDEyLFsxXSxbMl1dLFszLCJyYXlsZWlnaFNjYWxlSGVpZ2h0IiwicmF5bGVpZ2hTY2FsZUhlaWdodCIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFswXSw0LDRdLFswLCJyYXlsZWlnaFNjYWxlSGVpZ2h0IiwxMiw0LDQsWzBdLFs0XV0sWzMsIm1pZVNjYXR0ZXJpbmciLCJtaWVTY2F0dGVyaW5nIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzFdLDE2LDEyXSxbMCwibWllU2NhdHRlcmluZyIsMTYsMTYsMTIsWzFdLFs2XV0sWzMsIm1pZVNjYWxlSGVpZ2h0IiwibWllU2NhbGVIZWlnaHQiLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMF0sNCw0XSxbMCwibWllU2NhbGVIZWlnaHQiLDI4LDQsNCxbMF0sWzhdXSxbMywibWllQWJzb3JwdGlvbiIsIm1pZUFic29ycHRpb24iLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMV0sMTYsMTJdLFswLCJtaWVBYnNvcnB0aW9uIiwzMiwxNiwxMixbMV0sWzEwXV0sWzMsIm1pZUciLCJtaWVHIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzBdLDQsNF0sWzAsIm1pZUciLDQ0LDQsNCxbMF0sWzEyXV0sWzMsIm96b25lQWJzb3JwdGlvbiIsIm96b25lQWJzb3JwdGlvbiIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFsxXSwxNiwxMl0sWzAsIm96b25lQWJzb3JwdGlvbiIsNDgsMTYsMTIsWzFdLFsxNF1dLFszLCJvem9uZUNlbnRlciIsIm96b25lQ2VudGVyIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzBdLDQsNF0sWzAsIm96b25lQ2VudGVyIiw2MCw0LDQsWzBdLFsxNl1dLFszLCJncm91bmRBbGJlZG8iLCJncm91bmRBbGJlZG8iLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMV0sMTYsMTJdLFswLCJncm91bmRBbGJlZG8iLDY0LDE2LDEyLFsxXSxbMThdXSxbMywib3pvbmVXaWR0aCIsIm96b25lV2lkdGgiLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMF0sNCw0XSxbMCwib3pvbmVXaWR0aCIsNzYsNCw0LFswXSxbMjBdXSxbMywic3VuSWxsdW1pbmFuY2UiLCJzdW5JbGx1bWluYW5jZSIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFsxXSwxNiwxMl0sWzAsInN1bklsbHVtaW5hbmNlIiw4MCwxNiwxMixbMV0sWzIyXV0sWzMsImdyb3VuZFJhZGl1cyIsImdyb3VuZFJhZGl1cyIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFswXSw0LDRdLFswLCJncm91bmRSYWRpdXMiLDkyLDQsNCxbMF0sWzI0XV0sWzMsInN1bkRpcmVjdGlvbiIsInN1bkRpcmVjdGlvbiIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFsxXSwxNiwxMl0sWzAsInN1bkRpcmVjdGlvbiIsOTYsMTYsMTIsWzFdLFsyNl1dLFszLCJhdG1vc3BoZXJlUmFkaXVzIiwiYXRtb3NwaGVyZVJhZGl1cyIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFswXSw0LDRdLFswLCJhdG1vc3BoZXJlUmFkaXVzIiwxMDgsNCw0LFswXSxbMjhdXSxbMywib2JzZXJ2ZXJIZWlnaHQiLCJvYnNlcnZlckhlaWdodCIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFswXSw0LDRdLFswLCJvYnNlcnZlckhlaWdodCIsMTEyLDQsNCxbMF0sWzMwXV0sWzMsInN1bkFuZ3VsYXJSYWRpdXMiLCJzdW5Bbmd1bGFyUmFkaXVzIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzBdLDQsNF0sWzAsInN1bkFuZ3VsYXJSYWRpdXMiLDExNiw0LDQsWzBdLFszMl1dLFszLCJfcGFkMCIsIl9wYWQwIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzBdLDQsNF0sWzAsIl9wYWQwIiwxMjAsNCw0LFswXSxbMzRdXSxbMywiX3BhZDEiLCJfcGFkMSIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFswXSw0LDRdLFswLCJfcGFkMSIsMTI0LDQsNCxbMF0sWzM2XV0sWy0xLFszXSxbNV0sWzddLFs5XSxbMTFdLFsxM10sWzE1XSxbMTddLFsxOV0sWzIxXSxbMjNdLFsyNV0sWzI3XSxbMjldLFszMV0sWzMzXSxbMzVdLFszN11dXSxbMzhdXQ
lb = [
	1,
	[
		[
			"name",
			"offset",
			"align",
			"size",
			"type",
			"layout"
		],
		[
			"kind",
			"width",
			"element"
		],
		["kind", "name"],
		[
			"name",
			"mangledName",
			"layoutMode",
			"type",
			"align",
			"size"
		]
	],
	[
		[
			2,
			"scalar",
			"f32"
		],
		[
			1,
			"vector",
			3,
			[0]
		],
		[
			3,
			"rayleighScattering",
			"rayleighScattering",
			"wgsl-host-shareable-v1",
			[1],
			16,
			12
		],
		[
			0,
			"rayleighScattering",
			0,
			16,
			12,
			[1],
			[2]
		],
		[
			3,
			"rayleighScaleHeight",
			"rayleighScaleHeight",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"rayleighScaleHeight",
			12,
			4,
			4,
			[0],
			[4]
		],
		[
			3,
			"mieScattering",
			"mieScattering",
			"wgsl-host-shareable-v1",
			[1],
			16,
			12
		],
		[
			0,
			"mieScattering",
			16,
			16,
			12,
			[1],
			[6]
		],
		[
			3,
			"mieScaleHeight",
			"mieScaleHeight",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"mieScaleHeight",
			28,
			4,
			4,
			[0],
			[8]
		],
		[
			3,
			"mieAbsorption",
			"mieAbsorption",
			"wgsl-host-shareable-v1",
			[1],
			16,
			12
		],
		[
			0,
			"mieAbsorption",
			32,
			16,
			12,
			[1],
			[10]
		],
		[
			3,
			"mieG",
			"mieG",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"mieG",
			44,
			4,
			4,
			[0],
			[12]
		],
		[
			3,
			"ozoneAbsorption",
			"ozoneAbsorption",
			"wgsl-host-shareable-v1",
			[1],
			16,
			12
		],
		[
			0,
			"ozoneAbsorption",
			48,
			16,
			12,
			[1],
			[14]
		],
		[
			3,
			"ozoneCenter",
			"ozoneCenter",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"ozoneCenter",
			60,
			4,
			4,
			[0],
			[16]
		],
		[
			3,
			"groundAlbedo",
			"groundAlbedo",
			"wgsl-host-shareable-v1",
			[1],
			16,
			12
		],
		[
			0,
			"groundAlbedo",
			64,
			16,
			12,
			[1],
			[18]
		],
		[
			3,
			"ozoneWidth",
			"ozoneWidth",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"ozoneWidth",
			76,
			4,
			4,
			[0],
			[20]
		],
		[
			3,
			"sunIlluminance",
			"sunIlluminance",
			"wgsl-host-shareable-v1",
			[1],
			16,
			12
		],
		[
			0,
			"sunIlluminance",
			80,
			16,
			12,
			[1],
			[22]
		],
		[
			3,
			"groundRadius",
			"groundRadius",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"groundRadius",
			92,
			4,
			4,
			[0],
			[24]
		],
		[
			3,
			"sunDirection",
			"sunDirection",
			"wgsl-host-shareable-v1",
			[1],
			16,
			12
		],
		[
			0,
			"sunDirection",
			96,
			16,
			12,
			[1],
			[26]
		],
		[
			3,
			"atmosphereRadius",
			"atmosphereRadius",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"atmosphereRadius",
			108,
			4,
			4,
			[0],
			[28]
		],
		[
			3,
			"observerHeight",
			"observerHeight",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"observerHeight",
			112,
			4,
			4,
			[0],
			[30]
		],
		[
			3,
			"sunAngularRadius",
			"sunAngularRadius",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"sunAngularRadius",
			116,
			4,
			4,
			[0],
			[32]
		],
		[
			3,
			"_pad0",
			"_pad0",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"_pad0",
			120,
			4,
			4,
			[0],
			[34]
		],
		[
			3,
			"_pad1",
			"_pad1",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"_pad1",
			124,
			4,
			4,
			[0],
			[36]
		],
		[
			-1,
			[3],
			[5],
			[7],
			[9],
			[11],
			[13],
			[15],
			[17],
			[19],
			[21],
			[23],
			[25],
			[27],
			[29],
			[31],
			[33],
			[35],
			[37]
		]
	],
	[38]
], 
// node_modules/@vgpu/wgsl/src/metadata.wgsl?__vgpu_packed_v1=WzEsW1sibmFtZSIsIm9mZnNldCIsImFsaWduIiwic2l6ZSIsInR5cGUiLCJsYXlvdXQiXSxbImtpbmQiLCJuYW1lIl0sWyJuYW1lIiwibWFuZ2xlZE5hbWUiLCJsYXlvdXRNb2RlIiwidHlwZSIsImFsaWduIiwic2l6ZSJdXSxbWzEsInNjYWxhciIsImYzMiJdLFsyLCJib3R0b20iLCJib3R0b20iLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMF0sNCw0XSxbMCwiYm90dG9tIiwwLDQsNCxbMF0sWzFdXSxbMiwidG9wIiwidG9wIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzBdLDQsNF0sWzAsInRvcCIsNCw0LDQsWzBdLFszXV0sWzIsImNvdmVyYWdlIiwiY292ZXJhZ2UiLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMF0sNCw0XSxbMCwiY292ZXJhZ2UiLDgsNCw0LFswXSxbNV1dLFsyLCJkZW5zaXR5IiwiZGVuc2l0eSIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFswXSw0LDRdLFswLCJkZW5zaXR5IiwxMiw0LDQsWzBdLFs3XV0sWzIsInNoYXBlU2NhbGUiLCJzaGFwZVNjYWxlIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzBdLDQsNF0sWzAsInNoYXBlU2NhbGUiLDE2LDQsNCxbMF0sWzldXSxbMiwiZGV0YWlsU2NhbGUiLCJkZXRhaWxTY2FsZSIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFswXSw0LDRdLFswLCJkZXRhaWxTY2FsZSIsMjAsNCw0LFswXSxbMTFdXSxbMiwid2VhdGhlclNjYWxlIiwid2VhdGhlclNjYWxlIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzBdLDQsNF0sWzAsIndlYXRoZXJTY2FsZSIsMjQsNCw0LFswXSxbMTNdXSxbMiwid2luZCIsIndpbmQiLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMF0sNCw0XSxbMCwid2luZCIsMjgsNCw0LFswXSxbMTVdXSxbMiwiZGV0YWlsU3RyZW5ndGgiLCJkZXRhaWxTdHJlbmd0aCIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFswXSw0LDRdLFswLCJkZXRhaWxTdHJlbmd0aCIsMzIsNCw0LFswXSxbMTddXSxbMiwiZ3JvdW5kUmFkaXVzIiwiZ3JvdW5kUmFkaXVzIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzBdLDQsNF0sWzAsImdyb3VuZFJhZGl1cyIsMzYsNCw0LFswXSxbMTldXSxbMiwiY3VybFN0cmVuZ3RoIiwiY3VybFN0cmVuZ3RoIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzBdLDQsNF0sWzAsImN1cmxTdHJlbmd0aCIsNDAsNCw0LFswXSxbMjFdXSxbMiwiZGV0YWlsTG9kRGlzdGFuY2UiLCJkZXRhaWxMb2REaXN0YW5jZSIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFswXSw0LDRdLFswLCJkZXRhaWxMb2REaXN0YW5jZSIsNDQsNCw0LFswXSxbMjNdXSxbMiwidHlwZUJpYXMiLCJ0eXBlQmlhcyIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFswXSw0LDRdLFswLCJ0eXBlQmlhcyIsNDgsNCw0LFswXSxbMjVdXSxbMiwic2VlZCIsInNlZWQiLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMF0sNCw0XSxbMCwic2VlZCIsNTIsNCw0LFswXSxbMjddXSxbMiwib2Zmc2V0WCIsIm9mZnNldFgiLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMF0sNCw0XSxbMCwib2Zmc2V0WCIsNTYsNCw0LFswXSxbMjldXSxbMiwib2Zmc2V0WiIsIm9mZnNldFoiLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMF0sNCw0XSxbMCwib2Zmc2V0WiIsNjAsNCw0LFswXSxbMzFdXSxbLTEsWzJdLFs0XSxbNl0sWzhdLFsxMF0sWzEyXSxbMTRdLFsxNl0sWzE4XSxbMjBdLFsyMl0sWzI0XSxbMjZdLFsyOF0sWzMwXSxbMzJdXV0sWzMzXV0
ub = [
	1,
	[
		[
			"name",
			"offset",
			"align",
			"size",
			"type",
			"layout"
		],
		["kind", "name"],
		[
			"name",
			"mangledName",
			"layoutMode",
			"type",
			"align",
			"size"
		]
	],
	[
		[
			1,
			"scalar",
			"f32"
		],
		[
			2,
			"bottom",
			"bottom",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"bottom",
			0,
			4,
			4,
			[0],
			[1]
		],
		[
			2,
			"top",
			"top",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"top",
			4,
			4,
			4,
			[0],
			[3]
		],
		[
			2,
			"coverage",
			"coverage",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"coverage",
			8,
			4,
			4,
			[0],
			[5]
		],
		[
			2,
			"density",
			"density",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"density",
			12,
			4,
			4,
			[0],
			[7]
		],
		[
			2,
			"shapeScale",
			"shapeScale",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"shapeScale",
			16,
			4,
			4,
			[0],
			[9]
		],
		[
			2,
			"detailScale",
			"detailScale",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"detailScale",
			20,
			4,
			4,
			[0],
			[11]
		],
		[
			2,
			"weatherScale",
			"weatherScale",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"weatherScale",
			24,
			4,
			4,
			[0],
			[13]
		],
		[
			2,
			"wind",
			"wind",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"wind",
			28,
			4,
			4,
			[0],
			[15]
		],
		[
			2,
			"detailStrength",
			"detailStrength",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"detailStrength",
			32,
			4,
			4,
			[0],
			[17]
		],
		[
			2,
			"groundRadius",
			"groundRadius",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"groundRadius",
			36,
			4,
			4,
			[0],
			[19]
		],
		[
			2,
			"curlStrength",
			"curlStrength",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"curlStrength",
			40,
			4,
			4,
			[0],
			[21]
		],
		[
			2,
			"detailLodDistance",
			"detailLodDistance",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"detailLodDistance",
			44,
			4,
			4,
			[0],
			[23]
		],
		[
			2,
			"typeBias",
			"typeBias",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"typeBias",
			48,
			4,
			4,
			[0],
			[25]
		],
		[
			2,
			"seed",
			"seed",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"seed",
			52,
			4,
			4,
			[0],
			[27]
		],
		[
			2,
			"offsetX",
			"offsetX",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"offsetX",
			56,
			4,
			4,
			[0],
			[29]
		],
		[
			2,
			"offsetZ",
			"offsetZ",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"offsetZ",
			60,
			4,
			4,
			[0],
			[31]
		],
		[
			-1,
			[2],
			[4],
			[6],
			[8],
			[10],
			[12],
			[14],
			[16],
			[18],
			[20],
			[22],
			[24],
			[26],
			[28],
			[30],
			[32]
		]
	],
	[33]
], 
// realistic-ocean/raymarched-cloud-layer/passes/march.wgsl
db = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(db), e), fb = /* @__PURE__ */ db({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\raymarched-cloud-layer\\passes\\march.wgsl\n// Entry shader of the march pass (fullscreen effect into the view target, rgba16float, cleared to\n// (0, 0, 0, 1)). Every texel is marched every frame: premultiplied in-scattered radiance in rgb,\n// transmittance of the cloud layer in a. Extracted from apps/docs/registry/examples/atmosphere/clouds-march.wgsl\n// with the example's temporal lattice, jitter, scene clip and aerial table left out (contract\n// section 1). No depth texture is read.\n     \n        \n\n@group(0) @binding(0) var<uniform> layer: _vgsl_832ad506__RaymarchedCloudLayerLayer;\n@group(0) @binding(1) var<uniform> ray: _vgsl_832ad506__RaymarchedCloudLayerRay;\n@group(0) @binding(2) var<uniform> sky: _vgsl_1d0ab8be__SkyViewLut;\n@group(0) @binding(3) var shapeNoise: texture_3d<f32>;\n@group(0) @binding(4) var detailNoise: texture_3d<f32>;\n@group(0) @binding(5) var weatherMap: texture_2d<f32>;\n@group(0) @binding(6) var curlNoise: texture_2d<f32>;\n@group(0) @binding(7) var noiseSampler: sampler;\n@group(0) @binding(8) var transmittance: texture_2d<f32>;\n@group(0) @binding(9) var skyView: texture_2d<f32>;\n@group(0) @binding(10) var skySampler: sampler;\n\n@fragment\nfn fs_main(@builtin(position) fragCoord: vec4f) -> @location(0) vec4f {\n  let texel = vec2i(fragCoord.xy);\n  // The texel's centre: row 0 at the top, NDC y up.\n  let uv = (vec2f(texel) + 0.5) / ray.size;\n  let dir = normalize(ray.rayForward + (uv.x * 2.0 - 1.0) * ray.rayRight + (1.0 - uv.y * 2.0) * ray.rayUp);\n  return _vgsl_832ad506__raymarchedCloudLayerMarch(\n    layer, sky, shapeNoise, detailNoise, weatherMap, curlNoise, noiseSampler,\n    transmittance, skyView, skySampler, ray.origin, dir, _vgsl_832ad506__raymarchedCloudLayerNoise(texel),\n  );\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\sky-view-lut\\sky-view-lut.wgsl\n// Physically based clear sky: S. Hillaire, \"A Scalable and Production Ready Sky and Atmosphere\n// Rendering Technique\", EGSR 2020. Extracted from apps/docs/registry/examples/atmosphere/ (MIT), reduced to\n// the transmittance, multi-scattering and sky-view tables.\n//\n// Pure module: no bindings, no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up; the observer stands at (0, observerHeight, 0). Directions are unit\n// vectors; `direction` points from the observer out into the sky and `sunDirection` towards the sun.\n// Radiance is relative to `sunIlluminance`; every output is linear.\n\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_PI: f32 = 3.14159265358979;\n// Samples of the planet-shadow test start this far (km) above the sample point.\n \n \n const _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_WIDTH: f32 = 192.0;\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_HEIGHT: f32 = 108.0;\n\n// 128 bytes, eight rows of vec3f + f32. The caller's uniform; `skyViewLutUniform(sky)` fills it.\n struct _vgsl_1d0ab8be__SkyViewLut {\n  rayleighScattering: vec3f, rayleighScaleHeight: f32,\n  mieScattering: vec3f, mieScaleHeight: f32,\n  mieAbsorption: vec3f, mieG: f32,\n  ozoneAbsorption: vec3f, ozoneCenter: f32,\n  groundAlbedo: vec3f, ozoneWidth: f32,\n  sunIlluminance: vec3f, groundRadius: f32,\n  sunDirection: vec3f, atmosphereRadius: f32,\n  // Km from the planet centre: groundRadius + altitude / 1000.\n  observerHeight: f32, sunAngularRadius: f32, _pad0: f32, _pad1: f32,\n}\n\n// Scattering and extinction coefficients (per km) at one point.\n \n// Result of one integration along a ray: in-scattered luminance, transmittance to the ray's end, and\n// the fraction of light scattered once (the ratio of the multiple-scattering series).\n \n \n \n\n// ---------------------------------------------------------------------------------------------\n// What an experience calls.\n\n// Radiance of the sky seen along unit world `direction`, without the sun disc. Below the horizon\n// only the air between the observer and the ground: cover it, or clamp direction.y to 0 first.\n fn _vgsl_1d0ab8be__skyViewLutLuminance(sky: _vgsl_1d0ab8be__SkyViewLut, skyView: texture_2d<f32>, samp: sampler, direction: vec3f) -> vec3f {\n  let hitsGround = _vgsl_1d0ab8be__skyViewLutRaySphereRadial(sky.observerHeight, direction.y, sky.groundRadius) >= 0.0;\n  let lightViewCos = _vgsl_1d0ab8be__skyViewLutHorizontalCos(direction, sky.sunDirection);\n  let uv = _vgsl_1d0ab8be__skyViewLutSkyViewUv(sky, sky.observerHeight, direction.y, lightViewCos, hitsGround);\n  return textureSampleLevel(skyView, samp, uv, 0.0).rgb;\n}\n\n// Radiance of the sun disc along `direction`: sunIlluminance * T / solidAngle inside the disc,\n// smoothed over the outer 10% of its radius, 0 outside and 0 below the horizon. Not clamped.\n \n\n// Sunlight reaching the observer, per unit area facing the sun. Fades out as the disc sets: half\n// when its centre is on the horizon, 0 once the whole disc is below it.\n \n\n// Mean sky radiance of five directions (the zenith and four 30 degrees above the horizon, every\n// 90 degrees of azimuth from the sun's): the sky irradiance on a horizontal surface over pi, without\n// the sun. Five lookups: call it per vertex or once per frame.\n \n\n// NOT physical: an artistic fade of a distant surface into the sky just above the horizon, so a sea\n// does not end in a hard line. `direction` points from the eye to the surface point (unit);\n// `halfDistance` is the distance in metres at which half of `surface` has been replaced: the sky\n// takes 1 - 2^(-distance / halfDistance) of the result. Returns `surface` unchanged when\n// `distance <= 0` or `halfDistance <= 0`. A `direction` with no horizontal part (length under 1e-6)\n// fades towards the sun's azimuth, as skyViewLutLuminance reads such a direction (+x when the sun\n// has none either). Aerial perspective is not this: see the README.\n \n\n// ---------------------------------------------------------------------------------------------\n// What the passes use.\n\n// Cosine between the horizontal parts of `a` and `b`; 1 when either has (almost) none.\n fn _vgsl_1d0ab8be__skyViewLutHorizontalCos(a: vec3f, b: vec3f) -> f32 {\n  let ha = vec2f(a.x, a.z);\n  let hb = vec2f(b.x, b.z);\n  let la = dot(ha, ha);\n  let lb = dot(hb, hb);\n  if (la < 1e-12 || lb < 1e-12) { return 1.0; }\n  return clamp(dot(ha, hb) / sqrt(la * lb), -1.0, 1.0);\n}\n\n// Nearest non-negative distance along unit `dir` from `origin` to the sphere of `radius` centred at\n// the origin, or -1 when the ray misses it. Written to keep its digits in f32: c = (r - R)(r + R)\n// instead of r^2 - R^2 (both about 4e7 here), and the near root as c / q instead of -b - sqrt(...).\n fn _vgsl_1d0ab8be__skyViewLutRaySphere(origin: vec3f, dir: vec3f, radius: f32) -> f32 {\n  let r = length(origin);\n  let b = dot(dir, origin);\n  let c = (r - radius) * (r + radius);\n  let delta = b * b - c;\n  if (delta < 0.0) { return -1.0; }\n  let root = sqrt(delta);\n  let q = -(b + select(-root, root, b >= 0.0));\n  if (q == 0.0) { return 0.0; }\n  let sol0 = q;\n  let sol1 = c / q;\n  if (sol0 < 0.0 && sol1 < 0.0) { return -1.0; }\n  if (sol0 < 0.0) { return max(0.0, sol1); }\n  if (sol1 < 0.0) { return max(0.0, sol0); }\n  return max(0.0, min(sol0, sol1));\n}\n\n// The same distance for a ray from a point at radius `r` km on the y axis (the observer), with\n// `cosZenith` = dir.y. `r` is passed instead of taken as length(origin): near the planet's radius,\n// length(vec3f(0, r, 0)) can come back one f32 step (0.49 m) off at about a quarter of heights, which\n// moves a ground hit seen from a few metres up by 15 to 35%.\n fn _vgsl_1d0ab8be__skyViewLutRaySphereRadial(r: f32, cosZenith: f32, radius: f32) -> f32 {\n  let b = r * cosZenith;\n  let c = (r - radius) * (r + radius);\n  let delta = b * b - c;\n  if (delta < 0.0) { return -1.0; }\n  let root = sqrt(delta);\n  let q = -(b + select(-root, root, b >= 0.0));\n  if (q == 0.0) { return 0.0; }\n  let sol0 = q;\n  let sol1 = c / q;\n  if (sol0 < 0.0 && sol1 < 0.0) { return -1.0; }\n  if (sol0 < 0.0) { return max(0.0, sol1); }\n  if (sol1 < 0.0) { return max(0.0, sol0); }\n  return max(0.0, min(sol0, sol1));\n}\n\n \n\n// cosTheta = dot(dir, sunDir): 1 looking straight at the sun.\n \n\n// Cornette-Shanks; forward scattering peaks at cosTheta = 1.\n \n\n// Unit coordinate in [0, 1] to a coordinate that lands on the first and last texel centres.\n fn _vgsl_1d0ab8be__skyViewLutToSubUv(u: f32, resolution: f32) -> f32 { return (u + 0.5 / resolution) * (resolution / (resolution + 1.0)); }\n \n\n// Bruneton's parametrisation: u = distance to the top boundary, v = height. Used as is (no\n// half-texel correction); u = 1 is the ray that grazes the ground.\n fn _vgsl_1d0ab8be__skyViewLutTransmittanceUv(sky: _vgsl_1d0ab8be__SkyViewLut, viewHeight: f32, viewZenithCos: f32) -> vec2f {\n  let rg = sky.groundRadius;\n  let rt = sky.atmosphereRadius;\n  let h = sqrt(max(0.0, (rt - rg) * (rt + rg)));\n  let rho = sqrt(max(0.0, (viewHeight - rg) * (viewHeight + rg)));\n  let discriminant = viewHeight * viewHeight * (viewZenithCos * viewZenithCos - 1.0) + rt * rt;\n  let d = max(0.0, -viewHeight * viewZenithCos + sqrt(max(0.0, discriminant)));\n  let dMin = rt - viewHeight;\n  let dMax = rho + h;\n  return vec2f((d - dMin) / (dMax - dMin), rho / h);\n}\n\n// Inverse of skyViewLutTransmittanceUv, for the texel at `uv`.\n \n\n// Transmittance from height `viewHeight` (km from the centre) to the top of the atmosphere along\n// the direction with zenith cosine `viewZenithCos`. Below the horizon it clamps to the grazing ray.\n fn _vgsl_1d0ab8be__skyViewLutTransmittance(sky: _vgsl_1d0ab8be__SkyViewLut, transmittance: texture_2d<f32>, samp: sampler, viewHeight: f32, viewZenithCos: f32) -> vec3f {\n  return textureSampleLevel(transmittance, samp, _vgsl_1d0ab8be__skyViewLutTransmittanceUv(sky, viewHeight, viewZenithCos), 0.0).rgb;\n}\n\n// Psi(r, muS): multiple-scattering luminance for a unit sun. The published mapping (saturate then\n// sub-uv), which is not the exact inverse of the table's texel mapping; kept on purpose.\n \n\n// Sky-view table lookup: latitude folded at the horizon (v = 0.5) so the horizon keeps most texels;\n// u = 0 towards the sun's azimuth, u = 1 away from it.\n fn _vgsl_1d0ab8be__skyViewLutSkyViewUv(sky: _vgsl_1d0ab8be__SkyViewLut, viewHeight: f32, viewZenithCos: f32, lightViewCos: f32, hitsGround: bool) -> vec2f {\n  let rg = sky.groundRadius;\n  let vHorizon = sqrt(max(0.0, (viewHeight - rg) * (viewHeight + rg)));\n  let beta = acos(clamp(vHorizon / viewHeight, -1.0, 1.0));\n  let zenithHorizon = _vgsl_1d0ab8be__SKY_VIEW_LUT_PI - beta;\n  let viewZenith = acos(clamp(viewZenithCos, -1.0, 1.0));\n  var v = 0.0;\n  if (!hitsGround) {\n    v = 0.5 * (1.0 - sqrt(saturate(1.0 - viewZenith / zenithHorizon)));\n  } else {\n    v = 0.5 + 0.5 * sqrt(saturate((viewZenith - zenithHorizon) / beta));\n  }\n  let u = sqrt(saturate(0.5 - 0.5 * lightViewCos));\n  return vec2f(_vgsl_1d0ab8be__skyViewLutToSubUv(u, _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_WIDTH), _vgsl_1d0ab8be__skyViewLutToSubUv(v, _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_HEIGHT));\n}\n\n// Inverse of skyViewLutSkyViewUv, for the texel at `uv`.\n \n\n// One pass of Hillaire's integrator along the ray from `origin` (km) in unit `dir` to the nearest of\n// the ground and the top of the atmosphere. `phases`: Rayleigh + Mie phases, else isotropic.\n// `ground`: add the sunlit ground where the ray ends on it. `multi`: add the multi-scatter term read\n// from `multiScatter` (any texture may be passed when false). Scales with sky.sunIlluminance.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\raymarched-cloud-layer\\raymarched-cloud-layer.wgsl\n// Volumetric cumulus/stratus clouds between 1.6 and 4.2 km, lit by sky-view-lut's sun and sky.\n// A. Schneider and N. Vos, \"The Real-Time Volumetric Cloudscapes of Horizon: Zero Dawn\" (SIGGRAPH\n// 2015) for the noise, weather, height gradient, coverage remap and erosion; M. Wrenninge, \"Oz: The\n// Great and Volumetric\" (SIGGRAPH 2013) for the multiple-scattering octaves; S. Hillaire (SIGGRAPH\n// 2016) section 5.6.3 for the energy-conserving step. Extracted from apps/docs/registry/examples/atmosphere/\n// (MIT): noise-common.wgsl, clouds-common.wgsl and clouds-march.wgsl, renamed with the prefix.\n//\n// Pure module: no resources and no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up. Directions are unit vectors; `dir` points from the eye outwards and\n// `sunDirection` towards the sun. Radiance is relative to the sky's sunIlluminance, linear.\n \n     \n  \n\n// 64 bytes; same field order as the example's `Clouds`, with `shadows` and `pad1` replaced by\n// `offsetX` and `offsetZ` (the camera's horizontal position, km, a lookup offset). Km.\n struct _vgsl_832ad506__RaymarchedCloudLayerLayer {\n  bottom: f32, top: f32, coverage: f32, density: f32,\n  shapeScale: f32, detailScale: f32, weatherScale: f32, wind: f32,\n  detailStrength: f32, groundRadius: f32, curlStrength: f32, detailLodDistance: f32,\n  typeBias: f32, seed: f32, offsetX: f32, offsetZ: f32,\n}\n\n// 80 bytes; the march pass's uniform. origin in km, planet-centric; size of the view target.\n struct _vgsl_832ad506__RaymarchedCloudLayerRay {\n  origin: vec3f, _pad0: f32,\n  rayForward: vec3f, _pad1: f32,\n  rayRight: vec3f, _pad2: f32,\n  rayUp: vec3f, _pad3: f32,\n  size: vec2f, _pad4: vec2f,\n}\n\n// Entry/exit of the cloud shell along a ray (km). `valid` is false when the ray misses the shell\n// or hits the planet; `end` is already capped at start + 70 km.\n struct _vgsl_832ad506__RaymarchedCloudLayerRange { start: f32, end: f32, valid: bool }\n\n// Step budget from horizon to zenith rays (the example's fast mode, never doubled here).\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MARCH_STEPS: f32 = 160.0;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MIN_MARCH_STEPS: f32 = 80.0;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MAX_MARCH_STEPS: i32 = 320;\n// Densities below this are treated as the cloud surface and marched with half steps.\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_EDGE_DENSITY: f32 = 0.12;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_LIGHT_STEPS: i32 = 6;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MAX_MARCH_DISTANCE: f32 = 70.0;\n// Extinction per unit density, 1/km (cumulus, ~0.03/m).\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_EXTINCTION: f32 = 32.0;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_ALBEDO: f32 = 0.97;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_FORWARD_G: f32 = 0.75;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_BACK_G: f32 = -0.3;\n// Multiple-scattering octaves (Wrenninge): per-octave scattering, extinction and phase-eccentricity\n// multipliers. Scattering 0.5: thick bases darken with the column above them.\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_OCTAVES: i32 = 6;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_SCATTER: f32 = 0.5;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_EXTINCTION: f32 = 0.5;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_PHASE: f32 = 0.5;\n// Mean of the detail fbm over the noise volume (measured 0.494): what the erosion applies where its\n// pattern has faded out.\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_DETAIL_FBM_MEAN: f32 = 0.5;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_PI: f32 = 3.14159265358979;\n// Samples of the planet-shadow test start this far (km) above the sample point.\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_PLANET_RADIUS_OFFSET: f32 = 0.01;\n// Largest finite half float.\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_HALF_MAX: f32 = 65504.0;\n\n// ---------------------------------------------------------------------------------------------\n// What a caller uses.\n\n// The cloud texel for a full-resolution pixel: uv = fragCoord.xy / outputSize, with the item's\n// linear clamp sampler (bilinear upsample).\n \n\n// What is behind the clouds (the sky, the sun disc) seen through them: rgb is premultiplied.\n \n\n// Factor for a sun disc behind the clouds: 0 where the march stopped at its 1% transmittance cut-off,\n// so the disc (about 14000 times sunIlluminance) cannot show through thick cloud.\n \n\n// ---------------------------------------------------------------------------------------------\n// Tileable 3D noise for the cloud textures. Every function wraps its lattice at `period`, so a\n// texture filled over [0, 1) with an integer frequency repeats seamlessly.\n\n \n\n \n\n// Tileable gradient noise in roughly [-1, 1].\n \n\n// Tileable cellular noise: distance to the nearest feature point, in [0, ~1].\n \n\n \n\n fn _vgsl_832ad506__raymarchedCloudLayerRemap(value: f32, low: f32, high: f32, newLow: f32, newHigh: f32) -> f32 {\n  return newLow + (value - low) / (high - low) * (newHigh - newLow);\n}\n\n// ---------------------------------------------------------------------------------------------\n// Weather and density.\n\n fn _vgsl_832ad506__raymarchedCloudLayerHeightFraction(layer: _vgsl_832ad506__RaymarchedCloudLayerLayer, altitude: f32) -> f32 {\n  return saturate((altitude - layer.bottom) / (layer.top - layer.bottom));\n}\n\n// Weather texel at tangent-plane `xz` (km, the offset already added). The seed walks the tileable\n// map; the wind moves the lookup towards +x/+z, so the field drifts towards -x/-z.\n fn _vgsl_832ad506__raymarchedCloudLayerWeather(weather: texture_2d<f32>, samp: sampler, layer: _vgsl_832ad506__RaymarchedCloudLayerLayer, xz: vec2f) -> vec4f {\n  let seedOffset = vec2f(0.31 + fract(layer.seed * 0.173), 0.62 + fract(layer.seed * 0.377));\n  return textureSampleLevel(weather, samp, xz / layer.weatherScale + seedOffset + vec2f(layer.wind * 0.004, layer.wind * 0.001), 0.0);\n}\n\n// Cumulus grows tall, stratus stays flat; both vanish at the layer bounds. A long taper raises the\n// iso-surface threshold with height, so the 3D noise decides where each column's top sits.\n fn _vgsl_832ad506__raymarchedCloudLayerHeightGradient(hf: f32, cloudType: f32) -> f32 {\n  let stratus = smoothstep(0.0, 0.08, hf) * (1.0 - smoothstep(0.2, 0.42, hf));\n  let cumulus = smoothstep(0.0, 0.1, hf) * (1.0 - smoothstep(0.45, 1.0, hf));\n  return mix(stratus, cumulus, cloudType);\n}\n\n// Cloud density in [0, layer.density]. `position` is planet-centric (km); its xz plus the layer's\n// offset is the tangent-plane coordinate. `cheap` skips the erosion detail (light marches).\n// `viewDistance` from the camera drives the detail LOD rings (coarse to 4x, curl to 2x, fine to 1x\n// detailLodDistance); past a ring the erosion continues at its mean.\n fn _vgsl_832ad506__raymarchedCloudLayerDensity(\n  layer: _vgsl_832ad506__RaymarchedCloudLayerLayer, shape: texture_3d<f32>, detail: texture_3d<f32>, weather: texture_2d<f32>,\n  curl: texture_2d<f32>, noiseSampler: sampler,\n  position: vec3f, altitude: f32, viewDistance: f32, cheap: bool,\n) -> f32 {\n  let rawHf = _vgsl_832ad506__raymarchedCloudLayerHeightFraction(layer, altitude);\n  if (rawHf <= 0.0 || rawHf >= 1.0) { return 0.0; }\n  let xz = position.xz + vec2f(layer.offsetX, layer.offsetZ);\n  let w = _vgsl_832ad506__raymarchedCloudLayerWeather(weather, noiseSampler, layer, xz);\n  let coverage = saturate(_vgsl_832ad506__raymarchedCloudLayerRemap(w.r, 0.3, 0.75, 0.0, 1.0) * layer.coverage * 1.2);\n  if (coverage <= 0.0) { return 0.0; }\n  // The constant offset picks a pleasant patch of the tiled noise around the origin.\n  let unwarped = vec3f(xz.x, altitude, xz.y) + vec3f(53.0 + layer.wind * 0.02, 0.0, 29.0);\n  // Gentle low-frequency domain warp hides the lattice of the tiled noise.\n  let warp = textureSampleLevel(shape, noiseSampler, unwarped / (layer.shapeScale * 2.7) + vec3f(0.5, 0.2, 0.8), 0.0).gba - 0.5;\n  let p = unwarped + warp * layer.shapeScale * 0.22;\n  let s = textureSampleLevel(shape, noiseSampler, p / layer.shapeScale, 0.0);\n  // Top relief: the low-frequency Worley cells decide how high each column reaches.\n  let relief = mix(0.7, 1.1, s.r * 0.5 + s.g * 0.3 + s.b * 0.2);\n  let hf = rawHf / (mix(0.7, 1.0, w.b) * relief);\n  if (hf >= 1.0) { return 0.0; }\n  let gradient = _vgsl_832ad506__raymarchedCloudLayerHeightGradient(hf, saturate(w.g + layer.typeBias));\n  if (gradient <= 0.0) { return 0.0; }\n  let lowFbm = s.g * 0.625 + s.b * 0.25 + s.a * 0.125;\n  var base = saturate(_vgsl_832ad506__raymarchedCloudLayerRemap(s.r, lowFbm - 1.0, 1.0, 0.0, 1.0)) * gradient;\n  base = saturate(_vgsl_832ad506__raymarchedCloudLayerRemap(base, 1.0 - coverage, 1.0, 0.0, 1.0));\n  // A small floor keeps the air between clouds clear instead of a faint fog.\n  base = saturate((base - 0.06) / 0.94);\n  if (base <= 0.0) { return 0.0; }\n  // Interior structure so the optical depth varies, and a sharpening that makes the surface opaque\n  // within metres. The erosion below runs on the soft base first: it needs the wide edge band.\n  let interior = mix(0.35, 1.0, lowFbm) * layer.density;\n  if (cheap) { return saturate(base * 2.2) * interior; }\n  let edge = 1.0 - smoothstep(0.3, 0.6, base);\n  let strength = edge * layer.detailStrength;\n  if (strength <= 0.0) { return saturate(base * 2.2) * interior; }\n  let coarseLod = 1.0 - smoothstep(layer.detailLodDistance * 3.0, layer.detailLodDistance * 4.0, viewDistance);\n  var detailFbm = _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_DETAIL_FBM_MEAN;\n  if (coarseLod > 0.0) {\n    let curlLod = 1.0 - smoothstep(layer.detailLodDistance * 1.5, layer.detailLodDistance * 2.0, viewDistance);\n    let fineLod = 1.0 - smoothstep(layer.detailLodDistance * 0.6, layer.detailLodDistance, viewDistance);\n    var distorted = p;\n    if (curlLod > 0.0) {\n      // Curl distortion of the lookup makes the edges wispy; it grows towards the cloud top.\n      let flow = textureSampleLevel(curl, noiseSampler, p.xz / (layer.detailScale * 5.0), 0.0).rg * 2.0 - 1.0;\n      distorted = p + vec3f(flow.x, 0.0, flow.y) * layer.curlStrength * curlLod * (0.3 + 0.7 * hf);\n    }\n    let coarse = textureSampleLevel(detail, noiseSampler, distorted / layer.detailScale, 0.0).rgb;\n    var sampled = coarse.r * 0.625 + coarse.g * 0.25 + coarse.b * 0.125;\n    if (fineLod > 0.0) {\n      let fine = textureSampleLevel(detail, noiseSampler, distorted / (layer.detailScale * 0.27) + vec3f(0.5), 0.0).rgb;\n      sampled = mix(sampled, fine.r * 0.625 + fine.g * 0.25 + fine.b * 0.125, 0.3 * fineLod);\n    }\n    detailFbm = mix(_vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_DETAIL_FBM_MEAN, sampled, coarseLod);\n  }\n  let modifier = mix(detailFbm, 1.0 - detailFbm, saturate(hf * 8.0)) * 0.45 * strength;\n  let eroded = saturate(_vgsl_832ad506__raymarchedCloudLayerRemap(base, modifier, 1.0, 0.0, 1.0));\n  return saturate(eroded * 2.2) * interior;\n}\n\n// ---------------------------------------------------------------------------------------------\n// Range along a ray.\n\n// Both intersections with a sphere at the origin: (near, far), or (-1, -1) when missed. Written as\n// the example (r^2 - R^2 in f32): about 0.3 m lost at the zenith, 14 m at the horizon.\nfn _vgsl_832ad506__raymarchedCloudLayerRaySphereBoth(origin: vec3f, dir: vec3f, radius: f32) -> vec2f {\n  let b = 2.0 * dot(dir, origin);\n  let c = dot(origin, origin) - radius * radius;\n  let delta = b * b - 4.0 * c;\n  if (delta < 0.0) { return vec2f(-1.0); }\n  let root = sqrt(delta);\n  return vec2f((-b - root) * 0.5, (-b + root) * 0.5);\n}\n\n// Entry/exit of the cloud shell for a camera below, inside or above it; invalid when the ray hits\n// the planet. `end` is capped at start + 70 km.\n fn _vgsl_832ad506__raymarchedCloudLayerRange(layer: _vgsl_832ad506__RaymarchedCloudLayerLayer, origin: vec3f, dir: vec3f) -> _vgsl_832ad506__RaymarchedCloudLayerRange {\n  if (_vgsl_1d0ab8be__skyViewLutRaySphere(origin, dir, layer.groundRadius) >= 0.0) {\n    return _vgsl_832ad506__RaymarchedCloudLayerRange(0.0, 0.0, false);\n  }\n  let viewHeight = length(origin);\n  let rBottom = layer.groundRadius + layer.bottom;\n  let rTop = layer.groundRadius + layer.top;\n  let bottom = _vgsl_832ad506__raymarchedCloudLayerRaySphereBoth(origin, dir, rBottom);\n  let top = _vgsl_832ad506__raymarchedCloudLayerRaySphereBoth(origin, dir, rTop);\n  var range = _vgsl_832ad506__RaymarchedCloudLayerRange(0.0, 0.0, false);\n  if (viewHeight < rBottom) {\n    // Below the layer: the far bottom intersection is the entry, the far top one the exit.\n    range = _vgsl_832ad506__RaymarchedCloudLayerRange(max(bottom.y, 0.0), top.y, top.y > 0.0);\n  } else if (viewHeight > rTop) {\n    // Above the layer: enter at the near top intersection, exit at the near bottom one (or the far top).\n    if (top.x < 0.0) { return _vgsl_832ad506__RaymarchedCloudLayerRange(0.0, 0.0, false); }\n    range = _vgsl_832ad506__RaymarchedCloudLayerRange(top.x, select(top.y, bottom.x, bottom.x > 0.0), true);\n  } else {\n    range = _vgsl_832ad506__RaymarchedCloudLayerRange(0.0, select(top.y, bottom.x, bottom.x > 0.0), true);\n  }\n  range.end = min(range.end, range.start + _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MAX_MARCH_DISTANCE);\n  return range;\n}\n\n// ---------------------------------------------------------------------------------------------\n// Phase, multiple scattering, light.\n\n fn _vgsl_832ad506__raymarchedCloudLayerHenyeyGreenstein(cosTheta: f32, g: f32) -> f32 {\n  let g2 = g * g;\n  return (1.0 - g2) / (4.0 * _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_PI * pow(1.0 + g2 - 2.0 * g * cosTheta, 1.5));\n}\n\nfn _vgsl_832ad506__raymarchedCloudLayerDualLobePhase(cosTheta: f32, octave: f32) -> f32 {\n  return mix(\n    _vgsl_832ad506__raymarchedCloudLayerHenyeyGreenstein(cosTheta, _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_FORWARD_G * octave),\n    _vgsl_832ad506__raymarchedCloudLayerHenyeyGreenstein(cosTheta, _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_BACK_G * octave),\n    0.3,\n  );\n}\n\n// Per-octave phase times scattering weight. Depends only on the ray/sun angle: built once per ray.\n fn _vgsl_832ad506__raymarchedCloudLayerOctavePhases(cosTheta: f32) -> array<f32, 6> {\n  var phases: array<f32, 6>;\n  var scatter = 1.0;\n  var phaseScale = 1.0;\n  for (var i = 0; i < _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_OCTAVES; i += 1) {\n    phases[i] = scatter * _vgsl_832ad506__raymarchedCloudLayerDualLobePhase(cosTheta, phaseScale);\n    scatter *= _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_SCATTER;\n    phaseScale *= _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_PHASE;\n  }\n  return phases;\n}\n\n// Sum of attenuated scattering octaves; octave k sees exp(-od / 2^k): one exp for the last octave,\n// then squaring going down.\n fn _vgsl_832ad506__raymarchedCloudLayerMultiScatter(opticalDepth: f32, phases: array<f32, 6>) -> f32 {\n  var sum = 0.0;\n  var attenuation = exp(-opticalDepth * pow(_vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_EXTINCTION, f32(_vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_OCTAVES - 1)));\n  for (var i = _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_OCTAVES - 1; i >= 0; i -= 1) {\n    sum += phases[i] * attenuation;\n    attenuation *= attenuation;\n  }\n  return sum;\n}\n\n// Optical depth towards the sun (already times the extinction) with doubling steps (20 m to 640 m).\n// The three nearest samples use the full, eroded density and are jittered by `noise`; the far ones\n// skip erosion and are weighted 0.75.\n fn _vgsl_832ad506__raymarchedCloudLayerLightOpticalDepth(\n  layer: _vgsl_832ad506__RaymarchedCloudLayerLayer, shape: texture_3d<f32>, detail: texture_3d<f32>, weather: texture_2d<f32>,\n  curl: texture_2d<f32>, noiseSampler: sampler,\n  position: vec3f, sunDirection: vec3f, viewDistance: f32, noise: f32,\n) -> f32 {\n  var depth = 0.0;\n  var t = 0.0;\n  var step = 0.02;\n  for (var i = 0; i < _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_LIGHT_STEPS; i += 1) {\n    let near = i < 3;\n    let sample = t + step * select(0.5, mix(0.25, 0.75, noise), near);\n    let samplePosition = position + sunDirection * sample;\n    let altitude = length(samplePosition) - layer.groundRadius;\n    depth += _vgsl_832ad506__raymarchedCloudLayerDensity(layer, shape, detail, weather, curl, noiseSampler, samplePosition, altitude, viewDistance, !near)\n      * step * select(0.75, 1.0, near);\n    t += step;\n    step *= 2.0;\n  }\n  return depth * _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_EXTINCTION;\n}\n\n// pcg2d (Jarzynski & Olano 2020).\nfn _vgsl_832ad506__raymarchedCloudLayerPcg2d(v: vec2u) -> vec2u {\n  var p = v * 1664525u + 1013904223u;\n  p.x += p.y * 1664525u;\n  p.y += p.x * 1664525u;\n  p ^= p >> vec2u(16u);\n  p.x += p.y * 1664525u;\n  p.y += p.x * 1664525u;\n  p ^= p >> vec2u(16u);\n  return p;\n}\n\n// March offset per view texel in [0, 1): white noise across texels, static over time (the example's\n// marchNoise at frame 0).\n fn _vgsl_832ad506__raymarchedCloudLayerNoise(texel: vec2i) -> f32 {\n  let spatial = f32(_vgsl_832ad506__raymarchedCloudLayerPcg2d(vec2u(texel)).x) / 4294967296.0;\n  return fract(spatial);\n}\n\n// ---------------------------------------------------------------------------------------------\n// The march.\n\n// Premultiplied in-scattered radiance (rgb) and transmittance (a) of the cloud layer along the ray\n// from `origin` (km, planet-centric) in unit `dir`; (0, 0, 0, 1) when empty. `noise` in [0, 1)\n// offsets the first sample. The sky's sun, illuminance and tables light the clouds.\n fn _vgsl_832ad506__raymarchedCloudLayerMarch(\n  layer: _vgsl_832ad506__RaymarchedCloudLayerLayer, sky: _vgsl_1d0ab8be__SkyViewLut,\n  shape: texture_3d<f32>, detail: texture_3d<f32>, weather: texture_2d<f32>, curl: texture_2d<f32>, noiseSampler: sampler,\n  transmittance: texture_2d<f32>, skyView: texture_2d<f32>, skySampler: sampler,\n  origin: vec3f, dir: vec3f, noise: f32,\n) -> vec4f {\n  let empty = vec4f(0.0, 0.0, 0.0, 1.0);\n  let range = _vgsl_832ad506__raymarchedCloudLayerRange(layer, origin, dir);\n  if (!range.valid || range.end <= range.start || layer.coverage <= 0.0) { return empty; }\n\n  let sunDirection = sky.sunDirection;\n  let groundRadius = layer.groundRadius;\n  let phases = _vgsl_832ad506__raymarchedCloudLayerOctavePhases(dot(dir, sunDirection));\n\n  // Sky ambient: the sky 60 degrees from the zenith, 90 degrees of azimuth from the sun (the\n  // example's skyViewUv(viewHeight, 0.5, 0.0)), at the sky's observer height.\n  let k = sqrt(0.75);\n  let horizontal = vec2f(sunDirection.x, sunDirection.z);\n  let horizontalSquared = dot(horizontal, horizontal);\n  var ambientDirection = vec3f(k, 0.5, 0.0);\n  if (horizontalSquared >= 1e-12) {\n    let h = horizontal / sqrt(horizontalSquared);\n    ambientDirection = vec3f(-k * h.y, 0.5, k * h.x);\n  }\n  let skyAmbient = _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, skySampler, ambientDirection);\n  let groundBounce = 0.15 * sky.sunIlluminance\n    * _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, skySampler, groundRadius, sunDirection.y)\n    * max(sunDirection.y, 0.0) / _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_PI;\n\n  // Rays near the horizon cross far more cloud than rays near the zenith: the budget follows the elevation.\n  let stepBudget = mix(_vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MARCH_STEPS, _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MIN_MARCH_STEPS, abs(dir.y));\n  let fineStep = max(0.02, (range.end - range.start) / stepBudget);\n  let coarseStep = fineStep * 2.0;\n  var t = range.start + fineStep * noise;\n  var cloudTransmittance = 1.0;\n  var luminance = vec3f(0.0);\n  var depthSum = 0.0;\n  var emptySamples = 0;\n  var coarse = false;\n  for (var i = 0; i < _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MAX_MARCH_STEPS; i += 1) {\n    if (t >= range.end || cloudTransmittance < 0.01 || f32(i) >= stepBudget) { break; }\n    let position = origin + dir * t;\n    let altitude = length(position) - groundRadius;\n    let sampleDensity = _vgsl_832ad506__raymarchedCloudLayerDensity(layer, shape, detail, weather, curl, noiseSampler, position, altitude, t, false);\n    if (sampleDensity <= 0.0) {\n      emptySamples += 1;\n      // After a few empty fine samples switch to coarse stepping; the pull-back below restores precision.\n      coarse = emptySamples > 3;\n      t += select(fineStep, coarseStep, coarse);\n      continue;\n    }\n    if (coarse) {\n      // A coarse step hit density: back up and resample finely.\n      coarse = false;\n      emptySamples = 0;\n      t -= coarseStep - fineStep;\n      continue;\n    }\n    emptySamples = 0;\n    // Thin samples are the cloud's visible surface: halve the step there.\n    let step = select(fineStep, fineStep * 0.5, sampleDensity < _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_EDGE_DENSITY);\n    let hf = _vgsl_832ad506__raymarchedCloudLayerHeightFraction(layer, altitude);\n    let up = position / length(position);\n    let sunZenithCos = dot(up, sunDirection);\n    // Planet shadow: after sunset only clouds whose own horizon still shows the sun stay lit.\n    let earthShadow = select(1.0, 0.0, sunDirection.y < 0.06\n      && _vgsl_1d0ab8be__skyViewLutRaySphere(position + up * _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_PLANET_RADIUS_OFFSET, sunDirection, groundRadius) >= 0.0);\n    let sunTransmittance = _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, skySampler, groundRadius + altitude, sunZenithCos) * earthShadow;\n    let opticalDepth = _vgsl_832ad506__raymarchedCloudLayerLightOpticalDepth(layer, shape, detail, weather, curl, noiseSampler, position, sunDirection, t, noise);\n    let sunScatter = _vgsl_832ad506__raymarchedCloudLayerMultiScatter(opticalDepth, phases);\n    // The sky lights a sample through the cloud above it; the sun's optical depth stands in for it\n    // while the sun is high. The ground bounce stays small.\n    let skyOcclusion = exp(-opticalDepth * 0.3 * saturate(sunDirection.y * 1.5));\n    let ambient = skyAmbient * mix(0.12, 0.75, hf) * skyOcclusion + groundBounce * (1.0 - hf) * 0.1;\n    let extinction = _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_EXTINCTION * sampleDensity;\n    let scattered = _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_ALBEDO * extinction * (sky.sunIlluminance * sunTransmittance * sunScatter + ambient);\n    let stepTransmittance = exp(-extinction * step);\n    // Energy-conserving step (Hillaire 2016, 5.6.3).\n    luminance += cloudTransmittance * (scattered - scattered * stepTransmittance) / extinction;\n    depthSum += t * cloudTransmittance * (1.0 - stepTransmittance);\n    cloudTransmittance *= stepTransmittance;\n    t += step;\n  }\n\n  let opacity = 1.0 - cloudTransmittance;\n  if (opacity <= 0.0) { return empty; }\n  // Aerial perspective at the transmittance-weighted mean depth: the air between the eye and the\n  // cloud dims its light by Tair and adds the sky's radiance in the share `haze` of the whole path.\n  let meanDepth = depthSum / opacity;\n  let r0 = length(origin);\n  let mu0 = dot(origin, dir) / r0;\n  let rd = sqrt(meanDepth * meanDepth + 2.0 * r0 * mu0 * meanDepth + r0 * r0);\n  let mud = (r0 * mu0 + meanDepth) / rd;\n  let totalTransmittance = _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, skySampler, r0, mu0);\n  let beyond = _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, skySampler, rd, mud);\n  let airTransmittance = clamp(totalTransmittance / max(beyond, vec3f(1e-6)), vec3f(0.0), vec3f(1.0));\n  let haze = clamp((1.0 - airTransmittance) / max(1.0 - totalTransmittance, vec3f(1e-4)), vec3f(0.0), vec3f(1.0));\n  let raised = vec3f(dir.x, max(dir.y, 0.0), dir.z);\n  let skyDirection = raised / max(length(raised), 1e-6);\n  let skyRadiance = _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, skySampler, skyDirection);\n  let color = luminance * airTransmittance + skyRadiance * haze * opacity;\n  return vec4f(min(color, vec3f(_vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_HALF_MAX)), cloudTransmittance);\n}\n",
	reflection: /* @__PURE__ */ t([
		1,
		[
			[
				"bindings",
				"entryPoints",
				"overrides",
				"featuresRequired",
				"aliases",
				"structs",
				"hostShareableLayouts"
			],
			[
				"group",
				"binding",
				"name",
				"mangledName",
				"type",
				"kind",
				"addressSpace",
				"struct",
				"layout",
				"bindingLayout"
			],
			[
				"kind",
				"name",
				"mangledName"
			],
			[
				"name",
				"mangledName",
				"members"
			],
			["name", "type"],
			["kind", "name"],
			[
				"name",
				"mangledName",
				"layoutMode",
				"type",
				"align",
				"size",
				"members"
			],
			["kind", "buffer"],
			[
				"type",
				"hasDynamicOffset",
				"minBindingSize"
			],
			[
				"kind",
				"width",
				"element"
			],
			[
				"group",
				"binding",
				"name",
				"mangledName",
				"type",
				"kind",
				"bindingLayout"
			],
			[
				"kind",
				"textureKind",
				"dimension",
				"sampleType"
			],
			["kind", "texture"],
			[
				"sampleType",
				"viewDimension",
				"multisampled"
			],
			["kind", "comparison"],
			["kind", "sampler"],
			["type"]
		],
		[
			[
				2,
				"identifier",
				"_vgsl_832ad506__RaymarchedCloudLayerLayer",
				"_vgsl_7332d154___vgsl_832ad506__RaymarchedCloudLayerLayer"
			],
			[
				5,
				"scalar",
				"f32"
			],
			[
				4,
				"bottom",
				[1]
			],
			[
				4,
				"top",
				[1]
			],
			[
				4,
				"coverage",
				[1]
			],
			[
				4,
				"density",
				[1]
			],
			[
				4,
				"shapeScale",
				[1]
			],
			[
				4,
				"detailScale",
				[1]
			],
			[
				4,
				"weatherScale",
				[1]
			],
			[
				4,
				"wind",
				[1]
			],
			[
				4,
				"detailStrength",
				[1]
			],
			[
				4,
				"groundRadius",
				[1]
			],
			[
				4,
				"curlStrength",
				[1]
			],
			[
				4,
				"detailLodDistance",
				[1]
			],
			[
				4,
				"typeBias",
				[1]
			],
			[
				4,
				"seed",
				[1]
			],
			[
				4,
				"offsetX",
				[1]
			],
			[
				4,
				"offsetZ",
				[1]
			],
			[
				-1,
				[2],
				[3],
				[4],
				[5],
				[6],
				[7],
				[8],
				[9],
				[10],
				[11],
				[12],
				[13],
				[14],
				[15],
				[16],
				[17]
			],
			[
				3,
				"_vgsl_832ad506__RaymarchedCloudLayerLayer",
				"_vgsl_7332d154___vgsl_832ad506__RaymarchedCloudLayerLayer",
				[18]
			],
			[
				6,
				"layer",
				"layer",
				"wgsl-host-shareable-v1",
				[0],
				4,
				64,
				[-1, 3]
			],
			[
				8,
				"uniform",
				!1,
				64
			],
			[
				7,
				"buffer",
				[21]
			],
			[
				1,
				0,
				0,
				"layer",
				"layer",
				[0],
				"buffer",
				"uniform",
				[19],
				[20],
				[22]
			],
			[
				2,
				"identifier",
				"_vgsl_832ad506__RaymarchedCloudLayerRay",
				"_vgsl_7332d154___vgsl_832ad506__RaymarchedCloudLayerRay"
			],
			[
				9,
				"vector",
				3,
				[1]
			],
			[
				4,
				"origin",
				[25]
			],
			[
				4,
				"_pad0",
				[1]
			],
			[
				4,
				"rayForward",
				[25]
			],
			[
				4,
				"_pad1",
				[1]
			],
			[
				4,
				"rayRight",
				[25]
			],
			[
				4,
				"_pad2",
				[1]
			],
			[
				4,
				"rayUp",
				[25]
			],
			[
				4,
				"_pad3",
				[1]
			],
			[
				9,
				"vector",
				2,
				[1]
			],
			[
				4,
				"size",
				[34]
			],
			[
				4,
				"_pad4",
				[34]
			],
			[
				-1,
				[26],
				[27],
				[28],
				[29],
				[30],
				[31],
				[32],
				[33],
				[35],
				[36]
			],
			[
				3,
				"_vgsl_832ad506__RaymarchedCloudLayerRay",
				"_vgsl_7332d154___vgsl_832ad506__RaymarchedCloudLayerRay",
				[37]
			],
			[
				6,
				"ray",
				"ray",
				"wgsl-host-shareable-v1",
				[24],
				16,
				80,
				[-1, 1]
			],
			[
				8,
				"uniform",
				!1,
				80
			],
			[
				7,
				"buffer",
				[40]
			],
			[
				1,
				0,
				1,
				"ray",
				"ray",
				[24],
				"buffer",
				"uniform",
				[38],
				[39],
				[41]
			],
			[
				2,
				"identifier",
				"_vgsl_1d0ab8be__SkyViewLut",
				"_vgsl_7332d154___vgsl_1d0ab8be__SkyViewLut"
			],
			[
				4,
				"rayleighScattering",
				[25]
			],
			[
				4,
				"rayleighScaleHeight",
				[1]
			],
			[
				4,
				"mieScattering",
				[25]
			],
			[
				4,
				"mieScaleHeight",
				[1]
			],
			[
				4,
				"mieAbsorption",
				[25]
			],
			[
				4,
				"mieG",
				[1]
			],
			[
				4,
				"ozoneAbsorption",
				[25]
			],
			[
				4,
				"ozoneCenter",
				[1]
			],
			[
				4,
				"groundAlbedo",
				[25]
			],
			[
				4,
				"ozoneWidth",
				[1]
			],
			[
				4,
				"sunIlluminance",
				[25]
			],
			[
				4,
				"sunDirection",
				[25]
			],
			[
				4,
				"atmosphereRadius",
				[1]
			],
			[
				4,
				"observerHeight",
				[1]
			],
			[
				4,
				"sunAngularRadius",
				[1]
			],
			[
				-1,
				[44],
				[45],
				[46],
				[47],
				[48],
				[49],
				[50],
				[51],
				[52],
				[53],
				[54],
				[11],
				[55],
				[56],
				[57],
				[58],
				[27],
				[29]
			],
			[
				3,
				"_vgsl_1d0ab8be__SkyViewLut",
				"_vgsl_7332d154___vgsl_1d0ab8be__SkyViewLut",
				[59]
			],
			[
				6,
				"sky",
				"sky",
				"wgsl-host-shareable-v1",
				[43],
				16,
				128,
				[-1, 2]
			],
			[
				8,
				"uniform",
				!1,
				128
			],
			[
				7,
				"buffer",
				[62]
			],
			[
				1,
				0,
				2,
				"sky",
				"sky",
				[43],
				"buffer",
				"uniform",
				[60],
				[61],
				[63]
			],
			[
				11,
				"texture",
				"texture_3d",
				"3d",
				[1]
			],
			[
				13,
				"unfilterable-float",
				"3d",
				!1
			],
			[
				12,
				"texture",
				[66]
			],
			[
				10,
				0,
				3,
				"shapeNoise",
				"shapeNoise",
				[65],
				"texture",
				[67]
			],
			[
				10,
				0,
				4,
				"detailNoise",
				"detailNoise",
				[65],
				"texture",
				[67]
			],
			[
				11,
				"texture",
				"texture_2d",
				"2d",
				[1]
			],
			[
				13,
				"unfilterable-float",
				"2d",
				!1
			],
			[
				12,
				"texture",
				[71]
			],
			[
				10,
				0,
				5,
				"weatherMap",
				"weatherMap",
				[70],
				"texture",
				[72]
			],
			[
				10,
				0,
				6,
				"curlNoise",
				"curlNoise",
				[70],
				"texture",
				[72]
			],
			[
				14,
				"sampler",
				!1
			],
			[16, "filtering"],
			[
				15,
				"sampler",
				[76]
			],
			[
				10,
				0,
				7,
				"noiseSampler",
				"noiseSampler",
				[75],
				"sampler",
				[77]
			],
			[
				10,
				0,
				8,
				"transmittance",
				"transmittance",
				[70],
				"texture",
				[72]
			],
			[
				10,
				0,
				9,
				"skyView",
				"skyView",
				[70],
				"texture",
				[72]
			],
			[
				10,
				0,
				10,
				"skySampler",
				"skySampler",
				[75],
				"sampler",
				[77]
			],
			[
				-1,
				[23],
				[42],
				[64],
				[68],
				[69],
				[73],
				[74],
				[78],
				[79],
				[80],
				[81]
			],
			[-1],
			[
				4,
				"start",
				[1]
			],
			[
				4,
				"end",
				[1]
			],
			[
				5,
				"scalar",
				"bool"
			],
			[
				4,
				"valid",
				[86]
			],
			[
				-1,
				[84],
				[85],
				[87]
			],
			[
				3,
				"_vgsl_832ad506__RaymarchedCloudLayerRange",
				"_vgsl_7332d154___vgsl_832ad506__RaymarchedCloudLayerRange",
				[88]
			],
			[
				-1,
				[60],
				[19],
				[38],
				[89]
			],
			[
				-1,
				[20],
				[39],
				[61]
			],
			[
				0,
				[82],
				[-1, 0],
				[83],
				[83],
				[83],
				[90],
				[91]
			]
		],
		[92]
	], [
		n,
		r,
		lb,
		ub
	]),
	sourceChecksum: "fnv1a64-utf16le-v1:d0af5aa8472f158c",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [
		{
			name: "skyViewLutLuminance",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutLuminance",
			parameterNames: [
				"sky",
				"skyView",
				"samp",
				"direction"
			]
		},
		{
			name: "skyViewLutHorizontalCos",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutHorizontalCos",
			parameterNames: ["a", "b"]
		},
		{
			name: "skyViewLutRaySphere",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutRaySphere",
			parameterNames: [
				"origin",
				"dir",
				"radius"
			]
		},
		{
			name: "skyViewLutRaySphereRadial",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutRaySphereRadial",
			parameterNames: [
				"r",
				"cosZenith",
				"radius"
			]
		},
		{
			name: "skyViewLutToSubUv",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutToSubUv",
			parameterNames: ["u", "resolution"]
		},
		{
			name: "skyViewLutTransmittanceUv",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutTransmittanceUv",
			parameterNames: [
				"sky",
				"viewHeight",
				"viewZenithCos"
			]
		},
		{
			name: "skyViewLutTransmittance",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutTransmittance",
			parameterNames: [
				"sky",
				"transmittance",
				"samp",
				"viewHeight",
				"viewZenithCos"
			]
		},
		{
			name: "skyViewLutSkyViewUv",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutSkyViewUv",
			parameterNames: [
				"sky",
				"viewHeight",
				"viewZenithCos",
				"lightViewCos",
				"hitsGround"
			]
		},
		{
			name: "raymarchedCloudLayerRemap",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerRemap",
			parameterNames: [
				"value",
				"low",
				"high",
				"newLow",
				"newHigh"
			]
		},
		{
			name: "raymarchedCloudLayerHeightFraction",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerHeightFraction",
			parameterNames: ["layer", "altitude"]
		},
		{
			name: "raymarchedCloudLayerWeather",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerWeather",
			parameterNames: [
				"weather",
				"samp",
				"layer",
				"xz"
			]
		},
		{
			name: "raymarchedCloudLayerHeightGradient",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerHeightGradient",
			parameterNames: ["hf", "cloudType"]
		},
		{
			name: "raymarchedCloudLayerDensity",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerDensity",
			parameterNames: [
				"layer",
				"shape",
				"detail",
				"weather",
				"curl",
				"noiseSampler",
				"position",
				"altitude",
				"viewDistance",
				"cheap"
			]
		},
		{
			name: "raymarchedCloudLayerRange",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerRange",
			parameterNames: [
				"layer",
				"origin",
				"dir"
			]
		},
		{
			name: "raymarchedCloudLayerHenyeyGreenstein",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerHenyeyGreenstein",
			parameterNames: ["cosTheta", "g"]
		},
		{
			name: "raymarchedCloudLayerOctavePhases",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerOctavePhases",
			parameterNames: ["cosTheta"]
		},
		{
			name: "raymarchedCloudLayerMultiScatter",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerMultiScatter",
			parameterNames: ["opticalDepth", "phases"]
		},
		{
			name: "raymarchedCloudLayerLightOpticalDepth",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerLightOpticalDepth",
			parameterNames: [
				"layer",
				"shape",
				"detail",
				"weather",
				"curl",
				"noiseSampler",
				"position",
				"sunDirection",
				"viewDistance",
				"noise"
			]
		},
		{
			name: "raymarchedCloudLayerNoise",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerNoise",
			parameterNames: ["texel"]
		},
		{
			name: "raymarchedCloudLayerMarch",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerMarch",
			parameterNames: [
				"layer",
				"sky",
				"shape",
				"detail",
				"weather",
				"curl",
				"noiseSampler",
				"transmittance",
				"skyView",
				"skySampler",
				"origin",
				"dir",
				"noise"
			]
		}
	]
}), 
// realistic-ocean/raymarched-cloud-layer/passes/shape-noise.wgsl
pb = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(pb), e), mb = /* @__PURE__ */ pb({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\raymarched-cloud-layer\\passes\\shape-noise.wgsl\n// Entry shader of the shape-noise pass (compute, writes the 128^3 rgba8unorm storage texture).\n// Dispatch (32, 32, 32) of 4^3 workgroups. Extracted from apps/docs/registry/examples/atmosphere/\n// cloud-shape-noise.wgsl; imports renamed only, arithmetic unchanged.\n       \n\n@group(0) @binding(0) var shapeNoise: texture_storage_3d<rgba8unorm, write>;\n\nconst _vgsl_ba764cf8__SIZE: f32 = 128.0;\n\n// Schneider-style base shape: R = Perlin dilated by Worley, GBA = inverted Worley at 5, 10 and 20 cells.\n// The Perlin lattice (3 cells) and the Worley lattice (5 cells) have different periods so no grid shows through.\n@compute @workgroup_size(4, 4, 4)\nfn main(@builtin(global_invocation_id) id: vec3u) {\n  let p = (vec3f(id) + 0.5) / _vgsl_ba764cf8__SIZE;\n  let perlin = saturate(_vgsl_832ad506__raymarchedCloudLayerPerlinFbm(p, 3.0, 6) * 0.5 + 0.5);\n  let worley5 = 1.0 - _vgsl_832ad506__raymarchedCloudLayerWorley3(p * 5.0, 5.0);\n  let worley10 = 1.0 - _vgsl_832ad506__raymarchedCloudLayerWorley3(p * 10.0, 10.0);\n  let worley20 = 1.0 - _vgsl_832ad506__raymarchedCloudLayerWorley3(p * 20.0, 20.0);\n  let perlinWorley = saturate(_vgsl_832ad506__raymarchedCloudLayerRemap(perlin, 0.0, 1.0, worley5 * 0.6, 1.0));\n  textureStore(shapeNoise, id, vec4f(perlinWorley, worley5, worley10, worley20));\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\raymarched-cloud-layer\\raymarched-cloud-layer.wgsl\n// Volumetric cumulus/stratus clouds between 1.6 and 4.2 km, lit by sky-view-lut's sun and sky.\n// A. Schneider and N. Vos, \"The Real-Time Volumetric Cloudscapes of Horizon: Zero Dawn\" (SIGGRAPH\n// 2015) for the noise, weather, height gradient, coverage remap and erosion; M. Wrenninge, \"Oz: The\n// Great and Volumetric\" (SIGGRAPH 2013) for the multiple-scattering octaves; S. Hillaire (SIGGRAPH\n// 2016) section 5.6.3 for the energy-conserving step. Extracted from apps/docs/registry/examples/atmosphere/\n// (MIT): noise-common.wgsl, clouds-common.wgsl and clouds-march.wgsl, renamed with the prefix.\n//\n// Pure module: no resources and no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up. Directions are unit vectors; `dir` points from the eye outwards and\n// `sunDirection` towards the sun. Radiance is relative to the sky's sunIlluminance, linear.\n \n     \n  \n\n// 64 bytes; same field order as the example's `Clouds`, with `shadows` and `pad1` replaced by\n// `offsetX` and `offsetZ` (the camera's horizontal position, km, a lookup offset). Km.\n \n\n// 80 bytes; the march pass's uniform. origin in km, planet-centric; size of the view target.\n \n\n// Entry/exit of the cloud shell along a ray (km). `valid` is false when the ray misses the shell\n// or hits the planet; `end` is already capped at start + 70 km.\n \n\n// Step budget from horizon to zenith rays (the example's fast mode, never doubled here).\n\n\n\n// Densities below this are treated as the cloud surface and marched with half steps.\n\n\n\n// Extinction per unit density, 1/km (cumulus, ~0.03/m).\n\n\n\n\n// Multiple-scattering octaves (Wrenninge): per-octave scattering, extinction and phase-eccentricity\n// multipliers. Scattering 0.5: thick bases darken with the column above them.\n\n\n\n\n// Mean of the detail fbm over the noise volume (measured 0.494): what the erosion applies where its\n// pattern has faded out.\n\n\n// Samples of the planet-shadow test start this far (km) above the sample point.\n\n// Largest finite half float.\n\n\n// ---------------------------------------------------------------------------------------------\n// What a caller uses.\n\n// The cloud texel for a full-resolution pixel: uv = fragCoord.xy / outputSize, with the item's\n// linear clamp sampler (bilinear upsample).\n \n\n// What is behind the clouds (the sky, the sun disc) seen through them: rgb is premultiplied.\n \n\n// Factor for a sun disc behind the clouds: 0 where the march stopped at its 1% transmittance cut-off,\n// so the disc (about 14000 times sunIlluminance) cannot show through thick cloud.\n \n\n// ---------------------------------------------------------------------------------------------\n// Tileable 3D noise for the cloud textures. Every function wraps its lattice at `period`, so a\n// texture filled over [0, 1) with an integer frequency repeats seamlessly.\n\n fn _vgsl_832ad506__raymarchedCloudLayerPcg3d(input: vec3u) -> vec3u {\n  var v = input * 1664525u + 1013904223u;\n  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;\n  v ^= v >> vec3u(16u);\n  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;\n  return v;\n}\n\n fn _vgsl_832ad506__raymarchedCloudLayerHashCell(cell: vec3i, period: i32) -> vec3f {\n  let wrapped = vec3u((cell % period + period) % period);\n  return vec3f((_vgsl_832ad506__raymarchedCloudLayerPcg3d(wrapped) >> vec3u(8u)) & vec3u(0xffffffu)) / 16777215.0;\n}\n\n// Tileable gradient noise in roughly [-1, 1].\n fn _vgsl_832ad506__raymarchedCloudLayerPerlin3(p: vec3f, period: f32) -> f32 {\n  let cell = floor(p);\n  let f = p - cell;\n  let w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);\n  let base = vec3i(cell);\n  let n = i32(period);\n  var corners: array<f32, 8>;\n  for (var i = 0; i < 8; i += 1) {\n    let offset = vec3i(i & 1, (i >> 1) & 1, (i >> 2) & 1);\n    let gradient = normalize(_vgsl_832ad506__raymarchedCloudLayerHashCell(base + offset, n) * 2.0 - 1.0);\n    corners[i] = dot(gradient, f - vec3f(offset));\n  }\n  let x0 = mix(corners[0], corners[1], w.x);\n  let x1 = mix(corners[2], corners[3], w.x);\n  let x2 = mix(corners[4], corners[5], w.x);\n  let x3 = mix(corners[6], corners[7], w.x);\n  return mix(mix(x0, x1, w.y), mix(x2, x3, w.y), w.z) * 1.4;\n}\n\n// Tileable cellular noise: distance to the nearest feature point, in [0, ~1].\n fn _vgsl_832ad506__raymarchedCloudLayerWorley3(p: vec3f, period: f32) -> f32 {\n  let cell = floor(p);\n  let f = p - cell;\n  let base = vec3i(cell);\n  let n = i32(period);\n  var minDistance = 1e9;\n  for (var z = -1; z <= 1; z += 1) {\n    for (var y = -1; y <= 1; y += 1) {\n      for (var x = -1; x <= 1; x += 1) {\n        let offset = vec3i(x, y, z);\n        let feature = _vgsl_832ad506__raymarchedCloudLayerHashCell(base + offset, n) + vec3f(offset) - f;\n        minDistance = min(minDistance, dot(feature, feature));\n      }\n    }\n  }\n  return sqrt(minDistance);\n}\n\n fn _vgsl_832ad506__raymarchedCloudLayerPerlinFbm(p: vec3f, frequency: f32, octaves: i32) -> f32 {\n  var f = frequency;\n  var amplitude = 1.0;\n  var sum = 0.0;\n  var norm = 0.0;\n  for (var i = 0; i < octaves; i += 1) {\n    sum += _vgsl_832ad506__raymarchedCloudLayerPerlin3(p * f, f) * amplitude;\n    norm += amplitude;\n    f *= 2.0;\n    amplitude *= 0.5;\n  }\n  return sum / norm;\n}\n\n fn _vgsl_832ad506__raymarchedCloudLayerRemap(value: f32, low: f32, high: f32, newLow: f32, newHigh: f32) -> f32 {\n  return newLow + (value - low) / (high - low) * (newHigh - newLow);\n}\n\n// ---------------------------------------------------------------------------------------------\n// Weather and density.\n\n \n\n// Weather texel at tangent-plane `xz` (km, the offset already added). The seed walks the tileable\n// map; the wind moves the lookup towards +x/+z, so the field drifts towards -x/-z.\n \n\n// Cumulus grows tall, stratus stays flat; both vanish at the layer bounds. A long taper raises the\n// iso-surface threshold with height, so the 3D noise decides where each column's top sits.\n \n\n// Cloud density in [0, layer.density]. `position` is planet-centric (km); its xz plus the layer's\n// offset is the tangent-plane coordinate. `cheap` skips the erosion detail (light marches).\n// `viewDistance` from the camera drives the detail LOD rings (coarse to 4x, curl to 2x, fine to 1x\n// detailLodDistance); past a ring the erosion continues at its mean.\n \n\n// ---------------------------------------------------------------------------------------------\n// Range along a ray.\n\n// Both intersections with a sphere at the origin: (near, far), or (-1, -1) when missed. Written as\n// the example (r^2 - R^2 in f32): about 0.3 m lost at the zenith, 14 m at the horizon.\n\n\n// Entry/exit of the cloud shell for a camera below, inside or above it; invalid when the ray hits\n// the planet. `end` is capped at start + 70 km.\n \n\n// ---------------------------------------------------------------------------------------------\n// Phase, multiple scattering, light.\n\n \n\n\n\n// Per-octave phase times scattering weight. Depends only on the ray/sun angle: built once per ray.\n \n\n// Sum of attenuated scattering octaves; octave k sees exp(-od / 2^k): one exp for the last octave,\n// then squaring going down.\n \n\n// Optical depth towards the sun (already times the extinction) with doubling steps (20 m to 640 m).\n// The three nearest samples use the full, eroded density and are jittered by `noise`; the far ones\n// skip erosion and are weighted 0.75.\n \n\n// pcg2d (Jarzynski & Olano 2020).\n\n\n// March offset per view texel in [0, 1): white noise across texels, static over time (the example's\n// marchNoise at frame 0).\n \n\n// ---------------------------------------------------------------------------------------------\n// The march.\n\n// Premultiplied in-scattered radiance (rgb) and transmittance (a) of the cloud layer along the ray\n// from `origin` (km, planet-centric) in unit `dir`; (0, 0, 0, 1) when empty. `noise` in [0, 1)\n// offsets the first sample. The sky's sun, illuminance and tables light the clouds.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\sky-view-lut\\sky-view-lut.wgsl\n// Physically based clear sky: S. Hillaire, \"A Scalable and Production Ready Sky and Atmosphere\n// Rendering Technique\", EGSR 2020. Extracted from apps/docs/registry/examples/atmosphere/ (MIT), reduced to\n// the transmittance, multi-scattering and sky-view tables.\n//\n// Pure module: no bindings, no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up; the observer stands at (0, observerHeight, 0). Directions are unit\n// vectors; `direction` points from the observer out into the sky and `sunDirection` towards the sun.\n// Radiance is relative to `sunIlluminance`; every output is linear.\n\n \n// Samples of the planet-shadow test start this far (km) above the sample point.\n \n \n \n \n\n// 128 bytes, eight rows of vec3f + f32. The caller's uniform; `skyViewLutUniform(sky)` fills it.\n \n\n// Scattering and extinction coefficients (per km) at one point.\n \n// Result of one integration along a ray: in-scattered luminance, transmittance to the ray's end, and\n// the fraction of light scattered once (the ratio of the multiple-scattering series).\n \n \n \n\n// ---------------------------------------------------------------------------------------------\n// What an experience calls.\n\n// Radiance of the sky seen along unit world `direction`, without the sun disc. Below the horizon\n// only the air between the observer and the ground: cover it, or clamp direction.y to 0 first.\n \n\n// Radiance of the sun disc along `direction`: sunIlluminance * T / solidAngle inside the disc,\n// smoothed over the outer 10% of its radius, 0 outside and 0 below the horizon. Not clamped.\n \n\n// Sunlight reaching the observer, per unit area facing the sun. Fades out as the disc sets: half\n// when its centre is on the horizon, 0 once the whole disc is below it.\n \n\n// Mean sky radiance of five directions (the zenith and four 30 degrees above the horizon, every\n// 90 degrees of azimuth from the sun's): the sky irradiance on a horizontal surface over pi, without\n// the sun. Five lookups: call it per vertex or once per frame.\n \n\n// NOT physical: an artistic fade of a distant surface into the sky just above the horizon, so a sea\n// does not end in a hard line. `direction` points from the eye to the surface point (unit);\n// `halfDistance` is the distance in metres at which half of `surface` has been replaced: the sky\n// takes 1 - 2^(-distance / halfDistance) of the result. Returns `surface` unchanged when\n// `distance <= 0` or `halfDistance <= 0`. A `direction` with no horizontal part (length under 1e-6)\n// fades towards the sun's azimuth, as skyViewLutLuminance reads such a direction (+x when the sun\n// has none either). Aerial perspective is not this: see the README.\n \n\n// ---------------------------------------------------------------------------------------------\n// What the passes use.\n\n// Cosine between the horizontal parts of `a` and `b`; 1 when either has (almost) none.\n \n\n// Nearest non-negative distance along unit `dir` from `origin` to the sphere of `radius` centred at\n// the origin, or -1 when the ray misses it. Written to keep its digits in f32: c = (r - R)(r + R)\n// instead of r^2 - R^2 (both about 4e7 here), and the near root as c / q instead of -b - sqrt(...).\n \n\n// The same distance for a ray from a point at radius `r` km on the y axis (the observer), with\n// `cosZenith` = dir.y. `r` is passed instead of taken as length(origin): near the planet's radius,\n// length(vec3f(0, r, 0)) can come back one f32 step (0.49 m) off at about a quarter of heights, which\n// moves a ground hit seen from a few metres up by 15 to 35%.\n \n\n \n\n// cosTheta = dot(dir, sunDir): 1 looking straight at the sun.\n \n\n// Cornette-Shanks; forward scattering peaks at cosTheta = 1.\n \n\n// Unit coordinate in [0, 1] to a coordinate that lands on the first and last texel centres.\n \n \n\n// Bruneton's parametrisation: u = distance to the top boundary, v = height. Used as is (no\n// half-texel correction); u = 1 is the ray that grazes the ground.\n \n\n// Inverse of skyViewLutTransmittanceUv, for the texel at `uv`.\n \n\n// Transmittance from height `viewHeight` (km from the centre) to the top of the atmosphere along\n// the direction with zenith cosine `viewZenithCos`. Below the horizon it clamps to the grazing ray.\n \n\n// Psi(r, muS): multiple-scattering luminance for a unit sun. The published mapping (saturate then\n// sub-uv), which is not the exact inverse of the table's texel mapping; kept on purpose.\n \n\n// Sky-view table lookup: latitude folded at the horizon (v = 0.5) so the horizon keeps most texels;\n// u = 0 towards the sun's azimuth, u = 1 away from it.\n \n\n// Inverse of skyViewLutSkyViewUv, for the texel at `uv`.\n \n\n// One pass of Hillaire's integrator along the ray from `origin` (km) in unit `dir` to the nearest of\n// the ground and the top of the atmosphere. `phases`: Rayleigh + Mie phases, else isotropic.\n// `ground`: add the sunlit ground where the ray ends on it. `multi`: add the multi-scatter term read\n// from `multiScatter` (any texture may be passed when false). Scales with sky.sunIlluminance.\n \n",
	reflection: {
		bindings: [{
			group: 0,
			binding: 0,
			name: "shapeNoise",
			mangledName: "shapeNoise",
			type: {
				kind: "texture",
				textureKind: "texture_storage_3d",
				dimension: "3d",
				texelFormat: "rgba8unorm",
				access: "write"
			},
			kind: "texture",
			bindingLayout: {
				kind: "storageTexture",
				storageTexture: {
					access: "write-only",
					format: "rgba8unorm",
					viewDimension: "3d"
				}
			}
		}],
		entryPoints: [{
			name: "main",
			mangledName: "main",
			stage: "compute",
			workgroupSize: [
				4,
				4,
				4
			],
			bindings: [{
				group: 0,
				binding: 0
			}],
			samplingPairs: []
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [],
		hostShareableLayouts: []
	},
	sourceChecksum: "fnv1a64-utf16le-v1:720b0be21d473e60",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [
		{
			name: "raymarchedCloudLayerPcg3d",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerPcg3d",
			parameterNames: ["input"]
		},
		{
			name: "raymarchedCloudLayerHashCell",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerHashCell",
			parameterNames: ["cell", "period"]
		},
		{
			name: "raymarchedCloudLayerPerlin3",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerPerlin3",
			parameterNames: ["p", "period"]
		},
		{
			name: "raymarchedCloudLayerWorley3",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerWorley3",
			parameterNames: ["p", "period"]
		},
		{
			name: "raymarchedCloudLayerPerlinFbm",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerPerlinFbm",
			parameterNames: [
				"p",
				"frequency",
				"octaves"
			]
		},
		{
			name: "raymarchedCloudLayerRemap",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerRemap",
			parameterNames: [
				"value",
				"low",
				"high",
				"newLow",
				"newHigh"
			]
		}
	]
}), 
// realistic-ocean/raymarched-cloud-layer/passes/weather-map.wgsl
hb = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(hb), e), gb = /* @__PURE__ */ hb({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\raymarched-cloud-layer\\passes\\weather-map.wgsl\n// Entry shader of the weather-map pass (compute, writes the 1024^2 rgba8unorm storage texture).\n// Dispatch (128, 128, 1) of 8 x 8 workgroups. Extracted from apps/docs/registry/examples/atmosphere/\n// weather-map.wgsl; imports renamed only, arithmetic unchanged.\n      \n\n@group(0) @binding(0) var weatherMap: texture_storage_2d<rgba8unorm, write>;\n\nconst _vgsl_ba581850__SIZE: f32 = 1024.0;\n\n// Tileable weather: R = coverage, G = cloud type (0 stratus, 1 cumulus), B = wispiness.\n@compute @workgroup_size(8, 8)\nfn main(@builtin(global_invocation_id) id: vec3u) {\n  let p = (vec2f(id.xy) + 0.5) / _vgsl_ba581850__SIZE;\n  // Large fronts (2 cells) modulated by mid-scale cells (6 cells) so fields and gaps both exist.\n  let fronts = _vgsl_832ad506__raymarchedCloudLayerPerlinFbm(vec3f(p, 0.37), 2.0, 3) * 0.5 + 0.5;\n  let cells = _vgsl_832ad506__raymarchedCloudLayerPerlinFbm(vec3f(p + vec2f(0.5, 0.25), 0.91), 6.0, 4) * 0.5 + 0.5;\n  let coverage = saturate(_vgsl_832ad506__raymarchedCloudLayerRemap(mix(fronts, cells, 0.65), 0.38, 0.74, 0.0, 1.0));\n  let cloudType = saturate(_vgsl_832ad506__raymarchedCloudLayerRemap(_vgsl_832ad506__raymarchedCloudLayerPerlinFbm(vec3f(p, 0.71), 2.0, 3) * 0.5 + 0.5, 0.35, 0.7, 0.0, 1.0));\n  let wisps = saturate(_vgsl_832ad506__raymarchedCloudLayerPerlinFbm(vec3f(p, 0.13), 8.0, 3) * 0.5 + 0.5);\n  textureStore(weatherMap, id.xy, vec4f(coverage, cloudType, wisps, 1.0));\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\raymarched-cloud-layer\\raymarched-cloud-layer.wgsl\n// Volumetric cumulus/stratus clouds between 1.6 and 4.2 km, lit by sky-view-lut's sun and sky.\n// A. Schneider and N. Vos, \"The Real-Time Volumetric Cloudscapes of Horizon: Zero Dawn\" (SIGGRAPH\n// 2015) for the noise, weather, height gradient, coverage remap and erosion; M. Wrenninge, \"Oz: The\n// Great and Volumetric\" (SIGGRAPH 2013) for the multiple-scattering octaves; S. Hillaire (SIGGRAPH\n// 2016) section 5.6.3 for the energy-conserving step. Extracted from apps/docs/registry/examples/atmosphere/\n// (MIT): noise-common.wgsl, clouds-common.wgsl and clouds-march.wgsl, renamed with the prefix.\n//\n// Pure module: no resources and no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up. Directions are unit vectors; `dir` points from the eye outwards and\n// `sunDirection` towards the sun. Radiance is relative to the sky's sunIlluminance, linear.\n \n     \n  \n\n// 64 bytes; same field order as the example's `Clouds`, with `shadows` and `pad1` replaced by\n// `offsetX` and `offsetZ` (the camera's horizontal position, km, a lookup offset). Km.\n \n\n// 80 bytes; the march pass's uniform. origin in km, planet-centric; size of the view target.\n \n\n// Entry/exit of the cloud shell along a ray (km). `valid` is false when the ray misses the shell\n// or hits the planet; `end` is already capped at start + 70 km.\n \n\n// Step budget from horizon to zenith rays (the example's fast mode, never doubled here).\n\n\n\n// Densities below this are treated as the cloud surface and marched with half steps.\n\n\n\n// Extinction per unit density, 1/km (cumulus, ~0.03/m).\n\n\n\n\n// Multiple-scattering octaves (Wrenninge): per-octave scattering, extinction and phase-eccentricity\n// multipliers. Scattering 0.5: thick bases darken with the column above them.\n\n\n\n\n// Mean of the detail fbm over the noise volume (measured 0.494): what the erosion applies where its\n// pattern has faded out.\n\n\n// Samples of the planet-shadow test start this far (km) above the sample point.\n\n// Largest finite half float.\n\n\n// ---------------------------------------------------------------------------------------------\n// What a caller uses.\n\n// The cloud texel for a full-resolution pixel: uv = fragCoord.xy / outputSize, with the item's\n// linear clamp sampler (bilinear upsample).\n \n\n// What is behind the clouds (the sky, the sun disc) seen through them: rgb is premultiplied.\n \n\n// Factor for a sun disc behind the clouds: 0 where the march stopped at its 1% transmittance cut-off,\n// so the disc (about 14000 times sunIlluminance) cannot show through thick cloud.\n \n\n// ---------------------------------------------------------------------------------------------\n// Tileable 3D noise for the cloud textures. Every function wraps its lattice at `period`, so a\n// texture filled over [0, 1) with an integer frequency repeats seamlessly.\n\n fn _vgsl_832ad506__raymarchedCloudLayerPcg3d(input: vec3u) -> vec3u {\n  var v = input * 1664525u + 1013904223u;\n  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;\n  v ^= v >> vec3u(16u);\n  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;\n  return v;\n}\n\n fn _vgsl_832ad506__raymarchedCloudLayerHashCell(cell: vec3i, period: i32) -> vec3f {\n  let wrapped = vec3u((cell % period + period) % period);\n  return vec3f((_vgsl_832ad506__raymarchedCloudLayerPcg3d(wrapped) >> vec3u(8u)) & vec3u(0xffffffu)) / 16777215.0;\n}\n\n// Tileable gradient noise in roughly [-1, 1].\n fn _vgsl_832ad506__raymarchedCloudLayerPerlin3(p: vec3f, period: f32) -> f32 {\n  let cell = floor(p);\n  let f = p - cell;\n  let w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);\n  let base = vec3i(cell);\n  let n = i32(period);\n  var corners: array<f32, 8>;\n  for (var i = 0; i < 8; i += 1) {\n    let offset = vec3i(i & 1, (i >> 1) & 1, (i >> 2) & 1);\n    let gradient = normalize(_vgsl_832ad506__raymarchedCloudLayerHashCell(base + offset, n) * 2.0 - 1.0);\n    corners[i] = dot(gradient, f - vec3f(offset));\n  }\n  let x0 = mix(corners[0], corners[1], w.x);\n  let x1 = mix(corners[2], corners[3], w.x);\n  let x2 = mix(corners[4], corners[5], w.x);\n  let x3 = mix(corners[6], corners[7], w.x);\n  return mix(mix(x0, x1, w.y), mix(x2, x3, w.y), w.z) * 1.4;\n}\n\n// Tileable cellular noise: distance to the nearest feature point, in [0, ~1].\n \n\n fn _vgsl_832ad506__raymarchedCloudLayerPerlinFbm(p: vec3f, frequency: f32, octaves: i32) -> f32 {\n  var f = frequency;\n  var amplitude = 1.0;\n  var sum = 0.0;\n  var norm = 0.0;\n  for (var i = 0; i < octaves; i += 1) {\n    sum += _vgsl_832ad506__raymarchedCloudLayerPerlin3(p * f, f) * amplitude;\n    norm += amplitude;\n    f *= 2.0;\n    amplitude *= 0.5;\n  }\n  return sum / norm;\n}\n\n fn _vgsl_832ad506__raymarchedCloudLayerRemap(value: f32, low: f32, high: f32, newLow: f32, newHigh: f32) -> f32 {\n  return newLow + (value - low) / (high - low) * (newHigh - newLow);\n}\n\n// ---------------------------------------------------------------------------------------------\n// Weather and density.\n\n \n\n// Weather texel at tangent-plane `xz` (km, the offset already added). The seed walks the tileable\n// map; the wind moves the lookup towards +x/+z, so the field drifts towards -x/-z.\n \n\n// Cumulus grows tall, stratus stays flat; both vanish at the layer bounds. A long taper raises the\n// iso-surface threshold with height, so the 3D noise decides where each column's top sits.\n \n\n// Cloud density in [0, layer.density]. `position` is planet-centric (km); its xz plus the layer's\n// offset is the tangent-plane coordinate. `cheap` skips the erosion detail (light marches).\n// `viewDistance` from the camera drives the detail LOD rings (coarse to 4x, curl to 2x, fine to 1x\n// detailLodDistance); past a ring the erosion continues at its mean.\n \n\n// ---------------------------------------------------------------------------------------------\n// Range along a ray.\n\n// Both intersections with a sphere at the origin: (near, far), or (-1, -1) when missed. Written as\n// the example (r^2 - R^2 in f32): about 0.3 m lost at the zenith, 14 m at the horizon.\n\n\n// Entry/exit of the cloud shell for a camera below, inside or above it; invalid when the ray hits\n// the planet. `end` is capped at start + 70 km.\n \n\n// ---------------------------------------------------------------------------------------------\n// Phase, multiple scattering, light.\n\n \n\n\n\n// Per-octave phase times scattering weight. Depends only on the ray/sun angle: built once per ray.\n \n\n// Sum of attenuated scattering octaves; octave k sees exp(-od / 2^k): one exp for the last octave,\n// then squaring going down.\n \n\n// Optical depth towards the sun (already times the extinction) with doubling steps (20 m to 640 m).\n// The three nearest samples use the full, eroded density and are jittered by `noise`; the far ones\n// skip erosion and are weighted 0.75.\n \n\n// pcg2d (Jarzynski & Olano 2020).\n\n\n// March offset per view texel in [0, 1): white noise across texels, static over time (the example's\n// marchNoise at frame 0).\n \n\n// ---------------------------------------------------------------------------------------------\n// The march.\n\n// Premultiplied in-scattered radiance (rgb) and transmittance (a) of the cloud layer along the ray\n// from `origin` (km, planet-centric) in unit `dir`; (0, 0, 0, 1) when empty. `noise` in [0, 1)\n// offsets the first sample. The sky's sun, illuminance and tables light the clouds.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\sky-view-lut\\sky-view-lut.wgsl\n// Physically based clear sky: S. Hillaire, \"A Scalable and Production Ready Sky and Atmosphere\n// Rendering Technique\", EGSR 2020. Extracted from apps/docs/registry/examples/atmosphere/ (MIT), reduced to\n// the transmittance, multi-scattering and sky-view tables.\n//\n// Pure module: no bindings, no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up; the observer stands at (0, observerHeight, 0). Directions are unit\n// vectors; `direction` points from the observer out into the sky and `sunDirection` towards the sun.\n// Radiance is relative to `sunIlluminance`; every output is linear.\n\n \n// Samples of the planet-shadow test start this far (km) above the sample point.\n \n \n \n \n\n// 128 bytes, eight rows of vec3f + f32. The caller's uniform; `skyViewLutUniform(sky)` fills it.\n \n\n// Scattering and extinction coefficients (per km) at one point.\n \n// Result of one integration along a ray: in-scattered luminance, transmittance to the ray's end, and\n// the fraction of light scattered once (the ratio of the multiple-scattering series).\n \n \n \n\n// ---------------------------------------------------------------------------------------------\n// What an experience calls.\n\n// Radiance of the sky seen along unit world `direction`, without the sun disc. Below the horizon\n// only the air between the observer and the ground: cover it, or clamp direction.y to 0 first.\n \n\n// Radiance of the sun disc along `direction`: sunIlluminance * T / solidAngle inside the disc,\n// smoothed over the outer 10% of its radius, 0 outside and 0 below the horizon. Not clamped.\n \n\n// Sunlight reaching the observer, per unit area facing the sun. Fades out as the disc sets: half\n// when its centre is on the horizon, 0 once the whole disc is below it.\n \n\n// Mean sky radiance of five directions (the zenith and four 30 degrees above the horizon, every\n// 90 degrees of azimuth from the sun's): the sky irradiance on a horizontal surface over pi, without\n// the sun. Five lookups: call it per vertex or once per frame.\n \n\n// NOT physical: an artistic fade of a distant surface into the sky just above the horizon, so a sea\n// does not end in a hard line. `direction` points from the eye to the surface point (unit);\n// `halfDistance` is the distance in metres at which half of `surface` has been replaced: the sky\n// takes 1 - 2^(-distance / halfDistance) of the result. Returns `surface` unchanged when\n// `distance <= 0` or `halfDistance <= 0`. A `direction` with no horizontal part (length under 1e-6)\n// fades towards the sun's azimuth, as skyViewLutLuminance reads such a direction (+x when the sun\n// has none either). Aerial perspective is not this: see the README.\n \n\n// ---------------------------------------------------------------------------------------------\n// What the passes use.\n\n// Cosine between the horizontal parts of `a` and `b`; 1 when either has (almost) none.\n \n\n// Nearest non-negative distance along unit `dir` from `origin` to the sphere of `radius` centred at\n// the origin, or -1 when the ray misses it. Written to keep its digits in f32: c = (r - R)(r + R)\n// instead of r^2 - R^2 (both about 4e7 here), and the near root as c / q instead of -b - sqrt(...).\n \n\n// The same distance for a ray from a point at radius `r` km on the y axis (the observer), with\n// `cosZenith` = dir.y. `r` is passed instead of taken as length(origin): near the planet's radius,\n// length(vec3f(0, r, 0)) can come back one f32 step (0.49 m) off at about a quarter of heights, which\n// moves a ground hit seen from a few metres up by 15 to 35%.\n \n\n \n\n// cosTheta = dot(dir, sunDir): 1 looking straight at the sun.\n \n\n// Cornette-Shanks; forward scattering peaks at cosTheta = 1.\n \n\n// Unit coordinate in [0, 1] to a coordinate that lands on the first and last texel centres.\n \n \n\n// Bruneton's parametrisation: u = distance to the top boundary, v = height. Used as is (no\n// half-texel correction); u = 1 is the ray that grazes the ground.\n \n\n// Inverse of skyViewLutTransmittanceUv, for the texel at `uv`.\n \n\n// Transmittance from height `viewHeight` (km from the centre) to the top of the atmosphere along\n// the direction with zenith cosine `viewZenithCos`. Below the horizon it clamps to the grazing ray.\n \n\n// Psi(r, muS): multiple-scattering luminance for a unit sun. The published mapping (saturate then\n// sub-uv), which is not the exact inverse of the table's texel mapping; kept on purpose.\n \n\n// Sky-view table lookup: latitude folded at the horizon (v = 0.5) so the horizon keeps most texels;\n// u = 0 towards the sun's azimuth, u = 1 away from it.\n \n\n// Inverse of skyViewLutSkyViewUv, for the texel at `uv`.\n \n\n// One pass of Hillaire's integrator along the ray from `origin` (km) in unit `dir` to the nearest of\n// the ground and the top of the atmosphere. `phases`: Rayleigh + Mie phases, else isotropic.\n// `ground`: add the sunlit ground where the ray ends on it. `multi`: add the multi-scatter term read\n// from `multiScatter` (any texture may be passed when false). Scales with sky.sunIlluminance.\n \n",
	reflection: {
		bindings: [{
			group: 0,
			binding: 0,
			name: "weatherMap",
			mangledName: "weatherMap",
			type: {
				kind: "texture",
				textureKind: "texture_storage_2d",
				dimension: "2d",
				texelFormat: "rgba8unorm",
				access: "write"
			},
			kind: "texture",
			bindingLayout: {
				kind: "storageTexture",
				storageTexture: {
					access: "write-only",
					format: "rgba8unorm",
					viewDimension: "2d"
				}
			}
		}],
		entryPoints: [{
			name: "main",
			mangledName: "main",
			stage: "compute",
			workgroupSize: [
				8,
				8,
				1
			],
			bindings: [{
				group: 0,
				binding: 0
			}],
			samplingPairs: []
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [],
		hostShareableLayouts: []
	},
	sourceChecksum: "fnv1a64-utf16le-v1:5585f1b2b2f4097f",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [
		{
			name: "raymarchedCloudLayerPcg3d",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerPcg3d",
			parameterNames: ["input"]
		},
		{
			name: "raymarchedCloudLayerHashCell",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerHashCell",
			parameterNames: ["cell", "period"]
		},
		{
			name: "raymarchedCloudLayerPerlin3",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerPerlin3",
			parameterNames: ["p", "period"]
		},
		{
			name: "raymarchedCloudLayerPerlinFbm",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerPerlinFbm",
			parameterNames: [
				"p",
				"frequency",
				"octaves"
			]
		},
		{
			name: "raymarchedCloudLayerRemap",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerRemap",
			parameterNames: [
				"value",
				"low",
				"high",
				"newLow",
				"newHigh"
			]
		}
	]
}), 
// realistic-ocean/raymarched-cloud-layer/raymarched-cloud-layer.ts
Q = "raymarched-cloud-layer", _b = "rgba8unorm", e8 = ["texture_binding", "storage_binding"], t8 = 1024, $ = {
	bottom: 1.6,
	top: 4.2,
	density: 1,
	shapeScale: 7,
	detailScale: 1.1,
	weatherScale: 80,
	detailLodDistance: 32,
	detailStrength: 1,
	curlStrength: .25,
	typeBias: .5,
	windSpeed: .03
};
async function n8(e, t) {
	let n = e.device.limits.maxTextureDimension2D, r = f8(void 0, t), i = d8(t.size, n), { sky: a } = t, o = m3(a), s = [], c = [], l = [], u = [], d = () => function(e) {
		for (let t of e.kernels) t.dispose();
		for (let t of e.effects) t.dispose();
		for (let t of e.targets) {
			let e = t;
			if (e.destroy) e.destroy();
			else for (let e of t.colors) e.destroy();
		}
		for (let t of e.textures) t.destroy();
	}({
		effects: s,
		kernels: c,
		targets: l,
		textures: u
	}), f = op(e, {
		minFilter: "linear",
		magFilter: "linear",
		addressModeU: "repeat",
		addressModeV: "repeat",
		addressModeW: "repeat"
	}), p = op(e, {
		minFilter: "linear",
		magFilter: "linear",
		addressModeU: "clamp-to-edge",
		addressModeV: "clamp-to-edge"
	}), m, h, g, _, v, y;
	try {
		let t = r8(u, ev(e, {
			kind: "3d",
			usage: [...e8],
			size: [
				128,
				128,
				128
			],
			format: _b,
			label: `${Q}-shape`
		})), n = r8(u, ev(e, {
			kind: "3d",
			usage: [...e8],
			size: [
				32,
				32,
				32
			],
			format: _b,
			label: `${Q}-detail`
		})), d = r8(u, ev(e, {
			kind: "2d",
			usage: [...e8],
			size: [t8, t8],
			format: _b,
			label: `${Q}-weather`
		})), p = r8(u, ev(e, {
			kind: "2d",
			usage: [...e8],
			size: [128, 128],
			format: _b,
			label: `${Q}-curl`
		}));
		m = r8(l, s0(e, {
			size: i8(i, r.renderScale),
			format: "rgba16float",
			label: `${Q}-view`
		})), h = r8(c, g_(e, mb, {
			label: `${Q}-shape-noise`,
			set: { shapeNoise: t }
		})), g = r8(c, g_(e, c6, {
			label: `${Q}-detail-noise`,
			set: { detailNoise: n }
		})), _ = r8(c, g_(e, gb, {
			label: `${Q}-weather-map`,
			set: { weatherMap: d }
		})), v = r8(c, g_(e, o6, {
			label: `${Q}-curl-noise`,
			set: { curlNoise: p }
		})), y = r8(s, u_(e, fb, {
			label: `${Q}-march`,
			set: {
				layer: a8(r, 0, 0, 0, o.groundRadius),
				ray: o8({
					position: [
						0,
						1,
						0
					],
					rayForward: [
						0,
						0,
						-1
					],
					rayRight: [
						1,
						0,
						0
					],
					rayUp: [
						0,
						1,
						0
					]
				}, o.groundRadius, m.size),
				sky: o,
				shapeNoise: t,
				detailNoise: n,
				weatherMap: d,
				curlNoise: p,
				noiseSampler: f,
				transmittance: a.transmittance,
				skyView: a.skyView,
				skySampler: a.sampler
			}
		})), await Promise.all([
			h.compile(),
			g.compile(),
			_.compile(),
			v.compile(),
			y.compile(m)
		]);
	} catch (e) {
		try {
			d();
		} catch {}
		throw e;
	}
	let b = /* @__PURE__ */ new WeakSet(), x = !1, S = !1;
	function ee(e) {
		if (S) throw Error(`${Q}: ${e} called after dispose().`);
	}
	return {
		encode(e, t) {
			if (ee("encode"), b.has(e)) throw Error(`${Q}: encode called twice in one frame.`);
			{
				let { time: e, camera: n } = t;
				typeof e == "number" && Number.isFinite(e) || s8("time", "a finite number", e), p8("camera.position", n.position), p8("camera.rayForward", n.rayForward), p8("camera.rayRight", n.rayRight), p8("camera.rayUp", n.rayUp);
				let [r, i, a] = n.rayForward;
				r === 0 && i === 0 && a === 0 && s8("camera.rayForward", "not the zero vector", n.rayForward);
			}
			let { time: n, camera: i } = t, o = m3(a);
			b.add(e), x ||= (e.computePass({ label: `${Q}-shape-noise` }, (e) => {
				e.dispatch(h, 32, 32, 32);
			}), e.computePass({ label: `${Q}-detail-noise` }, (e) => {
				e.dispatch(g, 8, 8, 8);
			}), e.computePass({ label: `${Q}-weather-map` }, (e) => {
				e.dispatch(_, t8 / 8, t8 / 8, 1);
			}), e.computePass({ label: `${Q}-curl-noise` }, (e) => {
				e.dispatch(v, 16, 16, 1);
			}), !0), y.set({
				sky: o,
				layer: a8(r, n, i.position[0], i.position[2], o.groundRadius),
				ray: o8(i, o.groundRadius, m.size)
			}), e.pass({
				target: m,
				clear: [
					0,
					0,
					0,
					1
				]
			}, y);
		},
		set(e) {
			ee("set");
			let { coverage: t, detail: n, type: i, seed: a } = e;
			r = f8(r, {
				coverage: t,
				detail: n,
				type: i,
				seed: a
			});
		},
		resize(e, t) {
			ee("resize");
			let i = d8(e, n), a = t === void 0 ? r.renderScale : u8(t);
			m.resize(i8(i, a)), r = {
				...r,
				renderScale: a
			};
		},
		dispose() {
			S || (S = !0, d());
		},
		view: m,
		sampler: p
	};
}
function r8(e, t) {
	return e.push(t), t;
}
function i8(e, t) {
	return [Math.max(1, Math.round(e[0] / t)), Math.max(1, Math.round(e[1] / t))];
}
function a8(e, t, n, r, i) {
	return {
		bottom: $.bottom,
		top: $.top,
		coverage: e.coverage,
		density: $.density,
		shapeScale: $.shapeScale,
		detailScale: $.detailScale,
		weatherScale: $.weatherScale,
		wind: $.windSpeed * t,
		detailStrength: $.detailStrength * e.detail,
		groundRadius: i,
		curlStrength: $.curlStrength * e.detail,
		detailLodDistance: $.detailLodDistance,
		typeBias: $.typeBias * e.type,
		seed: e.seed,
		offsetX: n / 1e3,
		offsetZ: r / 1e3
	};
}
function o8(e, t, n) {
	return {
		origin: [
			0,
			t + Math.max(e.position[1], 1) / 1e3,
			0
		],
		_pad0: 0,
		rayForward: [...e.rayForward],
		_pad1: 0,
		rayRight: [...e.rayRight],
		_pad2: 0,
		rayUp: [...e.rayUp],
		_pad3: 0,
		size: [n[0], n[1]],
		_pad4: [0, 0]
	};
}
function s8(e, t, n) {
	throw RangeError(`${Q}: ${e} must be ${t}, received ${c8(n)}.`);
}
function c8(e) {
	return typeof e == "string" ? JSON.stringify(e) : Array.isArray(e) ? `[${e.map(c8).join(", ")}]` : String(e);
}
function l8(e, t, n, r) {
	return (typeof t != "number" || !Number.isFinite(t) || t < n || t > r) && s8(e, `a finite number from ${n} to ${r}`, t), t;
}
function u8(e) {
	return (typeof e != "number" || !Number.isInteger(e) || e < 1 || e > 4) && s8("renderScale", "an integer from 1 to 4", e), e;
}
function d8(e, t) {
	return Array.isArray(e) && e.length === 2 && e.every((e) => typeof e == "number" && Number.isInteger(e) && e >= 1 && e <= t) || s8("size", `two integers from 1 to ${t}`, e), [e[0], e[1]];
}
function f8(e, t) {
	let n = t.coverage ?? e?.coverage ?? .45, r = t.detail ?? e?.detail ?? 1, i = t.type ?? e?.type ?? 0, a = t.seed ?? e?.seed ?? 0, o = t.renderScale ?? e?.renderScale ?? 2;
	return l8("coverage", n, 0, 1), l8("detail", r, 0, 2), l8("type", i, -1, 1), typeof a == "number" && Number.isFinite(a) || s8("seed", "a finite number", a), u8(o), {
		coverage: n,
		detail: r,
		type: i,
		seed: a,
		renderScale: o
	};
}
function p8(e, t) {
	Array.isArray(t) && t.length === 3 && t.every((e) => typeof e == "number" && Number.isFinite(e)) || s8(e, "three finite numbers", t);
}
// node_modules/@vgpu/wgsl/src/metadata.wgsl?__vgpu_packed_v1=WzEsW1sibmFtZSIsIm1hbmdsZWROYW1lIiwic3RhZ2UiLCJiaW5kaW5ncyIsInNhbXBsaW5nUGFpcnMiLCJpbnB1dHMiXSxbImdyb3VwIiwiYmluZGluZyJdLFsidGV4dHVyZSIsInNhbXBsZXIiLCJtb2RlIl0sWyJuYW1lIiwibWFuZ2xlZE5hbWUiLCJzdGFnZSIsImJpbmRpbmdzIiwic2FtcGxpbmdQYWlycyJdXSxbWzEsMCwwXSxbMSwwLDFdLFsxLDAsMl0sWzEsMCwzXSxbMSwwLDRdLFstMSxbMF0sWzFdLFsyXSxbM10sWzRdXSxbMixbMl0sWzRdLCJmaWx0ZXJpbmciXSxbMixbM10sWzRdLCJmaWx0ZXJpbmciXSxbLTEsWzZdLFs3XV0sWy0xXSxbMCwidnNfbWFpbiIsInZzX21haW4iLCJ2ZXJ0ZXgiLFs1XSxbOF0sWzldXSxbMSwwLDVdLFsxLDAsNl0sWy0xLFswXSxbMV0sWzJdLFszXSxbNF0sWzExXSxbMTJdXSxbMixbMTFdLFsxMl0sImZpbHRlcmluZyJdLFstMSxbN10sWzE0XSxbNl1dLFszLCJmc19tYWluIiwiZnNfbWFpbiIsImZyYWdtZW50IixbMTNdLFsxNV1dLFstMSxbMTBdLFsxNl1dXSxbMTddXQ
var m8 = [
	1,
	[
		[
			"name",
			"mangledName",
			"stage",
			"bindings",
			"samplingPairs",
			"inputs"
		],
		["group", "binding"],
		[
			"texture",
			"sampler",
			"mode"
		],
		[
			"name",
			"mangledName",
			"stage",
			"bindings",
			"samplingPairs"
		]
	],
	[
		[
			1,
			0,
			0
		],
		[
			1,
			0,
			1
		],
		[
			1,
			0,
			2
		],
		[
			1,
			0,
			3
		],
		[
			1,
			0,
			4
		],
		[
			-1,
			[0],
			[1],
			[2],
			[3],
			[4]
		],
		[
			2,
			[2],
			[4],
			"filtering"
		],
		[
			2,
			[3],
			[4],
			"filtering"
		],
		[
			-1,
			[6],
			[7]
		],
		[-1],
		[
			0,
			"vs_main",
			"vs_main",
			"vertex",
			[5],
			[8],
			[9]
		],
		[
			1,
			0,
			5
		],
		[
			1,
			0,
			6
		],
		[
			-1,
			[0],
			[1],
			[2],
			[3],
			[4],
			[11],
			[12]
		],
		[
			2,
			[11],
			[12],
			"filtering"
		],
		[
			-1,
			[7],
			[14],
			[6]
		],
		[
			3,
			"fs_main",
			"fs_main",
			"fragment",
			[13],
			[15]
		],
		[
			-1,
			[10],
			[16]
		]
	],
	[17]
], 
// node_modules/@vgpu/wgsl/src/metadata.wgsl?__vgpu_packed_v1=WzEsW1sibmFtZSIsIm9mZnNldCIsImFsaWduIiwic2l6ZSIsInR5cGUiLCJsYXlvdXQiXSxbImtpbmQiLCJjb2x1bW5zIiwicm93cyIsImVsZW1lbnQiXSxbImtpbmQiLCJuYW1lIl0sWyJuYW1lIiwibWFuZ2xlZE5hbWUiLCJsYXlvdXRNb2RlIiwidHlwZSIsImFsaWduIiwic2l6ZSIsInN0cmlkZSIsImVsZW1lbnQiXSxbIm5hbWUiLCJtYW5nbGVkTmFtZSIsImxheW91dE1vZGUiLCJ0eXBlIiwiYWxpZ24iLCJzaXplIl0sWyJraW5kIiwid2lkdGgiLCJlbGVtZW50Il1dLFtbMiwic2NhbGFyIiwiZjMyIl0sWzEsIm1hdHJpeCIsNCw0LFswXV0sWzUsInZlY3RvciIsNCxbMF1dLFs0LCJ2aWV3UHJvamVjdGlvbltdIiwidmlld1Byb2plY3Rpb25bXSIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFsyXSwxNiwxNl0sWzMsInZpZXdQcm9qZWN0aW9uIiwidmlld1Byb2plY3Rpb24iLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMV0sMTYsNjQsMTYsWzNdXSxbMCwidmlld1Byb2plY3Rpb24iLDAsMTYsNjQsWzFdLFs0XV0sWzUsInZlY3RvciIsMyxbMF1dLFs0LCJjYW1lcmFQb3NpdGlvbiIsImNhbWVyYVBvc2l0aW9uIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzZdLDE2LDEyXSxbMCwiY2FtZXJhUG9zaXRpb24iLDY0LDE2LDEyLFs2XSxbN11dLFs0LCJ0aW1lIiwidGltZSIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFswXSw0LDRdLFswLCJ0aW1lIiw3Niw0LDQsWzBdLFs5XV0sWzQsInJheVJpZ2h0IiwicmF5UmlnaHQiLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbNl0sMTYsMTJdLFswLCJyYXlSaWdodCIsODAsMTYsMTIsWzZdLFsxMV1dLFs0LCJoYXplRGlzdGFuY2UiLCJoYXplRGlzdGFuY2UiLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMF0sNCw0XSxbMCwiaGF6ZURpc3RhbmNlIiw5Miw0LDQsWzBdLFsxM11dLFs0LCJyYXlVcCIsInJheVVwIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzZdLDE2LDEyXSxbMCwicmF5VXAiLDk2LDE2LDEyLFs2XSxbMTVdXSxbNCwicm91Z2huZXNzIiwicm91Z2huZXNzIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzBdLDQsNF0sWzAsInJvdWdobmVzcyIsMTA4LDQsNCxbMF0sWzE3XV0sWzQsInJheUZvcndhcmQiLCJyYXlGb3J3YXJkIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzZdLDE2LDEyXSxbMCwicmF5Rm9yd2FyZCIsMTEyLDE2LDEyLFs2XSxbMTldXSxbNCwiZXhwb3N1cmUiLCJleHBvc3VyZSIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFswXSw0LDRdLFswLCJleHBvc3VyZSIsMTI0LDQsNCxbMF0sWzIxXV0sWzQsInNsb3BlVmFyaWFuY2UiLCJzbG9wZVZhcmlhbmNlIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzZdLDE2LDEyXSxbMCwic2xvcGVWYXJpYW5jZSIsMTI4LDE2LDEyLFs2XSxbMjNdXSxbNCwiYWRhcHRhdGlvbiIsImFkYXB0YXRpb24iLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMF0sNCw0XSxbMCwiYWRhcHRhdGlvbiIsMTQwLDQsNCxbMF0sWzI1XV0sWzQsImdsb3ciLCJnbG93Iiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzJdLDE2LDE2XSxbMCwiZ2xvdyIsMTQ0LDE2LDE2LFsyXSxbMjddXSxbNCwiYnViYmxlcyIsImJ1YmJsZXMiLCJ3Z3NsLWhvc3Qtc2hhcmVhYmxlLXYxIixbMl0sMTYsMTZdLFswLCJidWJibGVzIiwxNjAsMTYsMTYsWzJdLFsyOV1dLFs0LCJleHRyYSIsImV4dHJhIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzJdLDE2LDE2XSxbMCwiZXh0cmEiLDE3NiwxNiwxNixbMl0sWzMxXV0sWzQsImdhaW4iLCJnYWluIiwid2dzbC1ob3N0LXNoYXJlYWJsZS12MSIsWzJdLDE2LDE2XSxbMCwiZ2FpbiIsMTkyLDE2LDE2LFsyXSxbMzNdXSxbNCwibWljcm8iLCJtaWNybyIsIndnc2wtaG9zdC1zaGFyZWFibGUtdjEiLFsyXSwxNiwxNl0sWzAsIm1pY3JvIiwyMDgsMTYsMTYsWzJdLFszNV1dLFstMSxbNV0sWzhdLFsxMF0sWzEyXSxbMTRdLFsxNl0sWzE4XSxbMjBdLFsyMl0sWzI0XSxbMjZdLFsyOF0sWzMwXSxbMzJdLFszNF0sWzM2XV1dLFszN11d
h8 = [
	1,
	[
		[
			"name",
			"offset",
			"align",
			"size",
			"type",
			"layout"
		],
		[
			"kind",
			"columns",
			"rows",
			"element"
		],
		["kind", "name"],
		[
			"name",
			"mangledName",
			"layoutMode",
			"type",
			"align",
			"size",
			"stride",
			"element"
		],
		[
			"name",
			"mangledName",
			"layoutMode",
			"type",
			"align",
			"size"
		],
		[
			"kind",
			"width",
			"element"
		]
	],
	[
		[
			2,
			"scalar",
			"f32"
		],
		[
			1,
			"matrix",
			4,
			4,
			[0]
		],
		[
			5,
			"vector",
			4,
			[0]
		],
		[
			4,
			"viewProjection[]",
			"viewProjection[]",
			"wgsl-host-shareable-v1",
			[2],
			16,
			16
		],
		[
			3,
			"viewProjection",
			"viewProjection",
			"wgsl-host-shareable-v1",
			[1],
			16,
			64,
			16,
			[3]
		],
		[
			0,
			"viewProjection",
			0,
			16,
			64,
			[1],
			[4]
		],
		[
			5,
			"vector",
			3,
			[0]
		],
		[
			4,
			"cameraPosition",
			"cameraPosition",
			"wgsl-host-shareable-v1",
			[6],
			16,
			12
		],
		[
			0,
			"cameraPosition",
			64,
			16,
			12,
			[6],
			[7]
		],
		[
			4,
			"time",
			"time",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"time",
			76,
			4,
			4,
			[0],
			[9]
		],
		[
			4,
			"rayRight",
			"rayRight",
			"wgsl-host-shareable-v1",
			[6],
			16,
			12
		],
		[
			0,
			"rayRight",
			80,
			16,
			12,
			[6],
			[11]
		],
		[
			4,
			"hazeDistance",
			"hazeDistance",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"hazeDistance",
			92,
			4,
			4,
			[0],
			[13]
		],
		[
			4,
			"rayUp",
			"rayUp",
			"wgsl-host-shareable-v1",
			[6],
			16,
			12
		],
		[
			0,
			"rayUp",
			96,
			16,
			12,
			[6],
			[15]
		],
		[
			4,
			"roughness",
			"roughness",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"roughness",
			108,
			4,
			4,
			[0],
			[17]
		],
		[
			4,
			"rayForward",
			"rayForward",
			"wgsl-host-shareable-v1",
			[6],
			16,
			12
		],
		[
			0,
			"rayForward",
			112,
			16,
			12,
			[6],
			[19]
		],
		[
			4,
			"exposure",
			"exposure",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"exposure",
			124,
			4,
			4,
			[0],
			[21]
		],
		[
			4,
			"slopeVariance",
			"slopeVariance",
			"wgsl-host-shareable-v1",
			[6],
			16,
			12
		],
		[
			0,
			"slopeVariance",
			128,
			16,
			12,
			[6],
			[23]
		],
		[
			4,
			"adaptation",
			"adaptation",
			"wgsl-host-shareable-v1",
			[0],
			4,
			4
		],
		[
			0,
			"adaptation",
			140,
			4,
			4,
			[0],
			[25]
		],
		[
			4,
			"glow",
			"glow",
			"wgsl-host-shareable-v1",
			[2],
			16,
			16
		],
		[
			0,
			"glow",
			144,
			16,
			16,
			[2],
			[27]
		],
		[
			4,
			"bubbles",
			"bubbles",
			"wgsl-host-shareable-v1",
			[2],
			16,
			16
		],
		[
			0,
			"bubbles",
			160,
			16,
			16,
			[2],
			[29]
		],
		[
			4,
			"extra",
			"extra",
			"wgsl-host-shareable-v1",
			[2],
			16,
			16
		],
		[
			0,
			"extra",
			176,
			16,
			16,
			[2],
			[31]
		],
		[
			4,
			"gain",
			"gain",
			"wgsl-host-shareable-v1",
			[2],
			16,
			16
		],
		[
			0,
			"gain",
			192,
			16,
			16,
			[2],
			[33]
		],
		[
			4,
			"micro",
			"micro",
			"wgsl-host-shareable-v1",
			[2],
			16,
			16
		],
		[
			0,
			"micro",
			208,
			16,
			16,
			[2],
			[35]
		],
		[
			-1,
			[5],
			[8],
			[10],
			[12],
			[14],
			[16],
			[18],
			[20],
			[22],
			[24],
			[26],
			[28],
			[30],
			[32],
			[34],
			[36]
		]
	],
	[37]
], 
// realistic-ocean/examples/realistic-ocean/passes/sky.wgsl
g8 = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(g8), e), _8 = /* @__PURE__ */ g8({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\examples\\realistic-ocean\\passes\\sky.wgsl\n// Sky of the realistic-ocean example: one full-screen triangle into the HDR target, drawn first and\n// without depth; the water covers everything below the horizon afterwards. sky-view-lut's sky,\n// the high thin clouds at 7 km when `scene.extra.z` is 1, the sun disc, then raymarched-cloud-layer'\n// cumulus (1.6 to 4.2 km) over all of it, the disc dimmed by the cloud in front of it.\n        \n         \n       \n\n@group(0) @binding(0) var<uniform> scene: _vgsl_c0c432bf__RealisticOceanScene;\n@group(0) @binding(1) var<uniform> sky: _vgsl_1d0ab8be__SkyViewLut;\n@group(0) @binding(2) var transmittance: texture_2d<f32>;\n@group(0) @binding(3) var skyView: texture_2d<f32>;\n@group(0) @binding(4) var skySampler: sampler;\n@group(0) @binding(5) var cloudView: texture_2d<f32>;\n@group(0) @binding(6) var cloudSampler: sampler;\n\nstruct _vgsl_244f6867__VertexOut {\n  @builtin(position) clip: vec4f,\n  @location(0) ndc: vec2f,\n  @location(1) @interpolate(flat, either) exposure: f32,\n  @location(2) @interpolate(flat, either) sunLight: vec3f,\n  @location(3) @interpolate(flat, either) ambient: vec3f,\n}\n\n@vertex\nfn vs_main(@builtin(vertex_index) vi: u32) -> _vgsl_244f6867__VertexOut {\n  let ndc = vec2f(f32((vi << 1u) & 2u), f32(vi & 2u)) * 2.0 - 1.0;\n  var out: _vgsl_244f6867__VertexOut;\n  out.clip = vec4f(ndc, 0.0, 1.0);\n  out.ndc = ndc;\n  out.sunLight = _vgsl_1d0ab8be__skyViewLutSunLight(sky, transmittance, skySampler);\n  out.ambient = _vgsl_1d0ab8be__skyViewLutAmbient(sky, skyView, skySampler);\n  out.exposure = _vgsl_c0c432bf__realisticOceanExposure(scene, normalize(sky.sunDirection), out.sunLight, out.ambient);\n  return out;\n}\n\n@fragment\nfn fs_main(in: _vgsl_244f6867__VertexOut) -> @location(0) vec4f {\n  let direction = normalize(scene.rayForward + in.ndc.x * scene.rayRight + in.ndc.y * scene.rayUp);\n  let sunDirection = normalize(sky.sunDirection);\n  // Angle of one pixel: tan(half fov) over half the height, from the derivatives of the ray.\n  let pixelAngle = max(length(dpdx(direction)), length(dpdy(direction)));\n  var behind = _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, skySampler, direction);\n  var discDim = 1.0;\n  if (scene.extra.z > 0.5) {\n    behind = _vgsl_c0c432bf__realisticOceanClouds(scene, direction, pixelAngle, sunDirection, in.sunLight, in.ambient, behind);\n    discDim = 1.0 - 0.5 * _vgsl_c0c432bf__realisticOceanCloudDensity(scene, direction, pixelAngle);\n  }\n  // The cloud texel of this pixel (the full-screen triangle's ndc, y down in uv).\n  let cloud = _vgsl_832ad506__raymarchedCloudLayerSample(cloudView, cloudSampler, in.ndc * vec2f(0.5, -0.5) + 0.5);\n  // The disc is about 14 000 times the sun's illuminance: only clear sky lets it through.\n  let disc = _vgsl_1d0ab8be__skyViewLutSunDisc(sky, transmittance, skySampler, direction) * discDim * _vgsl_832ad506__raymarchedCloudLayerDiscVisibility(cloud);\n  let colour = _vgsl_832ad506__raymarchedCloudLayerOver(cloud, behind + disc);\n  return vec4f(min(colour * in.exposure, vec3f(60000.0)), 1.0);\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\examples\\realistic-ocean\\realistic-ocean.wgsl\n// Glue of the realistic-ocean example: how the five registry items are combined, and the few pieces\n// of shading they do not provide. Pure module: structs and functions only; the pass shaders in\n// `passes/` declare the bindings.\n//\n// Conventions: world y up, metres; the sea's rest level is y = 0. Directions are unit vectors.\n// `view` (microfacet-water) points from the surface to the eye; the sky's `direction` points away\n// from the eye. Colours are linear radiance relative to the sky's `sunIlluminance`.\n//\n// The sea is three fft-ocean cascades (`createFftOceanCascades`): a swell field, a field of waves\n// and a field of ripples, of incommensurate patch sizes and independent random numbers. The mesh\n// carries the first two; every pixel shades with all three, each faded out once a pixel covers\n// many of its texels (`fftOceanCascadesFadeRange`), and the slope variance of what is faded\n// out widens the glitter instead (`fftOceanCascadesLostVariance` of fft-ocean, then\n// `microfacetWaterFilteredRoughness` of microfacet-water), so the highlight widens with distance instead\n// of breaking into single pixels.\n\n        \n     \n\nconst _vgsl_c0c432bf__RO_PI: f32 = 3.141592653589793;\n\n// The per-frame uniform of the example, filled by `realistic-ocean.ts`.\n struct _vgsl_c0c432bf__RealisticOceanScene {\n  // Column-major projection * view, reversed z (near plane = 1, infinitely far = 0).\n  viewProjection: mat4x4f,\n  cameraPosition: vec3f,\n  // Seconds; drifts the clouds.\n  time: f32,\n  // Camera right * tan(horizontal half field of view).\n  rayRight: vec3f,\n  // Distance (metres) at which half of the water's light is replaced by the horizon haze.\n  hazeDistance: f32,\n  // Camera up * tan(vertical half field of view).\n  rayUp: vec3f,\n  // Base glitter roughness (perceptual, microfacet-water's), for the ripples no cascade carries.\n  roughness: f32,\n  rayForward: vec3f,\n  // Exposure at an illuminance of 1.\n  exposure: f32,\n  // Per-axis slope variance of each cascade (`fftOceanCascadesSlopeVariance` of the sea), for the lost roughness.\n  slopeVariance: vec3f,\n  // How far the exposure follows the illuminance (0 not at all, 1 fully).\n  adaptation: f32,\n  // Subsurface glow colour (linear, per unit sunlight) and its strength.\n  glow: vec4f,\n  // Colour of the bubbles under and around foam (linear, multiplies the ambient and sun), spare.\n  bubbles: vec4f,\n  // High thin clouds: cover 0..1, brightness, 1 to draw them in the visible sky too; a spare.\n  extra: vec4f,\n  // Weight of each cascade in the shading normal (1 = as simulated), and of the sideways push.\n  gain: vec4f,\n  // The micro octave: cos and sin of its rotation, its scale against the smallest field, its gain.\n  micro: vec4f,\n}\n\n// Exposure for the light of this frame: a camera exposes for the illuminance on the water,\n// E = sunLight * sin(elevation) + pi * ambient (the sky's), but only partly (E^-adaptation), as a\n// photographer leaves a sunset darker than noon.\n fn _vgsl_c0c432bf__realisticOceanExposure(scene: _vgsl_c0c432bf__RealisticOceanScene, sunDirection: vec3f, sunLight: vec3f, ambient: vec3f) -> f32 {\n  let rgb = sunLight * max(sunDirection.y, 0.0) + _vgsl_c0c432bf__RO_PI * ambient;\n  let illuminance = dot(rgb, vec3f(0.2126, 0.7152, 0.0722));\n  return scene.exposure * pow(max(illuminance, 1e-5), -scene.adaptation);\n}\n\n// --- Hash and value noise for the clouds (integer hash: identical on every GPU) ------------------\n\nfn _vgsl_c0c432bf__realisticOceanPcg2(v: vec2u) -> vec2u {\n  var q = v * 1664525u + 1013904223u;\n  q.x += q.y * 1664525u;\n  q.y += q.x * 1664525u;\n  q = q ^ (q >> vec2u(16u));\n  q.x += q.y * 1664525u;\n  q.y += q.x * 1664525u;\n  q = q ^ (q >> vec2u(16u));\n  return q;\n}\n\nfn _vgsl_c0c432bf__realisticOceanHash2(c: vec2f) -> vec2f {\n  return vec2f(_vgsl_c0c432bf__realisticOceanPcg2(bitcast<vec2u>(vec2i(c)))) * (1.0 / 4294967296.0);\n}\n\n// Value noise, 0..1.\n fn _vgsl_c0c432bf__realisticOceanNoise(p: vec2f) -> f32 {\n  let i = floor(p);\n  let f = p - i;\n  let u = f * f * (3.0 - 2.0 * f);\n  let a = _vgsl_c0c432bf__realisticOceanHash2(i).x;\n  let b = _vgsl_c0c432bf__realisticOceanHash2(i + vec2f(1.0, 0.0)).x;\n  let c = _vgsl_c0c432bf__realisticOceanHash2(i + vec2f(0.0, 1.0)).x;\n  let d = _vgsl_c0c432bf__realisticOceanHash2(i + vec2f(1.0, 1.0)).x;\n  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);\n}\n\n// --- Surface -------------------------------------------------------------------------------------\n\n \n\n// The small fields (waves, ripples, micro octave) are kept at full strength until a pixel covers\n// SMALL_FADE_START of their texels and gone at SMALL_FADE_END: a slow fade keeps the sun's\n// sparkle far out, where the glints average out over the pixel instead of being replaced early by\n// a smooth, wide highlight.\n\n\n\n// Shading normal and glitter roughness at rest position p for a pixel whose footprint on the water\n// is `area` metres (square root of its area) and `long` metres along its longer axis; `mean` is\n// sqrt(area * long). The waves are faded by `area`; the ripples, whose slopes are steepest, by\n// `mean`; both slowly (SMALL_FADE_START to SMALL_FADE_END texels). The swell is faded quickly, from\n// 2 to 6 of its texels of `mean` (its slopes are gentle), so it is drawn to about 400 m and gone by\n// 800 m from a 3 m eye, before the long axis of a grazing pixel undersamples it into streaks along\n// the horizon. Each cascade\n// is drawn with `gain_i * fade_i`, so its variance is gain_i^2 * slopeVariance_i and its weight in\n// `fftOceanCascadesLostVariance` the fade; the micro octave (the example's own, not a cascade) adds\n// its own lost part, gain^2 (1 - fade^2) times the smallest field's variance, before\n// `microfacetWaterFilteredRoughness` turns the sum into the glitter's roughness.\n \n\n// Light that enters a wave on its far side and leaves towards the eye through the thin upper part\n// (the green glow of a backlit crest). Not a paper's model: a translucency lobe in the spirit of\n// Barre-Brisebois and Bouchard (GDC 2011), taken on horizontal directions because a low sun's light\n// crosses the wave sideways: (eye looks towards the sun)^4, times how high the point is on the wave\n// (`height` metres above rest, full at `crest`), how sharp the crest is (`jacobian`) and how level\n// the eye's ray crosses it (the water it crosses is thin), times how much the face turns to the eye, fading\n// as the sun climbs (a high sun lights the body from above instead).\n \n\n// --- Sky -----------------------------------------------------------------------------------------\n\n// High thin clouds on a plane `CLOUD_HEIGHT` metres up, seen along `direction` (unit, from the eye).\n// Returns (in-scattered light, transmittance) for a sky colour `behind`: colour = behind * t + light.\nconst _vgsl_c0c432bf__CLOUD_HEIGHT: f32 = 7000.0;\n\n// `blur` is the angle (radians) one sample stands for: the pixel's for the sky, wider for a\n// reflection whose normal wobbles. Octaves finer than that footprint on the cloud plane are\n// replaced by their mean, so streaks near the horizon do not alias into single pixels.\n fn _vgsl_c0c432bf__realisticOceanCloudDensity(scene: _vgsl_c0c432bf__RealisticOceanScene, direction: vec3f, blur: f32) -> f32 {\n  if (direction.y <= 0.004) { return 0.0; }\n  let at = direction.xz * (_vgsl_c0c432bf__CLOUD_HEIGHT / direction.y) + vec2f(scene.time * 6.0, scene.time * 2.0);\n  // Metres of cloud plane one sample covers (stretched by 1 / y at grazing).\n  let footprint = blur * _vgsl_c0c432bf__CLOUD_HEIGHT / (direction.y * direction.y);\n  // Streaks: stretched along one axis, warped by a slower noise.\n  let c = vec2f(0.8, 0.6);\n  let r = vec2f(c.x * at.x - c.y * at.y, c.y * at.x + c.x * at.y);\n  var q = r * vec2f(1.0 / 9000.0, 1.0 / 2200.0);\n  q += 0.9 * vec2f(_vgsl_c0c432bf__realisticOceanNoise(q * 0.7 + 3.0), _vgsl_c0c432bf__realisticOceanNoise(q * 0.7 + 11.0));\n  var sum = 0.0;\n  var amp = 0.5;\n  var f = q;\n  var scale = footprint / 2200.0;\n  for (var i = 0; i < 5; i++) {\n    let keep = 1.0 - smoothstep(0.25, 0.8, scale);\n    sum += amp * mix(0.5, _vgsl_c0c432bf__realisticOceanNoise(f), keep);\n    f = f * vec2f(2.03, 2.31) + vec2f(1.7, 9.2);\n    scale *= 2.31;\n    amp *= 0.5;\n  }\n  let cover = scene.extra.x;\n  let d = smoothstep(1.0 - cover, 1.0 - cover + 0.35, sum);\n  // Far clouds sink into the haze.\n  return d * smoothstep(0.004, 0.09, direction.y);\n}\n\n fn _vgsl_c0c432bf__realisticOceanClouds(scene: _vgsl_c0c432bf__RealisticOceanScene, direction: vec3f, blur: f32, sunDirection: vec3f,\n  sunLight: vec3f, ambient: vec3f, behind: vec3f) -> vec3f {\n  let d = _vgsl_c0c432bf__realisticOceanCloudDensity(scene, direction, blur);\n  if (d <= 0.0) { return behind; }\n  let cosTheta = dot(direction, sunDirection);\n  // Henyey-Greenstein mixture: strong forward scattering near the sun, a little everywhere else.\n  let g = 0.75;\n  let hg = (1.0 - g * g) / (4.0 * _vgsl_c0c432bf__RO_PI * pow(1.0 + g * g - 2.0 * g * cosTheta, 1.5));\n  let phase = 0.7 * hg + 0.3 / (4.0 * _vgsl_c0c432bf__RO_PI);\n  let opacity = 0.6 * d;\n  let light = sunLight * (phase * 2.2 * scene.extra.y) + ambient * 1.6;\n  return behind * (1.0 - opacity) + light * opacity;\n}\n\n// --- Picture -------------------------------------------------------------------------------------\n\n// S. Hill's fit of the ACES RRT + ODT (2016), on exposed linear sRGB radiance; 0..1 out.\n \n\n// Linear 0..1 to the sRGB transfer curve, for outputs whose format does not encode on write.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\fft-ocean\\fft-ocean.wgsl\n// FFT ocean sampling, after J. Tessendorf, \"Simulating Ocean Water\", SIGGRAPH course notes\n// 2001/2004 (https://jtessen.people.clemson.edu/reports/papers_files/coursenotes2004.pdf).\n// Extracted from the surface shader of apps/docs/registry/examples/fft-ocean-surface. Pure primitive module:\n// functions only; the entry shader declares the field texture, the sampler and the uniforms.\n//\n// `field` is the primitive's 256 x 256 rgba16float texture: xyz = unscaled displacement (X, Y, Z) of the\n// patch, texel (x, z) = cell (x, z) of the field. `samp` must filter linearly and repeat in both\n// directions; the patch tiles. A rest position p = (x, z) in metres maps to uv = p / patchSize, so\n// the centre of texel (i, j) lies at p = ((i + 0.5), (j + 0.5)) * patchSize / 256, and p = (0, 0)\n// falls on the corner shared by texels 255 and 0 (bilinear mean of the four).\n//\n// Scaled displacement: (-X * choppyScale, Y * heightScale, -Z * choppyScale); the displaced point\n// is (p.x, 0, p.y) + scaled displacement. The minus signs make a positive choppyScale pull points\n// towards the crests (sharp crests, wide troughs), as in Tessendorf's choppy waves; with +X, +Z\n// the field of the copied passes spreads the crests and pinches the troughs instead.\n//\n// Normal and foam, from finite differences one texel (d = patchSize / 256 metres) apart, with\n// C = scaled(p), Dx = scaled(p + (d, 0)), Dz = scaled(p + (0, d)):\n//   tangentX = (d, 0, 0) + (Dx - C),  tangentZ = (0, 0, d) + (Dz - C)\n//   normal   = normalize(cross(tangentZ, tangentX)), flipped to point up (y >= 0)\n//   foam     = (1 + dDx/dx) (1 + dDz/dz) - (dDx/dz) (dDz/dx), with dDa/db = (Db - C).a / d\n// `foam` is the Jacobian determinant of the horizontal map, unclamped: 1 on a flat sea, below 1\n// where the choppy displacement compresses the surface (on the crests, for choppyScale > 0), at\n// or below 0 where it folds over. The experience picks the threshold (the example blends foam in\n// from 0.5 down to 0.175).\n\n\n// Footprint, in texels of a field, at which `fftOceanCascadesFade` starts to fade it and at which it is gone.\n\n\n\n// Fill with `fftOceanSurfaceUniform(ocean, scale)` from fft-ocean.ts.\n \n\n \n\n\n\n// Scaled displacement at the rest position `p` (metres, xz plane).\n \n\n// Displaced position, normal and foam factor at the rest position `p` (metres, xz plane).\n \n\n// --- Cascades -----------------------------------------------------------------------------------\n// Three fields of different patch sizes (largest first), each carrying its own band of wave\n// numbers (`createFftOceanCascades` in fft-ocean.ts), added together. Field i is sampled at\n// uv = p / patchSizes[i] with the same signs as `fftOceanDisplacement`. All three patch sizes must\n// be positive, also for a cascade whose weight is 0 (0 times a NaN sample is NaN).\n//\n// Normal and foam: each cascade's derivatives come from forward differences one of its own texels\n// apart, d_i = patchSizes[i] / 256, and the derivatives are added:\n//   tangentX = (1, 0, 0) + sum_i w_i (D_i(p + (d_i, 0)) - D_i(p)) / d_i\n//   tangentZ = (0, 0, 1) + sum_i w_i (D_i(p + (0, d_i)) - D_i(p)) / d_i\n//   normal   = normalize(cross(tangentZ, tangentX)), flipped to y >= 0\n//   foam     = tangentX.x * tangentZ.z - tangentX.z * tangentZ.x\n// With weights (1, 0, 0) this is `fftOceanSample` of field 0 divided through by d_0 (same normal\n// and foam up to rounding). 9 texture samples per call, all `textureSampleLevel(..., 0.0)`, so the\n// functions also run in a vertex shader.\n\n// Fill with `fftOceanCascadesUniform(sea, { height, choppy, weights })` from fft-ocean.ts.\n \n\n\n\n// Sum of the scaled displacements at the rest position `p` (metres, xz plane), weighted by\n// `sea.weights`.\n \n\n// One cascade's contribution: weighted displacement at p and its weighted forward-difference\n// derivatives along x and z (per metre), from three samples.\n\n\n\n\n// Displaced position, normal and foam at the rest position `p` (metres, xz plane), from the three\n// fields weighted by the `weights` argument; `sea.weights` is not used here, so a fragment shader\n// can shade with other weights (for instance faded by `fftOceanCascadesFade`) than the vertex\n// shader displaces with.\n \n\n// Weight factor per cascade for a pixel (or mesh cell) that covers `footprint` metres of water,\n// measured in texels of the field (patchSizes[i] / 256): 1 while it covers less than `start`\n// texels, 0 from `end` texels, smoothstep between (start < end). Multiply the weights by it to drop\n// fields too fine to be resolved. Use it for the two small fields only: field 0 holds waves up to\n// 265 m, and dropping it whole once a pixel covers `end` of its texels (1 m each) flattens the swell\n// far from the camera, so leave its weight alone: `vec3f(1.0, fade.yz)`.\n \n\n// `fftOceanCascadesFadeRange` from 4 to 32 texels: a field is drawn in full while a pixel covers up\n// to 4 of its texels and is gone at 32. A short fade (1 to 3) removes the glitter's fine structure\n// early; a slow one keeps it and lets the noise it makes average out over the pixel.\n \n\n// Mean per-axis slope variance the shader no longer draws, given each field's variance\n// and the fraction of full strength it is drawn at.\n//   lost = sum_i variance[i] * (1 - clamp(weights[i], 0, 1)^2)\n// `variance` is `fftOceanCascadesSlopeVariance(sea, { height })` from fft-ocean.ts: half the total\n// slope variance E[(dY/dx)^2 + (dY/dz)^2] / 2 of each field's scaled height (times gain^2 when a\n// field is drawn with an extra gain). `weights` is the fade of each field, 0..1, the factor its\n// normals are drawn at (the `weights` argument of `fftOceanCascadesSample`), not `sea.weights`: a\n// field drawn at fraction w keeps w^2 of its slope variance, the rest is lost (independent scales\n// add their slope variances, Olano and Baker, \"LEAN Mapping\", 2010). Weights outside 0..1 are\n// clamped, so the result is never negative for variance >= 0. Feed the result to\n// `microfacetWaterFilteredRoughness` of microfacet-water.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\microfacet-water\\microfacet-water.wgsl\n// Colour of deep open water at one point of its surface. Pure primitive module: structs and functions\n// only; the entry shader declares the uniform, typed with `MicrofacetWater`, and builds an\n// `MicrofacetWaterLight` per pixel.\n//\n// Conventions: y up, world space, unit vectors. `normal` points out of the water, `view` from the\n// surface point towards the eye, `sunDirection` from the surface towards the sun. Radiance in,\n// radiance out, linear, same scale as the inputs; no tone mapping, no exposure.\n//\n// Terms, with N = normal, V = view, L = sunDirection, H = normalize(V + L), a = roughness^2\n// (Burley 2012 remapping), nv = max(dot(N, V), 1e-4), nl, nh, vh saturated dot products:\n// Fresnel, D and Vis are the functions of ggx-microfacet-brdf (imported below).\n//   Fresnel     F(c) = f0 + (1 - f0)(1 - c)^5                                  (Schlick 1994)\n//   GGX         D = a^2 / (pi (nh^2 (a^2 - 1) + 1)^2)                         (Walter et al. 2007)\n//   Visibility  Vis = 0.5 / (nl sqrt(nv^2 (1 - a^2) + a^2) + nv sqrt(nl^2 (1 - a^2) + a^2))\n//               (Heitz 2014 height-correlated G2 / (4 nl nv))\n//   specular    = sunLight * D * Vis * F(vh) * nl\n//   reflected   = F(nv) * skyReflection + specular\n//   body        = scatterColor * (skyAmbient + sunLight * nl / pi)\n//   crest       = scatterColor * sunLight * crestStrength * saturate(height / crestHeight)\n//                 * saturate(dot(V, -L))^4 * (0.5 - 0.5 dot(N, L))^2\n//   water       = reflected + (1 - F(nv)) * (body + crest)\n//   colour      = mix(water, foamColor * (skyAmbient + sunLight * nl / pi), saturate(foam))\n// The body and crest terms are this item's own approximation, not a paper's.\n\n \n  \n  \n  \n  \n  \n\n\n\n \n\n \n\n \n\n \n\n \n\n// Roughness that includes waves too small to draw.\n// `lostVariance` is a mean per-axis slope variance.\n// GGX's alpha = roughness^2, and alpha^2 grows by the total (two-axis) slope variance of the waves\n// no longer drawn (Tokuyoshi and Kaplanyan, \"Improved Geometric Specular Antialiasing\", 2019,\n// without their cap):\n//   result = min((roughness^4 + 2 * max(lostVariance, 0))^(1/4), max(roughness, 1))\n// Never below `roughness`; at most 1, unless `roughness` is already above 1, which is returned\n// unchanged. Two square roots instead of pow (pow is undefined for a negative base). With nothing\n// lost (lostVariance <= 0) `roughness` itself is returned: sqrt(sqrt(r^4)) can be one f32 step away\n// from r, which would make a shader that passes 0 differ, after rounding, from one that does not\n// call this. Pass the result as `roughness` of a copy of the uniform:\n// `var s = shading; s.roughness = filtered;`.\n \n\n \n\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\ggx-microfacet-brdf\\ggx-microfacet-brdf.wgsl\n// The terms of a GGX microfacet BRDF. Pure primitive module: functions only, no uniforms, no bindings,\n// no entry points.\n//\n// Conventions: unit vectors (normalise after interpolation); `view` and `light` point away from the\n// surface; H = normalize(V + L); nv, nl, nh, vh, lh are dot products. `alpha` is the GGX width,\n// alpha = roughness^2 (Burley 2012) for a perceptual roughness in 0..1 (`ggxAlphaFromRoughness`). Every\n// function takes alpha except `ggxBurleyDiffuse`, which takes the perceptual roughness as Burley does.\n// Keep alpha above about 0.002: below it D overflows f32 at the peak. Local (tangent-space) vectors\n// are (tangent, bitangent, normal).\n//\n//   D(h)      = alpha^2 / (pi ((1 - nh^2) + nh^2 alpha^2)^2), 0 when N.H <= 0       (Walter et al. 2007)\n//   Vis       = G2 / (4 nl nv) = 0.5 / (nl sqrt(nv^2 (1 - a^2) + a^2) + nv sqrt(nl^2 (1 - a^2) + a^2))\n//                                                     (height-correlated Smith, Heitz 2014)\n//   G1(v)     = 2 nv / (nv + sqrt(a^2 + (1 - a^2) nv^2))                         (Heitz 2014)\n//   F(c)      = f0 + (1 - f0) (1 - sat(c))^5                                   (Schlick 1994)\n//   diffuse   = (1 / pi) (1 + (F90 - 1)(1 - nl)^5)(1 + (F90 - 1)(1 - nv)^5), F90 = 0.5 + 2 r lh^2  (Burley 2012)\n//   specular  = D Vis F(vh), nv = max(N.V, 1e-4); 0 when N.L <= 0 or V = -L\n//   D_aniso   = 1 / (pi ax ay ((hx/ax)^2 + (hy/ay)^2 + hz^2)^2), 0 when hz <= 0\n//   Vis_aniso = 0.5 / (lz sqrt((ax vx)^2 + (ay vy)^2 + vz^2) + vz sqrt((ax lx)^2 + (ay ly)^2 + lz^2))\n//   specular_aniso = D_aniso Vis_aniso F(vh), vz = max(vz, 1e-4); 0 when lz <= 0 or V = -L\n//\n// A BRDF times nl times the light gives the reflected radiance:\n//   radiance = (albedo * ggxBurleyDiffuse(...) + ggxSpecular(...)) * nl * lightColor\n\n\n\n// The GGX alpha of a perceptual roughness (Burley 2012).\n \n\n// GGX normal distribution D of the microfacet normal `halfVector` around `normal`.\n// 1 - nh^2 is taken as |N x H|^2, which keeps its precision in f32 at the peak where 1 - nh^2 cancels.\n// A half vector at or below the surface (N.H <= 0) gives 0, as in the paper (its positive\n// characteristic function).\n \n\n// Height-correlated Smith visibility G2 / (4 nl nv). Pass nv clamped above 0 (as `ggxSpecular` does).\n \n\n// Smith masking G1 of one direction at cosine `nv` (the visible fraction of the microfacets).\n \n\n// Schlick's Fresnel for one reflectance at normal incidence; the cosine is clamped to 0..1.\n \n\n// Schlick's Fresnel for a colour f0 (a metal's reflectance).\n \n\n// Burley's diffuse factor: multiply by the albedo. `roughness` is perceptual, not alpha.\n \n\n// The specular BRDF D Vis F(vh) for a colour f0: multiply by nl and the light. 0 when the light is\n// below the surface (N.L <= 0) or straight behind the view (V = -L).\n \n\n// Anisotropic GGX D for a microfacet normal in the local frame; alpha = (along tangent, along bitangent).\n \n\n// Anisotropic height-correlated Smith visibility, view and light in the local frame, both with z > 0\n// (clamp z above 0 first, as `ggxSpecular` does with nv: at z = 0 for both it divides by zero).\n \n\n// The anisotropic specular BRDF D Vis F(vh) for a colour f0, view and light in the local frame\n// (tangent, bitangent, normal): multiply by light.z and the light. 0 when the light is below the\n// surface (z <= 0) or straight behind the view; view.z is clamped to 1e-4 like nv in `ggxSpecular`.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\sky-view-lut\\sky-view-lut.wgsl\n// Physically based clear sky: S. Hillaire, \"A Scalable and Production Ready Sky and Atmosphere\n// Rendering Technique\", EGSR 2020. Extracted from apps/docs/registry/examples/atmosphere/ (MIT), reduced to\n// the transmittance, multi-scattering and sky-view tables.\n//\n// Pure module: no bindings, no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up; the observer stands at (0, observerHeight, 0). Directions are unit\n// vectors; `direction` points from the observer out into the sky and `sunDirection` towards the sun.\n// Radiance is relative to `sunIlluminance`; every output is linear.\n\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_PI: f32 = 3.14159265358979;\n// Samples of the planet-shadow test start this far (km) above the sample point.\n \n \n const _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_WIDTH: f32 = 192.0;\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_HEIGHT: f32 = 108.0;\n\n// 128 bytes, eight rows of vec3f + f32. The caller's uniform; `skyViewLutUniform(sky)` fills it.\n struct _vgsl_1d0ab8be__SkyViewLut {\n  rayleighScattering: vec3f, rayleighScaleHeight: f32,\n  mieScattering: vec3f, mieScaleHeight: f32,\n  mieAbsorption: vec3f, mieG: f32,\n  ozoneAbsorption: vec3f, ozoneCenter: f32,\n  groundAlbedo: vec3f, ozoneWidth: f32,\n  sunIlluminance: vec3f, groundRadius: f32,\n  sunDirection: vec3f, atmosphereRadius: f32,\n  // Km from the planet centre: groundRadius + altitude / 1000.\n  observerHeight: f32, sunAngularRadius: f32, _pad0: f32, _pad1: f32,\n}\n\n// Scattering and extinction coefficients (per km) at one point.\n \n// Result of one integration along a ray: in-scattered luminance, transmittance to the ray's end, and\n// the fraction of light scattered once (the ratio of the multiple-scattering series).\n \n \n \n\n// ---------------------------------------------------------------------------------------------\n// What an experience calls.\n\n// Radiance of the sky seen along unit world `direction`, without the sun disc. Below the horizon\n// only the air between the observer and the ground: cover it, or clamp direction.y to 0 first.\n fn _vgsl_1d0ab8be__skyViewLutLuminance(sky: _vgsl_1d0ab8be__SkyViewLut, skyView: texture_2d<f32>, samp: sampler, direction: vec3f) -> vec3f {\n  let hitsGround = _vgsl_1d0ab8be__skyViewLutRaySphereRadial(sky.observerHeight, direction.y, sky.groundRadius) >= 0.0;\n  let lightViewCos = _vgsl_1d0ab8be__skyViewLutHorizontalCos(direction, sky.sunDirection);\n  let uv = _vgsl_1d0ab8be__skyViewLutSkyViewUv(sky, sky.observerHeight, direction.y, lightViewCos, hitsGround);\n  return textureSampleLevel(skyView, samp, uv, 0.0).rgb;\n}\n\n// Radiance of the sun disc along `direction`: sunIlluminance * T / solidAngle inside the disc,\n// smoothed over the outer 10% of its radius, 0 outside and 0 below the horizon. Not clamped.\n fn _vgsl_1d0ab8be__skyViewLutSunDisc(sky: _vgsl_1d0ab8be__SkyViewLut, transmittance: texture_2d<f32>, samp: sampler, direction: vec3f) -> vec3f {\n  if (_vgsl_1d0ab8be__skyViewLutRaySphereRadial(sky.observerHeight, direction.y, sky.groundRadius) >= 0.0) { return vec3f(0.0); }\n  let a = sky.sunAngularRadius;\n  let edge = smoothstep(cos(a), cos(0.9 * a), dot(direction, sky.sunDirection));\n  // 2 pi (1 - cos a), written as 4 pi sin^2(a / 2): 1 - cos a loses most of its f32 digits.\n  let halfSin = sin(0.5 * a);\n  let solidAngle = 4.0 * _vgsl_1d0ab8be__SKY_VIEW_LUT_PI * halfSin * halfSin;\n  let t = _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, samp, sky.observerHeight, direction.y);\n  return sky.sunIlluminance * t * (edge / solidAngle);\n}\n\n// Sunlight reaching the observer, per unit area facing the sun. Fades out as the disc sets: half\n// when its centre is on the horizon, 0 once the whole disc is below it.\n fn _vgsl_1d0ab8be__skyViewLutSunLight(sky: _vgsl_1d0ab8be__SkyViewLut, transmittance: texture_2d<f32>, samp: sampler) -> vec3f {\n  let r0 = sky.observerHeight;\n  let rg = sky.groundRadius;\n  // Cosine of the horizon's zenith angle.\n  let muH = -sqrt(max(0.0, (r0 - rg) * (r0 + rg))) / r0;\n  let a = sky.sunAngularRadius;\n  let visible = smoothstep(muH - a, muH + a, sky.sunDirection.y);\n  let t = _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, samp, r0, max(sky.sunDirection.y, muH));\n  return sky.sunIlluminance * t * visible;\n}\n\n// Mean sky radiance of five directions (the zenith and four 30 degrees above the horizon, every\n// 90 degrees of azimuth from the sun's): the sky irradiance on a horizontal surface over pi, without\n// the sun. Five lookups: call it per vertex or once per frame.\n fn _vgsl_1d0ab8be__skyViewLutAmbient(sky: _vgsl_1d0ab8be__SkyViewLut, skyView: texture_2d<f32>, samp: sampler) -> vec3f {\n  let horizontal = vec2f(sky.sunDirection.x, sky.sunDirection.z);\n  let lengthSquared = dot(horizontal, horizontal);\n  var forward = vec2f(1.0, 0.0);\n  if (lengthSquared >= 1e-12) { forward = horizontal / sqrt(lengthSquared); }\n  let side = vec2f(-forward.y, forward.x);\n  let c = 0.8660254037844386; // cos 30 degrees\n  let s = 0.5;                // sin 30 degrees\n  var sum = _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(0.0, 1.0, 0.0));\n  sum += _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(c * forward.x, s, c * forward.y));\n  sum += _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(c * side.x, s, c * side.y));\n  sum += _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(-c * forward.x, s, -c * forward.y));\n  sum += _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(-c * side.x, s, -c * side.y));\n  return sum * 0.2;\n}\n\n// NOT physical: an artistic fade of a distant surface into the sky just above the horizon, so a sea\n// does not end in a hard line. `direction` points from the eye to the surface point (unit);\n// `halfDistance` is the distance in metres at which half of `surface` has been replaced: the sky\n// takes 1 - 2^(-distance / halfDistance) of the result. Returns `surface` unchanged when\n// `distance <= 0` or `halfDistance <= 0`. A `direction` with no horizontal part (length under 1e-6)\n// fades towards the sun's azimuth, as skyViewLutLuminance reads such a direction (+x when the sun\n// has none either). Aerial perspective is not this: see the README.\n \n\n// ---------------------------------------------------------------------------------------------\n// What the passes use.\n\n// Cosine between the horizontal parts of `a` and `b`; 1 when either has (almost) none.\n fn _vgsl_1d0ab8be__skyViewLutHorizontalCos(a: vec3f, b: vec3f) -> f32 {\n  let ha = vec2f(a.x, a.z);\n  let hb = vec2f(b.x, b.z);\n  let la = dot(ha, ha);\n  let lb = dot(hb, hb);\n  if (la < 1e-12 || lb < 1e-12) { return 1.0; }\n  return clamp(dot(ha, hb) / sqrt(la * lb), -1.0, 1.0);\n}\n\n// Nearest non-negative distance along unit `dir` from `origin` to the sphere of `radius` centred at\n// the origin, or -1 when the ray misses it. Written to keep its digits in f32: c = (r - R)(r + R)\n// instead of r^2 - R^2 (both about 4e7 here), and the near root as c / q instead of -b - sqrt(...).\n \n\n// The same distance for a ray from a point at radius `r` km on the y axis (the observer), with\n// `cosZenith` = dir.y. `r` is passed instead of taken as length(origin): near the planet's radius,\n// length(vec3f(0, r, 0)) can come back one f32 step (0.49 m) off at about a quarter of heights, which\n// moves a ground hit seen from a few metres up by 15 to 35%.\n fn _vgsl_1d0ab8be__skyViewLutRaySphereRadial(r: f32, cosZenith: f32, radius: f32) -> f32 {\n  let b = r * cosZenith;\n  let c = (r - radius) * (r + radius);\n  let delta = b * b - c;\n  if (delta < 0.0) { return -1.0; }\n  let root = sqrt(delta);\n  let q = -(b + select(-root, root, b >= 0.0));\n  if (q == 0.0) { return 0.0; }\n  let sol0 = q;\n  let sol1 = c / q;\n  if (sol0 < 0.0 && sol1 < 0.0) { return -1.0; }\n  if (sol0 < 0.0) { return max(0.0, sol1); }\n  if (sol1 < 0.0) { return max(0.0, sol0); }\n  return max(0.0, min(sol0, sol1));\n}\n\n \n\n// cosTheta = dot(dir, sunDir): 1 looking straight at the sun.\n \n\n// Cornette-Shanks; forward scattering peaks at cosTheta = 1.\n \n\n// Unit coordinate in [0, 1] to a coordinate that lands on the first and last texel centres.\n fn _vgsl_1d0ab8be__skyViewLutToSubUv(u: f32, resolution: f32) -> f32 { return (u + 0.5 / resolution) * (resolution / (resolution + 1.0)); }\n \n\n// Bruneton's parametrisation: u = distance to the top boundary, v = height. Used as is (no\n// half-texel correction); u = 1 is the ray that grazes the ground.\n fn _vgsl_1d0ab8be__skyViewLutTransmittanceUv(sky: _vgsl_1d0ab8be__SkyViewLut, viewHeight: f32, viewZenithCos: f32) -> vec2f {\n  let rg = sky.groundRadius;\n  let rt = sky.atmosphereRadius;\n  let h = sqrt(max(0.0, (rt - rg) * (rt + rg)));\n  let rho = sqrt(max(0.0, (viewHeight - rg) * (viewHeight + rg)));\n  let discriminant = viewHeight * viewHeight * (viewZenithCos * viewZenithCos - 1.0) + rt * rt;\n  let d = max(0.0, -viewHeight * viewZenithCos + sqrt(max(0.0, discriminant)));\n  let dMin = rt - viewHeight;\n  let dMax = rho + h;\n  return vec2f((d - dMin) / (dMax - dMin), rho / h);\n}\n\n// Inverse of skyViewLutTransmittanceUv, for the texel at `uv`.\n \n\n// Transmittance from height `viewHeight` (km from the centre) to the top of the atmosphere along\n// the direction with zenith cosine `viewZenithCos`. Below the horizon it clamps to the grazing ray.\n fn _vgsl_1d0ab8be__skyViewLutTransmittance(sky: _vgsl_1d0ab8be__SkyViewLut, transmittance: texture_2d<f32>, samp: sampler, viewHeight: f32, viewZenithCos: f32) -> vec3f {\n  return textureSampleLevel(transmittance, samp, _vgsl_1d0ab8be__skyViewLutTransmittanceUv(sky, viewHeight, viewZenithCos), 0.0).rgb;\n}\n\n// Psi(r, muS): multiple-scattering luminance for a unit sun. The published mapping (saturate then\n// sub-uv), which is not the exact inverse of the table's texel mapping; kept on purpose.\n \n\n// Sky-view table lookup: latitude folded at the horizon (v = 0.5) so the horizon keeps most texels;\n// u = 0 towards the sun's azimuth, u = 1 away from it.\n fn _vgsl_1d0ab8be__skyViewLutSkyViewUv(sky: _vgsl_1d0ab8be__SkyViewLut, viewHeight: f32, viewZenithCos: f32, lightViewCos: f32, hitsGround: bool) -> vec2f {\n  let rg = sky.groundRadius;\n  let vHorizon = sqrt(max(0.0, (viewHeight - rg) * (viewHeight + rg)));\n  let beta = acos(clamp(vHorizon / viewHeight, -1.0, 1.0));\n  let zenithHorizon = _vgsl_1d0ab8be__SKY_VIEW_LUT_PI - beta;\n  let viewZenith = acos(clamp(viewZenithCos, -1.0, 1.0));\n  var v = 0.0;\n  if (!hitsGround) {\n    v = 0.5 * (1.0 - sqrt(saturate(1.0 - viewZenith / zenithHorizon)));\n  } else {\n    v = 0.5 + 0.5 * sqrt(saturate((viewZenith - zenithHorizon) / beta));\n  }\n  let u = sqrt(saturate(0.5 - 0.5 * lightViewCos));\n  return vec2f(_vgsl_1d0ab8be__skyViewLutToSubUv(u, _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_WIDTH), _vgsl_1d0ab8be__skyViewLutToSubUv(v, _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_HEIGHT));\n}\n\n// Inverse of skyViewLutSkyViewUv, for the texel at `uv`.\n \n\n// One pass of Hillaire's integrator along the ray from `origin` (km) in unit `dir` to the nearest of\n// the ground and the top of the atmosphere. `phases`: Rayleigh + Mie phases, else isotropic.\n// `ground`: add the sunlit ground where the ray ends on it. `multi`: add the multi-scatter term read\n// from `multiScatter` (any texture may be passed when false). Scales with sky.sunIlluminance.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\raymarched-cloud-layer\\raymarched-cloud-layer.wgsl\n// Volumetric cumulus/stratus clouds between 1.6 and 4.2 km, lit by sky-view-lut's sun and sky.\n// A. Schneider and N. Vos, \"The Real-Time Volumetric Cloudscapes of Horizon: Zero Dawn\" (SIGGRAPH\n// 2015) for the noise, weather, height gradient, coverage remap and erosion; M. Wrenninge, \"Oz: The\n// Great and Volumetric\" (SIGGRAPH 2013) for the multiple-scattering octaves; S. Hillaire (SIGGRAPH\n// 2016) section 5.6.3 for the energy-conserving step. Extracted from apps/docs/registry/examples/atmosphere/\n// (MIT): noise-common.wgsl, clouds-common.wgsl and clouds-march.wgsl, renamed with the prefix.\n//\n// Pure module: no resources and no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up. Directions are unit vectors; `dir` points from the eye outwards and\n// `sunDirection` towards the sun. Radiance is relative to the sky's sunIlluminance, linear.\n \n     \n  \n\n// 64 bytes; same field order as the example's `Clouds`, with `shadows` and `pad1` replaced by\n// `offsetX` and `offsetZ` (the camera's horizontal position, km, a lookup offset). Km.\n \n\n// 80 bytes; the march pass's uniform. origin in km, planet-centric; size of the view target.\n \n\n// Entry/exit of the cloud shell along a ray (km). `valid` is false when the ray misses the shell\n// or hits the planet; `end` is already capped at start + 70 km.\n \n\n// Step budget from horizon to zenith rays (the example's fast mode, never doubled here).\n\n\n\n// Densities below this are treated as the cloud surface and marched with half steps.\n\n\n\n// Extinction per unit density, 1/km (cumulus, ~0.03/m).\n\n\n\n\n// Multiple-scattering octaves (Wrenninge): per-octave scattering, extinction and phase-eccentricity\n// multipliers. Scattering 0.5: thick bases darken with the column above them.\n\n\n\n\n// Mean of the detail fbm over the noise volume (measured 0.494): what the erosion applies where its\n// pattern has faded out.\n\n\n// Samples of the planet-shadow test start this far (km) above the sample point.\n\n// Largest finite half float.\n\n\n// ---------------------------------------------------------------------------------------------\n// What a caller uses.\n\n// The cloud texel for a full-resolution pixel: uv = fragCoord.xy / outputSize, with the item's\n// linear clamp sampler (bilinear upsample).\n fn _vgsl_832ad506__raymarchedCloudLayerSample(view: texture_2d<f32>, samp: sampler, uv: vec2f) -> vec4f {\n  return textureSampleLevel(view, samp, uv, 0.0);\n}\n\n// What is behind the clouds (the sky, the sun disc) seen through them: rgb is premultiplied.\n fn _vgsl_832ad506__raymarchedCloudLayerOver(cloud: vec4f, behind: vec3f) -> vec3f {\n  return behind * cloud.a + cloud.rgb;\n}\n\n// Factor for a sun disc behind the clouds: 0 where the march stopped at its 1% transmittance cut-off,\n// so the disc (about 14000 times sunIlluminance) cannot show through thick cloud.\n fn _vgsl_832ad506__raymarchedCloudLayerDiscVisibility(cloud: vec4f) -> f32 {\n  return saturate((cloud.a - 0.01) / 0.99);\n}\n\n// ---------------------------------------------------------------------------------------------\n// Tileable 3D noise for the cloud textures. Every function wraps its lattice at `period`, so a\n// texture filled over [0, 1) with an integer frequency repeats seamlessly.\n\n \n\n \n\n// Tileable gradient noise in roughly [-1, 1].\n \n\n// Tileable cellular noise: distance to the nearest feature point, in [0, ~1].\n \n\n \n\n \n\n// ---------------------------------------------------------------------------------------------\n// Weather and density.\n\n \n\n// Weather texel at tangent-plane `xz` (km, the offset already added). The seed walks the tileable\n// map; the wind moves the lookup towards +x/+z, so the field drifts towards -x/-z.\n \n\n// Cumulus grows tall, stratus stays flat; both vanish at the layer bounds. A long taper raises the\n// iso-surface threshold with height, so the 3D noise decides where each column's top sits.\n \n\n// Cloud density in [0, layer.density]. `position` is planet-centric (km); its xz plus the layer's\n// offset is the tangent-plane coordinate. `cheap` skips the erosion detail (light marches).\n// `viewDistance` from the camera drives the detail LOD rings (coarse to 4x, curl to 2x, fine to 1x\n// detailLodDistance); past a ring the erosion continues at its mean.\n \n\n// ---------------------------------------------------------------------------------------------\n// Range along a ray.\n\n// Both intersections with a sphere at the origin: (near, far), or (-1, -1) when missed. Written as\n// the example (r^2 - R^2 in f32): about 0.3 m lost at the zenith, 14 m at the horizon.\n\n\n// Entry/exit of the cloud shell for a camera below, inside or above it; invalid when the ray hits\n// the planet. `end` is capped at start + 70 km.\n \n\n// ---------------------------------------------------------------------------------------------\n// Phase, multiple scattering, light.\n\n \n\n\n\n// Per-octave phase times scattering weight. Depends only on the ray/sun angle: built once per ray.\n \n\n// Sum of attenuated scattering octaves; octave k sees exp(-od / 2^k): one exp for the last octave,\n// then squaring going down.\n \n\n// Optical depth towards the sun (already times the extinction) with doubling steps (20 m to 640 m).\n// The three nearest samples use the full, eroded density and are jittered by `noise`; the far ones\n// skip erosion and are weighted 0.75.\n \n\n// pcg2d (Jarzynski & Olano 2020).\n\n\n// March offset per view texel in [0, 1): white noise across texels, static over time (the example's\n// marchNoise at frame 0).\n \n\n// ---------------------------------------------------------------------------------------------\n// The march.\n\n// Premultiplied in-scattered radiance (rgb) and transmittance (a) of the cloud layer along the ray\n// from `origin` (km, planet-centric) in unit `dir`; (0, 0, 0, 1) when empty. `noise` in [0, 1)\n// offsets the first sample. The sky's sun, illuminance and tables light the clouds.\n \n",
	reflection: /* @__PURE__ */ t([
		1,
		[
			[
				"bindings",
				"entryPoints",
				"overrides",
				"featuresRequired",
				"aliases",
				"structs",
				"hostShareableLayouts"
			],
			[
				"group",
				"binding",
				"name",
				"mangledName",
				"type",
				"kind",
				"addressSpace",
				"struct",
				"layout",
				"bindingLayout"
			],
			[
				"kind",
				"name",
				"mangledName"
			],
			[
				"name",
				"mangledName",
				"members"
			],
			["name", "type"],
			[
				"kind",
				"columns",
				"rows",
				"element"
			],
			["kind", "name"],
			[
				"kind",
				"width",
				"element"
			],
			[
				"name",
				"mangledName",
				"layoutMode",
				"type",
				"align",
				"size",
				"members"
			],
			["kind", "buffer"],
			[
				"type",
				"hasDynamicOffset",
				"minBindingSize"
			],
			[
				"group",
				"binding",
				"name",
				"mangledName",
				"type",
				"kind",
				"bindingLayout"
			],
			[
				"kind",
				"textureKind",
				"dimension",
				"sampleType"
			],
			["kind", "texture"],
			[
				"sampleType",
				"viewDimension",
				"multisampled"
			],
			["kind", "comparison"],
			["kind", "sampler"],
			["type"]
		],
		[
			[
				2,
				"identifier",
				"_vgsl_c0c432bf__RealisticOceanScene",
				"_vgsl_9c7b962c___vgsl_c0c432bf__RealisticOceanScene"
			],
			[
				6,
				"scalar",
				"f32"
			],
			[
				5,
				"matrix",
				4,
				4,
				[1]
			],
			[
				4,
				"viewProjection",
				[2]
			],
			[
				7,
				"vector",
				3,
				[1]
			],
			[
				4,
				"cameraPosition",
				[4]
			],
			[
				4,
				"time",
				[1]
			],
			[
				4,
				"rayRight",
				[4]
			],
			[
				4,
				"hazeDistance",
				[1]
			],
			[
				4,
				"rayUp",
				[4]
			],
			[
				4,
				"roughness",
				[1]
			],
			[
				4,
				"rayForward",
				[4]
			],
			[
				4,
				"exposure",
				[1]
			],
			[
				4,
				"slopeVariance",
				[4]
			],
			[
				4,
				"adaptation",
				[1]
			],
			[
				7,
				"vector",
				4,
				[1]
			],
			[
				4,
				"glow",
				[15]
			],
			[
				4,
				"bubbles",
				[15]
			],
			[
				4,
				"extra",
				[15]
			],
			[
				4,
				"gain",
				[15]
			],
			[
				4,
				"micro",
				[15]
			],
			[
				-1,
				[3],
				[5],
				[6],
				[7],
				[8],
				[9],
				[10],
				[11],
				[12],
				[13],
				[14],
				[16],
				[17],
				[18],
				[19],
				[20]
			],
			[
				3,
				"_vgsl_c0c432bf__RealisticOceanScene",
				"_vgsl_9c7b962c___vgsl_c0c432bf__RealisticOceanScene",
				[21]
			],
			[
				8,
				"scene",
				"scene",
				"wgsl-host-shareable-v1",
				[0],
				16,
				224,
				[-1, 2]
			],
			[
				10,
				"uniform",
				!1,
				224
			],
			[
				9,
				"buffer",
				[24]
			],
			[
				1,
				0,
				0,
				"scene",
				"scene",
				[0],
				"buffer",
				"uniform",
				[22],
				[23],
				[25]
			],
			[
				2,
				"identifier",
				"_vgsl_1d0ab8be__SkyViewLut",
				"_vgsl_9c7b962c___vgsl_1d0ab8be__SkyViewLut"
			],
			[
				4,
				"rayleighScattering",
				[4]
			],
			[
				4,
				"rayleighScaleHeight",
				[1]
			],
			[
				4,
				"mieScattering",
				[4]
			],
			[
				4,
				"mieScaleHeight",
				[1]
			],
			[
				4,
				"mieAbsorption",
				[4]
			],
			[
				4,
				"mieG",
				[1]
			],
			[
				4,
				"ozoneAbsorption",
				[4]
			],
			[
				4,
				"ozoneCenter",
				[1]
			],
			[
				4,
				"groundAlbedo",
				[4]
			],
			[
				4,
				"ozoneWidth",
				[1]
			],
			[
				4,
				"sunIlluminance",
				[4]
			],
			[
				4,
				"groundRadius",
				[1]
			],
			[
				4,
				"sunDirection",
				[4]
			],
			[
				4,
				"atmosphereRadius",
				[1]
			],
			[
				4,
				"observerHeight",
				[1]
			],
			[
				4,
				"sunAngularRadius",
				[1]
			],
			[
				4,
				"_pad0",
				[1]
			],
			[
				4,
				"_pad1",
				[1]
			],
			[
				-1,
				[28],
				[29],
				[30],
				[31],
				[32],
				[33],
				[34],
				[35],
				[36],
				[37],
				[38],
				[39],
				[40],
				[41],
				[42],
				[43],
				[44],
				[45]
			],
			[
				3,
				"_vgsl_1d0ab8be__SkyViewLut",
				"_vgsl_9c7b962c___vgsl_1d0ab8be__SkyViewLut",
				[46]
			],
			[
				8,
				"sky",
				"sky",
				"wgsl-host-shareable-v1",
				[27],
				16,
				128,
				[-1, 1]
			],
			[
				10,
				"uniform",
				!1,
				128
			],
			[
				9,
				"buffer",
				[49]
			],
			[
				1,
				0,
				1,
				"sky",
				"sky",
				[27],
				"buffer",
				"uniform",
				[47],
				[48],
				[50]
			],
			[
				12,
				"texture",
				"texture_2d",
				"2d",
				[1]
			],
			[
				14,
				"unfilterable-float",
				"2d",
				!1
			],
			[
				13,
				"texture",
				[53]
			],
			[
				11,
				0,
				2,
				"transmittance",
				"transmittance",
				[52],
				"texture",
				[54]
			],
			[
				11,
				0,
				3,
				"skyView",
				"skyView",
				[52],
				"texture",
				[54]
			],
			[
				15,
				"sampler",
				!1
			],
			[17, "filtering"],
			[
				16,
				"sampler",
				[58]
			],
			[
				11,
				0,
				4,
				"skySampler",
				"skySampler",
				[57],
				"sampler",
				[59]
			],
			[
				11,
				0,
				5,
				"cloudView",
				"cloudView",
				[52],
				"texture",
				[54]
			],
			[
				11,
				0,
				6,
				"cloudSampler",
				"cloudSampler",
				[57],
				"sampler",
				[59]
			],
			[
				-1,
				[26],
				[51],
				[55],
				[56],
				[60],
				[61],
				[62]
			],
			[-1],
			[
				4,
				"clip",
				[15]
			],
			[
				7,
				"vector",
				2,
				[1]
			],
			[
				4,
				"ndc",
				[66]
			],
			[
				4,
				"sunLight",
				[4]
			],
			[
				4,
				"ambient",
				[4]
			],
			[
				-1,
				[65],
				[67],
				[12],
				[68],
				[69]
			],
			[
				3,
				"_vgsl_244f6867__VertexOut",
				"_vgsl_9c7b962c___vgsl_244f6867__VertexOut",
				[70]
			],
			[
				-1,
				[71],
				[22],
				[47]
			],
			[
				-1,
				[23],
				[48]
			],
			[
				0,
				[63],
				[-1, 0],
				[64],
				[64],
				[64],
				[72],
				[73]
			]
		],
		[74]
	], [
		m8,
		lb,
		h8
	]),
	sourceChecksum: "fnv1a64-utf16le-v1:79f835089c550913",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [
		{
			name: "realisticOceanExposure",
			resolvedName: "_vgsl_c0c432bf__realisticOceanExposure",
			parameterNames: [
				"scene",
				"sunDirection",
				"sunLight",
				"ambient"
			]
		},
		{
			name: "realisticOceanNoise",
			resolvedName: "_vgsl_c0c432bf__realisticOceanNoise",
			parameterNames: ["p"]
		},
		{
			name: "realisticOceanCloudDensity",
			resolvedName: "_vgsl_c0c432bf__realisticOceanCloudDensity",
			parameterNames: [
				"scene",
				"direction",
				"blur"
			]
		},
		{
			name: "realisticOceanClouds",
			resolvedName: "_vgsl_c0c432bf__realisticOceanClouds",
			parameterNames: [
				"scene",
				"direction",
				"blur",
				"sunDirection",
				"sunLight",
				"ambient",
				"behind"
			]
		},
		{
			name: "skyViewLutLuminance",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutLuminance",
			parameterNames: [
				"sky",
				"skyView",
				"samp",
				"direction"
			]
		},
		{
			name: "skyViewLutSunDisc",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutSunDisc",
			parameterNames: [
				"sky",
				"transmittance",
				"samp",
				"direction"
			]
		},
		{
			name: "skyViewLutSunLight",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutSunLight",
			parameterNames: [
				"sky",
				"transmittance",
				"samp"
			]
		},
		{
			name: "skyViewLutAmbient",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutAmbient",
			parameterNames: [
				"sky",
				"skyView",
				"samp"
			]
		},
		{
			name: "skyViewLutHorizontalCos",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutHorizontalCos",
			parameterNames: ["a", "b"]
		},
		{
			name: "skyViewLutRaySphereRadial",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutRaySphereRadial",
			parameterNames: [
				"r",
				"cosZenith",
				"radius"
			]
		},
		{
			name: "skyViewLutToSubUv",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutToSubUv",
			parameterNames: ["u", "resolution"]
		},
		{
			name: "skyViewLutTransmittanceUv",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutTransmittanceUv",
			parameterNames: [
				"sky",
				"viewHeight",
				"viewZenithCos"
			]
		},
		{
			name: "skyViewLutTransmittance",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutTransmittance",
			parameterNames: [
				"sky",
				"transmittance",
				"samp",
				"viewHeight",
				"viewZenithCos"
			]
		},
		{
			name: "skyViewLutSkyViewUv",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutSkyViewUv",
			parameterNames: [
				"sky",
				"viewHeight",
				"viewZenithCos",
				"lightViewCos",
				"hitsGround"
			]
		},
		{
			name: "raymarchedCloudLayerSample",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerSample",
			parameterNames: [
				"view",
				"samp",
				"uv"
			]
		},
		{
			name: "raymarchedCloudLayerOver",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerOver",
			parameterNames: ["cloud", "behind"]
		},
		{
			name: "raymarchedCloudLayerDiscVisibility",
			resolvedName: "_vgsl_832ad506__raymarchedCloudLayerDiscVisibility",
			parameterNames: ["cloud"]
		}
	]
}), 
// realistic-ocean/examples/realistic-ocean/passes/tonemap.wgsl
ex = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(ex), e), tx = /* @__PURE__ */ ex({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\examples\\realistic-ocean\\passes\\tonemap.wgsl\n// Last pass of the realistic-ocean example: adds the bloom to the HDR picture, grades it (white\n// balance, saturation, a gentle vignette), applies the filmic curve and writes the output\n// (sRGB-encoded here when the output format does not do it).\n      \n\nstruct _vgsl_a06334ad__ToneMap {\n  // Mix of the bloom into the picture, 0..1 (pyramid-bloom's composite).\n  bloomIntensity: f32,\n  // pyramid-bloom's `scale`: 1 / levels.\n  bloomScale: f32,\n  // 1 when the output format stores linear values as they are (not an `-srgb` format).\n  encodeSrgb: f32,\n  // Saturation around the luminance, 1 = unchanged.\n  saturation: f32,\n  // Per-channel gain before the curve (white balance).\n  balance: vec3f,\n  // Darkening at the corners, 0 = none.\n  vignette: f32,\n}\n\n// Luminance above which highlights are compressed logarithmically before the filmic curve:\n// L -> KNEE (1 + ln(L / KNEE)). The curve alone clips everything above about 10 to the same white,\n// so the sun path near the camera, tens of times brighter than white, would be a flat plateau;\n// compressed, a glint 20 times white (4.6) still reads brighter than one 5 times white (2.9).\nconst _vgsl_a06334ad__KNEE: f32 = 1.2;\n\n@group(0) @binding(0) var<uniform> tone: _vgsl_a06334ad__ToneMap;\n@group(0) @binding(1) var hdr: texture_2d<f32>;\n@group(0) @binding(2) var bloom: texture_2d<f32>;\n@group(0) @binding(3) var linearSampler: sampler;\n\n@fragment\nfn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {\n  let scene = textureSampleLevel(hdr, linearSampler, uv, 0.0).rgb;\n  let blur = textureSampleLevel(bloom, linearSampler, uv, 0.0).rgb * tone.bloomScale;\n  var c = mix(scene, blur, tone.bloomIntensity) * tone.balance;\n  let raw = dot(c, vec3f(0.2126, 0.7152, 0.0722));\n  if (raw > _vgsl_a06334ad__KNEE) {\n    c *= _vgsl_a06334ad__KNEE * (1.0 + log(raw / _vgsl_a06334ad__KNEE)) / raw;\n  }\n  let luminance = dot(c, vec3f(0.2126, 0.7152, 0.0722));\n  // Saturate the mid-tones only: highlights keep their colour and roll off to white in the curve.\n  let saturation = mix(tone.saturation, 1.0, smoothstep(0.6, 3.0, luminance));\n  c = max(mix(vec3f(luminance), c, saturation), vec3f(0.0));\n  let d = (uv - 0.5) * vec2f(1.0, 0.75);\n  c *= 1.0 - tone.vignette * dot(d, d) * 2.0;\n  let color = _vgsl_c0c432bf__realisticOceanToneMap(c);\n  let encoded = select(color, _vgsl_c0c432bf__realisticOceanEncodeSrgb(color), tone.encodeSrgb > 0.5);\n  return vec4f(encoded, 1.0);\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\examples\\realistic-ocean\\realistic-ocean.wgsl\n// Glue of the realistic-ocean example: how the five registry items are combined, and the few pieces\n// of shading they do not provide. Pure module: structs and functions only; the pass shaders in\n// `passes/` declare the bindings.\n//\n// Conventions: world y up, metres; the sea's rest level is y = 0. Directions are unit vectors.\n// `view` (microfacet-water) points from the surface to the eye; the sky's `direction` points away\n// from the eye. Colours are linear radiance relative to the sky's `sunIlluminance`.\n//\n// The sea is three fft-ocean cascades (`createFftOceanCascades`): a swell field, a field of waves\n// and a field of ripples, of incommensurate patch sizes and independent random numbers. The mesh\n// carries the first two; every pixel shades with all three, each faded out once a pixel covers\n// many of its texels (`fftOceanCascadesFadeRange`), and the slope variance of what is faded\n// out widens the glitter instead (`fftOceanCascadesLostVariance` of fft-ocean, then\n// `microfacetWaterFilteredRoughness` of microfacet-water), so the highlight widens with distance instead\n// of breaking into single pixels.\n\n        \n     \n\n\n\n// The per-frame uniform of the example, filled by `realistic-ocean.ts`.\n \n\n// Exposure for the light of this frame: a camera exposes for the illuminance on the water,\n// E = sunLight * sin(elevation) + pi * ambient (the sky's), but only partly (E^-adaptation), as a\n// photographer leaves a sunset darker than noon.\n \n\n// --- Hash and value noise for the clouds (integer hash: identical on every GPU) ------------------\n\n\n\n\n\n// Value noise, 0..1.\n \n\n// --- Surface -------------------------------------------------------------------------------------\n\n \n\n// The small fields (waves, ripples, micro octave) are kept at full strength until a pixel covers\n// SMALL_FADE_START of their texels and gone at SMALL_FADE_END: a slow fade keeps the sun's\n// sparkle far out, where the glints average out over the pixel instead of being replaced early by\n// a smooth, wide highlight.\n\n\n\n// Shading normal and glitter roughness at rest position p for a pixel whose footprint on the water\n// is `area` metres (square root of its area) and `long` metres along its longer axis; `mean` is\n// sqrt(area * long). The waves are faded by `area`; the ripples, whose slopes are steepest, by\n// `mean`; both slowly (SMALL_FADE_START to SMALL_FADE_END texels). The swell is faded quickly, from\n// 2 to 6 of its texels of `mean` (its slopes are gentle), so it is drawn to about 400 m and gone by\n// 800 m from a 3 m eye, before the long axis of a grazing pixel undersamples it into streaks along\n// the horizon. Each cascade\n// is drawn with `gain_i * fade_i`, so its variance is gain_i^2 * slopeVariance_i and its weight in\n// `fftOceanCascadesLostVariance` the fade; the micro octave (the example's own, not a cascade) adds\n// its own lost part, gain^2 (1 - fade^2) times the smallest field's variance, before\n// `microfacetWaterFilteredRoughness` turns the sum into the glitter's roughness.\n \n\n// Light that enters a wave on its far side and leaves towards the eye through the thin upper part\n// (the green glow of a backlit crest). Not a paper's model: a translucency lobe in the spirit of\n// Barre-Brisebois and Bouchard (GDC 2011), taken on horizontal directions because a low sun's light\n// crosses the wave sideways: (eye looks towards the sun)^4, times how high the point is on the wave\n// (`height` metres above rest, full at `crest`), how sharp the crest is (`jacobian`) and how level\n// the eye's ray crosses it (the water it crosses is thin), times how much the face turns to the eye, fading\n// as the sun climbs (a high sun lights the body from above instead).\n \n\n// --- Sky -----------------------------------------------------------------------------------------\n\n// High thin clouds on a plane `CLOUD_HEIGHT` metres up, seen along `direction` (unit, from the eye).\n// Returns (in-scattered light, transmittance) for a sky colour `behind`: colour = behind * t + light.\n\n\n// `blur` is the angle (radians) one sample stands for: the pixel's for the sky, wider for a\n// reflection whose normal wobbles. Octaves finer than that footprint on the cloud plane are\n// replaced by their mean, so streaks near the horizon do not alias into single pixels.\n \n\n \n\n// --- Picture -------------------------------------------------------------------------------------\n\n// S. Hill's fit of the ACES RRT + ODT (2016), on exposed linear sRGB radiance; 0..1 out.\n fn _vgsl_c0c432bf__realisticOceanToneMap(x: vec3f) -> vec3f {\n  let input = mat3x3f(\n    vec3f(0.59719, 0.07600, 0.02840),\n    vec3f(0.35458, 0.90834, 0.13383),\n    vec3f(0.04823, 0.01566, 0.83777));\n  let output = mat3x3f(\n    vec3f(1.60475, -0.10208, -0.00327),\n    vec3f(-0.53108, 1.10813, -0.07276),\n    vec3f(-0.07367, -0.00605, 1.07602));\n  let v = input * x;\n  let a = v * (v + 0.0245786) - 0.000090537;\n  let b = v * (0.983729 * v + 0.4329510) + 0.238081;\n  return saturate(output * (a / b));\n}\n\n// Linear 0..1 to the sRGB transfer curve, for outputs whose format does not encode on write.\n fn _vgsl_c0c432bf__realisticOceanEncodeSrgb(c: vec3f) -> vec3f {\n  let low = c * 12.92;\n  let high = 1.055 * pow(max(c, vec3f(0.0031308)), vec3f(1.0 / 2.4)) - 0.055;\n  return select(high, low, c <= vec3f(0.0031308));\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\fft-ocean\\fft-ocean.wgsl\n// FFT ocean sampling, after J. Tessendorf, \"Simulating Ocean Water\", SIGGRAPH course notes\n// 2001/2004 (https://jtessen.people.clemson.edu/reports/papers_files/coursenotes2004.pdf).\n// Extracted from the surface shader of apps/docs/registry/examples/fft-ocean-surface. Pure primitive module:\n// functions only; the entry shader declares the field texture, the sampler and the uniforms.\n//\n// `field` is the primitive's 256 x 256 rgba16float texture: xyz = unscaled displacement (X, Y, Z) of the\n// patch, texel (x, z) = cell (x, z) of the field. `samp` must filter linearly and repeat in both\n// directions; the patch tiles. A rest position p = (x, z) in metres maps to uv = p / patchSize, so\n// the centre of texel (i, j) lies at p = ((i + 0.5), (j + 0.5)) * patchSize / 256, and p = (0, 0)\n// falls on the corner shared by texels 255 and 0 (bilinear mean of the four).\n//\n// Scaled displacement: (-X * choppyScale, Y * heightScale, -Z * choppyScale); the displaced point\n// is (p.x, 0, p.y) + scaled displacement. The minus signs make a positive choppyScale pull points\n// towards the crests (sharp crests, wide troughs), as in Tessendorf's choppy waves; with +X, +Z\n// the field of the copied passes spreads the crests and pinches the troughs instead.\n//\n// Normal and foam, from finite differences one texel (d = patchSize / 256 metres) apart, with\n// C = scaled(p), Dx = scaled(p + (d, 0)), Dz = scaled(p + (0, d)):\n//   tangentX = (d, 0, 0) + (Dx - C),  tangentZ = (0, 0, d) + (Dz - C)\n//   normal   = normalize(cross(tangentZ, tangentX)), flipped to point up (y >= 0)\n//   foam     = (1 + dDx/dx) (1 + dDz/dz) - (dDx/dz) (dDz/dx), with dDa/db = (Db - C).a / d\n// `foam` is the Jacobian determinant of the horizontal map, unclamped: 1 on a flat sea, below 1\n// where the choppy displacement compresses the surface (on the crests, for choppyScale > 0), at\n// or below 0 where it folds over. The experience picks the threshold (the example blends foam in\n// from 0.5 down to 0.175).\n\n\n// Footprint, in texels of a field, at which `fftOceanCascadesFade` starts to fade it and at which it is gone.\n\n\n\n// Fill with `fftOceanSurfaceUniform(ocean, scale)` from fft-ocean.ts.\n \n\n \n\n\n\n// Scaled displacement at the rest position `p` (metres, xz plane).\n \n\n// Displaced position, normal and foam factor at the rest position `p` (metres, xz plane).\n \n\n// --- Cascades -----------------------------------------------------------------------------------\n// Three fields of different patch sizes (largest first), each carrying its own band of wave\n// numbers (`createFftOceanCascades` in fft-ocean.ts), added together. Field i is sampled at\n// uv = p / patchSizes[i] with the same signs as `fftOceanDisplacement`. All three patch sizes must\n// be positive, also for a cascade whose weight is 0 (0 times a NaN sample is NaN).\n//\n// Normal and foam: each cascade's derivatives come from forward differences one of its own texels\n// apart, d_i = patchSizes[i] / 256, and the derivatives are added:\n//   tangentX = (1, 0, 0) + sum_i w_i (D_i(p + (d_i, 0)) - D_i(p)) / d_i\n//   tangentZ = (0, 0, 1) + sum_i w_i (D_i(p + (0, d_i)) - D_i(p)) / d_i\n//   normal   = normalize(cross(tangentZ, tangentX)), flipped to y >= 0\n//   foam     = tangentX.x * tangentZ.z - tangentX.z * tangentZ.x\n// With weights (1, 0, 0) this is `fftOceanSample` of field 0 divided through by d_0 (same normal\n// and foam up to rounding). 9 texture samples per call, all `textureSampleLevel(..., 0.0)`, so the\n// functions also run in a vertex shader.\n\n// Fill with `fftOceanCascadesUniform(sea, { height, choppy, weights })` from fft-ocean.ts.\n \n\n\n\n// Sum of the scaled displacements at the rest position `p` (metres, xz plane), weighted by\n// `sea.weights`.\n \n\n// One cascade's contribution: weighted displacement at p and its weighted forward-difference\n// derivatives along x and z (per metre), from three samples.\n\n\n\n\n// Displaced position, normal and foam at the rest position `p` (metres, xz plane), from the three\n// fields weighted by the `weights` argument; `sea.weights` is not used here, so a fragment shader\n// can shade with other weights (for instance faded by `fftOceanCascadesFade`) than the vertex\n// shader displaces with.\n \n\n// Weight factor per cascade for a pixel (or mesh cell) that covers `footprint` metres of water,\n// measured in texels of the field (patchSizes[i] / 256): 1 while it covers less than `start`\n// texels, 0 from `end` texels, smoothstep between (start < end). Multiply the weights by it to drop\n// fields too fine to be resolved. Use it for the two small fields only: field 0 holds waves up to\n// 265 m, and dropping it whole once a pixel covers `end` of its texels (1 m each) flattens the swell\n// far from the camera, so leave its weight alone: `vec3f(1.0, fade.yz)`.\n \n\n// `fftOceanCascadesFadeRange` from 4 to 32 texels: a field is drawn in full while a pixel covers up\n// to 4 of its texels and is gone at 32. A short fade (1 to 3) removes the glitter's fine structure\n// early; a slow one keeps it and lets the noise it makes average out over the pixel.\n \n\n// Mean per-axis slope variance the shader no longer draws, given each field's variance\n// and the fraction of full strength it is drawn at.\n//   lost = sum_i variance[i] * (1 - clamp(weights[i], 0, 1)^2)\n// `variance` is `fftOceanCascadesSlopeVariance(sea, { height })` from fft-ocean.ts: half the total\n// slope variance E[(dY/dx)^2 + (dY/dz)^2] / 2 of each field's scaled height (times gain^2 when a\n// field is drawn with an extra gain). `weights` is the fade of each field, 0..1, the factor its\n// normals are drawn at (the `weights` argument of `fftOceanCascadesSample`), not `sea.weights`: a\n// field drawn at fraction w keeps w^2 of its slope variance, the rest is lost (independent scales\n// add their slope variances, Olano and Baker, \"LEAN Mapping\", 2010). Weights outside 0..1 are\n// clamped, so the result is never negative for variance >= 0. Feed the result to\n// `microfacetWaterFilteredRoughness` of microfacet-water.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\microfacet-water\\microfacet-water.wgsl\n// Colour of deep open water at one point of its surface. Pure primitive module: structs and functions\n// only; the entry shader declares the uniform, typed with `MicrofacetWater`, and builds an\n// `MicrofacetWaterLight` per pixel.\n//\n// Conventions: y up, world space, unit vectors. `normal` points out of the water, `view` from the\n// surface point towards the eye, `sunDirection` from the surface towards the sun. Radiance in,\n// radiance out, linear, same scale as the inputs; no tone mapping, no exposure.\n//\n// Terms, with N = normal, V = view, L = sunDirection, H = normalize(V + L), a = roughness^2\n// (Burley 2012 remapping), nv = max(dot(N, V), 1e-4), nl, nh, vh saturated dot products:\n// Fresnel, D and Vis are the functions of ggx-microfacet-brdf (imported below).\n//   Fresnel     F(c) = f0 + (1 - f0)(1 - c)^5                                  (Schlick 1994)\n//   GGX         D = a^2 / (pi (nh^2 (a^2 - 1) + 1)^2)                         (Walter et al. 2007)\n//   Visibility  Vis = 0.5 / (nl sqrt(nv^2 (1 - a^2) + a^2) + nv sqrt(nl^2 (1 - a^2) + a^2))\n//               (Heitz 2014 height-correlated G2 / (4 nl nv))\n//   specular    = sunLight * D * Vis * F(vh) * nl\n//   reflected   = F(nv) * skyReflection + specular\n//   body        = scatterColor * (skyAmbient + sunLight * nl / pi)\n//   crest       = scatterColor * sunLight * crestStrength * saturate(height / crestHeight)\n//                 * saturate(dot(V, -L))^4 * (0.5 - 0.5 dot(N, L))^2\n//   water       = reflected + (1 - F(nv)) * (body + crest)\n//   colour      = mix(water, foamColor * (skyAmbient + sunLight * nl / pi), saturate(foam))\n// The body and crest terms are this item's own approximation, not a paper's.\n\n \n  \n  \n  \n  \n  \n\n\n\n \n\n \n\n \n\n \n\n \n\n// Roughness that includes waves too small to draw.\n// `lostVariance` is a mean per-axis slope variance.\n// GGX's alpha = roughness^2, and alpha^2 grows by the total (two-axis) slope variance of the waves\n// no longer drawn (Tokuyoshi and Kaplanyan, \"Improved Geometric Specular Antialiasing\", 2019,\n// without their cap):\n//   result = min((roughness^4 + 2 * max(lostVariance, 0))^(1/4), max(roughness, 1))\n// Never below `roughness`; at most 1, unless `roughness` is already above 1, which is returned\n// unchanged. Two square roots instead of pow (pow is undefined for a negative base). With nothing\n// lost (lostVariance <= 0) `roughness` itself is returned: sqrt(sqrt(r^4)) can be one f32 step away\n// from r, which would make a shader that passes 0 differ, after rounding, from one that does not\n// call this. Pass the result as `roughness` of a copy of the uniform:\n// `var s = shading; s.roughness = filtered;`.\n \n\n \n\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\ggx-microfacet-brdf\\ggx-microfacet-brdf.wgsl\n// The terms of a GGX microfacet BRDF. Pure primitive module: functions only, no uniforms, no bindings,\n// no entry points.\n//\n// Conventions: unit vectors (normalise after interpolation); `view` and `light` point away from the\n// surface; H = normalize(V + L); nv, nl, nh, vh, lh are dot products. `alpha` is the GGX width,\n// alpha = roughness^2 (Burley 2012) for a perceptual roughness in 0..1 (`ggxAlphaFromRoughness`). Every\n// function takes alpha except `ggxBurleyDiffuse`, which takes the perceptual roughness as Burley does.\n// Keep alpha above about 0.002: below it D overflows f32 at the peak. Local (tangent-space) vectors\n// are (tangent, bitangent, normal).\n//\n//   D(h)      = alpha^2 / (pi ((1 - nh^2) + nh^2 alpha^2)^2), 0 when N.H <= 0       (Walter et al. 2007)\n//   Vis       = G2 / (4 nl nv) = 0.5 / (nl sqrt(nv^2 (1 - a^2) + a^2) + nv sqrt(nl^2 (1 - a^2) + a^2))\n//                                                     (height-correlated Smith, Heitz 2014)\n//   G1(v)     = 2 nv / (nv + sqrt(a^2 + (1 - a^2) nv^2))                         (Heitz 2014)\n//   F(c)      = f0 + (1 - f0) (1 - sat(c))^5                                   (Schlick 1994)\n//   diffuse   = (1 / pi) (1 + (F90 - 1)(1 - nl)^5)(1 + (F90 - 1)(1 - nv)^5), F90 = 0.5 + 2 r lh^2  (Burley 2012)\n//   specular  = D Vis F(vh), nv = max(N.V, 1e-4); 0 when N.L <= 0 or V = -L\n//   D_aniso   = 1 / (pi ax ay ((hx/ax)^2 + (hy/ay)^2 + hz^2)^2), 0 when hz <= 0\n//   Vis_aniso = 0.5 / (lz sqrt((ax vx)^2 + (ay vy)^2 + vz^2) + vz sqrt((ax lx)^2 + (ay ly)^2 + lz^2))\n//   specular_aniso = D_aniso Vis_aniso F(vh), vz = max(vz, 1e-4); 0 when lz <= 0 or V = -L\n//\n// A BRDF times nl times the light gives the reflected radiance:\n//   radiance = (albedo * ggxBurleyDiffuse(...) + ggxSpecular(...)) * nl * lightColor\n\n\n\n// The GGX alpha of a perceptual roughness (Burley 2012).\n \n\n// GGX normal distribution D of the microfacet normal `halfVector` around `normal`.\n// 1 - nh^2 is taken as |N x H|^2, which keeps its precision in f32 at the peak where 1 - nh^2 cancels.\n// A half vector at or below the surface (N.H <= 0) gives 0, as in the paper (its positive\n// characteristic function).\n \n\n// Height-correlated Smith visibility G2 / (4 nl nv). Pass nv clamped above 0 (as `ggxSpecular` does).\n \n\n// Smith masking G1 of one direction at cosine `nv` (the visible fraction of the microfacets).\n \n\n// Schlick's Fresnel for one reflectance at normal incidence; the cosine is clamped to 0..1.\n \n\n// Schlick's Fresnel for a colour f0 (a metal's reflectance).\n \n\n// Burley's diffuse factor: multiply by the albedo. `roughness` is perceptual, not alpha.\n \n\n// The specular BRDF D Vis F(vh) for a colour f0: multiply by nl and the light. 0 when the light is\n// below the surface (N.L <= 0) or straight behind the view (V = -L).\n \n\n// Anisotropic GGX D for a microfacet normal in the local frame; alpha = (along tangent, along bitangent).\n \n\n// Anisotropic height-correlated Smith visibility, view and light in the local frame, both with z > 0\n// (clamp z above 0 first, as `ggxSpecular` does with nv: at z = 0 for both it divides by zero).\n \n\n// The anisotropic specular BRDF D Vis F(vh) for a colour f0, view and light in the local frame\n// (tangent, bitangent, normal): multiply by light.z and the light. 0 when the light is below the\n// surface (z <= 0) or straight behind the view; view.z is clamped to 1e-4 like nv in `ggxSpecular`.\n \n",
	reflection: {
		bindings: [
			{
				group: 0,
				binding: 0,
				name: "tone",
				mangledName: "tone",
				type: {
					kind: "identifier",
					name: "_vgsl_a06334ad__ToneMap",
					mangledName: "_vgsl_3c5676d9___vgsl_a06334ad__ToneMap"
				},
				kind: "buffer",
				addressSpace: "uniform",
				struct: {
					name: "_vgsl_a06334ad__ToneMap",
					mangledName: "_vgsl_3c5676d9___vgsl_a06334ad__ToneMap",
					members: [
						{
							name: "bloomIntensity",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "bloomScale",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "encodeSrgb",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "saturation",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "balance",
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "vignette",
							type: {
								kind: "scalar",
								name: "f32"
							}
						}
					]
				},
				layout: {
					name: "tone",
					mangledName: "tone",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "identifier",
						name: "_vgsl_a06334ad__ToneMap",
						mangledName: "_vgsl_3c5676d9___vgsl_a06334ad__ToneMap"
					},
					align: 16,
					size: 32,
					members: [
						{
							name: "bloomIntensity",
							offset: 0,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "bloomIntensity",
								mangledName: "bloomIntensity",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "bloomScale",
							offset: 4,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "bloomScale",
								mangledName: "bloomScale",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "encodeSrgb",
							offset: 8,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "encodeSrgb",
								mangledName: "encodeSrgb",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "saturation",
							offset: 12,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "saturation",
								mangledName: "saturation",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "balance",
							offset: 16,
							align: 16,
							size: 12,
							type: {
								kind: "vector",
								width: 3,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "balance",
								mangledName: "balance",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 3,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 12
							}
						},
						{
							name: "vignette",
							offset: 28,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "vignette",
								mangledName: "vignette",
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
				name: "hdr",
				mangledName: "hdr",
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
				name: "bloom",
				mangledName: "bloom",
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
				binding: 3,
				name: "linearSampler",
				mangledName: "linearSampler",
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
				},
				{
					group: 0,
					binding: 3
				}
			],
			samplingPairs: [{
				texture: {
					group: 0,
					binding: 1
				},
				sampler: {
					group: 0,
					binding: 3
				},
				mode: "filtering"
			}, {
				texture: {
					group: 0,
					binding: 2
				},
				sampler: {
					group: 0,
					binding: 3
				},
				mode: "filtering"
			}]
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [{
			name: "_vgsl_a06334ad__ToneMap",
			mangledName: "_vgsl_3c5676d9___vgsl_a06334ad__ToneMap",
			members: [
				{
					name: "bloomIntensity",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "bloomScale",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "encodeSrgb",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "saturation",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "balance",
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "vignette",
					type: {
						kind: "scalar",
						name: "f32"
					}
				}
			]
		}],
		hostShareableLayouts: [{
			name: "tone",
			mangledName: "tone",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "identifier",
				name: "_vgsl_a06334ad__ToneMap",
				mangledName: "_vgsl_3c5676d9___vgsl_a06334ad__ToneMap"
			},
			align: 16,
			size: 32,
			members: [
				{
					name: "bloomIntensity",
					offset: 0,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "bloomIntensity",
						mangledName: "bloomIntensity",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "bloomScale",
					offset: 4,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "bloomScale",
						mangledName: "bloomScale",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "encodeSrgb",
					offset: 8,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "encodeSrgb",
						mangledName: "encodeSrgb",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "saturation",
					offset: 12,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "saturation",
						mangledName: "saturation",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "balance",
					offset: 16,
					align: 16,
					size: 12,
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "balance",
						mangledName: "balance",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 12
					}
				},
				{
					name: "vignette",
					offset: 28,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "vignette",
						mangledName: "vignette",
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
	sourceChecksum: "fnv1a64-utf16le-v1:9854918b1371f505",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [{
		name: "realisticOceanToneMap",
		resolvedName: "_vgsl_c0c432bf__realisticOceanToneMap",
		parameterNames: ["x"]
	}, {
		name: "realisticOceanEncodeSrgb",
		resolvedName: "_vgsl_c0c432bf__realisticOceanEncodeSrgb",
		parameterNames: ["c"]
	}]
}), 
// node_modules/@vgpu/wgsl/src/metadata.wgsl?__vgpu_packed_v1=WzEsW1sibmFtZSIsIm1hbmdsZWROYW1lIiwic3RhZ2UiLCJiaW5kaW5ncyIsInNhbXBsaW5nUGFpcnMiLCJpbnB1dHMiXSxbImdyb3VwIiwiYmluZGluZyJdLFsidGV4dHVyZSIsInNhbXBsZXIiLCJtb2RlIl0sWyJuYW1lIiwibWFuZ2xlZE5hbWUiLCJzdGFnZSIsImJpbmRpbmdzIiwic2FtcGxpbmdQYWlycyJdXSxbWzEsMCwwXSxbMSwwLDFdLFsxLDAsMl0sWzEsMCwzXSxbMSwwLDRdLFsxLDAsNV0sWzEsMCw5XSxbMSwwLDEwXSxbMSwwLDExXSxbMSwwLDEyXSxbLTEsWzBdLFsxXSxbMl0sWzNdLFs0XSxbNV0sWzZdLFs3XSxbOF0sWzldXSxbMixbMl0sWzVdLCJmaWx0ZXJpbmciXSxbMixbM10sWzVdLCJmaWx0ZXJpbmciXSxbMixbNF0sWzVdLCJmaWx0ZXJpbmciXSxbMixbN10sWzldLCJmaWx0ZXJpbmciXSxbMixbOF0sWzldLCJmaWx0ZXJpbmciXSxbLTEsWzExXSxbMTJdLFsxM10sWzE0XSxbMTVdXSxbLTFdLFswLCJ2c19tYWluIiwidnNfbWFpbiIsInZlcnRleCIsWzEwXSxbMTZdLFsxN11dLFsxLDAsNl0sWzEsMCw3XSxbMSwwLDhdLFsxLDAsMTNdLFstMSxbMF0sWzFdLFsyXSxbM10sWzRdLFs1XSxbMTldLFsyMF0sWzIxXSxbNl0sWzhdLFs5XSxbMjJdXSxbMixbMTldLFsyMF0sImZpbHRlcmluZyJdLFstMSxbMTFdLFsxMl0sWzEzXSxbMjRdLFsxNV1dLFszLCJmc19tYWluIiwiZnNfbWFpbiIsImZyYWdtZW50IixbMjNdLFsyNV1dLFstMSxbMThdLFsyNl1dXSxbMjddXQ
nx = [
	1,
	[
		[
			"name",
			"mangledName",
			"stage",
			"bindings",
			"samplingPairs",
			"inputs"
		],
		["group", "binding"],
		[
			"texture",
			"sampler",
			"mode"
		],
		[
			"name",
			"mangledName",
			"stage",
			"bindings",
			"samplingPairs"
		]
	],
	[
		[
			1,
			0,
			0
		],
		[
			1,
			0,
			1
		],
		[
			1,
			0,
			2
		],
		[
			1,
			0,
			3
		],
		[
			1,
			0,
			4
		],
		[
			1,
			0,
			5
		],
		[
			1,
			0,
			9
		],
		[
			1,
			0,
			10
		],
		[
			1,
			0,
			11
		],
		[
			1,
			0,
			12
		],
		[
			-1,
			[0],
			[1],
			[2],
			[3],
			[4],
			[5],
			[6],
			[7],
			[8],
			[9]
		],
		[
			2,
			[2],
			[5],
			"filtering"
		],
		[
			2,
			[3],
			[5],
			"filtering"
		],
		[
			2,
			[4],
			[5],
			"filtering"
		],
		[
			2,
			[7],
			[9],
			"filtering"
		],
		[
			2,
			[8],
			[9],
			"filtering"
		],
		[
			-1,
			[11],
			[12],
			[13],
			[14],
			[15]
		],
		[-1],
		[
			0,
			"vs_main",
			"vs_main",
			"vertex",
			[10],
			[16],
			[17]
		],
		[
			1,
			0,
			6
		],
		[
			1,
			0,
			7
		],
		[
			1,
			0,
			8
		],
		[
			1,
			0,
			13
		],
		[
			-1,
			[0],
			[1],
			[2],
			[3],
			[4],
			[5],
			[19],
			[20],
			[21],
			[6],
			[8],
			[9],
			[22]
		],
		[
			2,
			[19],
			[20],
			"filtering"
		],
		[
			-1,
			[11],
			[12],
			[13],
			[24],
			[15]
		],
		[
			3,
			"fs_main",
			"fs_main",
			"fragment",
			[23],
			[25]
		],
		[
			-1,
			[18],
			[26]
		]
	],
	[27]
], 
// realistic-ocean/examples/realistic-ocean/passes/water.wgsl
rx = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(rx), e), ix = /* @__PURE__ */ rx({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\examples\\realistic-ocean\\passes\\water.wgsl\n// Water of the realistic-ocean example: one static disc of rings around the camera, displaced by\n// the swell and wave cascades of fft-ocean and shaded per pixel with all three cascades by\n// microfacet-water, plus a subsurface glow through backlit crests, jacobian-foam's whitecaps worn into\n// lace, bubbles under the foam, the sky's (and its clouds') reflection and a haze to the horizon.\n//\n// Draw 6 * RINGS * SEGMENTS vertices, no vertex buffers, cull \"none\", reversed-z depth\n// (\"greater\", cleared to 0). Ring i has radius RING_SCALE * (RING_GROWTH^i - 1): 0 at the centre,\n// cells about as long as they are wide (2 % of their distance), 50 km at the last ring, where the\n// sea is less than a tenth of a pixel below the horizon at a camera height of 4 m.\n         \n        \n       \n         \n         \n\n\nconst _vgsl_d1e97c50__SEGMENTS: u32 = 512u;\nconst _vgsl_d1e97c50__RING_GROWTH: f32 = 1.02;\nconst _vgsl_d1e97c50__RING_SCALE: f32 = 25.0;\nconst _vgsl_d1e97c50__TAU: f32 = 6.283185307179586;\nconst _vgsl_d1e97c50__PI: f32 = 3.141592653589793;\n// Length of a whitecap along the view, metres.\nconst _vgsl_d1e97c50__WHITECAP: f32 = 6.0;\n\n@group(0) @binding(0) var<uniform> scene: _vgsl_c0c432bf__RealisticOceanScene;\n@group(0) @binding(1) var<uniform> sea: _vgsl_8572c5e8__FftOceanCascades;\n@group(0) @binding(2) var field0: texture_2d<f32>;\n@group(0) @binding(3) var field1: texture_2d<f32>;\n@group(0) @binding(4) var field2: texture_2d<f32>;\n@group(0) @binding(5) var fieldSampler: sampler;\n@group(0) @binding(6) var foamMap: texture_2d<f32>;\n@group(0) @binding(7) var foamSampler: sampler;\n@group(0) @binding(8) var<uniform> shading: _vgsl_91cf03b2__MicrofacetWater;\n@group(0) @binding(9) var<uniform> sky: _vgsl_1d0ab8be__SkyViewLut;\n@group(0) @binding(10) var transmittance: texture_2d<f32>;\n@group(0) @binding(11) var skyView: texture_2d<f32>;\n@group(0) @binding(12) var skySampler: sampler;\n@group(0) @binding(13) var<uniform> lace: _vgsl_cce6b003__JacobianFoamLace;\n\nstruct _vgsl_d1e97c50__VertexOut {\n  @builtin(position) clip: vec4f,\n  @location(0) world: vec3f,\n  @location(1) rest: vec2f,\n  @location(2) sunLight: vec3f,\n  @location(3) ambient: vec3f,\n  @location(4) @interpolate(flat, either) exposure: f32,\n}\n\n@vertex\nfn vs_main(@builtin(vertex_index) vi: u32) -> _vgsl_d1e97c50__VertexOut {\n  var corners = array<vec2u, 6>(\n    vec2u(0u, 0u), vec2u(1u, 0u), vec2u(0u, 1u),\n    vec2u(0u, 1u), vec2u(1u, 0u), vec2u(1u, 1u),\n  );\n  let cell = vi / 6u;\n  let corner = corners[vi % 6u];\n  let segment = cell % _vgsl_d1e97c50__SEGMENTS + corner.x;\n  let ring = cell / _vgsl_d1e97c50__SEGMENTS + corner.y;\n  let radius = _vgsl_d1e97c50__RING_SCALE * (pow(_vgsl_d1e97c50__RING_GROWTH, f32(ring)) - 1.0);\n  let angle = _vgsl_d1e97c50__TAU * f32(segment) / f32(_vgsl_d1e97c50__SEGMENTS);\n  let rest = scene.cameraPosition.xz + radius * vec2f(cos(angle), sin(angle));\n\n  // A cascade is displaced while a mesh cell spans fewer than 2 of its texels, gone at 6: the mesh\n  // would only sample it into moving moire beyond that.\n  let cellMetres = (_vgsl_d1e97c50__RING_GROWTH - 1.0) * (radius + _vgsl_d1e97c50__RING_SCALE);\n  var s = sea;\n  s.weights = sea.weights * _vgsl_8572c5e8__fftOceanCascadesFadeRange(sea, cellMetres, 2.0, 6.0);\n  let displacement = _vgsl_8572c5e8__fftOceanCascadesDisplacement(field0, field1, field2, fieldSampler, s, rest);\n  let world = vec3f(rest.x, 0.0, rest.y) + displacement;\n\n  var out: _vgsl_d1e97c50__VertexOut;\n  out.clip = scene.viewProjection * vec4f(world, 1.0);\n  out.world = world;\n  out.rest = rest;\n  out.sunLight = _vgsl_1d0ab8be__skyViewLutSunLight(sky, transmittance, skySampler);\n  out.ambient = _vgsl_1d0ab8be__skyViewLutAmbient(sky, skyView, skySampler);\n  out.exposure = _vgsl_c0c432bf__realisticOceanExposure(scene, normalize(sky.sunDirection), out.sunLight, out.ambient);\n  return out;\n}\n\n@fragment\nfn fs_main(in: _vgsl_d1e97c50__VertexOut) -> @location(0) vec4f {\n  let toEye = scene.cameraPosition - in.world;\n  let distance = length(toEye);\n  let view = toEye / distance;\n  // Rest-position metres covered by this pixel: the square root of its area, and its long axis.\n  let ax = length(dpdx(in.rest));\n  let ay = length(dpdy(in.rest));\n  let footprint = sqrt(max(ax * ay, 1e-8));\n  let long = max(ax, ay);\n\n  let surface = _vgsl_c0c432bf__realisticOceanSurface(field0, field1, field2, fieldSampler, sea, scene, in.rest, footprint, long);\n  let n = surface.normal;\n  let sunDirection = normalize(sky.sunDirection);\n\n  // Foam density: the jacobian-foam map (swell breaking and its trail) and this instant's compression\n  // of all drawn cascades (the shorter waves cresting).\n  let mapFoam = _vgsl_cce6b003__jacobianFoamSample(foamMap, foamSampler, sea.patchSizes.x, in.rest);\n  // The compression of the swell and waves only: the amplified ripples would fold everywhere.\n  let crests = _vgsl_8572c5e8__fftOceanCascadesSample(field0, field1, field2, fieldSampler, sea, vec3f(surface.weights.xy, 0.0), in.rest);\n  let instant = saturate((0.9 - crests.foam) / 0.14);\n  let density = saturate(max(mapFoam, instant));\n  // The density is read at one point, but a grazing pixel spans `long` metres of sea and a whitecap\n  // is only a few metres long: it covers at most WHITECAP / long of the pixel. Without this the far\n  // crests turn into bright dashes along the horizon. The long axis is the flat sea's (across times\n  // distance over eye height): a far crest's face tilted to the eye shortens the derivatives' one,\n  // but the foam behind it is still squeezed into a pixel row.\n  let flatLong = ax * distance / max(scene.cameraPosition.y, 1.0);\n  let spread = min(1.0, _vgsl_d1e97c50__WHITECAP / max(long, flatLong));\n  let foam = _vgsl_cce6b003__jacobianFoamLace(lace, density, in.rest, sqrt(footprint * long)) * spread * (1.0 - smoothstep(800.0, 3000.0, distance));\n\n  var material = shading;\n  material.roughness = surface.roughness;\n  // Bubbles under and around the foam scatter light back: a paler blue-green halo.\n  let halo = saturate(density * 1.6) * (1.0 - foam);\n  material.scatterColor = shading.scatterColor + scene.bubbles.rgb * halo;\n\n  let fresnel = _vgsl_91cf03b2__microfacetWaterFresnel(max(dot(n, view), 1e-4), shading.f0);\n  let ns = surface.skyNormal;\n  let r = _vgsl_91cf03b2__microfacetWaterReflect(ns, view);\n  // The sky is reflected by the pixel's mean normal (`skyNormal`), and the waves it leaves out\n  // scatter it: average the Fresnel-weighted sky over four facets tilted by their slope deviation, each weighted by how\n  // much of it faces the eye (facets turned away are hidden). Without this the far water mirrors\n  // the sky in smooth, glossy bands.\n  let sigma = sqrt(surface.skyLost);\n  var skySum = vec3f(0.0);\n  var weightSum = 0.0;\n  for (var i = 0; i < 4; i++) {\n    let a = f32(i) * (0.5 * _vgsl_d1e97c50__PI);\n    let ni = normalize(ns - sigma * vec3f(cos(a), 0.0, sin(a)));\n    let nv = dot(ni, view);\n    let ri = _vgsl_91cf03b2__microfacetWaterReflect(ni, view);\n    let ri2 = normalize(vec3f(ri.x, max(ri.y, 0.01), ri.z));\n    // A floor, so a pixel whose facets all turn away (steep ripples at grazing) reflects the\n    // horizon at grazing Fresnel instead of nothing.\n    let wi = max(nv, 0.0) + 1e-3;\n    skySum += wi * _vgsl_91cf03b2__microfacetWaterFresnel(max(nv, 1e-4), shading.f0) * _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, skySampler, ri2);\n    weightSum += wi;\n  }\n  let skyR = skySum / (max(weightSum, 1e-4) * fresnel);\n  let blur = 0.03 + 4.0 * max(length(dpdx(r)), length(dpdy(r))) + 2.0 * sigma;\n  let reflected = _vgsl_c0c432bf__realisticOceanClouds(scene, r, blur, sunDirection, in.sunLight, in.ambient, skyR);\n  let light = _vgsl_91cf03b2__MicrofacetWaterLight(sunDirection, in.sunLight, reflected, in.ambient);\n  var water = _vgsl_91cf03b2__microfacetWaterWater(material, light, n, view, in.world.y);\n  // The glow of crests near the camera; far crests have lost the detail that shapes it.\n  let glowNear = 1.0 - smoothstep(150.0, 600.0, distance);\n  water += (1.0 - fresnel) * glowNear * _vgsl_c0c432bf__realisticOceanGlow(scene, n, view, sunDirection, in.sunLight, in.world.y, 0.9, crests.foam);\n\n  // Foam scatters light through its depth, so a whitecap on a slope facing away from a low sun is\n  // still lit (wrapped: half the sunlight at grazing); microfacet-water lights it as a flat surface.\n  let wrap = saturate(0.5 + 0.5 * dot(n, sunDirection));\n  let foamLit = shading.foamColor * (in.ambient * 1.2 + in.sunLight * (wrap / _vgsl_d1e97c50__PI));\n  var color = mix(water, foamLit, foam);\n\n  // Haze: far water fades into the sky just above the horizon in the same direction.\n  color = _vgsl_1d0ab8be__skyViewLutHorizonBlend(sky, skyView, skySampler, color, -view, distance, scene.hazeDistance);\n\n  // The glitter is not clamped (up to 26 650 times the sunlight): keep it inside rgba16float.\n  return vec4f(min(color * in.exposure, vec3f(60000.0)), 1.0);\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\examples\\realistic-ocean\\realistic-ocean.wgsl\n// Glue of the realistic-ocean example: how the five registry items are combined, and the few pieces\n// of shading they do not provide. Pure module: structs and functions only; the pass shaders in\n// `passes/` declare the bindings.\n//\n// Conventions: world y up, metres; the sea's rest level is y = 0. Directions are unit vectors.\n// `view` (microfacet-water) points from the surface to the eye; the sky's `direction` points away\n// from the eye. Colours are linear radiance relative to the sky's `sunIlluminance`.\n//\n// The sea is three fft-ocean cascades (`createFftOceanCascades`): a swell field, a field of waves\n// and a field of ripples, of incommensurate patch sizes and independent random numbers. The mesh\n// carries the first two; every pixel shades with all three, each faded out once a pixel covers\n// many of its texels (`fftOceanCascadesFadeRange`), and the slope variance of what is faded\n// out widens the glitter instead (`fftOceanCascadesLostVariance` of fft-ocean, then\n// `microfacetWaterFilteredRoughness` of microfacet-water), so the highlight widens with distance instead\n// of breaking into single pixels.\n\n        \n     \n\nconst _vgsl_c0c432bf__RO_PI: f32 = 3.141592653589793;\n\n// The per-frame uniform of the example, filled by `realistic-ocean.ts`.\n struct _vgsl_c0c432bf__RealisticOceanScene {\n  // Column-major projection * view, reversed z (near plane = 1, infinitely far = 0).\n  viewProjection: mat4x4f,\n  cameraPosition: vec3f,\n  // Seconds; drifts the clouds.\n  time: f32,\n  // Camera right * tan(horizontal half field of view).\n  rayRight: vec3f,\n  // Distance (metres) at which half of the water's light is replaced by the horizon haze.\n  hazeDistance: f32,\n  // Camera up * tan(vertical half field of view).\n  rayUp: vec3f,\n  // Base glitter roughness (perceptual, microfacet-water's), for the ripples no cascade carries.\n  roughness: f32,\n  rayForward: vec3f,\n  // Exposure at an illuminance of 1.\n  exposure: f32,\n  // Per-axis slope variance of each cascade (`fftOceanCascadesSlopeVariance` of the sea), for the lost roughness.\n  slopeVariance: vec3f,\n  // How far the exposure follows the illuminance (0 not at all, 1 fully).\n  adaptation: f32,\n  // Subsurface glow colour (linear, per unit sunlight) and its strength.\n  glow: vec4f,\n  // Colour of the bubbles under and around foam (linear, multiplies the ambient and sun), spare.\n  bubbles: vec4f,\n  // High thin clouds: cover 0..1, brightness, 1 to draw them in the visible sky too; a spare.\n  extra: vec4f,\n  // Weight of each cascade in the shading normal (1 = as simulated), and of the sideways push.\n  gain: vec4f,\n  // The micro octave: cos and sin of its rotation, its scale against the smallest field, its gain.\n  micro: vec4f,\n}\n\n// Exposure for the light of this frame: a camera exposes for the illuminance on the water,\n// E = sunLight * sin(elevation) + pi * ambient (the sky's), but only partly (E^-adaptation), as a\n// photographer leaves a sunset darker than noon.\n fn _vgsl_c0c432bf__realisticOceanExposure(scene: _vgsl_c0c432bf__RealisticOceanScene, sunDirection: vec3f, sunLight: vec3f, ambient: vec3f) -> f32 {\n  let rgb = sunLight * max(sunDirection.y, 0.0) + _vgsl_c0c432bf__RO_PI * ambient;\n  let illuminance = dot(rgb, vec3f(0.2126, 0.7152, 0.0722));\n  return scene.exposure * pow(max(illuminance, 1e-5), -scene.adaptation);\n}\n\n// --- Hash and value noise for the clouds (integer hash: identical on every GPU) ------------------\n\nfn _vgsl_c0c432bf__realisticOceanPcg2(v: vec2u) -> vec2u {\n  var q = v * 1664525u + 1013904223u;\n  q.x += q.y * 1664525u;\n  q.y += q.x * 1664525u;\n  q = q ^ (q >> vec2u(16u));\n  q.x += q.y * 1664525u;\n  q.y += q.x * 1664525u;\n  q = q ^ (q >> vec2u(16u));\n  return q;\n}\n\nfn _vgsl_c0c432bf__realisticOceanHash2(c: vec2f) -> vec2f {\n  return vec2f(_vgsl_c0c432bf__realisticOceanPcg2(bitcast<vec2u>(vec2i(c)))) * (1.0 / 4294967296.0);\n}\n\n// Value noise, 0..1.\n fn _vgsl_c0c432bf__realisticOceanNoise(p: vec2f) -> f32 {\n  let i = floor(p);\n  let f = p - i;\n  let u = f * f * (3.0 - 2.0 * f);\n  let a = _vgsl_c0c432bf__realisticOceanHash2(i).x;\n  let b = _vgsl_c0c432bf__realisticOceanHash2(i + vec2f(1.0, 0.0)).x;\n  let c = _vgsl_c0c432bf__realisticOceanHash2(i + vec2f(0.0, 1.0)).x;\n  let d = _vgsl_c0c432bf__realisticOceanHash2(i + vec2f(1.0, 1.0)).x;\n  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);\n}\n\n// --- Surface -------------------------------------------------------------------------------------\n\n struct _vgsl_c0c432bf__RealisticOceanSurface {\n  normal: vec3f,\n  // Perceptual roughness for microfacet-water (a = roughness^2).\n  roughness: f32,\n  // Jacobian of the horizontal displacement of the drawn cascades (1 flat, < 1 compressed).\n  jacobian: f32,\n  // Weights the cascades were drawn with.\n  weights: vec3f,\n  // Normal for the sky's reflection, with the small fields faded early, and the mean per-axis slope\n  // variance that leaves out (to blur the reflection by).\n  skyNormal: vec3f,\n  skyLost: f32,\n}\n\n// The small fields (waves, ripples, micro octave) are kept at full strength until a pixel covers\n// SMALL_FADE_START of their texels and gone at SMALL_FADE_END: a slow fade keeps the sun's\n// sparkle far out, where the glints average out over the pixel instead of being replaced early by\n// a smooth, wide highlight.\nconst _vgsl_c0c432bf__SMALL_FADE_START: f32 = 4.0;\nconst _vgsl_c0c432bf__SMALL_FADE_END: f32 = 32.0;\n\n// Shading normal and glitter roughness at rest position p for a pixel whose footprint on the water\n// is `area` metres (square root of its area) and `long` metres along its longer axis; `mean` is\n// sqrt(area * long). The waves are faded by `area`; the ripples, whose slopes are steepest, by\n// `mean`; both slowly (SMALL_FADE_START to SMALL_FADE_END texels). The swell is faded quickly, from\n// 2 to 6 of its texels of `mean` (its slopes are gentle), so it is drawn to about 400 m and gone by\n// 800 m from a 3 m eye, before the long axis of a grazing pixel undersamples it into streaks along\n// the horizon. Each cascade\n// is drawn with `gain_i * fade_i`, so its variance is gain_i^2 * slopeVariance_i and its weight in\n// `fftOceanCascadesLostVariance` the fade; the micro octave (the example's own, not a cascade) adds\n// its own lost part, gain^2 (1 - fade^2) times the smallest field's variance, before\n// `microfacetWaterFilteredRoughness` turns the sum into the glitter's roughness.\n fn _vgsl_c0c432bf__realisticOceanSurface(\n  field0: texture_2d<f32>, field1: texture_2d<f32>, field2: texture_2d<f32>, samp: sampler,\n  sea: _vgsl_8572c5e8__FftOceanCascades, scene: _vgsl_c0c432bf__RealisticOceanScene, p: vec2f, area: f32, long: f32) -> _vgsl_c0c432bf__RealisticOceanSurface {\n  let mean = sqrt(area * long);\n  let fade = vec3f(_vgsl_8572c5e8__fftOceanCascadesFadeRange(sea, mean, 2.0, 6.0).x,\n    _vgsl_8572c5e8__fftOceanCascadesFadeRange(sea, area, _vgsl_c0c432bf__SMALL_FADE_START, _vgsl_c0c432bf__SMALL_FADE_END).y,\n    _vgsl_8572c5e8__fftOceanCascadesFadeRange(sea, mean, _vgsl_c0c432bf__SMALL_FADE_START, _vgsl_c0c432bf__SMALL_FADE_END).z);\n  let gain = scene.gain.xyz;\n  let w = gain * fade;\n  var shaded = sea;\n  shaded.choppyScale = sea.choppyScale * scene.gain.w;\n  let s = _vgsl_8572c5e8__fftOceanCascadesSample(field0, field1, field2, samp, shaded, w, p);\n\n  // The micro octave: the smallest field again, `micro.z` times smaller (height and push too, so\n  // its slopes keep their size) and turned, for the centimetre ripples near the camera. Its slope\n  // is added to the cascades' slope.\n  let c = scene.micro.xy;\n  var micro = shaded;\n  micro.patchSizes = vec3f(sea.patchSizes.z * scene.micro.z);\n  micro.heightScale = sea.heightScale * scene.micro.z;\n  micro.choppyScale = shaded.choppyScale * scene.micro.z;\n  let fadeMicro = _vgsl_8572c5e8__fftOceanCascadesFadeRange(micro, mean, _vgsl_c0c432bf__SMALL_FADE_START, _vgsl_c0c432bf__SMALL_FADE_END).x;\n  let wMicro = scene.micro.w * fadeMicro;\n  let q = vec2f(c.x * p.x - c.y * p.y, c.y * p.x + c.x * p.y);\n  let m = _vgsl_8572c5e8__fftOceanCascadesSample(field2, field2, field2, samp, micro, vec3f(wMicro, 0.0, 0.0), q);\n  let slopeA = -s.normal.xz / s.normal.y;\n  let slopeM = -m.normal.xz / m.normal.y;\n  let slope = slopeA + vec2f(c.x * slopeM.x + c.y * slopeM.y, -c.y * slopeM.x + c.x * slopeM.y);\n\n  let lost = _vgsl_8572c5e8__fftOceanCascadesLostVariance(gain * gain * scene.slopeVariance, fade)\n    + scene.micro.w * scene.micro.w * (1.0 - fadeMicro * fadeMicro) * scene.slopeVariance.z;\n  // The normal and lost variance of the sky's reflection: the small fields faded early (from 1 to\n  // 3 texels). The sun's sparse glints may stay sharp far out, but the sky reflected by waves\n  // finer than the pixel aliases into noise everywhere, so the reflection takes the pixel's mean\n  // normal and blurs by what that leaves out. The micro octave's slope is scaled by the ratio of\n  // the two fades (slopes are about linear in the weight).\n  let fadeSky = vec3f(fade.x, _vgsl_8572c5e8__fftOceanCascadesFadeRange(sea, area, 1.0, 3.0).y,\n    _vgsl_8572c5e8__fftOceanCascadesFadeRange(sea, mean, 1.0, 3.0).z);\n  let sky = _vgsl_8572c5e8__fftOceanCascadesSample(field0, field1, field2, samp, shaded, gain * fadeSky, p);\n  let fadeMicroSky = _vgsl_8572c5e8__fftOceanCascadesFadeRange(micro, mean, 1.0, 3.0).x;\n  let microRatio = select(0.0, fadeMicroSky / fadeMicro, fadeMicro > 0.0);\n  let slopeSky = -sky.normal.xz / sky.normal.y\n    + microRatio * vec2f(c.x * slopeM.x + c.y * slopeM.y, -c.y * slopeM.x + c.x * slopeM.y);\n  var out: _vgsl_c0c432bf__RealisticOceanSurface;\n  out.skyNormal = normalize(vec3f(-slopeSky.x, 1.0, -slopeSky.y));\n  out.skyLost = _vgsl_8572c5e8__fftOceanCascadesLostVariance(gain * gain * scene.slopeVariance, fadeSky)\n    + scene.micro.w * scene.micro.w * (1.0 - fadeMicroSky * fadeMicroSky) * scene.slopeVariance.z;\n  out.normal = normalize(vec3f(-slope.x, 1.0, -slope.y));\n  out.roughness = _vgsl_91cf03b2__microfacetWaterFilteredRoughness(scene.roughness, lost);\n  out.jacobian = s.foam;\n  out.weights = w;\n  return out;\n}\n\n// Light that enters a wave on its far side and leaves towards the eye through the thin upper part\n// (the green glow of a backlit crest). Not a paper's model: a translucency lobe in the spirit of\n// Barre-Brisebois and Bouchard (GDC 2011), taken on horizontal directions because a low sun's light\n// crosses the wave sideways: (eye looks towards the sun)^4, times how high the point is on the wave\n// (`height` metres above rest, full at `crest`), how sharp the crest is (`jacobian`) and how level\n// the eye's ray crosses it (the water it crosses is thin), times how much the face turns to the eye, fading\n// as the sun climbs (a high sun lights the body from above instead).\n fn _vgsl_c0c432bf__realisticOceanGlow(scene: _vgsl_c0c432bf__RealisticOceanScene, normal: vec3f, view: vec3f, sunDirection: vec3f,\n  sunLight: vec3f, height: f32, crest: f32, jacobian: f32) -> vec3f {\n  let v = normalize(vec3f(view.x, 0.0, view.z) + vec3f(0.0, 1e-4, 0.0));\n  let l = normalize(vec3f(sunDirection.x, 0.0, sunDirection.z) + vec3f(0.0, 1e-4, 0.0));\n  let back = saturate(dot(v, -l));\n  let back2 = back * back;\n  let up = saturate(height / crest);\n  // Only the thin top of a sharp crest: high, and squeezed (Jacobian below 1) by the choppy push.\n  let sharp = saturate((1.02 - jacobian) * 5.0);\n  // The eye sees light through thin water only when its ray crosses the crest nearly level: looking\n  // down more steeply, the ray dives into the body and the light is lost.\n  let level = 1.0 - smoothstep(0.06, 0.25, view.y);\n  let thin = up * up * (3.0 - 2.0 * up) * sharp * level;\n  let face = saturate(dot(normal, view) * 1.5);\n  let low = 1.0 - smoothstep(0.15, 0.6, sunDirection.y);\n  return scene.glow.rgb * sunLight * (scene.glow.w * back2 * back2 * thin * face * low);\n}\n\n// --- Sky -----------------------------------------------------------------------------------------\n\n// High thin clouds on a plane `CLOUD_HEIGHT` metres up, seen along `direction` (unit, from the eye).\n// Returns (in-scattered light, transmittance) for a sky colour `behind`: colour = behind * t + light.\nconst _vgsl_c0c432bf__CLOUD_HEIGHT: f32 = 7000.0;\n\n// `blur` is the angle (radians) one sample stands for: the pixel's for the sky, wider for a\n// reflection whose normal wobbles. Octaves finer than that footprint on the cloud plane are\n// replaced by their mean, so streaks near the horizon do not alias into single pixels.\n fn _vgsl_c0c432bf__realisticOceanCloudDensity(scene: _vgsl_c0c432bf__RealisticOceanScene, direction: vec3f, blur: f32) -> f32 {\n  if (direction.y <= 0.004) { return 0.0; }\n  let at = direction.xz * (_vgsl_c0c432bf__CLOUD_HEIGHT / direction.y) + vec2f(scene.time * 6.0, scene.time * 2.0);\n  // Metres of cloud plane one sample covers (stretched by 1 / y at grazing).\n  let footprint = blur * _vgsl_c0c432bf__CLOUD_HEIGHT / (direction.y * direction.y);\n  // Streaks: stretched along one axis, warped by a slower noise.\n  let c = vec2f(0.8, 0.6);\n  let r = vec2f(c.x * at.x - c.y * at.y, c.y * at.x + c.x * at.y);\n  var q = r * vec2f(1.0 / 9000.0, 1.0 / 2200.0);\n  q += 0.9 * vec2f(_vgsl_c0c432bf__realisticOceanNoise(q * 0.7 + 3.0), _vgsl_c0c432bf__realisticOceanNoise(q * 0.7 + 11.0));\n  var sum = 0.0;\n  var amp = 0.5;\n  var f = q;\n  var scale = footprint / 2200.0;\n  for (var i = 0; i < 5; i++) {\n    let keep = 1.0 - smoothstep(0.25, 0.8, scale);\n    sum += amp * mix(0.5, _vgsl_c0c432bf__realisticOceanNoise(f), keep);\n    f = f * vec2f(2.03, 2.31) + vec2f(1.7, 9.2);\n    scale *= 2.31;\n    amp *= 0.5;\n  }\n  let cover = scene.extra.x;\n  let d = smoothstep(1.0 - cover, 1.0 - cover + 0.35, sum);\n  // Far clouds sink into the haze.\n  return d * smoothstep(0.004, 0.09, direction.y);\n}\n\n fn _vgsl_c0c432bf__realisticOceanClouds(scene: _vgsl_c0c432bf__RealisticOceanScene, direction: vec3f, blur: f32, sunDirection: vec3f,\n  sunLight: vec3f, ambient: vec3f, behind: vec3f) -> vec3f {\n  let d = _vgsl_c0c432bf__realisticOceanCloudDensity(scene, direction, blur);\n  if (d <= 0.0) { return behind; }\n  let cosTheta = dot(direction, sunDirection);\n  // Henyey-Greenstein mixture: strong forward scattering near the sun, a little everywhere else.\n  let g = 0.75;\n  let hg = (1.0 - g * g) / (4.0 * _vgsl_c0c432bf__RO_PI * pow(1.0 + g * g - 2.0 * g * cosTheta, 1.5));\n  let phase = 0.7 * hg + 0.3 / (4.0 * _vgsl_c0c432bf__RO_PI);\n  let opacity = 0.6 * d;\n  let light = sunLight * (phase * 2.2 * scene.extra.y) + ambient * 1.6;\n  return behind * (1.0 - opacity) + light * opacity;\n}\n\n// --- Picture -------------------------------------------------------------------------------------\n\n// S. Hill's fit of the ACES RRT + ODT (2016), on exposed linear sRGB radiance; 0..1 out.\n \n\n// Linear 0..1 to the sRGB transfer curve, for outputs whose format does not encode on write.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\fft-ocean\\fft-ocean.wgsl\n// FFT ocean sampling, after J. Tessendorf, \"Simulating Ocean Water\", SIGGRAPH course notes\n// 2001/2004 (https://jtessen.people.clemson.edu/reports/papers_files/coursenotes2004.pdf).\n// Extracted from the surface shader of apps/docs/registry/examples/fft-ocean-surface. Pure primitive module:\n// functions only; the entry shader declares the field texture, the sampler and the uniforms.\n//\n// `field` is the primitive's 256 x 256 rgba16float texture: xyz = unscaled displacement (X, Y, Z) of the\n// patch, texel (x, z) = cell (x, z) of the field. `samp` must filter linearly and repeat in both\n// directions; the patch tiles. A rest position p = (x, z) in metres maps to uv = p / patchSize, so\n// the centre of texel (i, j) lies at p = ((i + 0.5), (j + 0.5)) * patchSize / 256, and p = (0, 0)\n// falls on the corner shared by texels 255 and 0 (bilinear mean of the four).\n//\n// Scaled displacement: (-X * choppyScale, Y * heightScale, -Z * choppyScale); the displaced point\n// is (p.x, 0, p.y) + scaled displacement. The minus signs make a positive choppyScale pull points\n// towards the crests (sharp crests, wide troughs), as in Tessendorf's choppy waves; with +X, +Z\n// the field of the copied passes spreads the crests and pinches the troughs instead.\n//\n// Normal and foam, from finite differences one texel (d = patchSize / 256 metres) apart, with\n// C = scaled(p), Dx = scaled(p + (d, 0)), Dz = scaled(p + (0, d)):\n//   tangentX = (d, 0, 0) + (Dx - C),  tangentZ = (0, 0, d) + (Dz - C)\n//   normal   = normalize(cross(tangentZ, tangentX)), flipped to point up (y >= 0)\n//   foam     = (1 + dDx/dx) (1 + dDz/dz) - (dDx/dz) (dDz/dx), with dDa/db = (Db - C).a / d\n// `foam` is the Jacobian determinant of the horizontal map, unclamped: 1 on a flat sea, below 1\n// where the choppy displacement compresses the surface (on the crests, for choppyScale > 0), at\n// or below 0 where it folds over. The experience picks the threshold (the example blends foam in\n// from 0.5 down to 0.175).\n\nconst _vgsl_8572c5e8__FFT_OCEAN_N: f32 = 256.0;\n// Footprint, in texels of a field, at which `fftOceanCascadesFade` starts to fade it and at which it is gone.\n\n\n\n// Fill with `fftOceanSurfaceUniform(ocean, scale)` from fft-ocean.ts.\n \n\n struct _vgsl_8572c5e8__FftOceanSample {\n  // Displaced point, in metres: (p.x, 0, p.y) + scaled displacement.\n  position: vec3f,\n  // Unit surface normal, y >= 0.\n  normal: vec3f,\n  // Jacobian of the horizontal displacement, unclamped (see the header).\n  foam: f32,\n}\n\n\n\n// Scaled displacement at the rest position `p` (metres, xz plane).\n \n\n// Displaced position, normal and foam factor at the rest position `p` (metres, xz plane).\n \n\n// --- Cascades -----------------------------------------------------------------------------------\n// Three fields of different patch sizes (largest first), each carrying its own band of wave\n// numbers (`createFftOceanCascades` in fft-ocean.ts), added together. Field i is sampled at\n// uv = p / patchSizes[i] with the same signs as `fftOceanDisplacement`. All three patch sizes must\n// be positive, also for a cascade whose weight is 0 (0 times a NaN sample is NaN).\n//\n// Normal and foam: each cascade's derivatives come from forward differences one of its own texels\n// apart, d_i = patchSizes[i] / 256, and the derivatives are added:\n//   tangentX = (1, 0, 0) + sum_i w_i (D_i(p + (d_i, 0)) - D_i(p)) / d_i\n//   tangentZ = (0, 0, 1) + sum_i w_i (D_i(p + (0, d_i)) - D_i(p)) / d_i\n//   normal   = normalize(cross(tangentZ, tangentX)), flipped to y >= 0\n//   foam     = tangentX.x * tangentZ.z - tangentX.z * tangentZ.x\n// With weights (1, 0, 0) this is `fftOceanSample` of field 0 divided through by d_0 (same normal\n// and foam up to rounding). 9 texture samples per call, all `textureSampleLevel(..., 0.0)`, so the\n// functions also run in a vertex shader.\n\n// Fill with `fftOceanCascadesUniform(sea, { height, choppy, weights })` from fft-ocean.ts.\n struct _vgsl_8572c5e8__FftOceanCascades {\n  // Patch side of each field, metres, largest first.\n  patchSizes: vec3f,\n  // Multiplier of the height Y (34 in the example).\n  heightScale: f32,\n  // Weight of each field in `fftOceanCascadesDisplacement`: 1 = the cascade counts fully, 0 = not\n  // at all. Default (1, 1, 0): the smallest field is too fine for a mesh.\n  weights: vec3f,\n  // Multiplier of the horizontal displacement, applied as -X, -Z (14 by default).\n  choppyScale: f32,\n}\n\nfn _vgsl_8572c5e8__fftOceanCascadeScaled(field: texture_2d<f32>, samp: sampler, sea: _vgsl_8572c5e8__FftOceanCascades, uv: vec2f) -> vec3f {\n  let d = textureSampleLevel(field, samp, uv, 0.0).xyz;\n  return vec3f(-d.x * sea.choppyScale, d.y * sea.heightScale, -d.z * sea.choppyScale);\n}\n\n// Sum of the scaled displacements at the rest position `p` (metres, xz plane), weighted by\n// `sea.weights`.\n fn _vgsl_8572c5e8__fftOceanCascadesDisplacement(\n  field0: texture_2d<f32>, field1: texture_2d<f32>, field2: texture_2d<f32>,\n  samp: sampler, sea: _vgsl_8572c5e8__FftOceanCascades, p: vec2f) -> vec3f {\n  return sea.weights.x * _vgsl_8572c5e8__fftOceanCascadeScaled(field0, samp, sea, p / sea.patchSizes.x)\n       + sea.weights.y * _vgsl_8572c5e8__fftOceanCascadeScaled(field1, samp, sea, p / sea.patchSizes.y)\n       + sea.weights.z * _vgsl_8572c5e8__fftOceanCascadeScaled(field2, samp, sea, p / sea.patchSizes.z);\n}\n\n// One cascade's contribution: weighted displacement at p and its weighted forward-difference\n// derivatives along x and z (per metre), from three samples.\nstruct _vgsl_8572c5e8__FftOceanCascadeTerm {\n  c: vec3f,\n  ddx: vec3f,\n  ddz: vec3f,\n}\n\nfn _vgsl_8572c5e8__fftOceanCascadeTerm(field: texture_2d<f32>, samp: sampler, sea: _vgsl_8572c5e8__FftOceanCascades, patchSize: f32, w: f32, p: vec2f) -> _vgsl_8572c5e8__FftOceanCascadeTerm {\n  let uv = p / patchSize;\n  let e = 1.0 / _vgsl_8572c5e8__FFT_OCEAN_N;\n  let d = patchSize / _vgsl_8572c5e8__FFT_OCEAN_N;\n  let dC = _vgsl_8572c5e8__fftOceanCascadeScaled(field, samp, sea, uv);\n  let dX = _vgsl_8572c5e8__fftOceanCascadeScaled(field, samp, sea, uv + vec2f(e, 0.0));\n  let dZ = _vgsl_8572c5e8__fftOceanCascadeScaled(field, samp, sea, uv + vec2f(0.0, e));\n  var t: _vgsl_8572c5e8__FftOceanCascadeTerm;\n  t.c = w * dC;\n  t.ddx = w * ((dX - dC) / d);\n  t.ddz = w * ((dZ - dC) / d);\n  return t;\n}\n\n// Displaced position, normal and foam at the rest position `p` (metres, xz plane), from the three\n// fields weighted by the `weights` argument; `sea.weights` is not used here, so a fragment shader\n// can shade with other weights (for instance faded by `fftOceanCascadesFade`) than the vertex\n// shader displaces with.\n fn _vgsl_8572c5e8__fftOceanCascadesSample(\n  field0: texture_2d<f32>, field1: texture_2d<f32>, field2: texture_2d<f32>,\n  samp: sampler, sea: _vgsl_8572c5e8__FftOceanCascades, weights: vec3f, p: vec2f) -> _vgsl_8572c5e8__FftOceanSample {\n  let t0 = _vgsl_8572c5e8__fftOceanCascadeTerm(field0, samp, sea, sea.patchSizes.x, weights.x, p);\n  let t1 = _vgsl_8572c5e8__fftOceanCascadeTerm(field1, samp, sea, sea.patchSizes.y, weights.y, p);\n  let t2 = _vgsl_8572c5e8__fftOceanCascadeTerm(field2, samp, sea, sea.patchSizes.z, weights.z, p);\n\n  let tX = vec3f(1.0, 0.0, 0.0) + t0.ddx + t1.ddx + t2.ddx;\n  let tZ = vec3f(0.0, 0.0, 1.0) + t0.ddz + t1.ddz + t2.ddz;\n  var n = normalize(cross(tZ, tX));\n  if (n.y < 0.0) { n = -n; }\n\n  var s: _vgsl_8572c5e8__FftOceanSample;\n  s.position = vec3f(p.x, 0.0, p.y) + t0.c + t1.c + t2.c;\n  s.normal = n;\n  s.foam = tX.x * tZ.z - tX.z * tZ.x;\n  return s;\n}\n\n// Weight factor per cascade for a pixel (or mesh cell) that covers `footprint` metres of water,\n// measured in texels of the field (patchSizes[i] / 256): 1 while it covers less than `start`\n// texels, 0 from `end` texels, smoothstep between (start < end). Multiply the weights by it to drop\n// fields too fine to be resolved. Use it for the two small fields only: field 0 holds waves up to\n// 265 m, and dropping it whole once a pixel covers `end` of its texels (1 m each) flattens the swell\n// far from the camera, so leave its weight alone: `vec3f(1.0, fade.yz)`.\n fn _vgsl_8572c5e8__fftOceanCascadesFadeRange(sea: _vgsl_8572c5e8__FftOceanCascades, footprint: f32, start: f32, end: f32) -> vec3f {\n  return vec3f(1.0) - smoothstep(vec3f(start), vec3f(end), vec3f(footprint) / (sea.patchSizes / _vgsl_8572c5e8__FFT_OCEAN_N));\n}\n\n// `fftOceanCascadesFadeRange` from 4 to 32 texels: a field is drawn in full while a pixel covers up\n// to 4 of its texels and is gone at 32. A short fade (1 to 3) removes the glitter's fine structure\n// early; a slow one keeps it and lets the noise it makes average out over the pixel.\n \n\n// Mean per-axis slope variance the shader no longer draws, given each field's variance\n// and the fraction of full strength it is drawn at.\n//   lost = sum_i variance[i] * (1 - clamp(weights[i], 0, 1)^2)\n// `variance` is `fftOceanCascadesSlopeVariance(sea, { height })` from fft-ocean.ts: half the total\n// slope variance E[(dY/dx)^2 + (dY/dz)^2] / 2 of each field's scaled height (times gain^2 when a\n// field is drawn with an extra gain). `weights` is the fade of each field, 0..1, the factor its\n// normals are drawn at (the `weights` argument of `fftOceanCascadesSample`), not `sea.weights`: a\n// field drawn at fraction w keeps w^2 of its slope variance, the rest is lost (independent scales\n// add their slope variances, Olano and Baker, \"LEAN Mapping\", 2010). Weights outside 0..1 are\n// clamped, so the result is never negative for variance >= 0. Feed the result to\n// `microfacetWaterFilteredRoughness` of microfacet-water.\n fn _vgsl_8572c5e8__fftOceanCascadesLostVariance(variance: vec3f, weights: vec3f) -> f32 {\n  let w = clamp(weights, vec3f(0.0), vec3f(1.0));\n  return dot(variance, vec3f(1.0) - w * w);\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\microfacet-water\\microfacet-water.wgsl\n// Colour of deep open water at one point of its surface. Pure primitive module: structs and functions\n// only; the entry shader declares the uniform, typed with `MicrofacetWater`, and builds an\n// `MicrofacetWaterLight` per pixel.\n//\n// Conventions: y up, world space, unit vectors. `normal` points out of the water, `view` from the\n// surface point towards the eye, `sunDirection` from the surface towards the sun. Radiance in,\n// radiance out, linear, same scale as the inputs; no tone mapping, no exposure.\n//\n// Terms, with N = normal, V = view, L = sunDirection, H = normalize(V + L), a = roughness^2\n// (Burley 2012 remapping), nv = max(dot(N, V), 1e-4), nl, nh, vh saturated dot products:\n// Fresnel, D and Vis are the functions of ggx-microfacet-brdf (imported below).\n//   Fresnel     F(c) = f0 + (1 - f0)(1 - c)^5                                  (Schlick 1994)\n//   GGX         D = a^2 / (pi (nh^2 (a^2 - 1) + 1)^2)                         (Walter et al. 2007)\n//   Visibility  Vis = 0.5 / (nl sqrt(nv^2 (1 - a^2) + a^2) + nv sqrt(nl^2 (1 - a^2) + a^2))\n//               (Heitz 2014 height-correlated G2 / (4 nl nv))\n//   specular    = sunLight * D * Vis * F(vh) * nl\n//   reflected   = F(nv) * skyReflection + specular\n//   body        = scatterColor * (skyAmbient + sunLight * nl / pi)\n//   crest       = scatterColor * sunLight * crestStrength * saturate(height / crestHeight)\n//                 * saturate(dot(V, -L))^4 * (0.5 - 0.5 dot(N, L))^2\n//   water       = reflected + (1 - F(nv)) * (body + crest)\n//   colour      = mix(water, foamColor * (skyAmbient + sunLight * nl / pi), saturate(foam))\n// The body and crest terms are this item's own approximation, not a paper's.\n\n \n  \n  \n  \n  \n  \n\nconst _vgsl_91cf03b2__MICROFACET_WATER_PI: f32 = 3.141592653589793;\n\n struct _vgsl_91cf03b2__MicrofacetWater {\n  // Colour of the light scattered back out of the water body, linear. Default (0.004, 0.016, 0.047).\n  scatterColor: vec3f,\n  // Perceptual roughness of the glitter, 0.08..1. Squared before use. Default 0.2.\n  roughness: f32,\n  // Colour of lit foam, linear. Default (0.85, 0.85, 0.85).\n  foamColor: vec3f,\n  // Reflectance at normal incidence. Default 0.02 (air-water).\n  f0: f32,\n  // Strength of the glow of wave tops lit from behind. Default 2.0.\n  crestStrength: f32,\n  // Height above rest, in metres, at which the crest glow is complete. Default 2.0.\n  crestHeight: f32,\n  _pad0: f32,\n  _pad1: f32,\n}\n\n struct _vgsl_91cf03b2__MicrofacetWaterLight {\n  // Unit direction from the surface towards the sun; may point below the horizon.\n  sunDirection: vec3f,\n  // Sun illuminance on a surface facing it.\n  sunLight: vec3f,\n  // Sky radiance, without the sun disc, from the direction `microfacetWaterReflect` returns.\n  skyReflection: vec3f,\n  // Sky irradiance on a horizontal surface divided by pi, without the sun.\n  skyAmbient: vec3f,\n}\n\n fn _vgsl_91cf03b2__microfacetWaterFresnel(cosTheta: f32, f0: f32) -> f32 {\n  return _vgsl_2afb8a93__ggxSchlickFresnel(cosTheta, f0);\n}\n\n fn _vgsl_91cf03b2__microfacetWaterReflect(normal: vec3f, view: vec3f) -> vec3f {\n  let r = reflect(-view, normal);\n  // Never look below the horizon: a wave facing away would otherwise reflect the sea's underside.\n  return select(r, normalize(vec3f(r.x, 0.02, r.z)), r.y < 0.02);\n}\n\n fn _vgsl_91cf03b2__microfacetWaterSunSpecular(\n  shading: _vgsl_91cf03b2__MicrofacetWater,\n  normal: vec3f,\n  view: vec3f,\n  sunDirection: vec3f,\n  sunLight: vec3f,\n) -> vec3f {\n  let a = _vgsl_2afb8a93__ggxAlphaFromRoughness(shading.roughness);\n  let sum = view + sunDirection;\n  let sum2 = dot(sum, sum);\n  let h = sum * inverseSqrt(max(sum2, 1e-8));\n  let ndl = dot(normal, sunDirection);\n  let nv = max(dot(normal, view), 1e-4);\n  let nl = saturate(ndl);\n  let vh = saturate(dot(view, h));\n\n  // The GGX terms of ggx-microfacet-brdf (D with |N x H|^2 for 1 - nh^2, height-correlated Smith).\n  // Below the surface (N.H <= 0, a view under the water's surface) this item has always used D at\n  // nh = 0, alpha^2 / pi, where the primitive returns the paper's 0: kept here so the glitter is unchanged.\n  let distribution = select(a * a / _vgsl_91cf03b2__MICROFACET_WATER_PI, _vgsl_2afb8a93__ggxDistribution(normal, h, a), dot(normal, h) > 0.0);\n  let visibility = _vgsl_2afb8a93__ggxVisibility(nv, nl, a);\n  let fresnel = _vgsl_91cf03b2__microfacetWaterFresnel(vh, shading.f0);\n  let specular = sunLight * (distribution * visibility * fresnel * nl);\n  return select(specular, vec3f(0.0), ndl <= 0.0 || sum2 < 1e-8);\n}\n\n// Roughness that includes waves too small to draw.\n// `lostVariance` is a mean per-axis slope variance.\n// GGX's alpha = roughness^2, and alpha^2 grows by the total (two-axis) slope variance of the waves\n// no longer drawn (Tokuyoshi and Kaplanyan, \"Improved Geometric Specular Antialiasing\", 2019,\n// without their cap):\n//   result = min((roughness^4 + 2 * max(lostVariance, 0))^(1/4), max(roughness, 1))\n// Never below `roughness`; at most 1, unless `roughness` is already above 1, which is returned\n// unchanged. Two square roots instead of pow (pow is undefined for a negative base). With nothing\n// lost (lostVariance <= 0) `roughness` itself is returned: sqrt(sqrt(r^4)) can be one f32 step away\n// from r, which would make a shader that passes 0 differ, after rounding, from one that does not\n// call this. Pass the result as `roughness` of a copy of the uniform:\n// `var s = shading; s.roughness = filtered;`.\n fn _vgsl_91cf03b2__microfacetWaterFilteredRoughness(roughness: f32, lostVariance: f32) -> f32 {\n  let r2 = roughness * roughness;\n  let a2 = r2 * r2 + 2.0 * max(lostVariance, 0.0);\n  let filtered = min(sqrt(sqrt(a2)), max(roughness, 1.0));\n  return select(filtered, roughness, lostVariance <= 0.0);\n}\n\n fn _vgsl_91cf03b2__microfacetWaterWater(\n  shading: _vgsl_91cf03b2__MicrofacetWater,\n  light: _vgsl_91cf03b2__MicrofacetWaterLight,\n  normal: vec3f,\n  view: vec3f,\n  height: f32,\n) -> vec3f {\n  let l = light.sunDirection;\n  let ndl = dot(normal, l);\n  let nl = saturate(ndl);\n  let fresnel = _vgsl_91cf03b2__microfacetWaterFresnel(max(dot(normal, view), 1e-4), shading.f0);\n\n  let specular = _vgsl_91cf03b2__microfacetWaterSunSpecular(shading, normal, view, l, light.sunLight);\n  let reflected = fresnel * light.skyReflection + specular;\n\n  let body = shading.scatterColor * (light.skyAmbient + light.sunLight * (nl / _vgsl_91cf03b2__MICROFACET_WATER_PI));\n  // Glow of wave tops seen against the sun: 0 at and below rest level, 0 looking away from the\n  // sun, largest on slopes facing away from it.\n  let back = saturate(dot(view, -l));\n  let back2 = back * back;\n  let away = 0.5 - 0.5 * ndl;\n  let crest = shading.scatterColor * light.sunLight\n    * (shading.crestStrength * saturate(height / shading.crestHeight) * (back2 * back2) * (away * away));\n  return reflected + (1.0 - fresnel) * (body + crest);\n}\n\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\ggx-microfacet-brdf\\ggx-microfacet-brdf.wgsl\n// The terms of a GGX microfacet BRDF. Pure primitive module: functions only, no uniforms, no bindings,\n// no entry points.\n//\n// Conventions: unit vectors (normalise after interpolation); `view` and `light` point away from the\n// surface; H = normalize(V + L); nv, nl, nh, vh, lh are dot products. `alpha` is the GGX width,\n// alpha = roughness^2 (Burley 2012) for a perceptual roughness in 0..1 (`ggxAlphaFromRoughness`). Every\n// function takes alpha except `ggxBurleyDiffuse`, which takes the perceptual roughness as Burley does.\n// Keep alpha above about 0.002: below it D overflows f32 at the peak. Local (tangent-space) vectors\n// are (tangent, bitangent, normal).\n//\n//   D(h)      = alpha^2 / (pi ((1 - nh^2) + nh^2 alpha^2)^2), 0 when N.H <= 0       (Walter et al. 2007)\n//   Vis       = G2 / (4 nl nv) = 0.5 / (nl sqrt(nv^2 (1 - a^2) + a^2) + nv sqrt(nl^2 (1 - a^2) + a^2))\n//                                                     (height-correlated Smith, Heitz 2014)\n//   G1(v)     = 2 nv / (nv + sqrt(a^2 + (1 - a^2) nv^2))                         (Heitz 2014)\n//   F(c)      = f0 + (1 - f0) (1 - sat(c))^5                                   (Schlick 1994)\n//   diffuse   = (1 / pi) (1 + (F90 - 1)(1 - nl)^5)(1 + (F90 - 1)(1 - nv)^5), F90 = 0.5 + 2 r lh^2  (Burley 2012)\n//   specular  = D Vis F(vh), nv = max(N.V, 1e-4); 0 when N.L <= 0 or V = -L\n//   D_aniso   = 1 / (pi ax ay ((hx/ax)^2 + (hy/ay)^2 + hz^2)^2), 0 when hz <= 0\n//   Vis_aniso = 0.5 / (lz sqrt((ax vx)^2 + (ay vy)^2 + vz^2) + vz sqrt((ax lx)^2 + (ay ly)^2 + lz^2))\n//   specular_aniso = D_aniso Vis_aniso F(vh), vz = max(vz, 1e-4); 0 when lz <= 0 or V = -L\n//\n// A BRDF times nl times the light gives the reflected radiance:\n//   radiance = (albedo * ggxBurleyDiffuse(...) + ggxSpecular(...)) * nl * lightColor\n\nconst _vgsl_2afb8a93__GGX_PI: f32 = 3.141592653589793;\n\n// The GGX alpha of a perceptual roughness (Burley 2012).\n fn _vgsl_2afb8a93__ggxAlphaFromRoughness(roughness: f32) -> f32 {\n  return roughness * roughness;\n}\n\n// GGX normal distribution D of the microfacet normal `halfVector` around `normal`.\n// 1 - nh^2 is taken as |N x H|^2, which keeps its precision in f32 at the peak where 1 - nh^2 cancels.\n// A half vector at or below the surface (N.H <= 0) gives 0, as in the paper (its positive\n// characteristic function).\n fn _vgsl_2afb8a93__ggxDistribution(normal: vec3f, halfVector: vec3f, alpha: f32) -> f32 {\n  let a2 = alpha * alpha;\n  let ndh = dot(normal, halfVector);\n  let nh = saturate(ndh);\n  let c = cross(normal, halfVector);\n  let oneMinusNh2 = select(1.0, dot(c, c), ndh > 0.0);\n  let d0 = oneMinusNh2 + nh * nh * a2;\n  return select(0.0, a2 / (_vgsl_2afb8a93__GGX_PI * d0 * d0), ndh > 0.0);\n}\n\n// Height-correlated Smith visibility G2 / (4 nl nv). Pass nv clamped above 0 (as `ggxSpecular` does).\n fn _vgsl_2afb8a93__ggxVisibility(nv: f32, nl: f32, alpha: f32) -> f32 {\n  let a2 = alpha * alpha;\n  return 0.5 / (nl * sqrt(nv * nv * (1.0 - a2) + a2) + nv * sqrt(nl * nl * (1.0 - a2) + a2));\n}\n\n// Smith masking G1 of one direction at cosine `nv` (the visible fraction of the microfacets).\n \n\n// Schlick's Fresnel for one reflectance at normal incidence; the cosine is clamped to 0..1.\n fn _vgsl_2afb8a93__ggxSchlickFresnel(cosTheta: f32, f0: f32) -> f32 {\n  let x = 1.0 - saturate(cosTheta);\n  let x2 = x * x;\n  return f0 + (1.0 - f0) * (x2 * x2 * x);\n}\n\n// Schlick's Fresnel for a colour f0 (a metal's reflectance).\n \n\n// Burley's diffuse factor: multiply by the albedo. `roughness` is perceptual, not alpha.\n \n\n// The specular BRDF D Vis F(vh) for a colour f0: multiply by nl and the light. 0 when the light is\n// below the surface (N.L <= 0) or straight behind the view (V = -L).\n \n\n// Anisotropic GGX D for a microfacet normal in the local frame; alpha = (along tangent, along bitangent).\n \n\n// Anisotropic height-correlated Smith visibility, view and light in the local frame, both with z > 0\n// (clamp z above 0 first, as `ggxSpecular` does with nv: at z = 0 for both it divides by zero).\n \n\n// The anisotropic specular BRDF D Vis F(vh) for a colour f0, view and light in the local frame\n// (tangent, bitangent, normal): multiply by light.z and the light. 0 when the light is below the\n// surface (z <= 0) or straight behind the view; view.z is clamped to 1e-4 like nv in `ggxSpecular`.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\jacobian-foam\\jacobian-foam.wgsl\n// Jacobian foam: where waves break, and a trail that fades for a few seconds afterwards.\n// Pure primitive module: structs and functions only; the entry shader declares the textures, samplers and uniforms.\n//\n// Where foam appears: J. Tessendorf, \"Simulating Ocean Water\", SIGGRAPH course notes 2001/2004,\n// section 4.6 \"Choppy waves\" (https://jtessen.people.clemson.edu/reports/papers_files/coursenotes2004.pdf):\n// the horizontal displacement folds the surface where the Jacobian determinant of x -> x + D(x)\n// falls below zero. A threshold above zero starts the foam before the fold.\n// How long it stays: this item's own design (an exponential fade kept in a texture), not a paper.\n//\n// Conventions: world y up, metres. Rest position p = (x, z); the patch covers `patchSize` metres\n// and repeats; uv = p / patchSize. The displacement texture holds the unscaled displacement in\n// rgb; `scale` multiplies it to metres, and the scaled horizontal displacement is\n// D = (scale.x * r, scale.z * b): D.x along world x (texture u), D.z along world z (texture v).\n// For fft-ocean pass scale = (-choppy, height, -choppy), the signs fftOceanDisplacement applies.\n//\n// The foam map is rg16float. A foam value f in 0..1 is stored as r = floor(f * 1024 + 0.5) / 1024\n// (a multiple of 1/1024, exact in a half float) and g = f - r (|g| <= 1/2048), so a slow fade does\n// not stall on half-float rounding. The foam is r + g, before and after linear filtering.\n\n// D(p): the scaled horizontal displacement at rest position p (metres), level 0, through `samp`\n// (linear, repeat). Returns (D.x, D.z).\n\n\n// Jacobian determinant of the horizontal map x -> x + D(x) at rest position p, by central\n// differences d = texelMetres apart (texelMetres = patchSize / displacement width):\n//   dDa/dx = (D(p + (d, 0)).a - D(p - (d, 0)).a) / (2 d),  dDa/dz = (D(p + (0, d)).a - D(p - (0, d)).a) / (2 d)\n//   J = (1 + dDx/dx) (1 + dDz/dz) - (dDx/dz) (dDz/dx)\n// 1 on a flat sea, below 1 where the surface is compressed, at or below 0 where it folds.\n// Uses textureSampleLevel, so it is valid in a vertex shader and in non-uniform control flow.\n \n\n// Foam of this instant: 0 for J >= threshold, 1 for J <= threshold - softness, linear between.\n// softness must be > 0.\n \n\n// One step of the trail: the previous foam decays by exp(-deltaSeconds / lifetime) (to 1/e after\n// `lifetime` seconds) and never drops below this instant's coverage. deltaSeconds 0 keeps it.\n \n\n// (r, g) to store in the rg16float map: r a multiple of 1/1024, g = foam - r.\n \n\n// The foam value of a texel (or of a filtered sample) of the map: r + g.\n fn _vgsl_cce6b003__jacobianFoamUnpack(texel: vec2f) -> f32 {\n  return texel.x + texel.y;\n}\n\n// The foam amount, 0..1, at rest position p (metres): the same p given to fftOceanSample, not the\n// displaced world position. `samp` must filter linearly and repeat (the item's `sampler`).\n// Uses textureSampleLevel, so it is valid in a vertex shader and in non-uniform control flow.\n fn _vgsl_cce6b003__jacobianFoamSample(map: texture_2d<f32>, samp: sampler, patchSize: f32, p: vec2f) -> f32 {\n  return _vgsl_cce6b003__jacobianFoamUnpack(textureSampleLevel(map, samp, p / patchSize, 0.0).rg);\n}\n\n// --- Lace: the density drawn as foam --------------------------------------------------------------\n//\n// This item's own design, tuned by eye in the realistic-ocean example, not a paper's model. The cell\n// noise is S. Worley, \"A Cellular Texture Basis Function\", SIGGRAPH 1996.\n\n// How the density is worn into lace. Fill it with `jacobianFoamLaceUniform` (32 bytes).\n struct _vgsl_cce6b003__JacobianFoamLace {\n  // Unit direction the wind blows towards, world [x, z]: the lace is stretched along it.\n  windDirection: vec2f,\n  // Metres across one cell of the lace.\n  cellSize: f32,\n  // Length of a cell along the wind over its width across it (>= 1).\n  stretch: f32,\n  // Half-width of the erosion edge, in density units (> 0).\n  softness: f32,\n  _pad0: f32,\n  _pad1: f32,\n  _pad2: f32,\n}\n\n// Integer hash (pcg-style): identical on every GPU.\nfn _vgsl_cce6b003__jacobianFoamPcg2(v: vec2u) -> vec2u {\n  var q = v * 1664525u + 1013904223u;\n  q.x += q.y * 1664525u;\n  q.y += q.x * 1664525u;\n  q = q ^ (q >> vec2u(16u));\n  q.x += q.y * 1664525u;\n  q.y += q.x * 1664525u;\n  q = q ^ (q >> vec2u(16u));\n  return q;\n}\n\n// Two values in 0..1 for the integer cell c.\nfn _vgsl_cce6b003__jacobianFoamHash2(c: vec2f) -> vec2f {\n  return vec2f(_vgsl_cce6b003__jacobianFoamPcg2(bitcast<vec2u>(vec2i(c)))) * (1.0 / 4294967296.0);\n}\n\n// Value noise, 0..1, smooth between integer lattice points.\nfn _vgsl_cce6b003__jacobianFoamNoise(p: vec2f) -> f32 {\n  let i = floor(p);\n  let f = p - i;\n  let u = f * f * (3.0 - 2.0 * f);\n  let a = _vgsl_cce6b003__jacobianFoamHash2(i).x;\n  let b = _vgsl_cce6b003__jacobianFoamHash2(i + vec2f(1.0, 0.0)).x;\n  let c = _vgsl_cce6b003__jacobianFoamHash2(i + vec2f(0.0, 1.0)).x;\n  let d = _vgsl_cce6b003__jacobianFoamHash2(i + vec2f(1.0, 1.0)).x;\n  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);\n}\n\n// Distances to the nearest and second-nearest feature point of a jittered grid (Worley 1996):\n// 9 hashes.\nfn _vgsl_cce6b003__jacobianFoamCells(p: vec2f) -> vec2f {\n  let i = floor(p);\n  let f = p - i;\n  var f1 = 8.0;\n  var f2 = 8.0;\n  for (var y = -1; y <= 1; y++) {\n    for (var x = -1; x <= 1; x++) {\n      let o = vec2f(f32(x), f32(y));\n      let r = o + _vgsl_cce6b003__jacobianFoamHash2(i + o) - f;\n      let d = dot(r, r);\n      if (d < f1) {\n        f2 = f1;\n        f1 = d;\n      } else if (d < f2) {\n        f2 = d;\n      }\n    }\n  }\n  return sqrt(vec2f(f1, f2));\n}\n\n// Visible foam, 0..1, from the density (0..1) `jacobianFoamSample` returns at rest position p (metres,\n// the same p). The density erodes a lacy structure of cells and threads, so thin old foam keeps only\n// threads and fresh dense foam is solid with holes. `footprint` is the metres of water one pixel\n// covers; let it grow at grazing angles, e.g. sqrt(sqrt(pixel area) * long axis), so a pixel row that\n// squeezes the cells counts as large. Once it covers a good part of a cell the structure fades to a\n// lace of cells four times larger, then to its mean, so threads never shrink to single pixels.\n// Cost: 3 cell lookups and 4 value-noise lookups near the camera, one more cell lookup far away.\n fn _vgsl_cce6b003__jacobianFoamLace(lace: _vgsl_cce6b003__JacobianFoamLace, density: f32, p: vec2f, footprint: f32) -> f32 {\n  let size = lace.cellSize;\n  let warp = vec2f(_vgsl_cce6b003__jacobianFoamNoise(p / (3.1 * size)), _vgsl_cce6b003__jacobianFoamNoise(p / (3.1 * size) + 17.3)) - 0.5;\n  // Lace in wind axes, stretched along the wind: the trails behind a crest are streaks.\n  let along = vec2f(dot(p, lace.windDirection), dot(p, vec2f(-lace.windDirection.y, lace.windDirection.x)));\n  let q = along / (size * vec2f(lace.stretch, 1.0)) + 1.4 * warp;\n  let big = _vgsl_cce6b003__jacobianFoamCells(q);\n  let small = _vgsl_cce6b003__jacobianFoamCells(q * 2.1 + 5.1);\n  // 0 at the centre of a cell (the dark holes of the lace), 1 towards its edges (the threads).\n  let open = smoothstep(0.08, 0.62, big.x);\n  let openSmall = smoothstep(0.1, 0.6, small.x);\n  let blotch = _vgsl_cce6b003__jacobianFoamNoise(p / (2.2 * size));\n  let structure = saturate(0.55 * open + 0.2 * openSmall + 0.45 * blotch - 0.1);\n  // Density the point needs to show foam: low on threads, high inside cells.\n  // Above 1 in the middle of cells, so even the densest foam keeps a few holes.\n  let need = mix(1.15, 0.3, structure);\n  let soft = lace.softness;\n  let laceShown = smoothstep(need - soft, need + soft, density) * smoothstep(0.18, 0.4, density);\n  // Thin foam lets the water through: opacity grows with the density above what the point needs.\n  let laceOpacity = laceShown * (0.55 + 0.45 * smoothstep(need, need + 0.35, density));\n  let resolved = 1.0 - smoothstep(0.1, 0.4, footprint / size);\n  if (resolved >= 1.0) { return laceOpacity; }\n  // Farther out the same erosion on cells four times larger, so a whitecap 50 to 200 m away still\n  // breaks into streaks and holes instead of a solid sheet; past that, its mean.\n  let coarse = 4.0 * size;\n  let cq = along / (coarse * vec2f(lace.stretch, 1.0)) + 0.8 * warp;\n  let coarseOpen = smoothstep(0.1, 0.7, _vgsl_cce6b003__jacobianFoamCells(cq).x);\n  let coarseStructure = saturate(0.6 * coarseOpen + 0.5 * _vgsl_cce6b003__jacobianFoamNoise(p / (2.5 * coarse)) - 0.1);\n  let coarseNeed = mix(1.5, 0.5, coarseStructure);\n  // Thinner than the near lace: a far patch is a mix of foam and the water between its threads.\n  let coarseLace = smoothstep(coarseNeed - 0.15, coarseNeed + 0.15, density) * smoothstep(0.18, 0.4, density)\n    * (0.35 + 0.25 * coarseStructure);\n  let mean = smoothstep(0.45, 1.0, density) * 0.4;\n  let coarseResolved = 1.0 - smoothstep(0.1, 0.4, footprint / coarse);\n  return mix(mix(mean, coarseLace, coarseResolved), laceOpacity, resolved);\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\sky-view-lut\\sky-view-lut.wgsl\n// Physically based clear sky: S. Hillaire, \"A Scalable and Production Ready Sky and Atmosphere\n// Rendering Technique\", EGSR 2020. Extracted from apps/docs/registry/examples/atmosphere/ (MIT), reduced to\n// the transmittance, multi-scattering and sky-view tables.\n//\n// Pure module: no bindings, no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up; the observer stands at (0, observerHeight, 0). Directions are unit\n// vectors; `direction` points from the observer out into the sky and `sunDirection` towards the sun.\n// Radiance is relative to `sunIlluminance`; every output is linear.\n\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_PI: f32 = 3.14159265358979;\n// Samples of the planet-shadow test start this far (km) above the sample point.\n \n \n const _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_WIDTH: f32 = 192.0;\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_HEIGHT: f32 = 108.0;\n\n// 128 bytes, eight rows of vec3f + f32. The caller's uniform; `skyViewLutUniform(sky)` fills it.\n struct _vgsl_1d0ab8be__SkyViewLut {\n  rayleighScattering: vec3f, rayleighScaleHeight: f32,\n  mieScattering: vec3f, mieScaleHeight: f32,\n  mieAbsorption: vec3f, mieG: f32,\n  ozoneAbsorption: vec3f, ozoneCenter: f32,\n  groundAlbedo: vec3f, ozoneWidth: f32,\n  sunIlluminance: vec3f, groundRadius: f32,\n  sunDirection: vec3f, atmosphereRadius: f32,\n  // Km from the planet centre: groundRadius + altitude / 1000.\n  observerHeight: f32, sunAngularRadius: f32, _pad0: f32, _pad1: f32,\n}\n\n// Scattering and extinction coefficients (per km) at one point.\n \n// Result of one integration along a ray: in-scattered luminance, transmittance to the ray's end, and\n// the fraction of light scattered once (the ratio of the multiple-scattering series).\n \n \n \n\n// ---------------------------------------------------------------------------------------------\n// What an experience calls.\n\n// Radiance of the sky seen along unit world `direction`, without the sun disc. Below the horizon\n// only the air between the observer and the ground: cover it, or clamp direction.y to 0 first.\n fn _vgsl_1d0ab8be__skyViewLutLuminance(sky: _vgsl_1d0ab8be__SkyViewLut, skyView: texture_2d<f32>, samp: sampler, direction: vec3f) -> vec3f {\n  let hitsGround = _vgsl_1d0ab8be__skyViewLutRaySphereRadial(sky.observerHeight, direction.y, sky.groundRadius) >= 0.0;\n  let lightViewCos = _vgsl_1d0ab8be__skyViewLutHorizontalCos(direction, sky.sunDirection);\n  let uv = _vgsl_1d0ab8be__skyViewLutSkyViewUv(sky, sky.observerHeight, direction.y, lightViewCos, hitsGround);\n  return textureSampleLevel(skyView, samp, uv, 0.0).rgb;\n}\n\n// Radiance of the sun disc along `direction`: sunIlluminance * T / solidAngle inside the disc,\n// smoothed over the outer 10% of its radius, 0 outside and 0 below the horizon. Not clamped.\n \n\n// Sunlight reaching the observer, per unit area facing the sun. Fades out as the disc sets: half\n// when its centre is on the horizon, 0 once the whole disc is below it.\n fn _vgsl_1d0ab8be__skyViewLutSunLight(sky: _vgsl_1d0ab8be__SkyViewLut, transmittance: texture_2d<f32>, samp: sampler) -> vec3f {\n  let r0 = sky.observerHeight;\n  let rg = sky.groundRadius;\n  // Cosine of the horizon's zenith angle.\n  let muH = -sqrt(max(0.0, (r0 - rg) * (r0 + rg))) / r0;\n  let a = sky.sunAngularRadius;\n  let visible = smoothstep(muH - a, muH + a, sky.sunDirection.y);\n  let t = _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, samp, r0, max(sky.sunDirection.y, muH));\n  return sky.sunIlluminance * t * visible;\n}\n\n// Mean sky radiance of five directions (the zenith and four 30 degrees above the horizon, every\n// 90 degrees of azimuth from the sun's): the sky irradiance on a horizontal surface over pi, without\n// the sun. Five lookups: call it per vertex or once per frame.\n fn _vgsl_1d0ab8be__skyViewLutAmbient(sky: _vgsl_1d0ab8be__SkyViewLut, skyView: texture_2d<f32>, samp: sampler) -> vec3f {\n  let horizontal = vec2f(sky.sunDirection.x, sky.sunDirection.z);\n  let lengthSquared = dot(horizontal, horizontal);\n  var forward = vec2f(1.0, 0.0);\n  if (lengthSquared >= 1e-12) { forward = horizontal / sqrt(lengthSquared); }\n  let side = vec2f(-forward.y, forward.x);\n  let c = 0.8660254037844386; // cos 30 degrees\n  let s = 0.5;                // sin 30 degrees\n  var sum = _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(0.0, 1.0, 0.0));\n  sum += _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(c * forward.x, s, c * forward.y));\n  sum += _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(c * side.x, s, c * side.y));\n  sum += _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(-c * forward.x, s, -c * forward.y));\n  sum += _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(-c * side.x, s, -c * side.y));\n  return sum * 0.2;\n}\n\n// NOT physical: an artistic fade of a distant surface into the sky just above the horizon, so a sea\n// does not end in a hard line. `direction` points from the eye to the surface point (unit);\n// `halfDistance` is the distance in metres at which half of `surface` has been replaced: the sky\n// takes 1 - 2^(-distance / halfDistance) of the result. Returns `surface` unchanged when\n// `distance <= 0` or `halfDistance <= 0`. A `direction` with no horizontal part (length under 1e-6)\n// fades towards the sun's azimuth, as skyViewLutLuminance reads such a direction (+x when the sun\n// has none either). Aerial perspective is not this: see the README.\n fn _vgsl_1d0ab8be__skyViewLutHorizonBlend(sky: _vgsl_1d0ab8be__SkyViewLut, skyView: texture_2d<f32>, samp: sampler, surface: vec3f, direction: vec3f, distance: f32, halfDistance: f32) -> vec3f {\n  if (distance <= 0.0 || halfDistance <= 0.0) { return surface; }\n  var towards = vec3f(direction.x, 0.003, direction.z);\n  let sun = vec2f(sky.sunDirection.x, sky.sunDirection.z);\n  let sunSquared = dot(sun, sun);\n  if (direction.x * direction.x + direction.z * direction.z < 1e-12) {\n    if (sunSquared >= 1e-12) {\n      towards = vec3f(sun.x, 0.0, sun.y) * inverseSqrt(sunSquared) + vec3f(0.0, 0.003, 0.0);\n    } else {\n      towards = vec3f(1.0, 0.003, 0.0);\n    }\n  }\n  let horizon = _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, normalize(towards));\n  return mix(surface, horizon, 1.0 - exp2(-distance / halfDistance));\n}\n\n// ---------------------------------------------------------------------------------------------\n// What the passes use.\n\n// Cosine between the horizontal parts of `a` and `b`; 1 when either has (almost) none.\n fn _vgsl_1d0ab8be__skyViewLutHorizontalCos(a: vec3f, b: vec3f) -> f32 {\n  let ha = vec2f(a.x, a.z);\n  let hb = vec2f(b.x, b.z);\n  let la = dot(ha, ha);\n  let lb = dot(hb, hb);\n  if (la < 1e-12 || lb < 1e-12) { return 1.0; }\n  return clamp(dot(ha, hb) / sqrt(la * lb), -1.0, 1.0);\n}\n\n// Nearest non-negative distance along unit `dir` from `origin` to the sphere of `radius` centred at\n// the origin, or -1 when the ray misses it. Written to keep its digits in f32: c = (r - R)(r + R)\n// instead of r^2 - R^2 (both about 4e7 here), and the near root as c / q instead of -b - sqrt(...).\n \n\n// The same distance for a ray from a point at radius `r` km on the y axis (the observer), with\n// `cosZenith` = dir.y. `r` is passed instead of taken as length(origin): near the planet's radius,\n// length(vec3f(0, r, 0)) can come back one f32 step (0.49 m) off at about a quarter of heights, which\n// moves a ground hit seen from a few metres up by 15 to 35%.\n fn _vgsl_1d0ab8be__skyViewLutRaySphereRadial(r: f32, cosZenith: f32, radius: f32) -> f32 {\n  let b = r * cosZenith;\n  let c = (r - radius) * (r + radius);\n  let delta = b * b - c;\n  if (delta < 0.0) { return -1.0; }\n  let root = sqrt(delta);\n  let q = -(b + select(-root, root, b >= 0.0));\n  if (q == 0.0) { return 0.0; }\n  let sol0 = q;\n  let sol1 = c / q;\n  if (sol0 < 0.0 && sol1 < 0.0) { return -1.0; }\n  if (sol0 < 0.0) { return max(0.0, sol1); }\n  if (sol1 < 0.0) { return max(0.0, sol0); }\n  return max(0.0, min(sol0, sol1));\n}\n\n \n\n// cosTheta = dot(dir, sunDir): 1 looking straight at the sun.\n \n\n// Cornette-Shanks; forward scattering peaks at cosTheta = 1.\n \n\n// Unit coordinate in [0, 1] to a coordinate that lands on the first and last texel centres.\n fn _vgsl_1d0ab8be__skyViewLutToSubUv(u: f32, resolution: f32) -> f32 { return (u + 0.5 / resolution) * (resolution / (resolution + 1.0)); }\n \n\n// Bruneton's parametrisation: u = distance to the top boundary, v = height. Used as is (no\n// half-texel correction); u = 1 is the ray that grazes the ground.\n fn _vgsl_1d0ab8be__skyViewLutTransmittanceUv(sky: _vgsl_1d0ab8be__SkyViewLut, viewHeight: f32, viewZenithCos: f32) -> vec2f {\n  let rg = sky.groundRadius;\n  let rt = sky.atmosphereRadius;\n  let h = sqrt(max(0.0, (rt - rg) * (rt + rg)));\n  let rho = sqrt(max(0.0, (viewHeight - rg) * (viewHeight + rg)));\n  let discriminant = viewHeight * viewHeight * (viewZenithCos * viewZenithCos - 1.0) + rt * rt;\n  let d = max(0.0, -viewHeight * viewZenithCos + sqrt(max(0.0, discriminant)));\n  let dMin = rt - viewHeight;\n  let dMax = rho + h;\n  return vec2f((d - dMin) / (dMax - dMin), rho / h);\n}\n\n// Inverse of skyViewLutTransmittanceUv, for the texel at `uv`.\n \n\n// Transmittance from height `viewHeight` (km from the centre) to the top of the atmosphere along\n// the direction with zenith cosine `viewZenithCos`. Below the horizon it clamps to the grazing ray.\n fn _vgsl_1d0ab8be__skyViewLutTransmittance(sky: _vgsl_1d0ab8be__SkyViewLut, transmittance: texture_2d<f32>, samp: sampler, viewHeight: f32, viewZenithCos: f32) -> vec3f {\n  return textureSampleLevel(transmittance, samp, _vgsl_1d0ab8be__skyViewLutTransmittanceUv(sky, viewHeight, viewZenithCos), 0.0).rgb;\n}\n\n// Psi(r, muS): multiple-scattering luminance for a unit sun. The published mapping (saturate then\n// sub-uv), which is not the exact inverse of the table's texel mapping; kept on purpose.\n \n\n// Sky-view table lookup: latitude folded at the horizon (v = 0.5) so the horizon keeps most texels;\n// u = 0 towards the sun's azimuth, u = 1 away from it.\n fn _vgsl_1d0ab8be__skyViewLutSkyViewUv(sky: _vgsl_1d0ab8be__SkyViewLut, viewHeight: f32, viewZenithCos: f32, lightViewCos: f32, hitsGround: bool) -> vec2f {\n  let rg = sky.groundRadius;\n  let vHorizon = sqrt(max(0.0, (viewHeight - rg) * (viewHeight + rg)));\n  let beta = acos(clamp(vHorizon / viewHeight, -1.0, 1.0));\n  let zenithHorizon = _vgsl_1d0ab8be__SKY_VIEW_LUT_PI - beta;\n  let viewZenith = acos(clamp(viewZenithCos, -1.0, 1.0));\n  var v = 0.0;\n  if (!hitsGround) {\n    v = 0.5 * (1.0 - sqrt(saturate(1.0 - viewZenith / zenithHorizon)));\n  } else {\n    v = 0.5 + 0.5 * sqrt(saturate((viewZenith - zenithHorizon) / beta));\n  }\n  let u = sqrt(saturate(0.5 - 0.5 * lightViewCos));\n  return vec2f(_vgsl_1d0ab8be__skyViewLutToSubUv(u, _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_WIDTH), _vgsl_1d0ab8be__skyViewLutToSubUv(v, _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_HEIGHT));\n}\n\n// Inverse of skyViewLutSkyViewUv, for the texel at `uv`.\n \n\n// One pass of Hillaire's integrator along the ray from `origin` (km) in unit `dir` to the nearest of\n// the ground and the top of the atmosphere. `phases`: Rayleigh + Mie phases, else isotropic.\n// `ground`: add the sunlit ground where the ray ends on it. `multi`: add the multi-scatter term read\n// from `multiScatter` (any texture may be passed when false). Scales with sky.sunIlluminance.\n \n",
	reflection: /* @__PURE__ */ t([
		1,
		[
			[
				"bindings",
				"entryPoints",
				"overrides",
				"featuresRequired",
				"aliases",
				"structs",
				"hostShareableLayouts"
			],
			[
				"group",
				"binding",
				"name",
				"mangledName",
				"type",
				"kind",
				"addressSpace",
				"struct",
				"layout",
				"bindingLayout"
			],
			[
				"kind",
				"name",
				"mangledName"
			],
			[
				"name",
				"mangledName",
				"members"
			],
			["name", "type"],
			[
				"kind",
				"columns",
				"rows",
				"element"
			],
			["kind", "name"],
			[
				"kind",
				"width",
				"element"
			],
			[
				"name",
				"mangledName",
				"layoutMode",
				"type",
				"align",
				"size",
				"members"
			],
			["kind", "buffer"],
			[
				"type",
				"hasDynamicOffset",
				"minBindingSize"
			],
			[
				"name",
				"offset",
				"align",
				"size",
				"type",
				"layout"
			],
			[
				"name",
				"mangledName",
				"layoutMode",
				"type",
				"align",
				"size"
			],
			[
				"group",
				"binding",
				"name",
				"mangledName",
				"type",
				"kind",
				"bindingLayout"
			],
			[
				"kind",
				"textureKind",
				"dimension",
				"sampleType"
			],
			["kind", "texture"],
			[
				"sampleType",
				"viewDimension",
				"multisampled"
			],
			["kind", "comparison"],
			["kind", "sampler"],
			["type"]
		],
		[
			[
				2,
				"identifier",
				"_vgsl_c0c432bf__RealisticOceanScene",
				"_vgsl_3541ac28___vgsl_c0c432bf__RealisticOceanScene"
			],
			[
				6,
				"scalar",
				"f32"
			],
			[
				5,
				"matrix",
				4,
				4,
				[1]
			],
			[
				4,
				"viewProjection",
				[2]
			],
			[
				7,
				"vector",
				3,
				[1]
			],
			[
				4,
				"cameraPosition",
				[4]
			],
			[
				4,
				"time",
				[1]
			],
			[
				4,
				"rayRight",
				[4]
			],
			[
				4,
				"hazeDistance",
				[1]
			],
			[
				4,
				"rayUp",
				[4]
			],
			[
				4,
				"roughness",
				[1]
			],
			[
				4,
				"rayForward",
				[4]
			],
			[
				4,
				"exposure",
				[1]
			],
			[
				4,
				"slopeVariance",
				[4]
			],
			[
				4,
				"adaptation",
				[1]
			],
			[
				7,
				"vector",
				4,
				[1]
			],
			[
				4,
				"glow",
				[15]
			],
			[
				4,
				"bubbles",
				[15]
			],
			[
				4,
				"extra",
				[15]
			],
			[
				4,
				"gain",
				[15]
			],
			[
				4,
				"micro",
				[15]
			],
			[
				-1,
				[3],
				[5],
				[6],
				[7],
				[8],
				[9],
				[10],
				[11],
				[12],
				[13],
				[14],
				[16],
				[17],
				[18],
				[19],
				[20]
			],
			[
				3,
				"_vgsl_c0c432bf__RealisticOceanScene",
				"_vgsl_3541ac28___vgsl_c0c432bf__RealisticOceanScene",
				[21]
			],
			[
				8,
				"scene",
				"scene",
				"wgsl-host-shareable-v1",
				[0],
				16,
				224,
				[-1, 2]
			],
			[
				10,
				"uniform",
				!1,
				224
			],
			[
				9,
				"buffer",
				[24]
			],
			[
				1,
				0,
				0,
				"scene",
				"scene",
				[0],
				"buffer",
				"uniform",
				[22],
				[23],
				[25]
			],
			[
				2,
				"identifier",
				"_vgsl_8572c5e8__FftOceanCascades",
				"_vgsl_3541ac28___vgsl_8572c5e8__FftOceanCascades"
			],
			[
				4,
				"patchSizes",
				[4]
			],
			[
				4,
				"heightScale",
				[1]
			],
			[
				4,
				"weights",
				[4]
			],
			[
				4,
				"choppyScale",
				[1]
			],
			[
				-1,
				[28],
				[29],
				[30],
				[31]
			],
			[
				3,
				"_vgsl_8572c5e8__FftOceanCascades",
				"_vgsl_3541ac28___vgsl_8572c5e8__FftOceanCascades",
				[32]
			],
			[
				12,
				"patchSizes",
				"patchSizes",
				"wgsl-host-shareable-v1",
				[4],
				16,
				12
			],
			[
				11,
				"patchSizes",
				0,
				16,
				12,
				[4],
				[34]
			],
			[
				12,
				"heightScale",
				"heightScale",
				"wgsl-host-shareable-v1",
				[1],
				4,
				4
			],
			[
				11,
				"heightScale",
				12,
				4,
				4,
				[1],
				[36]
			],
			[
				12,
				"weights",
				"weights",
				"wgsl-host-shareable-v1",
				[4],
				16,
				12
			],
			[
				11,
				"weights",
				16,
				16,
				12,
				[4],
				[38]
			],
			[
				12,
				"choppyScale",
				"choppyScale",
				"wgsl-host-shareable-v1",
				[1],
				4,
				4
			],
			[
				11,
				"choppyScale",
				28,
				4,
				4,
				[1],
				[40]
			],
			[
				-1,
				[35],
				[37],
				[39],
				[41]
			],
			[
				8,
				"sea",
				"sea",
				"wgsl-host-shareable-v1",
				[27],
				16,
				32,
				[42]
			],
			[
				10,
				"uniform",
				!1,
				32
			],
			[
				9,
				"buffer",
				[44]
			],
			[
				1,
				0,
				1,
				"sea",
				"sea",
				[27],
				"buffer",
				"uniform",
				[33],
				[43],
				[45]
			],
			[
				14,
				"texture",
				"texture_2d",
				"2d",
				[1]
			],
			[
				16,
				"unfilterable-float",
				"2d",
				!1
			],
			[
				15,
				"texture",
				[48]
			],
			[
				13,
				0,
				2,
				"field0",
				"field0",
				[47],
				"texture",
				[49]
			],
			[
				13,
				0,
				3,
				"field1",
				"field1",
				[47],
				"texture",
				[49]
			],
			[
				13,
				0,
				4,
				"field2",
				"field2",
				[47],
				"texture",
				[49]
			],
			[
				17,
				"sampler",
				!1
			],
			[19, "filtering"],
			[
				18,
				"sampler",
				[54]
			],
			[
				13,
				0,
				5,
				"fieldSampler",
				"fieldSampler",
				[53],
				"sampler",
				[55]
			],
			[
				13,
				0,
				6,
				"foamMap",
				"foamMap",
				[47],
				"texture",
				[49]
			],
			[
				13,
				0,
				7,
				"foamSampler",
				"foamSampler",
				[53],
				"sampler",
				[55]
			],
			[
				2,
				"identifier",
				"_vgsl_91cf03b2__MicrofacetWater",
				"_vgsl_3541ac28___vgsl_91cf03b2__MicrofacetWater"
			],
			[
				4,
				"scatterColor",
				[4]
			],
			[
				4,
				"foamColor",
				[4]
			],
			[
				4,
				"f0",
				[1]
			],
			[
				4,
				"crestStrength",
				[1]
			],
			[
				4,
				"crestHeight",
				[1]
			],
			[
				4,
				"_pad0",
				[1]
			],
			[
				4,
				"_pad1",
				[1]
			],
			[
				-1,
				[60],
				[10],
				[61],
				[62],
				[63],
				[64],
				[65],
				[66]
			],
			[
				3,
				"_vgsl_91cf03b2__MicrofacetWater",
				"_vgsl_3541ac28___vgsl_91cf03b2__MicrofacetWater",
				[67]
			],
			[
				12,
				"scatterColor",
				"scatterColor",
				"wgsl-host-shareable-v1",
				[4],
				16,
				12
			],
			[
				11,
				"scatterColor",
				0,
				16,
				12,
				[4],
				[69]
			],
			[
				12,
				"roughness",
				"roughness",
				"wgsl-host-shareable-v1",
				[1],
				4,
				4
			],
			[
				11,
				"roughness",
				12,
				4,
				4,
				[1],
				[71]
			],
			[
				12,
				"foamColor",
				"foamColor",
				"wgsl-host-shareable-v1",
				[4],
				16,
				12
			],
			[
				11,
				"foamColor",
				16,
				16,
				12,
				[4],
				[73]
			],
			[
				12,
				"f0",
				"f0",
				"wgsl-host-shareable-v1",
				[1],
				4,
				4
			],
			[
				11,
				"f0",
				28,
				4,
				4,
				[1],
				[75]
			],
			[
				12,
				"crestStrength",
				"crestStrength",
				"wgsl-host-shareable-v1",
				[1],
				4,
				4
			],
			[
				11,
				"crestStrength",
				32,
				4,
				4,
				[1],
				[77]
			],
			[
				12,
				"crestHeight",
				"crestHeight",
				"wgsl-host-shareable-v1",
				[1],
				4,
				4
			],
			[
				11,
				"crestHeight",
				36,
				4,
				4,
				[1],
				[79]
			],
			[
				12,
				"_pad0",
				"_pad0",
				"wgsl-host-shareable-v1",
				[1],
				4,
				4
			],
			[
				11,
				"_pad0",
				40,
				4,
				4,
				[1],
				[81]
			],
			[
				12,
				"_pad1",
				"_pad1",
				"wgsl-host-shareable-v1",
				[1],
				4,
				4
			],
			[
				11,
				"_pad1",
				44,
				4,
				4,
				[1],
				[83]
			],
			[
				-1,
				[70],
				[72],
				[74],
				[76],
				[78],
				[80],
				[82],
				[84]
			],
			[
				8,
				"shading",
				"shading",
				"wgsl-host-shareable-v1",
				[59],
				16,
				48,
				[85]
			],
			[
				10,
				"uniform",
				!1,
				48
			],
			[
				9,
				"buffer",
				[87]
			],
			[
				1,
				0,
				8,
				"shading",
				"shading",
				[59],
				"buffer",
				"uniform",
				[68],
				[86],
				[88]
			],
			[
				2,
				"identifier",
				"_vgsl_1d0ab8be__SkyViewLut",
				"_vgsl_3541ac28___vgsl_1d0ab8be__SkyViewLut"
			],
			[
				4,
				"rayleighScattering",
				[4]
			],
			[
				4,
				"rayleighScaleHeight",
				[1]
			],
			[
				4,
				"mieScattering",
				[4]
			],
			[
				4,
				"mieScaleHeight",
				[1]
			],
			[
				4,
				"mieAbsorption",
				[4]
			],
			[
				4,
				"mieG",
				[1]
			],
			[
				4,
				"ozoneAbsorption",
				[4]
			],
			[
				4,
				"ozoneCenter",
				[1]
			],
			[
				4,
				"groundAlbedo",
				[4]
			],
			[
				4,
				"ozoneWidth",
				[1]
			],
			[
				4,
				"sunIlluminance",
				[4]
			],
			[
				4,
				"groundRadius",
				[1]
			],
			[
				4,
				"sunDirection",
				[4]
			],
			[
				4,
				"atmosphereRadius",
				[1]
			],
			[
				4,
				"observerHeight",
				[1]
			],
			[
				4,
				"sunAngularRadius",
				[1]
			],
			[
				-1,
				[91],
				[92],
				[93],
				[94],
				[95],
				[96],
				[97],
				[98],
				[99],
				[100],
				[101],
				[102],
				[103],
				[104],
				[105],
				[106],
				[65],
				[66]
			],
			[
				3,
				"_vgsl_1d0ab8be__SkyViewLut",
				"_vgsl_3541ac28___vgsl_1d0ab8be__SkyViewLut",
				[107]
			],
			[
				8,
				"sky",
				"sky",
				"wgsl-host-shareable-v1",
				[90],
				16,
				128,
				[-1, 1]
			],
			[
				10,
				"uniform",
				!1,
				128
			],
			[
				9,
				"buffer",
				[110]
			],
			[
				1,
				0,
				9,
				"sky",
				"sky",
				[90],
				"buffer",
				"uniform",
				[108],
				[109],
				[111]
			],
			[
				13,
				0,
				10,
				"transmittance",
				"transmittance",
				[47],
				"texture",
				[49]
			],
			[
				13,
				0,
				11,
				"skyView",
				"skyView",
				[47],
				"texture",
				[49]
			],
			[
				13,
				0,
				12,
				"skySampler",
				"skySampler",
				[53],
				"sampler",
				[55]
			],
			[
				2,
				"identifier",
				"_vgsl_cce6b003__JacobianFoamLace",
				"_vgsl_3541ac28___vgsl_cce6b003__JacobianFoamLace"
			],
			[
				7,
				"vector",
				2,
				[1]
			],
			[
				4,
				"windDirection",
				[117]
			],
			[
				4,
				"cellSize",
				[1]
			],
			[
				4,
				"stretch",
				[1]
			],
			[
				4,
				"softness",
				[1]
			],
			[
				4,
				"_pad2",
				[1]
			],
			[
				-1,
				[118],
				[119],
				[120],
				[121],
				[65],
				[66],
				[122]
			],
			[
				3,
				"_vgsl_cce6b003__JacobianFoamLace",
				"_vgsl_3541ac28___vgsl_cce6b003__JacobianFoamLace",
				[123]
			],
			[
				12,
				"windDirection",
				"windDirection",
				"wgsl-host-shareable-v1",
				[117],
				8,
				8
			],
			[
				11,
				"windDirection",
				0,
				8,
				8,
				[117],
				[125]
			],
			[
				12,
				"cellSize",
				"cellSize",
				"wgsl-host-shareable-v1",
				[1],
				4,
				4
			],
			[
				11,
				"cellSize",
				8,
				4,
				4,
				[1],
				[127]
			],
			[
				12,
				"stretch",
				"stretch",
				"wgsl-host-shareable-v1",
				[1],
				4,
				4
			],
			[
				11,
				"stretch",
				12,
				4,
				4,
				[1],
				[129]
			],
			[
				12,
				"softness",
				"softness",
				"wgsl-host-shareable-v1",
				[1],
				4,
				4
			],
			[
				11,
				"softness",
				16,
				4,
				4,
				[1],
				[131]
			],
			[
				11,
				"_pad0",
				20,
				4,
				4,
				[1],
				[81]
			],
			[
				11,
				"_pad1",
				24,
				4,
				4,
				[1],
				[83]
			],
			[
				12,
				"_pad2",
				"_pad2",
				"wgsl-host-shareable-v1",
				[1],
				4,
				4
			],
			[
				11,
				"_pad2",
				28,
				4,
				4,
				[1],
				[135]
			],
			[
				-1,
				[126],
				[128],
				[130],
				[132],
				[133],
				[134],
				[136]
			],
			[
				8,
				"lace",
				"lace",
				"wgsl-host-shareable-v1",
				[116],
				8,
				32,
				[137]
			],
			[
				1,
				0,
				13,
				"lace",
				"lace",
				[116],
				"buffer",
				"uniform",
				[124],
				[138],
				[45]
			],
			[
				-1,
				[26],
				[46],
				[50],
				[51],
				[52],
				[56],
				[57],
				[58],
				[89],
				[112],
				[113],
				[114],
				[115],
				[139]
			],
			[-1],
			[
				4,
				"clip",
				[15]
			],
			[
				4,
				"world",
				[4]
			],
			[
				4,
				"rest",
				[117]
			],
			[
				4,
				"sunLight",
				[4]
			],
			[
				4,
				"ambient",
				[4]
			],
			[
				-1,
				[142],
				[143],
				[144],
				[145],
				[146],
				[12]
			],
			[
				3,
				"_vgsl_d1e97c50__VertexOut",
				"_vgsl_3541ac28___vgsl_d1e97c50__VertexOut",
				[147]
			],
			[
				4,
				"normal",
				[4]
			],
			[
				4,
				"jacobian",
				[1]
			],
			[
				4,
				"skyNormal",
				[4]
			],
			[
				4,
				"skyLost",
				[1]
			],
			[
				-1,
				[149],
				[10],
				[150],
				[30],
				[151],
				[152]
			],
			[
				3,
				"_vgsl_c0c432bf__RealisticOceanSurface",
				"_vgsl_3541ac28___vgsl_c0c432bf__RealisticOceanSurface",
				[153]
			],
			[
				4,
				"position",
				[4]
			],
			[
				4,
				"foam",
				[1]
			],
			[
				-1,
				[155],
				[149],
				[156]
			],
			[
				3,
				"_vgsl_8572c5e8__FftOceanSample",
				"_vgsl_3541ac28___vgsl_8572c5e8__FftOceanSample",
				[157]
			],
			[
				4,
				"c",
				[4]
			],
			[
				4,
				"ddx",
				[4]
			],
			[
				4,
				"ddz",
				[4]
			],
			[
				-1,
				[159],
				[160],
				[161]
			],
			[
				3,
				"_vgsl_8572c5e8__FftOceanCascadeTerm",
				"_vgsl_3541ac28___vgsl_8572c5e8__FftOceanCascadeTerm",
				[162]
			],
			[
				4,
				"skyReflection",
				[4]
			],
			[
				4,
				"skyAmbient",
				[4]
			],
			[
				-1,
				[103],
				[145],
				[164],
				[165]
			],
			[
				3,
				"_vgsl_91cf03b2__MicrofacetWaterLight",
				"_vgsl_3541ac28___vgsl_91cf03b2__MicrofacetWaterLight",
				[166]
			],
			[
				-1,
				[148],
				[22],
				[154],
				[158],
				[33],
				[163],
				[68],
				[167],
				[124],
				[108]
			],
			[
				-1,
				[23],
				[43],
				[86],
				[109],
				[138]
			],
			[
				0,
				[140],
				[-1, 0],
				[141],
				[141],
				[141],
				[168],
				[169]
			]
		],
		[170]
	], [
		nx,
		lb,
		h8
	]),
	sourceChecksum: "fnv1a64-utf16le-v1:989e44d128519530",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [
		{
			name: "realisticOceanExposure",
			resolvedName: "_vgsl_c0c432bf__realisticOceanExposure",
			parameterNames: [
				"scene",
				"sunDirection",
				"sunLight",
				"ambient"
			]
		},
		{
			name: "realisticOceanNoise",
			resolvedName: "_vgsl_c0c432bf__realisticOceanNoise",
			parameterNames: ["p"]
		},
		{
			name: "realisticOceanSurface",
			resolvedName: "_vgsl_c0c432bf__realisticOceanSurface",
			parameterNames: [
				"field0",
				"field1",
				"field2",
				"samp",
				"sea",
				"scene",
				"p",
				"area",
				"long"
			]
		},
		{
			name: "realisticOceanGlow",
			resolvedName: "_vgsl_c0c432bf__realisticOceanGlow",
			parameterNames: [
				"scene",
				"normal",
				"view",
				"sunDirection",
				"sunLight",
				"height",
				"crest",
				"jacobian"
			]
		},
		{
			name: "realisticOceanCloudDensity",
			resolvedName: "_vgsl_c0c432bf__realisticOceanCloudDensity",
			parameterNames: [
				"scene",
				"direction",
				"blur"
			]
		},
		{
			name: "realisticOceanClouds",
			resolvedName: "_vgsl_c0c432bf__realisticOceanClouds",
			parameterNames: [
				"scene",
				"direction",
				"blur",
				"sunDirection",
				"sunLight",
				"ambient",
				"behind"
			]
		},
		{
			name: "fftOceanCascadesDisplacement",
			resolvedName: "_vgsl_8572c5e8__fftOceanCascadesDisplacement",
			parameterNames: [
				"field0",
				"field1",
				"field2",
				"samp",
				"sea",
				"p"
			]
		},
		{
			name: "fftOceanCascadesSample",
			resolvedName: "_vgsl_8572c5e8__fftOceanCascadesSample",
			parameterNames: [
				"field0",
				"field1",
				"field2",
				"samp",
				"sea",
				"weights",
				"p"
			]
		},
		{
			name: "fftOceanCascadesFadeRange",
			resolvedName: "_vgsl_8572c5e8__fftOceanCascadesFadeRange",
			parameterNames: [
				"sea",
				"footprint",
				"start",
				"end"
			]
		},
		{
			name: "fftOceanCascadesLostVariance",
			resolvedName: "_vgsl_8572c5e8__fftOceanCascadesLostVariance",
			parameterNames: ["variance", "weights"]
		},
		{
			name: "microfacetWaterFresnel",
			resolvedName: "_vgsl_91cf03b2__microfacetWaterFresnel",
			parameterNames: ["cosTheta", "f0"]
		},
		{
			name: "microfacetWaterReflect",
			resolvedName: "_vgsl_91cf03b2__microfacetWaterReflect",
			parameterNames: ["normal", "view"]
		},
		{
			name: "microfacetWaterSunSpecular",
			resolvedName: "_vgsl_91cf03b2__microfacetWaterSunSpecular",
			parameterNames: [
				"shading",
				"normal",
				"view",
				"sunDirection",
				"sunLight"
			]
		},
		{
			name: "microfacetWaterFilteredRoughness",
			resolvedName: "_vgsl_91cf03b2__microfacetWaterFilteredRoughness",
			parameterNames: ["roughness", "lostVariance"]
		},
		{
			name: "microfacetWaterWater",
			resolvedName: "_vgsl_91cf03b2__microfacetWaterWater",
			parameterNames: [
				"shading",
				"light",
				"normal",
				"view",
				"height"
			]
		},
		{
			name: "ggxAlphaFromRoughness",
			resolvedName: "_vgsl_2afb8a93__ggxAlphaFromRoughness",
			parameterNames: ["roughness"]
		},
		{
			name: "ggxDistribution",
			resolvedName: "_vgsl_2afb8a93__ggxDistribution",
			parameterNames: [
				"normal",
				"halfVector",
				"alpha"
			]
		},
		{
			name: "ggxVisibility",
			resolvedName: "_vgsl_2afb8a93__ggxVisibility",
			parameterNames: [
				"nv",
				"nl",
				"alpha"
			]
		},
		{
			name: "ggxSchlickFresnel",
			resolvedName: "_vgsl_2afb8a93__ggxSchlickFresnel",
			parameterNames: ["cosTheta", "f0"]
		},
		{
			name: "jacobianFoamUnpack",
			resolvedName: "_vgsl_cce6b003__jacobianFoamUnpack",
			parameterNames: ["texel"]
		},
		{
			name: "jacobianFoamSample",
			resolvedName: "_vgsl_cce6b003__jacobianFoamSample",
			parameterNames: [
				"map",
				"samp",
				"patchSize",
				"p"
			]
		},
		{
			name: "jacobianFoamLace",
			resolvedName: "_vgsl_cce6b003__jacobianFoamLace",
			parameterNames: [
				"lace",
				"density",
				"p",
				"footprint"
			]
		},
		{
			name: "skyViewLutLuminance",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutLuminance",
			parameterNames: [
				"sky",
				"skyView",
				"samp",
				"direction"
			]
		},
		{
			name: "skyViewLutSunLight",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutSunLight",
			parameterNames: [
				"sky",
				"transmittance",
				"samp"
			]
		},
		{
			name: "skyViewLutAmbient",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutAmbient",
			parameterNames: [
				"sky",
				"skyView",
				"samp"
			]
		},
		{
			name: "skyViewLutHorizonBlend",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutHorizonBlend",
			parameterNames: [
				"sky",
				"skyView",
				"samp",
				"surface",
				"direction",
				"distance",
				"halfDistance"
			]
		},
		{
			name: "skyViewLutHorizontalCos",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutHorizontalCos",
			parameterNames: ["a", "b"]
		},
		{
			name: "skyViewLutRaySphereRadial",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutRaySphereRadial",
			parameterNames: [
				"r",
				"cosZenith",
				"radius"
			]
		},
		{
			name: "skyViewLutToSubUv",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutToSubUv",
			parameterNames: ["u", "resolution"]
		},
		{
			name: "skyViewLutTransmittanceUv",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutTransmittanceUv",
			parameterNames: [
				"sky",
				"viewHeight",
				"viewZenithCos"
			]
		},
		{
			name: "skyViewLutTransmittance",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutTransmittance",
			parameterNames: [
				"sky",
				"transmittance",
				"samp",
				"viewHeight",
				"viewZenithCos"
			]
		},
		{
			name: "skyViewLutSkyViewUv",
			resolvedName: "_vgsl_1d0ab8be__skyViewLutSkyViewUv",
			parameterNames: [
				"sky",
				"viewHeight",
				"viewZenithCos",
				"lightViewCos",
				"hitsGround"
			]
		}
	]
}), 
// realistic-ocean/examples/realistic-ocean/realistic-ocean.ts
ax = {
	exposure: 3,
	windSpeed: 12,
	foamThreshold: .96,
	bloomIntensity: .025,
	cloudCoverage: .5
}, ox = [
	1e3,
	120,
	15
], sx = [
	.0028,
	.0145,
	.019
], cx = [
	.9,
	.92,
	.93
], lx = [
	.06,
	.42,
	.36,
	.5
], ux = [
	.02,
	.07,
	.065,
	0
], dx = [
	.42,
	1,
	1,
	0
], fx = [
	1,
	1,
	1.5,
	1
], px = 51 * Math.PI / 180, mx = [
	1.02,
	1,
	.98
], hx = [
	.001998,
	.001998,
	.001998
], gx = [
	.0022,
	.0022,
	.0022
], _x = [Math.cos(Math.PI / 10), Math.sin(Math.PI / 10)];
async function e5(e, t) {
	let n = [t.size[0], t.size[1]], r = t.exposure ?? ax.exposure, i = t.bloomIntensity ?? ax.bloomIntensity, a = -1, o = a2({ windDirection: t.windDirection ?? _x }), s = await ay(e, {
		patchSizes: ox,
		smallWaveCutoff: .02,
		windSpeed: t.windSpeed ?? ax.windSpeed,
		...t.windDirection ? { windDirection: t.windDirection } : {}
	}), c = uy(s, { height: 34 }), l = await r2(e, {
		displacement: s.cascades[0].texture,
		patchSize: s.patchSizes[0],
		scale: [
			-16,
			34,
			-16
		],
		size: 1024,
		threshold: t.foamThreshold ?? ax.foamThreshold,
		softness: .06,
		lifetime: 5
	}), u = await p3(e, {
		sunDirection: t.sunDirection,
		altitude: 4,
		medium: {
			mieScattering: hx,
			mieAbsorption: gx
		}
	}), d = await n8(e, {
		sky: u,
		size: n,
		coverage: t.cloudCoverage ?? ax.cloudCoverage,
		seed: 3
	}), f = function(e, t) {
		let n = t.levels ?? 6, r = t.fireflySuppression ?? !1, i = t.intensity ?? .04, a = t.radius ?? 1;
		p4(i), m4(a);
		let o = op(e, {
			minFilter: "linear",
			magFilter: "linear",
			addressModeU: "clamp-to-edge",
			addressModeV: "clamp-to-edge"
		}), s = [t.size[0], t.size[1]], c = d(s), l = c.targets.length, u = !1;
		function d(t) {
			let s = l4(t, n), c = [], l = [];
			try {
				for (let t of s) c.push(s0(e, {
					size: t,
					format: s4,
					label: `pyramid-bloom-level-${c.length}`
				}));
				let n = c.map((n, i) => {
					let a = u_(e, i4, {
						label: `pyramid-bloom-down-${i}`,
						set: {
							samp: o,
							...i > 0 ? { src: c[i - 1] } : {},
							params: {
								texel: i > 0 ? c[i - 1].texelSize : [1 / t[0], 1 / t[1]],
								firefly: i === 0 && r ? 1 : 0
							}
						}
					});
					return l.push(a), a;
				}), u = c.slice(0, -1).map((t, n) => {
					let r = c[n + 1], i = u_(e, o4, {
						label: `pyramid-bloom-up-${n}`,
						blend: c4,
						set: {
							samp: o,
							src: r,
							params: {
								texel: r.texelSize,
								radius: a
							}
						}
					});
					return l.push(i), i;
				}), d = u_(e, n4, {
					label: "pyramid-bloom-composite",
					set: {
						samp: o,
						bloom: c[0],
						params: {
							intensity: i,
							scale: 1 / c.length
						}
					}
				});
				return l.push(d), {
					targets: c,
					down: n,
					up: u,
					composite: d
				};
			} catch (e) {
				throw d4({
					effects: l,
					targets: c
				}), e;
			}
		}
		function f(e) {
			if (u || !c) throw Error(`pyramid-bloom: ${e} called after dispose().`);
			return c;
		}
		function p(e, t) {
			let n = f("encodeBloom");
			if (t.format !== s4) throw Error(`pyramid-bloom: the input must be ${s4}, got ${t.format}.`);
			if (t.size[0] !== s[0] || t.size[1] !== s[1]) throw Error(`pyramid-bloom: the input is ${t.size[0]} x ${t.size[1]} but the pyramid was built for ${s[0]} x ${s[1]}; call resize([${t.size[0]}, ${t.size[1]}]) first.`);
			let { targets: r, down: i, up: a } = n;
			i[0].set({
				src: t,
				params: { texel: t.texelSize }
			});
			for (let t = 0; t < r.length; t++) e.pass(r[t], i[t]);
			for (let t = a.length - 1; t >= 0; t--) e.pass({
				target: r[t],
				clear: !1
			}, a[t]);
		}
		return {
			encode(e, t, n) {
				let r = f("encode");
				if (t === n) throw Error("pyramid-bloom: the input and the output must be different targets.");
				p(e, t), r.composite.set({ scene: t }), e.pass(n, r.composite);
			},
			encodeBloom: p,
			set(e) {
				let t = f("set");
				if (e.intensity !== void 0 && (p4(e.intensity), i = e.intensity, t.composite.set({ params: { intensity: i } })), e.radius !== void 0) {
					m4(e.radius), a = e.radius;
					for (let e of t.up) e.set({ params: { radius: a } });
				}
			},
			resize(e) {
				let t = f("resize");
				if (f4(e), e[0] === s[0] && e[1] === s[1]) return;
				let n = d(e);
				c = n, s = [e[0], e[1]], l = n.targets.length, d4({
					effects: u4(t),
					targets: t.targets
				});
			},
			dispose() {
				if (u) return;
				u = !0;
				let e = c;
				c = void 0, e && d4({
					effects: u4(e),
					targets: e.targets
				});
			},
			get texture() {
				return f("texture").targets[0];
			},
			get scale() {
				return 1 / l;
			},
			get levels() {
				return l;
			}
		};
	}(e, {
		size: n,
		intensity: i,
		fireflySuppression: !1
	}), p = s0(e, {
		size: n,
		format: "rgba16float",
		depth: "depth32float",
		label: "realistic-ocean-hdr"
	}), m = op(e, {
		minFilter: "linear",
		magFilter: "linear",
		addressModeU: "clamp-to-edge",
		addressModeV: "clamp-to-edge"
	}), h = fh(e, {
		shader: _8,
		vertices: 3,
		depth: !1,
		label: "realistic-ocean-sky",
		set: {
			transmittance: u.transmittance,
			skyView: u.skyView,
			skySampler: u.sampler,
			cloudView: d.view,
			cloudSampler: d.sampler
		}
	}), g = fh(e, {
		shader: ix,
		vertices: 1179648,
		cull: "none",
		depth: { compare: "greater" },
		label: "realistic-ocean-water",
		set: {
			sea: oy(s, {
				height: 34,
				choppy: 16,
				weights: [
					1,
					1,
					0
				]
			}),
			field0: s.cascades[0].texture,
			field1: s.cascades[1].texture,
			field2: s.cascades[2].texture,
			fieldSampler: s.sampler,
			foamSampler: l.sampler,
			shading: e4({
				roughness: .22,
				scatterColor: sx,
				foamColor: cx,
				crestStrength: 0
			}),
			transmittance: u.transmittance,
			skyView: u.skyView,
			skySampler: u.sampler
		}
	}), _ = u_(e, tx, {
		label: "realistic-ocean-tone-map",
		set: {
			hdr: p,
			bloom: f.texture,
			linearSampler: m
		}
	}), v = !1, y = (e) => {
		if (v) throw Error(`realisticOcean.${e}: the ocean was disposed.`);
	};
	return {
		hdr: p,
		encode(e, t, m) {
			if (y("encode"), m.size[0] !== n[0] || m.size[1] !== n[1]) throw RangeError(`realisticOcean.encode: output is ${m.size[0]} x ${m.size[1]}, the ocean was made for ${n[0]} x ${n[1]}; call resize first.`);
			let v = t.camera, b = Math.max(1, Math.round(v.position[1] * 2) / 2);
			b !== a && (a = b, u.set({ altitude: a }));
			let x = m3(u), S = o5(v, n, r, c, t.time);
			s.encode(e, t.time), l.encode(e, t.deltaSeconds), u.encode(e), d.encode(e, {
				time: t.time,
				camera: {
					position: v.position,
					rayForward: S.rayForward,
					rayRight: S.rayRight,
					rayUp: S.rayUp
				}
			}), h.set({
				scene: S,
				sky: x
			}), g.set({
				scene: S,
				sky: x,
				foamMap: l.texture,
				lace: o
			}), e.pass({
				target: p,
				clearDepth: 0
			}, (e) => {
				e.draw(h), e.draw(g);
			}), f.encodeBloom(e, p), _.set({ tone: {
				bloomIntensity: i,
				bloomScale: f.scale,
				encodeSrgb: +!m.format.endsWith("-srgb"),
				saturation: 1.25,
				balance: mx,
				vignette: .35
			} }), e.pass(m, _);
		},
		set(e) {
			y("set"), e.sunDirection && u.set({ sunDirection: e.sunDirection }), e.exposure !== void 0 && (r = e.exposure), e.bloomIntensity !== void 0 && (i = e.bloomIntensity), e.foamThreshold !== void 0 && l.set({ threshold: e.foamThreshold }), e.cloudCoverage !== void 0 && d.set({ coverage: e.cloudCoverage }), (e.windSpeed !== void 0 || e.windDirection !== void 0) && (s.set({
				...e.windSpeed === void 0 ? {} : { windSpeed: e.windSpeed },
				...e.windDirection ? { windDirection: e.windDirection } : {}
			}), e.windDirection && (o = a2({ windDirection: e.windDirection })), c = uy(s, { height: 34 }), l.reset());
		},
		resize(e) {
			y("resize"), (e[0] !== n[0] || e[1] !== n[1]) && (n = [e[0], e[1]], p.resize(n), f.resize(n), d.resize(n), h.set({ cloudView: d.view }), _.set({
				hdr: p,
				bloom: f.texture
			}));
		},
		reset() {
			y("reset"), l.reset();
		},
		dispose() {
			if (v) return;
			v = !0, h.dispose(), g.dispose(), _.dispose(), f.dispose(), d.dispose(), u.dispose(), l.dispose(), s.dispose();
			let e = p;
			if (e.destroy) e.destroy();
			else for (let e of p.colors) e.destroy();
		}
	};
}
var t5 = (e, t) => [
	e[0] - t[0],
	e[1] - t[1],
	e[2] - t[2]
], n5 = (e, t) => [
	e[1] * t[2] - e[2] * t[1],
	e[2] * t[0] - e[0] * t[2],
	e[0] * t[1] - e[1] * t[0]
], r5 = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2], i5 = (e) => {
	let t = Math.hypot(e[0], e[1], e[2]);
	return [
		e[0] / t,
		e[1] / t,
		e[2] / t
	];
}, a5 = (e, t) => [
	e[0] * t,
	e[1] * t,
	e[2] * t
];
function o5(e, t, n, r, i = 0) {
	let a = e.position, o = i5(t5(e.target, a)), s = i5(n5(o, [
		0,
		1,
		0
	])), c = n5(s, o), l = t[0] / t[1], u = Math.tan((e.fov ?? 40) * Math.PI / 360), d = 1 / u, f = [
		s[0],
		c[0],
		-o[0],
		0,
		s[1],
		c[1],
		-o[1],
		0,
		s[2],
		c[2],
		-o[2],
		0,
		-r5(s, a),
		-r5(c, a),
		r5(o, a),
		1
	], p = [
		d / l,
		0,
		0,
		0,
		0,
		d,
		0,
		0,
		0,
		0,
		0,
		-1,
		0,
		0,
		.1,
		0
	], m = /* @__PURE__ */ new Float32Array(16);
	for (let e = 0; e < 4; e++) for (let t = 0; t < 4; t++) {
		let n = 0;
		for (let r = 0; r < 4; r++) n += p[r * 4 + t] * f[e * 4 + r];
		m[e * 4 + t] = n;
	}
	return {
		viewProjection: m,
		cameraPosition: [
			a[0],
			a[1],
			a[2]
		],
		time: i,
		rayRight: a5(s, u * l),
		hazeDistance: 2500,
		rayUp: a5(c, u),
		roughness: .22,
		rayForward: o,
		exposure: n,
		slopeVariance: [
			r[0],
			r[1],
			r[2]
		],
		adaptation: .3333333333333333,
		glow: lx,
		bubbles: ux,
		extra: dx,
		gain: fx,
		micro: [
			Math.cos(px),
			Math.sin(px),
			.19,
			1
		]
	};
}
// src/test-mode-ocean.ts
var s5 = !1, c5;
(async function() {
	if (s5 || !window.chaoxiTestMode?.active || !navigator.gpu) return;
	let e = document.createElement("canvas");
	e.className = "test-mode-ocean-canvas", e.setAttribute("aria-hidden", "true"), e.tabIndex = -1, document.body.prepend(e), document.body.classList.add("chaoxi-test-ocean"), document.documentElement.classList.add("chaoxi-test-ocean-active");
	let t, n, r, i, a, o = !1, s = () => {
		o || (o = !0, r?.(), a?.(), n?.dispose(), i?.(), t?.dispose(), e.remove(), document.body.classList.remove("chaoxi-test-ocean"), document.documentElement.classList.remove("chaoxi-test-ocean-active"));
	};
	c5 = s;
	try {
		if (t = await tv(), s5 || o) {
			t.dispose(), s();
			return;
		}
		let c = ef(t, e, {
			dpr: [1, 1.25],
			label: "chaoxi-test-mode-ocean"
		});
		i = () => c.dispose();
		let l = () => [c.size[0], c.size[1]];
		if (n = await e5(t, {
			size: l(),
			sunDirection: [
				0,
				Math.sin(2.6 * Math.PI / 180),
				-Math.cos(2.6 * Math.PI / 180)
			],
			windSpeed: 4,
			cloudCoverage: .77,
			exposure: 1.3,
			bloomIntensity: .018
		}), s5 || o) {
			s();
			return;
		}
		let u = h_(t), d = {
			position: [
				0,
				8,
				0
			],
			target: [
				0,
				0,
				-100
			],
			fov: 48
		}, f = (e, t, r) => {
			s5 || o || !n || n.encode(e, {
				time: t,
				deltaSeconds: r,
				camera: d
			}, c);
		}, p = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		if (a = c.onResize(() => {
			n?.resize(l()), p && d1(t, (e) => f(e, 0, 0));
		}), p) d1(t, (e) => f(e, 0, 0));
		else {
			let e = f1(t, (e) => {
				document.hidden || f(e, u.time, Math.min(u.deltaTime, .1));
			});
			r = () => e.stop();
		}
		t.lost.then(() => s());
	} catch (e) {
		console.warn("測試模式海景背景無法啟動：", e), s();
	}
})(), window.addEventListener("pagehide", () => {
	s5 = !0, c5?.();
}, { once: !0 });
