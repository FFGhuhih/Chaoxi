import { A as su, B as cd, C as ld, D as ud, E as i, F as a, G as o, H as s, I as c, J as l, K as u, L as d, M as f, N as p, O as m, P as h, R as g, S, T, U, V, W, _, a as C, b, c as v, d as E, f as D, g as ee, h as te, i as ne, j, k as re, l as ie, m as ae, n as k, o as A, p as oe, q as se, r as ce, s as le, t as ue, u as O, v as de, w as et, x as tt, y as nt, z as rt } from "./dist-BuvGOitR.js";
// node_modules/vgpu/dist/compute.js
function M(e, t, n = {}) {
	let r = g(e, "compute"), i = ie(r);
	return new ot(r.device, v(t), n, i.binds, i.computePipelines, i.shaderModules, i.pipelineLayouts, (e) => r.reportError(e), (e) => {
		r.trackDelivery(e);
	});
}
var it = 1, at = /* @__PURE__ */ new WeakMap(), ot = class {
	id = it++;
	label;
	constructor(e, t, n = {}, r = d(), i = ee(e), a = _(e), s = te(e), l = (e) => console.error(e), u) {
		V(e, "Compute.constructor"), this.label = n.label ?? "compute";
		let p = this.label, m = t.reflection, h = function(e, t, n) {
			let r = nt(t, e.entryPoints, "compute", n, "compute");
			if (!r) throw o(`${t}.compute`, "The compute shader requires a @compute entry point.");
			return r;
		}(m, p, n.entry), g = h.name, { constants: S, constantsKey: T } = de(p, n.constants, m.overrides, "compute"), W = j(e, p, m, f(m.bindings, [h])), C = s.get(W), b = a.get(t.wgsl, `${p}.shader`), v = {
			label: `${p}.pipeline`,
			layout: C,
			compute: {
				module: b,
				entryPoint: g,
				...S ? { constants: { ...S } } : {}
			}
		}, E = ae(b, C, g, T), D = su({
			device: e,
			label: p,
			reflection: m,
			bindGroupLayouts: W,
			cache: r,
			disposedError: (e) => U(p, e)
		}), ne = new Set(c(h, "bindings", p).map((e) => `${e.group}:${e.binding}`)), re = m.bindings.filter((e) => e.kind === "buffer" && e.addressSpace === "storage" && ne.has(`${e.group}:${e.binding}`));
		at.set(this, {
			device: e,
			reflection: m,
			entryPoint: g,
			setCore: D,
			bindGroupLayouts: W,
			pipelineLayout: C,
			shaderModule: b,
			descriptor: v,
			key: E,
			entry: h,
			storageBindings: re,
			pipelines: i,
			errorSink: l,
			trackSettled: u
		}), n.set && this.set(n.set);
	}
	get device() {
		return N(this, "device").device;
	}
	get reflection() {
		return N(this, "reflection").reflection;
	}
	get entryPoint() {
		return N(this, "entryPoint").entryPoint;
	}
	get setCore() {
		return N(this, "setCore").setCore;
	}
	get bindGroupLayouts() {
		return N(this, "bindGroupLayouts").bindGroupLayouts;
	}
	get pipelineLayout() {
		return N(this, "pipelineLayout").pipelineLayout;
	}
	get shaderModule() {
		return N(this, "shaderModule").shaderModule;
	}
	dispose() {
		let e = st(this);
		"disposed" in e || (at.set(this, {
			disposed: !0,
			label: this.label
		}), e.setCore.dispose());
	}
	set(e) {
		let t = N(this, "set");
		return V(t.device, `${this.label}.set`), t.setCore.set(e), this;
	}
	get [E]() {
		return N(this, "frame"), this;
	}
	get pipeline() {
		let e = N(this, "pipeline");
		return e.pipelines.getReady(e.key);
	}
	compile() {
		let e = N(this, "compile");
		V(e.device, `${this.label}.compile`);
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
			lt(e.label, e.entryPoint, e.size, e.limits);
		}(t), r.gpu.createComputePipelineAsync(n)), this.#e(e, "compile")).then(() => {
			let e = N(this, "compile");
			return V(e.device, `${this.label}.compile`), this;
		}, (e) => {
			throw N(this, "compile"), e;
		});
	}
	compileSync() {
		let e = N(this, "compileSync");
		return V(e.device, `${this.label}.compileSync`), ct(this.label, e), e.pipelines.getSync(e.key, () => e.device.gpu.createComputePipeline(e.descriptor), {
			...this.#e(e, "compileSync"),
			retry: !0
		}), this;
	}
	dispatch(e, t, n) {
		let r = N(this, "dispatch");
		V(r.device, `${this.label}.dispatch`), r.setCore.preflight(), this.#n(r);
		let i = [], o = r.device.gpu.createCommandEncoder({ label: `${this.label}.encoder` }), s = a(r.device, i, `${this.label}.begin`, () => o.beginComputePass({ label: `${this.label}.pass` }));
		try {
			this.encode(s, e, t, n, i);
		} catch (e) {
			try {
				a(r.device, [], `${this.label}.end`, () => s.end());
			} catch {}
			throw e;
		}
		a(r.device, i, `${this.label}.end`, () => s.end());
		let c = a(r.device, i, `${this.label}.finish`, () => o.finish());
		a(r.device, i, `${this.label}.submit`, () => r.device.gpu.queue.submit([c]));
		let { device: l, errorSink: u, trackSettled: d } = r, f = Promise.all([cd(l), p(i, u)]).then(() => void 0, (e) => u(h(`${this.label}.completion`, e)));
		d?.(f), f.catch(() => void 0);
	}
	encode(e, t, n, r, i, o) {
		let c = N(this, "encode");
		V(c.device, `${this.label}.dispatch`), c.setCore.preflight();
		let l = typeof t == "object" && t ? this.#t(c, t, n, r) : void 0;
		if (!l) for (let [e, i] of [
			["x", t],
			["y", n ?? 1],
			["z", r ?? 1]
		]) {
			let t = c.device.limits.maxComputeWorkgroupsPerDimension;
			if (typeof i != "number" || !Number.isInteger(i) || i < 0 || i > t) throw new s({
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
		this.#n(c), ct(this.label, c);
		let u = c.pipelines.getSync(c.key, () => c.device.gpu.createComputePipeline(c.descriptor), this.#e(c, "dispatch")), d = c.pipelines.failure(c.key);
		a(c.device, i, `${this.label}.dispatch`, () => {
			let i = c.setCore.bindGroups(o);
			e.setPipeline(u);
			for (let t of i) e.setBindGroup(t.group, t.bindGroup, t.offsets);
			l ? e.dispatchWorkgroupsIndirect(l.buffer, l.offset) : e.dispatchWorkgroups(t, n ?? 1, r ?? 1);
		}, () => d);
	}
	#e(e, t) {
		return {
			where: `${this.label}.${t}`,
			dependencies: [e.shaderModule, e.pipelineLayout]
		};
	}
	#t(e, t, n, r) {
		let i = `${this.label}.dispatch`;
		if (n !== void 0 || r !== void 0) throw W(this.label, "indirect cannot be combined with explicit workgroup counts in the same call; the GPU reads the counts from the buffer, so the CPU-side values would be ignored.", i);
		return D(this.label, i, t.indirect, "dispatchWorkgroupsIndirect", e.device);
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
		for (let e of t.values()) if (!(e.length < 2) && e.some((e) => e.writable)) throw u(`${this.label}.dispatch`);
	}
};
function st(e) {
	let t = at.get(e);
	if (!t) throw TypeError("Invalid Compute instance");
	return t;
}
function N(e, t) {
	let n = st(e);
	if ("disposed" in n) throw U(n.label, t);
	return n;
}
function ct(e, t) {
	lt(e, t.entryPoint, t.entry.workgroupSize, t.device.limits);
}
function lt(e, t, n, r) {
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
	for (let [r, a, o] of i) if (!Number.isInteger(a) || a < 1 || a > o) throw new s({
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
// node_modules/vgpu/dist/target-offscreen.js
function ut(e) {
	let t = [];
	for (let n of e) try {
		n.destroy();
	} catch (e) {
		t.push(e);
	}
	if (t.length) throw t[0];
}
function P(e, t) {
	return new dt(g(e, "target").device, t);
}
var dt = class {
	device;
	resourceIdentity = l("render-target");
	#e = new se();
	#t = /* @__PURE__ */ new Set();
	#n;
	#r;
	#i;
	#a = !1;
	#o = !1;
	options;
	constructor(e, t) {
		this.device = e, re(t, e), this.options = Object.freeze({
			...t,
			size: Object.freeze([...t.size]),
			...t.colors ? { colors: Object.freeze(t.colors.map((e) => Object.freeze({ ...e }))) } : {}
		}), this.#i = t.clearColor === void 0 ? b : m(t.clearColor, "target.clearColor"), this.#n = this.options.size, this.#r = this.#l(this.#n);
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
		return S(this.options)[0]?.format ?? "rgba8unorm";
	}
	get clearColor() {
		return ld(this.#i);
	}
	set clearColor(e) {
		this.#i = m(e, "target.clearColor");
	}
	get sampleCount() {
		return ud(this.options);
	}
	resize(e) {
		if (this.#s("Target.resize"), this.#o) throw new s({
			code: "VGPU-TARGET-RESIZE-REENTRANT",
			message: "Cannot resize a target from its replacement callbacks.",
			where: "Target.resize"
		});
		if (re({
			...this.options,
			size: e
		}, this.device), !i(this.#n, e)) {
			this.#o = !0;
			try {
				let t = Object.freeze([...e]), n = this.#l(t), r = this.#r;
				this.#n = t, this.#r = n;
				try {
					this.#c();
				} finally {
					ut(r.all);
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
				this.#t.clear(), ut(this.#r.all);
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
			colorAttachments: this.colors.map((e, r) => tt(e, this.#r.msaaColors?.[r], t, n)),
			depthStencilAttachment: this.depth ? et(this.depth, n, r, i, a) : void 0
		};
	}
	#s(e) {
		if (this.#a) throw new s({
			code: "VGPU-TARGET-DESTROYED",
			message: `Target '${this.options.label ?? "target"}' is destroyed.`,
			where: e,
			fix: "Create a new target; destroyed targets cannot be resized or rendered."
		});
		V(this.device, e);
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
				ut(t);
			} catch {}
			throw e;
		}
	}
	#u(e, t) {
		return S(this.options).map((n, r) => t({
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
		return S(this.options).map((n, r) => t({
			kind: "2d",
			size: e,
			format: n.format,
			usage: ["render_attachment"],
			sampleCount: 4,
			label: this.options.label ? `${this.options.label}.color${r}` : void 0
		}));
	}
	#f(e, t) {
		let n = T(this.options);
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
function en(e, t, n = "read-write") {
	let r = g(e, "storage"), i = typeof n == "string" ? { access: n } : n, a = nn(r.device, t, i.access ?? "read-write", void 0, i.indirect ?? !1);
	return rt(r, a, (e) => e.destroy(), (e) => {
		a.onDestroy(e);
	});
}
var tn = class e {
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
function nn(e, t, n, r, i = !1) {
	return tn.create(e, t, n, r, i);
}
// node_modules/vgpu/dist/ping-pong.js
function rn(e, t, n, r = {}) {
	let i = g(e, "pingPong");
	return an(i.device, t, n, r, (e) => function(e, t) {
		return rt(e, t, (e) => e.destroy(), (e) => {
			t.onDestroy(e);
		});
	}(i, e));
}
function an(e, t, n, r = {}, i = on) {
	let a = [cn(t), cn(n)], o = {
		...r,
		size: a
	}, s = i(new dt(e, ln(o, r.label, "ping")));
	try {
		return new sn([s, i(new dt(e, ln(o, r.label, "pong")))]);
	} catch (e) {
		try {
			s.destroy();
		} catch {}
		throw e;
	}
}
function on(e) {
	return e;
}
var sn = class {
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
function cn(e) {
	return Math.max(1, Math.floor(e));
}
function ln(e, t, n) {
	return t ? {
		...e,
		label: `${t}.${n}`
	} : e;
}
// realistic-ocean/fft-ocean/passes/bake.wgsl
var un = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(un), e), dn = /* @__PURE__ */ un({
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
er = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(er), e), tr = /* @__PURE__ */ er({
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
nr = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(nr), e), rr = /* @__PURE__ */ nr({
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
ir = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(ir), e), ar = /* @__PURE__ */ ir({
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
or = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(or), e), sr = /* @__PURE__ */ or({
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
}), cr = 18 * Math.PI / 180, lr = [0, 1e400], F = 524288, I = 1048576, ur = /* @__PURE__ */ new WeakMap();
function dr(e = 1e400) {
	if (e === 1e400) return e;
	if (typeof e != "number" || !(Math.fround(e) > 0) || !Number.isFinite(Math.fround(e))) throw RangeError("fft-ocean: depth must be positive in f32 metres or Infinity.");
	return e;
}
var ei = /* @__PURE__ */ new WeakMap();
async function ti(e, t = {}) {
	let n = t.initialSpectrum;
	if (n !== void 0 && n?.size !== I) throw RangeError(`fft-ocean: initialSpectrum must hold exactly ${I} bytes.`);
	let r = dr(t.depth), i = ta(t.windDirection ?? [Math.cos(cr), Math.sin(cr)]), a = t.windSpeed ?? 24, o = t.amplitude ?? 4, s = t.patchSize ?? 265, c = t.band === void 0 ? lr : na(t.band), l = t.smallWaveCutoff, u = t.seed ?? 0;
	L("windSpeed", a), aa("amplitude", o), L("patchSize", s), l !== void 0 && ra(l), ia(u);
	let d = [], f = [], p = [], m = [], h = (e, t) => (e.push(t), t), g = (t) => h(d, en(e, t, "read-write")), S = () => function(e) {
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
	}), T = O(e, {
		minFilter: "linear",
		magFilter: "linear",
		addressModeU: "repeat",
		addressModeV: "repeat"
	}), U, V, W, _, C, b;
	try {
		let t = n ?? g(I), r = g(F), i = g(F), a = g(F), o = g(F), s = g(F), c = g(F), l = g(I);
		n || (V = h(f, M(e, ar, {
			label: "fft-ocean-init",
			set: {
				h0: t,
				sim: D(0)
			}
		}))), U = h(f, M(e, sr, {
			label: "fft-ocean-update",
			set: {
				h0: t,
				specX: r,
				specY: i,
				specZ: a,
				sim: D(0)
			}
		})), W = h(f, M(e, rr, {
			label: "fft-ocean-rows",
			set: {
				inX: r,
				inY: i,
				inZ: a,
				outX: o,
				outY: s,
				outZ: c
			}
		})), _ = h(f, M(e, tr, {
			label: "fft-ocean-columns",
			set: {
				inX: o,
				inY: s,
				inZ: c,
				disp: l
			}
		})), b = h(m, P(e, {
			size: [256, 256],
			format: "rgba16float",
			label: "fft-ocean-field"
		})), C = h(p, A(e, dn, {
			label: "fft-ocean-bake",
			set: { disp: l }
		})), await Promise.all(f.map((e) => e.compile()));
	} catch (e) {
		try {
			S();
		} catch {}
		throw e;
	}
	let v = !0, E = !1;
	function D(e) {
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
	function ee(e) {
		if (E) throw Error(`fft-ocean: ${e} called after dispose().`);
	}
	function te() {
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
	let ne = {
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
	}, j = {
		encode(e, t) {
			if (ee("encode"), !Number.isFinite(t)) throw Error(`fft-ocean: time must be a finite number of seconds, got ${t}.`);
			let n = v ? V : void 0;
			n && n.set({ sim: D(0) }), U.set({ sim: D(t) }), e.computePass({ label: "fft-ocean" }, (e) => {
				n && e.dispatch(n, 32, 32), e.dispatch(U, 32, 32), e.dispatch(W, 256, 1), e.dispatch(_, 256, 1);
			}), e.pass(b, C), v = !1;
		},
		set(e) {
			ee("set");
			let t = e.windDirection === void 0 ? void 0 : ta(e.windDirection);
			e.windSpeed !== void 0 && L("windSpeed", e.windSpeed), e.amplitude !== void 0 && aa("amplitude", e.amplitude), e.patchSize !== void 0 && L("patchSize", e.patchSize);
			let n = e.band === void 0 ? void 0 : na(e.band);
			e.smallWaveCutoff !== void 0 && ra(e.smallWaveCutoff), e.seed !== void 0 && ia(e.seed);
			let d = e.depth === void 0 ? r : dr(e.depth), f = te(), p = d !== r;
			if (r = d, t && (t[0] !== i[0] || t[1] !== i[1]) && (i = t, v = !0, p = !0), e.windSpeed !== void 0 && e.windSpeed !== a && (a = e.windSpeed, v = !0, p = !0), e.amplitude !== void 0 && e.amplitude !== o && (o = e.amplitude, v = !0, p = !0), e.patchSize !== void 0 && e.patchSize !== s && (s = e.patchSize, v = !0, p = !0), n && (n[0] !== c[0] || n[1] !== c[1]) && (c = n, v = !0, p = !0), e.smallWaveCutoff !== void 0 && e.smallWaveCutoff !== l && (l = e.smallWaveCutoff, v = !0, p = !0), e.seed !== void 0 && e.seed !== u && (u = e.seed, v = !0, p = !0), te() !== f && (ne.cached = void 0), p) for (let e of ei.get(j) ?? []) e();
		},
		dispose() {
			E || (E = !0, S());
		},
		get texture() {
			return ee("texture"), b;
		},
		sampler: T,
		get patchSize() {
			return s;
		},
		resolution: 256
	};
	return ei.set(j, /* @__PURE__ */ new Set()), ur.set(j, ne), j;
}
var ni = [
	265,
	43,
	7
], ri = [
	1,
	1,
	0
];
function ii(e, t, n) {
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
async function ai(e, t = {}) {
	let n = di(t.patchSizes ?? ni), r = t.windSpeed ?? 24, i = t.amplitude ?? 4, a = i;
	L("windSpeed", r), aa("amplitude", i), t.windDirection !== void 0 && ta(t.windDirection);
	let o = t.smallWaveCutoff;
	o !== void 0 && ra(o);
	let s = o ?? n[2] / 400, c = ii(n, i, s);
	ea(c);
	let l = await Promise.allSettled(c.map((n, i) => ti(e, {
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
			let t = e.patchSizes === void 0 ? void 0 : di(e.patchSizes);
			e.windDirection !== void 0 && ta(e.windDirection), e.windSpeed !== void 0 && L("windSpeed", e.windSpeed), e.amplitude !== void 0 && aa("amplitude", e.amplitude), e.smallWaveCutoff !== void 0 && ra(e.smallWaveCutoff);
			let r = t ?? n, i = e.amplitude ?? a, s = e.smallWaveCutoff ?? o, c = ii(r, i, s ?? r[2] / 400);
			ea(c);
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
function oi(e, t = {}) {
	let n = t.weights ?? ri;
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
function si(e, t, n, r, i, a, o) {
	let s = e * e + t * t, c = Math.sqrt(s);
	if (c < 1e-4 || !(c >= a[0] && c < a[1])) return 0;
	let l = e / c * n[0] + t / c * n[1], u = r * r / 9.81, d = i * Math.exp(-1 / (s * u * u)) / (s * s) * l * l * Math.exp(-s * o * o);
	return l < 0 ? d * .07 : d;
}
function ci(e) {
	let t = e.height ?? 34;
	if (typeof t != "number" || !Number.isFinite(t)) throw RangeError(`fft-ocean: height must be a finite number, got ${String(t)}.`);
	return t;
}
function li(e, t = {}) {
	let n = function(e) {
		let t = typeof e == "object" && e ? ur.get(e) : void 0;
		if (!t) throw TypeError("fft-ocean: fftOceanSlopeVariance needs an object made by createFftOcean.");
		return t;
	}(e), r = ci(t);
	return r * r * function(e) {
		if (e.cached !== void 0) return e.cached;
		let { windDirection: t, windSpeed: n, amplitude: r, patchSize: i, band: a, smallWaveCutoff: o } = e.options(), s = [0 - t[0], 0 - t[1]], c = o ?? i / 2e3, l = 0;
		for (let e = 0; e < 256; e++) for (let t = 0; t < 256; t++) {
			let o = 2 * Math.PI * (t - 128) / i, u = 2 * Math.PI * (e - 128) / i, d = si(o, u, s, n, r, a, c) + si(-o, -u, s, n, r, a, c);
			l += .5 * (o * o + u * u) * d;
		}
		return e.cached = l / 256 ** 4, e.cached;
	}(n);
}
function ui(e, t = {}) {
	let n = typeof e == "object" && e ? e.cascades : void 0;
	if (!Array.isArray(n) || n.length !== 3) throw TypeError("fft-ocean: fftOceanSlopeVariance needs an object made by createFftOcean.");
	let r = ci(t);
	return [
		li(n[0], { height: r }),
		li(n[1], { height: r }),
		li(n[2], { height: r })
	];
}
function di(e) {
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
function ea(e) {
	if (e.some((e) => !Number.isFinite(e.amplitude))) throw RangeError("fft-ocean: amplitude is too large for the smallest patch size: a field's amplitude is not finite.");
}
new Uint8Array(new Uint16Array([1]).buffer)[0];
function ta(e) {
	let t = Math.hypot(e[0], e[1]);
	if (!Number.isFinite(t) || t === 0) throw Error(`fft-ocean: windDirection must be two finite numbers that are not both 0, got [${e[0]}, ${e[1]}].`);
	return [e[0] / t, e[1] / t];
}
function L(e, t) {
	if (!Number.isFinite(t) || t <= 0) throw Error(`fft-ocean: ${e} must be a finite number above 0, got ${t}.`);
}
function na(e) {
	let [t, n] = Array.isArray(e) ? e : [NaN, NaN];
	if (typeof t != "number" || typeof n != "number" || !Number.isFinite(t) || !(t >= 0) || !(t < n)) throw RangeError(`fft-ocean: band must be [kMin, kMax] with 0 <= kMin < kMax and kMin finite, got [${String(t)}, ${String(n)}].`);
	return [t, n];
}
function ra(e) {
	if (typeof e != "number" || !Number.isFinite(e) || e < 0) throw RangeError(`fft-ocean: smallWaveCutoff must be a finite number of metres of at least 0, got ${String(e)}.`);
}
function ia(e) {
	if (!Number.isInteger(e) || e < 0 || e > 0xffffffff) throw RangeError(`fft-ocean: seed must be an integer from 0 to 4294967295, got ${String(e)}.`);
}
function aa(e, t) {
	if (!Number.isFinite(t) || t < 0) throw Error(`fft-ocean: ${e} must be a finite number of at least 0, got ${t}.`);
}
// realistic-ocean/jacobian-foam/passes/accumulate.wgsl
var oa = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(oa), e), sa = /* @__PURE__ */ oa({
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
async function ca(e, t) {
	let n = t.size ?? 256;
	(function(e) {
		if (!Number.isInteger(e) || e < 16 || e > 2048) throw RangeError(`jacobian-foam: size must be an integer from 16 to 2048, got ${e}.`);
	})(n), to(t.displacement);
	let r = t.displacement, i = t.patchSize;
	no(i);
	let a = eo(t.scale), o = t.threshold ?? .9;
	ro(o);
	let s = t.softness ?? .325;
	io(s);
	let c = t.lifetime ?? 4;
	ao(c);
	let l = O(e, {
		minFilter: "linear",
		magFilter: "linear",
		addressModeU: "repeat",
		addressModeV: "repeat"
	}), u = rn(e, n, n, {
		format: "rg16float",
		label: "jacobian-foam"
	}), d;
	try {
		await (d = A(e, sa, {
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
			da(d, u);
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
			to(r), f.set({
				params: h(t, p),
				displacement: r,
				previous: u.read
			}), e.pass(u.write, f), u.swap(), p = !1;
		},
		set(e) {
			if (g("set"), "size" in e && e.size !== void 0 && e.size !== n) throw RangeError(`jacobian-foam: size cannot be changed after creation (it is ${n}).`);
			e.displacement !== void 0 && to(e.displacement), e.patchSize !== void 0 && no(e.patchSize);
			let t = e.scale === void 0 ? void 0 : eo(e.scale);
			e.threshold !== void 0 && ro(e.threshold), e.softness !== void 0 && io(e.softness), e.lifetime !== void 0 && ao(e.lifetime), e.displacement !== void 0 && f.set({ displacement: e.displacement }), e.displacement !== void 0 && (r = e.displacement), e.patchSize !== void 0 && (i = e.patchSize), t !== void 0 && (a = t), e.threshold !== void 0 && (o = e.threshold), e.softness !== void 0 && (s = e.softness), e.lifetime !== void 0 && (c = e.lifetime);
		},
		reset() {
			g("reset"), p = !0;
		},
		dispose() {
			m || (m = !0, da(f, u));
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
var la = [Math.cos(Math.PI / 10), Math.sin(Math.PI / 10)];
function ua(e = {}) {
	let t = e.windDirection === void 0 ? la : e.windDirection, n = e.cellSize === void 0 ? .8 : e.cellSize, r = e.stretch === void 0 ? 1.8 : e.stretch, i = e.softness === void 0 ? .09 : e.softness;
	if (typeof t != "object" || !t || t.length !== 2 || typeof t[0] != "number" || typeof t[1] != "number" || !Number.isFinite(t[0]) || !Number.isFinite(t[1])) throw RangeError(`jacobian-foam: windDirection must be two finite numbers [x, z], got ${oo(t)}.`);
	let a = Math.hypot(t[0], t[1]);
	if (!(a > 0) || !Number.isFinite(a)) throw RangeError(`jacobian-foam: windDirection must not be zero, got ${oo(t)}.`);
	if (!R(n) || n <= 0) throw RangeError(`jacobian-foam: cellSize must be a finite number of metres above 0, got ${n}.`);
	if (!R(r) || r < 1) throw RangeError(`jacobian-foam: stretch must be a finite number of at least 1, got ${r}.`);
	if (!R(i) || i <= 0) throw RangeError(`jacobian-foam: softness must be a finite number above 0, got ${i}.`);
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
function da(e, t) {
	e?.dispose();
	for (let e of [t.read, t.write]) {
		let t = e;
		if (t.destroy) t.destroy();
		else for (let t of e.colors) t.destroy();
	}
}
function eo(e) {
	if (typeof e != "object" || !e || e.length !== 3 || !Array.from(e).every((e) => typeof e == "number" && Number.isFinite(e))) throw RangeError(`jacobian-foam: scale must be three finite numbers [sx, sy, sz], got ${oo(e)}.`);
	return [
		e[0],
		e[1],
		e[2]
	];
}
function to(e) {
	let t = e?.size;
	if (!t || typeof t.length != "number" || t.length < 2) throw RangeError("jacobian-foam: displacement must be a texture or a target.");
	if (!Number.isInteger(t[0]) || t[0] < 1 || t[0] !== t[1]) throw RangeError(`jacobian-foam: displacement must be square, got ${t[0]} x ${t[1]}.`);
}
function no(e) {
	if (!R(e) || e <= 0) throw RangeError(`jacobian-foam: patchSize must be a finite number above 0, got ${e}.`);
}
function ro(e) {
	if (!R(e)) throw RangeError(`jacobian-foam: threshold must be a finite number, got ${e}.`);
}
function io(e) {
	if (!R(e) || e <= 0) throw RangeError(`jacobian-foam: softness must be a finite number above 0, got ${e}.`);
}
function ao(e) {
	if (!R(e) || e <= 0) throw RangeError(`jacobian-foam: lifetime must be a finite number of seconds above 0, got ${e}.`);
}
function R(e) {
	return typeof e == "number" && Number.isFinite(e);
}
function oo(e) {
	try {
		return JSON.stringify(e) ?? String(e);
	} catch {
		return String(e);
	}
}
// realistic-ocean/microfacet-water/microfacet-water.ts
var so = Object.freeze({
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
function z(e, t) {
	if (typeof t != "number" || !Number.isFinite(t)) throw RangeError(`microfacetWaterUniform: ${e} must be a finite number, got ${String(t)}.`);
	return t;
}
function co(e, t) {
	if (!Array.isArray(t) || t.length !== 3) throw RangeError(`microfacetWaterUniform: ${e} must be three numbers, got ${JSON.stringify(t)}.`);
	let n = t.map((t, n) => {
		let r = z(`${e}[${n}]`, t);
		if (r < 0) throw RangeError(`microfacetWaterUniform: ${e}[${n}] must not be negative, got ${r}.`);
		return r;
	});
	return [
		n[0],
		n[1],
		n[2]
	];
}
function lo(e = {}) {
	let t = so, n = co("scatterColor", e.scatterColor ?? t.scatterColor), r = co("foamColor", e.foamColor ?? t.foamColor), i = z("roughness", e.roughness ?? t.roughness), a = z("f0", e.f0 ?? t.f0), o = z("crestStrength", e.crestStrength ?? t.crestStrength), s = z("crestHeight", e.crestHeight ?? t.crestHeight);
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
var uo = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(uo), e), es = /* @__PURE__ */ uo({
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
ts = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(ts), e), ns = /* @__PURE__ */ ts({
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
rs = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(rs), e), is = /* @__PURE__ */ rs({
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
}), as = "rgba16float", os = {
	color: {
		src: "one",
		dst: "one"
	},
	alpha: {
		src: "zero",
		dst: "one"
	}
};
function ss(e, t = 6) {
	if (us(e), !Number.isInteger(t) || t < 1) throw Error(`pyramid-bloom: levels must be an integer of at least 1, got ${t}.`);
	let n = [], r = e[0], i = e[1];
	for (; n.length < t && (r = Math.floor(r / 2), i = Math.floor(i / 2), !(r < 2 || i < 2));) n.push([r, i]);
	if (n.length === 0) throw Error(`pyramid-bloom: an input of ${e[0]} x ${e[1]} is too small; the first level would be under 2 px. Use at least 4 x 4.`);
	return n;
}
function cs(e) {
	return [
		...e.down,
		...e.up,
		e.composite
	];
}
function ls({ effects: e, targets: t }) {
	for (let t of e) t.dispose();
	for (let e of t) {
		let t = e;
		if (t.destroy) t.destroy();
		else for (let t of e.colors) t.destroy();
	}
}
function us(e) {
	if (!Number.isInteger(e[0]) || !Number.isInteger(e[1]) || e[0] < 1 || e[1] < 1) throw Error(`pyramid-bloom: size must be two positive integers, got [${e[0]}, ${e[1]}].`);
}
function ds(e) {
	if (!Number.isFinite(e) || e < 0 || e > 1) throw Error(`pyramid-bloom: intensity must be a number from 0 to 1, got ${e}.`);
}
function ec(e) {
	if (!Number.isFinite(e) || e <= 0) throw Error(`pyramid-bloom: radius must be a finite number above 0, got ${e}.`);
}
// realistic-ocean/sky-view-lut/passes/multiscatter-lut.wgsl
var tc = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(tc), e), nc = /* @__PURE__ */ tc({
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
rc = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(rc), e), ic = /* @__PURE__ */ rc({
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
ac = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(ac), e), oc = /* @__PURE__ */ ac({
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
sc = [256, 64], cc = [192, 108], lc = "rgba16float", B = "sky-view-lut", uc = {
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
}, dc = [
	"rayleighScattering",
	"mieScattering",
	"mieAbsorption",
	"ozoneAbsorption",
	"groundAlbedo"
], el = [
	"groundRadius",
	"atmosphereRadius",
	"rayleighScaleHeight",
	"mieScaleHeight",
	"mieG",
	"ozoneCenter",
	"ozoneWidth"
], tl = dc, nl = [
	"rayleighScaleHeight",
	"mieScaleHeight",
	"ozoneWidth"
], rl = /* @__PURE__ */ new WeakMap();
async function il(e, t) {
	let n = cl(void 0, t), r = [], i = [], a = [], o = [], s = () => function(e) {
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
	}), c = O(e, {
		minFilter: "linear",
		magFilter: "linear",
		addressModeU: "clamp-to-edge",
		addressModeV: "clamp-to-edge"
	}), l, u, d, f, p, m;
	try {
		let t = sl(n);
		l = w(a, P(e, {
			size: sc,
			format: lc,
			label: `${B}-transmittance`
		})), u = w(o, k(e, {
			kind: "2d",
			usage: ["texture_binding", "storage_binding"],
			size: [32, 32],
			format: lc,
			label: `${B}-multiscatter`
		})), d = w(a, P(e, {
			size: cc,
			format: lc,
			label: `${B}-sky-view`
		})), f = w(r, A(e, oc, {
			label: `${B}-transmittance`,
			set: { sky: t }
		})), p = w(i, M(e, nc, {
			label: `${B}-multiscatter`,
			set: {
				sky: t,
				transmittance: l,
				samp: c,
				multiScatter: u
			}
		})), m = w(r, A(e, ic, {
			label: `${B}-sky-view`,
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
	function S(e) {
		if (g) throw Error(`${B}: ${e} called after dispose(): the item was disposed.`);
	}
	let T = {
		encode(e) {
			S("encode");
			let t = h === void 0 || !function(e, t) {
				return el.every((n) => e[n] === t[n]) && dc.every((n) => dl(e[n], t[n]));
			}(h.medium, n.medium);
			if (!t && h.sunY === n.sunDirection[1] && h.observerHeight === ol(n) && dl(h.sunIlluminance, n.sunIlluminance)) return;
			let r = sl(n);
			t && (f.set({ sky: r }), e.pass(l, f), p.set({ sky: r }), e.computePass({ label: `${B}-multiscatter` }, (e) => {
				e.dispatch(p, 32, 32, 1);
			})), m.set({ sky: r }), e.pass(d, m), h = {
				medium: ul(n.medium),
				sunY: n.sunDirection[1],
				observerHeight: ol(n),
				sunIlluminance: [...n.sunIlluminance]
			};
		},
		set(e) {
			S("set"), n = cl(n, e);
		},
		dispose() {
			g || (g = !0, s());
		},
		transmittance: l,
		multiScatter: u,
		skyView: d,
		sampler: c
	};
	return rl.set(T, () => (S("skyViewLutUniform"), sl(n))), T;
}
function al(e) {
	let t = rl.get(e);
	if (!t) throw Error(`${B}: skyViewLutUniform needs an item made by createSkyViewLut.`);
	return t();
}
function w(e, t) {
	return e.push(t), t;
}
function ol(e) {
	return Math.fround(e.medium.groundRadius + e.altitude / 1e3);
}
function sl(e) {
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
function cl(e, t) {
	var n;
	t.sunDirection === void 0 && e === void 0 && y("sunDirection", "is required", void 0);
	let r = t.sunDirection === void 0 ? e.sunDirection : function(e) {
		let [t, n, r] = ll("sunDirection", e), i = Math.hypot(t, n, r);
		return Number.isFinite(i) && i !== 0 || y("sunDirection", "must have a length above 0", [
			t,
			n,
			r
		]), [
			t / i,
			n / i,
			r / i
		];
	}(t.sunDirection), i = ul(e?.medium ?? uc);
	for (let [e, n] of Object.entries(t.medium ?? {})) n !== void 0 && (e in uc || y(`medium.${e}`, "is not a field of the medium", n), i[e] = Array.isArray(n) ? [...n] : n);
	let a = {
		sunDirection: [...r],
		altitude: (n = t.altitude ?? e?.altitude ?? 2, H("altitude", n), Math.max(1, n)),
		sunIlluminance: ll("sunIlluminance", t.sunIlluminance ?? e?.sunIlluminance ?? [
			1,
			1,
			1
		]),
		sunAngularRadius: t.sunAngularRadius ?? e?.sunAngularRadius ?? .004651,
		medium: function(e) {
			for (let t of el) H(`medium.${t}`, e[t]);
			for (let t of dc) ll(`medium.${t}`, e[t]);
			e.groundRadius <= 0 && y("medium.groundRadius", "must be above 0", e.groundRadius), e.atmosphereRadius <= e.groundRadius && y("medium.atmosphereRadius", `must be above groundRadius (${e.groundRadius})`, e.atmosphereRadius);
			for (let t of nl) e[t] <= 0 && y(`medium.${t}`, "must be above 0", e[t]);
			(e.mieG < -.99 || e.mieG > .99) && y("medium.mieG", "must be from -0.99 to 0.99", e.mieG);
			for (let t of tl) for (let [n, r] of e[t].entries()) r < 0 && y(`medium.${t}[${n}]`, "must be at least 0", r);
			return e;
		}(i)
	};
	H("sunAngularRadius", a.sunAngularRadius), a.sunAngularRadius > 0 && a.sunAngularRadius <= .1 || y("sunAngularRadius", "must be above 0 and at most 0.1 radians", a.sunAngularRadius);
	for (let [e, t] of a.sunIlluminance.entries()) t < 0 && y(`sunIlluminance[${e}]`, "must be at least 0", t);
	let o = (a.medium.atmosphereRadius - a.medium.groundRadius) * 1e3;
	return a.altitude >= o && y("altitude", `must be below the top of the atmosphere, ${o} m above the ground`, a.altitude), a;
}
function ll(e, t) {
	Array.isArray(t) && t.length === 3 || y(e, "must be an array of 3 numbers", t);
	for (let [n, r] of t.entries()) H(`${e}[${n}]`, r);
	return [
		t[0],
		t[1],
		t[2]
	];
}
function H(e, t) {
	typeof t == "number" && Number.isFinite(t) || y(e, "must be a finite number", t);
}
function y(e, t, n) {
	let r = Array.isArray(n) ? `[${n.join(", ")}]` : String(n);
	throw RangeError(`${B}: ${e} ${t}${n === void 0 ? "" : `, got ${r}`}.`);
}
function ul(e) {
	return {
		...e,
		rayleighScattering: [...e.rayleighScattering],
		mieScattering: [...e.mieScattering],
		mieAbsorption: [...e.mieAbsorption],
		ozoneAbsorption: [...e.ozoneAbsorption],
		groundAlbedo: [...e.groundAlbedo]
	};
}
function dl(e, t) {
	return e[0] === t[0] && e[1] === t[1] && e[2] === t[2];
}
// realistic-ocean/raymarched-cloud-layer/passes/curl-noise.wgsl
var eu = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(eu), e), tu = /* @__PURE__ */ eu({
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
nu = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(nu), e), ru = /* @__PURE__ */ nu({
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
x = {
	tables: 17,
	shapes: 4096,
	nodes: 65536,
	encodedSlots: 1048576,
	expandedValues: 1048576,
	expandedStringUnits: 8388608,
	depth: 128
}, iu = "VGPU-WGSL-PACKED-METADATA-INVALID", au = "Rebuild with compatible @vgpu/wgsl loader assets.";
function G(e) {
	return Object.assign(/* @__PURE__ */ Error(`Invalid packed WGSL metadata: ${e}. ${au}`), {
		code: iu,
		fix: au
	});
}
var ou = "Rebuild with compatible @vgpu/wgsl loader assets.";
function e(e, t = []) {
	try {
		let n = K(t, "table", x.tables - 1), r = new cu();
		r.addSlots(n.length);
		let i = n.map((e) => lu(e, !1, n.length, r));
		for (let e of i) du(e, []);
		let a = lu(e, !0, i.length, r);
		return du(a, i.map((e) => e.rootCost)), nd(a.root, a, i);
	} catch (e) {
		throw sd(e) ? e : G("table");
	}
}
var cu = class {
	#e = 0;
	#t = 0;
	#n = 0;
	#r = 0;
	addShapes(e) {
		this.#e = rd(this.#e, e, x.shapes);
	}
	addNodes(e) {
		this.#t = rd(this.#t, e, x.nodes);
	}
	addSlots(e) {
		this.#n = rd(this.#n, e, x.encodedSlots);
	}
	addStrings(e) {
		this.#r = rd(this.#r, e, x.expandedStringUnits);
	}
};
function lu(e, t, n, r) {
	let i = K(e, "table", x.encodedSlots, [4]);
	if (r.addSlots(i.length), i[0] !== 1) throw G("version");
	let a = K(i[1], "shape", x.shapes);
	r.addShapes(a.length), r.addSlots(a.length);
	let o = a.map((e) => function(e, t) {
		let n = K(e, "shape", x.encodedSlots);
		t.addSlots(n.length);
		let r = [], i = /* @__PURE__ */ new Set(), a = -1, o = !1;
		for (let e of n) {
			if (typeof e != "string" || i.has(e)) throw G("shape");
			let n = od(e);
			if (n === void 0) o = !0;
			else {
				if (o || n <= a) throw G("shape");
				a = n;
			}
			i.add(e), t.addStrings(e.length), r.push(e);
		}
		return r;
	}(e, r)), s = K(i[2], "node", x.nodes);
	r.addNodes(s.length), r.addSlots(s.length);
	let c = [];
	return s.forEach((e, i) => {
		c.push(function(e, t, n, r, i, a) {
			let o = K(e, "node", x.encodedSlots);
			if (a.addSlots(o.length), o.length === 0) throw G("node");
			let s = o[0];
			if (s !== -1 && (!ad(s) || s >= n.length) || s !== -1 && o.length - 1 !== n[s].length) throw G("node");
			return {
				shape: s,
				cells: o.slice(1).map((e) => uu(e, t, r, i, a))
			};
		}(e, i, o, t, n, r));
	}), {
		shapes: o,
		nodes: c,
		root: uu(i[3], c.length, t, n, r)
	};
}
function uu(e, t, n, r, i) {
	if (e === null || typeof e == "boolean" || typeof e == "string" || typeof e == "number" && Number.isFinite(e) && !Object.is(e, -0)) return typeof e == "string" && i.addStrings(e.length), {
		kind: "scalar",
		value: e
	};
	if (!Array.isArray(e)) throw G("value");
	let a = K(e, "reference", x.encodedSlots, [1, 2]);
	if (i.addSlots(a.length), a.length === 1) {
		let e = a[0];
		if (!ad(e) || e >= t) throw G("reference");
		return {
			kind: "local",
			node: e
		};
	}
	if (a.length === 2 && a[0] === -1) {
		let e = a[1];
		if (!n || !ad(e) || e >= r) throw G("reference");
		return {
			kind: "external",
			block: e
		};
	}
	throw G("reference");
}
function du(e, t) {
	let n = [];
	e.nodes.forEach((r) => {
		let i = 1, a = r.shape === -1 ? 0 : e.shapes[r.shape].reduce((e, t) => id(e, t.length, x.expandedStringUnits), 0), o = 1;
		for (let e of r.cells) {
			let r = ed(e, n, t);
			i = id(i, r.values, x.expandedValues), a = id(a, r.strings, x.expandedStringUnits), o = Math.max(o, r.depth + 1);
		}
		let s = {
			values: i,
			strings: a,
			depth: o
		};
		td(s), n.push(s);
	});
	let r = ed(e.root, n, t);
	td(r), e.rootCost = r;
}
function ed(e, t, n) {
	return e.kind === "scalar" ? {
		values: 1,
		strings: typeof e.value == "string" ? e.value.length : 0,
		depth: 0
	} : e.kind === "local" ? t[e.node] : n[e.block];
}
function td(e) {
	if (e.values > x.expandedValues || e.strings > x.expandedStringUnits || e.depth > x.depth) throw G("limit");
}
function nd(e, t, n) {
	if (e.kind === "scalar") return e.value;
	if (e.kind === "external") {
		let t = n[e.block];
		return nd(t.root, t, n);
	}
	let r = t.nodes[e.node];
	if (r.shape === -1) return r.cells.map((e) => nd(e, t, n));
	let i = {};
	return t.shapes[r.shape].forEach((e, a) => {
		Object.defineProperty(i, e, {
			value: nd(r.cells[a], t, n),
			enumerable: !0,
			writable: !0,
			configurable: !0
		});
	}), i;
}
function K(e, t, n, r) {
	try {
		if (!Array.isArray(e) || Object.getPrototypeOf(e) !== Array.prototype) throw G(t);
		let i = Object.getOwnPropertyDescriptor(e, "length");
		if (i === void 0 || !("value" in i) || !Number.isSafeInteger(i.value) || i.value < 0) throw G(t);
		let a = i.value;
		if (r !== void 0 && !r.includes(a)) throw G(t);
		if (a > n) throw G("limit");
		if (Reflect.ownKeys(e).length !== a + 1) throw G(t);
		let o = [];
		for (let n = 0; n < a; n++) {
			let r = Object.getOwnPropertyDescriptor(e, String(n));
			if (r === void 0 || !("value" in r) || !r.enumerable) throw G(t);
			o.push(r.value);
		}
		return o;
	} catch (e) {
		throw sd(e) ? e : G(t);
	}
}
function rd(e, t, n) {
	if (e > n - t) throw G("limit");
	return e + t;
}
function id(e, t, n) {
	return e > n - t ? n + 1 : e + t;
}
function ad(e) {
	return typeof e == "number" && Number.isSafeInteger(e) && e >= 0 && !Object.is(e, -0);
}
function od(e) {
	let t = Number(e);
	return Number.isInteger(t) && t >= 0 && t < 0xffffffff && String(t) === e ? t : void 0;
}
function sd(e) {
	return e instanceof Error && e.code === "VGPU-WGSL-PACKED-METADATA-INVALID" && e.fix === ou && e.message.startsWith("Invalid packed WGSL metadata: ") && e.message.endsWith(`. ${ou}`);
}
// node_modules/@vgpu/wgsl/src/metadata.wgsl?__vgpu_packed_v1=WzEsW1sibmFtZSIsIm1hbmdsZWROYW1lIiwic3RhZ2UiLCJiaW5kaW5ncyIsInNhbXBsaW5nUGFpcnMiXSxbImdyb3VwIiwiYmluZGluZyJdLFsidGV4dHVyZSIsInNhbXBsZXIiLCJtb2RlIl1dLFtbMSwwLDBdLFsxLDAsMV0sWzEsMCwyXSxbMSwwLDNdLFsxLDAsNF0sWzEsMCw1XSxbMSwwLDZdLFsxLDAsN10sWzEsMCw4XSxbMSwwLDldLFsxLDAsMTBdLFstMSxbMF0sWzFdLFsyXSxbM10sWzRdLFs1XSxbNl0sWzddLFs4XSxbOV0sWzEwXV0sWzIsWzldLFsxMF0sImZpbHRlcmluZyJdLFsyLFs4XSxbMTBdLCJmaWx0ZXJpbmciXSxbMixbNV0sWzddLCJmaWx0ZXJpbmciXSxbMixbM10sWzddLCJmaWx0ZXJpbmciXSxbMixbNl0sWzddLCJmaWx0ZXJpbmciXSxbMixbNF0sWzddLCJmaWx0ZXJpbmciXSxbLTEsWzEyXSxbMTNdLFsxNF0sWzE1XSxbMTZdLFsxN11dLFswLCJmc19tYWluIiwiZnNfbWFpbiIsImZyYWdtZW50IixbMTFdLFsxOF1dLFstMSxbMTldXV0sWzIwXV0
var t = [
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
n = [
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
dd = [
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
ef = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(ef), e), tf = /* @__PURE__ */ ef({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\raymarched-cloud-layer\\passes\\march.wgsl\n// Entry shader of the march pass (fullscreen effect into the view target, rgba16float, cleared to\n// (0, 0, 0, 1)). Every texel is marched every frame: premultiplied in-scattered radiance in rgb,\n// transmittance of the cloud layer in a. Extracted from apps/docs/registry/examples/atmosphere/clouds-march.wgsl\n// with the example's temporal lattice, jitter, scene clip and aerial table left out (contract\n// section 1). No depth texture is read.\n     \n        \n\n@group(0) @binding(0) var<uniform> layer: _vgsl_832ad506__RaymarchedCloudLayerLayer;\n@group(0) @binding(1) var<uniform> ray: _vgsl_832ad506__RaymarchedCloudLayerRay;\n@group(0) @binding(2) var<uniform> sky: _vgsl_1d0ab8be__SkyViewLut;\n@group(0) @binding(3) var shapeNoise: texture_3d<f32>;\n@group(0) @binding(4) var detailNoise: texture_3d<f32>;\n@group(0) @binding(5) var weatherMap: texture_2d<f32>;\n@group(0) @binding(6) var curlNoise: texture_2d<f32>;\n@group(0) @binding(7) var noiseSampler: sampler;\n@group(0) @binding(8) var transmittance: texture_2d<f32>;\n@group(0) @binding(9) var skyView: texture_2d<f32>;\n@group(0) @binding(10) var skySampler: sampler;\n\n@fragment\nfn fs_main(@builtin(position) fragCoord: vec4f) -> @location(0) vec4f {\n  let texel = vec2i(fragCoord.xy);\n  // The texel's centre: row 0 at the top, NDC y up.\n  let uv = (vec2f(texel) + 0.5) / ray.size;\n  let dir = normalize(ray.rayForward + (uv.x * 2.0 - 1.0) * ray.rayRight + (1.0 - uv.y * 2.0) * ray.rayUp);\n  return _vgsl_832ad506__raymarchedCloudLayerMarch(\n    layer, sky, shapeNoise, detailNoise, weatherMap, curlNoise, noiseSampler,\n    transmittance, skyView, skySampler, ray.origin, dir, _vgsl_832ad506__raymarchedCloudLayerNoise(texel),\n  );\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\sky-view-lut\\sky-view-lut.wgsl\n// Physically based clear sky: S. Hillaire, \"A Scalable and Production Ready Sky and Atmosphere\n// Rendering Technique\", EGSR 2020. Extracted from apps/docs/registry/examples/atmosphere/ (MIT), reduced to\n// the transmittance, multi-scattering and sky-view tables.\n//\n// Pure module: no bindings, no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up; the observer stands at (0, observerHeight, 0). Directions are unit\n// vectors; `direction` points from the observer out into the sky and `sunDirection` towards the sun.\n// Radiance is relative to `sunIlluminance`; every output is linear.\n\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_PI: f32 = 3.14159265358979;\n// Samples of the planet-shadow test start this far (km) above the sample point.\n \n \n const _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_WIDTH: f32 = 192.0;\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_HEIGHT: f32 = 108.0;\n\n// 128 bytes, eight rows of vec3f + f32. The caller's uniform; `skyViewLutUniform(sky)` fills it.\n struct _vgsl_1d0ab8be__SkyViewLut {\n  rayleighScattering: vec3f, rayleighScaleHeight: f32,\n  mieScattering: vec3f, mieScaleHeight: f32,\n  mieAbsorption: vec3f, mieG: f32,\n  ozoneAbsorption: vec3f, ozoneCenter: f32,\n  groundAlbedo: vec3f, ozoneWidth: f32,\n  sunIlluminance: vec3f, groundRadius: f32,\n  sunDirection: vec3f, atmosphereRadius: f32,\n  // Km from the planet centre: groundRadius + altitude / 1000.\n  observerHeight: f32, sunAngularRadius: f32, _pad0: f32, _pad1: f32,\n}\n\n// Scattering and extinction coefficients (per km) at one point.\n \n// Result of one integration along a ray: in-scattered luminance, transmittance to the ray's end, and\n// the fraction of light scattered once (the ratio of the multiple-scattering series).\n \n \n \n\n// ---------------------------------------------------------------------------------------------\n// What an experience calls.\n\n// Radiance of the sky seen along unit world `direction`, without the sun disc. Below the horizon\n// only the air between the observer and the ground: cover it, or clamp direction.y to 0 first.\n fn _vgsl_1d0ab8be__skyViewLutLuminance(sky: _vgsl_1d0ab8be__SkyViewLut, skyView: texture_2d<f32>, samp: sampler, direction: vec3f) -> vec3f {\n  let hitsGround = _vgsl_1d0ab8be__skyViewLutRaySphereRadial(sky.observerHeight, direction.y, sky.groundRadius) >= 0.0;\n  let lightViewCos = _vgsl_1d0ab8be__skyViewLutHorizontalCos(direction, sky.sunDirection);\n  let uv = _vgsl_1d0ab8be__skyViewLutSkyViewUv(sky, sky.observerHeight, direction.y, lightViewCos, hitsGround);\n  return textureSampleLevel(skyView, samp, uv, 0.0).rgb;\n}\n\n// Radiance of the sun disc along `direction`: sunIlluminance * T / solidAngle inside the disc,\n// smoothed over the outer 10% of its radius, 0 outside and 0 below the horizon. Not clamped.\n \n\n// Sunlight reaching the observer, per unit area facing the sun. Fades out as the disc sets: half\n// when its centre is on the horizon, 0 once the whole disc is below it.\n \n\n// Mean sky radiance of five directions (the zenith and four 30 degrees above the horizon, every\n// 90 degrees of azimuth from the sun's): the sky irradiance on a horizontal surface over pi, without\n// the sun. Five lookups: call it per vertex or once per frame.\n \n\n// NOT physical: an artistic fade of a distant surface into the sky just above the horizon, so a sea\n// does not end in a hard line. `direction` points from the eye to the surface point (unit);\n// `halfDistance` is the distance in metres at which half of `surface` has been replaced: the sky\n// takes 1 - 2^(-distance / halfDistance) of the result. Returns `surface` unchanged when\n// `distance <= 0` or `halfDistance <= 0`. A `direction` with no horizontal part (length under 1e-6)\n// fades towards the sun's azimuth, as skyViewLutLuminance reads such a direction (+x when the sun\n// has none either). Aerial perspective is not this: see the README.\n \n\n// ---------------------------------------------------------------------------------------------\n// What the passes use.\n\n// Cosine between the horizontal parts of `a` and `b`; 1 when either has (almost) none.\n fn _vgsl_1d0ab8be__skyViewLutHorizontalCos(a: vec3f, b: vec3f) -> f32 {\n  let ha = vec2f(a.x, a.z);\n  let hb = vec2f(b.x, b.z);\n  let la = dot(ha, ha);\n  let lb = dot(hb, hb);\n  if (la < 1e-12 || lb < 1e-12) { return 1.0; }\n  return clamp(dot(ha, hb) / sqrt(la * lb), -1.0, 1.0);\n}\n\n// Nearest non-negative distance along unit `dir` from `origin` to the sphere of `radius` centred at\n// the origin, or -1 when the ray misses it. Written to keep its digits in f32: c = (r - R)(r + R)\n// instead of r^2 - R^2 (both about 4e7 here), and the near root as c / q instead of -b - sqrt(...).\n fn _vgsl_1d0ab8be__skyViewLutRaySphere(origin: vec3f, dir: vec3f, radius: f32) -> f32 {\n  let r = length(origin);\n  let b = dot(dir, origin);\n  let c = (r - radius) * (r + radius);\n  let delta = b * b - c;\n  if (delta < 0.0) { return -1.0; }\n  let root = sqrt(delta);\n  let q = -(b + select(-root, root, b >= 0.0));\n  if (q == 0.0) { return 0.0; }\n  let sol0 = q;\n  let sol1 = c / q;\n  if (sol0 < 0.0 && sol1 < 0.0) { return -1.0; }\n  if (sol0 < 0.0) { return max(0.0, sol1); }\n  if (sol1 < 0.0) { return max(0.0, sol0); }\n  return max(0.0, min(sol0, sol1));\n}\n\n// The same distance for a ray from a point at radius `r` km on the y axis (the observer), with\n// `cosZenith` = dir.y. `r` is passed instead of taken as length(origin): near the planet's radius,\n// length(vec3f(0, r, 0)) can come back one f32 step (0.49 m) off at about a quarter of heights, which\n// moves a ground hit seen from a few metres up by 15 to 35%.\n fn _vgsl_1d0ab8be__skyViewLutRaySphereRadial(r: f32, cosZenith: f32, radius: f32) -> f32 {\n  let b = r * cosZenith;\n  let c = (r - radius) * (r + radius);\n  let delta = b * b - c;\n  if (delta < 0.0) { return -1.0; }\n  let root = sqrt(delta);\n  let q = -(b + select(-root, root, b >= 0.0));\n  if (q == 0.0) { return 0.0; }\n  let sol0 = q;\n  let sol1 = c / q;\n  if (sol0 < 0.0 && sol1 < 0.0) { return -1.0; }\n  if (sol0 < 0.0) { return max(0.0, sol1); }\n  if (sol1 < 0.0) { return max(0.0, sol0); }\n  return max(0.0, min(sol0, sol1));\n}\n\n \n\n// cosTheta = dot(dir, sunDir): 1 looking straight at the sun.\n \n\n// Cornette-Shanks; forward scattering peaks at cosTheta = 1.\n \n\n// Unit coordinate in [0, 1] to a coordinate that lands on the first and last texel centres.\n fn _vgsl_1d0ab8be__skyViewLutToSubUv(u: f32, resolution: f32) -> f32 { return (u + 0.5 / resolution) * (resolution / (resolution + 1.0)); }\n \n\n// Bruneton's parametrisation: u = distance to the top boundary, v = height. Used as is (no\n// half-texel correction); u = 1 is the ray that grazes the ground.\n fn _vgsl_1d0ab8be__skyViewLutTransmittanceUv(sky: _vgsl_1d0ab8be__SkyViewLut, viewHeight: f32, viewZenithCos: f32) -> vec2f {\n  let rg = sky.groundRadius;\n  let rt = sky.atmosphereRadius;\n  let h = sqrt(max(0.0, (rt - rg) * (rt + rg)));\n  let rho = sqrt(max(0.0, (viewHeight - rg) * (viewHeight + rg)));\n  let discriminant = viewHeight * viewHeight * (viewZenithCos * viewZenithCos - 1.0) + rt * rt;\n  let d = max(0.0, -viewHeight * viewZenithCos + sqrt(max(0.0, discriminant)));\n  let dMin = rt - viewHeight;\n  let dMax = rho + h;\n  return vec2f((d - dMin) / (dMax - dMin), rho / h);\n}\n\n// Inverse of skyViewLutTransmittanceUv, for the texel at `uv`.\n \n\n// Transmittance from height `viewHeight` (km from the centre) to the top of the atmosphere along\n// the direction with zenith cosine `viewZenithCos`. Below the horizon it clamps to the grazing ray.\n fn _vgsl_1d0ab8be__skyViewLutTransmittance(sky: _vgsl_1d0ab8be__SkyViewLut, transmittance: texture_2d<f32>, samp: sampler, viewHeight: f32, viewZenithCos: f32) -> vec3f {\n  return textureSampleLevel(transmittance, samp, _vgsl_1d0ab8be__skyViewLutTransmittanceUv(sky, viewHeight, viewZenithCos), 0.0).rgb;\n}\n\n// Psi(r, muS): multiple-scattering luminance for a unit sun. The published mapping (saturate then\n// sub-uv), which is not the exact inverse of the table's texel mapping; kept on purpose.\n \n\n// Sky-view table lookup: latitude folded at the horizon (v = 0.5) so the horizon keeps most texels;\n// u = 0 towards the sun's azimuth, u = 1 away from it.\n fn _vgsl_1d0ab8be__skyViewLutSkyViewUv(sky: _vgsl_1d0ab8be__SkyViewLut, viewHeight: f32, viewZenithCos: f32, lightViewCos: f32, hitsGround: bool) -> vec2f {\n  let rg = sky.groundRadius;\n  let vHorizon = sqrt(max(0.0, (viewHeight - rg) * (viewHeight + rg)));\n  let beta = acos(clamp(vHorizon / viewHeight, -1.0, 1.0));\n  let zenithHorizon = _vgsl_1d0ab8be__SKY_VIEW_LUT_PI - beta;\n  let viewZenith = acos(clamp(viewZenithCos, -1.0, 1.0));\n  var v = 0.0;\n  if (!hitsGround) {\n    v = 0.5 * (1.0 - sqrt(saturate(1.0 - viewZenith / zenithHorizon)));\n  } else {\n    v = 0.5 + 0.5 * sqrt(saturate((viewZenith - zenithHorizon) / beta));\n  }\n  let u = sqrt(saturate(0.5 - 0.5 * lightViewCos));\n  return vec2f(_vgsl_1d0ab8be__skyViewLutToSubUv(u, _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_WIDTH), _vgsl_1d0ab8be__skyViewLutToSubUv(v, _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_HEIGHT));\n}\n\n// Inverse of skyViewLutSkyViewUv, for the texel at `uv`.\n \n\n// One pass of Hillaire's integrator along the ray from `origin` (km) in unit `dir` to the nearest of\n// the ground and the top of the atmosphere. `phases`: Rayleigh + Mie phases, else isotropic.\n// `ground`: add the sunlit ground where the ray ends on it. `multi`: add the multi-scatter term read\n// from `multiScatter` (any texture may be passed when false). Scales with sky.sunIlluminance.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\raymarched-cloud-layer\\raymarched-cloud-layer.wgsl\n// Volumetric cumulus/stratus clouds between 1.6 and 4.2 km, lit by sky-view-lut's sun and sky.\n// A. Schneider and N. Vos, \"The Real-Time Volumetric Cloudscapes of Horizon: Zero Dawn\" (SIGGRAPH\n// 2015) for the noise, weather, height gradient, coverage remap and erosion; M. Wrenninge, \"Oz: The\n// Great and Volumetric\" (SIGGRAPH 2013) for the multiple-scattering octaves; S. Hillaire (SIGGRAPH\n// 2016) section 5.6.3 for the energy-conserving step. Extracted from apps/docs/registry/examples/atmosphere/\n// (MIT): noise-common.wgsl, clouds-common.wgsl and clouds-march.wgsl, renamed with the prefix.\n//\n// Pure module: no resources and no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up. Directions are unit vectors; `dir` points from the eye outwards and\n// `sunDirection` towards the sun. Radiance is relative to the sky's sunIlluminance, linear.\n \n     \n  \n\n// 64 bytes; same field order as the example's `Clouds`, with `shadows` and `pad1` replaced by\n// `offsetX` and `offsetZ` (the camera's horizontal position, km, a lookup offset). Km.\n struct _vgsl_832ad506__RaymarchedCloudLayerLayer {\n  bottom: f32, top: f32, coverage: f32, density: f32,\n  shapeScale: f32, detailScale: f32, weatherScale: f32, wind: f32,\n  detailStrength: f32, groundRadius: f32, curlStrength: f32, detailLodDistance: f32,\n  typeBias: f32, seed: f32, offsetX: f32, offsetZ: f32,\n}\n\n// 80 bytes; the march pass's uniform. origin in km, planet-centric; size of the view target.\n struct _vgsl_832ad506__RaymarchedCloudLayerRay {\n  origin: vec3f, _pad0: f32,\n  rayForward: vec3f, _pad1: f32,\n  rayRight: vec3f, _pad2: f32,\n  rayUp: vec3f, _pad3: f32,\n  size: vec2f, _pad4: vec2f,\n}\n\n// Entry/exit of the cloud shell along a ray (km). `valid` is false when the ray misses the shell\n// or hits the planet; `end` is already capped at start + 70 km.\n struct _vgsl_832ad506__RaymarchedCloudLayerRange { start: f32, end: f32, valid: bool }\n\n// Step budget from horizon to zenith rays (the example's fast mode, never doubled here).\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MARCH_STEPS: f32 = 160.0;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MIN_MARCH_STEPS: f32 = 80.0;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MAX_MARCH_STEPS: i32 = 320;\n// Densities below this are treated as the cloud surface and marched with half steps.\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_EDGE_DENSITY: f32 = 0.12;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_LIGHT_STEPS: i32 = 6;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MAX_MARCH_DISTANCE: f32 = 70.0;\n// Extinction per unit density, 1/km (cumulus, ~0.03/m).\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_EXTINCTION: f32 = 32.0;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_ALBEDO: f32 = 0.97;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_FORWARD_G: f32 = 0.75;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_BACK_G: f32 = -0.3;\n// Multiple-scattering octaves (Wrenninge): per-octave scattering, extinction and phase-eccentricity\n// multipliers. Scattering 0.5: thick bases darken with the column above them.\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_OCTAVES: i32 = 6;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_SCATTER: f32 = 0.5;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_EXTINCTION: f32 = 0.5;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_PHASE: f32 = 0.5;\n// Mean of the detail fbm over the noise volume (measured 0.494): what the erosion applies where its\n// pattern has faded out.\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_DETAIL_FBM_MEAN: f32 = 0.5;\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_PI: f32 = 3.14159265358979;\n// Samples of the planet-shadow test start this far (km) above the sample point.\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_PLANET_RADIUS_OFFSET: f32 = 0.01;\n// Largest finite half float.\nconst _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_HALF_MAX: f32 = 65504.0;\n\n// ---------------------------------------------------------------------------------------------\n// What a caller uses.\n\n// The cloud texel for a full-resolution pixel: uv = fragCoord.xy / outputSize, with the item's\n// linear clamp sampler (bilinear upsample).\n \n\n// What is behind the clouds (the sky, the sun disc) seen through them: rgb is premultiplied.\n \n\n// Factor for a sun disc behind the clouds: 0 where the march stopped at its 1% transmittance cut-off,\n// so the disc (about 14000 times sunIlluminance) cannot show through thick cloud.\n \n\n// ---------------------------------------------------------------------------------------------\n// Tileable 3D noise for the cloud textures. Every function wraps its lattice at `period`, so a\n// texture filled over [0, 1) with an integer frequency repeats seamlessly.\n\n \n\n \n\n// Tileable gradient noise in roughly [-1, 1].\n \n\n// Tileable cellular noise: distance to the nearest feature point, in [0, ~1].\n \n\n \n\n fn _vgsl_832ad506__raymarchedCloudLayerRemap(value: f32, low: f32, high: f32, newLow: f32, newHigh: f32) -> f32 {\n  return newLow + (value - low) / (high - low) * (newHigh - newLow);\n}\n\n// ---------------------------------------------------------------------------------------------\n// Weather and density.\n\n fn _vgsl_832ad506__raymarchedCloudLayerHeightFraction(layer: _vgsl_832ad506__RaymarchedCloudLayerLayer, altitude: f32) -> f32 {\n  return saturate((altitude - layer.bottom) / (layer.top - layer.bottom));\n}\n\n// Weather texel at tangent-plane `xz` (km, the offset already added). The seed walks the tileable\n// map; the wind moves the lookup towards +x/+z, so the field drifts towards -x/-z.\n fn _vgsl_832ad506__raymarchedCloudLayerWeather(weather: texture_2d<f32>, samp: sampler, layer: _vgsl_832ad506__RaymarchedCloudLayerLayer, xz: vec2f) -> vec4f {\n  let seedOffset = vec2f(0.31 + fract(layer.seed * 0.173), 0.62 + fract(layer.seed * 0.377));\n  return textureSampleLevel(weather, samp, xz / layer.weatherScale + seedOffset + vec2f(layer.wind * 0.004, layer.wind * 0.001), 0.0);\n}\n\n// Cumulus grows tall, stratus stays flat; both vanish at the layer bounds. A long taper raises the\n// iso-surface threshold with height, so the 3D noise decides where each column's top sits.\n fn _vgsl_832ad506__raymarchedCloudLayerHeightGradient(hf: f32, cloudType: f32) -> f32 {\n  let stratus = smoothstep(0.0, 0.08, hf) * (1.0 - smoothstep(0.2, 0.42, hf));\n  let cumulus = smoothstep(0.0, 0.1, hf) * (1.0 - smoothstep(0.45, 1.0, hf));\n  return mix(stratus, cumulus, cloudType);\n}\n\n// Cloud density in [0, layer.density]. `position` is planet-centric (km); its xz plus the layer's\n// offset is the tangent-plane coordinate. `cheap` skips the erosion detail (light marches).\n// `viewDistance` from the camera drives the detail LOD rings (coarse to 4x, curl to 2x, fine to 1x\n// detailLodDistance); past a ring the erosion continues at its mean.\n fn _vgsl_832ad506__raymarchedCloudLayerDensity(\n  layer: _vgsl_832ad506__RaymarchedCloudLayerLayer, shape: texture_3d<f32>, detail: texture_3d<f32>, weather: texture_2d<f32>,\n  curl: texture_2d<f32>, noiseSampler: sampler,\n  position: vec3f, altitude: f32, viewDistance: f32, cheap: bool,\n) -> f32 {\n  let rawHf = _vgsl_832ad506__raymarchedCloudLayerHeightFraction(layer, altitude);\n  if (rawHf <= 0.0 || rawHf >= 1.0) { return 0.0; }\n  let xz = position.xz + vec2f(layer.offsetX, layer.offsetZ);\n  let w = _vgsl_832ad506__raymarchedCloudLayerWeather(weather, noiseSampler, layer, xz);\n  let coverage = saturate(_vgsl_832ad506__raymarchedCloudLayerRemap(w.r, 0.3, 0.75, 0.0, 1.0) * layer.coverage * 1.2);\n  if (coverage <= 0.0) { return 0.0; }\n  // The constant offset picks a pleasant patch of the tiled noise around the origin.\n  let unwarped = vec3f(xz.x, altitude, xz.y) + vec3f(53.0 + layer.wind * 0.02, 0.0, 29.0);\n  // Gentle low-frequency domain warp hides the lattice of the tiled noise.\n  let warp = textureSampleLevel(shape, noiseSampler, unwarped / (layer.shapeScale * 2.7) + vec3f(0.5, 0.2, 0.8), 0.0).gba - 0.5;\n  let p = unwarped + warp * layer.shapeScale * 0.22;\n  let s = textureSampleLevel(shape, noiseSampler, p / layer.shapeScale, 0.0);\n  // Top relief: the low-frequency Worley cells decide how high each column reaches.\n  let relief = mix(0.7, 1.1, s.r * 0.5 + s.g * 0.3 + s.b * 0.2);\n  let hf = rawHf / (mix(0.7, 1.0, w.b) * relief);\n  if (hf >= 1.0) { return 0.0; }\n  let gradient = _vgsl_832ad506__raymarchedCloudLayerHeightGradient(hf, saturate(w.g + layer.typeBias));\n  if (gradient <= 0.0) { return 0.0; }\n  let lowFbm = s.g * 0.625 + s.b * 0.25 + s.a * 0.125;\n  var base = saturate(_vgsl_832ad506__raymarchedCloudLayerRemap(s.r, lowFbm - 1.0, 1.0, 0.0, 1.0)) * gradient;\n  base = saturate(_vgsl_832ad506__raymarchedCloudLayerRemap(base, 1.0 - coverage, 1.0, 0.0, 1.0));\n  // A small floor keeps the air between clouds clear instead of a faint fog.\n  base = saturate((base - 0.06) / 0.94);\n  if (base <= 0.0) { return 0.0; }\n  // Interior structure so the optical depth varies, and a sharpening that makes the surface opaque\n  // within metres. The erosion below runs on the soft base first: it needs the wide edge band.\n  let interior = mix(0.35, 1.0, lowFbm) * layer.density;\n  if (cheap) { return saturate(base * 2.2) * interior; }\n  let edge = 1.0 - smoothstep(0.3, 0.6, base);\n  let strength = edge * layer.detailStrength;\n  if (strength <= 0.0) { return saturate(base * 2.2) * interior; }\n  let coarseLod = 1.0 - smoothstep(layer.detailLodDistance * 3.0, layer.detailLodDistance * 4.0, viewDistance);\n  var detailFbm = _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_DETAIL_FBM_MEAN;\n  if (coarseLod > 0.0) {\n    let curlLod = 1.0 - smoothstep(layer.detailLodDistance * 1.5, layer.detailLodDistance * 2.0, viewDistance);\n    let fineLod = 1.0 - smoothstep(layer.detailLodDistance * 0.6, layer.detailLodDistance, viewDistance);\n    var distorted = p;\n    if (curlLod > 0.0) {\n      // Curl distortion of the lookup makes the edges wispy; it grows towards the cloud top.\n      let flow = textureSampleLevel(curl, noiseSampler, p.xz / (layer.detailScale * 5.0), 0.0).rg * 2.0 - 1.0;\n      distorted = p + vec3f(flow.x, 0.0, flow.y) * layer.curlStrength * curlLod * (0.3 + 0.7 * hf);\n    }\n    let coarse = textureSampleLevel(detail, noiseSampler, distorted / layer.detailScale, 0.0).rgb;\n    var sampled = coarse.r * 0.625 + coarse.g * 0.25 + coarse.b * 0.125;\n    if (fineLod > 0.0) {\n      let fine = textureSampleLevel(detail, noiseSampler, distorted / (layer.detailScale * 0.27) + vec3f(0.5), 0.0).rgb;\n      sampled = mix(sampled, fine.r * 0.625 + fine.g * 0.25 + fine.b * 0.125, 0.3 * fineLod);\n    }\n    detailFbm = mix(_vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_DETAIL_FBM_MEAN, sampled, coarseLod);\n  }\n  let modifier = mix(detailFbm, 1.0 - detailFbm, saturate(hf * 8.0)) * 0.45 * strength;\n  let eroded = saturate(_vgsl_832ad506__raymarchedCloudLayerRemap(base, modifier, 1.0, 0.0, 1.0));\n  return saturate(eroded * 2.2) * interior;\n}\n\n// ---------------------------------------------------------------------------------------------\n// Range along a ray.\n\n// Both intersections with a sphere at the origin: (near, far), or (-1, -1) when missed. Written as\n// the example (r^2 - R^2 in f32): about 0.3 m lost at the zenith, 14 m at the horizon.\nfn _vgsl_832ad506__raymarchedCloudLayerRaySphereBoth(origin: vec3f, dir: vec3f, radius: f32) -> vec2f {\n  let b = 2.0 * dot(dir, origin);\n  let c = dot(origin, origin) - radius * radius;\n  let delta = b * b - 4.0 * c;\n  if (delta < 0.0) { return vec2f(-1.0); }\n  let root = sqrt(delta);\n  return vec2f((-b - root) * 0.5, (-b + root) * 0.5);\n}\n\n// Entry/exit of the cloud shell for a camera below, inside or above it; invalid when the ray hits\n// the planet. `end` is capped at start + 70 km.\n fn _vgsl_832ad506__raymarchedCloudLayerRange(layer: _vgsl_832ad506__RaymarchedCloudLayerLayer, origin: vec3f, dir: vec3f) -> _vgsl_832ad506__RaymarchedCloudLayerRange {\n  if (_vgsl_1d0ab8be__skyViewLutRaySphere(origin, dir, layer.groundRadius) >= 0.0) {\n    return _vgsl_832ad506__RaymarchedCloudLayerRange(0.0, 0.0, false);\n  }\n  let viewHeight = length(origin);\n  let rBottom = layer.groundRadius + layer.bottom;\n  let rTop = layer.groundRadius + layer.top;\n  let bottom = _vgsl_832ad506__raymarchedCloudLayerRaySphereBoth(origin, dir, rBottom);\n  let top = _vgsl_832ad506__raymarchedCloudLayerRaySphereBoth(origin, dir, rTop);\n  var range = _vgsl_832ad506__RaymarchedCloudLayerRange(0.0, 0.0, false);\n  if (viewHeight < rBottom) {\n    // Below the layer: the far bottom intersection is the entry, the far top one the exit.\n    range = _vgsl_832ad506__RaymarchedCloudLayerRange(max(bottom.y, 0.0), top.y, top.y > 0.0);\n  } else if (viewHeight > rTop) {\n    // Above the layer: enter at the near top intersection, exit at the near bottom one (or the far top).\n    if (top.x < 0.0) { return _vgsl_832ad506__RaymarchedCloudLayerRange(0.0, 0.0, false); }\n    range = _vgsl_832ad506__RaymarchedCloudLayerRange(top.x, select(top.y, bottom.x, bottom.x > 0.0), true);\n  } else {\n    range = _vgsl_832ad506__RaymarchedCloudLayerRange(0.0, select(top.y, bottom.x, bottom.x > 0.0), true);\n  }\n  range.end = min(range.end, range.start + _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MAX_MARCH_DISTANCE);\n  return range;\n}\n\n// ---------------------------------------------------------------------------------------------\n// Phase, multiple scattering, light.\n\n fn _vgsl_832ad506__raymarchedCloudLayerHenyeyGreenstein(cosTheta: f32, g: f32) -> f32 {\n  let g2 = g * g;\n  return (1.0 - g2) / (4.0 * _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_PI * pow(1.0 + g2 - 2.0 * g * cosTheta, 1.5));\n}\n\nfn _vgsl_832ad506__raymarchedCloudLayerDualLobePhase(cosTheta: f32, octave: f32) -> f32 {\n  return mix(\n    _vgsl_832ad506__raymarchedCloudLayerHenyeyGreenstein(cosTheta, _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_FORWARD_G * octave),\n    _vgsl_832ad506__raymarchedCloudLayerHenyeyGreenstein(cosTheta, _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_BACK_G * octave),\n    0.3,\n  );\n}\n\n// Per-octave phase times scattering weight. Depends only on the ray/sun angle: built once per ray.\n fn _vgsl_832ad506__raymarchedCloudLayerOctavePhases(cosTheta: f32) -> array<f32, 6> {\n  var phases: array<f32, 6>;\n  var scatter = 1.0;\n  var phaseScale = 1.0;\n  for (var i = 0; i < _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_OCTAVES; i += 1) {\n    phases[i] = scatter * _vgsl_832ad506__raymarchedCloudLayerDualLobePhase(cosTheta, phaseScale);\n    scatter *= _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_SCATTER;\n    phaseScale *= _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_PHASE;\n  }\n  return phases;\n}\n\n// Sum of attenuated scattering octaves; octave k sees exp(-od / 2^k): one exp for the last octave,\n// then squaring going down.\n fn _vgsl_832ad506__raymarchedCloudLayerMultiScatter(opticalDepth: f32, phases: array<f32, 6>) -> f32 {\n  var sum = 0.0;\n  var attenuation = exp(-opticalDepth * pow(_vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_EXTINCTION, f32(_vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_OCTAVES - 1)));\n  for (var i = _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MS_OCTAVES - 1; i >= 0; i -= 1) {\n    sum += phases[i] * attenuation;\n    attenuation *= attenuation;\n  }\n  return sum;\n}\n\n// Optical depth towards the sun (already times the extinction) with doubling steps (20 m to 640 m).\n// The three nearest samples use the full, eroded density and are jittered by `noise`; the far ones\n// skip erosion and are weighted 0.75.\n fn _vgsl_832ad506__raymarchedCloudLayerLightOpticalDepth(\n  layer: _vgsl_832ad506__RaymarchedCloudLayerLayer, shape: texture_3d<f32>, detail: texture_3d<f32>, weather: texture_2d<f32>,\n  curl: texture_2d<f32>, noiseSampler: sampler,\n  position: vec3f, sunDirection: vec3f, viewDistance: f32, noise: f32,\n) -> f32 {\n  var depth = 0.0;\n  var t = 0.0;\n  var step = 0.02;\n  for (var i = 0; i < _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_LIGHT_STEPS; i += 1) {\n    let near = i < 3;\n    let sample = t + step * select(0.5, mix(0.25, 0.75, noise), near);\n    let samplePosition = position + sunDirection * sample;\n    let altitude = length(samplePosition) - layer.groundRadius;\n    depth += _vgsl_832ad506__raymarchedCloudLayerDensity(layer, shape, detail, weather, curl, noiseSampler, samplePosition, altitude, viewDistance, !near)\n      * step * select(0.75, 1.0, near);\n    t += step;\n    step *= 2.0;\n  }\n  return depth * _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_EXTINCTION;\n}\n\n// pcg2d (Jarzynski & Olano 2020).\nfn _vgsl_832ad506__raymarchedCloudLayerPcg2d(v: vec2u) -> vec2u {\n  var p = v * 1664525u + 1013904223u;\n  p.x += p.y * 1664525u;\n  p.y += p.x * 1664525u;\n  p ^= p >> vec2u(16u);\n  p.x += p.y * 1664525u;\n  p.y += p.x * 1664525u;\n  p ^= p >> vec2u(16u);\n  return p;\n}\n\n// March offset per view texel in [0, 1): white noise across texels, static over time (the example's\n// marchNoise at frame 0).\n fn _vgsl_832ad506__raymarchedCloudLayerNoise(texel: vec2i) -> f32 {\n  let spatial = f32(_vgsl_832ad506__raymarchedCloudLayerPcg2d(vec2u(texel)).x) / 4294967296.0;\n  return fract(spatial);\n}\n\n// ---------------------------------------------------------------------------------------------\n// The march.\n\n// Premultiplied in-scattered radiance (rgb) and transmittance (a) of the cloud layer along the ray\n// from `origin` (km, planet-centric) in unit `dir`; (0, 0, 0, 1) when empty. `noise` in [0, 1)\n// offsets the first sample. The sky's sun, illuminance and tables light the clouds.\n fn _vgsl_832ad506__raymarchedCloudLayerMarch(\n  layer: _vgsl_832ad506__RaymarchedCloudLayerLayer, sky: _vgsl_1d0ab8be__SkyViewLut,\n  shape: texture_3d<f32>, detail: texture_3d<f32>, weather: texture_2d<f32>, curl: texture_2d<f32>, noiseSampler: sampler,\n  transmittance: texture_2d<f32>, skyView: texture_2d<f32>, skySampler: sampler,\n  origin: vec3f, dir: vec3f, noise: f32,\n) -> vec4f {\n  let empty = vec4f(0.0, 0.0, 0.0, 1.0);\n  let range = _vgsl_832ad506__raymarchedCloudLayerRange(layer, origin, dir);\n  if (!range.valid || range.end <= range.start || layer.coverage <= 0.0) { return empty; }\n\n  let sunDirection = sky.sunDirection;\n  let groundRadius = layer.groundRadius;\n  let phases = _vgsl_832ad506__raymarchedCloudLayerOctavePhases(dot(dir, sunDirection));\n\n  // Sky ambient: the sky 60 degrees from the zenith, 90 degrees of azimuth from the sun (the\n  // example's skyViewUv(viewHeight, 0.5, 0.0)), at the sky's observer height.\n  let k = sqrt(0.75);\n  let horizontal = vec2f(sunDirection.x, sunDirection.z);\n  let horizontalSquared = dot(horizontal, horizontal);\n  var ambientDirection = vec3f(k, 0.5, 0.0);\n  if (horizontalSquared >= 1e-12) {\n    let h = horizontal / sqrt(horizontalSquared);\n    ambientDirection = vec3f(-k * h.y, 0.5, k * h.x);\n  }\n  let skyAmbient = _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, skySampler, ambientDirection);\n  let groundBounce = 0.15 * sky.sunIlluminance\n    * _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, skySampler, groundRadius, sunDirection.y)\n    * max(sunDirection.y, 0.0) / _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_PI;\n\n  // Rays near the horizon cross far more cloud than rays near the zenith: the budget follows the elevation.\n  let stepBudget = mix(_vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MARCH_STEPS, _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MIN_MARCH_STEPS, abs(dir.y));\n  let fineStep = max(0.02, (range.end - range.start) / stepBudget);\n  let coarseStep = fineStep * 2.0;\n  var t = range.start + fineStep * noise;\n  var cloudTransmittance = 1.0;\n  var luminance = vec3f(0.0);\n  var depthSum = 0.0;\n  var emptySamples = 0;\n  var coarse = false;\n  for (var i = 0; i < _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_MAX_MARCH_STEPS; i += 1) {\n    if (t >= range.end || cloudTransmittance < 0.01 || f32(i) >= stepBudget) { break; }\n    let position = origin + dir * t;\n    let altitude = length(position) - groundRadius;\n    let sampleDensity = _vgsl_832ad506__raymarchedCloudLayerDensity(layer, shape, detail, weather, curl, noiseSampler, position, altitude, t, false);\n    if (sampleDensity <= 0.0) {\n      emptySamples += 1;\n      // After a few empty fine samples switch to coarse stepping; the pull-back below restores precision.\n      coarse = emptySamples > 3;\n      t += select(fineStep, coarseStep, coarse);\n      continue;\n    }\n    if (coarse) {\n      // A coarse step hit density: back up and resample finely.\n      coarse = false;\n      emptySamples = 0;\n      t -= coarseStep - fineStep;\n      continue;\n    }\n    emptySamples = 0;\n    // Thin samples are the cloud's visible surface: halve the step there.\n    let step = select(fineStep, fineStep * 0.5, sampleDensity < _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_EDGE_DENSITY);\n    let hf = _vgsl_832ad506__raymarchedCloudLayerHeightFraction(layer, altitude);\n    let up = position / length(position);\n    let sunZenithCos = dot(up, sunDirection);\n    // Planet shadow: after sunset only clouds whose own horizon still shows the sun stay lit.\n    let earthShadow = select(1.0, 0.0, sunDirection.y < 0.06\n      && _vgsl_1d0ab8be__skyViewLutRaySphere(position + up * _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_PLANET_RADIUS_OFFSET, sunDirection, groundRadius) >= 0.0);\n    let sunTransmittance = _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, skySampler, groundRadius + altitude, sunZenithCos) * earthShadow;\n    let opticalDepth = _vgsl_832ad506__raymarchedCloudLayerLightOpticalDepth(layer, shape, detail, weather, curl, noiseSampler, position, sunDirection, t, noise);\n    let sunScatter = _vgsl_832ad506__raymarchedCloudLayerMultiScatter(opticalDepth, phases);\n    // The sky lights a sample through the cloud above it; the sun's optical depth stands in for it\n    // while the sun is high. The ground bounce stays small.\n    let skyOcclusion = exp(-opticalDepth * 0.3 * saturate(sunDirection.y * 1.5));\n    let ambient = skyAmbient * mix(0.12, 0.75, hf) * skyOcclusion + groundBounce * (1.0 - hf) * 0.1;\n    let extinction = _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_EXTINCTION * sampleDensity;\n    let scattered = _vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_ALBEDO * extinction * (sky.sunIlluminance * sunTransmittance * sunScatter + ambient);\n    let stepTransmittance = exp(-extinction * step);\n    // Energy-conserving step (Hillaire 2016, 5.6.3).\n    luminance += cloudTransmittance * (scattered - scattered * stepTransmittance) / extinction;\n    depthSum += t * cloudTransmittance * (1.0 - stepTransmittance);\n    cloudTransmittance *= stepTransmittance;\n    t += step;\n  }\n\n  let opacity = 1.0 - cloudTransmittance;\n  if (opacity <= 0.0) { return empty; }\n  // Aerial perspective at the transmittance-weighted mean depth: the air between the eye and the\n  // cloud dims its light by Tair and adds the sky's radiance in the share `haze` of the whole path.\n  let meanDepth = depthSum / opacity;\n  let r0 = length(origin);\n  let mu0 = dot(origin, dir) / r0;\n  let rd = sqrt(meanDepth * meanDepth + 2.0 * r0 * mu0 * meanDepth + r0 * r0);\n  let mud = (r0 * mu0 + meanDepth) / rd;\n  let totalTransmittance = _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, skySampler, r0, mu0);\n  let beyond = _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, skySampler, rd, mud);\n  let airTransmittance = clamp(totalTransmittance / max(beyond, vec3f(1e-6)), vec3f(0.0), vec3f(1.0));\n  let haze = clamp((1.0 - airTransmittance) / max(1.0 - totalTransmittance, vec3f(1e-4)), vec3f(0.0), vec3f(1.0));\n  let raised = vec3f(dir.x, max(dir.y, 0.0), dir.z);\n  let skyDirection = raised / max(length(raised), 1e-6);\n  let skyRadiance = _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, skySampler, skyDirection);\n  let color = luminance * airTransmittance + skyRadiance * haze * opacity;\n  return vec4f(min(color, vec3f(_vgsl_832ad506__RAYMARCHED_CLOUD_LAYER_HALF_MAX)), cloudTransmittance);\n}\n",
	reflection: /* @__PURE__ */ e([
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
		t,
		n,
		r,
		dd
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
nf = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(nf), e), rf = /* @__PURE__ */ nf({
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
af = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(af), e), of = /* @__PURE__ */ af({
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
q = "raymarched-cloud-layer", sf = "rgba8unorm", cf = ["texture_binding", "storage_binding"], J = 1024, Y = {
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
async function lf(e, t) {
	let n = e.device.limits.maxTextureDimension2D, r = ap(void 0, t), i = ip(t.size, n), { sky: a } = t, o = al(a), s = [], c = [], l = [], u = [], d = () => function(e) {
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
	}), f = O(e, {
		minFilter: "linear",
		magFilter: "linear",
		addressModeU: "repeat",
		addressModeV: "repeat",
		addressModeW: "repeat"
	}), p = O(e, {
		minFilter: "linear",
		magFilter: "linear",
		addressModeU: "clamp-to-edge",
		addressModeV: "clamp-to-edge"
	}), m, h, g, S, T, U;
	try {
		let t = X(u, k(e, {
			kind: "3d",
			usage: [...cf],
			size: [
				128,
				128,
				128
			],
			format: sf,
			label: `${q}-shape`
		})), n = X(u, k(e, {
			kind: "3d",
			usage: [...cf],
			size: [
				32,
				32,
				32
			],
			format: sf,
			label: `${q}-detail`
		})), d = X(u, k(e, {
			kind: "2d",
			usage: [...cf],
			size: [J, J],
			format: sf,
			label: `${q}-weather`
		})), p = X(u, k(e, {
			kind: "2d",
			usage: [...cf],
			size: [128, 128],
			format: sf,
			label: `${q}-curl`
		}));
		m = X(l, P(e, {
			size: uf(i, r.renderScale),
			format: "rgba16float",
			label: `${q}-view`
		})), h = X(c, M(e, rf, {
			label: `${q}-shape-noise`,
			set: { shapeNoise: t }
		})), g = X(c, M(e, ru, {
			label: `${q}-detail-noise`,
			set: { detailNoise: n }
		})), S = X(c, M(e, of, {
			label: `${q}-weather-map`,
			set: { weatherMap: d }
		})), T = X(c, M(e, tu, {
			label: `${q}-curl-noise`,
			set: { curlNoise: p }
		})), U = X(s, A(e, tf, {
			label: `${q}-march`,
			set: {
				layer: df(r, 0, 0, 0, o.groundRadius),
				ray: ep({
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
			S.compile(),
			T.compile(),
			U.compile(m)
		]);
	} catch (e) {
		try {
			d();
		} catch {}
		throw e;
	}
	let V = /* @__PURE__ */ new WeakSet(), W = !1, _ = !1;
	function C(e) {
		if (_) throw Error(`${q}: ${e} called after dispose().`);
	}
	return {
		encode(e, t) {
			if (C("encode"), V.has(e)) throw Error(`${q}: encode called twice in one frame.`);
			{
				let { time: e, camera: n } = t;
				typeof e == "number" && Number.isFinite(e) || Z("time", "a finite number", e), op("camera.position", n.position), op("camera.rayForward", n.rayForward), op("camera.rayRight", n.rayRight), op("camera.rayUp", n.rayUp);
				let [r, i, a] = n.rayForward;
				r === 0 && i === 0 && a === 0 && Z("camera.rayForward", "not the zero vector", n.rayForward);
			}
			let { time: n, camera: i } = t, o = al(a);
			V.add(e), W ||= (e.computePass({ label: `${q}-shape-noise` }, (e) => {
				e.dispatch(h, 32, 32, 32);
			}), e.computePass({ label: `${q}-detail-noise` }, (e) => {
				e.dispatch(g, 8, 8, 8);
			}), e.computePass({ label: `${q}-weather-map` }, (e) => {
				e.dispatch(S, J / 8, J / 8, 1);
			}), e.computePass({ label: `${q}-curl-noise` }, (e) => {
				e.dispatch(T, 16, 16, 1);
			}), !0), U.set({
				sky: o,
				layer: df(r, n, i.position[0], i.position[2], o.groundRadius),
				ray: ep(i, o.groundRadius, m.size)
			}), e.pass({
				target: m,
				clear: [
					0,
					0,
					0,
					1
				]
			}, U);
		},
		set(e) {
			C("set");
			let { coverage: t, detail: n, type: i, seed: a } = e;
			r = ap(r, {
				coverage: t,
				detail: n,
				type: i,
				seed: a
			});
		},
		resize(e, t) {
			C("resize");
			let i = ip(e, n), a = t === void 0 ? r.renderScale : rp(t);
			m.resize(uf(i, a)), r = {
				...r,
				renderScale: a
			};
		},
		dispose() {
			_ || (_ = !0, d());
		},
		view: m,
		sampler: p
	};
}
function X(e, t) {
	return e.push(t), t;
}
function uf(e, t) {
	return [Math.max(1, Math.round(e[0] / t)), Math.max(1, Math.round(e[1] / t))];
}
function df(e, t, n, r, i) {
	return {
		bottom: Y.bottom,
		top: Y.top,
		coverage: e.coverage,
		density: Y.density,
		shapeScale: Y.shapeScale,
		detailScale: Y.detailScale,
		weatherScale: Y.weatherScale,
		wind: Y.windSpeed * t,
		detailStrength: Y.detailStrength * e.detail,
		groundRadius: i,
		curlStrength: Y.curlStrength * e.detail,
		detailLodDistance: Y.detailLodDistance,
		typeBias: Y.typeBias * e.type,
		seed: e.seed,
		offsetX: n / 1e3,
		offsetZ: r / 1e3
	};
}
function ep(e, t, n) {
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
function Z(e, t, n) {
	throw RangeError(`${q}: ${e} must be ${t}, received ${tp(n)}.`);
}
function tp(e) {
	return typeof e == "string" ? JSON.stringify(e) : Array.isArray(e) ? `[${e.map(tp).join(", ")}]` : String(e);
}
function np(e, t, n, r) {
	return (typeof t != "number" || !Number.isFinite(t) || t < n || t > r) && Z(e, `a finite number from ${n} to ${r}`, t), t;
}
function rp(e) {
	return (typeof e != "number" || !Number.isInteger(e) || e < 1 || e > 4) && Z("renderScale", "an integer from 1 to 4", e), e;
}
function ip(e, t) {
	return Array.isArray(e) && e.length === 2 && e.every((e) => typeof e == "number" && Number.isInteger(e) && e >= 1 && e <= t) || Z("size", `two integers from 1 to ${t}`, e), [e[0], e[1]];
}
function ap(e, t) {
	let n = t.coverage ?? e?.coverage ?? .45, r = t.detail ?? e?.detail ?? 1, i = t.type ?? e?.type ?? 0, a = t.seed ?? e?.seed ?? 0, o = t.renderScale ?? e?.renderScale ?? 2;
	return np("coverage", n, 0, 1), np("detail", r, 0, 2), np("type", i, -1, 1), typeof a == "number" && Number.isFinite(a) || Z("seed", "a finite number", a), rp(o), {
		coverage: n,
		detail: r,
		type: i,
		seed: a,
		renderScale: o
	};
}
function op(e, t) {
	Array.isArray(t) && t.length === 3 && t.every((e) => typeof e == "number" && Number.isFinite(e)) || Z(e, "three finite numbers", t);
}
// node_modules/@vgpu/wgsl/src/metadata.wgsl?__vgpu_packed_v1=WzEsW1sibmFtZSIsIm1hbmdsZWROYW1lIiwic3RhZ2UiLCJiaW5kaW5ncyIsInNhbXBsaW5nUGFpcnMiLCJpbnB1dHMiXSxbImdyb3VwIiwiYmluZGluZyJdLFsidGV4dHVyZSIsInNhbXBsZXIiLCJtb2RlIl0sWyJuYW1lIiwibWFuZ2xlZE5hbWUiLCJzdGFnZSIsImJpbmRpbmdzIiwic2FtcGxpbmdQYWlycyJdXSxbWzEsMCwwXSxbMSwwLDFdLFsxLDAsMl0sWzEsMCwzXSxbMSwwLDRdLFstMSxbMF0sWzFdLFsyXSxbM10sWzRdXSxbMixbMl0sWzRdLCJmaWx0ZXJpbmciXSxbMixbM10sWzRdLCJmaWx0ZXJpbmciXSxbLTEsWzZdLFs3XV0sWy0xXSxbMCwidnNfbWFpbiIsInZzX21haW4iLCJ2ZXJ0ZXgiLFs1XSxbOF0sWzldXSxbMSwwLDVdLFsxLDAsNl0sWy0xLFswXSxbMV0sWzJdLFszXSxbNF0sWzExXSxbMTJdXSxbMixbMTFdLFsxMl0sImZpbHRlcmluZyJdLFstMSxbN10sWzE0XSxbNl1dLFszLCJmc19tYWluIiwiZnNfbWFpbiIsImZyYWdtZW50IixbMTNdLFsxNV1dLFstMSxbMTBdLFsxNl1dXSxbMTddXQ
var sp = [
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
cp = [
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
lp = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(lp), e), up = /* @__PURE__ */ lp({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\examples\\realistic-ocean\\passes\\sky.wgsl\n// Sky of the realistic-ocean example: one full-screen triangle into the HDR target, drawn first and\n// without depth; the water covers everything below the horizon afterwards. sky-view-lut's sky,\n// the high thin clouds at 7 km when `scene.extra.z` is 1, the sun disc, then raymarched-cloud-layer'\n// cumulus (1.6 to 4.2 km) over all of it, the disc dimmed by the cloud in front of it.\n        \n         \n       \n\n@group(0) @binding(0) var<uniform> scene: _vgsl_c0c432bf__RealisticOceanScene;\n@group(0) @binding(1) var<uniform> sky: _vgsl_1d0ab8be__SkyViewLut;\n@group(0) @binding(2) var transmittance: texture_2d<f32>;\n@group(0) @binding(3) var skyView: texture_2d<f32>;\n@group(0) @binding(4) var skySampler: sampler;\n@group(0) @binding(5) var cloudView: texture_2d<f32>;\n@group(0) @binding(6) var cloudSampler: sampler;\n\nstruct _vgsl_244f6867__VertexOut {\n  @builtin(position) clip: vec4f,\n  @location(0) ndc: vec2f,\n  @location(1) @interpolate(flat, either) exposure: f32,\n  @location(2) @interpolate(flat, either) sunLight: vec3f,\n  @location(3) @interpolate(flat, either) ambient: vec3f,\n}\n\n@vertex\nfn vs_main(@builtin(vertex_index) vi: u32) -> _vgsl_244f6867__VertexOut {\n  let ndc = vec2f(f32((vi << 1u) & 2u), f32(vi & 2u)) * 2.0 - 1.0;\n  var out: _vgsl_244f6867__VertexOut;\n  out.clip = vec4f(ndc, 0.0, 1.0);\n  out.ndc = ndc;\n  out.sunLight = _vgsl_1d0ab8be__skyViewLutSunLight(sky, transmittance, skySampler);\n  out.ambient = _vgsl_1d0ab8be__skyViewLutAmbient(sky, skyView, skySampler);\n  out.exposure = _vgsl_c0c432bf__realisticOceanExposure(scene, normalize(sky.sunDirection), out.sunLight, out.ambient);\n  return out;\n}\n\n@fragment\nfn fs_main(in: _vgsl_244f6867__VertexOut) -> @location(0) vec4f {\n  let direction = normalize(scene.rayForward + in.ndc.x * scene.rayRight + in.ndc.y * scene.rayUp);\n  let sunDirection = normalize(sky.sunDirection);\n  // Angle of one pixel: tan(half fov) over half the height, from the derivatives of the ray.\n  let pixelAngle = max(length(dpdx(direction)), length(dpdy(direction)));\n  var behind = _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, skySampler, direction);\n  var discDim = 1.0;\n  if (scene.extra.z > 0.5) {\n    behind = _vgsl_c0c432bf__realisticOceanClouds(scene, direction, pixelAngle, sunDirection, in.sunLight, in.ambient, behind);\n    discDim = 1.0 - 0.5 * _vgsl_c0c432bf__realisticOceanCloudDensity(scene, direction, pixelAngle);\n  }\n  // The cloud texel of this pixel (the full-screen triangle's ndc, y down in uv).\n  let cloud = _vgsl_832ad506__raymarchedCloudLayerSample(cloudView, cloudSampler, in.ndc * vec2f(0.5, -0.5) + 0.5);\n  // The disc is about 14 000 times the sun's illuminance: only clear sky lets it through.\n  let disc = _vgsl_1d0ab8be__skyViewLutSunDisc(sky, transmittance, skySampler, direction) * discDim * _vgsl_832ad506__raymarchedCloudLayerDiscVisibility(cloud);\n  let colour = _vgsl_832ad506__raymarchedCloudLayerOver(cloud, behind + disc);\n  return vec4f(min(colour * in.exposure, vec3f(60000.0)), 1.0);\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\examples\\realistic-ocean\\realistic-ocean.wgsl\n// Glue of the realistic-ocean example: how the five registry items are combined, and the few pieces\n// of shading they do not provide. Pure module: structs and functions only; the pass shaders in\n// `passes/` declare the bindings.\n//\n// Conventions: world y up, metres; the sea's rest level is y = 0. Directions are unit vectors.\n// `view` (microfacet-water) points from the surface to the eye; the sky's `direction` points away\n// from the eye. Colours are linear radiance relative to the sky's `sunIlluminance`.\n//\n// The sea is three fft-ocean cascades (`createFftOceanCascades`): a swell field, a field of waves\n// and a field of ripples, of incommensurate patch sizes and independent random numbers. The mesh\n// carries the first two; every pixel shades with all three, each faded out once a pixel covers\n// many of its texels (`fftOceanCascadesFadeRange`), and the slope variance of what is faded\n// out widens the glitter instead (`fftOceanCascadesLostVariance` of fft-ocean, then\n// `microfacetWaterFilteredRoughness` of microfacet-water), so the highlight widens with distance instead\n// of breaking into single pixels.\n\n        \n     \n\nconst _vgsl_c0c432bf__RO_PI: f32 = 3.141592653589793;\n\n// The per-frame uniform of the example, filled by `realistic-ocean.ts`.\n struct _vgsl_c0c432bf__RealisticOceanScene {\n  // Column-major projection * view, reversed z (near plane = 1, infinitely far = 0).\n  viewProjection: mat4x4f,\n  cameraPosition: vec3f,\n  // Seconds; drifts the clouds.\n  time: f32,\n  // Camera right * tan(horizontal half field of view).\n  rayRight: vec3f,\n  // Distance (metres) at which half of the water's light is replaced by the horizon haze.\n  hazeDistance: f32,\n  // Camera up * tan(vertical half field of view).\n  rayUp: vec3f,\n  // Base glitter roughness (perceptual, microfacet-water's), for the ripples no cascade carries.\n  roughness: f32,\n  rayForward: vec3f,\n  // Exposure at an illuminance of 1.\n  exposure: f32,\n  // Per-axis slope variance of each cascade (`fftOceanCascadesSlopeVariance` of the sea), for the lost roughness.\n  slopeVariance: vec3f,\n  // How far the exposure follows the illuminance (0 not at all, 1 fully).\n  adaptation: f32,\n  // Subsurface glow colour (linear, per unit sunlight) and its strength.\n  glow: vec4f,\n  // Colour of the bubbles under and around foam (linear, multiplies the ambient and sun), spare.\n  bubbles: vec4f,\n  // High thin clouds: cover 0..1, brightness, 1 to draw them in the visible sky too; a spare.\n  extra: vec4f,\n  // Weight of each cascade in the shading normal (1 = as simulated), and of the sideways push.\n  gain: vec4f,\n  // The micro octave: cos and sin of its rotation, its scale against the smallest field, its gain.\n  micro: vec4f,\n}\n\n// Exposure for the light of this frame: a camera exposes for the illuminance on the water,\n// E = sunLight * sin(elevation) + pi * ambient (the sky's), but only partly (E^-adaptation), as a\n// photographer leaves a sunset darker than noon.\n fn _vgsl_c0c432bf__realisticOceanExposure(scene: _vgsl_c0c432bf__RealisticOceanScene, sunDirection: vec3f, sunLight: vec3f, ambient: vec3f) -> f32 {\n  let rgb = sunLight * max(sunDirection.y, 0.0) + _vgsl_c0c432bf__RO_PI * ambient;\n  let illuminance = dot(rgb, vec3f(0.2126, 0.7152, 0.0722));\n  return scene.exposure * pow(max(illuminance, 1e-5), -scene.adaptation);\n}\n\n// --- Hash and value noise for the clouds (integer hash: identical on every GPU) ------------------\n\nfn _vgsl_c0c432bf__realisticOceanPcg2(v: vec2u) -> vec2u {\n  var q = v * 1664525u + 1013904223u;\n  q.x += q.y * 1664525u;\n  q.y += q.x * 1664525u;\n  q = q ^ (q >> vec2u(16u));\n  q.x += q.y * 1664525u;\n  q.y += q.x * 1664525u;\n  q = q ^ (q >> vec2u(16u));\n  return q;\n}\n\nfn _vgsl_c0c432bf__realisticOceanHash2(c: vec2f) -> vec2f {\n  return vec2f(_vgsl_c0c432bf__realisticOceanPcg2(bitcast<vec2u>(vec2i(c)))) * (1.0 / 4294967296.0);\n}\n\n// Value noise, 0..1.\n fn _vgsl_c0c432bf__realisticOceanNoise(p: vec2f) -> f32 {\n  let i = floor(p);\n  let f = p - i;\n  let u = f * f * (3.0 - 2.0 * f);\n  let a = _vgsl_c0c432bf__realisticOceanHash2(i).x;\n  let b = _vgsl_c0c432bf__realisticOceanHash2(i + vec2f(1.0, 0.0)).x;\n  let c = _vgsl_c0c432bf__realisticOceanHash2(i + vec2f(0.0, 1.0)).x;\n  let d = _vgsl_c0c432bf__realisticOceanHash2(i + vec2f(1.0, 1.0)).x;\n  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);\n}\n\n// --- Surface -------------------------------------------------------------------------------------\n\n \n\n// The small fields (waves, ripples, micro octave) are kept at full strength until a pixel covers\n// SMALL_FADE_START of their texels and gone at SMALL_FADE_END: a slow fade keeps the sun's\n// sparkle far out, where the glints average out over the pixel instead of being replaced early by\n// a smooth, wide highlight.\n\n\n\n// Shading normal and glitter roughness at rest position p for a pixel whose footprint on the water\n// is `area` metres (square root of its area) and `long` metres along its longer axis; `mean` is\n// sqrt(area * long). The waves are faded by `area`; the ripples, whose slopes are steepest, by\n// `mean`; both slowly (SMALL_FADE_START to SMALL_FADE_END texels). The swell is faded quickly, from\n// 2 to 6 of its texels of `mean` (its slopes are gentle), so it is drawn to about 400 m and gone by\n// 800 m from a 3 m eye, before the long axis of a grazing pixel undersamples it into streaks along\n// the horizon. Each cascade\n// is drawn with `gain_i * fade_i`, so its variance is gain_i^2 * slopeVariance_i and its weight in\n// `fftOceanCascadesLostVariance` the fade; the micro octave (the example's own, not a cascade) adds\n// its own lost part, gain^2 (1 - fade^2) times the smallest field's variance, before\n// `microfacetWaterFilteredRoughness` turns the sum into the glitter's roughness.\n \n\n// Light that enters a wave on its far side and leaves towards the eye through the thin upper part\n// (the green glow of a backlit crest). Not a paper's model: a translucency lobe in the spirit of\n// Barre-Brisebois and Bouchard (GDC 2011), taken on horizontal directions because a low sun's light\n// crosses the wave sideways: (eye looks towards the sun)^4, times how high the point is on the wave\n// (`height` metres above rest, full at `crest`), how sharp the crest is (`jacobian`) and how level\n// the eye's ray crosses it (the water it crosses is thin), times how much the face turns to the eye, fading\n// as the sun climbs (a high sun lights the body from above instead).\n \n\n// --- Sky -----------------------------------------------------------------------------------------\n\n// High thin clouds on a plane `CLOUD_HEIGHT` metres up, seen along `direction` (unit, from the eye).\n// Returns (in-scattered light, transmittance) for a sky colour `behind`: colour = behind * t + light.\nconst _vgsl_c0c432bf__CLOUD_HEIGHT: f32 = 7000.0;\n\n// `blur` is the angle (radians) one sample stands for: the pixel's for the sky, wider for a\n// reflection whose normal wobbles. Octaves finer than that footprint on the cloud plane are\n// replaced by their mean, so streaks near the horizon do not alias into single pixels.\n fn _vgsl_c0c432bf__realisticOceanCloudDensity(scene: _vgsl_c0c432bf__RealisticOceanScene, direction: vec3f, blur: f32) -> f32 {\n  if (direction.y <= 0.004) { return 0.0; }\n  let at = direction.xz * (_vgsl_c0c432bf__CLOUD_HEIGHT / direction.y) + vec2f(scene.time * 6.0, scene.time * 2.0);\n  // Metres of cloud plane one sample covers (stretched by 1 / y at grazing).\n  let footprint = blur * _vgsl_c0c432bf__CLOUD_HEIGHT / (direction.y * direction.y);\n  // Streaks: stretched along one axis, warped by a slower noise.\n  let c = vec2f(0.8, 0.6);\n  let r = vec2f(c.x * at.x - c.y * at.y, c.y * at.x + c.x * at.y);\n  var q = r * vec2f(1.0 / 9000.0, 1.0 / 2200.0);\n  q += 0.9 * vec2f(_vgsl_c0c432bf__realisticOceanNoise(q * 0.7 + 3.0), _vgsl_c0c432bf__realisticOceanNoise(q * 0.7 + 11.0));\n  var sum = 0.0;\n  var amp = 0.5;\n  var f = q;\n  var scale = footprint / 2200.0;\n  for (var i = 0; i < 5; i++) {\n    let keep = 1.0 - smoothstep(0.25, 0.8, scale);\n    sum += amp * mix(0.5, _vgsl_c0c432bf__realisticOceanNoise(f), keep);\n    f = f * vec2f(2.03, 2.31) + vec2f(1.7, 9.2);\n    scale *= 2.31;\n    amp *= 0.5;\n  }\n  let cover = scene.extra.x;\n  let d = smoothstep(1.0 - cover, 1.0 - cover + 0.35, sum);\n  // Far clouds sink into the haze.\n  return d * smoothstep(0.004, 0.09, direction.y);\n}\n\n fn _vgsl_c0c432bf__realisticOceanClouds(scene: _vgsl_c0c432bf__RealisticOceanScene, direction: vec3f, blur: f32, sunDirection: vec3f,\n  sunLight: vec3f, ambient: vec3f, behind: vec3f) -> vec3f {\n  let d = _vgsl_c0c432bf__realisticOceanCloudDensity(scene, direction, blur);\n  if (d <= 0.0) { return behind; }\n  let cosTheta = dot(direction, sunDirection);\n  // Henyey-Greenstein mixture: strong forward scattering near the sun, a little everywhere else.\n  let g = 0.75;\n  let hg = (1.0 - g * g) / (4.0 * _vgsl_c0c432bf__RO_PI * pow(1.0 + g * g - 2.0 * g * cosTheta, 1.5));\n  let phase = 0.7 * hg + 0.3 / (4.0 * _vgsl_c0c432bf__RO_PI);\n  let opacity = 0.6 * d;\n  let light = sunLight * (phase * 2.2 * scene.extra.y) + ambient * 1.6;\n  return behind * (1.0 - opacity) + light * opacity;\n}\n\n// --- Picture -------------------------------------------------------------------------------------\n\n// S. Hill's fit of the ACES RRT + ODT (2016), on exposed linear sRGB radiance; 0..1 out.\n \n\n// Linear 0..1 to the sRGB transfer curve, for outputs whose format does not encode on write.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\fft-ocean\\fft-ocean.wgsl\n// FFT ocean sampling, after J. Tessendorf, \"Simulating Ocean Water\", SIGGRAPH course notes\n// 2001/2004 (https://jtessen.people.clemson.edu/reports/papers_files/coursenotes2004.pdf).\n// Extracted from the surface shader of apps/docs/registry/examples/fft-ocean-surface. Pure primitive module:\n// functions only; the entry shader declares the field texture, the sampler and the uniforms.\n//\n// `field` is the primitive's 256 x 256 rgba16float texture: xyz = unscaled displacement (X, Y, Z) of the\n// patch, texel (x, z) = cell (x, z) of the field. `samp` must filter linearly and repeat in both\n// directions; the patch tiles. A rest position p = (x, z) in metres maps to uv = p / patchSize, so\n// the centre of texel (i, j) lies at p = ((i + 0.5), (j + 0.5)) * patchSize / 256, and p = (0, 0)\n// falls on the corner shared by texels 255 and 0 (bilinear mean of the four).\n//\n// Scaled displacement: (-X * choppyScale, Y * heightScale, -Z * choppyScale); the displaced point\n// is (p.x, 0, p.y) + scaled displacement. The minus signs make a positive choppyScale pull points\n// towards the crests (sharp crests, wide troughs), as in Tessendorf's choppy waves; with +X, +Z\n// the field of the copied passes spreads the crests and pinches the troughs instead.\n//\n// Normal and foam, from finite differences one texel (d = patchSize / 256 metres) apart, with\n// C = scaled(p), Dx = scaled(p + (d, 0)), Dz = scaled(p + (0, d)):\n//   tangentX = (d, 0, 0) + (Dx - C),  tangentZ = (0, 0, d) + (Dz - C)\n//   normal   = normalize(cross(tangentZ, tangentX)), flipped to point up (y >= 0)\n//   foam     = (1 + dDx/dx) (1 + dDz/dz) - (dDx/dz) (dDz/dx), with dDa/db = (Db - C).a / d\n// `foam` is the Jacobian determinant of the horizontal map, unclamped: 1 on a flat sea, below 1\n// where the choppy displacement compresses the surface (on the crests, for choppyScale > 0), at\n// or below 0 where it folds over. The experience picks the threshold (the example blends foam in\n// from 0.5 down to 0.175).\n\n\n// Footprint, in texels of a field, at which `fftOceanCascadesFade` starts to fade it and at which it is gone.\n\n\n\n// Fill with `fftOceanSurfaceUniform(ocean, scale)` from fft-ocean.ts.\n \n\n \n\n\n\n// Scaled displacement at the rest position `p` (metres, xz plane).\n \n\n// Displaced position, normal and foam factor at the rest position `p` (metres, xz plane).\n \n\n// --- Cascades -----------------------------------------------------------------------------------\n// Three fields of different patch sizes (largest first), each carrying its own band of wave\n// numbers (`createFftOceanCascades` in fft-ocean.ts), added together. Field i is sampled at\n// uv = p / patchSizes[i] with the same signs as `fftOceanDisplacement`. All three patch sizes must\n// be positive, also for a cascade whose weight is 0 (0 times a NaN sample is NaN).\n//\n// Normal and foam: each cascade's derivatives come from forward differences one of its own texels\n// apart, d_i = patchSizes[i] / 256, and the derivatives are added:\n//   tangentX = (1, 0, 0) + sum_i w_i (D_i(p + (d_i, 0)) - D_i(p)) / d_i\n//   tangentZ = (0, 0, 1) + sum_i w_i (D_i(p + (0, d_i)) - D_i(p)) / d_i\n//   normal   = normalize(cross(tangentZ, tangentX)), flipped to y >= 0\n//   foam     = tangentX.x * tangentZ.z - tangentX.z * tangentZ.x\n// With weights (1, 0, 0) this is `fftOceanSample` of field 0 divided through by d_0 (same normal\n// and foam up to rounding). 9 texture samples per call, all `textureSampleLevel(..., 0.0)`, so the\n// functions also run in a vertex shader.\n\n// Fill with `fftOceanCascadesUniform(sea, { height, choppy, weights })` from fft-ocean.ts.\n \n\n\n\n// Sum of the scaled displacements at the rest position `p` (metres, xz plane), weighted by\n// `sea.weights`.\n \n\n// One cascade's contribution: weighted displacement at p and its weighted forward-difference\n// derivatives along x and z (per metre), from three samples.\n\n\n\n\n// Displaced position, normal and foam at the rest position `p` (metres, xz plane), from the three\n// fields weighted by the `weights` argument; `sea.weights` is not used here, so a fragment shader\n// can shade with other weights (for instance faded by `fftOceanCascadesFade`) than the vertex\n// shader displaces with.\n \n\n// Weight factor per cascade for a pixel (or mesh cell) that covers `footprint` metres of water,\n// measured in texels of the field (patchSizes[i] / 256): 1 while it covers less than `start`\n// texels, 0 from `end` texels, smoothstep between (start < end). Multiply the weights by it to drop\n// fields too fine to be resolved. Use it for the two small fields only: field 0 holds waves up to\n// 265 m, and dropping it whole once a pixel covers `end` of its texels (1 m each) flattens the swell\n// far from the camera, so leave its weight alone: `vec3f(1.0, fade.yz)`.\n \n\n// `fftOceanCascadesFadeRange` from 4 to 32 texels: a field is drawn in full while a pixel covers up\n// to 4 of its texels and is gone at 32. A short fade (1 to 3) removes the glitter's fine structure\n// early; a slow one keeps it and lets the noise it makes average out over the pixel.\n \n\n// Mean per-axis slope variance the shader no longer draws, given each field's variance\n// and the fraction of full strength it is drawn at.\n//   lost = sum_i variance[i] * (1 - clamp(weights[i], 0, 1)^2)\n// `variance` is `fftOceanCascadesSlopeVariance(sea, { height })` from fft-ocean.ts: half the total\n// slope variance E[(dY/dx)^2 + (dY/dz)^2] / 2 of each field's scaled height (times gain^2 when a\n// field is drawn with an extra gain). `weights` is the fade of each field, 0..1, the factor its\n// normals are drawn at (the `weights` argument of `fftOceanCascadesSample`), not `sea.weights`: a\n// field drawn at fraction w keeps w^2 of its slope variance, the rest is lost (independent scales\n// add their slope variances, Olano and Baker, \"LEAN Mapping\", 2010). Weights outside 0..1 are\n// clamped, so the result is never negative for variance >= 0. Feed the result to\n// `microfacetWaterFilteredRoughness` of microfacet-water.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\microfacet-water\\microfacet-water.wgsl\n// Colour of deep open water at one point of its surface. Pure primitive module: structs and functions\n// only; the entry shader declares the uniform, typed with `MicrofacetWater`, and builds an\n// `MicrofacetWaterLight` per pixel.\n//\n// Conventions: y up, world space, unit vectors. `normal` points out of the water, `view` from the\n// surface point towards the eye, `sunDirection` from the surface towards the sun. Radiance in,\n// radiance out, linear, same scale as the inputs; no tone mapping, no exposure.\n//\n// Terms, with N = normal, V = view, L = sunDirection, H = normalize(V + L), a = roughness^2\n// (Burley 2012 remapping), nv = max(dot(N, V), 1e-4), nl, nh, vh saturated dot products:\n// Fresnel, D and Vis are the functions of ggx-microfacet-brdf (imported below).\n//   Fresnel     F(c) = f0 + (1 - f0)(1 - c)^5                                  (Schlick 1994)\n//   GGX         D = a^2 / (pi (nh^2 (a^2 - 1) + 1)^2)                         (Walter et al. 2007)\n//   Visibility  Vis = 0.5 / (nl sqrt(nv^2 (1 - a^2) + a^2) + nv sqrt(nl^2 (1 - a^2) + a^2))\n//               (Heitz 2014 height-correlated G2 / (4 nl nv))\n//   specular    = sunLight * D * Vis * F(vh) * nl\n//   reflected   = F(nv) * skyReflection + specular\n//   body        = scatterColor * (skyAmbient + sunLight * nl / pi)\n//   crest       = scatterColor * sunLight * crestStrength * saturate(height / crestHeight)\n//                 * saturate(dot(V, -L))^4 * (0.5 - 0.5 dot(N, L))^2\n//   water       = reflected + (1 - F(nv)) * (body + crest)\n//   colour      = mix(water, foamColor * (skyAmbient + sunLight * nl / pi), saturate(foam))\n// The body and crest terms are this item's own approximation, not a paper's.\n\n \n  \n  \n  \n  \n  \n\n\n\n \n\n \n\n \n\n \n\n \n\n// Roughness that includes waves too small to draw.\n// `lostVariance` is a mean per-axis slope variance.\n// GGX's alpha = roughness^2, and alpha^2 grows by the total (two-axis) slope variance of the waves\n// no longer drawn (Tokuyoshi and Kaplanyan, \"Improved Geometric Specular Antialiasing\", 2019,\n// without their cap):\n//   result = min((roughness^4 + 2 * max(lostVariance, 0))^(1/4), max(roughness, 1))\n// Never below `roughness`; at most 1, unless `roughness` is already above 1, which is returned\n// unchanged. Two square roots instead of pow (pow is undefined for a negative base). With nothing\n// lost (lostVariance <= 0) `roughness` itself is returned: sqrt(sqrt(r^4)) can be one f32 step away\n// from r, which would make a shader that passes 0 differ, after rounding, from one that does not\n// call this. Pass the result as `roughness` of a copy of the uniform:\n// `var s = shading; s.roughness = filtered;`.\n \n\n \n\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\ggx-microfacet-brdf\\ggx-microfacet-brdf.wgsl\n// The terms of a GGX microfacet BRDF. Pure primitive module: functions only, no uniforms, no bindings,\n// no entry points.\n//\n// Conventions: unit vectors (normalise after interpolation); `view` and `light` point away from the\n// surface; H = normalize(V + L); nv, nl, nh, vh, lh are dot products. `alpha` is the GGX width,\n// alpha = roughness^2 (Burley 2012) for a perceptual roughness in 0..1 (`ggxAlphaFromRoughness`). Every\n// function takes alpha except `ggxBurleyDiffuse`, which takes the perceptual roughness as Burley does.\n// Keep alpha above about 0.002: below it D overflows f32 at the peak. Local (tangent-space) vectors\n// are (tangent, bitangent, normal).\n//\n//   D(h)      = alpha^2 / (pi ((1 - nh^2) + nh^2 alpha^2)^2), 0 when N.H <= 0       (Walter et al. 2007)\n//   Vis       = G2 / (4 nl nv) = 0.5 / (nl sqrt(nv^2 (1 - a^2) + a^2) + nv sqrt(nl^2 (1 - a^2) + a^2))\n//                                                     (height-correlated Smith, Heitz 2014)\n//   G1(v)     = 2 nv / (nv + sqrt(a^2 + (1 - a^2) nv^2))                         (Heitz 2014)\n//   F(c)      = f0 + (1 - f0) (1 - sat(c))^5                                   (Schlick 1994)\n//   diffuse   = (1 / pi) (1 + (F90 - 1)(1 - nl)^5)(1 + (F90 - 1)(1 - nv)^5), F90 = 0.5 + 2 r lh^2  (Burley 2012)\n//   specular  = D Vis F(vh), nv = max(N.V, 1e-4); 0 when N.L <= 0 or V = -L\n//   D_aniso   = 1 / (pi ax ay ((hx/ax)^2 + (hy/ay)^2 + hz^2)^2), 0 when hz <= 0\n//   Vis_aniso = 0.5 / (lz sqrt((ax vx)^2 + (ay vy)^2 + vz^2) + vz sqrt((ax lx)^2 + (ay ly)^2 + lz^2))\n//   specular_aniso = D_aniso Vis_aniso F(vh), vz = max(vz, 1e-4); 0 when lz <= 0 or V = -L\n//\n// A BRDF times nl times the light gives the reflected radiance:\n//   radiance = (albedo * ggxBurleyDiffuse(...) + ggxSpecular(...)) * nl * lightColor\n\n\n\n// The GGX alpha of a perceptual roughness (Burley 2012).\n \n\n// GGX normal distribution D of the microfacet normal `halfVector` around `normal`.\n// 1 - nh^2 is taken as |N x H|^2, which keeps its precision in f32 at the peak where 1 - nh^2 cancels.\n// A half vector at or below the surface (N.H <= 0) gives 0, as in the paper (its positive\n// characteristic function).\n \n\n// Height-correlated Smith visibility G2 / (4 nl nv). Pass nv clamped above 0 (as `ggxSpecular` does).\n \n\n// Smith masking G1 of one direction at cosine `nv` (the visible fraction of the microfacets).\n \n\n// Schlick's Fresnel for one reflectance at normal incidence; the cosine is clamped to 0..1.\n \n\n// Schlick's Fresnel for a colour f0 (a metal's reflectance).\n \n\n// Burley's diffuse factor: multiply by the albedo. `roughness` is perceptual, not alpha.\n \n\n// The specular BRDF D Vis F(vh) for a colour f0: multiply by nl and the light. 0 when the light is\n// below the surface (N.L <= 0) or straight behind the view (V = -L).\n \n\n// Anisotropic GGX D for a microfacet normal in the local frame; alpha = (along tangent, along bitangent).\n \n\n// Anisotropic height-correlated Smith visibility, view and light in the local frame, both with z > 0\n// (clamp z above 0 first, as `ggxSpecular` does with nv: at z = 0 for both it divides by zero).\n \n\n// The anisotropic specular BRDF D Vis F(vh) for a colour f0, view and light in the local frame\n// (tangent, bitangent, normal): multiply by light.z and the light. 0 when the light is below the\n// surface (z <= 0) or straight behind the view; view.z is clamped to 1e-4 like nv in `ggxSpecular`.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\sky-view-lut\\sky-view-lut.wgsl\n// Physically based clear sky: S. Hillaire, \"A Scalable and Production Ready Sky and Atmosphere\n// Rendering Technique\", EGSR 2020. Extracted from apps/docs/registry/examples/atmosphere/ (MIT), reduced to\n// the transmittance, multi-scattering and sky-view tables.\n//\n// Pure module: no bindings, no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up; the observer stands at (0, observerHeight, 0). Directions are unit\n// vectors; `direction` points from the observer out into the sky and `sunDirection` towards the sun.\n// Radiance is relative to `sunIlluminance`; every output is linear.\n\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_PI: f32 = 3.14159265358979;\n// Samples of the planet-shadow test start this far (km) above the sample point.\n \n \n const _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_WIDTH: f32 = 192.0;\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_HEIGHT: f32 = 108.0;\n\n// 128 bytes, eight rows of vec3f + f32. The caller's uniform; `skyViewLutUniform(sky)` fills it.\n struct _vgsl_1d0ab8be__SkyViewLut {\n  rayleighScattering: vec3f, rayleighScaleHeight: f32,\n  mieScattering: vec3f, mieScaleHeight: f32,\n  mieAbsorption: vec3f, mieG: f32,\n  ozoneAbsorption: vec3f, ozoneCenter: f32,\n  groundAlbedo: vec3f, ozoneWidth: f32,\n  sunIlluminance: vec3f, groundRadius: f32,\n  sunDirection: vec3f, atmosphereRadius: f32,\n  // Km from the planet centre: groundRadius + altitude / 1000.\n  observerHeight: f32, sunAngularRadius: f32, _pad0: f32, _pad1: f32,\n}\n\n// Scattering and extinction coefficients (per km) at one point.\n \n// Result of one integration along a ray: in-scattered luminance, transmittance to the ray's end, and\n// the fraction of light scattered once (the ratio of the multiple-scattering series).\n \n \n \n\n// ---------------------------------------------------------------------------------------------\n// What an experience calls.\n\n// Radiance of the sky seen along unit world `direction`, without the sun disc. Below the horizon\n// only the air between the observer and the ground: cover it, or clamp direction.y to 0 first.\n fn _vgsl_1d0ab8be__skyViewLutLuminance(sky: _vgsl_1d0ab8be__SkyViewLut, skyView: texture_2d<f32>, samp: sampler, direction: vec3f) -> vec3f {\n  let hitsGround = _vgsl_1d0ab8be__skyViewLutRaySphereRadial(sky.observerHeight, direction.y, sky.groundRadius) >= 0.0;\n  let lightViewCos = _vgsl_1d0ab8be__skyViewLutHorizontalCos(direction, sky.sunDirection);\n  let uv = _vgsl_1d0ab8be__skyViewLutSkyViewUv(sky, sky.observerHeight, direction.y, lightViewCos, hitsGround);\n  return textureSampleLevel(skyView, samp, uv, 0.0).rgb;\n}\n\n// Radiance of the sun disc along `direction`: sunIlluminance * T / solidAngle inside the disc,\n// smoothed over the outer 10% of its radius, 0 outside and 0 below the horizon. Not clamped.\n fn _vgsl_1d0ab8be__skyViewLutSunDisc(sky: _vgsl_1d0ab8be__SkyViewLut, transmittance: texture_2d<f32>, samp: sampler, direction: vec3f) -> vec3f {\n  if (_vgsl_1d0ab8be__skyViewLutRaySphereRadial(sky.observerHeight, direction.y, sky.groundRadius) >= 0.0) { return vec3f(0.0); }\n  let a = sky.sunAngularRadius;\n  let edge = smoothstep(cos(a), cos(0.9 * a), dot(direction, sky.sunDirection));\n  // 2 pi (1 - cos a), written as 4 pi sin^2(a / 2): 1 - cos a loses most of its f32 digits.\n  let halfSin = sin(0.5 * a);\n  let solidAngle = 4.0 * _vgsl_1d0ab8be__SKY_VIEW_LUT_PI * halfSin * halfSin;\n  let t = _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, samp, sky.observerHeight, direction.y);\n  return sky.sunIlluminance * t * (edge / solidAngle);\n}\n\n// Sunlight reaching the observer, per unit area facing the sun. Fades out as the disc sets: half\n// when its centre is on the horizon, 0 once the whole disc is below it.\n fn _vgsl_1d0ab8be__skyViewLutSunLight(sky: _vgsl_1d0ab8be__SkyViewLut, transmittance: texture_2d<f32>, samp: sampler) -> vec3f {\n  let r0 = sky.observerHeight;\n  let rg = sky.groundRadius;\n  // Cosine of the horizon's zenith angle.\n  let muH = -sqrt(max(0.0, (r0 - rg) * (r0 + rg))) / r0;\n  let a = sky.sunAngularRadius;\n  let visible = smoothstep(muH - a, muH + a, sky.sunDirection.y);\n  let t = _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, samp, r0, max(sky.sunDirection.y, muH));\n  return sky.sunIlluminance * t * visible;\n}\n\n// Mean sky radiance of five directions (the zenith and four 30 degrees above the horizon, every\n// 90 degrees of azimuth from the sun's): the sky irradiance on a horizontal surface over pi, without\n// the sun. Five lookups: call it per vertex or once per frame.\n fn _vgsl_1d0ab8be__skyViewLutAmbient(sky: _vgsl_1d0ab8be__SkyViewLut, skyView: texture_2d<f32>, samp: sampler) -> vec3f {\n  let horizontal = vec2f(sky.sunDirection.x, sky.sunDirection.z);\n  let lengthSquared = dot(horizontal, horizontal);\n  var forward = vec2f(1.0, 0.0);\n  if (lengthSquared >= 1e-12) { forward = horizontal / sqrt(lengthSquared); }\n  let side = vec2f(-forward.y, forward.x);\n  let c = 0.8660254037844386; // cos 30 degrees\n  let s = 0.5;                // sin 30 degrees\n  var sum = _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(0.0, 1.0, 0.0));\n  sum += _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(c * forward.x, s, c * forward.y));\n  sum += _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(c * side.x, s, c * side.y));\n  sum += _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(-c * forward.x, s, -c * forward.y));\n  sum += _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(-c * side.x, s, -c * side.y));\n  return sum * 0.2;\n}\n\n// NOT physical: an artistic fade of a distant surface into the sky just above the horizon, so a sea\n// does not end in a hard line. `direction` points from the eye to the surface point (unit);\n// `halfDistance` is the distance in metres at which half of `surface` has been replaced: the sky\n// takes 1 - 2^(-distance / halfDistance) of the result. Returns `surface` unchanged when\n// `distance <= 0` or `halfDistance <= 0`. A `direction` with no horizontal part (length under 1e-6)\n// fades towards the sun's azimuth, as skyViewLutLuminance reads such a direction (+x when the sun\n// has none either). Aerial perspective is not this: see the README.\n \n\n// ---------------------------------------------------------------------------------------------\n// What the passes use.\n\n// Cosine between the horizontal parts of `a` and `b`; 1 when either has (almost) none.\n fn _vgsl_1d0ab8be__skyViewLutHorizontalCos(a: vec3f, b: vec3f) -> f32 {\n  let ha = vec2f(a.x, a.z);\n  let hb = vec2f(b.x, b.z);\n  let la = dot(ha, ha);\n  let lb = dot(hb, hb);\n  if (la < 1e-12 || lb < 1e-12) { return 1.0; }\n  return clamp(dot(ha, hb) / sqrt(la * lb), -1.0, 1.0);\n}\n\n// Nearest non-negative distance along unit `dir` from `origin` to the sphere of `radius` centred at\n// the origin, or -1 when the ray misses it. Written to keep its digits in f32: c = (r - R)(r + R)\n// instead of r^2 - R^2 (both about 4e7 here), and the near root as c / q instead of -b - sqrt(...).\n \n\n// The same distance for a ray from a point at radius `r` km on the y axis (the observer), with\n// `cosZenith` = dir.y. `r` is passed instead of taken as length(origin): near the planet's radius,\n// length(vec3f(0, r, 0)) can come back one f32 step (0.49 m) off at about a quarter of heights, which\n// moves a ground hit seen from a few metres up by 15 to 35%.\n fn _vgsl_1d0ab8be__skyViewLutRaySphereRadial(r: f32, cosZenith: f32, radius: f32) -> f32 {\n  let b = r * cosZenith;\n  let c = (r - radius) * (r + radius);\n  let delta = b * b - c;\n  if (delta < 0.0) { return -1.0; }\n  let root = sqrt(delta);\n  let q = -(b + select(-root, root, b >= 0.0));\n  if (q == 0.0) { return 0.0; }\n  let sol0 = q;\n  let sol1 = c / q;\n  if (sol0 < 0.0 && sol1 < 0.0) { return -1.0; }\n  if (sol0 < 0.0) { return max(0.0, sol1); }\n  if (sol1 < 0.0) { return max(0.0, sol0); }\n  return max(0.0, min(sol0, sol1));\n}\n\n \n\n// cosTheta = dot(dir, sunDir): 1 looking straight at the sun.\n \n\n// Cornette-Shanks; forward scattering peaks at cosTheta = 1.\n \n\n// Unit coordinate in [0, 1] to a coordinate that lands on the first and last texel centres.\n fn _vgsl_1d0ab8be__skyViewLutToSubUv(u: f32, resolution: f32) -> f32 { return (u + 0.5 / resolution) * (resolution / (resolution + 1.0)); }\n \n\n// Bruneton's parametrisation: u = distance to the top boundary, v = height. Used as is (no\n// half-texel correction); u = 1 is the ray that grazes the ground.\n fn _vgsl_1d0ab8be__skyViewLutTransmittanceUv(sky: _vgsl_1d0ab8be__SkyViewLut, viewHeight: f32, viewZenithCos: f32) -> vec2f {\n  let rg = sky.groundRadius;\n  let rt = sky.atmosphereRadius;\n  let h = sqrt(max(0.0, (rt - rg) * (rt + rg)));\n  let rho = sqrt(max(0.0, (viewHeight - rg) * (viewHeight + rg)));\n  let discriminant = viewHeight * viewHeight * (viewZenithCos * viewZenithCos - 1.0) + rt * rt;\n  let d = max(0.0, -viewHeight * viewZenithCos + sqrt(max(0.0, discriminant)));\n  let dMin = rt - viewHeight;\n  let dMax = rho + h;\n  return vec2f((d - dMin) / (dMax - dMin), rho / h);\n}\n\n// Inverse of skyViewLutTransmittanceUv, for the texel at `uv`.\n \n\n// Transmittance from height `viewHeight` (km from the centre) to the top of the atmosphere along\n// the direction with zenith cosine `viewZenithCos`. Below the horizon it clamps to the grazing ray.\n fn _vgsl_1d0ab8be__skyViewLutTransmittance(sky: _vgsl_1d0ab8be__SkyViewLut, transmittance: texture_2d<f32>, samp: sampler, viewHeight: f32, viewZenithCos: f32) -> vec3f {\n  return textureSampleLevel(transmittance, samp, _vgsl_1d0ab8be__skyViewLutTransmittanceUv(sky, viewHeight, viewZenithCos), 0.0).rgb;\n}\n\n// Psi(r, muS): multiple-scattering luminance for a unit sun. The published mapping (saturate then\n// sub-uv), which is not the exact inverse of the table's texel mapping; kept on purpose.\n \n\n// Sky-view table lookup: latitude folded at the horizon (v = 0.5) so the horizon keeps most texels;\n// u = 0 towards the sun's azimuth, u = 1 away from it.\n fn _vgsl_1d0ab8be__skyViewLutSkyViewUv(sky: _vgsl_1d0ab8be__SkyViewLut, viewHeight: f32, viewZenithCos: f32, lightViewCos: f32, hitsGround: bool) -> vec2f {\n  let rg = sky.groundRadius;\n  let vHorizon = sqrt(max(0.0, (viewHeight - rg) * (viewHeight + rg)));\n  let beta = acos(clamp(vHorizon / viewHeight, -1.0, 1.0));\n  let zenithHorizon = _vgsl_1d0ab8be__SKY_VIEW_LUT_PI - beta;\n  let viewZenith = acos(clamp(viewZenithCos, -1.0, 1.0));\n  var v = 0.0;\n  if (!hitsGround) {\n    v = 0.5 * (1.0 - sqrt(saturate(1.0 - viewZenith / zenithHorizon)));\n  } else {\n    v = 0.5 + 0.5 * sqrt(saturate((viewZenith - zenithHorizon) / beta));\n  }\n  let u = sqrt(saturate(0.5 - 0.5 * lightViewCos));\n  return vec2f(_vgsl_1d0ab8be__skyViewLutToSubUv(u, _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_WIDTH), _vgsl_1d0ab8be__skyViewLutToSubUv(v, _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_HEIGHT));\n}\n\n// Inverse of skyViewLutSkyViewUv, for the texel at `uv`.\n \n\n// One pass of Hillaire's integrator along the ray from `origin` (km) in unit `dir` to the nearest of\n// the ground and the top of the atmosphere. `phases`: Rayleigh + Mie phases, else isotropic.\n// `ground`: add the sunlit ground where the ray ends on it. `multi`: add the multi-scatter term read\n// from `multiScatter` (any texture may be passed when false). Scales with sky.sunIlluminance.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\raymarched-cloud-layer\\raymarched-cloud-layer.wgsl\n// Volumetric cumulus/stratus clouds between 1.6 and 4.2 km, lit by sky-view-lut's sun and sky.\n// A. Schneider and N. Vos, \"The Real-Time Volumetric Cloudscapes of Horizon: Zero Dawn\" (SIGGRAPH\n// 2015) for the noise, weather, height gradient, coverage remap and erosion; M. Wrenninge, \"Oz: The\n// Great and Volumetric\" (SIGGRAPH 2013) for the multiple-scattering octaves; S. Hillaire (SIGGRAPH\n// 2016) section 5.6.3 for the energy-conserving step. Extracted from apps/docs/registry/examples/atmosphere/\n// (MIT): noise-common.wgsl, clouds-common.wgsl and clouds-march.wgsl, renamed with the prefix.\n//\n// Pure module: no resources and no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up. Directions are unit vectors; `dir` points from the eye outwards and\n// `sunDirection` towards the sun. Radiance is relative to the sky's sunIlluminance, linear.\n \n     \n  \n\n// 64 bytes; same field order as the example's `Clouds`, with `shadows` and `pad1` replaced by\n// `offsetX` and `offsetZ` (the camera's horizontal position, km, a lookup offset). Km.\n \n\n// 80 bytes; the march pass's uniform. origin in km, planet-centric; size of the view target.\n \n\n// Entry/exit of the cloud shell along a ray (km). `valid` is false when the ray misses the shell\n// or hits the planet; `end` is already capped at start + 70 km.\n \n\n// Step budget from horizon to zenith rays (the example's fast mode, never doubled here).\n\n\n\n// Densities below this are treated as the cloud surface and marched with half steps.\n\n\n\n// Extinction per unit density, 1/km (cumulus, ~0.03/m).\n\n\n\n\n// Multiple-scattering octaves (Wrenninge): per-octave scattering, extinction and phase-eccentricity\n// multipliers. Scattering 0.5: thick bases darken with the column above them.\n\n\n\n\n// Mean of the detail fbm over the noise volume (measured 0.494): what the erosion applies where its\n// pattern has faded out.\n\n\n// Samples of the planet-shadow test start this far (km) above the sample point.\n\n// Largest finite half float.\n\n\n// ---------------------------------------------------------------------------------------------\n// What a caller uses.\n\n// The cloud texel for a full-resolution pixel: uv = fragCoord.xy / outputSize, with the item's\n// linear clamp sampler (bilinear upsample).\n fn _vgsl_832ad506__raymarchedCloudLayerSample(view: texture_2d<f32>, samp: sampler, uv: vec2f) -> vec4f {\n  return textureSampleLevel(view, samp, uv, 0.0);\n}\n\n// What is behind the clouds (the sky, the sun disc) seen through them: rgb is premultiplied.\n fn _vgsl_832ad506__raymarchedCloudLayerOver(cloud: vec4f, behind: vec3f) -> vec3f {\n  return behind * cloud.a + cloud.rgb;\n}\n\n// Factor for a sun disc behind the clouds: 0 where the march stopped at its 1% transmittance cut-off,\n// so the disc (about 14000 times sunIlluminance) cannot show through thick cloud.\n fn _vgsl_832ad506__raymarchedCloudLayerDiscVisibility(cloud: vec4f) -> f32 {\n  return saturate((cloud.a - 0.01) / 0.99);\n}\n\n// ---------------------------------------------------------------------------------------------\n// Tileable 3D noise for the cloud textures. Every function wraps its lattice at `period`, so a\n// texture filled over [0, 1) with an integer frequency repeats seamlessly.\n\n \n\n \n\n// Tileable gradient noise in roughly [-1, 1].\n \n\n// Tileable cellular noise: distance to the nearest feature point, in [0, ~1].\n \n\n \n\n \n\n// ---------------------------------------------------------------------------------------------\n// Weather and density.\n\n \n\n// Weather texel at tangent-plane `xz` (km, the offset already added). The seed walks the tileable\n// map; the wind moves the lookup towards +x/+z, so the field drifts towards -x/-z.\n \n\n// Cumulus grows tall, stratus stays flat; both vanish at the layer bounds. A long taper raises the\n// iso-surface threshold with height, so the 3D noise decides where each column's top sits.\n \n\n// Cloud density in [0, layer.density]. `position` is planet-centric (km); its xz plus the layer's\n// offset is the tangent-plane coordinate. `cheap` skips the erosion detail (light marches).\n// `viewDistance` from the camera drives the detail LOD rings (coarse to 4x, curl to 2x, fine to 1x\n// detailLodDistance); past a ring the erosion continues at its mean.\n \n\n// ---------------------------------------------------------------------------------------------\n// Range along a ray.\n\n// Both intersections with a sphere at the origin: (near, far), or (-1, -1) when missed. Written as\n// the example (r^2 - R^2 in f32): about 0.3 m lost at the zenith, 14 m at the horizon.\n\n\n// Entry/exit of the cloud shell for a camera below, inside or above it; invalid when the ray hits\n// the planet. `end` is capped at start + 70 km.\n \n\n// ---------------------------------------------------------------------------------------------\n// Phase, multiple scattering, light.\n\n \n\n\n\n// Per-octave phase times scattering weight. Depends only on the ray/sun angle: built once per ray.\n \n\n// Sum of attenuated scattering octaves; octave k sees exp(-od / 2^k): one exp for the last octave,\n// then squaring going down.\n \n\n// Optical depth towards the sun (already times the extinction) with doubling steps (20 m to 640 m).\n// The three nearest samples use the full, eroded density and are jittered by `noise`; the far ones\n// skip erosion and are weighted 0.75.\n \n\n// pcg2d (Jarzynski & Olano 2020).\n\n\n// March offset per view texel in [0, 1): white noise across texels, static over time (the example's\n// marchNoise at frame 0).\n \n\n// ---------------------------------------------------------------------------------------------\n// The march.\n\n// Premultiplied in-scattered radiance (rgb) and transmittance (a) of the cloud layer along the ray\n// from `origin` (km, planet-centric) in unit `dir`; (0, 0, 0, 1) when empty. `noise` in [0, 1)\n// offsets the first sample. The sky's sun, illuminance and tables light the clouds.\n \n",
	reflection: /* @__PURE__ */ e([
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
		sp,
		r,
		cp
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
dp = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(dp), e), em = /* @__PURE__ */ dp({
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
tm = [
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
nm = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(nm), e), rm = /* @__PURE__ */ nm({
	version: 2,
	wgsl: "// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\examples\\realistic-ocean\\passes\\water.wgsl\n// Water of the realistic-ocean example: one static disc of rings around the camera, displaced by\n// the swell and wave cascades of fft-ocean and shaded per pixel with all three cascades by\n// microfacet-water, plus a subsurface glow through backlit crests, jacobian-foam's whitecaps worn into\n// lace, bubbles under the foam, the sky's (and its clouds') reflection and a haze to the horizon.\n//\n// Draw 6 * RINGS * SEGMENTS vertices, no vertex buffers, cull \"none\", reversed-z depth\n// (\"greater\", cleared to 0). Ring i has radius RING_SCALE * (RING_GROWTH^i - 1): 0 at the centre,\n// cells about as long as they are wide (2 % of their distance), 50 km at the last ring, where the\n// sea is less than a tenth of a pixel below the horizon at a camera height of 4 m.\n         \n        \n       \n         \n         \n\n\nconst _vgsl_d1e97c50__SEGMENTS: u32 = 512u;\nconst _vgsl_d1e97c50__RING_GROWTH: f32 = 1.02;\nconst _vgsl_d1e97c50__RING_SCALE: f32 = 25.0;\nconst _vgsl_d1e97c50__TAU: f32 = 6.283185307179586;\nconst _vgsl_d1e97c50__PI: f32 = 3.141592653589793;\n// Length of a whitecap along the view, metres.\nconst _vgsl_d1e97c50__WHITECAP: f32 = 6.0;\n\n@group(0) @binding(0) var<uniform> scene: _vgsl_c0c432bf__RealisticOceanScene;\n@group(0) @binding(1) var<uniform> sea: _vgsl_8572c5e8__FftOceanCascades;\n@group(0) @binding(2) var field0: texture_2d<f32>;\n@group(0) @binding(3) var field1: texture_2d<f32>;\n@group(0) @binding(4) var field2: texture_2d<f32>;\n@group(0) @binding(5) var fieldSampler: sampler;\n@group(0) @binding(6) var foamMap: texture_2d<f32>;\n@group(0) @binding(7) var foamSampler: sampler;\n@group(0) @binding(8) var<uniform> shading: _vgsl_91cf03b2__MicrofacetWater;\n@group(0) @binding(9) var<uniform> sky: _vgsl_1d0ab8be__SkyViewLut;\n@group(0) @binding(10) var transmittance: texture_2d<f32>;\n@group(0) @binding(11) var skyView: texture_2d<f32>;\n@group(0) @binding(12) var skySampler: sampler;\n@group(0) @binding(13) var<uniform> lace: _vgsl_cce6b003__JacobianFoamLace;\n\nstruct _vgsl_d1e97c50__VertexOut {\n  @builtin(position) clip: vec4f,\n  @location(0) world: vec3f,\n  @location(1) rest: vec2f,\n  @location(2) sunLight: vec3f,\n  @location(3) ambient: vec3f,\n  @location(4) @interpolate(flat, either) exposure: f32,\n}\n\n@vertex\nfn vs_main(@builtin(vertex_index) vi: u32) -> _vgsl_d1e97c50__VertexOut {\n  var corners = array<vec2u, 6>(\n    vec2u(0u, 0u), vec2u(1u, 0u), vec2u(0u, 1u),\n    vec2u(0u, 1u), vec2u(1u, 0u), vec2u(1u, 1u),\n  );\n  let cell = vi / 6u;\n  let corner = corners[vi % 6u];\n  let segment = cell % _vgsl_d1e97c50__SEGMENTS + corner.x;\n  let ring = cell / _vgsl_d1e97c50__SEGMENTS + corner.y;\n  let radius = _vgsl_d1e97c50__RING_SCALE * (pow(_vgsl_d1e97c50__RING_GROWTH, f32(ring)) - 1.0);\n  let angle = _vgsl_d1e97c50__TAU * f32(segment) / f32(_vgsl_d1e97c50__SEGMENTS);\n  let rest = scene.cameraPosition.xz + radius * vec2f(cos(angle), sin(angle));\n\n  // A cascade is displaced while a mesh cell spans fewer than 2 of its texels, gone at 6: the mesh\n  // would only sample it into moving moire beyond that.\n  let cellMetres = (_vgsl_d1e97c50__RING_GROWTH - 1.0) * (radius + _vgsl_d1e97c50__RING_SCALE);\n  var s = sea;\n  s.weights = sea.weights * _vgsl_8572c5e8__fftOceanCascadesFadeRange(sea, cellMetres, 2.0, 6.0);\n  let displacement = _vgsl_8572c5e8__fftOceanCascadesDisplacement(field0, field1, field2, fieldSampler, s, rest);\n  let world = vec3f(rest.x, 0.0, rest.y) + displacement;\n\n  var out: _vgsl_d1e97c50__VertexOut;\n  out.clip = scene.viewProjection * vec4f(world, 1.0);\n  out.world = world;\n  out.rest = rest;\n  out.sunLight = _vgsl_1d0ab8be__skyViewLutSunLight(sky, transmittance, skySampler);\n  out.ambient = _vgsl_1d0ab8be__skyViewLutAmbient(sky, skyView, skySampler);\n  out.exposure = _vgsl_c0c432bf__realisticOceanExposure(scene, normalize(sky.sunDirection), out.sunLight, out.ambient);\n  return out;\n}\n\n@fragment\nfn fs_main(in: _vgsl_d1e97c50__VertexOut) -> @location(0) vec4f {\n  let toEye = scene.cameraPosition - in.world;\n  let distance = length(toEye);\n  let view = toEye / distance;\n  // Rest-position metres covered by this pixel: the square root of its area, and its long axis.\n  let ax = length(dpdx(in.rest));\n  let ay = length(dpdy(in.rest));\n  let footprint = sqrt(max(ax * ay, 1e-8));\n  let long = max(ax, ay);\n\n  let surface = _vgsl_c0c432bf__realisticOceanSurface(field0, field1, field2, fieldSampler, sea, scene, in.rest, footprint, long);\n  let n = surface.normal;\n  let sunDirection = normalize(sky.sunDirection);\n\n  // Foam density: the jacobian-foam map (swell breaking and its trail) and this instant's compression\n  // of all drawn cascades (the shorter waves cresting).\n  let mapFoam = _vgsl_cce6b003__jacobianFoamSample(foamMap, foamSampler, sea.patchSizes.x, in.rest);\n  // The compression of the swell and waves only: the amplified ripples would fold everywhere.\n  let crests = _vgsl_8572c5e8__fftOceanCascadesSample(field0, field1, field2, fieldSampler, sea, vec3f(surface.weights.xy, 0.0), in.rest);\n  let instant = saturate((0.9 - crests.foam) / 0.14);\n  let density = saturate(max(mapFoam, instant));\n  // The density is read at one point, but a grazing pixel spans `long` metres of sea and a whitecap\n  // is only a few metres long: it covers at most WHITECAP / long of the pixel. Without this the far\n  // crests turn into bright dashes along the horizon. The long axis is the flat sea's (across times\n  // distance over eye height): a far crest's face tilted to the eye shortens the derivatives' one,\n  // but the foam behind it is still squeezed into a pixel row.\n  let flatLong = ax * distance / max(scene.cameraPosition.y, 1.0);\n  let spread = min(1.0, _vgsl_d1e97c50__WHITECAP / max(long, flatLong));\n  let foam = _vgsl_cce6b003__jacobianFoamLace(lace, density, in.rest, sqrt(footprint * long)) * spread * (1.0 - smoothstep(800.0, 3000.0, distance));\n\n  var material = shading;\n  material.roughness = surface.roughness;\n  // Bubbles under and around the foam scatter light back: a paler blue-green halo.\n  let halo = saturate(density * 1.6) * (1.0 - foam);\n  material.scatterColor = shading.scatterColor + scene.bubbles.rgb * halo;\n\n  let fresnel = _vgsl_91cf03b2__microfacetWaterFresnel(max(dot(n, view), 1e-4), shading.f0);\n  let ns = surface.skyNormal;\n  let r = _vgsl_91cf03b2__microfacetWaterReflect(ns, view);\n  // The sky is reflected by the pixel's mean normal (`skyNormal`), and the waves it leaves out\n  // scatter it: average the Fresnel-weighted sky over four facets tilted by their slope deviation, each weighted by how\n  // much of it faces the eye (facets turned away are hidden). Without this the far water mirrors\n  // the sky in smooth, glossy bands.\n  let sigma = sqrt(surface.skyLost);\n  var skySum = vec3f(0.0);\n  var weightSum = 0.0;\n  for (var i = 0; i < 4; i++) {\n    let a = f32(i) * (0.5 * _vgsl_d1e97c50__PI);\n    let ni = normalize(ns - sigma * vec3f(cos(a), 0.0, sin(a)));\n    let nv = dot(ni, view);\n    let ri = _vgsl_91cf03b2__microfacetWaterReflect(ni, view);\n    let ri2 = normalize(vec3f(ri.x, max(ri.y, 0.01), ri.z));\n    // A floor, so a pixel whose facets all turn away (steep ripples at grazing) reflects the\n    // horizon at grazing Fresnel instead of nothing.\n    let wi = max(nv, 0.0) + 1e-3;\n    skySum += wi * _vgsl_91cf03b2__microfacetWaterFresnel(max(nv, 1e-4), shading.f0) * _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, skySampler, ri2);\n    weightSum += wi;\n  }\n  let skyR = skySum / (max(weightSum, 1e-4) * fresnel);\n  let blur = 0.03 + 4.0 * max(length(dpdx(r)), length(dpdy(r))) + 2.0 * sigma;\n  let reflected = _vgsl_c0c432bf__realisticOceanClouds(scene, r, blur, sunDirection, in.sunLight, in.ambient, skyR);\n  let light = _vgsl_91cf03b2__MicrofacetWaterLight(sunDirection, in.sunLight, reflected, in.ambient);\n  var water = _vgsl_91cf03b2__microfacetWaterWater(material, light, n, view, in.world.y);\n  // The glow of crests near the camera; far crests have lost the detail that shapes it.\n  let glowNear = 1.0 - smoothstep(150.0, 600.0, distance);\n  water += (1.0 - fresnel) * glowNear * _vgsl_c0c432bf__realisticOceanGlow(scene, n, view, sunDirection, in.sunLight, in.world.y, 0.9, crests.foam);\n\n  // Foam scatters light through its depth, so a whitecap on a slope facing away from a low sun is\n  // still lit (wrapped: half the sunlight at grazing); microfacet-water lights it as a flat surface.\n  let wrap = saturate(0.5 + 0.5 * dot(n, sunDirection));\n  let foamLit = shading.foamColor * (in.ambient * 1.2 + in.sunLight * (wrap / _vgsl_d1e97c50__PI));\n  var color = mix(water, foamLit, foam);\n\n  // Haze: far water fades into the sky just above the horizon in the same direction.\n  color = _vgsl_1d0ab8be__skyViewLutHorizonBlend(sky, skyView, skySampler, color, -view, distance, scene.hazeDistance);\n\n  // The glitter is not clamped (up to 26 650 times the sunlight): keep it inside rgba16float.\n  return vec4f(min(color * in.exposure, vec3f(60000.0)), 1.0);\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\examples\\realistic-ocean\\realistic-ocean.wgsl\n// Glue of the realistic-ocean example: how the five registry items are combined, and the few pieces\n// of shading they do not provide. Pure module: structs and functions only; the pass shaders in\n// `passes/` declare the bindings.\n//\n// Conventions: world y up, metres; the sea's rest level is y = 0. Directions are unit vectors.\n// `view` (microfacet-water) points from the surface to the eye; the sky's `direction` points away\n// from the eye. Colours are linear radiance relative to the sky's `sunIlluminance`.\n//\n// The sea is three fft-ocean cascades (`createFftOceanCascades`): a swell field, a field of waves\n// and a field of ripples, of incommensurate patch sizes and independent random numbers. The mesh\n// carries the first two; every pixel shades with all three, each faded out once a pixel covers\n// many of its texels (`fftOceanCascadesFadeRange`), and the slope variance of what is faded\n// out widens the glitter instead (`fftOceanCascadesLostVariance` of fft-ocean, then\n// `microfacetWaterFilteredRoughness` of microfacet-water), so the highlight widens with distance instead\n// of breaking into single pixels.\n\n        \n     \n\nconst _vgsl_c0c432bf__RO_PI: f32 = 3.141592653589793;\n\n// The per-frame uniform of the example, filled by `realistic-ocean.ts`.\n struct _vgsl_c0c432bf__RealisticOceanScene {\n  // Column-major projection * view, reversed z (near plane = 1, infinitely far = 0).\n  viewProjection: mat4x4f,\n  cameraPosition: vec3f,\n  // Seconds; drifts the clouds.\n  time: f32,\n  // Camera right * tan(horizontal half field of view).\n  rayRight: vec3f,\n  // Distance (metres) at which half of the water's light is replaced by the horizon haze.\n  hazeDistance: f32,\n  // Camera up * tan(vertical half field of view).\n  rayUp: vec3f,\n  // Base glitter roughness (perceptual, microfacet-water's), for the ripples no cascade carries.\n  roughness: f32,\n  rayForward: vec3f,\n  // Exposure at an illuminance of 1.\n  exposure: f32,\n  // Per-axis slope variance of each cascade (`fftOceanCascadesSlopeVariance` of the sea), for the lost roughness.\n  slopeVariance: vec3f,\n  // How far the exposure follows the illuminance (0 not at all, 1 fully).\n  adaptation: f32,\n  // Subsurface glow colour (linear, per unit sunlight) and its strength.\n  glow: vec4f,\n  // Colour of the bubbles under and around foam (linear, multiplies the ambient and sun), spare.\n  bubbles: vec4f,\n  // High thin clouds: cover 0..1, brightness, 1 to draw them in the visible sky too; a spare.\n  extra: vec4f,\n  // Weight of each cascade in the shading normal (1 = as simulated), and of the sideways push.\n  gain: vec4f,\n  // The micro octave: cos and sin of its rotation, its scale against the smallest field, its gain.\n  micro: vec4f,\n}\n\n// Exposure for the light of this frame: a camera exposes for the illuminance on the water,\n// E = sunLight * sin(elevation) + pi * ambient (the sky's), but only partly (E^-adaptation), as a\n// photographer leaves a sunset darker than noon.\n fn _vgsl_c0c432bf__realisticOceanExposure(scene: _vgsl_c0c432bf__RealisticOceanScene, sunDirection: vec3f, sunLight: vec3f, ambient: vec3f) -> f32 {\n  let rgb = sunLight * max(sunDirection.y, 0.0) + _vgsl_c0c432bf__RO_PI * ambient;\n  let illuminance = dot(rgb, vec3f(0.2126, 0.7152, 0.0722));\n  return scene.exposure * pow(max(illuminance, 1e-5), -scene.adaptation);\n}\n\n// --- Hash and value noise for the clouds (integer hash: identical on every GPU) ------------------\n\nfn _vgsl_c0c432bf__realisticOceanPcg2(v: vec2u) -> vec2u {\n  var q = v * 1664525u + 1013904223u;\n  q.x += q.y * 1664525u;\n  q.y += q.x * 1664525u;\n  q = q ^ (q >> vec2u(16u));\n  q.x += q.y * 1664525u;\n  q.y += q.x * 1664525u;\n  q = q ^ (q >> vec2u(16u));\n  return q;\n}\n\nfn _vgsl_c0c432bf__realisticOceanHash2(c: vec2f) -> vec2f {\n  return vec2f(_vgsl_c0c432bf__realisticOceanPcg2(bitcast<vec2u>(vec2i(c)))) * (1.0 / 4294967296.0);\n}\n\n// Value noise, 0..1.\n fn _vgsl_c0c432bf__realisticOceanNoise(p: vec2f) -> f32 {\n  let i = floor(p);\n  let f = p - i;\n  let u = f * f * (3.0 - 2.0 * f);\n  let a = _vgsl_c0c432bf__realisticOceanHash2(i).x;\n  let b = _vgsl_c0c432bf__realisticOceanHash2(i + vec2f(1.0, 0.0)).x;\n  let c = _vgsl_c0c432bf__realisticOceanHash2(i + vec2f(0.0, 1.0)).x;\n  let d = _vgsl_c0c432bf__realisticOceanHash2(i + vec2f(1.0, 1.0)).x;\n  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);\n}\n\n// --- Surface -------------------------------------------------------------------------------------\n\n struct _vgsl_c0c432bf__RealisticOceanSurface {\n  normal: vec3f,\n  // Perceptual roughness for microfacet-water (a = roughness^2).\n  roughness: f32,\n  // Jacobian of the horizontal displacement of the drawn cascades (1 flat, < 1 compressed).\n  jacobian: f32,\n  // Weights the cascades were drawn with.\n  weights: vec3f,\n  // Normal for the sky's reflection, with the small fields faded early, and the mean per-axis slope\n  // variance that leaves out (to blur the reflection by).\n  skyNormal: vec3f,\n  skyLost: f32,\n}\n\n// The small fields (waves, ripples, micro octave) are kept at full strength until a pixel covers\n// SMALL_FADE_START of their texels and gone at SMALL_FADE_END: a slow fade keeps the sun's\n// sparkle far out, where the glints average out over the pixel instead of being replaced early by\n// a smooth, wide highlight.\nconst _vgsl_c0c432bf__SMALL_FADE_START: f32 = 4.0;\nconst _vgsl_c0c432bf__SMALL_FADE_END: f32 = 32.0;\n\n// Shading normal and glitter roughness at rest position p for a pixel whose footprint on the water\n// is `area` metres (square root of its area) and `long` metres along its longer axis; `mean` is\n// sqrt(area * long). The waves are faded by `area`; the ripples, whose slopes are steepest, by\n// `mean`; both slowly (SMALL_FADE_START to SMALL_FADE_END texels). The swell is faded quickly, from\n// 2 to 6 of its texels of `mean` (its slopes are gentle), so it is drawn to about 400 m and gone by\n// 800 m from a 3 m eye, before the long axis of a grazing pixel undersamples it into streaks along\n// the horizon. Each cascade\n// is drawn with `gain_i * fade_i`, so its variance is gain_i^2 * slopeVariance_i and its weight in\n// `fftOceanCascadesLostVariance` the fade; the micro octave (the example's own, not a cascade) adds\n// its own lost part, gain^2 (1 - fade^2) times the smallest field's variance, before\n// `microfacetWaterFilteredRoughness` turns the sum into the glitter's roughness.\n fn _vgsl_c0c432bf__realisticOceanSurface(\n  field0: texture_2d<f32>, field1: texture_2d<f32>, field2: texture_2d<f32>, samp: sampler,\n  sea: _vgsl_8572c5e8__FftOceanCascades, scene: _vgsl_c0c432bf__RealisticOceanScene, p: vec2f, area: f32, long: f32) -> _vgsl_c0c432bf__RealisticOceanSurface {\n  let mean = sqrt(area * long);\n  let fade = vec3f(_vgsl_8572c5e8__fftOceanCascadesFadeRange(sea, mean, 2.0, 6.0).x,\n    _vgsl_8572c5e8__fftOceanCascadesFadeRange(sea, area, _vgsl_c0c432bf__SMALL_FADE_START, _vgsl_c0c432bf__SMALL_FADE_END).y,\n    _vgsl_8572c5e8__fftOceanCascadesFadeRange(sea, mean, _vgsl_c0c432bf__SMALL_FADE_START, _vgsl_c0c432bf__SMALL_FADE_END).z);\n  let gain = scene.gain.xyz;\n  let w = gain * fade;\n  var shaded = sea;\n  shaded.choppyScale = sea.choppyScale * scene.gain.w;\n  let s = _vgsl_8572c5e8__fftOceanCascadesSample(field0, field1, field2, samp, shaded, w, p);\n\n  // The micro octave: the smallest field again, `micro.z` times smaller (height and push too, so\n  // its slopes keep their size) and turned, for the centimetre ripples near the camera. Its slope\n  // is added to the cascades' slope.\n  let c = scene.micro.xy;\n  var micro = shaded;\n  micro.patchSizes = vec3f(sea.patchSizes.z * scene.micro.z);\n  micro.heightScale = sea.heightScale * scene.micro.z;\n  micro.choppyScale = shaded.choppyScale * scene.micro.z;\n  let fadeMicro = _vgsl_8572c5e8__fftOceanCascadesFadeRange(micro, mean, _vgsl_c0c432bf__SMALL_FADE_START, _vgsl_c0c432bf__SMALL_FADE_END).x;\n  let wMicro = scene.micro.w * fadeMicro;\n  let q = vec2f(c.x * p.x - c.y * p.y, c.y * p.x + c.x * p.y);\n  let m = _vgsl_8572c5e8__fftOceanCascadesSample(field2, field2, field2, samp, micro, vec3f(wMicro, 0.0, 0.0), q);\n  let slopeA = -s.normal.xz / s.normal.y;\n  let slopeM = -m.normal.xz / m.normal.y;\n  let slope = slopeA + vec2f(c.x * slopeM.x + c.y * slopeM.y, -c.y * slopeM.x + c.x * slopeM.y);\n\n  let lost = _vgsl_8572c5e8__fftOceanCascadesLostVariance(gain * gain * scene.slopeVariance, fade)\n    + scene.micro.w * scene.micro.w * (1.0 - fadeMicro * fadeMicro) * scene.slopeVariance.z;\n  // The normal and lost variance of the sky's reflection: the small fields faded early (from 1 to\n  // 3 texels). The sun's sparse glints may stay sharp far out, but the sky reflected by waves\n  // finer than the pixel aliases into noise everywhere, so the reflection takes the pixel's mean\n  // normal and blurs by what that leaves out. The micro octave's slope is scaled by the ratio of\n  // the two fades (slopes are about linear in the weight).\n  let fadeSky = vec3f(fade.x, _vgsl_8572c5e8__fftOceanCascadesFadeRange(sea, area, 1.0, 3.0).y,\n    _vgsl_8572c5e8__fftOceanCascadesFadeRange(sea, mean, 1.0, 3.0).z);\n  let sky = _vgsl_8572c5e8__fftOceanCascadesSample(field0, field1, field2, samp, shaded, gain * fadeSky, p);\n  let fadeMicroSky = _vgsl_8572c5e8__fftOceanCascadesFadeRange(micro, mean, 1.0, 3.0).x;\n  let microRatio = select(0.0, fadeMicroSky / fadeMicro, fadeMicro > 0.0);\n  let slopeSky = -sky.normal.xz / sky.normal.y\n    + microRatio * vec2f(c.x * slopeM.x + c.y * slopeM.y, -c.y * slopeM.x + c.x * slopeM.y);\n  var out: _vgsl_c0c432bf__RealisticOceanSurface;\n  out.skyNormal = normalize(vec3f(-slopeSky.x, 1.0, -slopeSky.y));\n  out.skyLost = _vgsl_8572c5e8__fftOceanCascadesLostVariance(gain * gain * scene.slopeVariance, fadeSky)\n    + scene.micro.w * scene.micro.w * (1.0 - fadeMicroSky * fadeMicroSky) * scene.slopeVariance.z;\n  out.normal = normalize(vec3f(-slope.x, 1.0, -slope.y));\n  out.roughness = _vgsl_91cf03b2__microfacetWaterFilteredRoughness(scene.roughness, lost);\n  out.jacobian = s.foam;\n  out.weights = w;\n  return out;\n}\n\n// Light that enters a wave on its far side and leaves towards the eye through the thin upper part\n// (the green glow of a backlit crest). Not a paper's model: a translucency lobe in the spirit of\n// Barre-Brisebois and Bouchard (GDC 2011), taken on horizontal directions because a low sun's light\n// crosses the wave sideways: (eye looks towards the sun)^4, times how high the point is on the wave\n// (`height` metres above rest, full at `crest`), how sharp the crest is (`jacobian`) and how level\n// the eye's ray crosses it (the water it crosses is thin), times how much the face turns to the eye, fading\n// as the sun climbs (a high sun lights the body from above instead).\n fn _vgsl_c0c432bf__realisticOceanGlow(scene: _vgsl_c0c432bf__RealisticOceanScene, normal: vec3f, view: vec3f, sunDirection: vec3f,\n  sunLight: vec3f, height: f32, crest: f32, jacobian: f32) -> vec3f {\n  let v = normalize(vec3f(view.x, 0.0, view.z) + vec3f(0.0, 1e-4, 0.0));\n  let l = normalize(vec3f(sunDirection.x, 0.0, sunDirection.z) + vec3f(0.0, 1e-4, 0.0));\n  let back = saturate(dot(v, -l));\n  let back2 = back * back;\n  let up = saturate(height / crest);\n  // Only the thin top of a sharp crest: high, and squeezed (Jacobian below 1) by the choppy push.\n  let sharp = saturate((1.02 - jacobian) * 5.0);\n  // The eye sees light through thin water only when its ray crosses the crest nearly level: looking\n  // down more steeply, the ray dives into the body and the light is lost.\n  let level = 1.0 - smoothstep(0.06, 0.25, view.y);\n  let thin = up * up * (3.0 - 2.0 * up) * sharp * level;\n  let face = saturate(dot(normal, view) * 1.5);\n  let low = 1.0 - smoothstep(0.15, 0.6, sunDirection.y);\n  return scene.glow.rgb * sunLight * (scene.glow.w * back2 * back2 * thin * face * low);\n}\n\n// --- Sky -----------------------------------------------------------------------------------------\n\n// High thin clouds on a plane `CLOUD_HEIGHT` metres up, seen along `direction` (unit, from the eye).\n// Returns (in-scattered light, transmittance) for a sky colour `behind`: colour = behind * t + light.\nconst _vgsl_c0c432bf__CLOUD_HEIGHT: f32 = 7000.0;\n\n// `blur` is the angle (radians) one sample stands for: the pixel's for the sky, wider for a\n// reflection whose normal wobbles. Octaves finer than that footprint on the cloud plane are\n// replaced by their mean, so streaks near the horizon do not alias into single pixels.\n fn _vgsl_c0c432bf__realisticOceanCloudDensity(scene: _vgsl_c0c432bf__RealisticOceanScene, direction: vec3f, blur: f32) -> f32 {\n  if (direction.y <= 0.004) { return 0.0; }\n  let at = direction.xz * (_vgsl_c0c432bf__CLOUD_HEIGHT / direction.y) + vec2f(scene.time * 6.0, scene.time * 2.0);\n  // Metres of cloud plane one sample covers (stretched by 1 / y at grazing).\n  let footprint = blur * _vgsl_c0c432bf__CLOUD_HEIGHT / (direction.y * direction.y);\n  // Streaks: stretched along one axis, warped by a slower noise.\n  let c = vec2f(0.8, 0.6);\n  let r = vec2f(c.x * at.x - c.y * at.y, c.y * at.x + c.x * at.y);\n  var q = r * vec2f(1.0 / 9000.0, 1.0 / 2200.0);\n  q += 0.9 * vec2f(_vgsl_c0c432bf__realisticOceanNoise(q * 0.7 + 3.0), _vgsl_c0c432bf__realisticOceanNoise(q * 0.7 + 11.0));\n  var sum = 0.0;\n  var amp = 0.5;\n  var f = q;\n  var scale = footprint / 2200.0;\n  for (var i = 0; i < 5; i++) {\n    let keep = 1.0 - smoothstep(0.25, 0.8, scale);\n    sum += amp * mix(0.5, _vgsl_c0c432bf__realisticOceanNoise(f), keep);\n    f = f * vec2f(2.03, 2.31) + vec2f(1.7, 9.2);\n    scale *= 2.31;\n    amp *= 0.5;\n  }\n  let cover = scene.extra.x;\n  let d = smoothstep(1.0 - cover, 1.0 - cover + 0.35, sum);\n  // Far clouds sink into the haze.\n  return d * smoothstep(0.004, 0.09, direction.y);\n}\n\n fn _vgsl_c0c432bf__realisticOceanClouds(scene: _vgsl_c0c432bf__RealisticOceanScene, direction: vec3f, blur: f32, sunDirection: vec3f,\n  sunLight: vec3f, ambient: vec3f, behind: vec3f) -> vec3f {\n  let d = _vgsl_c0c432bf__realisticOceanCloudDensity(scene, direction, blur);\n  if (d <= 0.0) { return behind; }\n  let cosTheta = dot(direction, sunDirection);\n  // Henyey-Greenstein mixture: strong forward scattering near the sun, a little everywhere else.\n  let g = 0.75;\n  let hg = (1.0 - g * g) / (4.0 * _vgsl_c0c432bf__RO_PI * pow(1.0 + g * g - 2.0 * g * cosTheta, 1.5));\n  let phase = 0.7 * hg + 0.3 / (4.0 * _vgsl_c0c432bf__RO_PI);\n  let opacity = 0.6 * d;\n  let light = sunLight * (phase * 2.2 * scene.extra.y) + ambient * 1.6;\n  return behind * (1.0 - opacity) + light * opacity;\n}\n\n// --- Picture -------------------------------------------------------------------------------------\n\n// S. Hill's fit of the ACES RRT + ODT (2016), on exposed linear sRGB radiance; 0..1 out.\n \n\n// Linear 0..1 to the sRGB transfer curve, for outputs whose format does not encode on write.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\fft-ocean\\fft-ocean.wgsl\n// FFT ocean sampling, after J. Tessendorf, \"Simulating Ocean Water\", SIGGRAPH course notes\n// 2001/2004 (https://jtessen.people.clemson.edu/reports/papers_files/coursenotes2004.pdf).\n// Extracted from the surface shader of apps/docs/registry/examples/fft-ocean-surface. Pure primitive module:\n// functions only; the entry shader declares the field texture, the sampler and the uniforms.\n//\n// `field` is the primitive's 256 x 256 rgba16float texture: xyz = unscaled displacement (X, Y, Z) of the\n// patch, texel (x, z) = cell (x, z) of the field. `samp` must filter linearly and repeat in both\n// directions; the patch tiles. A rest position p = (x, z) in metres maps to uv = p / patchSize, so\n// the centre of texel (i, j) lies at p = ((i + 0.5), (j + 0.5)) * patchSize / 256, and p = (0, 0)\n// falls on the corner shared by texels 255 and 0 (bilinear mean of the four).\n//\n// Scaled displacement: (-X * choppyScale, Y * heightScale, -Z * choppyScale); the displaced point\n// is (p.x, 0, p.y) + scaled displacement. The minus signs make a positive choppyScale pull points\n// towards the crests (sharp crests, wide troughs), as in Tessendorf's choppy waves; with +X, +Z\n// the field of the copied passes spreads the crests and pinches the troughs instead.\n//\n// Normal and foam, from finite differences one texel (d = patchSize / 256 metres) apart, with\n// C = scaled(p), Dx = scaled(p + (d, 0)), Dz = scaled(p + (0, d)):\n//   tangentX = (d, 0, 0) + (Dx - C),  tangentZ = (0, 0, d) + (Dz - C)\n//   normal   = normalize(cross(tangentZ, tangentX)), flipped to point up (y >= 0)\n//   foam     = (1 + dDx/dx) (1 + dDz/dz) - (dDx/dz) (dDz/dx), with dDa/db = (Db - C).a / d\n// `foam` is the Jacobian determinant of the horizontal map, unclamped: 1 on a flat sea, below 1\n// where the choppy displacement compresses the surface (on the crests, for choppyScale > 0), at\n// or below 0 where it folds over. The experience picks the threshold (the example blends foam in\n// from 0.5 down to 0.175).\n\nconst _vgsl_8572c5e8__FFT_OCEAN_N: f32 = 256.0;\n// Footprint, in texels of a field, at which `fftOceanCascadesFade` starts to fade it and at which it is gone.\n\n\n\n// Fill with `fftOceanSurfaceUniform(ocean, scale)` from fft-ocean.ts.\n \n\n struct _vgsl_8572c5e8__FftOceanSample {\n  // Displaced point, in metres: (p.x, 0, p.y) + scaled displacement.\n  position: vec3f,\n  // Unit surface normal, y >= 0.\n  normal: vec3f,\n  // Jacobian of the horizontal displacement, unclamped (see the header).\n  foam: f32,\n}\n\n\n\n// Scaled displacement at the rest position `p` (metres, xz plane).\n \n\n// Displaced position, normal and foam factor at the rest position `p` (metres, xz plane).\n \n\n// --- Cascades -----------------------------------------------------------------------------------\n// Three fields of different patch sizes (largest first), each carrying its own band of wave\n// numbers (`createFftOceanCascades` in fft-ocean.ts), added together. Field i is sampled at\n// uv = p / patchSizes[i] with the same signs as `fftOceanDisplacement`. All three patch sizes must\n// be positive, also for a cascade whose weight is 0 (0 times a NaN sample is NaN).\n//\n// Normal and foam: each cascade's derivatives come from forward differences one of its own texels\n// apart, d_i = patchSizes[i] / 256, and the derivatives are added:\n//   tangentX = (1, 0, 0) + sum_i w_i (D_i(p + (d_i, 0)) - D_i(p)) / d_i\n//   tangentZ = (0, 0, 1) + sum_i w_i (D_i(p + (0, d_i)) - D_i(p)) / d_i\n//   normal   = normalize(cross(tangentZ, tangentX)), flipped to y >= 0\n//   foam     = tangentX.x * tangentZ.z - tangentX.z * tangentZ.x\n// With weights (1, 0, 0) this is `fftOceanSample` of field 0 divided through by d_0 (same normal\n// and foam up to rounding). 9 texture samples per call, all `textureSampleLevel(..., 0.0)`, so the\n// functions also run in a vertex shader.\n\n// Fill with `fftOceanCascadesUniform(sea, { height, choppy, weights })` from fft-ocean.ts.\n struct _vgsl_8572c5e8__FftOceanCascades {\n  // Patch side of each field, metres, largest first.\n  patchSizes: vec3f,\n  // Multiplier of the height Y (34 in the example).\n  heightScale: f32,\n  // Weight of each field in `fftOceanCascadesDisplacement`: 1 = the cascade counts fully, 0 = not\n  // at all. Default (1, 1, 0): the smallest field is too fine for a mesh.\n  weights: vec3f,\n  // Multiplier of the horizontal displacement, applied as -X, -Z (14 by default).\n  choppyScale: f32,\n}\n\nfn _vgsl_8572c5e8__fftOceanCascadeScaled(field: texture_2d<f32>, samp: sampler, sea: _vgsl_8572c5e8__FftOceanCascades, uv: vec2f) -> vec3f {\n  let d = textureSampleLevel(field, samp, uv, 0.0).xyz;\n  return vec3f(-d.x * sea.choppyScale, d.y * sea.heightScale, -d.z * sea.choppyScale);\n}\n\n// Sum of the scaled displacements at the rest position `p` (metres, xz plane), weighted by\n// `sea.weights`.\n fn _vgsl_8572c5e8__fftOceanCascadesDisplacement(\n  field0: texture_2d<f32>, field1: texture_2d<f32>, field2: texture_2d<f32>,\n  samp: sampler, sea: _vgsl_8572c5e8__FftOceanCascades, p: vec2f) -> vec3f {\n  return sea.weights.x * _vgsl_8572c5e8__fftOceanCascadeScaled(field0, samp, sea, p / sea.patchSizes.x)\n       + sea.weights.y * _vgsl_8572c5e8__fftOceanCascadeScaled(field1, samp, sea, p / sea.patchSizes.y)\n       + sea.weights.z * _vgsl_8572c5e8__fftOceanCascadeScaled(field2, samp, sea, p / sea.patchSizes.z);\n}\n\n// One cascade's contribution: weighted displacement at p and its weighted forward-difference\n// derivatives along x and z (per metre), from three samples.\nstruct _vgsl_8572c5e8__FftOceanCascadeTerm {\n  c: vec3f,\n  ddx: vec3f,\n  ddz: vec3f,\n}\n\nfn _vgsl_8572c5e8__fftOceanCascadeTerm(field: texture_2d<f32>, samp: sampler, sea: _vgsl_8572c5e8__FftOceanCascades, patchSize: f32, w: f32, p: vec2f) -> _vgsl_8572c5e8__FftOceanCascadeTerm {\n  let uv = p / patchSize;\n  let e = 1.0 / _vgsl_8572c5e8__FFT_OCEAN_N;\n  let d = patchSize / _vgsl_8572c5e8__FFT_OCEAN_N;\n  let dC = _vgsl_8572c5e8__fftOceanCascadeScaled(field, samp, sea, uv);\n  let dX = _vgsl_8572c5e8__fftOceanCascadeScaled(field, samp, sea, uv + vec2f(e, 0.0));\n  let dZ = _vgsl_8572c5e8__fftOceanCascadeScaled(field, samp, sea, uv + vec2f(0.0, e));\n  var t: _vgsl_8572c5e8__FftOceanCascadeTerm;\n  t.c = w * dC;\n  t.ddx = w * ((dX - dC) / d);\n  t.ddz = w * ((dZ - dC) / d);\n  return t;\n}\n\n// Displaced position, normal and foam at the rest position `p` (metres, xz plane), from the three\n// fields weighted by the `weights` argument; `sea.weights` is not used here, so a fragment shader\n// can shade with other weights (for instance faded by `fftOceanCascadesFade`) than the vertex\n// shader displaces with.\n fn _vgsl_8572c5e8__fftOceanCascadesSample(\n  field0: texture_2d<f32>, field1: texture_2d<f32>, field2: texture_2d<f32>,\n  samp: sampler, sea: _vgsl_8572c5e8__FftOceanCascades, weights: vec3f, p: vec2f) -> _vgsl_8572c5e8__FftOceanSample {\n  let t0 = _vgsl_8572c5e8__fftOceanCascadeTerm(field0, samp, sea, sea.patchSizes.x, weights.x, p);\n  let t1 = _vgsl_8572c5e8__fftOceanCascadeTerm(field1, samp, sea, sea.patchSizes.y, weights.y, p);\n  let t2 = _vgsl_8572c5e8__fftOceanCascadeTerm(field2, samp, sea, sea.patchSizes.z, weights.z, p);\n\n  let tX = vec3f(1.0, 0.0, 0.0) + t0.ddx + t1.ddx + t2.ddx;\n  let tZ = vec3f(0.0, 0.0, 1.0) + t0.ddz + t1.ddz + t2.ddz;\n  var n = normalize(cross(tZ, tX));\n  if (n.y < 0.0) { n = -n; }\n\n  var s: _vgsl_8572c5e8__FftOceanSample;\n  s.position = vec3f(p.x, 0.0, p.y) + t0.c + t1.c + t2.c;\n  s.normal = n;\n  s.foam = tX.x * tZ.z - tX.z * tZ.x;\n  return s;\n}\n\n// Weight factor per cascade for a pixel (or mesh cell) that covers `footprint` metres of water,\n// measured in texels of the field (patchSizes[i] / 256): 1 while it covers less than `start`\n// texels, 0 from `end` texels, smoothstep between (start < end). Multiply the weights by it to drop\n// fields too fine to be resolved. Use it for the two small fields only: field 0 holds waves up to\n// 265 m, and dropping it whole once a pixel covers `end` of its texels (1 m each) flattens the swell\n// far from the camera, so leave its weight alone: `vec3f(1.0, fade.yz)`.\n fn _vgsl_8572c5e8__fftOceanCascadesFadeRange(sea: _vgsl_8572c5e8__FftOceanCascades, footprint: f32, start: f32, end: f32) -> vec3f {\n  return vec3f(1.0) - smoothstep(vec3f(start), vec3f(end), vec3f(footprint) / (sea.patchSizes / _vgsl_8572c5e8__FFT_OCEAN_N));\n}\n\n// `fftOceanCascadesFadeRange` from 4 to 32 texels: a field is drawn in full while a pixel covers up\n// to 4 of its texels and is gone at 32. A short fade (1 to 3) removes the glitter's fine structure\n// early; a slow one keeps it and lets the noise it makes average out over the pixel.\n \n\n// Mean per-axis slope variance the shader no longer draws, given each field's variance\n// and the fraction of full strength it is drawn at.\n//   lost = sum_i variance[i] * (1 - clamp(weights[i], 0, 1)^2)\n// `variance` is `fftOceanCascadesSlopeVariance(sea, { height })` from fft-ocean.ts: half the total\n// slope variance E[(dY/dx)^2 + (dY/dz)^2] / 2 of each field's scaled height (times gain^2 when a\n// field is drawn with an extra gain). `weights` is the fade of each field, 0..1, the factor its\n// normals are drawn at (the `weights` argument of `fftOceanCascadesSample`), not `sea.weights`: a\n// field drawn at fraction w keeps w^2 of its slope variance, the rest is lost (independent scales\n// add their slope variances, Olano and Baker, \"LEAN Mapping\", 2010). Weights outside 0..1 are\n// clamped, so the result is never negative for variance >= 0. Feed the result to\n// `microfacetWaterFilteredRoughness` of microfacet-water.\n fn _vgsl_8572c5e8__fftOceanCascadesLostVariance(variance: vec3f, weights: vec3f) -> f32 {\n  let w = clamp(weights, vec3f(0.0), vec3f(1.0));\n  return dot(variance, vec3f(1.0) - w * w);\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\microfacet-water\\microfacet-water.wgsl\n// Colour of deep open water at one point of its surface. Pure primitive module: structs and functions\n// only; the entry shader declares the uniform, typed with `MicrofacetWater`, and builds an\n// `MicrofacetWaterLight` per pixel.\n//\n// Conventions: y up, world space, unit vectors. `normal` points out of the water, `view` from the\n// surface point towards the eye, `sunDirection` from the surface towards the sun. Radiance in,\n// radiance out, linear, same scale as the inputs; no tone mapping, no exposure.\n//\n// Terms, with N = normal, V = view, L = sunDirection, H = normalize(V + L), a = roughness^2\n// (Burley 2012 remapping), nv = max(dot(N, V), 1e-4), nl, nh, vh saturated dot products:\n// Fresnel, D and Vis are the functions of ggx-microfacet-brdf (imported below).\n//   Fresnel     F(c) = f0 + (1 - f0)(1 - c)^5                                  (Schlick 1994)\n//   GGX         D = a^2 / (pi (nh^2 (a^2 - 1) + 1)^2)                         (Walter et al. 2007)\n//   Visibility  Vis = 0.5 / (nl sqrt(nv^2 (1 - a^2) + a^2) + nv sqrt(nl^2 (1 - a^2) + a^2))\n//               (Heitz 2014 height-correlated G2 / (4 nl nv))\n//   specular    = sunLight * D * Vis * F(vh) * nl\n//   reflected   = F(nv) * skyReflection + specular\n//   body        = scatterColor * (skyAmbient + sunLight * nl / pi)\n//   crest       = scatterColor * sunLight * crestStrength * saturate(height / crestHeight)\n//                 * saturate(dot(V, -L))^4 * (0.5 - 0.5 dot(N, L))^2\n//   water       = reflected + (1 - F(nv)) * (body + crest)\n//   colour      = mix(water, foamColor * (skyAmbient + sunLight * nl / pi), saturate(foam))\n// The body and crest terms are this item's own approximation, not a paper's.\n\n \n  \n  \n  \n  \n  \n\nconst _vgsl_91cf03b2__MICROFACET_WATER_PI: f32 = 3.141592653589793;\n\n struct _vgsl_91cf03b2__MicrofacetWater {\n  // Colour of the light scattered back out of the water body, linear. Default (0.004, 0.016, 0.047).\n  scatterColor: vec3f,\n  // Perceptual roughness of the glitter, 0.08..1. Squared before use. Default 0.2.\n  roughness: f32,\n  // Colour of lit foam, linear. Default (0.85, 0.85, 0.85).\n  foamColor: vec3f,\n  // Reflectance at normal incidence. Default 0.02 (air-water).\n  f0: f32,\n  // Strength of the glow of wave tops lit from behind. Default 2.0.\n  crestStrength: f32,\n  // Height above rest, in metres, at which the crest glow is complete. Default 2.0.\n  crestHeight: f32,\n  _pad0: f32,\n  _pad1: f32,\n}\n\n struct _vgsl_91cf03b2__MicrofacetWaterLight {\n  // Unit direction from the surface towards the sun; may point below the horizon.\n  sunDirection: vec3f,\n  // Sun illuminance on a surface facing it.\n  sunLight: vec3f,\n  // Sky radiance, without the sun disc, from the direction `microfacetWaterReflect` returns.\n  skyReflection: vec3f,\n  // Sky irradiance on a horizontal surface divided by pi, without the sun.\n  skyAmbient: vec3f,\n}\n\n fn _vgsl_91cf03b2__microfacetWaterFresnel(cosTheta: f32, f0: f32) -> f32 {\n  return _vgsl_2afb8a93__ggxSchlickFresnel(cosTheta, f0);\n}\n\n fn _vgsl_91cf03b2__microfacetWaterReflect(normal: vec3f, view: vec3f) -> vec3f {\n  let r = reflect(-view, normal);\n  // Never look below the horizon: a wave facing away would otherwise reflect the sea's underside.\n  return select(r, normalize(vec3f(r.x, 0.02, r.z)), r.y < 0.02);\n}\n\n fn _vgsl_91cf03b2__microfacetWaterSunSpecular(\n  shading: _vgsl_91cf03b2__MicrofacetWater,\n  normal: vec3f,\n  view: vec3f,\n  sunDirection: vec3f,\n  sunLight: vec3f,\n) -> vec3f {\n  let a = _vgsl_2afb8a93__ggxAlphaFromRoughness(shading.roughness);\n  let sum = view + sunDirection;\n  let sum2 = dot(sum, sum);\n  let h = sum * inverseSqrt(max(sum2, 1e-8));\n  let ndl = dot(normal, sunDirection);\n  let nv = max(dot(normal, view), 1e-4);\n  let nl = saturate(ndl);\n  let vh = saturate(dot(view, h));\n\n  // The GGX terms of ggx-microfacet-brdf (D with |N x H|^2 for 1 - nh^2, height-correlated Smith).\n  // Below the surface (N.H <= 0, a view under the water's surface) this item has always used D at\n  // nh = 0, alpha^2 / pi, where the primitive returns the paper's 0: kept here so the glitter is unchanged.\n  let distribution = select(a * a / _vgsl_91cf03b2__MICROFACET_WATER_PI, _vgsl_2afb8a93__ggxDistribution(normal, h, a), dot(normal, h) > 0.0);\n  let visibility = _vgsl_2afb8a93__ggxVisibility(nv, nl, a);\n  let fresnel = _vgsl_91cf03b2__microfacetWaterFresnel(vh, shading.f0);\n  let specular = sunLight * (distribution * visibility * fresnel * nl);\n  return select(specular, vec3f(0.0), ndl <= 0.0 || sum2 < 1e-8);\n}\n\n// Roughness that includes waves too small to draw.\n// `lostVariance` is a mean per-axis slope variance.\n// GGX's alpha = roughness^2, and alpha^2 grows by the total (two-axis) slope variance of the waves\n// no longer drawn (Tokuyoshi and Kaplanyan, \"Improved Geometric Specular Antialiasing\", 2019,\n// without their cap):\n//   result = min((roughness^4 + 2 * max(lostVariance, 0))^(1/4), max(roughness, 1))\n// Never below `roughness`; at most 1, unless `roughness` is already above 1, which is returned\n// unchanged. Two square roots instead of pow (pow is undefined for a negative base). With nothing\n// lost (lostVariance <= 0) `roughness` itself is returned: sqrt(sqrt(r^4)) can be one f32 step away\n// from r, which would make a shader that passes 0 differ, after rounding, from one that does not\n// call this. Pass the result as `roughness` of a copy of the uniform:\n// `var s = shading; s.roughness = filtered;`.\n fn _vgsl_91cf03b2__microfacetWaterFilteredRoughness(roughness: f32, lostVariance: f32) -> f32 {\n  let r2 = roughness * roughness;\n  let a2 = r2 * r2 + 2.0 * max(lostVariance, 0.0);\n  let filtered = min(sqrt(sqrt(a2)), max(roughness, 1.0));\n  return select(filtered, roughness, lostVariance <= 0.0);\n}\n\n fn _vgsl_91cf03b2__microfacetWaterWater(\n  shading: _vgsl_91cf03b2__MicrofacetWater,\n  light: _vgsl_91cf03b2__MicrofacetWaterLight,\n  normal: vec3f,\n  view: vec3f,\n  height: f32,\n) -> vec3f {\n  let l = light.sunDirection;\n  let ndl = dot(normal, l);\n  let nl = saturate(ndl);\n  let fresnel = _vgsl_91cf03b2__microfacetWaterFresnel(max(dot(normal, view), 1e-4), shading.f0);\n\n  let specular = _vgsl_91cf03b2__microfacetWaterSunSpecular(shading, normal, view, l, light.sunLight);\n  let reflected = fresnel * light.skyReflection + specular;\n\n  let body = shading.scatterColor * (light.skyAmbient + light.sunLight * (nl / _vgsl_91cf03b2__MICROFACET_WATER_PI));\n  // Glow of wave tops seen against the sun: 0 at and below rest level, 0 looking away from the\n  // sun, largest on slopes facing away from it.\n  let back = saturate(dot(view, -l));\n  let back2 = back * back;\n  let away = 0.5 - 0.5 * ndl;\n  let crest = shading.scatterColor * light.sunLight\n    * (shading.crestStrength * saturate(height / shading.crestHeight) * (back2 * back2) * (away * away));\n  return reflected + (1.0 - fresnel) * (body + crest);\n}\n\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\ggx-microfacet-brdf\\ggx-microfacet-brdf.wgsl\n// The terms of a GGX microfacet BRDF. Pure primitive module: functions only, no uniforms, no bindings,\n// no entry points.\n//\n// Conventions: unit vectors (normalise after interpolation); `view` and `light` point away from the\n// surface; H = normalize(V + L); nv, nl, nh, vh, lh are dot products. `alpha` is the GGX width,\n// alpha = roughness^2 (Burley 2012) for a perceptual roughness in 0..1 (`ggxAlphaFromRoughness`). Every\n// function takes alpha except `ggxBurleyDiffuse`, which takes the perceptual roughness as Burley does.\n// Keep alpha above about 0.002: below it D overflows f32 at the peak. Local (tangent-space) vectors\n// are (tangent, bitangent, normal).\n//\n//   D(h)      = alpha^2 / (pi ((1 - nh^2) + nh^2 alpha^2)^2), 0 when N.H <= 0       (Walter et al. 2007)\n//   Vis       = G2 / (4 nl nv) = 0.5 / (nl sqrt(nv^2 (1 - a^2) + a^2) + nv sqrt(nl^2 (1 - a^2) + a^2))\n//                                                     (height-correlated Smith, Heitz 2014)\n//   G1(v)     = 2 nv / (nv + sqrt(a^2 + (1 - a^2) nv^2))                         (Heitz 2014)\n//   F(c)      = f0 + (1 - f0) (1 - sat(c))^5                                   (Schlick 1994)\n//   diffuse   = (1 / pi) (1 + (F90 - 1)(1 - nl)^5)(1 + (F90 - 1)(1 - nv)^5), F90 = 0.5 + 2 r lh^2  (Burley 2012)\n//   specular  = D Vis F(vh), nv = max(N.V, 1e-4); 0 when N.L <= 0 or V = -L\n//   D_aniso   = 1 / (pi ax ay ((hx/ax)^2 + (hy/ay)^2 + hz^2)^2), 0 when hz <= 0\n//   Vis_aniso = 0.5 / (lz sqrt((ax vx)^2 + (ay vy)^2 + vz^2) + vz sqrt((ax lx)^2 + (ay ly)^2 + lz^2))\n//   specular_aniso = D_aniso Vis_aniso F(vh), vz = max(vz, 1e-4); 0 when lz <= 0 or V = -L\n//\n// A BRDF times nl times the light gives the reflected radiance:\n//   radiance = (albedo * ggxBurleyDiffuse(...) + ggxSpecular(...)) * nl * lightColor\n\nconst _vgsl_2afb8a93__GGX_PI: f32 = 3.141592653589793;\n\n// The GGX alpha of a perceptual roughness (Burley 2012).\n fn _vgsl_2afb8a93__ggxAlphaFromRoughness(roughness: f32) -> f32 {\n  return roughness * roughness;\n}\n\n// GGX normal distribution D of the microfacet normal `halfVector` around `normal`.\n// 1 - nh^2 is taken as |N x H|^2, which keeps its precision in f32 at the peak where 1 - nh^2 cancels.\n// A half vector at or below the surface (N.H <= 0) gives 0, as in the paper (its positive\n// characteristic function).\n fn _vgsl_2afb8a93__ggxDistribution(normal: vec3f, halfVector: vec3f, alpha: f32) -> f32 {\n  let a2 = alpha * alpha;\n  let ndh = dot(normal, halfVector);\n  let nh = saturate(ndh);\n  let c = cross(normal, halfVector);\n  let oneMinusNh2 = select(1.0, dot(c, c), ndh > 0.0);\n  let d0 = oneMinusNh2 + nh * nh * a2;\n  return select(0.0, a2 / (_vgsl_2afb8a93__GGX_PI * d0 * d0), ndh > 0.0);\n}\n\n// Height-correlated Smith visibility G2 / (4 nl nv). Pass nv clamped above 0 (as `ggxSpecular` does).\n fn _vgsl_2afb8a93__ggxVisibility(nv: f32, nl: f32, alpha: f32) -> f32 {\n  let a2 = alpha * alpha;\n  return 0.5 / (nl * sqrt(nv * nv * (1.0 - a2) + a2) + nv * sqrt(nl * nl * (1.0 - a2) + a2));\n}\n\n// Smith masking G1 of one direction at cosine `nv` (the visible fraction of the microfacets).\n \n\n// Schlick's Fresnel for one reflectance at normal incidence; the cosine is clamped to 0..1.\n fn _vgsl_2afb8a93__ggxSchlickFresnel(cosTheta: f32, f0: f32) -> f32 {\n  let x = 1.0 - saturate(cosTheta);\n  let x2 = x * x;\n  return f0 + (1.0 - f0) * (x2 * x2 * x);\n}\n\n// Schlick's Fresnel for a colour f0 (a metal's reflectance).\n \n\n// Burley's diffuse factor: multiply by the albedo. `roughness` is perceptual, not alpha.\n \n\n// The specular BRDF D Vis F(vh) for a colour f0: multiply by nl and the light. 0 when the light is\n// below the surface (N.L <= 0) or straight behind the view (V = -L).\n \n\n// Anisotropic GGX D for a microfacet normal in the local frame; alpha = (along tangent, along bitangent).\n \n\n// Anisotropic height-correlated Smith visibility, view and light in the local frame, both with z > 0\n// (clamp z above 0 first, as `ggxSpecular` does with nv: at z = 0 for both it divides by zero).\n \n\n// The anisotropic specular BRDF D Vis F(vh) for a colour f0, view and light in the local frame\n// (tangent, bitangent, normal): multiply by light.z and the light. 0 when the light is below the\n// surface (z <= 0) or straight behind the view; view.z is clamped to 1e-4 like nv in `ggxSpecular`.\n \n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\jacobian-foam\\jacobian-foam.wgsl\n// Jacobian foam: where waves break, and a trail that fades for a few seconds afterwards.\n// Pure primitive module: structs and functions only; the entry shader declares the textures, samplers and uniforms.\n//\n// Where foam appears: J. Tessendorf, \"Simulating Ocean Water\", SIGGRAPH course notes 2001/2004,\n// section 4.6 \"Choppy waves\" (https://jtessen.people.clemson.edu/reports/papers_files/coursenotes2004.pdf):\n// the horizontal displacement folds the surface where the Jacobian determinant of x -> x + D(x)\n// falls below zero. A threshold above zero starts the foam before the fold.\n// How long it stays: this item's own design (an exponential fade kept in a texture), not a paper.\n//\n// Conventions: world y up, metres. Rest position p = (x, z); the patch covers `patchSize` metres\n// and repeats; uv = p / patchSize. The displacement texture holds the unscaled displacement in\n// rgb; `scale` multiplies it to metres, and the scaled horizontal displacement is\n// D = (scale.x * r, scale.z * b): D.x along world x (texture u), D.z along world z (texture v).\n// For fft-ocean pass scale = (-choppy, height, -choppy), the signs fftOceanDisplacement applies.\n//\n// The foam map is rg16float. A foam value f in 0..1 is stored as r = floor(f * 1024 + 0.5) / 1024\n// (a multiple of 1/1024, exact in a half float) and g = f - r (|g| <= 1/2048), so a slow fade does\n// not stall on half-float rounding. The foam is r + g, before and after linear filtering.\n\n// D(p): the scaled horizontal displacement at rest position p (metres), level 0, through `samp`\n// (linear, repeat). Returns (D.x, D.z).\n\n\n// Jacobian determinant of the horizontal map x -> x + D(x) at rest position p, by central\n// differences d = texelMetres apart (texelMetres = patchSize / displacement width):\n//   dDa/dx = (D(p + (d, 0)).a - D(p - (d, 0)).a) / (2 d),  dDa/dz = (D(p + (0, d)).a - D(p - (0, d)).a) / (2 d)\n//   J = (1 + dDx/dx) (1 + dDz/dz) - (dDx/dz) (dDz/dx)\n// 1 on a flat sea, below 1 where the surface is compressed, at or below 0 where it folds.\n// Uses textureSampleLevel, so it is valid in a vertex shader and in non-uniform control flow.\n \n\n// Foam of this instant: 0 for J >= threshold, 1 for J <= threshold - softness, linear between.\n// softness must be > 0.\n \n\n// One step of the trail: the previous foam decays by exp(-deltaSeconds / lifetime) (to 1/e after\n// `lifetime` seconds) and never drops below this instant's coverage. deltaSeconds 0 keeps it.\n \n\n// (r, g) to store in the rg16float map: r a multiple of 1/1024, g = foam - r.\n \n\n// The foam value of a texel (or of a filtered sample) of the map: r + g.\n fn _vgsl_cce6b003__jacobianFoamUnpack(texel: vec2f) -> f32 {\n  return texel.x + texel.y;\n}\n\n// The foam amount, 0..1, at rest position p (metres): the same p given to fftOceanSample, not the\n// displaced world position. `samp` must filter linearly and repeat (the item's `sampler`).\n// Uses textureSampleLevel, so it is valid in a vertex shader and in non-uniform control flow.\n fn _vgsl_cce6b003__jacobianFoamSample(map: texture_2d<f32>, samp: sampler, patchSize: f32, p: vec2f) -> f32 {\n  return _vgsl_cce6b003__jacobianFoamUnpack(textureSampleLevel(map, samp, p / patchSize, 0.0).rg);\n}\n\n// --- Lace: the density drawn as foam --------------------------------------------------------------\n//\n// This item's own design, tuned by eye in the realistic-ocean example, not a paper's model. The cell\n// noise is S. Worley, \"A Cellular Texture Basis Function\", SIGGRAPH 1996.\n\n// How the density is worn into lace. Fill it with `jacobianFoamLaceUniform` (32 bytes).\n struct _vgsl_cce6b003__JacobianFoamLace {\n  // Unit direction the wind blows towards, world [x, z]: the lace is stretched along it.\n  windDirection: vec2f,\n  // Metres across one cell of the lace.\n  cellSize: f32,\n  // Length of a cell along the wind over its width across it (>= 1).\n  stretch: f32,\n  // Half-width of the erosion edge, in density units (> 0).\n  softness: f32,\n  _pad0: f32,\n  _pad1: f32,\n  _pad2: f32,\n}\n\n// Integer hash (pcg-style): identical on every GPU.\nfn _vgsl_cce6b003__jacobianFoamPcg2(v: vec2u) -> vec2u {\n  var q = v * 1664525u + 1013904223u;\n  q.x += q.y * 1664525u;\n  q.y += q.x * 1664525u;\n  q = q ^ (q >> vec2u(16u));\n  q.x += q.y * 1664525u;\n  q.y += q.x * 1664525u;\n  q = q ^ (q >> vec2u(16u));\n  return q;\n}\n\n// Two values in 0..1 for the integer cell c.\nfn _vgsl_cce6b003__jacobianFoamHash2(c: vec2f) -> vec2f {\n  return vec2f(_vgsl_cce6b003__jacobianFoamPcg2(bitcast<vec2u>(vec2i(c)))) * (1.0 / 4294967296.0);\n}\n\n// Value noise, 0..1, smooth between integer lattice points.\nfn _vgsl_cce6b003__jacobianFoamNoise(p: vec2f) -> f32 {\n  let i = floor(p);\n  let f = p - i;\n  let u = f * f * (3.0 - 2.0 * f);\n  let a = _vgsl_cce6b003__jacobianFoamHash2(i).x;\n  let b = _vgsl_cce6b003__jacobianFoamHash2(i + vec2f(1.0, 0.0)).x;\n  let c = _vgsl_cce6b003__jacobianFoamHash2(i + vec2f(0.0, 1.0)).x;\n  let d = _vgsl_cce6b003__jacobianFoamHash2(i + vec2f(1.0, 1.0)).x;\n  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);\n}\n\n// Distances to the nearest and second-nearest feature point of a jittered grid (Worley 1996):\n// 9 hashes.\nfn _vgsl_cce6b003__jacobianFoamCells(p: vec2f) -> vec2f {\n  let i = floor(p);\n  let f = p - i;\n  var f1 = 8.0;\n  var f2 = 8.0;\n  for (var y = -1; y <= 1; y++) {\n    for (var x = -1; x <= 1; x++) {\n      let o = vec2f(f32(x), f32(y));\n      let r = o + _vgsl_cce6b003__jacobianFoamHash2(i + o) - f;\n      let d = dot(r, r);\n      if (d < f1) {\n        f2 = f1;\n        f1 = d;\n      } else if (d < f2) {\n        f2 = d;\n      }\n    }\n  }\n  return sqrt(vec2f(f1, f2));\n}\n\n// Visible foam, 0..1, from the density (0..1) `jacobianFoamSample` returns at rest position p (metres,\n// the same p). The density erodes a lacy structure of cells and threads, so thin old foam keeps only\n// threads and fresh dense foam is solid with holes. `footprint` is the metres of water one pixel\n// covers; let it grow at grazing angles, e.g. sqrt(sqrt(pixel area) * long axis), so a pixel row that\n// squeezes the cells counts as large. Once it covers a good part of a cell the structure fades to a\n// lace of cells four times larger, then to its mean, so threads never shrink to single pixels.\n// Cost: 3 cell lookups and 4 value-noise lookups near the camera, one more cell lookup far away.\n fn _vgsl_cce6b003__jacobianFoamLace(lace: _vgsl_cce6b003__JacobianFoamLace, density: f32, p: vec2f, footprint: f32) -> f32 {\n  let size = lace.cellSize;\n  let warp = vec2f(_vgsl_cce6b003__jacobianFoamNoise(p / (3.1 * size)), _vgsl_cce6b003__jacobianFoamNoise(p / (3.1 * size) + 17.3)) - 0.5;\n  // Lace in wind axes, stretched along the wind: the trails behind a crest are streaks.\n  let along = vec2f(dot(p, lace.windDirection), dot(p, vec2f(-lace.windDirection.y, lace.windDirection.x)));\n  let q = along / (size * vec2f(lace.stretch, 1.0)) + 1.4 * warp;\n  let big = _vgsl_cce6b003__jacobianFoamCells(q);\n  let small = _vgsl_cce6b003__jacobianFoamCells(q * 2.1 + 5.1);\n  // 0 at the centre of a cell (the dark holes of the lace), 1 towards its edges (the threads).\n  let open = smoothstep(0.08, 0.62, big.x);\n  let openSmall = smoothstep(0.1, 0.6, small.x);\n  let blotch = _vgsl_cce6b003__jacobianFoamNoise(p / (2.2 * size));\n  let structure = saturate(0.55 * open + 0.2 * openSmall + 0.45 * blotch - 0.1);\n  // Density the point needs to show foam: low on threads, high inside cells.\n  // Above 1 in the middle of cells, so even the densest foam keeps a few holes.\n  let need = mix(1.15, 0.3, structure);\n  let soft = lace.softness;\n  let laceShown = smoothstep(need - soft, need + soft, density) * smoothstep(0.18, 0.4, density);\n  // Thin foam lets the water through: opacity grows with the density above what the point needs.\n  let laceOpacity = laceShown * (0.55 + 0.45 * smoothstep(need, need + 0.35, density));\n  let resolved = 1.0 - smoothstep(0.1, 0.4, footprint / size);\n  if (resolved >= 1.0) { return laceOpacity; }\n  // Farther out the same erosion on cells four times larger, so a whitecap 50 to 200 m away still\n  // breaks into streaks and holes instead of a solid sheet; past that, its mean.\n  let coarse = 4.0 * size;\n  let cq = along / (coarse * vec2f(lace.stretch, 1.0)) + 0.8 * warp;\n  let coarseOpen = smoothstep(0.1, 0.7, _vgsl_cce6b003__jacobianFoamCells(cq).x);\n  let coarseStructure = saturate(0.6 * coarseOpen + 0.5 * _vgsl_cce6b003__jacobianFoamNoise(p / (2.5 * coarse)) - 0.1);\n  let coarseNeed = mix(1.5, 0.5, coarseStructure);\n  // Thinner than the near lace: a far patch is a mix of foam and the water between its threads.\n  let coarseLace = smoothstep(coarseNeed - 0.15, coarseNeed + 0.15, density) * smoothstep(0.18, 0.4, density)\n    * (0.35 + 0.25 * coarseStructure);\n  let mean = smoothstep(0.45, 1.0, density) * 0.4;\n  let coarseResolved = 1.0 - smoothstep(0.1, 0.4, footprint / coarse);\n  return mix(mix(mean, coarseLace, coarseResolved), laceOpacity, resolved);\n}\n\n// vgsl-module: C:\\Users\\章和\\Documents\\Codex\\2026-12-06\\new-chat\\Chaoxi\\realistic-ocean\\sky-view-lut\\sky-view-lut.wgsl\n// Physically based clear sky: S. Hillaire, \"A Scalable and Production Ready Sky and Atmosphere\n// Rendering Technique\", EGSR 2020. Extracted from apps/docs/registry/examples/atmosphere/ (MIT), reduced to\n// the transmittance, multi-scattering and sky-view tables.\n//\n// Pure module: no bindings, no entry points. Inside it distances are kilometres with the planet\n// centre at the origin and y up; the observer stands at (0, observerHeight, 0). Directions are unit\n// vectors; `direction` points from the observer out into the sky and `sunDirection` towards the sun.\n// Radiance is relative to `sunIlluminance`; every output is linear.\n\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_PI: f32 = 3.14159265358979;\n// Samples of the planet-shadow test start this far (km) above the sample point.\n \n \n const _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_WIDTH: f32 = 192.0;\n const _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_HEIGHT: f32 = 108.0;\n\n// 128 bytes, eight rows of vec3f + f32. The caller's uniform; `skyViewLutUniform(sky)` fills it.\n struct _vgsl_1d0ab8be__SkyViewLut {\n  rayleighScattering: vec3f, rayleighScaleHeight: f32,\n  mieScattering: vec3f, mieScaleHeight: f32,\n  mieAbsorption: vec3f, mieG: f32,\n  ozoneAbsorption: vec3f, ozoneCenter: f32,\n  groundAlbedo: vec3f, ozoneWidth: f32,\n  sunIlluminance: vec3f, groundRadius: f32,\n  sunDirection: vec3f, atmosphereRadius: f32,\n  // Km from the planet centre: groundRadius + altitude / 1000.\n  observerHeight: f32, sunAngularRadius: f32, _pad0: f32, _pad1: f32,\n}\n\n// Scattering and extinction coefficients (per km) at one point.\n \n// Result of one integration along a ray: in-scattered luminance, transmittance to the ray's end, and\n// the fraction of light scattered once (the ratio of the multiple-scattering series).\n \n \n \n\n// ---------------------------------------------------------------------------------------------\n// What an experience calls.\n\n// Radiance of the sky seen along unit world `direction`, without the sun disc. Below the horizon\n// only the air between the observer and the ground: cover it, or clamp direction.y to 0 first.\n fn _vgsl_1d0ab8be__skyViewLutLuminance(sky: _vgsl_1d0ab8be__SkyViewLut, skyView: texture_2d<f32>, samp: sampler, direction: vec3f) -> vec3f {\n  let hitsGround = _vgsl_1d0ab8be__skyViewLutRaySphereRadial(sky.observerHeight, direction.y, sky.groundRadius) >= 0.0;\n  let lightViewCos = _vgsl_1d0ab8be__skyViewLutHorizontalCos(direction, sky.sunDirection);\n  let uv = _vgsl_1d0ab8be__skyViewLutSkyViewUv(sky, sky.observerHeight, direction.y, lightViewCos, hitsGround);\n  return textureSampleLevel(skyView, samp, uv, 0.0).rgb;\n}\n\n// Radiance of the sun disc along `direction`: sunIlluminance * T / solidAngle inside the disc,\n// smoothed over the outer 10% of its radius, 0 outside and 0 below the horizon. Not clamped.\n \n\n// Sunlight reaching the observer, per unit area facing the sun. Fades out as the disc sets: half\n// when its centre is on the horizon, 0 once the whole disc is below it.\n fn _vgsl_1d0ab8be__skyViewLutSunLight(sky: _vgsl_1d0ab8be__SkyViewLut, transmittance: texture_2d<f32>, samp: sampler) -> vec3f {\n  let r0 = sky.observerHeight;\n  let rg = sky.groundRadius;\n  // Cosine of the horizon's zenith angle.\n  let muH = -sqrt(max(0.0, (r0 - rg) * (r0 + rg))) / r0;\n  let a = sky.sunAngularRadius;\n  let visible = smoothstep(muH - a, muH + a, sky.sunDirection.y);\n  let t = _vgsl_1d0ab8be__skyViewLutTransmittance(sky, transmittance, samp, r0, max(sky.sunDirection.y, muH));\n  return sky.sunIlluminance * t * visible;\n}\n\n// Mean sky radiance of five directions (the zenith and four 30 degrees above the horizon, every\n// 90 degrees of azimuth from the sun's): the sky irradiance on a horizontal surface over pi, without\n// the sun. Five lookups: call it per vertex or once per frame.\n fn _vgsl_1d0ab8be__skyViewLutAmbient(sky: _vgsl_1d0ab8be__SkyViewLut, skyView: texture_2d<f32>, samp: sampler) -> vec3f {\n  let horizontal = vec2f(sky.sunDirection.x, sky.sunDirection.z);\n  let lengthSquared = dot(horizontal, horizontal);\n  var forward = vec2f(1.0, 0.0);\n  if (lengthSquared >= 1e-12) { forward = horizontal / sqrt(lengthSquared); }\n  let side = vec2f(-forward.y, forward.x);\n  let c = 0.8660254037844386; // cos 30 degrees\n  let s = 0.5;                // sin 30 degrees\n  var sum = _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(0.0, 1.0, 0.0));\n  sum += _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(c * forward.x, s, c * forward.y));\n  sum += _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(c * side.x, s, c * side.y));\n  sum += _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(-c * forward.x, s, -c * forward.y));\n  sum += _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, vec3f(-c * side.x, s, -c * side.y));\n  return sum * 0.2;\n}\n\n// NOT physical: an artistic fade of a distant surface into the sky just above the horizon, so a sea\n// does not end in a hard line. `direction` points from the eye to the surface point (unit);\n// `halfDistance` is the distance in metres at which half of `surface` has been replaced: the sky\n// takes 1 - 2^(-distance / halfDistance) of the result. Returns `surface` unchanged when\n// `distance <= 0` or `halfDistance <= 0`. A `direction` with no horizontal part (length under 1e-6)\n// fades towards the sun's azimuth, as skyViewLutLuminance reads such a direction (+x when the sun\n// has none either). Aerial perspective is not this: see the README.\n fn _vgsl_1d0ab8be__skyViewLutHorizonBlend(sky: _vgsl_1d0ab8be__SkyViewLut, skyView: texture_2d<f32>, samp: sampler, surface: vec3f, direction: vec3f, distance: f32, halfDistance: f32) -> vec3f {\n  if (distance <= 0.0 || halfDistance <= 0.0) { return surface; }\n  var towards = vec3f(direction.x, 0.003, direction.z);\n  let sun = vec2f(sky.sunDirection.x, sky.sunDirection.z);\n  let sunSquared = dot(sun, sun);\n  if (direction.x * direction.x + direction.z * direction.z < 1e-12) {\n    if (sunSquared >= 1e-12) {\n      towards = vec3f(sun.x, 0.0, sun.y) * inverseSqrt(sunSquared) + vec3f(0.0, 0.003, 0.0);\n    } else {\n      towards = vec3f(1.0, 0.003, 0.0);\n    }\n  }\n  let horizon = _vgsl_1d0ab8be__skyViewLutLuminance(sky, skyView, samp, normalize(towards));\n  return mix(surface, horizon, 1.0 - exp2(-distance / halfDistance));\n}\n\n// ---------------------------------------------------------------------------------------------\n// What the passes use.\n\n// Cosine between the horizontal parts of `a` and `b`; 1 when either has (almost) none.\n fn _vgsl_1d0ab8be__skyViewLutHorizontalCos(a: vec3f, b: vec3f) -> f32 {\n  let ha = vec2f(a.x, a.z);\n  let hb = vec2f(b.x, b.z);\n  let la = dot(ha, ha);\n  let lb = dot(hb, hb);\n  if (la < 1e-12 || lb < 1e-12) { return 1.0; }\n  return clamp(dot(ha, hb) / sqrt(la * lb), -1.0, 1.0);\n}\n\n// Nearest non-negative distance along unit `dir` from `origin` to the sphere of `radius` centred at\n// the origin, or -1 when the ray misses it. Written to keep its digits in f32: c = (r - R)(r + R)\n// instead of r^2 - R^2 (both about 4e7 here), and the near root as c / q instead of -b - sqrt(...).\n \n\n// The same distance for a ray from a point at radius `r` km on the y axis (the observer), with\n// `cosZenith` = dir.y. `r` is passed instead of taken as length(origin): near the planet's radius,\n// length(vec3f(0, r, 0)) can come back one f32 step (0.49 m) off at about a quarter of heights, which\n// moves a ground hit seen from a few metres up by 15 to 35%.\n fn _vgsl_1d0ab8be__skyViewLutRaySphereRadial(r: f32, cosZenith: f32, radius: f32) -> f32 {\n  let b = r * cosZenith;\n  let c = (r - radius) * (r + radius);\n  let delta = b * b - c;\n  if (delta < 0.0) { return -1.0; }\n  let root = sqrt(delta);\n  let q = -(b + select(-root, root, b >= 0.0));\n  if (q == 0.0) { return 0.0; }\n  let sol0 = q;\n  let sol1 = c / q;\n  if (sol0 < 0.0 && sol1 < 0.0) { return -1.0; }\n  if (sol0 < 0.0) { return max(0.0, sol1); }\n  if (sol1 < 0.0) { return max(0.0, sol0); }\n  return max(0.0, min(sol0, sol1));\n}\n\n \n\n// cosTheta = dot(dir, sunDir): 1 looking straight at the sun.\n \n\n// Cornette-Shanks; forward scattering peaks at cosTheta = 1.\n \n\n// Unit coordinate in [0, 1] to a coordinate that lands on the first and last texel centres.\n fn _vgsl_1d0ab8be__skyViewLutToSubUv(u: f32, resolution: f32) -> f32 { return (u + 0.5 / resolution) * (resolution / (resolution + 1.0)); }\n \n\n// Bruneton's parametrisation: u = distance to the top boundary, v = height. Used as is (no\n// half-texel correction); u = 1 is the ray that grazes the ground.\n fn _vgsl_1d0ab8be__skyViewLutTransmittanceUv(sky: _vgsl_1d0ab8be__SkyViewLut, viewHeight: f32, viewZenithCos: f32) -> vec2f {\n  let rg = sky.groundRadius;\n  let rt = sky.atmosphereRadius;\n  let h = sqrt(max(0.0, (rt - rg) * (rt + rg)));\n  let rho = sqrt(max(0.0, (viewHeight - rg) * (viewHeight + rg)));\n  let discriminant = viewHeight * viewHeight * (viewZenithCos * viewZenithCos - 1.0) + rt * rt;\n  let d = max(0.0, -viewHeight * viewZenithCos + sqrt(max(0.0, discriminant)));\n  let dMin = rt - viewHeight;\n  let dMax = rho + h;\n  return vec2f((d - dMin) / (dMax - dMin), rho / h);\n}\n\n// Inverse of skyViewLutTransmittanceUv, for the texel at `uv`.\n \n\n// Transmittance from height `viewHeight` (km from the centre) to the top of the atmosphere along\n// the direction with zenith cosine `viewZenithCos`. Below the horizon it clamps to the grazing ray.\n fn _vgsl_1d0ab8be__skyViewLutTransmittance(sky: _vgsl_1d0ab8be__SkyViewLut, transmittance: texture_2d<f32>, samp: sampler, viewHeight: f32, viewZenithCos: f32) -> vec3f {\n  return textureSampleLevel(transmittance, samp, _vgsl_1d0ab8be__skyViewLutTransmittanceUv(sky, viewHeight, viewZenithCos), 0.0).rgb;\n}\n\n// Psi(r, muS): multiple-scattering luminance for a unit sun. The published mapping (saturate then\n// sub-uv), which is not the exact inverse of the table's texel mapping; kept on purpose.\n \n\n// Sky-view table lookup: latitude folded at the horizon (v = 0.5) so the horizon keeps most texels;\n// u = 0 towards the sun's azimuth, u = 1 away from it.\n fn _vgsl_1d0ab8be__skyViewLutSkyViewUv(sky: _vgsl_1d0ab8be__SkyViewLut, viewHeight: f32, viewZenithCos: f32, lightViewCos: f32, hitsGround: bool) -> vec2f {\n  let rg = sky.groundRadius;\n  let vHorizon = sqrt(max(0.0, (viewHeight - rg) * (viewHeight + rg)));\n  let beta = acos(clamp(vHorizon / viewHeight, -1.0, 1.0));\n  let zenithHorizon = _vgsl_1d0ab8be__SKY_VIEW_LUT_PI - beta;\n  let viewZenith = acos(clamp(viewZenithCos, -1.0, 1.0));\n  var v = 0.0;\n  if (!hitsGround) {\n    v = 0.5 * (1.0 - sqrt(saturate(1.0 - viewZenith / zenithHorizon)));\n  } else {\n    v = 0.5 + 0.5 * sqrt(saturate((viewZenith - zenithHorizon) / beta));\n  }\n  let u = sqrt(saturate(0.5 - 0.5 * lightViewCos));\n  return vec2f(_vgsl_1d0ab8be__skyViewLutToSubUv(u, _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_WIDTH), _vgsl_1d0ab8be__skyViewLutToSubUv(v, _vgsl_1d0ab8be__SKY_VIEW_LUT_SKY_VIEW_HEIGHT));\n}\n\n// Inverse of skyViewLutSkyViewUv, for the texel at `uv`.\n \n\n// One pass of Hillaire's integrator along the ray from `origin` (km) in unit `dir` to the nearest of\n// the ground and the top of the atmosphere. `phases`: Rayleigh + Mie phases, else isotropic.\n// `ground`: add the sunlit ground where the ray ends on it. `multi`: add the multi-scatter term read\n// from `multiScatter` (any texture may be passed when false). Scales with sky.sunIlluminance.\n \n",
	reflection: /* @__PURE__ */ e([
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
		tm,
		r,
		cp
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
Q = {
	exposure: 3,
	windSpeed: 12,
	foamThreshold: .96,
	bloomIntensity: .025,
	cloudCoverage: .5
}, im = [
	1e3,
	120,
	15
], am = [
	.0028,
	.0145,
	.019
], om = [
	.9,
	.92,
	.93
], sm = [
	.06,
	.42,
	.36,
	.5
], cm = [
	.02,
	.07,
	.065,
	0
], lm = [
	.42,
	1,
	1,
	0
], um = [
	1,
	1,
	1.5,
	1
], dm = 51 * Math.PI / 180, eh = [
	1.02,
	1,
	.98
], th = [
	.001998,
	.001998,
	.001998
], nh = [
	.0022,
	.0022,
	.0022
], rh = [Math.cos(Math.PI / 10), Math.sin(Math.PI / 10)];
async function ih(e, t) {
	let n = [t.size[0], t.size[1]], r = t.exposure ?? Q.exposure, i = t.bloomIntensity ?? Q.bloomIntensity, a = -1, o = ua({ windDirection: t.windDirection ?? rh }), s = await ai(e, {
		patchSizes: im,
		smallWaveCutoff: .02,
		windSpeed: t.windSpeed ?? Q.windSpeed,
		...t.windDirection ? { windDirection: t.windDirection } : {}
	}), c = ui(s, { height: 34 }), l = await ca(e, {
		displacement: s.cascades[0].texture,
		patchSize: s.patchSizes[0],
		scale: [
			-16,
			34,
			-16
		],
		size: 1024,
		threshold: t.foamThreshold ?? Q.foamThreshold,
		softness: .06,
		lifetime: 5
	}), u = await il(e, {
		sunDirection: t.sunDirection,
		altitude: 4,
		medium: {
			mieScattering: th,
			mieAbsorption: nh
		}
	}), d = await lf(e, {
		sky: u,
		size: n,
		coverage: t.cloudCoverage ?? Q.cloudCoverage,
		seed: 3
	}), f = function(e, t) {
		let n = t.levels ?? 6, r = t.fireflySuppression ?? !1, i = t.intensity ?? .04, a = t.radius ?? 1;
		ds(i), ec(a);
		let o = O(e, {
			minFilter: "linear",
			magFilter: "linear",
			addressModeU: "clamp-to-edge",
			addressModeV: "clamp-to-edge"
		}), s = [t.size[0], t.size[1]], c = d(s), l = c.targets.length, u = !1;
		function d(t) {
			let s = ss(t, n), c = [], l = [];
			try {
				for (let t of s) c.push(P(e, {
					size: t,
					format: as,
					label: `pyramid-bloom-level-${c.length}`
				}));
				let n = c.map((n, i) => {
					let a = A(e, ns, {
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
					let r = c[n + 1], i = A(e, is, {
						label: `pyramid-bloom-up-${n}`,
						blend: os,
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
				}), d = A(e, es, {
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
				throw ls({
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
			if (t.format !== as) throw Error(`pyramid-bloom: the input must be ${as}, got ${t.format}.`);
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
				if (e.intensity !== void 0 && (ds(e.intensity), i = e.intensity, t.composite.set({ params: { intensity: i } })), e.radius !== void 0) {
					ec(e.radius), a = e.radius;
					for (let e of t.up) e.set({ params: { radius: a } });
				}
			},
			resize(e) {
				let t = f("resize");
				if (us(e), e[0] === s[0] && e[1] === s[1]) return;
				let n = d(e);
				c = n, s = [e[0], e[1]], l = n.targets.length, ls({
					effects: cs(t),
					targets: t.targets
				});
			},
			dispose() {
				if (u) return;
				u = !0;
				let e = c;
				c = void 0, e && ls({
					effects: cs(e),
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
	}), p = P(e, {
		size: n,
		format: "rgba16float",
		depth: "depth32float",
		label: "realistic-ocean-hdr"
	}), m = O(e, {
		minFilter: "linear",
		magFilter: "linear",
		addressModeU: "clamp-to-edge",
		addressModeV: "clamp-to-edge"
	}), h = le(e, {
		shader: up,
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
	}), g = le(e, {
		shader: rm,
		vertices: 1179648,
		cull: "none",
		depth: { compare: "greater" },
		label: "realistic-ocean-water",
		set: {
			sea: oi(s, {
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
			shading: lo({
				roughness: .22,
				scatterColor: am,
				foamColor: om,
				crestStrength: 0
			}),
			transmittance: u.transmittance,
			skyView: u.skyView,
			skySampler: u.sampler
		}
	}), S = A(e, em, {
		label: "realistic-ocean-tone-map",
		set: {
			hdr: p,
			bloom: f.texture,
			linearSampler: m
		}
	}), T = !1, U = (e) => {
		if (T) throw Error(`realisticOcean.${e}: the ocean was disposed.`);
	};
	return {
		hdr: p,
		encode(e, t, m) {
			if (U("encode"), m.size[0] !== n[0] || m.size[1] !== n[1]) throw RangeError(`realisticOcean.encode: output is ${m.size[0]} x ${m.size[1]}, the ocean was made for ${n[0]} x ${n[1]}; call resize first.`);
			let T = t.camera, V = Math.max(1, Math.round(T.position[1] * 2) / 2);
			V !== a && (a = V, u.set({ altitude: a }));
			let W = al(u), _ = uh(T, n, r, c, t.time);
			s.encode(e, t.time), l.encode(e, t.deltaSeconds), u.encode(e), d.encode(e, {
				time: t.time,
				camera: {
					position: T.position,
					rayForward: _.rayForward,
					rayRight: _.rayRight,
					rayUp: _.rayUp
				}
			}), h.set({
				scene: _,
				sky: W
			}), g.set({
				scene: _,
				sky: W,
				foamMap: l.texture,
				lace: o
			}), e.pass({
				target: p,
				clearDepth: 0
			}, (e) => {
				e.draw(h), e.draw(g);
			}), f.encodeBloom(e, p), S.set({ tone: {
				bloomIntensity: i,
				bloomScale: f.scale,
				encodeSrgb: +!m.format.endsWith("-srgb"),
				saturation: 1.25,
				balance: eh,
				vignette: .35
			} }), e.pass(m, S);
		},
		set(e) {
			U("set"), e.sunDirection && u.set({ sunDirection: e.sunDirection }), e.exposure !== void 0 && (r = e.exposure), e.bloomIntensity !== void 0 && (i = e.bloomIntensity), e.foamThreshold !== void 0 && l.set({ threshold: e.foamThreshold }), e.cloudCoverage !== void 0 && d.set({ coverage: e.cloudCoverage }), (e.windSpeed !== void 0 || e.windDirection !== void 0) && (s.set({
				...e.windSpeed === void 0 ? {} : { windSpeed: e.windSpeed },
				...e.windDirection ? { windDirection: e.windDirection } : {}
			}), e.windDirection && (o = ua({ windDirection: e.windDirection })), c = ui(s, { height: 34 }), l.reset());
		},
		resize(e) {
			U("resize"), (e[0] !== n[0] || e[1] !== n[1]) && (n = [e[0], e[1]], p.resize(n), f.resize(n), d.resize(n), h.set({ cloudView: d.view }), S.set({
				hdr: p,
				bloom: f.texture
			}));
		},
		reset() {
			U("reset"), l.reset();
		},
		dispose() {
			if (T) return;
			T = !0, h.dispose(), g.dispose(), S.dispose(), f.dispose(), d.dispose(), u.dispose(), l.dispose(), s.dispose();
			let e = p;
			if (e.destroy) e.destroy();
			else for (let e of p.colors) e.destroy();
		}
	};
}
var ah = (e, t) => [
	e[0] - t[0],
	e[1] - t[1],
	e[2] - t[2]
], oh = (e, t) => [
	e[1] * t[2] - e[2] * t[1],
	e[2] * t[0] - e[0] * t[2],
	e[0] * t[1] - e[1] * t[0]
], sh = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2], ch = (e) => {
	let t = Math.hypot(e[0], e[1], e[2]);
	return [
		e[0] / t,
		e[1] / t,
		e[2] / t
	];
}, lh = (e, t) => [
	e[0] * t,
	e[1] * t,
	e[2] * t
];
function uh(e, t, n, r, i = 0) {
	let a = e.position, o = ch(ah(e.target, a)), s = ch(oh(o, [
		0,
		1,
		0
	])), c = oh(s, o), l = t[0] / t[1], u = Math.tan((e.fov ?? 40) * Math.PI / 360), d = 1 / u, f = [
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
		-sh(s, a),
		-sh(c, a),
		sh(o, a),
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
		rayRight: lh(s, u * l),
		hazeDistance: 2500,
		rayUp: lh(c, u),
		roughness: .22,
		rayForward: o,
		exposure: n,
		slopeVariance: [
			r[0],
			r[1],
			r[2]
		],
		adaptation: .3333333333333333,
		glow: sm,
		bubbles: cm,
		extra: lm,
		gain: um,
		micro: [
			Math.cos(dm),
			Math.sin(dm),
			.19,
			1
		]
	};
}
// src/ocean-background.ts
var $ = !1, dh;
(async function() {
	if ($ || !navigator.gpu) return;
	let e = document.createElement("canvas");
	e.className = "ocean-background-canvas", e.setAttribute("aria-hidden", "true"), e.tabIndex = -1, document.body.prepend(e), document.body.classList.add("chaoxi-ocean-background"), document.documentElement.classList.add("chaoxi-ocean-background-active");
	let t, n, r, i, a, o = !1, s = () => {
		o || (o = !0, r?.(), a?.(), n?.dispose(), i?.(), t?.dispose(), e.remove(), document.body.classList.remove("chaoxi-ocean-background"), document.documentElement.classList.remove("chaoxi-ocean-background-active"));
	};
	dh = s;
	try {
		if (t = await ue(), $ || o) {
			t.dispose(), s();
			return;
		}
		let c = oe(t, e, {
			dpr: [1, 1.25],
			label: "chaoxi-ocean-background"
		});
		i = () => c.dispose();
		let l = () => [c.size[0], c.size[1]];
		if (n = await ih(t, {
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
		}), $ || o) {
			s();
			return;
		}
		let u = C(t), d = {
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
			$ || o || !n || n.encode(e, {
				time: t,
				deltaSeconds: r,
				camera: d
			}, c);
		}, p = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		if (a = c.onResize(() => {
			n?.resize(l()), p && ce(t, (e) => f(e, 0, 0));
		}), p) ce(t, (e) => f(e, 0, 0));
		else {
			let e = ne(t, (e) => {
				document.hidden || f(e, u.time, Math.min(u.deltaTime, .1));
			});
			r = () => e.stop();
		}
		t.lost.then(() => s());
	} catch (e) {
		console.warn("海景背景無法啟動：", e), s();
	}
})(), window.addEventListener("pagehide", () => {
	$ = !0, dh?.();
}, { once: !0 });
