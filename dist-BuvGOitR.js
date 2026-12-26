// node_modules/@vgpu/core/dist/errors.js
var mt = class extends Error {
	code;
	severity;
	fix;
	where;
	cause;
	detail;
	constructor(e) {
		super(e.message, { cause: e.cause }), this.name = "VGPUError", this.code = e.code, this.severity = e.severity ?? "error", this.fix = e.fix, this.where = e.where, this.cause = e.cause, this.detail = e.detail;
	}
}, A = class extends mt {
	constructor(e) {
		super({
			...e,
			severity: "error"
		}), this.name = "ValidationError";
	}
}, 
// node_modules/@vgpu/core/dist/gpu-constants.js
cr = {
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
function iu(e) {
	let t = globalThis.GPUBufferUsage;
	return e.reduce((e, n) => e | function(e, t) {
		let n = e.toUpperCase();
		return t?.[n] ?? cr[e];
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
		if (t && t.gpu !== this.device.gpu) throw new A({
			code: "VGPU-BUFFER-DEVICE-MISMATCH",
			message: "Buffer belongs to a different GPU device.",
			where: e
		});
		if (this.destroyed) throw new A({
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
			throw e instanceof A || this.ownership !== "external" ? e : p("Buffer.read", "The external GPUBuffer rejected the read operation.", e);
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
		if ((this.gpu.usage & iu([r])) === 0) throw p(`Buffer.${e}`, `External buffer is missing ${r.toUpperCase()} usage.`);
	}
};
function p(e, t, n) {
	return new A({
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
function ee(e, t) {
	let n = 0;
	for (let r = t; r !== void 0; r = e()) if (r === "{") n++;
	else if (r === "}" && n > 0 && --n === 0) return;
	else if (r === ";" && n === 0) return;
}
function g(e, t, n) {
	let r = (e) => {
		throw new A({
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
function _(e, t, n) {
	let r = Math.min(t ?? 0xffffffff, 0xffffffff);
	if (!Number.isSafeInteger(e) || e <= 0 || e > r) throw new A({
		code: "VGPU-CORE-TEXTURE-READ-INVALID",
		where: n,
		message: `Readback allocation of ${e} bytes exceeds the supported limit (${r}).`,
		fix: "Read a smaller region or a higher mip level."
	});
}
// node_modules/@vgpu/core/dist/readback.js
var v = iu(["copy_dst", "map_read"]), te = class {
	device;
	constructor(e) {
		this.device = e;
	}
	async read(e, t, n) {
		if (s(e)) return e.__vgpuMockBytes.slice(n, n + t).buffer;
		let r = this.device.createBuffer({
			size: t,
			usage: v
		});
		try {
			let a = this.device.createCommandEncoder();
			a.copyBufferToBuffer(e, n, r, 0, t), this.device.queue.submit([a.finish()]), await r.mapAsync(i());
			let o = r.getMappedRange().slice(0);
			return y(r), o;
		} finally {
			ne(r);
		}
	}
	async readTexture(e, t) {
		let n = b(e.format, "Readback.readTexture"), r = g(e, t, "Readback.readTexture"), [a, o, s] = r.size, l = n.bytesPerPixel, u = function(e, t) {
			return Math.ceil(e / t) * t;
		}(a * l, 256), d = u * o * s;
		if (_(d, this.device.limits?.maxBufferSize, "Readback.readTexture"), c(e)) {
			let t = e.__vgpuMockMips?.[r.mipLevel] ?? (r.mipLevel === 0 ? e.__vgpuMockBytes : void 0);
			if (!t) throw Error("Mock texture has no storage for the selected mip.");
			return function(e, t, n) {
				let { size: [r, i, a], origin: [o, s, c], extent: l } = t, u = r * n.bytesPerPixel, d = new Uint8Array(u * i * a);
				for (let t = 0; t < a; t++) for (let r = 0; r < i; r++) {
					let a = (((c + t) * l[1] + s + r) * l[0] + o) * n.bytesPerPixel;
					d.set(e.subarray(a, a + u), (t * i + r) * u);
				}
				return n.swizzle === "bgra-to-rgba" && ce(d), d;
			}(t, r, n);
		}
		let f = this.device.createBuffer({
			size: d,
			usage: v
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
			y(f);
		} finally {
			ne(f);
		}
		return n.swizzle === "bgra-to-rgba" && ce(p), p;
	}
	destroy() {}
};
function y(e) {
	try {
		e.unmap();
	} catch {}
}
function ne(e) {
	try {
		e.destroy();
	} catch {}
}
var re = {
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
function b(e, t) {
	let n = re[e];
	if (n) return n;
	throw new A({
		code: "VGPU-CORE-UNSUPPORTED-FORMAT",
		message: `Texture.read does not support format ${e}. Supported formats: ${Object.keys(re).join(", ")}.`,
		where: t
	});
}
function ie(e, t, n = "Texture.readFloats") {
	let r = b(t, n), i = r.bytesPerPixel / r.components, a = Math.floor(e.byteLength / i), o = new Float32Array(a);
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
		if (!oe) {
			oe = /* @__PURE__ */ new Float32Array(65536);
			for (let e = 0; e < 65536; e++) oe[e] = se(e);
		}
		return oe;
	}();
	if (ae && e.byteOffset % 2 == 0) {
		let t = new Uint16Array(e.buffer, e.byteOffset, a);
		for (let e = 0; e < a; e++) o[e] = c[t[e]];
	} else for (let e = 0; e < a; e++) o[e] = c[s.getUint16(e * 2, !0)];
	return o;
}
var ae = new Uint8Array(new Uint16Array([1]).buffer)[0] === 1, oe;
function se(e) {
	let t = e & 32768 ? -1 : 1, n = e >> 10 & 31, r = e & 1023;
	return n === 0 ? t * r * 2 ** -24 : n === 31 ? r === 0 ? t * 1e400 : NaN : t * (r + 1024) * 2 ** (n - 25);
}
function ce(e) {
	for (let t = 0; t < e.length; t += 4) {
		let n = e[t];
		e[t] = e[t + 2], e[t + 2] = n;
	}
}
// node_modules/@vgpu/core/dist/queue.js
var le = class {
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
ue = class {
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
de = /* @__PURE__ */ new Set([
	"copy_src",
	"copy_dst",
	"texture_binding",
	"storage_binding",
	"render_attachment"
]), fe = /* @__PURE__ */ new Set([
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
]), pe = /* @__PURE__ */ new Set([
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
function me(e) {
	return Object.freeze({
		...e,
		size: Object.freeze([...e.size]),
		usage: Object.freeze([...e.usage]),
		...e.viewFormats === void 0 ? {} : { viewFormats: Object.freeze([...e.viewFormats]) }
	});
}
function he(e) {
	return [
		e.size[0],
		e.kind === "1d" ? 1 : e.size[1],
		e.kind === "2d-array" ? e.layers : e.kind === "3d" ? e.size[2] : 1
	];
}
function ge(e) {
	return typeof e == "number" && Number.isSafeInteger(e) && e > 0;
}
// node_modules/@vgpu/core/dist/texture.js
var _e = Symbol.for("vgpu/Texture"), x = class {
	device;
	ownership;
	[_e] = !0;
	destroySignal = new d();
	identity = u("texture");
	currentGpu;
	currentOptions;
	defaultView = null;
	destroyed = !1;
	constructor(e, t, n, r = "owned") {
		this.device = e, this.ownership = r, this.currentGpu = t, this.currentOptions = me(n);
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
		let t = b(this.options.format, "Texture.readFloats"), { size: n } = g(this.gpu, e, "Texture.readFloats");
		return _(n[0] * n[1] * n[2] * t.components * 4, this.device.gpu.limits?.maxBufferSize, "Texture.readFloats"), ie(await this.read(e), this.options.format);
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
		if (this.destroyed) throw new A({
			code: "VGPU-CORE-TEXTURE-DESTROYED",
			message: "Texture is destroyed",
			where: e
		});
		this.device.assertUsable?.(e);
	}
}, 
// node_modules/@vgpu/core/dist/device.js
et = class {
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
		this.isCompatibilityMode = i.isCompatibilityMode ?? !1, this.queue = new le(e.queue, (e) => this.#e(e)), this.readback = new te(e);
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
						ee(n, e);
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
		return new ue(this.gpu.createShaderModule({ code: t.wgsl }), t);
	}
	createTexture(e) {
		this.#e("Device.createTexture"), function(e, t) {
			let n = (e, t, n) => {
				throw new A({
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
			Array.isArray(e.size) && e.size.length === r && Array.from(e.size).every(ge) || n("VGPU-TEXTURE-SIZE-REQUIRED", `Texture ${e.kind} needs ${r} positive integer spatial dimensions.`, "Pass size with exactly the spatial dimensions of kind; put array layers in layers."), (e.kind === "2d-array" ? !ge(e.layers) : e.layers !== void 0) && n("VGPU-TEXTURE-LAYERS-INVALID", "Only 2d-array textures take a positive integer layers count.", "Use kind: \"2d-array\", size: [width, height], layers: count."), Array.isArray(e.usage) && e.usage.length !== 0 && Array.from(e.usage).every((e) => de.has(e)) || n("VGPU-TEXTURE-USAGE-REQUIRED", "Texture usage must be a nonempty list of known capabilities.", "Pass explicit usage, such as [\"texture_binding\", \"copy_dst\"]. No capabilities are added automatically."), typeof e.format == "string" && e.format || n("VGPU-TEXTURE-FORMAT-REQUIRED", "Texture format is required.", "Pass an explicit GPUTextureFormat, such as \"rgba16float\".");
			let i = e.mipLevelCount ?? 1, a = e.kind === "1d" ? 1 : Math.floor(Math.log2(Math.max(...e.size))) + 1;
			(!ge(i) || i > a) && n("VGPU-TEXTURE-MIPS-INVALID", `mipLevelCount must be between 1 and ${a}.`, "Omit mipLevelCount for the base level, or request a valid allocation count. Contents are not generated automatically.");
			let o = e.sampleCount ?? 1;
			o !== 1 && o !== 4 && n("VGPU-TEXTURE-SAMPLES-INVALID", "sampleCount must be 1 or 4.", "Omit sampleCount for single-sample storage."), o === 4 && (e.kind !== "2d" || i !== 1 || !e.usage.includes("render_attachment") || e.usage.includes("storage_binding")) && n("VGPU-TEXTURE-SAMPLES-INVALID", "MSAA requires a 2d render attachment with one mip and no storage_binding.", "Use a single-sample texture for storage, arrays or volumes; resolve MSAA into a separate texture."), e.kind === "1d" && (e.usage.includes("render_attachment") || /^(depth|stencil|bc|etc2|eac|astc)/.test(e.format)) && n("VGPU-TEXTURE-KIND-INVALID", "1d textures cannot be render attachments or use depth/stencil/compressed formats.", "Use a 2d texture or a plain color format with non-attachment usage.");
			let s = he(e), c = e.kind === "1d" ? "maxTextureDimension1D" : e.kind === "3d" ? "maxTextureDimension3D" : "maxTextureDimension2D", l = t.limits?.[c];
			(l !== void 0 && e.size.some((e) => e > l) || e.kind === "2d-array" && t.limits?.maxTextureArrayLayers !== void 0 && s[2] > t.limits.maxTextureArrayLayers) && n("VGPU-TEXTURE-LIMIT", "Texture dimensions or layers exceed enabled device limits.", "Reduce the allocation or request sufficient limits when initializing the device.");
			let u = (e) => t.features?.has(e) ?? !1;
			e.usage.includes("storage_binding") && !fe.has(e.format) && !(e.format === "bgra8unorm" && u("bgra8unorm-storage")) && !(pe.has(e.format) && u("texture-formats-tier1")) && n("VGPU-TEXTURE-STORAGE-FORMAT", `Format ${e.format} does not support storage_binding with the enabled features.`, "Choose a supported storage format, enable the required format feature, or explicitly omit storage_binding from usage."), e.viewFormats === void 0 || Array.isArray(e.viewFormats) && Array.from(e.viewFormats).every((t) => typeof t == "string" && t.replace(/-srgb$/, "") === e.format.replace(/-srgb$/, "")) || n("VGPU-TEXTURE-VIEW-FORMAT", "viewFormats must list formats compatible with the texture format.", "Only the same format or its compatible linear/sRGB counterpart is allowed; native device restrictions also apply.");
		}(e, this.gpu);
		let t = me(e);
		return new x(this, this.gpu.createTexture(function(e) {
			let [t, n, r] = he(e), i = {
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
		let t = !Number.isFinite(e.size) || e.size <= 0 ? tt("Buffer size must be greater than zero.") : e.usage.length === 0 ? tt("Buffer usage must not be empty.") : null;
		t && this.captureError(t);
		let n = t ? (
		// node_modules/@vgpu/core/dist/mock-gpu.js
		function(e) {
			return {
				size: e,
				usage: iu(["copy_src", "copy_dst"])
			};
		})(Math.max(4, e.size || 4)) : {
			label: e.label,
			size: e.size,
			usage: iu(e.usage)
		};
		return new f(this, this.gpu.createBuffer(n), e);
	}
	wrapBuffer(e) {
		if (this.#e("Device.wrapBuffer"), !(!(typeof e != "object" && typeof e != "function" || e === null) && Number.isSafeInteger(e.size) && (e.size ?? -1) >= 0 && Number.isSafeInteger(e.usage) && (e.usage ?? -1) >= 0 && typeof e.destroy == "function")) throw new A({
			code: "VGPU-EXTERNAL-BUFFER-INVALID",
			message: "Device.wrapBuffer requires a GPUBuffer with finite size and usage properties.",
			where: "Device.wrapBuffer",
			fix: "Pass a live GPUBuffer created for this GPUDevice."
		});
		let t = {
			size: e.size,
			usage: function(e) {
				return nt.filter((t) => (e & iu([t])) !== 0);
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
		return this.#e("Device.popErrorScope"), e?.[0] ?? (t ? new A({
			code: "VGPU-CORE-VALIDATION",
			message: t.message,
			where: "GPUDevice.popErrorScope",
			cause: t
		}) : null) ?? null;
	}
	#e(e) {
		if (this.state === "alive") return;
		if (this.state === "disposed") throw new A({
			code: "VGPU-DEVICE-DISPOSED",
			message: "The GPU device wrapper has been disposed.",
			where: e,
			fix: "Create a new Gpu instance before performing more work."
		});
		let t = this.lossInfo?.reason, n = this.lossInfo?.message;
		throw new A({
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
function tt(e) {
	return new A({
		code: "VGPU-CORE-INVALID-USAGE",
		message: e,
		where: "Device.createBuffer"
	});
}
var nt = [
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
rt = /* @__PURE__ */ new WeakMap(), it = /* @__PURE__ */ new WeakMap();
function at(e) {
	return rt.get(e);
}
function ot(e) {
	return it.get(e);
}
// node_modules/vgpu/dist/errors.js
var S = class extends mt {};
function st(e, t, n = "resource") {
	return new S({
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
function ct(e, t, n, r, i, a) {
	let o = t === "vertex" ? "Vertex" : "Fragment", s = t === "vertex" ? "VERTEX" : "FRAGMENT", c = `maxStorageBuffersIn${o}Stage`;
	return new S({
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
function lt(e, t) {
	return new S({
		code: "VGPU-R1-OWNERSHIP-FLIP",
		message: `\`${e}\` is ${t === "lib" ? "lib-owned by its first JS set()" : "user-owned by its first resource set()"}; ownership cannot change. ${t === "lib" ? `Fix: pass a resource from the start: wave.set({ ${e}: new Uniform(gpu.device, { size: 4 }) }).` : `Fix: pass JS values from the first set(): wave.set({ ${e}: jsValue }).`}`,
		where: "set"
	});
}
function ut(e, t, n) {
	return new S({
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
function dt(e, t) {
	return new S({
		code: "VGPU-BLEND-INVALID",
		message: `Invalid blend '${String(t)}' in '${e}'.`,
		fix: "Use \"alpha\", \"additive\", \"premultiplied\", or { color, alpha? } components.",
		where: "draw"
	});
}
function ft(e, t) {
	return new S({
		code: "VGPU-BLEND-CONSTANT-INVALID",
		message: `Invalid blendConstant in '${e}': ${t}`,
		fix: "Use [r, g, b, a] finite numbers with a blend whose color or alpha uses \"constant\"/\"one-minus-constant\"; omit it to keep the pass default (0, 0, 0, 0).",
		where: "draw"
	});
}
function pt(e, t) {
	return new S({
		code: "VGPU-DRAW-DISPOSED",
		message: `Draw '${e}' has been disposed.`,
		where: `${e}.${t}`,
		fix: "Create a new draw(gpu, ...) or effect(gpu, ...); disposed render units cannot be reused.",
		detail: { label: e }
	});
}
function e(e, t) {
	return new S({
		code: "VGPU-COMPUTE-DISPOSED",
		message: `Compute '${e}' has been disposed.`,
		where: `${e}.${t}`,
		fix: "Create a new compute(gpu, ...); disposed computes cannot be reused.",
		detail: { label: e }
	});
}
function ht(e, t) {
	return new S({
		code: "VGPU-WRITEMASK-INVALID",
		message: `Invalid writeMask ${t} in '${e}'.`,
		fix: "Use an array of r/g/b/a; omit it for all channels.",
		where: "draw"
	});
}
function gt(e, t, n = "draw") {
	return new S({
		code: "VGPU-COLORS-INVALID",
		message: `Invalid colors in '${e}': ${t}`,
		fix: "Use one { blend?, writeMask? } or null entry per color attachment of the target, aligned by index; omit colors to apply the top-level blend/writeMask to every attachment.",
		where: n
	});
}
function _t(e, t) {
	return new S({
		code: "VGPU-UNCLIPPED-DEPTH-INVALID",
		message: `Invalid unclippedDepth in '${e}': ${t}`,
		fix: "Use a boolean. unclippedDepth: true needs the \"depth-clip-control\" device feature — request it with init({ requiredFeatures: [\"depth-clip-control\"] }) on an adapter that supports it. Omit the option to keep depth clipping.",
		where: "draw"
	});
}
function C(e, t) {
	return new S({
		code: "VGPU-DEPTH-INVALID",
		message: `Invalid depth in '${e}': ${t}`,
		fix: "Use false or { write?, compare?, bias?, biasSlopeScale?, biasClamp? }; omit it for { write: true, compare: \"less-equal\" }.",
		where: "draw"
	});
}
function en(e, t, n = "draw") {
	return new S({
		code: "VGPU-STENCIL-INVALID",
		message: `Invalid stencil in '${e}': ${t}`,
		fix: "Use { front?, back?, readMask?, writeMask?, ref? } with GPUCompareFunction/GPUStencilOperation faces and u32 masks, against a target whose depth format has a stencil aspect (depth: \"depth24plus-stencil8\"); omit it for WebGPU's pass-through defaults.",
		where: n
	});
}
function tn(e, t, n = "draw") {
	return new S({
		code: "VGPU-MULTISAMPLE-INVALID",
		message: `Invalid multisample in '${e}': ${t}`,
		fix: "Use { alphaToCoverage?, mask? }: alphaToCoverage needs a target created with msaa: true, and mask must be an integer in [0, 0xFFFFFFFF] (bits above the target's sampleCount are ignored). Omit multisample for full-coverage defaults.",
		where: n
	});
}
function nn(e, t, n = "draw") {
	return new S({
		code: "VGPU-CONSTANTS-INVALID",
		message: `Invalid constants in '${e}': ${t}`,
		fix: "Key WGSL `override` constants by name, or by the decimal string of N when the declaration has @id(N); values are finite numbers or booleans, converted to the override's WGSL type (bool/i32/u32/f32/f16). Every override without a default value must be provided. Omit constants to keep the WGSL defaults.",
		where: n
	});
}
function rn(e, t, n = "draw") {
	return new S({
		code: "VGPU-ENTRY-INVALID",
		message: `Invalid entry in '${e}': ${t}`,
		fix: "Use a matching stage name: draw { vertex?, fragment? }, effect { fragment? }, compute string. Defaults prefer vs_main/fs_main/cs_main, otherwise first-in-stage.",
		where: n
	});
}
function w(e, t, n) {
	return new S({
		code: "VGPU-INDIRECT-INVALID",
		message: `Invalid indirect in '${e}': ${t}`,
		fix: "Pass a storage buffer created with storage(gpu, bytes, { indirect: true }) — bare, or as { buffer, offset? } with a 4-aligned byte offset — sized so the GPU-read arguments fit: 16 bytes for drawIndirect, 20 for drawIndexedIndirect, 12 for dispatchWorkgroupsIndirect. Omit indirect to use CPU-side counts.",
		where: n
	});
}
function an(e, t = "expected a number in [0, 1].", n = "Use 1 (default), or 0 with depth: { compare: \"greater\" } for reversed-Z.") {
	return new S({
		code: "VGPU-PASS-CLEARDEPTH-INVALID",
		message: `clearDepth received ${String(e)}; ${t}`,
		fix: n,
		where: "Frame.pass"
	});
}
function T(e) {
	return new S({
		code: "VGPU-PASS-VIEWPORT-INVALID",
		message: `Invalid viewport: ${e}`,
		fix: "Use { x?, y?, width, height, minDepth?, maxDepth? } finite numbers within device limits; omit it for the full target.",
		where: "Frame.pass"
	});
}
function on(e) {
	return new S({
		code: "VGPU-PASS-SCISSOR-INVALID",
		message: `Invalid scissor: ${e}`,
		fix: "Use [x, y, width, height] non-negative integers with x + width and y + height within the target's current pixel size; omit it for the full target.",
		where: "Frame.pass"
	});
}
function sn(e) {
	return new S({
		code: "VGPU-PASS-CLEARSTENCIL-INVALID",
		message: `clearStencil ${e}`,
		fix: "Use an integer in [0, 0xFFFFFFFF] on a target whose depth format has a stencil aspect, e.g. depth: \"depth24plus-stencil8\"; the value is masked to the stencil aspect's bit width.",
		where: "Frame.pass"
	});
}
function E(e, t, n = "Frame.pass") {
	return new S({
		code: "VGPU-PASS-DEPTH-READONLY",
		message: `depthReadOnly ${e}`,
		fix: t,
		where: n
	});
}
function cn(e, t, n = "timer") {
	return new S({
		code: "VGPU-TIMER-INVALID",
		message: `Invalid timer use: ${e}`,
		fix: t,
		where: n
	});
}
function ln(e, t, n = "visibility") {
	return new S({
		code: "VGPU-VIS-INVALID",
		message: `Invalid visibility use: ${e}`,
		fix: t,
		where: n
	});
}
function un(e = "Frame.pass") {
	return new S({
		code: "VGPU-TARGET-REQUIRED",
		message: "Target required. Fix: pass surface(gpu, canvas) or target(gpu, { size }) as { target }.",
		where: e
	});
}
function dn(e, t) {
	return function(e, t, n, r) {
		return new S({
			code: e,
			message: `${e}: ${n}`,
			fix: r,
			where: t
		});
	}("VGPU-MESH-RANGE-INVALID", e, t, "Use index ranges for indexed geometries, vertex ranges otherwise, within geometry counts.");
}
function fn(e, t, n) {
	return new S({
		code: "VGPU-COMPILE-FAILED",
		message: "WebGPU pipeline compilation failed.",
		fix: "Check WGSL, pipeline bindings, device limits, and render target/vertex layouts when applicable.",
		where: e,
		cause: t,
		detail: n ? { signature: n } : void 0
	});
}
function pn(e) {
	return new S({
		code: "VGPU-COMPILE-DISPOSED",
		message: "GPU disposed during pipeline compilation.",
		where: e
	});
}
function mn(e, t) {
	return new S({
		code: "VGPU-COMPILE-SIGNATURE-INVALID",
		message: `Invalid TargetSignature: ${t}`,
		fix: "Pass { colors, depth?, sampleCount?:1|4 } or a Target.",
		where: e
	});
}
function hn() {
	return new S({
		code: "VGPU-TARGET-SIZE-REQUIRED",
		message: "Target size required. Fix: target(gpu, { size: [w,h] }); update surface-derived targets in onResize.",
		where: "target"
	});
}
function gn(e) {
	return new S({
		code: "VGPU-SURFACE-NOT-IN-FRAME",
		message: "Surface targets are only available inside frame(gpu).",
		fix: "Encode surface draws inside frame(gpu, ...); compile(surface) and bundle(gpu, { target: surface }, ...) can prepare outside a frame.",
		where: e
	});
}
function _n(e) {
	return new S({
		code: "VGPU-ASYNC-FRAME-CALLBACK",
		message: `${e} callbacks must be synchronous.`,
		where: e,
		fix: "Await preparation before frame()/frameLoop(); keep the frame callback synchronous."
	});
}
function er() {
	return new S({
		code: "VGPU-FRAME-REENTRANT",
		message: "Nested frame(gpu) is invalid. Fix: queue work for the next frame.",
		where: "frame"
	});
}
function tr(e) {
	return new S({
		code: "VGPU-FRAME-CANCELED",
		message: "the frame was canceled; its command encoder was dropped and nothing more can be encoded or submitted on it.",
		fix: "Open a new frame(gpu) for further work; cancel() is the last operation on a frame.",
		where: e
	});
}
function nr(e) {
	return new S({
		code: "VGPU-FRAME-PASS-ACTIVE",
		message: "the frame cannot be canceled while a pass callback is active.",
		fix: "Return from the frame.pass(...) callback first, then call frame.cancel(); this keeps pass descriptor resources alive until the pass is closed.",
		where: e
	});
}
function rr(e) {
	return new S({
		code: "VGPU-FRAME-SUBMITTED",
		message: "the frame was already submitted; submitted GPU work cannot be canceled.",
		fix: "Call cancel() only on a frame you decided not to submit; the frame you did submit needs no cleanup.",
		where: e
	});
}
function D(e, t, n) {
	return new S({
		code: "VGPU-R1-BINDING-INCOMPATIBLE-RESOURCE",
		message: `binding \`${e.name}\` @group(${e.group}) @binding(${e.binding}) needs ${t}.`,
		fix: n,
		where: "set"
	});
}
function O(e, t, n) {
	return new S({
		code: "VGPU-RING1-UNSUPPORTED",
		message: t,
		fix: n,
		where: e
	});
}
function ir() {
	return new S({
		code: "VGPU-SHADER-SOURCE-UNPREPARED",
		message: "The renderer requires a prepared ShaderSource v2, but received raw WGSL or a v1 artifact.",
		fix: "Use a compatible @vgpu/wgsl loader, rebuild shader assets, or call prepareShader() from @vgpu/wgsl/prepare.",
		where: "shader source"
	});
}
function k(e, t) {
	return new S({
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
function t(e) {
	return new S({
		code: "VGPU-R1-STORAGE-ALIASING",
		message: "`src` and writable `dst` alias. Fix: alternate them with pingPongStorage(gpu).",
		where: e
	});
}
// node_modules/vgpu/dist/lifecycle.js
function j(e, t) {
	e.assertUsable(t);
}
function ar(e, t, n) {
	e.assertUsable(t, n);
}
// node_modules/vgpu/dist/submitted-work-done.js
function or(e) {
	try {
		return e.gpu.queue.onSubmittedWorkDone?.() ?? Promise.resolve();
	} catch (e) {
		return Promise.reject(e);
	}
}
// node_modules/vgpu/dist/kernel.js
var sr = [
	"scheduler",
	"resource",
	"service"
];
function n(e) {
	return { name: e };
}
var lr = /* @__PURE__ */ new WeakMap(), ur = class {
	device;
	#e = /* @__PURE__ */ new Map();
	#t = new Map(sr.map((e) => [e, /* @__PURE__ */ new Set()]));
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
				return j(e, "Device"), !0;
			} catch {
				return !1;
			}
		}(this.device) ? or(this.device) : void 0, t = [...this.#i], n = [...this.#r, ...t.flatMap((e) => {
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
			for (let e of sr) {
				let t = this.#t.get(e);
				for (let e of [...t]) e();
				t.clear();
			}
			this.#e.clear(), this.#i.clear(), this.#a.clear(), this.#n.clear(), this.device.dispose();
		}
	}
};
async function dr(e, t = {}, n) {
	return function(e) {
		let t = new ur(e), n = {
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
		return lr.set(n, t), n;
	}(await fr(e, t, n));
}
async function fr(e, t, n) {
	if (t.adapter || n) return (t.adapter ?? n()).requestDevice(t);
	if (e === "browser") return pr(t);
	throw O("init", `init(${e}) requires adapterFactory.`);
}
async function pr(e) {
	let t = await globalThis.navigator.gpu?.requestAdapter({ powerPreference: e.powerPreference });
	if (!t) throw O("init", "navigator.gpu.requestAdapter() returned null.");
	return function(e, t) {
		if (!e) return;
		let n = (t ?? []).filter((t) => !e.has(t));
		if (n.length) throw function(e) {
			return new mt({
				code: "VGPU-FEATURE-UNSUPPORTED",
				message: `Adapter does not support requested feature(s): ${e.map((e) => `"${e}"`).join(", ")}.`,
				fix: "Remove the unsupported name(s) from init({ requiredFeatures: [...] }) or run on an adapter that supports them; gate optional code paths on device.features after init.",
				where: "init"
			});
		}(n);
	}(t.features, e.requiredFeatures), new et(await t.requestDevice({
		requiredFeatures: e.requiredFeatures,
		requiredLimits: e.requiredLimits
	}), t.info ?? null);
}
// node_modules/vgpu/dist/draw-protocols.js
var mr = Symbol("vgpu.bindingResource");
function hr(e) {
	return typeof (typeof e == "object" && e ? e[mr] : void 0) == "function" ? e : void 0;
}
var gr = Symbol("vgpu.surfaceTarget"), _r = Symbol("vgpu.targetSignature");
function ei(e) {
	let t = typeof e == "object" && e ? e[_r] : void 0;
	return typeof t == "function" ? t.call(e) : void 0;
}
var ti = Symbol("vgpu.geometry.layoutResolver"), ni = Symbol("vgpu.geometry.liveness");
// node_modules/vgpu/dist/live-kernel.js
function M(e, t) {
	let n = function(e) {
		let t = lr.get(e);
		if (!t) throw new S({
			code: "VGPU-GPU-FOREIGN",
			message: "This object was not created by init(); it has no vgpu kernel.",
			fix: "Pass the gpu returned by init() from vgpu, vgpu/node or vgpu/mock.",
			where: "gpu"
		});
		return t;
	}(e);
	if (n.disposed) throw ri(t);
	return j(n.device, t), n;
}
function ri(e) {
	return new S({
		code: "VGPU-GPU-DISPOSED",
		message: `${e}() ran after gpu.dispose(); the device and everything it owned are gone.`,
		fix: "Create resources before disposing the gpu, or init() a new one.",
		where: e
	});
}
function ii(e, t, n, r) {
	let i = e.own("resource", () => n(t));
	return r?.(i), t;
}
// node_modules/vgpu/dist/binding-lifetime.js
var ai = 16, oi = /* @__PURE__ */ new WeakMap();
function si(e, t) {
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
var ci = "uniform-page", li = class {
	cache;
	shard;
	group;
	layout;
	key;
	capture;
	bindGroup;
	record;
	used = ++di;
	constructor(e, t, n, r, i, a, o) {
		this.cache = e, this.shard = t, this.group = n, this.layout = r, this.key = i, this.capture = a, this.bindGroup = o;
	}
	invalidateLifetime() {
		ta(this.cache, this);
	}
}, ui = /* @__PURE__ */ new WeakMap(), di = 0;
function fi() {
	let e = {
		lifetime: function() {
			let e = /* @__PURE__ */ new WeakMap(), t = {
				records: /* @__PURE__ */ new Map(),
				dependencies: /* @__PURE__ */ new Map(),
				markerRefs: /* @__PURE__ */ new Map(),
				markerFinalizer: new FinalizationRegistry((e) => t.markerRefs.delete(e)),
				finalizer: new FinalizationRegistry((e) => si(t, e)),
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
							let e = i.deref(), a = e && oi.get(e);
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
					e !== void 0 && si(t, e);
				},
				invalidate(e, r) {
					n.maintain();
					let i = t.dependencies.get(e);
					if (i) for (let n of [...i]) {
						t.targetedVisits += 1;
						let i = t.records.get(n);
						if (!i) continue;
						let a = i.target.deref();
						a && r && !r(a) || (a && a.invalidateLifetime(n, e), si(t, n));
					}
				},
				maintain() {
					if (t.disposed || t.head === void 0) return;
					let e = t.cursor ?? t.head;
					for (let n = 0; n < ai && t.head !== void 0; n += 1) {
						let n = t.records.get(e);
						if (!n) {
							e = t.head;
							continue;
						}
						t.maintenanceVisits += 1;
						let r = n.next ?? t.head;
						if (n.target.deref() || si(t, e), t.head === void 0) break;
						e = t.records.has(r) ? r : t.head;
					}
					t.cursor = t.head === void 0 ? void 0 : e;
				},
				dispose() {
					if (!t.disposed) {
						t.disposed = !0, n.destroyEpoch++;
						for (let e of t.markerRefs.values()) t.markerFinalizer.unregister(e), e.deref()?.unsubscribe?.();
						t.markerRefs.clear();
						for (let e of [...t.records.keys()]) si(t, e);
						t.dependencies.clear(), t.head = void 0, t.cursor = void 0;
					}
				}
			};
			return oi.set(n, t), n;
		}(),
		shards: /* @__PURE__ */ new WeakMap(),
		disposed: !1
	}, t = {
		lifetime: e.lifetime,
		getOrCreate(t, n, r, i, a, o, s = ea(i)) {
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
			if (d) return d.used = ++di, d.bindGroup;
			let f = i.some(({ key: e }) => typeof e == "object" && e.kind === "uniform-page"), p = new li(e, new WeakRef(c), n, r, s, f, o());
			if (u.set(s, p), c.lru.set(p, !0), p.record = e.lifetime.register(p, a.map(gi)), f) {
				let t = c.captures.get(n);
				t || c.captures.set(n, t = /* @__PURE__ */ new Map()), t.set(p, !0), t.size > 16 && ta(e, _i(t));
			}
			return c.lru.size > 64 && ta(e, _i(c.lru)), p.bindGroup;
		},
		marker(t, n, r) {
			return e.lifetime.marker(t, gi(n), r);
		},
		evictIdentity(t, n) {
			e.lifetime.invalidate(gi(t), n === void 0 ? void 0 : (e) => !(e instanceof li) || e.used <= n);
		},
		clearOwner(t, n) {
			e.lifetime.maintain();
			let r = e.shards.get(t);
			if (r) {
				for (let t of [...r.lru.keys()]) (n === void 0 || t.group === n) && ta(e, t);
				n === void 0 && e.shards.delete(t);
			}
		},
		dispose() {
			e.disposed || (e.disposed = !0, e.shards = /* @__PURE__ */ new WeakMap(), e.lifetime.dispose());
		}
	};
	return ui.set(t, e), t;
}
var pi = /* @__PURE__ */ new WeakMap(), mi = 0;
function hi(e) {
	if (typeof e == "string" || typeof e == "number") return `${typeof e}:${String(e)}`;
	let t = pi.get(e);
	return t === void 0 && (t = `${e.kind}:${e.id}`, "offset" in e && (t += `@${e.offset}+${e.size}`), pi.set(e, t)), t;
}
function gi(e) {
	return typeof e == "string" || typeof e == "number" ? `${typeof e}:${String(e)}` : `${e.kind}:${e.id}`;
}
function _i(e) {
	let t;
	for (let n of e.keys()) (!t || n.used < t.used) && (t = n);
	return t;
}
function ea(e) {
	mi++;
	let t = !0;
	for (let n = 1; n < e.length; n++) e[n - 1].binding > e[n].binding && (t = !1);
	let n = t ? e : [...e].sort((e, t) => e.binding - t.binding), r = "";
	for (let { binding: e, key: t } of n) {
		let n = hi(t);
		r += `${e}:${n.length}:${n}`;
	}
	return r;
}
function ta(e, t) {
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
function na(e, t, n) {
	let r = e[t];
	if (!r) throw new S({
		code: "VGPU-REFLECT-ENTRY-METADATA-MISSING",
		message: `Entry point '${e.name}' has no reflected ${t}.`,
		fix: "Pass the reflection from reflectSource()/resolveShader().",
		where: n
	});
	return r;
}
// node_modules/vgpu/dist/claim-validation.js
var ra = /* @__PURE__ */ new WeakMap();
function ia(e, t) {
	if (!e.gpu.pushErrorScope || !e.gpu.popErrorScope) return;
	e.gpu.pushErrorScope("validation");
	let n = ra.get(e.gpu);
	n ? n.push(t) : ra.set(e.gpu, [t]);
}
function N(e) {
	let t = ra.get(e.gpu);
	if (!t?.length || !e.gpu.popErrorScope) return;
	let n = t.pop();
	return t.length || ra.delete(e.gpu), {
		context: n,
		error: e.gpu.popErrorScope()
	};
}
function aa(e) {
	let t = [], n = N(e);
	for (; n;) t.push(n), n = N(e);
	return t;
}
function oa(e) {
	let t = N(e);
	t && fa(t);
}
function sa(e) {
	for (let t of aa(e)) fa(t);
}
function P(e) {
	for (let t of e) fa(t);
}
function ca(e, t = [], n = {}) {
	return da(e, t, n.errorSink ?? pa);
}
function la(e, t) {
	return {
		context: e.context,
		error: ua(e.error, t.error)
	};
}
async function ua(e, t) {
	let n = await Promise.allSettled([e, t]);
	for (let e of n) if (e.status === "fulfilled" && e.value) return e.value;
	let r = n.find((e) => e.status === "rejected");
	if (r?.status === "rejected") throw r.reason;
	return null;
}
async function da(e, t, n) {
	await or(e);
	for (let e of t) try {
		let t = await e.error;
		t && await n(ut(e.context.label, e.context.group, t));
	} catch (t) {
		await n(ut(e.context.label, e.context.group, t));
	}
}
function fa(e) {
	e.error.catch(() => void 0);
}
function pa(e) {
	console.error(e);
}
// node_modules/vgpu/dist/claim-validation-encode.js
function ma(e, t, n, r) {
	try {
		t.end();
	} catch (t) {
		let i = aa(e);
		P(n), P(i), n.length = 0;
		let a = i[0]?.context ?? r;
		throw a ? ut(a.label, a.group, t) : t;
	}
}
// node_modules/vgpu/dist/binding-views.js
var ha = class {
	views = /* @__PURE__ */ new Map();
	registered = /* @__PURE__ */ new WeakSet();
	destroyed = !1;
	invalidateLifetime() {
		this.destroyed = !0, this.views.clear();
	}
}, ga = /* @__PURE__ */ new WeakMap();
function _a(e, t, n, r) {
	let i = function(e, t) {
		let n = t?.dimension ?? eo(e), r = t?.baseMipLevel ?? 0, i = t?.mipLevelCount ?? e.mipLevelCount - r, a = t?.baseArrayLayer ?? 0, o = t?.arrayLayerCount ?? to(e, n, a), s = t?.aspect ?? "all", c = t?.usage === void 0 || t.usage === 0 ? e.gpu.usage : t.usage, l = t?.swizzle ?? "rgba", u = {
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
			dimension: eo(e),
			aspect: "all",
			baseMipLevel: 0,
			mipLevelCount: e.mipLevelCount,
			baseArrayLayer: 0,
			arrayLayerCount: to(e, eo(e), 0),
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
	let a = ga.get(e);
	if (a || (a = new ha(), ga.set(e, a)), !a.registered.has(n.lifetime)) {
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
function eo(e) {
	return e.kind === "2d-array" ? "2d-array" : e.kind;
}
function to(e, t, n) {
	return t === "2d-array" || t === "cube" || t === "cube-array" ? e.layers - n : 1;
}
// node_modules/vgpu/dist/set-resources.js
var no = 1, ro = /* @__PURE__ */ new WeakMap();
function io(e) {
	return typeof e != "object" || !e || Array.isArray(e) || ArrayBuffer.isView(e) || e instanceof ArrayBuffer || e instanceof f || e instanceof x || hr(e) || os(e) || as(e) ? !1 : !ns(e);
}
function ao(e, t, n) {
	so(e, t, n.sourceHint);
	try {
		return oo(e, t, n);
	} catch (r) {
		let i = r?.code;
		if (i === "VGPU-CORE-TEXTURE-DESTROYED" || i === "VGPU-BUFFER-DISPOSED") {
			let r = i === "VGPU-BUFFER-DISPOSED" ? es(t) : t instanceof x ? t.label : ts(t)?.color.label;
			throw st(n.sourceHint, e, r);
		}
		throw r;
	}
}
function oo(e, t, n) {
	switch (so(e, t, n.sourceHint), e.bindingLayout?.kind) {
		case "buffer": return co(e, t, n);
		case "texture": return uo(e, t, n);
		case "sampler": return mo(e, t);
		case "storageTexture": return fo(e, t, n);
		case "externalTexture": throw D(e, "external texture", "Pass a compatible GPUExternalTexture.");
		default: throw D(e, "reflected resource", "Fix shader reflection bindingLayout.");
	}
}
function so(e, t, n) {
	if (typeof t == "object" && t && t[gr] === !0) throw new S({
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
function co(e, t, n) {
	let r = hr(t);
	if (r) return lo(e, r[mr](e, n.sourceHint), n);
	if (t instanceof f) return ar(t, `${n.sourceHint}.set`), lo(e, {
		resourceLabel: t.options.label ?? t.gpu.label,
		resource: { buffer: t.gpu },
		identity: t.resourceIdentity,
		tracked: [_o(t, t.resourceIdentity)]
	}, n);
	if (typeof t == "object" && t && "gpu" in t && "size" in t && "buffer" in t && t.buffer instanceof f) return ar(t.buffer, `${n.sourceHint}.set`), lo(e, {
		resourceLabel: t.buffer.options.label ?? t.buffer.gpu.label,
		resource: {
			buffer: t.gpu,
			offset: 0,
			size: t.size
		},
		identity: t.buffer.resourceIdentity,
		tracked: [_o(t.buffer, t.buffer.resourceIdentity)]
	}, n);
	if (as(t)) return lo(e, {
		resource: t,
		identity: F(t.buffer)
	}, n);
	if (os(t)) return lo(e, {
		resource: { buffer: t },
		identity: F(t)
	}, n);
	throw D(e, "buffer", `Pass a compatible Buffer/Uniform: ${e.name}.set({ ${e.name}: gpu.device.createBuffer(...) }).`);
}
function lo(e, t, n) {
	if (!as(t.resource)) return t;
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
				hi(F(e)),
				t,
				n
			])}`;
		}(r, i, a),
		underlyingBuffer: r
	};
}
function uo(e, t, n) {
	let r = e.bindingLayout?.kind === "texture" && e.bindingLayout.texture.sampleType === "depth", i = ts(t);
	if (i) {
		if (r && !i.depth) throw D(e, "a target with a depth attachment", `Create it with target(gpu, { size, depth: true }) or bind a Texture: set({ ${e.name}: scene.depth }).`);
		let t = r ? i.depth : i.color;
		ho(e, t, n);
		let a = _a(t, go(t), n.cache, n.device);
		return {
			resourceLabel: t.label,
			resource: a.view,
			identity: t.resourceIdentity,
			cacheIdentity: rs(t.resourceIdentity, a.key),
			tracked: [_o(i, i.resourceIdentity), _o(t, t.resourceIdentity)],
			followedTarget: {
				target: i,
				depth: r
			}
		};
	}
	if (t instanceof x) {
		(function(e, t) {
			if (!t.includes("texture_binding") && !t.includes("render_attachment")) throw D(e, "sampled texture", "Use texture_binding usage or a sampleable Target.");
		})(e, t.usage), ho(e, t, n);
		let r = _a(t, go(t), n.cache, n.device);
		return {
			resourceLabel: t.label,
			resource: r.view,
			identity: t.resourceIdentity,
			cacheIdentity: rs(t.resourceIdentity, r.key),
			tracked: [_o(t, t.resourceIdentity)]
		};
	}
	if (is(t)) return {
		resource: t.createView(),
		identity: t.resourceIdentity ?? F(t)
	};
	if (typeof t == "object" && t) return {
		resource: t,
		identity: F(t)
	};
	throw D(e, "texture/target", `Pass a Texture or Target: ${e.name}.set({ ${e.name}: scene.color }) or set({ ${e.name}: scene }).`);
}
function fo(e, t, n) {
	let r = e.bindingLayout?.kind === "storageTexture" ? e.bindingLayout.storageTexture : void 0, i = {
		format: r?.format,
		viewDimension: r?.viewDimension ?? "2d"
	}, a = `texture(gpu, { kind: "${i.viewDimension}", size${i.viewDimension === "2d-array" ? ", layers" : ""}, format: "${i.format ?? "rgba8unorm"}", usage: ["storage_binding"] })`;
	if (ts(t)) throw D(e, "a storage texture, not a Target", `Render targets are not storage textures. Create one with ${a} and set({ ${e.name}: texture }).`);
	if (t instanceof x) {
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
		let r = _a(t, po(i.viewDimension), n.cache, n.device);
		return {
			resourceLabel: t.label,
			resource: r.view,
			identity: t.resourceIdentity,
			cacheIdentity: rs(t.resourceIdentity, r.key),
			tracked: [_o(t, t.resourceIdentity)]
		};
	}
	if (is(t)) return {
		resource: t.createView(po(i.viewDimension)),
		identity: t.resourceIdentity ?? F(t)
	};
	if (typeof t == "object" && t) return {
		resource: t,
		identity: F(t)
	};
	throw D(e, "a storage texture", `Pass a Texture from ${a}: set({ ${e.name}: texture }).`);
}
function po(e) {
	return {
		dimension: e,
		baseMipLevel: 0,
		mipLevelCount: 1
	};
}
function mo(e, t) {
	if (!(typeof t != "object" || !t || t instanceof f || t instanceof x) && !os(t) && !as(t) && !is(t) && !ts(t)) return {
		resource: t,
		identity: F(t)
	};
	throw D(e, "sampler", `Use the cached sampler: set({ ${e.name}: sampler(gpu) }).`);
}
function ho(e, t, n) {
	if (n.filterableTexture && !n.float32Filterable && (t.format === "r32float" || t.format === "rg32float" || t.format === "rgba32float")) throw function(e, t, n, r, i) {
		return new S({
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
function go(e) {
	return e.format.includes("stencil") ? { aspect: "depth-only" } : void 0;
}
function _o(e, t) {
	return {
		resource: e,
		identity: t,
		subscribe: (t) => e.onDestroy(t)
	};
}
function es(e) {
	try {
		let t = e instanceof f ? e : typeof e == "object" && e && "buffer" in e ? e.buffer : void 0;
		return t instanceof f ? t.options.label ?? t.gpu.label : void 0;
	} catch {}
}
function ts(e) {
	if (typeof e == "object" && e && e.resourceIdentity && e.color && typeof e.onDestroy == "function") return e;
}
function ns(e) {
	return "gpu" in e || "bindGroup" in e || "createView" in e || "resourceIdentity" in e;
}
function F(e) {
	if (typeof e != "object" || !e) return `value:${String(e)}`;
	let t = ro.get(e);
	return t || (t = {
		kind: "external",
		id: no++
	}, ro.set(e, t)), t;
}
function rs(e, t) {
	return `texture-view:${JSON.stringify([hi(e), t])}`;
}
function is(e) {
	return typeof e == "object" && !!e && typeof e.createView == "function";
}
function as(e) {
	return typeof e == "object" && !!e && "buffer" in e && os(e.buffer);
}
function os(e) {
	return typeof e != "object" || !e ? !1 : Number.isSafeInteger(e.size) && e.size >= 0 && typeof e.usage == "number" && typeof e.destroy == "function" && typeof e.mapAsync == "function" && typeof e.getMappedRange == "function" && typeof e.unmap == "function";
}
function ss(e, t, n, r) {
	if (t.members) return function(e, t, n, r) {
		for (let i of t) ss(e, i.layout, n + i.offset, r?.[i.name]);
	}(e, t.members, n, r);
	(function(e, t, n, r) {
		switch (t.type.kind) {
			case "scalar": return cs(e, n, t.type.name, r);
			case "atomic": return ls(e, n, t.type, r);
			case "vector": return us(e, n, t.type, r);
			case "matrix": return ds(e, t, n, r);
			case "array": return fs(e, t, n, r);
			default: throw O("set", `No hay writer para layout ${t.type.kind}.`);
		}
	})(e, t, n, r);
}
function cs(e, t, n, r) {
	n === "f32" ? e.setFloat32(t, r, !0) : n === "i32" ? e.setInt32(t, r, !0) : n === "u32" || n === "bool" ? e.setUint32(t, n === "bool" ? +!!r : r, !0) : e.setUint16(t, function(e) {
		let t = /* @__PURE__ */ new Float32Array(1), n = new Uint32Array(t.buffer);
		t[0] = e;
		let r = n[0], i = r >> 16 & 32768, a = r & 8388607, o = r >> 23 & 255;
		if (o === 255) return i | (a ? 32256 : 31744);
		let s = o - 127 + 15;
		if (s >= 31) return i | 31744;
		if (s <= 0) return s < -10 ? i : i | oc(a | 8388608, 14 - s);
		let c = oc(a, 13);
		if (c === 1024) {
			let e = s + 1;
			return e >= 31 ? i | 31744 : i | e << 10;
		}
		return i | s << 10 | c;
	}(r), !0);
}
function ls(e, t, n, r) {
	cs(e, t, ac(n.element), r);
}
function us(e, t, n, r) {
	let i = ic(n.element);
	for (let a = 0; a < n.width; a++) cs(e, t + a * i, ac(n.element), r?.[a] ?? 0);
}
function ds(e, t, n, r) {
	let i = t.type, a = ic(i.element), o = t.stride ?? 16;
	for (let t = 0; t < i.columns; t++) for (let s = 0; s < i.rows; s++) cs(e, n + t * o + s * a, ac(i.element), r?.[t * i.rows + s] ?? 0);
}
function fs(e, t, n, r) {
	let i = t.stride ?? t.element?.size ?? 0;
	if (!t.element) throw O("set", "Array layout sin element layout.");
	for (let a = 0; a < r.length; a++) ss(e, t.element, n + a * i, r[a]);
}
function ps(e, t, n, r, i) {
	if (e.members) {
		let a = e.members;
		(function(e) {
			if (typeof e != "object" || !e || Array.isArray(e) || ArrayBuffer.isView(e)) return !1;
			let t = Object.getPrototypeOf(e);
			return t === Object.prototype || t === null;
		})(t) || I("type", n, "an object", rc(t));
		let o = new Set(a.map((e) => e.name)), s = Object.keys(t).find((e) => !o.has(e));
		s !== void 0 && I("unknown-field", `${n}.${s}`, "a declared field", s);
		for (let e of a) {
			let a = `${n}.${e.name}`;
			Object.hasOwn(t, e.name) || I("missing-field", a, "a required field", "missing"), ps(e.layout, t[e.name], a, r + e.offset, i);
		}
	} else switch (e.type.kind) {
		case "scalar":
			_s(e.type.name, t, n), nc(n, r, ic(e.type), i);
			return;
		case "atomic":
			_s(ac(e.type.element), t, n), nc(n, r, 4, i);
			return;
		case "vector":
			ms(e.type, t, n, r, i);
			return;
		case "matrix":
			hs(e, t, n, r, i);
			return;
		case "array":
			gs(e, t, n, r, i);
			return;
		default: throw O("set", `No hay validator para layout ${e.type.kind}.`);
	}
}
function ms(e, t, n, r, i) {
	let a = ec(t, n, e.width), o = ac(e.element), s = ic(e.element);
	for (let t = 0; t < e.width; t++) _s(o, a[t], `${n}[${t}]`), nc(`${n}[${t}]`, r + t * s, s, i);
}
function hs(e, t, n, r, i) {
	let a = e.type, o = ec(t, n, a.columns * a.rows), s = ac(a.element), c = ic(a.element), l = e.stride;
	if (l === void 0) throw O("set", `Matrix layout '${e.name}' sin stride.`);
	for (let e = 0; e < a.columns; e++) for (let t = 0; t < a.rows; t++) {
		let u = e * a.rows + t, d = `${n}[${e}][${t}]`;
		_s(s, o[u], d), nc(d, r + e * l + t * c, c, i);
	}
}
function gs(e, t, n, r, i) {
	let a = tc(t, n), o = e.type;
	o.count !== void 0 && a.length !== o.count && I("shape", n, o.count, a.length);
	let s = e.stride;
	if (s === void 0 || !e.element) throw O("set", `Array layout '${e.name}' sin stride o element layout.`);
	if (e.runtimeSized) {
		let t = function(e, t, n) {
			let r = e * t;
			return (!Number.isSafeInteger(e) || e < 0 || !Number.isSafeInteger(r)) && I("extent", n, "a safe byte extent", String(r)), r;
		}(s, a.length, n), o = e.size ?? i - r;
		o !== t && I("extent", n, t, o);
	}
	for (let t = 0; t < a.length; t++) ps(e.element, a[t], `${n}[${t}]`, r + t * s, i);
}
function _s(e, t, n) {
	e === "bool" ? typeof t != "boolean" && I("type", n, "bool", rc(t), e) : (typeof t != "number" && I("type", n, e, rc(t), e), e === "i32" && (!Number.isInteger(t) || t < -0x80000000 || t > 0x7fffffff) && I("integer-range", n, "an integer in [-2147483648, 2147483647]", String(t), e), e === "u32" && (!Number.isInteger(t) || t < 0 || t > 0xffffffff) && I("integer-range", n, "an integer in [0, 4294967295]", String(t), e));
}
function ec(e, t, n) {
	let r = tc(e, t);
	return r.length !== n && I("shape", t, n, r.length), r;
}
function tc(e, t) {
	if (Array.isArray(e) || ArrayBuffer.isView(e) && !(e instanceof DataView) && "length" in e) return e;
	I("type", t, "an array or typed array", rc(e));
}
function nc(e, t, n, r) {
	(!Number.isSafeInteger(t) || !Number.isSafeInteger(n) || t < 0 || n < 0 || t > r - n) && I("buffer-range", e, `${n} bytes inside ${r}`, t);
}
function I(e, t, n, r, i) {
	let a = e === "shape" ? `expected exactly ${n} values, received ${r}` : e === "missing-field" ? "required field is missing" : e === "unknown-field" ? `field '${r}' is not declared by the layout` : e === "integer-range" ? `${r} is outside the exact ${i} range` : e === "extent" ? `runtime extent requires ${n} bytes, received ${r}` : e === "buffer-range" ? `write at byte ${r} exceeds ${n}` : `expected ${n}, received ${r}`;
	throw function(e, t) {
		return new S({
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
function rc(e) {
	return e === null ? "null" : Array.isArray(e) ? "array" : ArrayBuffer.isView(e) ? e.constructor.name : typeof e;
}
function ic(e) {
	return ac(e) === "f16" ? 2 : 4;
}
function ac(e) {
	if (e.kind !== "scalar") throw O("set", `Expected scalar, got ${e.kind}`);
	return e.name;
}
function oc(e, t) {
	let n = e >>> t, r = e & (1 << t) - 1, i = 1 << t - 1;
	return r > i || r === i && (n & 1) == 1 ? n + 1 : n;
}
// node_modules/vgpu/dist/native-validation.js
function sc(e, t) {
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
var cc = /* @__PURE__ */ new WeakMap();
function lc(e, t, n = []) {
	let r;
	try {
		r = sc(e, t);
	} catch (e) {
		throw e instanceof S ? e : fn("pipeline.setup", e);
	}
	let { value: i, error: a } = r;
	return cc.set(i, {
		error: Promise.all([uc(n), a]).then((e) => e.find(Boolean) ?? null),
		claimed: !1
	}), i;
}
function uc(e) {
	return Promise.all(e.map((e) => {
		let t = cc.get(e);
		return t && (t.claimed = !0), t?.error;
	})).then((e) => e.find(Boolean) ?? null);
}
async function dc(e, t, n) {
	let r = cc.get(e), i = await r?.error;
	i && !r?.claimed && await n(fn(t, i));
}
function fc(e, t, n, r, i) {
	try {
		let { value: a, error: o } = sc(e, r);
		return t.push({
			error: o,
			where: n,
			origin: i
		}), a;
	} catch (e) {
		throw e instanceof S ? e : pc(n, e);
	}
}
function pc(e, t) {
	return new S({
		code: "VGPU-COMPUTE-VALIDATION",
		message: "WebGPU compute operation failed validation.",
		where: e,
		cause: t,
		fix: "Check pipeline compilation, resource compatibility, dispatch counts, and device limits."
	});
}
async function mc(e, t) {
	let n = await Promise.all(e.map((e) => e.origin?.())), r = !1;
	for (let [i, a] of e.entries()) {
		let e = await a.error;
		n[i] ? r = !0 : e && (!r || a.origin) && (await t(pc(a.where, e)), r = !0);
	}
}
// node_modules/vgpu/dist/set-layouts.js
var hc = /* @__PURE__ */ new WeakMap();
function gc(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), a = new Set(e.filter((e) => e.bindingLayout?.kind === "texture" && e.bindingLayout.texture.sampleType === "depth").map((e) => `${e.group}:${e.binding}`));
	for (let e of t) {
		let t = e.stage === "vertex" ? 1 : e.stage === "fragment" ? 2 : 4;
		for (let r of na(e, "bindings", "visibility")) {
			let e = `${r.group}:${r.binding}`;
			n.set(e, (n.get(e) ?? 0) | t);
		}
		for (let t of na(e, "samplingPairs", "visibility")) {
			if (t.mode !== "filtering") continue;
			let e = `${t.texture.group}:${t.texture.binding}`;
			a.has(e) ? i.add(`${t.sampler.group}:${t.sampler.binding}`) : r.add(e);
		}
	}
	let o = (e) => n.get(`${e.group}:${e.binding}`) ?? 0;
	return Object.defineProperty(o, "filterable", { value: r }), Object.defineProperty(o, "nonFilteringSamplers", { value: i }), o;
}
function _c(e, t, n = rl) {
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
function el(e, t, n, r = rl) {
	let i = /* @__PURE__ */ new Map(), a = n.bindings.filter((e) => r(e) !== 0).map((e) => e.group), o = Math.max(-1, ...a);
	for (let a = 0; a <= o; a++) i.set(a, tl(e, t, n, a, r));
	return i;
}
function tl(e, t, n, r, i = rl) {
	return nl(e, `${t}.group${r}.bgl`, _c(n.bindings, r, i));
}
function nl(e, t, n) {
	let r = hc.get(e.gpu);
	r || (r = /* @__PURE__ */ new Map(), hc.set(e.gpu, r));
	let i = JSON.stringify(n), a = r.get(i);
	if (a) return a;
	let o = function(e, t) {
		return rt.set(e, function(e) {
			return { entries: e.entries.map((e) => ({ ...e })) };
		}(t)), e;
	}(lc(e, () => e.gpu.createBindGroupLayout({
		label: t,
		entries: n
	})), { entries: n });
	return r.set(i, o), o;
}
function rl(e) {
	let t = globalThis.GPUShaderStage, n = t?.VERTEX ?? 1, r = t?.FRAGMENT ?? 2, i = t?.COMPUTE ?? 4;
	return e.kind === "buffer" ? n | r | i : r | i;
}
// node_modules/vgpu/dist/set-core.js
var il = Object.freeze([]), al = /* @__PURE__ */ new WeakMap(), ol = Symbol("no cleanup failure");
function sl(e) {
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
	ee();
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
	function ee() {
		let e = m("layout");
		for (let [t, n] of e.bindGroupLayouts) {
			let r = c.get(t);
			if (r?.layout === n) continue;
			r && (e.cache.clearOwner(s, t), p());
			let i = new Set(at(n)?.entries.map((e) => e.binding) ?? []), a = e.reflection.bindings.filter((e) => e.group === t && i.has(e.binding));
			c.set(t, {
				layout: n,
				active: i,
				bindings: a
			});
		}
	}
	function g(e, t) {
		let r = i.get(e);
		if (r) return function(e, t, r) {
			so(e.info, r, n), oe(e.info.group);
			let i = ll(e.info, r);
			ul(e, t, i);
			let a = ml(e.identity);
			return i === "lib" ? _(e, function(e, t) {
				return io(e) && io(t) ? {
					...e,
					...t
				} : t;
			}(e.libValue, r)) : y(e, r, ao(e.info, r, te(e.info))), e.ownership ??= i, h(e) ? pl(e, a) : [];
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
			oe(e.info.group);
			let a = ll(e.info, r);
			if (ul(e, t, a), function(e, t, n) {
				let r = e.memberOwnership.get(t);
				if (r && r !== n) throw lt(t, r);
			}(e, t, a), a !== "lib") throw O(`${n}.set`, `Member '${t}' needs a JS value; set resource '${e.info.name}' instead.`);
			let o = ml(e.identity);
			return _(e, {
				...(i = e.libValue ?? hl(se(e)), io(i) ? i : {}),
				[t]: r
			}), e.ownership ??= a, e.memberOwnership.set(t, a), h(e) ? pl(e, o) : [];
		}(a, e, t);
	}
	function _(e, t) {
		let r = se(e), i = (
		// node_modules/vgpu/dist/set-packing.js
		function(e, t) {
			(function(e) {
				if (e.size === void 0) throw O("set", `No se puede inferir byteLength para layout runtime-sized '${e.name}'.`);
			})(e), ps(e, t, "$", 0, e.size);
			let n = new ArrayBuffer(e.size);
			return ss(new DataView(n), e, 0, t), n;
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
		})(e.bytes, i) || (e.bytes = i, e.revision = (e.revision ?? 0) + 1, e.dirtyUniform = !0), (e.liveUniform || e.info.addressSpace !== "uniform") && (e.dirtyUniform = !0, v(e, !1));
	}
	function v(e, t) {
		e.prepareUniform?.(t), e.dirtyUniform &&= (e.buffer.write(e.bytes, 0), !1), t && (e.liveUniform = !0);
	}
	function te(e) {
		let t = m("set"), r = at(t.bindGroupLayouts.get(e.group))?.entries.find((t) => t.binding === e.binding), i = t.reflection.entryPoints.flatMap((e) => na(e, "samplingPairs", n)).find((t) => t.mode === "filtering" && t.texture.group === e.group && t.texture.binding === e.binding), a = i && t.reflection.bindings.find((e) => e.group === i.sampler.group && e.binding === i.sampler.binding);
		return {
			device: t.device,
			cache: t.cache,
			sourceHint: n,
			filterableTexture: r?.texture?.sampleType === "float",
			float32Filterable: t.device.features.has("float32-filterable"),
			pairedSampler: a
		};
	}
	function y(e, t, n) {
		let r = m("set");
		p(), e.resource = n.resource, e.uniformValue = n.uniformValue, e.prepareUniform = n.prepareUniform, e.identity = n.identity, e.cacheIdentity = n.cacheIdentity, e.resourceLabel = n.resourceLabel, e.sourceValue = t, e.followedTarget = n.followedTarget, e.markers = n.tracked?.map(({ resource: e, identity: t, subscribe: n }) => r.cache.marker(e, t, n)), e.dependencies = n.tracked?.map(({ identity: e }) => e) ?? [], e.underlyingBuffer = n.underlyingBuffer;
	}
	function ne(e) {
		let t = e.followedTarget;
		if (!t) return;
		if (e.markers?.[0]?.destroyed) throw st(n, e.info, e.resourceLabel);
		let r = t.depth ? t.target.depth : t.target.color;
		r && hi(r.resourceIdentity) !== ml(e.identity) && y(e, t.target, ao(e.info, t.target, te(e.info)));
	}
	function re() {
		m("bindingState");
		let e = [];
		for (let t of i.values()) if (h(t) && !o.has(t.info.group) && t.resource && (ne(t), t.followedTarget && e.push(t), t.markers?.some((e) => e.destroyed))) throw st(n, t.info, t.resourceLabel);
		return e;
	}
	function b() {
		let e = m("preflight").cache.lifetime.destroyEpoch;
		if (u === e) {
			for (let e of d) ne(e);
			if (u === e) return;
		}
		l.fullVerifications++, d = re();
		for (let e of i.values()) h(e) && !o.has(e.info.group) && ae(e.info);
		u = e;
	}
	function ie(e) {
		let t = m("layout").bindGroupLayouts.get(e);
		if (!t) throw O(`${n}.layout`, `@group(${e}) does not exist in '${n}'.`);
		return t;
	}
	function ae(e) {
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
			return new S({
				code: "VGPU-R1-BINDING-NEVER-SET",
				message: `Unset \`${t.name}\` @group(${t.group}) @binding(${t.binding}) in '${e}'. Fix: ${n}; or ${e}.group(${t.group}, bindGroup).`,
				where: `${e}.draw`
			});
		}(n, e);
		return t;
	}
	function oe(e) {
		if (o.has(e)) throw function(e, t) {
			return new S({
				code: "VGPU-R4-GROUP-CLAIMED",
				message: `group ${t} of '${e}' is claimed; set() cannot update it.`,
				fix: `Call set() first, or build from ${e}.layout(${t}); pass dynamic offsets to p.draw().`,
				where: `${e}.set`
			});
		}(n, e);
	}
	function se(e) {
		if (e.info.kind !== "buffer" || !e.info.layout?.size) throw O(`${n}.set`, `Binding '${e.info.name}' needs a compatible resource, not JS.`);
		return e.info.layout;
	}
	let ce = {
		dispose() {
			let e = t;
			if (!e) return;
			t = void 0, al.set(ce, { disposedError: r });
			let n = ol;
			try {
				e.cache.clearOwner(s);
			} catch (e) {
				n = e;
			}
			for (let e of i.values()) if (e.buffer && !e.mayHaveNativeConsumers) try {
				e.buffer.destroy();
			} catch (e) {
				n === ol && (n = e);
			}
			if (i.clear(), o.clear(), c.clear(), f.clear(), d = [], n !== ol) throw n;
		},
		assertUsable: re,
		preflight: b,
		refreshLayouts: ee,
		captureResources: function() {
			let e = m("resourceSnapshots");
			b();
			let t = [];
			for (let n of i.values()) h(n) && !o.has(n.info.group) && (n.info.addressSpace === "uniform" && v(n, !0), n.markers?.length || n.followedTarget) && t.push({
				lifetime: e.cache.lifetime,
				markers: n.markers ?? [],
				group: n.info.group,
				binding: n.info.binding,
				bindingName: n.info.name,
				bindingKind: n.info.kind,
				capturedIdentity: ml(n.identity),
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
			for (let [n, r] of Object.entries(e)) t.push(...g(n, r));
			return t;
		},
		claimGroup: function(e, t, r) {
			ie(e), function(e, t, n, r) {
				let i = ot(n);
				if (!i) return;
				let a = at(r);
				if (!a) return;
				let o = function(e, t) {
					if (e.length !== t.length) return `expected ${e.length} bindings and received ${t.length}`;
					let n = dl(e), r = dl(t);
					for (let [e, t] of n) {
						let n = r.get(e);
						if (!n) return `missing @binding(${e})`;
						if (fl(t) !== fl(n)) return `@binding(${e}) does not match the reflected layout`;
					}
				}(a.entries, i.layout.entries);
				if (o) throw new S({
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
		layout: ie,
		bindGroups: function(e) {
			return m("bindGroups"), b(), a.map((t) => function(e, t) {
				let r = m("bindGroups"), i = o.get(e);
				if (i) return {
					group: e,
					bindGroup: i,
					offsets: il,
					claimValidation: ot(i) ? void 0 : {
						label: n,
						group: e
					}
				};
				let a = f.get(e);
				if (a) return a();
				l.groupPlanBuilds++;
				let u = c.get(e)?.bindings ?? [], d = [], p = [], h = [], ee = !0;
				for (let e of u) {
					let n = ae(e), i = n.uniformValue?.() ?? (n.bytes && e.addressSpace === "uniform" ? cl(n) : void 0);
					ee &&= !i && !n.uniformValue && !n.prepareUniform;
					let a = t && i ? t.capture(i, r.cache) : void 0;
					a || v(n, !1), !a && n.buffer && (n.mayHaveNativeConsumers = !0), d.push(a?.resource ?? n.resource), p.push({
						binding: e.binding,
						key: a?.identity ?? n.cacheIdentity ?? n.identity
					}), a ? h.push(a.identity) : n.dependencies && h.push(...n.dependencies);
				}
				let g = ie(e), _ = () => r.device.gpu.createBindGroup({
					label: `${n}.group${e}`,
					layout: g,
					entries: u.map((e, t) => ({
						binding: e.binding,
						resource: d[t]
					}))
				}), te = ea(p), y = () => ({
					group: e,
					bindGroup: r.cache.getOrCreate(s, e, g, p, h, _, te),
					offsets: il
				});
				return ee && f.set(e, y), y();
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
	return al.set(ce, {
		cache: e.cache,
		owner: s,
		stats: l
	}), ce;
}
function cl(e) {
	let t = e.ownedValue;
	return t && t.revision === e.revision ? t : e.ownedValue = {
		owner: e.captureToken,
		revision: e.revision,
		bytes: new Uint8Array(e.bytes)
	};
}
function ll(e, t) {
	return e.bindingLayout?.kind === "buffer" && (typeof t != "object" || !t || ArrayBuffer.isView(t) || t instanceof ArrayBuffer || Array.isArray(t) || !(t instanceof f || t instanceof x || hr(t) || os(t) || as(t)) && !ns(t)) ? "lib" : "user";
}
function ul(e, t, n) {
	if (e.ownership && e.ownership !== n) throw lt(t, e.ownership);
}
function dl(e) {
	return new Map(e.map((e) => [e.binding, e]));
}
function fl(e) {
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
function pl(e, t) {
	let n = ml(e.identity);
	return !n || t === n ? [] : [{
		group: e.info.group,
		binding: e.info.binding,
		bindingName: e.info.name,
		bindingKind: e.info.kind,
		previousIdentity: t,
		newIdentity: n
	}];
}
function ml(e) {
	return e === void 0 ? void 0 : hi(e);
}
function hl(e) {
	if (e.members) return Object.fromEntries(e.members.map((e) => [e.name, hl(e.layout)]));
	switch (e.type.kind) {
		case "scalar":
		case "atomic": return 0;
		case "vector": return Array.from({ length: e.type.width }, () => 0);
		case "matrix": return Array.from({ length: e.type.columns * e.type.rows }, () => 0);
		case "array": {
			let t = e.element;
			return e.type.count === void 0 || !t ? [] : Array.from({ length: e.type.count }, () => hl(t));
		}
	}
}
var gl = Object.freeze([
	0,
	0,
	0,
	1
]);
function _l(e, t) {
	let n = Array.isArray(e) ? e : [
		e?.r,
		e?.g,
		e?.b,
		e?.a
	];
	if (n.length !== 4 || !n.every((e) => typeof e == "number" && Number.isFinite(e))) throw new S({
		code: "VGPU-CLEAR-COLOR-INVALID",
		message: `Invalid ${t}: expected four finite numbers.`,
		fix: "Assign [r, g, b, a] or a GPUColor object ({ r, g, b, a }).",
		where: t
	});
	return eu(e);
}
function eu(e) {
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
function tu(e) {
	return e.colors ?? [{ format: e.format ?? "rgba8unorm" }];
}
function nu(e) {
	return e.depth === !0 ? "depth24plus" : e.depth || void 0;
}
function ru(e) {
	let t = e.msaa;
	if (t === !0 || t === 4) return 4;
	if (t === void 0 || t === !1) return 1;
	let n = hn();
	throw n.code = "VGPU-TARGET-MSAA-INVALID", n.message = `msaa received ${t}; WebGPU 1|4; use true`, n;
}
function r(e, t) {
	if (!Array.isArray(e?.size) || e.size.length !== 2 || !Array.from(e.size).every((e) => Number.isSafeInteger(e) && e > 0)) throw hn();
	let n = nu(e);
	if (n === "stencil8") throw function(e) {
		return new S({
			code: "VGPU-TARGET-DEPTH-STENCIL-ONLY",
			message: `depth received '${e}'; stencil-only depth targets are not supported yet.`,
			fix: "Use a format with a depth aspect such as \"depth24plus\" or \"depth24plus-stencil8\".",
			where: "target"
		});
	}(n);
	if (ru(e) === 4) for (let n of tu(e)) au(n.format, t);
}
function au(e, t) {
	if (t.isCompatibilityMode && e === "rgba16float") throw O("target", "Dawn compatibility mode does not support rgba16float+msaa.", "Use rgba8unorm for MSAA here, or disable msaa.");
}
function ou(e, t, n, r) {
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
function su(e, t, n, r, i) {
	if (i) {
		let t = {
			view: e.createView(),
			depthReadOnly: !0
		};
		return cu(e.format) && (t.stencilReadOnly = !0), t;
	}
	let a = {
		view: e.createView(),
		depthLoadOp: t ? "load" : "clear",
		depthStoreOp: e.sampleCount > 1 ? "discard" : "store"
	};
	return t || (a.depthClearValue = n ?? 1), e.format && cu(e.format) && (a.stencilLoadOp = t ? "load" : "clear", a.stencilStoreOp = e.sampleCount > 1 ? "discard" : "store", t || (a.stencilClearValue = r ?? 0)), a;
}
function cu(e) {
	return !!e && e.includes("stencil");
}
function lu(e, t) {
	return e[0] === t[0] && e[1] === t[1];
}
function uu(e) {
	return typeof e == "object" && !!e && typeof e.renderPassDescriptor == "function";
}
// node_modules/vgpu/dist/pipeline-store.js
var du = 1, fu = 1, pu = /* @__PURE__ */ new WeakMap(), mu = /* @__PURE__ */ new WeakMap();
function hu(e) {
	return `${e.colors.join(",")}:${e.depth ?? "none"}:${e.sampleCount ?? 1}`;
}
function gu(e, t, n, r = "") {
	return `compute|${ud(pu, e, () => du++)}|${ud(mu, t, () => fu++)}|${n}|${r}`;
}
function _u(e, t, n, r, i) {
	if (r === void 0) {
		let e = {
			vertex: "vs_main",
			fragment: "fs_main",
			compute: "cs_main"
		}[n], r;
		for (let i of t) if (i.stage === n && (r ??= i, i.name === e)) return i;
		return r;
	}
	if (typeof r != "string") throw rn(e, `${n} received ${id(r)}; expected an entry point name string.`, i);
	let a = t.find((e) => e.name === r);
	if (!a) throw rn(e, `"${r}" matches no entry point in the shader; available entry points: ${ed(t)}.`, i);
	if (a.stage !== n) throw rn(e, `"${r}" is a @${a.stage} entry point, not @${n}; available entry points: ${ed(t)}.`, i);
	return a;
}
function ed(e) {
	return e.length ? e.map((e) => `"${e.name}" (@${e.stage})`).join(", ") : "none";
}
function td(e, t, n, r) {
	if (t !== void 0 && (typeof t != "object" || !t || Array.isArray(t))) throw nn(e, `received ${id(t)}; expected { overrideNameOrId: number | boolean }.`, r);
	let i = new Map(n.map((e) => [nd(e), e])), a = {};
	for (let [o, s] of Object.entries(t ?? {})) {
		if (!i.has(o)) throw nn(e, `"${o}" matches no override in the shader; available overrides: ${rd(n)}.`, r);
		if (typeof s == "boolean") a[o] = +!!s;
		else {
			if (typeof s != "number" || !Number.isFinite(s)) throw nn(e, `"${o}" received ${id(s)}; use a finite number or a boolean (WebGPU converts the value to the override's WGSL type, and NaN/Infinity fail that conversion).`, r);
			a[o] = s;
		}
	}
	for (let t of n) {
		let n = nd(t);
		if (t.defaultValue === void 0 && !(n in a)) throw nn(e, `override '${t.name}' has no default value and must be provided; add constants: { "${n}": value }.`, r);
	}
	return Object.keys(a).length === 0 ? {} : {
		constants: a,
		constantsKey: function(e) {
			return `cn~${Object.entries(e).sort(([e], [t]) => e < t ? -1 : +(e > t)).map(([e, t]) => `${e}=${t}`).join("~")}`;
		}(a)
	};
}
function nd(e) {
	return e.id === void 0 ? e.name : String(e.id);
}
function rd(e) {
	return e.length ? e.map((e) => e.id === void 0 ? `"${e.name}"` : `"${e.id}" (@id of ${e.name})`).join(", ") : "none";
}
function id(e) {
	if (typeof e == "string") return `"${e}"`;
	try {
		return JSON.stringify(e) ?? String(e);
	} catch {
		return String(e);
	}
}
function ad(e, t) {
	let n = /* @__PURE__ */ new Map();
	return {
		get(r, i) {
			let a = n.get(r);
			return a || (a = lc(e, () => e.gpu.createShaderModule({
				label: i,
				code: r
			})), n.set(r, a), t?.(a, i)), a;
		},
		dispose() {
			n.clear();
		}
	};
}
function od(e, t) {
	let n = /* @__PURE__ */ new Map();
	return {
		get(r) {
			let i = function(e) {
				return JSON.stringify([...e.entries()].map(([e, t]) => ({
					group: e,
					entries: function(e) {
						return (at(e)?.entries ?? []).map((e) => ({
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
			return a || (a = lc(e, () => e.gpu.createPipelineLayout({ bindGroupLayouts: function(e) {
				let t = Math.max(-1, ...e.keys()), n = [];
				for (let r = 0; r <= t; r++) n.push(dd(e, r));
				return n;
			}(r) }), [...r.values()]), n.set(i, a), t?.(a, "pipeline.layout")), a;
		},
		dispose() {
			n.clear();
		}
	};
}
function sd(e, t = {}) {
	return new cd(e, t);
}
var cd = class {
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
			let { value: e, error: r } = sc(this.device, t);
			i.pipeline = e;
			let o = Promise.all([uc(n.dependencies ?? []), r]).then(async (t) => {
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
		if (r?.pipeline) return r.validated ? Promise.resolve(r.pipeline) : (r.pending ??= ld(), r.pending.promise);
		if (r?.pending) return r.pending.promise;
		r = {
			generation: 0,
			pending: ld()
		}, this.#e.set(e, r);
		let i = r, a = i.pending, o = ++i.generation, s, c;
		try {
			let e = sc(this.device, t);
			s = e.value, c = e.error;
		} catch (e) {
			s = Promise.reject(e), c = Promise.resolve(null);
		}
		let l = Promise.all([
			s.then((e) => ({ value: e }), (e) => ({ cause: e })),
			uc(n.dependencies ?? []),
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
function ld() {
	let e, t, n = new Promise((n, r) => {
		e = n, t = r;
	});
	return n.catch(() => void 0), {
		promise: n,
		resolve: e,
		reject: t
	};
}
function ud(e, t, n) {
	let r = e.get(t);
	return r || (r = n(), e.set(t, r)), r;
}
function dd(e, t) {
	let n = e.get(t);
	if (!n) throw function(e) {
		return new S({
			code: "VGPU-PIPELINE-LAYOUT-GAP",
			message: `Pipeline bind group ${e} is missing.`,
			fix: "Use consecutive @group() indices starting at 0.",
			where: "pipeline layout"
		});
	}(t);
	return n;
}
// node_modules/vgpu/dist/frame-state.js
var fd = n("frame-state");
function pd(e) {
	return e.service(fd, md);
}
function md() {
	let e = /* @__PURE__ */ new Set(), t = hd(), n = !1, r = !1, i = {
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
				let n = hd();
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
function hd() {
	return globalThis.performance?.now?.() ?? Date.now();
}
// node_modules/vgpu/dist/surface.js
function gd(e, t, n = {}) {
	var r;
	let i = M(e, "surface"), a = i.service(_d, () => /* @__PURE__ */ new Map()), o = a.get(t);
	if (o && !o.disposed) throw r = o.label, new S({
		code: "VGPU-SURFACE-DUPLICATE",
		message: `Canvas already has surface${r ? ` '${r}'` : ""}. Fix: reuse or dispose it.`,
		where: "surface"
	});
	let s = new af(i.device, t, n, (e) => {
		a.get(e.canvas) === e && a.delete(e.canvas), c(), l();
	}), c = pd(i).onAdvance(() => s.applyAutoResize()), l = i.own("resource", () => s.dispose());
	return a.set(t, s), s;
}
var _d = n("surfaces"), ef = 0, tf = 0;
function nf() {
	--tf;
}
function rf(e) {
	return e instanceof af;
}
var af = class {
	device;
	canvas;
	options;
	unregister;
	[gr] = !0;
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
		this.device = e, this.canvas = t, this.options = n, this.unregister = r, this.label = n.label, this.#s = n.clearColor === void 0 ? gl : _l(n.clearColor, "surface.clearColor");
		let i = t.getContext("webgpu");
		if (!i) throw new S({
			code: "VGPU-SURFACE-CONTEXT",
			message: "Canvas WebGPU context failed. Fix: check navigator.gpu and remove any existing 2d/webgl context.",
			where: "surface"
		});
		if (this.context = i, this.layoutBacked = function(e) {
			return typeof e.clientWidth == "number";
		}(t), n.autoResize === !0 && !this.layoutBacked) throw new S({
			code: "VGPU-SURFACE-AUTORESIZE-UNSUPPORTED",
			message: "autoResize needs clientWidth. Fix: call surface.resize([w,h]) for OffscreenCanvas; onResize still fires.",
			where: "surface"
		});
		this.autoResize = n.autoResize ?? (!n.size && this.layoutBacked), this.#o = ff(n.dpr), this.format = n.format ?? globalThis.navigator?.gpu?.getPreferredCanvasFormat?.() ?? "bgra8unorm", this.#t = function(e) {
			if (e !== void 0 && e !== !1) {
				if (e === !0) return "depth24plus";
				if (of.has(e)) return e;
				throw function(e) {
					return new S({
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
			throw new S({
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
		let a = lf(t), o = function(e, t, n, r) {
			return t.size ? df(t.size) : n ? cf(e, r) : df(lf(e));
		}(t, n, this.layoutBacked, this.#o);
		(n.size || this.layoutBacked) && uf(t, o);
		try {
			i.configure({
				device: e.gpu,
				format: this.format,
				alphaMode: n.alphaMode ?? "premultiplied",
				colorSpace: n.colorSpace ?? "srgb",
				usage: pf()
			}), this.#c = this.#_(o), this.#l = Object.freeze([...o]);
		} catch (e) {
			try {
				i.unconfigure?.();
			} catch {}
			if (n.size || this.layoutBacked) try {
				uf(t, a);
			} catch {}
			throw e;
		}
	}
	get gpu() {
		return this.context;
	}
	get size() {
		return this.#g(), lf(this.canvas);
	}
	get texelSize() {
		let e = this.size;
		return [1 / e[0], 1 / e[1]];
	}
	get color() {
		return this.#g(), new x(this.device, this.context.getCurrentTexture(), {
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
		return eu(this.#s);
	}
	set clearColor(e) {
		this.#s = _l(e, "surface.clearColor");
	}
	get disposed() {
		return this.#u;
	}
	[_r]() {
		return this.#g(), this.#e;
	}
	resize(e) {
		var t;
		if (this.#g(), this.#d) throw t = this.options.label, new S({
			code: "VGPU-SURFACE-RESIZE-REENTRANT",
			message: `Cannot resize this surface${t ? ` '${t}'` : ""} in onResize. Fix: resize derived targets only.`,
			where: "surface.resize"
		});
		this.#f(df(e), this.#o, !0);
	}
	applyAutoResize() {
		if (this.#u) return;
		if (this.autoResize && this.layoutBacked) {
			let e = ff(this.options.dpr), t = cf(this.canvas, e);
			this.#f(t, e, !0);
			return;
		}
		let e = df(lf(this.canvas));
		lu(this.#l, e) || this.#f(e, this.#o, !1);
	}
	onResize(e) {
		this.#g(), this.#i.add(e);
		let t = this.#d;
		this.#d = !0, ef += 1;
		try {
			e(this.#h());
		} finally {
			--ef, this.#d = t;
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
		let o = df(lf(this.canvas));
		return lu(this.#l, o) || this.#f(o, this.#o, !1), {
			colorAttachments: [ou(this.context.getCurrentTexture(), this.#c.msaaColor, t, n)],
			depthStencilAttachment: this.#c.depth ? su(this.#c.depth, n, r, i, a) : void 0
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
			sf(this.#c.all);
		} catch (t) {
			e.push(t);
		}
		if (e.length) throw e[0];
	}
	#f(e, t, n) {
		let r = !lu(this.#l, e), i = !lu(lf(this.canvas), e);
		if (!r && !i) {
			this.#o = t;
			return;
		}
		let a = Object.freeze([...e]), o = r ? this.#_(a) : this.#c, s = this.#c, c = n && (i || r && s.all.length > 0), l = this.#d;
		this.#d = !0, ef += 1;
		try {
			i && uf(this.canvas, a), this.#o = t, this.#l = a, this.#c = o;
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
				sf(s.all);
			} catch (t) {
				e.push(t);
			}
			if (e.length) throw e[0];
		} finally {
			--ef, this.#d = l;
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
		let e = lf(this.canvas);
		return {
			width: e[0],
			height: e[1],
			dpr: this.#o,
			surface: this
		};
	}
	#g() {
		if (this.#u) throw function(e) {
			return new S({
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
				sf(t);
			} catch {}
			throw e;
		}
	}
}, of = /* @__PURE__ */ new Set([
	"depth16unorm",
	"depth24plus",
	"depth24plus-stencil8",
	"depth32float",
	"depth32float-stencil8"
]);
function sf(e) {
	let t = [];
	for (let n of e) try {
		n.destroy();
	} catch (e) {
		t.push(e);
	}
	if (t.length) throw t[0];
}
function cf(e, t) {
	return df([Math.round(e.clientWidth * t), Math.round(e.clientHeight * t)]);
}
function lf(e) {
	return [e.width, e.height];
}
function uf(e, t) {
	let n = e;
	n.width = t[0], n.height = t[1];
}
function df(e) {
	return [Math.max(1, Math.floor(e[0])), Math.max(1, Math.floor(e[1]))];
}
function ff(e) {
	let t = globalThis.devicePixelRatio ?? 1;
	return Array.isArray(e) ? Math.min(e[1], Math.max(e[0], t)) : typeof e == "number" ? e : t;
}
function pf() {
	let e = globalThis.GPUTextureUsage;
	return e ? e.RENDER_ATTACHMENT | e.TEXTURE_BINDING | e.COPY_SRC : void 0;
}
// node_modules/vgpu/dist/indirect.js
var mf = {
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
function hf(e, t, n, r, i) {
	let a = typeof n == "object" && n ? n.buffer : void 0, o = gf(n) ? n : gf(a) ? a : void 0;
	if (!o) throw w(e, `received ${_f(n)}; expected a StorageBuffer or { buffer, offset? }.`, t);
	ar(o.buffer, t, i);
	let s = o === n ? 0 : n.offset ?? 0;
	if (typeof s != "number" || !Number.isInteger(s) || s < 0) throw w(e, `offset must be an integer >= 0; received ${_f(s)}.`, t);
	if (s % 4 != 0) throw w(e, `offset must be a multiple of 4 (WebGPU requires "indirectOffset is a multiple of 4"); received ${s}.`, t);
	if (!o.buffer.options.usage.includes("indirect")) throw w(e, `the buffer lacks the "indirect" usage (WebGPU requires "indirectBuffer.usage contains INDIRECT"); create it with storage(gpu, ${o.size}, { indirect: true }).`, t);
	let { bytes: c, args: l } = mf[r];
	if (s + c > o.size) throw w(e, `${r} reads ${c} bytes (${l}) at offset ${s}, but offset + ${c} = ${s + c} exceeds the buffer size ${o.size}.`, t);
	return {
		buffer: o.gpu,
		offset: s
	};
}
function gf(e) {
	return typeof e == "object" && !!e && "gpu" in e && "size" in e && e.buffer instanceof f;
}
function _f(e) {
	if (typeof e == "string") return `"${e}"`;
	try {
		return JSON.stringify(e) ?? String(e);
	} catch {
		return String(e);
	}
}
// node_modules/vgpu/dist/frame-protocols.js
var ep = Symbol("vgpu.frame.drawable"), tp = Symbol("vgpu.frame.bundle"), np = Symbol("vgpu.frame.passAttachment"), rp = Symbol("vgpu.frame.compute");
// node_modules/vgpu/dist/sampler.js
function ip(e, t) {
	return cp(M(e, "sampler")).sampler(t);
}
var ap = 1;
function op(e) {
	if (typeof e != "object" || !e) return JSON.stringify(e);
	if (Array.isArray(e)) return `[${e.map(op).join(",")}]`;
	let t = e;
	return `{${Object.keys(t).sort().map((e) => `${JSON.stringify(e)}:${op(t[e])}`).join(",")}}`;
}
// node_modules/vgpu/dist/render-service.js
var sp = n("render-service");
function cp(e) {
	return e.service(sp, lp);
}
function lp(e) {
	let t = e.device, n = fi(), r = sd(t, {
		errorSink: (t) => e.reportError(t),
		registerSettledSource: (t) => e.registerSettledSource(t)
	}), i = sd(t, {
		errorSink: (t) => e.reportError(t),
		registerSettledSource: (t) => e.registerSettledSource(t)
	}), a = /* @__PURE__ */ new Set(), o = e.registerSettledSource(() => [...a]), s = (t, n) => {
		let r = dc(t, n, (t) => e.reportError(t));
		a.add(r), r.then(() => a.delete(r), () => a.delete(r));
	}, c = ad(t, s), l = od(t, s), u = function(e) {
		let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new WeakMap();
		return {
			sampler(r = {}) {
				let i = op(r), a = t.get(i);
				return a || (a = e.gpu.createSampler(r), t.set(i, a), n.set(a, {
					kind: "sampler",
					id: ap++
				})), a;
			},
			identity(e) {
				let t = n.get(e);
				return t || (t = {
					kind: "sampler",
					id: ap++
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
var up = /* @__PURE__ */ new WeakSet(), dp = !0;
function fp(e) {
	try {
		return Object.isFrozen(e);
	} catch {
		return !1;
	}
}
function pp(e) {
	fp(e) || (dp = !1);
}
function mp(e, t) {
	return B(e, t, (e) => ({
		bindings: z(V(e, "bindings", `${t}.bindings`), `${t}.bindings`, hp),
		entryPoints: z(V(e, "entryPoints", `${t}.entryPoints`), `${t}.entryPoints`, gp),
		overrides: z(V(e, "overrides", `${t}.overrides`), `${t}.overrides`, nm),
		featuresRequired: z(V(e, "featuresRequired", `${t}.featuresRequired`), `${t}.featuresRequired`, th),
		aliases: z(V(e, "aliases", `${t}.aliases`), `${t}.aliases`, rm),
		structs: z(V(e, "structs", `${t}.structs`), `${t}.structs`, im),
		hostShareableLayouts: z(V(e, "hostShareableLayouts", `${t}.hostShareableLayouts`), `${t}.hostShareableLayouts`, sm)
	}));
}
function hp(e, t) {
	return B(e, t, (e) => {
		let n = H(e, "addressSpace", `${t}.addressSpace`), r = H(e, "access", `${t}.access`), i = H(e, "struct", `${t}.struct`), a = H(e, "layout", `${t}.layout`), o = H(e, "bindingLayout", `${t}.bindingLayout`);
		return {
			group: G(V(e, "group", `${t}.group`), `${t}.group`),
			binding: G(V(e, "binding", `${t}.binding`), `${t}.binding`),
			name: U(e, "name", `${t}.name`),
			mangledName: U(e, "mangledName", `${t}.mangledName`),
			type: L(V(e, "type", `${t}.type`), `${t}.type`),
			kind: K(V(e, "kind", `${t}.kind`), `${t}.kind`, [
				"buffer",
				"texture",
				"sampler",
				"externalTexture",
				"unknown"
			]),
			...n.present ? { addressSpace: K(n.value, `${t}.addressSpace`, [
				"function",
				"private",
				"workgroup",
				"uniform",
				"storage",
				"handle"
			]) } : {},
			...r.present ? { access: K(r.value, `${t}.access`, [
				"read",
				"write",
				"read_write"
			]) } : {},
			...i.present ? { struct: im(i.value, `${t}.struct`) } : {},
			...a.present ? { layout: sm(a.value, `${t}.layout`) } : {},
			...o.present ? { bindingLayout: function(e, t) {
				return B(e, t, (e) => {
					let n = W(V(e, "kind", `${t}.kind`), `${t}.kind`);
					switch (n) {
						case "buffer": return {
							kind: n,
							buffer: B(V(e, "buffer", `${t}.buffer`), `${t}.buffer`, (e) => {
								let n = H(e, "minBindingSize", `${t}.buffer.minBindingSize`);
								return V(e, "hasDynamicOffset", `${t}.buffer.hasDynamicOffset`) !== !1 && q(`${t}.buffer.hasDynamicOffset`, "prepared layouts require false"), {
									type: K(V(e, "type", `${t}.buffer.type`), `${t}.buffer.type`, [
										"uniform",
										"storage",
										"read-only-storage"
									]),
									hasDynamicOffset: !1,
									...n.present ? { minBindingSize: G(n.value, `${t}.buffer.minBindingSize`) } : {}
								};
							})
						};
						case "sampler": return {
							kind: n,
							sampler: B(V(e, "sampler", `${t}.sampler`), `${t}.sampler`, (e) => ({ type: K(V(e, "type", `${t}.sampler.type`), `${t}.sampler.type`, [
								"filtering",
								"non-filtering",
								"comparison"
							]) }))
						};
						case "texture": return {
							kind: n,
							texture: B(V(e, "texture", `${t}.texture`), `${t}.texture`, (e) => ({
								sampleType: K(V(e, "sampleType", `${t}.texture.sampleType`), `${t}.texture.sampleType`, [
									"float",
									"unfilterable-float",
									"depth",
									"sint",
									"uint"
								]),
								viewDimension: K(V(e, "viewDimension", `${t}.texture.viewDimension`), `${t}.texture.viewDimension`, [
									"1d",
									"2d",
									"2d-array",
									"cube",
									"cube-array",
									"3d"
								]),
								multisampled: ih(V(e, "multisampled", `${t}.texture.multisampled`), `${t}.texture.multisampled`)
							}))
						};
						case "storageTexture": return {
							kind: n,
							storageTexture: B(V(e, "storageTexture", `${t}.storageTexture`), `${t}.storageTexture`, (e) => ({
								access: K(V(e, "access", `${t}.storageTexture.access`), `${t}.storageTexture.access`, [
									"write-only",
									"read-only",
									"read-write"
								]),
								format: U(e, "format", `${t}.storageTexture.format`),
								viewDimension: K(V(e, "viewDimension", `${t}.storageTexture.viewDimension`), `${t}.storageTexture.viewDimension`, [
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
							externalTexture: B(V(e, "externalTexture", `${t}.externalTexture`), `${t}.externalTexture`, () => ({}))
						};
						default: return q(`${t}.kind`, `unknown binding layout '${n}'`);
					}
				});
			}(o.value, `${t}.bindingLayout`) } : {}
		};
	});
}
function gp(e, t) {
	return B(e, t, (e) => {
		let n = K(V(e, "stage", `${t}.stage`), `${t}.stage`, [
			"vertex",
			"fragment",
			"compute"
		]), r = H(e, "workgroupSize", `${t}.workgroupSize`), i = H(e, "inputs", `${t}.inputs`);
		n === "vertex" && !i.present && q(`${t}.inputs`, "vertex entries require input metadata"), n !== "compute" && r.present && q(`${t}.workgroupSize`, "only compute entries may declare a workgroup size");
		let a = r.present ? function(e, t) {
			let n = z(e, t, (e, t) => e === "unresolved" ? NaN : (typeof e == "number" && Number.isFinite(e) || q(t, "expected a finite number or 'unresolved'"), e));
			return n.length !== 3 && q(t, "expected exactly three workgroup axes"), n;
		}(r.value, `${t}.workgroupSize`) : void 0;
		return n === "compute" && a === void 0 && q(`${t}.workgroupSize`, "compute entries require workgroup metadata"), {
			name: U(e, "name", `${t}.name`),
			mangledName: U(e, "mangledName", `${t}.mangledName`),
			stage: n,
			...a ? { workgroupSize: a } : {},
			bindings: z(V(e, "bindings", `${t}.bindings`), `${t}.bindings`, em),
			samplingPairs: z(V(e, "samplingPairs", `${t}.samplingPairs`), `${t}.samplingPairs`, tm),
			...i.present ? { inputs: z(i.value, `${t}.inputs`, _p) } : {}
		};
	});
}
function _p(e, t) {
	return B(e, t, (e) => ({
		name: U(e, "name", `${t}.name`),
		location: G(V(e, "location", `${t}.location`), `${t}.location`),
		type: L(V(e, "type", `${t}.type`), `${t}.type`)
	}));
}
function em(e, t) {
	return B(e, t, (e) => ({
		group: G(V(e, "group", `${t}.group`), `${t}.group`),
		binding: G(V(e, "binding", `${t}.binding`), `${t}.binding`)
	}));
}
function tm(e, t) {
	return B(e, t, (e) => ({
		texture: em(V(e, "texture", `${t}.texture`), `${t}.texture`),
		sampler: em(V(e, "sampler", `${t}.sampler`), `${t}.sampler`),
		mode: K(V(e, "mode", `${t}.mode`), `${t}.mode`, ["filtering", "comparison"])
	}));
}
function nm(e, t) {
	return B(e, t, (e) => {
		let n = H(e, "id", `${t}.id`), r = H(e, "defaultValue", `${t}.defaultValue`);
		return {
			name: U(e, "name", `${t}.name`),
			mangledName: U(e, "mangledName", `${t}.mangledName`),
			...n.present ? { id: G(n.value, `${t}.id`) } : {},
			...r.present ? { defaultValue: W(r.value, `${t}.defaultValue`) } : {}
		};
	});
}
function rm(e, t) {
	return B(e, t, (e) => ({
		name: U(e, "name", `${t}.name`),
		mangledName: U(e, "mangledName", `${t}.mangledName`),
		target: L(V(e, "target", `${t}.target`), `${t}.target`)
	}));
}
function im(e, t) {
	return B(e, t, (e) => ({
		name: U(e, "name", `${t}.name`),
		mangledName: U(e, "mangledName", `${t}.mangledName`),
		members: z(V(e, "members", `${t}.members`), `${t}.members`, am)
	}));
}
function am(e, t) {
	return B(e, t, (e) => {
		let n = H(e, "align", `${t}.align`), r = H(e, "size", `${t}.size`);
		return {
			name: U(e, "name", `${t}.name`),
			type: L(V(e, "type", `${t}.type`), `${t}.type`),
			...n.present ? { align: rh(n.value, `${t}.align`) } : {},
			...r.present ? { size: G(r.value, `${t}.size`) } : {}
		};
	});
}
function om(e, t) {
	return B(e, t, (e) => ({
		name: U(e, "name", `${t}.name`),
		resolvedName: U(e, "resolvedName", `${t}.resolvedName`),
		parameterNames: z(V(e, "parameterNames", `${t}.parameterNames`), `${t}.parameterNames`, th)
	}));
}
function L(e, t) {
	return B(e, t, (e) => {
		let n = W(V(e, "kind", `${t}.kind`), `${t}.kind`);
		switch (n) {
			case "scalar": return {
				kind: n,
				name: K(V(e, "name", `${t}.name`), `${t}.name`, [
					"f32",
					"f16",
					"i32",
					"u32",
					"bool"
				])
			};
			case "atomic": return {
				kind: n,
				element: L(V(e, "element", `${t}.element`), `${t}.element`)
			};
			case "vector": return {
				kind: n,
				width: K(V(e, "width", `${t}.width`), `${t}.width`, [
					2,
					3,
					4
				]),
				element: L(V(e, "element", `${t}.element`), `${t}.element`)
			};
			case "matrix": return {
				kind: n,
				columns: K(V(e, "columns", `${t}.columns`), `${t}.columns`, [
					2,
					3,
					4
				]),
				rows: K(V(e, "rows", `${t}.rows`), `${t}.rows`, [
					2,
					3,
					4
				]),
				element: L(V(e, "element", `${t}.element`), `${t}.element`)
			};
			case "array": {
				let r = H(e, "count", `${t}.count`), i = H(e, "countExpression", `${t}.countExpression`);
				return {
					kind: n,
					element: L(V(e, "element", `${t}.element`), `${t}.element`),
					...r.present ? { count: nh(r.value, `${t}.count`) } : {},
					...i.present ? { countExpression: W(i.value, `${t}.countExpression`) } : {}
				};
			}
			case "ptr": {
				let r = H(e, "access", `${t}.access`);
				return {
					kind: n,
					addressSpace: W(V(e, "addressSpace", `${t}.addressSpace`), `${t}.addressSpace`),
					element: L(V(e, "element", `${t}.element`), `${t}.element`),
					...r.present ? { access: W(r.value, `${t}.access`) } : {}
				};
			}
			case "sampler": return {
				kind: n,
				comparison: ih(V(e, "comparison", `${t}.comparison`), `${t}.comparison`)
			};
			case "texture": {
				let r = H(e, "dimension", `${t}.dimension`), i = H(e, "sampleType", `${t}.sampleType`), a = H(e, "texelFormat", `${t}.texelFormat`), o = H(e, "access", `${t}.access`);
				return {
					kind: n,
					textureKind: W(V(e, "textureKind", `${t}.textureKind`), `${t}.textureKind`),
					...r.present ? { dimension: K(r.value, `${t}.dimension`, [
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
					...i.present ? { sampleType: L(i.value, `${t}.sampleType`) } : {},
					...a.present ? { texelFormat: W(a.value, `${t}.texelFormat`) } : {},
					...o.present ? { access: K(o.value, `${t}.access`, [
						"read",
						"write",
						"read_write"
					]) } : {}
				};
			}
			case "identifier": {
				let r = H(e, "mangledName", `${t}.mangledName`);
				return {
					kind: n,
					name: U(e, "name", `${t}.name`),
					...r.present ? { mangledName: W(r.value, `${t}.mangledName`) } : {}
				};
			}
			default: return q(`${t}.kind`, `unknown WGSL type '${n}'`);
		}
	});
}
function sm(e, t) {
	return B(e, t, (e) => {
		let n = H(e, "size", `${t}.size`), r = H(e, "stride", `${t}.stride`), i = H(e, "members", `${t}.members`), a = H(e, "element", `${t}.element`), o = H(e, "runtimeSized", `${t}.runtimeSized`), s = {
			name: U(e, "name", `${t}.name`),
			mangledName: U(e, "mangledName", `${t}.mangledName`),
			layoutMode: K(V(e, "layoutMode", `${t}.layoutMode`), `${t}.layoutMode`, ["wgsl-host-shareable-v1"]),
			type: L(V(e, "type", `${t}.type`), `${t}.type`),
			align: rh(V(e, "align", `${t}.align`), `${t}.align`),
			...n.present ? { size: G(n.value, `${t}.size`) } : {},
			...r.present ? { stride: nh(r.value, `${t}.stride`) } : {},
			...i.present ? { members: z(i.value, `${t}.members`, cm) } : {},
			...a.present ? { element: sm(a.value, `${t}.element`) } : {},
			...o.present ? { runtimeSized: ih(o.value, `${t}.runtimeSized`) } : {}
		};
		return function(e, t) {
			let n = e.element !== void 0 || e.stride !== void 0 || e.members !== void 0;
			switch (e.stride !== void 0 && (e.element || q(`${t}.element`, "stride requires element metadata"), e.stride % e.element.align !== 0 && q(`${t}.stride`, "must be aligned to the element alignment"), e.element.size !== void 0 && e.stride < e.element.size && q(`${t}.stride`, "must not be smaller than the element size")), e.runtimeSized && (e.type.kind !== "array" || e.type.count !== void 0 || e.size !== void 0 || !e.element || e.stride === void 0) && q(`${t}.runtimeSized`, "is inconsistent with runtime-sized array metadata"), (e.type.kind === "array" || e.type.kind === "matrix") && (e.element && e.stride !== void 0 || q(t, `${e.type.kind} layout requires element and stride metadata`), e.type.kind === "array" && e.type.count !== void 0 && e.size !== e.stride * e.type.count && q(`${t}.size`, "does not match array count and stride")), e.type.kind) {
				case "scalar": {
					e.type.name === "bool" && q(`${t}.type`, "bool is not host-shareable");
					let r = e.type.name === "f16" ? 2 : 4;
					fm(e, t, r, r, n);
					break;
				}
				case "atomic":
					(e.type.element.kind !== "scalar" || e.type.element.name !== "i32" && e.type.element.name !== "u32") && q(`${t}.type.element`, "atomic layout requires i32 or u32 scalar storage"), fm(e, t, 4, 4, n);
					break;
				case "vector": {
					let r = e.type.element;
					(r.kind !== "scalar" || r.name === "bool") && q(`${t}.type.element`, "vector layout requires a numeric scalar");
					let i = r.name === "f16" ? 2 : 4;
					fm(e, t, e.type.width === 2 ? i * 2 : i * 4, i * e.type.width, n);
					break;
				}
				case "matrix": {
					let n = e.type.element;
					(n.kind !== "scalar" || n.name !== "f32" && n.name !== "f16") && q(`${t}.type.element`, "matrix layout requires an f32 or f16 scalar"), e.element && e.element.type.kind === "vector" && e.element.type.width === e.type.rows && R(e.element.type.element, n) || q(`${t}.element.type`, "does not match the matrix column vector");
					let r = mm(e.element.align, pm(e.element, `${t}.element`));
					e.align !== e.element.align && q(`${t}.align`, "does not match the matrix column alignment"), e.stride !== r && q(`${t}.stride`, "does not match the matrix column stride"), e.size !== r * e.type.columns && q(`${t}.size`, "does not match matrix columns and stride"), e.members && q(`${t}.members`, "matrix layouts cannot contain struct members");
					break;
				}
				case "array": {
					e.element && R(e.element.type, e.type.element) || q(`${t}.element.type`, "does not match the array element type");
					let n = mm(e.element.align, pm(e.element, `${t}.element`));
					e.align !== e.element.align && q(`${t}.align`, "does not match the array element alignment"), e.stride !== n && q(`${t}.stride`, "does not match the array element stride"), e.runtimeSized !== (e.type.count === void 0) && q(`${t}.runtimeSized`, "does not match the array count"), e.members && q(`${t}.members`, "array layouts cannot contain struct members");
					break;
				}
				case "identifier":
					(!e.members || e.element || e.stride !== void 0 || e.runtimeSized !== void 0) && q(t, "struct layout shape is incomplete or contains array metadata");
					break;
				default: q(`${t}.type`, `type '${e.type.kind}' cannot have a host-shareable layout`);
			}
			if (!e.members) return;
			let r = 0, i = 1;
			for (let [n, a] of e.members.entries()) {
				let o = `${t}.members[${n}]`, s = Math.max(a.layout.align, a.explicitAlign ?? 1), c = Math.max(a.layout.size ?? 0, a.explicitSize ?? 0);
				a.align !== s && q(`${o}.align`, "does not match intrinsic/explicit alignment"), a.size !== c && q(`${o}.size`, "does not match intrinsic/explicit size");
				let l = mm(a.align, r);
				a.offset !== l && q(`${o}.offset`, "does not match the aligned preceding bound"), r = a.offset + (a.size ?? 0), a.layout.runtimeSized && n !== e.members.length - 1 && q(o, "runtime-sized arrays must be the final member"), i = Math.max(i, a.align);
			}
			e.align !== i && q(`${t}.align`, "does not match the maximum member alignment"), e.size !== mm(i, r) && q(`${t}.size`, "does not match the rounded containing bound");
		}(s, t), s;
	});
}
function cm(e, t) {
	return B(e, t, (e) => {
		let n = H(e, "size", `${t}.size`), r = H(e, "explicitAlign", `${t}.explicitAlign`), i = H(e, "explicitSize", `${t}.explicitSize`);
		return {
			name: U(e, "name", `${t}.name`),
			offset: G(V(e, "offset", `${t}.offset`), `${t}.offset`),
			align: rh(V(e, "align", `${t}.align`), `${t}.align`),
			...n.present ? { size: G(n.value, `${t}.size`) } : {},
			type: L(V(e, "type", `${t}.type`), `${t}.type`),
			layout: sm(V(e, "layout", `${t}.layout`), `${t}.layout`),
			...r.present ? { explicitAlign: rh(r.value, `${t}.explicitAlign`) } : {},
			...i.present ? { explicitSize: G(i.value, `${t}.explicitSize`) } : {}
		};
	});
}
function lm(e) {
	let t = /* @__PURE__ */ new Map();
	for (let [n, r] of e.bindings.entries()) {
		let e = gm(r);
		if (t.has(e) && q(`reflection.bindings[${n}]`, `duplicate binding coordinate ${e}`), t.set(e, r), r.kind === "buffer") {
			let e = `reflection.bindings[${n}]`, t = r.bindingLayout;
			t?.kind !== "buffer" && q(`${e}.bindingLayout`, "does not match binding kind 'buffer'"), r.addressSpace !== "uniform" && r.addressSpace !== "storage" && q(`${e}.addressSpace`, "buffer bindings require a uniform or storage address space"), r.layout || q(`${e}.layout`, "buffer bindings require host-shareable packing metadata");
			let i = r.addressSpace === "uniform" ? "uniform" : r.access === "read" ? "read-only-storage" : "storage";
			t.buffer.type !== i && q(`${e}.bindingLayout.buffer.type`, `does not match ${r.addressSpace}${r.access ? `/${r.access}` : ""} buffer metadata`);
		} else {
			let e = r.kind === "sampler" ? "sampler" : r.kind === "externalTexture" ? "externalTexture" : void 0;
			e && r.bindingLayout?.kind !== e && q(`reflection.bindings[${n}].bindingLayout`, `does not match binding kind '${r.kind}'`), r.kind === "texture" && r.bindingLayout && r.bindingLayout.kind !== "texture" && r.bindingLayout.kind !== "storageTexture" && q(`reflection.bindings[${n}].bindingLayout`, "does not describe a texture binding");
		}
	}
	hm(e.structs, "reflection.structs"), hm(e.aliases, "reflection.aliases"), hm(e.overrides, "reflection.overrides"), function(e, t) {
		let n = /* @__PURE__ */ new Set();
		for (let [r, i] of e.entries()) n.has(i) && q(`${t}[${r}]`, `duplicate value '${i}'`), n.add(i);
	}(e.featuresRequired, "reflection.featuresRequired");
	let n = /* @__PURE__ */ new Set();
	for (let [r, i] of e.entryPoints.entries()) {
		n.has(i.name) && q(`reflection.entryPoints[${r}].name`, `duplicate entry identity '${i.name}'`), n.add(i.name);
		let e = /* @__PURE__ */ new Set();
		for (let [n, a] of (i.bindings ?? []).entries()) {
			let i = gm(a);
			t.has(i) || q(`reflection.entryPoints[${r}].bindings[${n}]`, `dangling binding reference ${i}`), e.has(i) && q(`reflection.entryPoints[${r}].bindings[${n}]`, `duplicate binding reference ${i}`), e.add(i);
		}
		let a = /* @__PURE__ */ new Set();
		for (let [e, t] of (i.inputs ?? []).entries()) a.has(t.location) && q(`reflection.entryPoints[${r}].inputs[${e}].location`, `duplicate vertex input location ${t.location}`), a.add(t.location);
		let o = /* @__PURE__ */ new Set();
		for (let [n, a] of (i.samplingPairs ?? []).entries()) {
			let i = gm(a.texture), s = gm(a.sampler), c = t.get(i), l = t.get(s);
			e.has(i) && c || q(`reflection.entryPoints[${r}].samplingPairs[${n}].texture`, `dangling or inactive texture reference ${i}`), e.has(s) && l || q(`reflection.entryPoints[${r}].samplingPairs[${n}].sampler`, `dangling or inactive sampler reference ${s}`), c.bindingLayout?.kind !== "texture" && c.bindingLayout?.kind !== "externalTexture" && q(`reflection.entryPoints[${r}].samplingPairs[${n}].texture`, "reference is not a sampled texture"), l.bindingLayout?.kind !== "sampler" && q(`reflection.entryPoints[${r}].samplingPairs[${n}].sampler`, "reference is not a sampler"), a.mode === "comparison" != (l.bindingLayout.sampler.type === "comparison") && q(`reflection.entryPoints[${r}].samplingPairs[${n}].mode`, "does not match the referenced sampler type");
			let u = `${i}|${s}|${a.mode}`;
			o.has(u) && q(`reflection.entryPoints[${r}].samplingPairs[${n}]`, "duplicate sampling relationship"), o.add(u);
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
		e.kind === "identifier" && !r.has(e.mangledName ?? e.name) && !i.has(e.mangledName ?? e.name) && q(t, `unknown type reference '${e.mangledName ?? e.name}'`);
	});
	for (let [t, n] of e.bindings.entries()) {
		let a = `reflection.bindings[${t}]`, o = dm(n.type, r, i, /* @__PURE__ */ new Set(), `${a}.type`);
		if (n.struct) {
			let e = r.get(n.struct.mangledName) ?? r.get(n.struct.name);
			e && R(e, n.struct) || q(`${a}.struct`, "does not match a canonical reflected struct");
			let t = o.kind === "identifier" ? r.get(o.mangledName ?? o.name) : void 0;
			t && R(t, n.struct) || q(`${a}.struct`, "does not match the alias-resolved binding type");
		}
		if (n.layout) {
			(n.layout.name !== n.name || n.layout.mangledName !== n.mangledName) && q(`${a}.layout`, "does not belong to the binding identity");
			let t = e.hostShareableLayouts.find((e) => e.name === n.layout.name && e.mangledName === n.layout.mangledName);
			t && R(t, n.layout) || q(`${a}.layout`, "does not match a canonical host-shareable layout"), R(o, n.layout.type) || q(`${a}.layout.type`, "does not match the alias-resolved binding type"), n.bindingLayout?.kind === "buffer" && n.bindingLayout.buffer.minBindingSize !== n.layout.size && q(`${a}.bindingLayout.buffer.minBindingSize`, "does not match the host-shareable layout size");
		}
	}
	e.hostShareableLayouts.forEach((e, t) => um(e, `reflection.hostShareableLayouts[${t}]`, r, i));
}
function um(e, t, n, r) {
	let i = dm(e.type, n, r, /* @__PURE__ */ new Set(), `${t}.type`);
	if (i.kind === "identifier") {
		let a = n.get(i.mangledName ?? i.name);
		a || q(`${t}.type`, `unknown struct '${i.mangledName ?? i.name}'`), e.members && e.members.length === a.members.length || q(`${t}.members`, "does not match the canonical struct member count");
		for (let i = 0; i < a.members.length; i++) {
			let o = a.members[i], s = e.members[i];
			s.name === o.name && R(s.type, o.type) || q(`${t}.members[${i}]`, "does not match the canonical struct member"), s.explicitAlign !== o.align && q(`${t}.members[${i}].explicitAlign`, "does not match the canonical struct member align attribute"), s.explicitSize !== o.size && q(`${t}.members[${i}].explicitSize`, "does not match the canonical struct member size attribute"), R(dm(o.type, n, r, /* @__PURE__ */ new Set(), `${t}.members[${i}].type`), s.layout.type) || q(`${t}.members[${i}].layout.type`, "does not match the resolved member type");
		}
	}
	e.members?.forEach((e, i) => um(e.layout, `${t}.members[${i}].layout`, n, r)), e.element && um(e.element, `${t}.element`, n, r);
}
function dm(e, t, n, r, i) {
	switch (e.kind) {
		case "identifier": {
			let a = e.mangledName ?? e.name;
			if (t.has(a)) return e;
			let o = n.get(a);
			o || q(i, `unknown type reference '${a}'`), r.has(a) && q(i, `cyclic alias reference '${a}'`), r.add(a);
			try {
				return dm(o.target, t, n, r, i);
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
			element: dm(e.element, t, n, r, `${i}.element`)
		};
		case "texture": return {
			...e,
			...e.sampleType ? { sampleType: dm(e.sampleType, t, n, r, `${i}.sampleType`) } : {}
		};
		default: return e;
	}
}
function fm(e, t, n, r, i) {
	e.align !== n && q(`${t}.align`, `expected intrinsic alignment ${n}`), e.size !== r && q(`${t}.size`, `expected intrinsic size ${r}`), (i || e.runtimeSized !== void 0) && q(t, "leaf layout contains composite metadata");
}
function pm(e, t) {
	return e.size === void 0 && q(`${t}.size`, "element layout must have a fixed size"), e.size;
}
function mm(e, t) {
	return Math.ceil(t / e) * e;
}
function hm(e, t) {
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
	for (let [i, a] of e.entries()) n.has(a.name) && q(`${t}[${i}].name`, `duplicate identity '${a.name}'`), r.has(a.mangledName) && q(`${t}[${i}].mangledName`, `duplicate identity '${a.mangledName}'`), n.add(a.name), r.add(a.mangledName);
}
function gm(e) {
	return `${e.group}:${e.binding}`;
}
function R(e, t) {
	if (Object.is(e, t)) return !0;
	if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
	if (Array.isArray(e) || Array.isArray(t)) return Array.isArray(e) && Array.isArray(t) && e.length === t.length && e.every((e, n) => R(e, t[n]));
	let n = Object.entries(e), r = Object.entries(t);
	return n.length === r.length && n.every(([e, n]) => Object.hasOwn(t, e) && R(n, t[e]));
}
function z(e, t, n) {
	return Array.isArray(e) || q(t, "expected an array"), pp(e), _m(e, t, () => {
		let r = [];
		for (let i = 0; i < e.length; i++) {
			let a = eh(e, String(i), `${t}[${i}]`);
			a || q(`${t}[${i}]`, "sparse arrays are not allowed"), "value" in a || q(`${t}[${i}]`, "accessor array elements are not allowed"), r.push(n(a.value, `${t}[${i}]`));
		}
		return r;
	});
}
function B(e, t, n) {
	(typeof e != "object" || !e || Array.isArray(e)) && q(t, "expected a plain data object"), pp(e);
	let r;
	try {
		r = Object.getPrototypeOf(e);
	} catch {
		return q(t, "could not inspect object prototype");
	}
	return r !== Object.prototype && r !== null && q(t, "expected a plain data object"), _m(e, t, () => n(e));
}
function _m(e, t, n) {
	up.has(e) && q(t, "cyclic metadata is not allowed"), up.add(e);
	try {
		return n();
	} finally {
		up.delete(e);
	}
}
function V(e, t, n) {
	let r = eh(e, t, n);
	return r || q(n, "missing required own data property"), "value" in r || q(n, "accessor properties are not allowed"), r.value === void 0 && q(n, "undefined is not JSON-compatible"), r.value;
}
function H(e, t, n) {
	let r = eh(e, t, n);
	return r ? ("value" in r || q(n, "accessor properties are not allowed"), r.value === void 0 && q(n, "optional undefined properties must be omitted"), {
		present: !0,
		value: r.value
	}) : { present: !1 };
}
function eh(e, t, n) {
	try {
		return Object.getOwnPropertyDescriptor(e, t);
	} catch {
		return q(n, "could not read its own property descriptor");
	}
}
function U(e, t, n, r = !1) {
	let i = V(e, t, n);
	return r && typeof i == "string" ? i : W(i, n);
}
function th(e, t) {
	return W(e, t);
}
function W(e, t) {
	return (typeof e != "string" || e.length === 0) && q(t, "expected a nonempty string"), e;
}
function G(e, t) {
	return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && q(t, "expected a non-negative safe integer"), e;
}
function nh(e, t) {
	let n = G(e, t);
	return n === 0 && q(t, "expected a positive integer"), n;
}
function rh(e, t) {
	let n = nh(e, t);
	return Number.isInteger(Math.log2(n)) || q(t, "expected a positive power of two"), n;
}
function ih(e, t) {
	return typeof e != "boolean" && q(t, "expected a boolean"), e;
}
function K(e, t, n) {
	return n.includes(e) || q(t, `expected one of ${n.map(String).join(", ")}`), e;
}
function q(e, t) {
	throw k(e, t);
}
// node_modules/vgpu/dist/shader-source-checksum.js
var ah = 14695981039346656037n, oh = 1099511628211n, sh = 18446744073709551615n;
function ch(e, t) {
	return (e ^ BigInt(t)) * oh & sh;
}
// node_modules/vgpu/dist/shader-source.js
var lh = /* @__PURE__ */ new WeakMap();
function uh(e) {
	if (typeof e == "string") throw ir();
	if (typeof e != "object" || !e || Array.isArray(e)) throw k("shader", "expected a prepared ShaderSource object");
	let t = lh.get(e);
	if (t?.snapshot) return t.snapshot;
	let n = fp(e), r = function(e, t) {
		let n;
		try {
			n = Object.getOwnPropertyDescriptor(e, t);
		} catch {
			throw k(t, "could not read its own property descriptor");
		}
		if (!n) throw k(t, "missing required own data property");
		if (!("value" in n)) throw k(t, "accessor properties are not allowed");
		return n.value;
	}(e, "version");
	if (r === 1) throw ir();
	if (typeof r == "number" && Number.isInteger(r) && r !== 2) throw function(e, t) {
		return new S({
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
	if (r !== 2) throw k("version", "expected integer artifact version 2");
	let [i, a] = function(e) {
		let t = dp;
		dp = !0;
		try {
			return [B(e, "shader", (e) => {
				let t = H(e, "functionExports", "functionExports"), n = mp(V(e, "reflection", "reflection"), "reflection");
				return lm(n), {
					wgsl: U(e, "wgsl", "wgsl", !0),
					reflection: n,
					sourceChecksum: U(e, "sourceChecksum", "sourceChecksum"),
					producer: U(e, "producer", "producer"),
					...t.present ? { functionExports: z(t.value, "functionExports", om) } : {}
				};
			}), dp];
		} finally {
			dp = t;
		}
	}(e);
	if (!/^fnv1a64-utf16le-v1:[0-9a-f]{16}$/.test(i.sourceChecksum)) throw k("sourceChecksum", "expected fnv1a64-utf16le-v1 followed by 16 lowercase hexadecimal digits");
	if (t?.wgsl !== i.wgsl && lh.set(e, t = {
		wgsl: i.wgsl,
		checksum: function(e) {
			let t = ah;
			for (let n = 0; n < e.length; n++) {
				let r = e.charCodeAt(n);
				t = ch(t, r & 255), t = ch(t, r >>> 8);
			}
			return `fnv1a64-utf16le-v1:${t.toString(16).padStart(16, "0")}`;
		}(i.wgsl)
	}), i.sourceChecksum !== t.checksum) throw k("sourceChecksum", "checksum does not match wgsl");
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
	let n = M(e, "draw"), r = cp(n), i = uh(t.shader), { shader: a, ...o } = t;
	return new gh(n.device, i, o, r.binds, void 0, r.pipelines, r.shaderModules, r.pipelineLayouts, (e) => n.reportError(e), (e) => {
		n.trackDelivery(e);
	});
}
var ph = 1, mh = /* @__PURE__ */ new WeakMap(), hh = Symbol("no cleanup failure"), gh = class {
	label;
	#e = /* @__PURE__ */ new Map();
	constructor(e, t, n, r = fi(), i, a = sd(e), o = ad(e), s = od(e), c, l, u) {
		j(e, "Draw.constructor"), this.label = n.label ?? "draw";
		let d = ph++, f = t.reflection, p = function(e, t) {
			if (t === void 0) return {};
			if (typeof t != "object" || !t || Array.isArray(t)) throw rn(e, `received ${X(t)}; expected { vertex?, fragment? } entry point names.`);
			return t;
		}(this.label, n.entry), m = u?.entry ?? _u(this.label, f.entryPoints, "vertex", p.vertex, "draw"), h = _u(this.label, f.entryPoints, "fragment", p.fragment, "draw"), ee = `en~${m?.name ?? ""}~${h?.name ?? ""}`, g = [m, h].filter((e) => !!e), _ = gc(f.bindings, g);
		{
			let t = this.label, n = f.bindings, r = _, i = e.limits;
			for (let [e, a, o] of [[
				"vertex",
				1,
				"maxStorageBuffersInVertexStage"
			], [
				"fragment",
				2,
				"maxStorageBuffersInFragmentStage"
			]]) {
				let s = g.find((t) => t.stage === e);
				if (!s) continue;
				let c = n.filter((e) => e.bindingLayout?.kind === "buffer" && e.bindingLayout.buffer.type !== "uniform" && r(e) & a), l = i[o] ?? i.maxStorageBuffersPerShaderStage;
				if (l !== void 0 && c.length > l) throw ct(t, e, s.name, c.length, l, c);
			}
		}
		let v = n.geometry, te = m ? na(m, "inputs", this.label) : [], y = v && ti in v ? v[ti](te, `${this.label}.geometry`) : v?.vertexBufferLayouts, ne = new Map(el(e, this.label, f, _)), re = s.get(ne), b = o.get(t.wgsl, `${this.label}.shader`), ie = u ? o.get(u.source, `${this.label}.fullscreen.shader`) : b, ae = function() {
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
		}(), oe = {
			label: this.label,
			recordedIn: ae
		}, se = function(e, t) {
			let n = t.blend === void 0 ? void 0 : ng(e, t.blend), r = t.writeMask === void 0 ? void 0 : hg(e, t.writeMask), i = t.colors === void 0 ? void 0 : function(e, t) {
				if (!Array.isArray(t)) throw gt(e, `colors must be an array; received ${X(t)}.`);
				return t.map((t, n) => {
					if (t == null) return null;
					if (typeof t != "object" || Array.isArray(t)) throw gt(e, `colors[${n}] must be null or { blend?, writeMask? }; received ${X(t)}.`);
					let r = t.blend === void 0 ? void 0 : ng(`${e}.colors[${n}]`, t.blend), i = t.writeMask === void 0 ? void 0 : hg(`${e}.colors[${n}]`, t.writeMask);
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
				fragmentKey: i ? `${gg(n, r)}@${i.map(e_).join("@")}` : n || r !== void 0 ? gg(n, r) : void 0
			};
		}(this.label, n), ce = function(e, t, n) {
			if (t.blendConstant === void 0) return {};
			let r = t.blendConstant;
			if (!Array.isArray(r) || r.length !== 4 || r.some((e) => typeof e != "number" || !Number.isFinite(e))) throw ft(e, `received ${X(r)}; expected [r, g, b, a] finite numbers.`);
			if (!function(e) {
				return e.colorStates ? e.colorStates.map((t) => t?.blendState ?? e.blendState) : [e.blendState];
			}(n).some((e) => e && [
				e.color.srcFactor,
				e.color.dstFactor,
				e.alpha.srcFactor,
				e.alpha.dstFactor
			].some((e) => e === "constant" || e === "one-minus-constant"))) throw ft(e, "no color target's effective blend uses a \"constant\"/\"one-minus-constant\" factor (colors[i].blend replaces the top-level blend for that target), so blendConstant would have no effect.");
			return { blendConstant: {
				r: r[0],
				g: r[1],
				b: r[2],
				a: r[3]
			} };
		}(this.label, n, se), le = function(e, t, n) {
			return {
				cullMode: n.cull === void 0 ? void 0 : function(e, t) {
					if (t === "none" || t === "front" || t === "back") return t;
					throw new S({
						code: "VGPU-CULL-INVALID",
						message: `Invalid cull '${String(t)}' in '${e}'.`,
						fix: "Use \"none\", \"front\", or \"back\"; omit it for no culling.",
						where: "draw"
					});
				}(t, n.cull),
				frontFace: n.frontFace === void 0 ? void 0 : function(e, t) {
					if (t === "ccw" || t === "cw") return t;
					throw new S({
						code: "VGPU-FRONTFACE-INVALID",
						message: `Invalid frontFace '${String(t)}' in '${e}'.`,
						fix: "Use \"ccw\" or \"cw\"; omit it for counter-clockwise.",
						where: "draw"
					});
				}(t, n.frontFace),
				unclippedDepth: n.unclippedDepth === void 0 ? void 0 : function(e, t, n) {
					if (typeof n != "boolean") throw _t(t, `received ${X(n)}; expected a boolean.`);
					if (n) {
						if (!e.features.has("depth-clip-control")) throw _t(t, "the device lacks the \"depth-clip-control\" feature; request it at init: init({ requiredFeatures: [\"depth-clip-control\"] }) on an adapter that supports it.");
						return !0;
					}
				}(e, t, n.unclippedDepth)
			};
		}(e, this.label, n), ue = function(e, t, n) {
			if (n.depth === void 0) return {};
			let r = function(e, t, n, r) {
				if (n === !1) return {
					depthWriteEnabled: !1,
					depthCompare: "always"
				};
				if (typeof n != "object" || !n) throw C(t, `received ${X(n)}.`);
				if (n.write !== void 0 && typeof n.write != "boolean") throw C(t, `write must be a boolean; received ${X(n.write)}.`);
				if (n.compare !== void 0 && !cg.includes(n.compare)) throw C(t, `compare must be a GPUCompareFunction; received ${X(n.compare)}.`);
				if (n.bias !== void 0 && !Number.isInteger(n.bias)) throw C(t, `bias must be an integer (WebGPU depthBias is i32); received ${X(n.bias)}.`);
				if (n.bias !== void 0 && (n.bias < lg || n.bias > ug)) throw C(t, `bias must fit in the i32 range [${lg}, ${ug}] (WebGPU depthBias is i32); received ${X(n.bias)}.`);
				if (n.biasSlopeScale !== void 0 && !Number.isFinite(n.biasSlopeScale)) throw C(t, `biasSlopeScale must be a finite number; received ${X(n.biasSlopeScale)}.`);
				if (n.biasClamp !== void 0 && !Number.isFinite(n.biasClamp)) throw C(t, `biasClamp must be a finite number; received ${X(n.biasClamp)}.`);
				let i = n.bias ?? 0, a = n.biasSlopeScale ?? 0, o = n.biasClamp ?? 0;
				if ((i !== 0 || a !== 0 || o !== 0) && !r.startsWith("triangle")) throw C(t, `bias, biasSlopeScale, and biasClamp must be 0 for "${r}" topology.`);
				if (o !== 0 && e.isCompatibilityMode) throw C(t, `biasClamp must be 0 on a compatibility-mode device; received ${X(n.biasClamp)}.`);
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
		}(e, this.label, n), de = function(e, t) {
			if (t.stencil === void 0) return {};
			let n = t.stencil;
			if (typeof n != "object" || !n || Array.isArray(n)) throw en(e, `received ${X(n)}; expected { front?, back?, readMask?, writeMask?, ref? }.`);
			let r = n.front === void 0 ? void 0 : fg(e, "front", n.front), i = n.back === void 0 ? void 0 : fg(e, "back", n.back);
			pg(e, "readMask", n.readMask), pg(e, "writeMask", n.writeMask), pg(e, "ref", n.ref);
			let a = {
				...r ? { stencilFront: r } : {},
				...i ?? r ? { stencilBack: i ?? { ...r } } : {},
				...n.readMask === void 0 ? {} : { stencilReadMask: n.readMask },
				...n.writeMask === void 0 ? {} : { stencilWriteMask: n.writeMask }
			}, o = a.stencilFront !== void 0 || a.stencilBack !== void 0 || a.stencilReadMask !== void 0 || a.stencilWriteMask !== void 0;
			return !o && n.ref === void 0 ? {} : {
				...o ? {
					stencilState: a,
					stencilKey: `st~${mg(a.stencilFront)}~${mg(a.stencilBack)}~${a.stencilReadMask ?? 0xffffffff}~${a.stencilWriteMask ?? 0xffffffff}`
				} : {},
				...n.ref === void 0 ? {} : { stencilRef: n.ref }
			};
		}(this.label, n), fe = function(e, t) {
			if (t.multisample === void 0) return {};
			let n = t.multisample;
			if (typeof n != "object" || !n || Array.isArray(n)) throw tn(e, `received ${X(n)}; expected { alphaToCoverage?, mask? }.`);
			if (n.alphaToCoverage !== void 0 && typeof n.alphaToCoverage != "boolean") throw tn(e, `alphaToCoverage must be a boolean; received ${X(n.alphaToCoverage)}.`);
			if (n.mask !== void 0 && (typeof n.mask != "number" || !Number.isInteger(n.mask) || n.mask < 0 || n.mask > 0xffffffff)) throw tn(e, `mask must be an integer in [0, 0xFFFFFFFF] (WebGPU GPUSampleMask is u32); received ${X(n.mask)}.`);
			let r = {
				...n.alphaToCoverage === void 0 ? {} : { alphaToCoverageEnabled: n.alphaToCoverage },
				...n.mask === void 0 ? {} : { mask: n.mask }
			};
			return r.alphaToCoverageEnabled === void 0 && r.mask === void 0 ? {} : {
				multisampleState: r,
				multisampleKey: `ms~${+!!r.alphaToCoverageEnabled}~${r.mask ?? 0xffffffff}`
			};
		}(this.label, n), pe = td(this.label, n.constants, f.overrides, "draw"), me = this.label, he = sl({
			device: e,
			label: this.label,
			reflection: f,
			bindGroupLayouts: ne,
			cache: r,
			disposedError: (e) => pt(me, e)
		}), { set: ge, ..._e } = n;
		mh.set(this, {
			id: d,
			device: e,
			opts: _e,
			vertexBufferLayouts: y,
			cache: r,
			defaultTarget: i,
			reflection: f,
			visibility: _,
			vertexEntry: m?.name ?? "vs_main",
			fragmentEntry: h?.name ?? "fs_main",
			entryKey: ee,
			setCore: he,
			bindGroupLayouts: ne,
			pipelineLayout: re,
			vertexShaderModule: ie,
			fragmentShaderModule: b,
			pipelineStore: a,
			pipelineLayouts: s,
			errorSink: c,
			trackSettled: l,
			resolvedPipelineKeys: /* @__PURE__ */ new Set(),
			pipelineKeys: !y || ti in v ? /* @__PURE__ */ new WeakMap() : void 0,
			pipelineKeyDerivations: 0,
			lifecycle: oe,
			...se,
			...ce,
			...le,
			...ue,
			...de,
			...fe,
			...pe
		}), ge && this.set(ge);
		for (let e of n.targets ?? []) this.compileSync(e);
	}
	get gpu() {
		let e = Z(this, "gpu");
		for (let t of e.resolvedPipelineKeys) {
			let n = e.pipelineStore.getReady(t);
			if (n) return n;
		}
	}
	get targets() {
		return Z(this, "targets").opts.targets;
	}
	dispose() {
		let e = n_(this);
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
		Z(this, e);
	}
	get [ep]() {
		return Z(this, "drawable"), this;
	}
	writesDepth() {
		return function(e) {
			return (Z(e, "writesDepth").depthState ?? sg).depthWriteEnabled;
		}(this);
	}
	stencilWritingOps() {
		return function(e) {
			let t = Z(e, "stencilWritingOps"), n = t.stencilState;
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
		let t = Z(this, "set");
		j(t.device, `${this.label}.set`);
		for (let n of t.setCore.set(e)) t.lifecycle.recordedIn.markStale({
			kind: "binding-identity",
			drawLabel: t.lifecycle.label,
			...n
		});
		return this;
	}
	group(e, t) {
		let n = Z(this, "group");
		j(n.device, `${this.label}.group`);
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
		let n = Z(this, "layout");
		return j(n.device, `${this.label}.layout`), t.dynamicOffsets ? this.#t(e) : n.setCore.layout(e);
	}
	#t(e) {
		let t = Z(this);
		t.setCore.layout(e);
		let n = this.#e.get(e);
		if (n) return n;
		let r = function(e, t) {
			let n = Z(e);
			return _c(n.reflection.bindings, t, n.visibility).map(i_);
		}(this, e), i = nl(t.device, `${this.label}.group${e}.dynamic.bgl`, r);
		return this.#e.set(e, i), t.bindGroupLayouts.set(e, i), t.setCore.refreshLayouts(), t.pipelineLayout = t.pipelineLayouts.get(t.bindGroupLayouts), i;
	}
	draw(e = {}) {
		j(Z(this, "draw").device, `${this.label}.draw`);
		let t = uu(e) ? { target: e } : e, n = Z(this, "draw"), r = t.target ?? n.defaultTarget;
		if (!r) throw un(`${this.label}.draw`);
		(function(e, t) {
			if (rf(e) && !(tf > 0)) throw gn(t);
		})(r, `${this.label}.draw`), n.setCore.preflight();
		let i = n.device.gpu.createCommandEncoder(), a = i.beginRenderPass(r.renderPassDescriptor()), o = [];
		try {
			this.encode(a, r, t, (e) => o.push(e));
		} catch (e) {
			P(o), sa(n.device);
			try {
				a.end();
			} catch {}
			throw e;
		}
		ma(n.device, a, o, o[0]?.context);
		let s, c = o[0]?.context;
		c && ia(n.device, c);
		try {
			s = i.finish();
		} catch (e) {
			let t = c ? N(n.device) : void 0;
			P(o), t && P([t]);
			let r = t?.context ?? c;
			if (r) {
				r_(n, r.label, r.group, e);
				return;
			}
			throw e;
		}
		if (c) {
			let e = N(n.device);
			e && (o[0] = o[0] ? la(e, o[0]) : e);
		}
		let l = o[0]?.context;
		l && ia(n.device, l);
		try {
			n.device.gpu.queue.submit([s]);
		} catch (e) {
			let t = l ? N(n.device) : void 0;
			P(o), t && P([t]);
			let r = t?.context ?? l;
			if (r) {
				r_(n, r.label, r.group, e);
				return;
			}
			throw e;
		}
		if (l) {
			let e = N(n.device);
			e && (o[0] = o[0] ? la(e, o[0]) : e);
		}
		if (o.length) {
			let e = ca(n.device, o, { errorSink: n.errorSink });
			n.trackSettled?.(e);
		}
	}
	encode(e, t, n = {}, r, i) {
		let a = Z(this, "encode");
		j(a.device, `${this.label}.encode`), a.setCore.preflight();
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
		ia(e.device, n.claimValidation);
		try {
			t.setBindGroup(n.group, n.bindGroup, a);
		} catch (t) {
			throw oa(e.device), ut(n.claimValidation.label, n.claimValidation.group, t);
		}
		let o = N(e.device);
		o && i(o);
	}
	compile(e) {
		return this.#r("compile", e, () => this);
	}
	#r(e, t, n) {
		let r = Z(this, e);
		j(r.device, `${this.label}.${e}`);
		let { key: i, signature: a, signatureKey: o } = this.#a(r, t, e);
		return r.pipelineStore.getAsync(i, () => r.device.gpu.createRenderPipelineAsync(this.#u(r, a)), {
			where: `${this.label}.${e}`,
			signature: o,
			dependencies: og(r)
		}).then((t) => {
			let r = Z(this, e);
			return j(r.device, `${this.label}.${e}`), r.resolvedPipelineKeys.add(i), n(t);
		}, (t) => {
			throw Z(this, e), t;
		});
	}
	compileSync(e) {
		return this.#i("compileSync", e, !0), this;
	}
	pipelineFor(e) {
		return this.#i("pipelineFor", e);
	}
	#i(e, t, n) {
		let r = Z(this, e);
		j(r.device, `${this.label}.${e}`);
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
			let n = ei(e), r = n ?? e, i = !n && uu(e), a = r.colors;
			if (!Array.isArray(a) || a.length !== t.colors.length) return !1;
			for (let e = 0; e < a.length; e++) if ((i ? a[e]?.format : a[e]) !== t.colors[e]) return !1;
			return (i ? r.depth?.format : r.depth) === t.depth && (i ? r.sampleCount : r.sampleCount ?? 1) === t.sampleCount;
		}(r, a.signature)) return a;
		e.pipelineKeyDerivations++;
		let o = this.#o(e, t, `${this.label}.${n}`), s = hu(o), c = {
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
				dependencies: og(e)
			}
		};
		return e.pipelineKeys?.set(r, c), c;
	}
	#o(e, t, n) {
		let r = t ?? e.defaultTarget;
		if (!r) throw un(n);
		let i = function(e) {
			let t = ei(e);
			return t ? {
				colors: [...t.colors],
				depth: t.depth,
				sampleCount: t.sampleCount ?? 1
			} : uu(e) ? {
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
		}(i, n), e.colorStates && e.colorStates.length !== i.colors.length) throw gt(this.label, `expected one entry per color attachment; colors has ${e.colorStates.length}, but the target signature has ${i.colors.length}.`, n);
		if (e.multisampleState?.alphaToCoverageEnabled && (i.sampleCount ?? 1) <= 1) throw tn(this.label, `alphaToCoverage requires a multisampled target, but the target signature has sampleCount ${i.sampleCount ?? 1}; create the target with msaa: true.`, n);
		if ((e.stencilState || e.stencilRef !== void 0) && !cu(i.depth)) throw en(this.label, `stencil requires a depth format with a stencil aspect, but the target signature has ${i.depth ? `"${i.depth}"` : "no depth"}; create the target with depth: "depth24plus-stencil8".`, n);
		return i;
	}
	#s(e, t) {
		let n = e.opts.geometry;
		return function(e) {
			let t = `${ud(pu, e.vertexModule, () => du++)}|${ud(pu, e.fragmentModule, () => du++)}|${ud(mu, e.pipelineLayout, () => fu++)}|${function(e) {
				return JSON.stringify(e.map((e) => ({
					arrayStride: e.arrayStride,
					stepMode: e.stepMode ?? "vertex",
					attributes: [...e.attributes].map((e) => ({
						shaderLocation: e.shaderLocation,
						offset: e.offset,
						format: e.format
					}))
				})));
			}(e.vertexBufferLayouts ?? [])}|${hu(e.signature)}`;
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
		if ((typeof (typeof r == "object" && r ? r[ni] : void 0) == "function" ? r : void 0)?.[ni](`${this.label}.geometry`), r?.vertexBuffers && r.vertexBuffers.forEach((e, n) => t.setVertexBuffer(n, e)), n.indirect !== void 0) return this.#l(t, r, n);
		let i = function(e, t, n, r) {
			Y(e, "DrawOptions.instances", n.instances), Y(e, "DrawOptions.vertices", n.vertices), Y(e, "DrawOptions.firstInstance", n.firstInstance), Y(e, "DrawCallOptions.instances", r.instances), J(e, "DrawCallOptions.vertices", r.vertices), J(e, "DrawCallOptions.indices", r.indices), J(e, "DrawCallOptions.firstVertex", r.firstVertex), J(e, "DrawCallOptions.firstIndex", r.firstIndex), J(e, "DrawCallOptions.baseVertex", r.baseVertex), Y(e, "DrawCallOptions.firstInstance", r.firstInstance), Y(e, "GeometryLike.vertexCount", t?.vertexCount), Y(e, "GeometryLike.indexCount", t?.indexCount), Y(e, "GeometryLike.instanceCount", t?.instanceCount), J(e, "GeometryLike.firstVertex", t?.firstVertex), J(e, "GeometryLike.firstIndex", t?.firstIndex), J(e, "GeometryLike.baseVertex", t?.baseVertex);
			let i = !!t?.indexBuffer, a = t?.geometry ?? (t && ti in t ? t : void 0), o = r.firstVertex ?? t?.firstVertex ?? 0, s = r.vertices ?? t?.vertexCount ?? n.vertices ?? 3, c = r.firstIndex ?? t?.firstIndex ?? 0, l = r.indices ?? t?.indexCount ?? 0, u = r.baseVertex ?? t?.baseVertex ?? 0;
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
		if (i !== void 0) throw w(this.label, `indirect cannot be combined with ${i} in the same call; the GPU reads the draw arguments from the buffer, so the CPU-side value would be ignored.`, r);
		let a = !!t?.indexBuffer, { buffer: o, offset: s } = hf(this.label, r, n.indirect, a ? "drawIndexedIndirect" : "drawIndirect");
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
					...t.depthState ?? sg,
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
function J(e, t, n) {
	if (!(n === void 0 || Number.isInteger(n) && n >= 0)) throw dn(`${e}.draw`, `${t} must be an integer >= 0; received ${String(n)}.`);
}
function Y(e, t, n) {
	if (n !== void 0 && !(Number.isInteger(n) && n >= 0)) throw new S({
		code: "VGPU-R1-DRAW-COUNT",
		message: `${t} of '${e}' must be an integer >= 0; received ${String(n)}. Use 0 only when you want to issue a valid draw with no vertices/instances.`,
		where: `${e}.draw`
	});
}
function ng(e, t) {
	if (t === "alpha") return ig({
		src: "src-alpha",
		dst: "one-minus-src-alpha"
	}, {
		src: "one",
		dst: "one-minus-src-alpha"
	});
	if (t === "premultiplied") return ig({
		src: "one",
		dst: "one-minus-src-alpha"
	}, {
		src: "one",
		dst: "one-minus-src-alpha"
	});
	if (t === "additive") return ig({
		src: "one",
		dst: "one"
	}, {
		src: "one",
		dst: "one"
	});
	if (typeof t != "object" || !t || !rg(t.color)) throw dt(e, t);
	let n = t.color, r = t.alpha;
	if (r !== void 0 && !rg(r)) throw dt(e, t);
	return ig(n, r ?? n);
}
function rg(e) {
	return typeof e == "object" && !!e && typeof e.src == "string" && typeof e.dst == "string";
}
function ig(e, t) {
	return {
		color: ag(e),
		alpha: ag(t)
	};
}
function ag(e) {
	return {
		srcFactor: e.src,
		dstFactor: e.dst,
		operation: e.op ?? "add"
	};
}
function og(e) {
	return e.vertexShaderModule === e.fragmentShaderModule ? [e.vertexShaderModule, e.pipelineLayout] : [
		e.vertexShaderModule,
		e.fragmentShaderModule,
		e.pipelineLayout
	];
}
var sg = {
	depthWriteEnabled: !0,
	depthCompare: "less-equal"
}, cg = [
	"never",
	"less",
	"equal",
	"less-equal",
	"greater",
	"not-equal",
	"greater-equal",
	"always"
], lg = -0x80000000, ug = 0x7fffffff, dg = [
	"keep",
	"zero",
	"replace",
	"invert",
	"increment-clamp",
	"decrement-clamp",
	"increment-wrap",
	"decrement-wrap"
];
function fg(e, t, n) {
	if (typeof n != "object" || !n || Array.isArray(n)) throw en(e, `${t} must be a { compare?, fail?, depthFail?, pass? } object; received ${X(n)}.`);
	if (n.compare !== void 0 && !cg.includes(n.compare)) throw en(e, `${t}.compare must be a GPUCompareFunction; received ${X(n.compare)}.`);
	for (let [r, i] of [
		["fail", n.fail],
		["depthFail", n.depthFail],
		["pass", n.pass]
	]) if (i !== void 0 && !dg.includes(i)) throw en(e, `${t}.${r} must be a GPUStencilOperation; received ${X(i)}.`);
	return {
		compare: n.compare ?? "always",
		failOp: n.fail ?? "keep",
		depthFailOp: n.depthFail ?? "keep",
		passOp: n.pass ?? "keep"
	};
}
function pg(e, t, n) {
	if (n !== void 0 && (typeof n != "number" || !Number.isInteger(n) || n < 0 || n > 0xffffffff)) throw en(e, `${t} must be an integer in [0, 0xFFFFFFFF] (WebGPU GPUStencilValue is u32); received ${X(n)}.`);
}
function mg(e) {
	return e ? `${e.compare},${e.failOp},${e.depthFailOp},${e.passOp}` : "default";
}
function hg(e, t) {
	if (!Array.isArray(t)) throw ht(e, X(t));
	let n = 0;
	for (let r of t) if (r === "r") n |= 1;
	else if (r === "g") n |= 2;
	else if (r === "b") n |= 4;
	else if (r === "a") n |= 8;
	else throw ht(e, X(r));
	return n;
}
function gg(e, t) {
	return `${_g(e)};${t ?? 15}`;
}
function _g(e) {
	if (!e) return "none;none";
	let t = e.color, n = e.alpha;
	return `${t.srcFactor},${t.dstFactor},${t.operation};${n.srcFactor},${n.dstFactor},${n.operation}`;
}
function e_(e) {
	return e ? `${e.blendState ? _g(e.blendState) : "inherit"};${e.writeMask ?? "inherit"}` : "inherit";
}
function X(e) {
	if (typeof e == "string") return `"${e}"`;
	try {
		return JSON.stringify(e) ?? String(e);
	} catch {
		return String(e);
	}
}
function t_(e, t, n, r = {}, i, a) {
	e.encode(t, n, r, i, a);
}
function n_(e) {
	let t = mh.get(e);
	if (!t) throw TypeError("Invalid Draw instance");
	return t;
}
function Z(e, t = "access") {
	let n = n_(e);
	if ("disposed" in n) throw pt(n.label, t);
	return n;
}
function r_(e, t, n, r) {
	let i = (async () => {
		await or(e.device), j(e.device, `${t}.validation`);
		let i = ut(t, n, r);
		e.errorSink ? await e.errorSink(i) : console.error(i);
	})();
	return e.trackSettled?.(i), i;
}
function i_(e) {
	return e.buffer ? {
		...e,
		buffer: {
			...e.buffer,
			hasDynamicOffset: !0
		}
	} : e;
}
// node_modules/vgpu/dist/fullscreen-stage.js
var a_ = "\nstruct VgpuFullscreenVertexOut {\n  @builtin(position) position: vec4f,\n  @location(0) uv: vec2f,\n};\n@vertex fn vgpu_fullscreen_vs(@builtin(vertex_index) vi: u32) -> VgpuFullscreenVertexOut {\n  var pos = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));\n  var uv = array<vec2f, 3>(vec2f(0.0, 1.0), vec2f(2.0, 1.0), vec2f(0.0, -1.0));\n  var out: VgpuFullscreenVertexOut;\n  out.position = vec4f(pos[vi], 0.0, 1.0);\n  out.uv = uv[vi];\n  return out;\n}\n", o_ = s_({
	name: "vgpu_fullscreen_vs",
	mangledName: "vgpu_fullscreen_vs",
	stage: "vertex",
	bindings: [],
	samplingPairs: [],
	inputs: []
});
function s_(e) {
	if (typeof e != "object" || !e || Object.isFrozen(e)) return e;
	for (let t of Object.values(e)) s_(t);
	return Object.freeze(e);
}
// node_modules/vgpu/dist/effect.js
function c_(e, t, n = {}) {
	if ("geometry" in n) throw O("effect", "effect() never accepts vertex buffers; use draw(gpu, { shader, geometry: geometry(gpu, descriptor) }).");
	let r = M(e, "effect"), i = cp(r);
	return new u_(r.device, uh(t), n, i.binds, void 0, i.pipelines, i.shaderModules, i.pipelineLayouts, (e) => r.reportError(e), (e) => {
		r.trackDelivery(e);
	});
}
var l_ = /* @__PURE__ */ new WeakMap(), u_ = class {
	get gpu() {
		return Q(this).gpu;
	}
	dispose() {
		Q(this).dispose();
	}
	constructor(e, t, n = {}, r, i, a, o, s, c, l) {
		let u = n.entry;
		if (u && typeof u == "object" && "vertex" in u) throw rn(n.label ?? "effect", "effect does not support vertex entry overrides.", "effect");
		let d = t.reflection.entryPoints.some((e) => e.stage === "vertex") ? void 0 : {
			source: a_,
			entry: o_
		}, f = new gh(e, t, {
			entry: u,
			set: n.set,
			label: n.label ?? "effect",
			blend: n.blend,
			writeMask: n.writeMask
		}, r, i, a, o, s, c, l, d);
		l_.set(this, f);
	}
	set(e) {
		return Q(this).set(e), this;
	}
	draw(e = {}) {
		Q(this).draw(e);
	}
	compile(e) {
		return Q(this).compile(e).then(() => this);
	}
	compileSync(e) {
		return Q(this).compileSync(e), this;
	}
	encode(e, t, n = {}, r) {
		t_(Q(this), e, t, n, r);
	}
	get [ep]() {
		return Q(this)[ep];
	}
};
function Q(e) {
	let t = l_.get(e);
	if (!t) throw TypeError("Invalid Effect instance");
	return t;
}
// node_modules/vgpu/dist/clock.js
var d_ = n("clock");
function f_(e) {
	return M(e, "clock").service(d_, (e) => {
		let t = pd(e), n = (t) => {
			if (e.disposed) throw ri(t);
			j(e.device, t);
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
					return new S({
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
var p_ = /* @__PURE__ */ new WeakMap(), m_ = /* @__PURE__ */ new WeakSet(), h_ = 1, g_ = class {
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
		let e = m_.has(this.device) ? void 0 : p_.get(this.device);
		for (let t of this.#e) if (e && e.pages.length < 256 && e.bytes + t.bytes.byteLength <= 16777216) {
			for (let e of t.caches) e.evictIdentity(__(t), t.taken);
			e.pages.push(t), e.bytes += t.bytes.byteLength;
		} else e1(t);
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
				kind: ci,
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
		let t = p_.get(this.device);
		!t && !m_.has(this.device) && p_.set(this.device, t = {
			pages: [],
			bytes: 0
		});
		let n = t?.pages.findIndex((t) => t.bytes.byteLength >= e) ?? -1, r = n >= 0 ? t.pages.splice(n, 1)[0] : this.#a(e);
		return n >= 0 && (t.bytes -= r.bytes.byteLength), r.used = 0, r.taken = di, r;
	}
	#a(e) {
		let t = Math.min(this.device.limits.maxBufferSize, Math.max(65536, Math.ceil(e / 4) * 4)), n = this.device.gpu.createBuffer({
			label: "vgpu.frame.uniforms",
			size: t,
			usage: 72
		});
		return {
			id: h_++,
			buffer: n,
			bytes: new Uint8Array(t),
			used: 0,
			taken: 0,
			caches: /* @__PURE__ */ new Set(),
			ranges: /* @__PURE__ */ new Map()
		};
	}
};
function __(e) {
	return {
		kind: ci,
		id: e.id
	};
}
function e1(e) {
	for (let t of e.caches) t.evictIdentity(__(e));
	e.caches.clear(), e.buffer.destroy();
}
// node_modules/vgpu/dist/frame.js
function t1(e, t) {
	return a1(M(e, "frame")).frame(t);
}
function n1(e, t, n = {}) {
	return a1(M(e, "frameLoop")).loop(t, n);
}
var r1, i1 = n("frame-runner");
function a1(e) {
	return e.service(i1, (e) => {
		let t = pd(e);
		return e.own("service", () => function(e) {
			m_.add(e);
			for (let t of p_.get(e)?.pages ?? []) e1(t);
			p_.delete(e);
		}(e.device)), new d1(() => {
			let t = () => {}, n = new o1(e.device, void 0, (t) => e.reportError(t), (t) => {
				e.trackDelivery(t);
			}, () => t());
			return t = e.own("scheduler", () => n.cancel()), n;
		}, () => t.tick(), (t) => {
			let n = e.own("scheduler", () => t.stop()), r = e.stopOnLoss(() => t.stop());
			return () => {
				n(), r();
			};
		}, (t) => j(e.device, t));
	});
}
var o1 = class {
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
	#i = { capture: (e, t) => (this.#r ??= new g_(this.device)).capture(e, t) };
	#a = /* @__PURE__ */ new Set();
	#o = /* @__PURE__ */ new Set();
	#s = !1;
	#c = !1;
	#l = !1;
	static {
		r1 = (e) => !(#s in e) || !e.#s && !e.#c;
	}
	constructor(e, t, n, r, i) {
		this.device = e, this.defaultTarget = t, this.errorSink = n, this.trackSettled = r, this.releaseLifecycle = i, j(e, "Frame.constructor"), this.#e = e.gpu.createCommandEncoder({ label: "vgpu.frame" });
	}
	computePass(e, t) {
		this.#u("Frame.computePass");
		let n = typeof e == "function" ? e : t;
		if (typeof n != "function") throw new S({
			code: "VGPU-COMPUTE-PASS-INVALID",
			message: "computePass requires a synchronous callback.",
			where: "Frame.computePass"
		});
		let r = typeof e == "function" ? "vgpu.computePass" : e.label ?? "vgpu.computePass", i = fc(this.device, this.#n, `${r}.begin`, () => this.#e.beginComputePass({ label: r }));
		this.#l = !0;
		let a = !0, o = { dispatch: (e, t, n, o) => {
			if (!a) throw new S({
				code: "VGPU-COMPUTE-PASS-CLOSED",
				message: "The compute pass callback has ended.",
				where: `${r}.dispatch`
			});
			j(this.device, `${r}.dispatch`);
			let s = function(e) {
				return e?.[rp];
			}(e);
			if (!s || s.device.gpu !== this.device.gpu) throw new S({
				code: "VGPU-COMPUTE-DEVICE-MISMATCH",
				message: "Expected a compute pipeline created for this frame's GPU device.",
				where: `${r}.dispatch`
			});
			s.encode(i, t, n, o, this.#n, this.#i);
		} }, s = !1;
		try {
			let e = n(o);
			if (e && typeof e.then == "function") throw Promise.resolve(e).catch(() => void 0), new S({
				code: "VGPU-COMPUTE-PASS-ASYNC",
				message: "computePass callbacks must be synchronous; await preparation before opening the frame.",
				where: "Frame.computePass"
			});
		} catch (e) {
			throw s = !0, e;
		} finally {
			a = !1, this.#l = !1;
			try {
				fc(this.device, this.#n, `${r}.end`, () => i.end());
			} catch (e) {
				if (!s) throw e;
			}
		}
	}
	#u(e) {
		if (this.#c) throw tr(e);
		if (this.#s) throw rr(e);
		if (j(this.device, e), this.#l) throw nr(e);
	}
	pass(e, t) {
		if (this.#c) throw tr("Frame.pass");
		if (j(this.device, "Frame.pass"), this.#l) throw nr("Frame.pass");
		if (this.#s && !rf(uu(e) ? e : e.target)) throw rr("Frame.pass");
		let n = uu(e), r = typeof t == "function" ? t : (e) => e.draw(t), i = n ? e : e.target ?? this.defaultTarget;
		if (!i) throw un("Frame.pass");
		if (rf(i) && this.#s) throw gn("Frame.pass");
		let a = n ? void 0 : e.clear, o = a === !1;
		if (o && i.sampleCount === 4) throw new S({
			code: "VGPU-PASS-PRESERVE-MSAA",
			message: "clear:false cannot preserve MSAA; use a non-MSAA target.",
			fix: "Use non-MSAA for accumulation.",
			where: "Frame.pass"
		});
		let s = n ? void 0 : e.clearDepth;
		if (s !== void 0) {
			if (typeof s != "number" || !(s >= 0 && s <= 1)) throw an(s);
			if (o) throw new S({
				code: "VGPU-PASS-PRESERVE-CLEARDEPTH",
				message: "clear:false preserves depth; clearDepth cannot apply.",
				fix: "Remove clearDepth, or let the pass clear.",
				where: "Frame.pass"
			});
			if (!i.depth) throw an(s, "but the target has no depth attachment, so clearDepth would have no effect.", "Create the target with depth: true (or a depth format), or drop clearDepth.");
		}
		let c = n ? void 0 : e.clearStencil;
		if (c !== void 0) {
			if (typeof c != "number" || !Number.isInteger(c) || c < 0 || c > 0xffffffff) throw sn(`received ${String(c)}; expected an integer in [0, 0xFFFFFFFF] (WebGPU GPUStencilValue).`);
			if (o) throw new S({
				code: "VGPU-PASS-PRESERVE-CLEARSTENCIL",
				message: "clear:false preserves stencil; clearStencil cannot apply.",
				fix: "Remove clearStencil, or let the pass clear.",
				where: "Frame.pass"
			});
			let e = i.depth?.format;
			if (!cu(e)) throw sn(`received ${String(c)}, but the target's depth format ${e ? `"${e}"` : "(none)"} has no stencil aspect, so clearStencil would have no effect.`);
		}
		let l = n ? void 0 : e.depthReadOnly;
		if (l !== void 0 && typeof l != "boolean") throw E(`received ${$(l)}; expected a boolean.`, "Pass depthReadOnly: true to open the pass with a read-only depth attachment, or omit it.");
		if (l) {
			if (!i.depth) throw E("is set, but the target has no depth attachment, so there is nothing to make read-only.", "Create the target with depth: true (or a depth format), or drop depthReadOnly.");
			if (i.sampleCount === 4) throw new S({
				code: "VGPU-PASS-DEPTH-READONLY-MSAA",
				message: "depthReadOnly cannot read an MSAA target's depth: multisampled depth is stored with storeOp \"discard\", so a read-only pass tests against discarded contents.",
				fix: "Use a non-MSAA target for read-only depth, or drop depthReadOnly and let the pass own its depth.",
				where: "Frame.pass"
			});
			if (s !== void 0) throw E("cannot be combined with clearDepth; a read-only depth aspect omits its load/store ops and is never cleared.", "Remove clearDepth, or drop depthReadOnly.");
			if (c !== void 0) throw E("cannot be combined with clearStencil; a read-only stencil aspect omits its load/store ops and is never cleared.", "Remove clearStencil, or drop depthReadOnly.");
		}
		let u = n ? void 0 : function(e, t, n) {
			if (e === void 0) return;
			if (typeof e != "object" || !e || Array.isArray(e)) throw T(`received ${$(e)}; expected { x?, y?, width, height, minDepth?, maxDepth? }.`);
			let { x: r = 0, y: i = 0, width: a, height: o, minDepth: s = 0, maxDepth: c = 1 } = e;
			for (let [e, t] of [
				["x", r],
				["y", i],
				["width", a],
				["height", o],
				["minDepth", s],
				["maxDepth", c]
			]) if (typeof t != "number" || !Number.isFinite(t)) throw T(`${e} received ${$(t)}; expected a finite number.`);
			let l = t.maxTextureDimension2D, u = l * 2, d = `target is ${n[0]}x${n[1]}px, device maxTextureDimension2D is ${l}`;
			if (!(a >= 0 && a <= l)) throw T(`width ${a} is outside [0, ${l}] (${d}).`);
			if (!(o >= 0 && o <= l)) throw T(`height ${o} is outside [0, ${l}] (${d}).`);
			if (!(r >= -u && r + a <= u - 1)) throw T(`x ${r} with width ${a} is outside [${-u}, ${u - 1}] (${d}).`);
			if (!(i >= -u && i + o <= u - 1)) throw T(`y ${i} with height ${o} is outside [${-u}, ${u - 1}] (${d}).`);
			if (!(s >= 0 && s <= 1)) throw T(`minDepth ${s} is outside [0, 1].`);
			if (!(c >= 0 && c <= 1)) throw T(`maxDepth ${c} is outside [0, 1].`);
			if (!(s <= c)) throw T(`minDepth ${s} exceeds maxDepth ${c}.`);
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
			if (!Array.isArray(e) || e.length !== 4) throw on(`received ${$(e)}; expected [x, y, width, height].`);
			let [n, r, i, a] = e;
			for (let [e, t] of [
				["x", n],
				["y", r],
				["width", i],
				["height", a]
			]) if (typeof t != "number" || !Number.isInteger(t) || t < 0) throw on(`${e} received ${$(t)}; expected a non-negative integer.`);
			let [o, s] = t;
			if (n + i > o || r + a > s) throw on(`[${n}, ${r}, ${i}, ${a}] exceeds the target's current size ${o}x${s}px (x + width <= ${o}, y + height <= ${s}).`);
			return [
				n,
				r,
				i,
				a
			];
		}(e.scissor, i.size), f = [], p;
		try {
			let t = n || e.timer === void 0 ? void 0 : this.#h(e.timer, i, f, c1), m = (n || e.visibility === void 0 ? void 0 : this.#h(e.visibility, i, f, l1))?.occlusion, h = i.renderPassDescriptor({
				clear: a === void 0 || a === !0 || a === !1 ? i.clearColor ?? gl : a,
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
				r(new s1(p, i, this.#t, l === !0, m, this, (e) => {
					if (j(this.device, e), this.#c) throw tr(e);
					if (!this.#l) throw nr(e);
				}, this.#i));
			} finally {
				this.#l = !1;
			}
		} catch (e) {
			this.#p(f), P(this.#t), this.#t.length = 0, sa(this.device);
			try {
				p?.end();
			} catch {}
			throw e;
		}
		ma(this.device, p, this.#t);
	}
	submit() {
		if (this.#s || this.#c) return;
		if (j(this.device, "Frame.submit"), this.#l) throw nr("Frame.submit");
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
		t && ia(this.device, t);
		try {
			e = this.#n.length ? fc(this.device, this.#n, "Frame.finish", () => this.#e.finish()) : this.#e.finish();
		} catch (e) {
			this.#d(this.#f());
			let n = t ? N(this.device) : void 0;
			P(this.#t), n && P([n]);
			let r = n?.context ?? t;
			if (!r) throw this.#r?.release(), e;
			this.done = this.#_(this.#g(r.label, r.group, e));
			return;
		}
		if (t) {
			let e = N(this.device);
			e && (this.#t[0] = this.#t[0] ? la(e, this.#t[0]) : e);
		}
		let n = this.#t[0]?.context;
		n && ia(this.device, n);
		try {
			this.#n.length ? fc(this.device, this.#n, "Frame.submit", () => this.device.gpu.queue.submit([e])) : this.device.gpu.queue.submit([e]);
		} catch (e) {
			this.#d(this.#f());
			let t = n ? N(this.device) : void 0;
			P(this.#t), t && P([t]);
			let r = t?.context ?? n;
			if (!r) throw this.#r?.release(), e;
			this.done = this.#_(this.#g(r.label, r.group, e));
			return;
		}
		if (n) {
			let e = N(this.device);
			e && (this.#t[0] = this.#t[0] ? la(e, this.#t[0]) : e);
		}
		for (let e of this.#m()) e.frameSubmitted(this);
		this.#d(this.#o), this.done = this.#_(Promise.all([ca(this.device, this.#t, { errorSink: this.errorSink }), mc(this.#n, this.errorSink ?? ((e) => console.error(e)))]).then(() => void 0));
	}
	cancel() {
		if (!this.#c) {
			if (this.#s) throw rr("Frame.cancel");
			if (this.#l) throw nr("Frame.cancel");
			this.#c = !0, this.#r?.release(), this.#n.length = 0, this.releaseLifecycle?.(), this.#d(this.#f()), this.#a.clear(), this.#o.clear(), P(this.#t), this.#t.length = 0;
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
		let i = typeof e?.[np] == "function" ? e : void 0, a;
		if (!i) throw r(e);
		try {
			a = i[np]({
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
		await or(this.device), j(this.device, "Frame.validation");
		let r = ut(e, t, n);
		this.errorSink ? await this.errorSink(r) : console.error(r);
	}
	#_(e) {
		let t = e.catch((e) => {
			let t = e instanceof S ? e : new S({
				code: "VGPU-FRAME-COMPLETION",
				message: "GPU frame completion failed.",
				where: "Frame.done",
				cause: e
			});
			return this.errorSink ? this.errorSink(t) : console.error(t);
		}).finally(() => this.#r?.release());
		return this.trackSettled?.(t), t;
	}
}, s1 = class {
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
				return e?.[ep];
			}(e);
			if (!t) throw TypeError("Invalid Effect instance: pass.draw() expects a Draw or an Effect created by this library.");
			return t;
		}(e);
		this.depthReadOnly && function(e, t) {
			if (e.writesDepth()) throw E(`pass cannot encode draw '${e.label}': its depth state writes depth (the default is write: true). Give the draw depth: { write: false } (or depth: false to disable depth testing).`, "Use depth: { write: false } on the draw, or open the pass without depthReadOnly.", "FramePass.draw");
			if (cu(t.depth?.format)) {
				let t = e.stencilWritingOps();
				if (t.length) throw E(`pass cannot encode draw '${e.label}': its stencil ops can write (${t.join(", ")}), and the pass's stencil aspect is read-only too.`, "Use \"keep\" for those ops or stencil writeMask: 0, or open the pass without depthReadOnly.", "FramePass.draw");
			}
		}(n, this.target), n.encode(this.encoder, this.target, t, (e) => this.validations.push(e), this.capture);
	}
	occlusion(e, t) {
		if (this.assertFrameOpen?.("FramePass.occlusion"), !this.occlusionSource) throw new S({
			code: "VGPU-QUERY-NO-VISIBILITY",
			message: "occlusion() needs the pass to be opened with a visibility instance; the render pass has no occlusionQuerySet to write into.",
			fix: "Open the pass with f.pass({ target, visibility: vis }, ...) using the visibility(gpu) instance that created the query handle.",
			where: "FramePass.occlusion"
		});
		if (this.#e) throw new S({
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
		if (this.assertFrameOpen?.("FramePass.bundles"), this.depthReadOnly) throw E("pass cannot replay bundles: bundle records bundles with writable depth/stencil, and WebGPU only executes read-only-recorded bundles in a read-only pass.", "Encode the draws directly with pass.draw(...) inside the depthReadOnly pass.", "FramePass.bundles");
		let t = e.map((e) => function(e) {
			return e?.[tp];
		}(e) ?? function() {
			throw new S({
				code: "VGPU-R3-BUNDLE-INVALID",
				message: "p.bundles() expected bundles created by bundle(gpu, { target }, cb).",
				where: "FramePass.bundles"
			});
		}());
		for (let e of t) e.assertReplayable(this.target);
		this.encoder.executeBundles(t.map((e) => e.gpu));
	}
};
function c1(e) {
	return cn(`FramePassOptions.timer received ${$(e)}; expected a TimerSpan from timer.span(name).`, "Create const passTimer = timer(gpu) once, then pass passTimer.span(\"name\") per pass.", "Frame.pass");
}
function l1(e) {
	return ln(`FramePassOptions.visibility received ${$(e)}; expected a Visibility from visibility(gpu).`, "Create const vis = visibility(gpu) once, then pass { target, visibility: vis } per pass.", "Frame.pass");
}
function $(e) {
	return typeof e == "string" ? `'${e}'` : Array.isArray(e) ? `[${e.map((e) => $(e)).join(", ")}]` : typeof e == "object" && e ? "an object" : String(e);
}
function u1(e) {
	return e !== null && (typeof e == "object" || typeof e == "function") && typeof e.then == "function";
}
var d1 = class {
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
		if (this.#e || ef > 0) throw er();
		this.assertActive?.(t), this.#e = !0, tf += 1;
		try {
			this.advance();
			let n = this.createFrame();
			if (e) {
				try {
					let r = e(n);
					if (u1(r)) throw Promise.resolve(r).catch(() => void 0), _n(t);
				} catch (e) {
					if (r1(n)) try {
						n.cancel();
					} catch {}
					throw e;
				}
				n.submit();
			}
			return n;
		} finally {
			nf(), this.#e = !1;
		}
	}
	loop(e, t = {}) {
		let n = !1, r = globalThis.requestAnimationFrame ?? ((e) => setTimeout(() => e(performance.now()), 16)), i = globalThis.cancelAnimationFrame ?? ((e) => clearTimeout(e)), a = t.fps && t.fps > 0 ? 1e3 / t.fps : 0, o, s = 0, c, l = () => {
			n = !0, i(s), c?.(), c = void 0;
		}, u = (t) => {
			if (!n) {
				if (function(e, t, n) {
					return t === void 0 || n <= 0 || e - t >= n - f1;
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
}, f1 = 1;
// node_modules/vgpu/dist/texture.js
function p1(e, t) {
	let n = M(e, "texture"), r = n.device.createTexture(t);
	return ii(n, r, (e) => e.destroy(), (e) => {
		r.onDestroy(e);
	});
}
// node_modules/vgpu/dist/index.js
function m1(e) {
	return dr("browser", e);
}
export { sl as A, or as B, eu as C, ru as D, lu as E, fc as F, O as G, S as H, na as I, u as J, t as K, fi as L, gc as M, mc as N, _l as O, pc as P, M as R, tu as S, nu as T, e as U, j as V, w as W, ad as _, f_ as a, gl as b, uh as c, rp as d, hf as f, sd as g, od as h, n1 as i, el as j, r as k, cp as l, gu as m, p1 as n, c_ as o, gd as p, d as q, t1 as r, fh as s, m1 as t, ip as u, td as v, su as w, ou as x, _u as y, ii as z };
