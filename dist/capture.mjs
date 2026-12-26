import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, extname, join, normalize, relative, resolve, sep } from "node:path";
import { parseArgs, toUSVString } from "node:util";
import { lstat, mkdir, readFile, readdir, realpath, rename, rm, writeFile } from "node:fs/promises";
import { arch, platform, release } from "node:os";
import { Buffer as Buffer$1, constants } from "node:buffer";
import * as zlib from "node:zlib";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { clearTimeout, setTimeout } from "node:timers";
import { createServer } from "node:http";
import { lstatSync } from "node:fs";
// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/util.js
function getEnumValues(entries) {
	const numericValues = Object.values(entries).filter((v) => typeof v === "number");
	return Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
}
function joinValues(array, separator = "|") {
	return array.map((val) => stringifyPrimitive(val)).join(separator);
}
function jsonStringifyReplacer(_, value) {
	if (typeof value === "bigint") return value.toString();
	return value;
}
var Cached = class {
	constructor(getter) {
		this._getter = getter;
		this._value = void 0;
	}
	get value() {
		const getter = this._getter;
		if (getter !== void 0) {
			this._value = getter();
			this._getter = void 0;
		}
		return this._value;
	}
};
function cached(getter) {
	return new Cached(getter);
}
function nullish(input) {
	return input === null || input === void 0;
}
function cleanRegex(source) {
	const start = source.startsWith("^") ? 1 : 0;
	const end = source.endsWith("$") ? source.length - 1 : source.length;
	return source.slice(start, end);
}
function floatSafeRemainder(val, step) {
	const ratio = val / step;
	const roundedRatio = Math.round(ratio);
	const tolerance = 4 * Number.EPSILON * Math.max(Math.abs(ratio), 1);
	if (Math.abs(ratio - roundedRatio) < tolerance) return 0;
	return ratio - roundedRatio;
}
function assignProp(target, prop, value) {
	Object.defineProperty(target, prop, {
		value,
		writable: true,
		enumerable: true,
		configurable: true
	});
}
/**
* Whichever object a def's `shape` currently answers from: the one the caller passed until the first read, the frozen copy after it.
*
* Its keys and descriptors read without invoking anything, which is what lets a discriminated union check its discriminator, and the cycle walk read a shape, without resolving a getter that references the schema being constructed. A def that answers `shape` from an accessor of its own has none.
*/
function rawShape(def) {
	const desc = Object.getOwnPropertyDescriptor(def, "shape");
	return desc?.get ? desc.get.raw : desc?.value;
}
function sourceShape(schema) {
	return rawShape(schema._zod.def) ?? schema._zod.def.shape;
}
function deferProp(target, key, getter) {
	Object.defineProperty(target, key, {
		get() {
			const value = getter();
			assignProp(this, key, value);
			return value;
		},
		enumerable: true,
		configurable: true
	});
}
function putProp(target, key, value) {
	if (key in target) assignProp(target, key, value);
	else target[key] = value;
}
/**
* Copies `keys` of `source`'s shape onto `target`, each value passed through `wrap`.
*
* A key the source has resolved is copied through now, so the derived shape states it outright and nothing has to resolve it to learn what it holds. A key the source still defers stays deferred, and reads back through the source's own `shape`, so it resolves once and both shapes get that one schema.
*/
function mirrorShape(target, source, keys, wrap) {
	const raw = sourceShape(source);
	for (const key of keys) {
		const desc = Object.getOwnPropertyDescriptor(raw, key);
		if (!desc.enumerable) continue;
		if (desc.get) deferProp(target, key, () => {
			const value = source._zod.def.shape[key];
			return wrap ? wrap(value, key) : value;
		});
		else putProp(target, key, wrap ? wrap(desc.value, key) : desc.value);
	}
}
function mirrorProps(target, source) {
	for (const key of Reflect.ownKeys(source)) {
		const desc = Object.getOwnPropertyDescriptor(source, key);
		if (!desc.enumerable) continue;
		if (desc.get) deferProp(target, key, () => source[key]);
		else putProp(target, key, desc.value);
	}
}
function mergeDefs(...defs) {
	const mergedDescriptors = {};
	for (const def of defs) {
		const descriptors = Object.getOwnPropertyDescriptors(def);
		Object.assign(mergedDescriptors, descriptors);
	}
	return Object.defineProperties({}, mergedDescriptors);
}
function esc(str) {
	return JSON.stringify(str);
}
function slugify(input) {
	return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
const captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {};
function isObject(data) {
	return typeof data === "object" && data !== null && !Array.isArray(data);
}
const allowsEval = /* @__PURE__*/ cached(() => {
	if (globalConfig.jitless) return false;
	if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) return false;
	try {
		new Function("");
		return true;
	} catch (_) {
		return false;
	}
});
function isPlainObject(o) {
	if (isObject(o) === false) return false;
	const ctor = o.constructor;
	if (ctor === void 0) return true;
	if (typeof ctor !== "function") return true;
	const prot = ctor.prototype;
	if (isObject(prot) === false) return false;
	if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) return false;
	return true;
}
function shallowClone(o) {
	if (isPlainObject(o)) return { ...o };
	if (Array.isArray(o)) return [...o];
	if (o instanceof Map) return new Map(o);
	if (o instanceof Set) return new Set(o);
	return o;
}
const propertyKeyTypes = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function escapeRegex(str) {
	return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
	const cl = new inst._zod.constr(def ?? inst._zod.def);
	if (!def || params?.parent) cl._zod.parent = inst;
	return cl;
}
function normalizeParams(_params) {
	const params = _params;
	if (!params) return {};
	if (typeof params === "string") return { error: () => params };
	if (params?.message !== void 0) {
		if (params?.error !== void 0) throw new Error("Cannot specify both `message` and `error` params");
		params.error = params.message;
	}
	delete params.message;
	if (typeof params.error === "string") return {
		...params,
		error: () => params.error
	};
	return params;
}
function stringifyPrimitive(value) {
	if (typeof value === "bigint") return value.toString() + "n";
	if (typeof value === "string") return `"${value}"`;
	return `${value}`;
}
function optionalKeys(shape) {
	return Object.keys(shape).filter((k) => {
		return shape[k]._zod.optin !== void 0 && shape[k]._zod.optout === "optional";
	});
}
const NUMBER_FORMAT_RANGES = /*@__PURE__*/ (() => ({
	safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
	int32: [-0x80000000, 0x7fffffff],
	uint32: [0, 0xffffffff],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}))();
const BIGINT_FORMAT_RANGES = {
	int64: [/* @__PURE__*/ BigInt("-9223372036854775808"), /* @__PURE__*/ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__*/ BigInt(0), /* @__PURE__*/ BigInt("18446744073709551615")]
};
function pick(schema, mask) {
	const currDef = schema._zod.def;
	const checks = currDef.checks;
	if (checks && checks.length > 0) throw new Error(".pick() cannot be used on object schemas containing refinements");
	const newShape = {};
	mirrorShape(newShape, schema, maskedKeys(schema, mask));
	return clone(schema, mergeDefs(currDef, {
		shape: newShape,
		checks: []
	}));
}
function maskedKeys(schema, mask) {
	const raw = sourceShape(schema);
	const keys = [];
	for (const key of Reflect.ownKeys(mask)) {
		if (!Object.getOwnPropertyDescriptor(raw, key)?.enumerable) throw new Error(`Unrecognized key: "${String(key)}"`);
		if (mask[key]) keys.push(key);
	}
	return keys;
}
function omit(schema, mask) {
	const currDef = schema._zod.def;
	const checks = currDef.checks;
	if (checks && checks.length > 0) throw new Error(".omit() cannot be used on object schemas containing refinements");
	const omitted = new Set(maskedKeys(schema, mask));
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)).filter((key) => !omitted.has(key)));
	return clone(schema, mergeDefs(currDef, {
		shape: newShape,
		checks: []
	}));
}
function extend(schema, shape) {
	if (!isPlainObject(shape)) throw new Error("Invalid input to extend: expected a plain object");
	const checks = schema._zod.def.checks;
	if (checks && checks.length > 0) {
		const existingShape = sourceShape(schema);
		for (const key of Reflect.ownKeys(shape)) if (Object.getOwnPropertyDescriptor(existingShape, key) !== void 0) throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function extended(schema, shape) {
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)));
	mirrorProps(newShape, shape);
	return newShape;
}
function safeExtend(schema, shape) {
	if (!isPlainObject(shape)) throw new Error("Invalid input to safeExtend: expected a plain object");
	return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function merge(a, b) {
	if (!b?._zod?.def) throw new Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
	if (a._zod.def.checks?.length) throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
	const newShape = {};
	mirrorShape(newShape, a, Reflect.ownKeys(sourceShape(a)));
	mirrorShape(newShape, b, Reflect.ownKeys(sourceShape(b)));
	return clone(a, mergeDefs(a._zod.def, {
		shape: newShape,
		get catchall() {
			return b._zod.def.catchall;
		},
		checks: b._zod.def.checks ?? []
	}));
}
function partial(Class, schema, mask, name = "partial") {
	const checks = schema._zod.def.checks;
	if (checks && checks.length > 0) throw new Error(`.${name}() cannot be used on object schemas containing refinements`);
	const selected = mask ? new Set(maskedKeys(schema, mask)) : void 0;
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), Class && ((value, key) => selected && !selected.has(key) ? value : new Class({
		type: "optional",
		innerType: value
	})));
	return clone(schema, mergeDefs(schema._zod.def, {
		shape: newShape,
		checks: []
	}));
}
function required(Class, schema, mask) {
	const selected = mask ? new Set(maskedKeys(schema, mask)) : void 0;
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), (value, key) => selected && !selected.has(key) ? value : new Class({
		type: "nonoptional",
		innerType: value
	}));
	return clone(schema, mergeDefs(schema._zod.def, { shape: newShape }));
}
function aborted(x, startIndex = 0) {
	if (x.aborted === true) return true;
	for (let i = startIndex; i < x.issues.length; i++) if (x.issues[i]?.continue !== true) return true;
	return false;
}
function explicitlyAborted(x, startIndex = 0) {
	if (x.aborted === true) return true;
	for (let i = startIndex; i < x.issues.length; i++) if (x.issues[i]?.continue === false) return true;
	return false;
}
function prefixIssues(path, issues) {
	return issues.map((iss) => {
		var _a;
		(_a = iss).path ?? (_a.path = []);
		iss.path.unshift(path);
		return iss;
	});
}
function unwrapMessage(message) {
	return typeof message === "string" ? message : message?.message;
}
/** The leading size checks of `defChecks` that set an upper bound, each paired with it. */
function sizeCaps(defChecks) {
	const caps = [];
	for (const ch of defChecks ?? []) {
		const d = ch._zod.def;
		if (!/_(length|size)$|_equals$/.test(d.check)) break;
		const max = d.maximum ?? d.length ?? d.size;
		if (max >= 0) caps.push([max, ch]);
	}
	return caps;
}
function attachSchema(issues, start, inst) {
	var _a;
	for (let i = start; i < issues.length; i++) (_a = issues[i]).schema ?? (_a.schema = inst);
}
function finalizeIssue(iss, ctx, config) {
	var _a;
	const traits = iss.inst?._zod?.traits;
	if (traits?.has("$ZodType")) {
		if (traits.has("$ZodCheck")) (_a = iss).schema ?? (_a.schema = iss.inst);
		else iss.schema = iss.inst;
	}
	const schemaError = iss.schema !== iss.inst ? iss.schema?._zod.def?.error : void 0;
	const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(schemaError?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config.customError?.(iss)) ?? unwrapMessage(config.localeError?.(iss)) ?? "Invalid input";
	const full = {};
	for (const k of Object.keys(iss)) {
		if (k === "inst" || k === "schema" || k === "continue" || k === "input" || k === "__proto__") continue;
		full[k] = iss[k];
	}
	full.path ?? (full.path = []);
	full.message = message;
	if (ctx?.reportInput) full.input = iss.input;
	return full;
}
const highSurrogate = /[\uD800-\uDBFF]/;
function codePointLength(str) {
	const units = str.length;
	if (!highSurrogate.test(str)) return units;
	let count = units;
	for (let i = 0; i < units - 1; i++) if ((str.charCodeAt(i) & 64512) === 55296 && (str.charCodeAt(i + 1) & 64512) === 56320) {
		count--;
		i++;
	}
	return count;
}
function getLengthableOrigin(input) {
	if (Array.isArray(input)) return "array";
	if (typeof input === "string") return "string";
	return "unknown";
}
function parsedType(data) {
	const t = typeof data;
	switch (t) {
		case "number": return Number.isNaN(data) ? "nan" : "number";
		case "object": {
			if (data === null) return "null";
			if (Array.isArray(data)) return "array";
			const obj = data;
			if (obj && Object.getPrototypeOf(obj) !== Object.prototype && "constructor" in obj && obj.constructor) return obj.constructor.name;
		}
	}
	return t;
}
function issue(...args) {
	const [iss, input, inst] = args;
	if (typeof iss === "string") return {
		message: iss,
		code: "custom",
		input,
		inst
	};
	return { ...iss };
}
/**
* Installs a trait's members on its prototype. Each value builds that member for the instance on first read; the built value shadows the accessor as an own property, so a detached `const { parse } = schema` keeps working.
*
* Call this from a `proto` initializer, which runs once per prototype — never per instance.
*/
function members(proto, table) {
	for (const key in table) {
		const desc = Object.getOwnPropertyDescriptor(table, key);
		if (desc.get) Object.defineProperty(proto, key, {
			...desc,
			enumerable: false
		});
		else defineBound(proto, key, desc.value);
	}
}
/** Shadows a prototype member with an own value, so a getter that builds from the instance runs once. */
function own(inst, key, value, enumerable = true) {
	Object.defineProperty(inst, key, {
		configurable: true,
		writable: true,
		enumerable,
		value
	});
	return value;
}
/** Like {@link own}, for a member that was never an own data property and has to stay out of `Object.keys`. */
function hide(inst, key, value) {
	return own(inst, key, value, false);
}
/** Adds members a table derives from the instance: each builds on first read and shadows as own data, and assignment shadows the same way, as when these were own properties. */
/* @__NO_SIDE_EFFECTS__ */
function derived(computes, table) {
	for (const key in computes) {
		const compute = computes[key];
		Object.defineProperty(table, key, {
			configurable: true,
			enumerable: true,
			get() {
				return own(this, key, compute(this));
			},
			set(value) {
				own(this, key, value);
			}
		});
	}
	return table;
}
function defineBound(proto, key, fn) {
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			return this == null ? fn : own(this, key, fn.bind(this));
		},
		set(value) {
			own(this, key, value);
		}
	});
}
/** Returns the prototype to install on, or `undefined` if this group is already installed on it. */
function claim(inst, sentinel) {
	const proto = Object.getPrototypeOf(inst);
	return sentinel in proto ? void 0 : proto;
}
let installing;
let broke = false;
const breaker = {
	configurable: true,
	get() {
		broke = true;
	}
};
/**
* Installs a lazily-derived internal on the `_zod` prototype of `inst`'s
* constructor, computed from the internals object itself and cached there on
* first read. One accessor per constructor rather than one per instance.
*/
function defineLazyInternal(inst, key, compute) {
	const proto = Object.getPrototypeOf(inst._zod);
	if (key in proto && installing !== inst._zod) {
		installing = void 0;
		return;
	}
	installing = inst._zod;
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			Object.defineProperty(this, key, breaker);
			const outer = broke;
			broke = false;
			try {
				const value = compute(this);
				if (broke) delete this[key];
				else Object.defineProperty(this, key, {
					configurable: true,
					writable: true,
					value
				});
				broke = broke || outer;
				return value;
			} catch (err) {
				delete this[key];
				broke = broke || outer;
				throw err;
			}
		},
		set(value) {
			Object.defineProperty(this, key, {
				configurable: true,
				writable: true,
				value
			});
		}
	});
}
/**
* Installs `key` on `inst`'s prototype, computed by `make` on first read and cached there as an own
* data property. One accessor per constructor rather than one per instance, because an own accessor
* puts every instance after the first into v8 dictionary mode. The key doubles as the sentinel.
*/
function installLazyProp(inst, key, make, enumerable) {
	const proto = claim(inst, key);
	if (!proto) return;
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			const desc = {
				configurable: true,
				writable: true,
				enumerable,
				value: void 0
			};
			Object.defineProperty(this, key, desc);
			desc.value = make(this);
			Object.defineProperty(this, key, desc);
			return desc.value;
		},
		set(value) {
			Object.defineProperty(this, key, {
				configurable: true,
				writable: true,
				enumerable,
				value
			});
		}
	});
}
/** Marks the thunk `_catch` synthesises for a constant catch value. `Function.length` cannot tell that thunk from a user callback — rest and defaulted parameters both report arity 0 — and a user callback reads `ctx.error`, whose issues only finalize correctly against the caller's per-parse error map. Provenance can say what arity cannot. A plain string key rather than `Symbol.for`, whose call at module scope no bundler can prove pure — the same shape that anchored `urlCanParse` into every build. */
const CONSTANT_CATCH = "~constantCatch";
/** Wraps a constant catch value in a thunk tagged with {@link CONSTANT_CATCH}. */
function constantCatch(value) {
	const fn = () => value;
	fn[CONSTANT_CATCH] = true;
	return fn;
}
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/core.js
var _a$1;
const _zodDesc = {
	value: void 0,
	enumerable: false
};
let _E = "captureStackTrace" in Error ? Error : null;
function newError(Definition) {
	const E = _E;
	if (E) {
		const saved = E.stackTraceLimit;
		if (typeof saved === "number") {
			try {
				E.stackTraceLimit = 0;
			} catch {
				_E = null;
				return new Definition();
			}
			try {
				return new Definition();
			} finally {
				E.stackTraceLimit = saved;
			}
		}
	}
	return new Definition();
}
/* @__NO_SIDE_EFFECTS__ */
function $constructor(name, initializer, proto, params) {
	const zodProto = {};
	function Internals(def) {
		this.def = def;
		this.constr = _;
		this.traits = /* @__PURE__ */ new Set();
	}
	Internals.prototype = zodProto;
	const protoMembers = proto;
	const initialized = protoMembers && /* @__PURE__ */ new WeakSet();
	function init(inst, def) {
		if (!inst._zod) {
			_zodDesc.value = new Internals(def);
			try {
				Object.defineProperty(inst, "_zod", _zodDesc);
			} finally {
				_zodDesc.value = void 0;
			}
		} else if (inst._zod.traits.has(name)) return;
		inst._zod.traits.add(name);
		initializer(inst, def);
		if (initialized) {
			const own = Object.getPrototypeOf(inst);
			const ctorProto = inst._zod.constr.prototype;
			let up = own;
			while (up && up !== ctorProto) up = Object.getPrototypeOf(up);
			const target = up ?? own;
			if (!initialized.has(target)) {
				initialized.add(target);
				members(target, protoMembers);
			}
		}
		const proto = _.prototype;
		for (const k in proto) {
			if (!Object.prototype.hasOwnProperty.call(proto, k)) continue;
			if (!(k in inst)) inst[k] = proto[k].bind(inst);
		}
	}
	const Parent = params?.Parent ?? Object;
	class Definition extends Parent {}
	Object.defineProperty(Definition, "name", { value: name });
	function _(def) {
		const inst = params?.Parent ? newError(Definition) : this;
		init(inst, def);
		const deferred = inst._zod.deferred;
		if (deferred) {
			for (const fn of deferred) fn();
			inst._zod.deferred = void 0;
		}
		const pp = globalThis.__zod_globalConfig?.postProcessor;
		if (pp) pp(inst);
		return inst;
	}
	Object.defineProperty(_, "init", { value: init });
	Object.defineProperty(_, Symbol.hasInstance, { value: (inst) => {
		if (params?.Parent && inst instanceof params.Parent) return true;
		return inst?._zod?.traits?.has(name);
	} });
	Object.defineProperty(_, "name", { value: name });
	return _;
}
var $ZodAsyncError = class extends Error {
	constructor() {
		super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
	}
};
var $ZodEncodeError = class extends Error {
	constructor(name) {
		super(`Encountered unidirectional transform during encode: ${name}`);
		this.name = "ZodEncodeError";
	}
};
(_a$1 = globalThis).__zod_globalConfig ?? (_a$1.__zod_globalConfig = {});
const globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
	if (newConfig) Object.assign(globalConfig, newConfig);
	return globalConfig;
}
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/errors.js
function _getMessage() {
	const internals = this._zod;
	internals.message ?? (internals.message = JSON.stringify(internals.def, jsonStringifyReplacer, 2));
	return internals.message;
}
function _setMessage(value) {
	this._zod.message = value;
}
const _messageDesc = {
	get: _getMessage,
	set: _setMessage,
	enumerable: true,
	configurable: true
};
const _issuesDesc = {
	value: void 0,
	enumerable: false
};
const _installedToString = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
const initializer$1 = (inst, def) => {
	inst.name = "$ZodError";
	_issuesDesc.value = def;
	Object.defineProperty(inst, "issues", _issuesDesc);
	_issuesDesc.value = void 0;
	Object.defineProperty(inst, "message", _messageDesc);
	const proto = Object.getPrototypeOf(inst);
	if (!_installedToString.has(proto)) {
		_installedToString.add(proto);
		Object.defineProperty(proto, "toString", {
			configurable: true,
			enumerable: false,
			get() {
				const value = () => this.message;
				Object.defineProperty(this, "toString", {
					value,
					configurable: true,
					writable: true
				});
				return value;
			},
			set(value) {
				Object.defineProperty(this, "toString", {
					value,
					configurable: true,
					writable: true
				});
			}
		});
	}
};
const $ZodError = /* @__PURE__ */ $constructor("$ZodError", initializer$1);
/** Get-or-create `obj[key]` as an own data property. A path segment naming an inherited member
* ("toString", "constructor") would otherwise read through to the prototype, and assigning
* "__proto__" would hit the setter instead of creating a key. */
function node(obj, key, make) {
	if (!Object.prototype.hasOwnProperty.call(obj, key)) {
		if (key === "__proto__") Object.defineProperty(obj, key, {
			value: make(),
			writable: true,
			enumerable: true,
			configurable: true
		});
		else obj[key] = make();
	}
	return obj[key];
}
function flattenError(error, mapper = (issue) => issue.message) {
	const fieldErrors = {};
	const formErrors = [];
	for (const sub of error.issues) if (sub.path.length > 0) node(fieldErrors, sub.path[0], () => []).push(mapper(sub));
	else formErrors.push(mapper(sub));
	return {
		formErrors,
		fieldErrors
	};
}
function formatError(error, mapper = (issue) => issue.message) {
	const fieldErrors = { _errors: [] };
	const processError = (error, path = []) => {
		for (const issue of error.issues) if (issue.code === "invalid_union" && issue.errors.length) issue.errors.map((issues) => processError({ issues }, [...path, ...issue.path]));
		else if (issue.code === "invalid_key") processError({ issues: issue.issues }, [...path, ...issue.path]);
		else if (issue.code === "invalid_element") processError({ issues: issue.issues }, [...path, ...issue.path]);
		else {
			const fullpath = [...path, ...issue.path];
			if (fullpath.length === 0) fieldErrors._errors.push(mapper(issue));
			else {
				let curr = fieldErrors;
				let i = 0;
				while (i < fullpath.length) {
					const el = fullpath[i];
					const terminal = i === fullpath.length - 1;
					if (el === "_errors") {
						if (terminal) curr._errors.push(mapper(issue));
						i++;
						continue;
					}
					if (!Object.prototype.hasOwnProperty.call(curr, el)) Object.defineProperty(curr, el, {
						value: { _errors: [] },
						enumerable: true,
						writable: true,
						configurable: true
					});
					const node = curr[el];
					if (terminal) node._errors.push(mapper(issue));
					curr = node;
					i++;
				}
			}
		}
	};
	processError(error);
	return fieldErrors;
}
/** Format a ZodError as a human-readable string in the following form.
*
* From
*
* ```ts
* ZodError {
*   issues: [
*     {
*       expected: 'string',
*       code: 'invalid_type',
*       path: [ 'username' ],
*       message: 'Invalid input: expected string'
*     },
*     {
*       expected: 'number',
*       code: 'invalid_type',
*       path: [ 'favoriteNumbers', 1 ],
*       message: 'Invalid input: expected number'
*     }
*   ];
* }
* ```
*
* to
*
* ```
* username
*   ✖ Expected number, received string at "username
* favoriteNumbers[0]
*   ✖ Invalid input: expected number
* ```
*/
function toDotPath(_path) {
	const segs = [];
	const path = _path.map((seg) => typeof seg === "object" ? seg.key : seg);
	for (const seg of path) if (typeof seg === "number") segs.push(`[${seg}]`);
	else if (typeof seg === "symbol") segs.push(`[${JSON.stringify(String(seg))}]`);
	else if (/[^\w$]/.test(seg)) segs.push(`[${JSON.stringify(seg)}]`);
	else {
		if (segs.length) segs.push(".");
		segs.push(seg);
	}
	return segs.join("");
}
function prettifyError(error) {
	const lines = [];
	const issues = [...error.issues].sort((a, b) => (a.path ?? []).length - (b.path ?? []).length);
	for (const issue of issues) {
		lines.push(`✖ ${issue.message}`);
		if (issue.path?.length) lines.push(`  → at ${toDotPath(issue.path)}`);
	}
	return lines.join("\n");
}
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/parse.js
function finalizeParams(callee, params) {
	return {
		callee: params?.callee ?? callee,
		Err: params?.Err
	};
}
const _parse = (_Err) => {
	const fn = (schema, value, _ctx, _params) => {
		const ctx = _ctx ? {
			..._ctx,
			async: false
		} : { async: false };
		const result = schema._zod.run({
			value,
			issues: []
		}, ctx);
		if (result instanceof Promise) throw new $ZodAsyncError();
		if (result.issues.length) {
			const e = new ((_params?.Err) ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
			captureStackTrace(e, _params?.callee ?? fn);
			throw e;
		}
		return result.value;
	};
	return fn;
};
const _parseAsync = (_Err) => {
	const fn = async (schema, value, _ctx, params) => {
		const ctx = _ctx ? {
			..._ctx,
			async: true
		} : { async: true };
		let result = schema._zod.run({
			value,
			issues: []
		}, ctx);
		if (result instanceof Promise) result = await result;
		if (result.issues.length) {
			const e = new ((params?.Err) ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
			captureStackTrace(e, params?.callee ?? fn);
			throw e;
		}
		return result.value;
	};
	return fn;
};
const _safeParse = (_Err) => (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: false
	} : { async: false };
	const result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) throw new $ZodAsyncError();
	return result.issues.length ? failure(_Err, result.issues, ctx) : {
		success: true,
		data: result.value
	};
};
function failure(Err, issues, ctx) {
	let error;
	return {
		success: false,
		get error() {
			if (!error) {
				error = new Err(issues.map((iss) => finalizeIssue(iss, ctx, config())));
				issues = void 0;
				ctx = void 0;
			}
			return error;
		},
		set error(e) {
			error = e;
			issues = void 0;
			ctx = void 0;
		}
	};
}
const _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: true
	} : { async: true };
	let result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) result = await result;
	return result.issues.length ? failure(_Err, result.issues, ctx) : {
		success: true,
		data: result.value
	};
};
const COMPILE_INVALID = /* @__PURE__ */ Symbol.for("zod.compile.invalid");
const COMPILE_FALLBACK = /* @__PURE__ */ Symbol.for("zod.compile.fallback");
const validate = ((schema, value, _ctx) => {
	const validator = schema._zod.bag.validator;
	if (validator !== void 0) {
		if (validator(value) !== COMPILE_INVALID) return true;
		if (validator.definite === true && _ctx === void 0) return false;
	}
	return validateFallback(schema, value, _ctx);
});
function validateFallback(schema, value, _ctx) {
	const ctx = _ctx ? {
		..._ctx,
		async: false,
		abortEarly: true
	} : {
		async: false,
		abortEarly: true
	};
	const fallbackRun = schema._zod.bag.fallbackRun;
	let result;
	if (fallbackRun) {
		ctx[COMPILE_FALLBACK] = true;
		result = fallbackRun({
			value,
			issues: []
		}, ctx);
	} else result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) throw new $ZodAsyncError();
	return result.issues.length === 0;
}
const validateAsync$1 = async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: true,
		abortEarly: true
	} : {
		async: true,
		abortEarly: true
	};
	let result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) result = await result;
	return result.issues.length === 0;
};
const _encode = (_Err) => {
	const parse = _parse(_Err);
	const fn = (schema, value, _ctx, _params) => {
		const ctx = _ctx ? {
			..._ctx,
			direction: "backward"
		} : { direction: "backward" };
		return parse(schema, value, ctx, finalizeParams(fn, _params));
	};
	return fn;
};
const _decode = (_Err) => {
	const parse = _parse(_Err);
	const fn = (schema, value, _ctx, _params) => {
		return parse(schema, value, _ctx, finalizeParams(fn, _params));
	};
	return fn;
};
const _encodeAsync = (_Err) => {
	const parseAsync = _parseAsync(_Err);
	const fn = async (schema, value, _ctx, _params) => {
		const ctx = _ctx ? {
			..._ctx,
			direction: "backward"
		} : { direction: "backward" };
		return await parseAsync(schema, value, ctx, finalizeParams(fn, _params));
	};
	return fn;
};
const _decodeAsync = (_Err) => {
	const parseAsync = _parseAsync(_Err);
	const fn = async (schema, value, _ctx, _params) => {
		return await parseAsync(schema, value, _ctx, finalizeParams(fn, _params));
	};
	return fn;
};
const _safeEncode = (_Err) => (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		direction: "backward"
	} : { direction: "backward" };
	return _safeParse(_Err)(schema, value, ctx);
};
const _safeDecode = (_Err) => (schema, value, _ctx) => {
	return _safeParse(_Err)(schema, value, _ctx);
};
const _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		direction: "backward"
	} : { direction: "backward" };
	return _safeParseAsync(_Err)(schema, value, ctx);
};
const _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
	return _safeParseAsync(_Err)(schema, value, _ctx);
};
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/regexes.js
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link cuid2} instead.
* See https://github.com/paralleldrive/cuid.
*/
const cuid = /^[cC][0-9a-z]{6,}$/;
const cuid2 = /^[0-9a-z]+$/;
const ulid = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/;
const xid = /^[0-9a-vA-V]{20}$/;
const ksuid = /^[A-Za-z0-9]{27}$/;
const nanoid = /^[a-zA-Z0-9_-]{21}$/;
function nanoidOfLength(length) {
	return new RegExp(`^[a-zA-Z0-9_-]{${length}}$`);
}
/** ISO 8601-1 duration regex. Does not support the 8601-2 extensions like negative durations or fractional/negative components. */
const duration = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
/** A regex for any UUID-like identifier: 8-4-4-4-12 hex pattern */
const guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
/** Returns a regex for validating an RFC 9562/4122 UUID.
*
* @param version Optionally specify a version 1-8. If no version is specified, all versions are supported. */
const uuid$1 = (version) => {
	if (!version) return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
	return new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
};
/** Practical email validation */
const email$1 = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
const _emoji$1 = `^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$`;
function emoji() {
	return new RegExp(_emoji$1, "u");
}
const ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
const ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
const cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
const cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
const base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
const base64url = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/;
const httpProtocol = /^https?$/;
const e164 = /^\+[1-9]\d{6,14}$/;
const dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
/** Anchors a pattern source. The interpolation lives here rather than at the call site because
* esbuild will not drop a `@__PURE__` call whose own argument interpolates a variable, but it
* will drop `anchor(dateSource)`. Keeping it inline pinned `date` into every bundle. */
function anchor(source) {
	return new RegExp(`^${source}$`);
}
const date = /*@__PURE__*/ anchor(dateSource);
function timeSource(args) {
	const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
	return typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : args.seconds ? `${hhmm}:[0-5]\\d(?:\\.\\d+)?` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function time(args) {
	return new RegExp(`^${timeSource(args)}$`);
}
function datetime(args) {
	const opts = ["Z"];
	if (args.offset) opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
	const qualified = `${timeSource({
		precision: args.precision,
		seconds: true
	})}(?:${opts.join("|")})`;
	const timeRegex = args.local ? `${qualified}|${timeSource({ precision: args.precision })}` : qualified;
	return new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
const anyString = /^[\s\S]{0,}$/;
const integer = /^-?\d+$/;
const number$2 = /^-?\d+(?:\.\d+)?$/;
const boolean$1 = /^(?:true|false)$/i;
const _undefined$2 = /^undefined$/i;
const lowercase = /^[^A-Z]*$/;
const uppercase = /^[^a-z]*$/;
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/checks.js
const $ZodCheck = /*@__PURE__*/ $constructor("$ZodCheck", (inst, def) => {
	var _a;
	inst._zod ?? (inst._zod = {});
	inst._zod.def = def;
	(_a = inst._zod).onattach ?? (_a.onattach = []);
});
/** Default `when` for length-based checks: run only on non-nullish values with a `length`. */
const _whenHasLength = (payload) => {
	const val = payload.value;
	return !nullish(val) && val.length !== void 0;
};
const numericOriginMap = {
	number: "number",
	bigint: "bigint",
	object: "date"
};
const $ZodCheckLessThan = /*@__PURE__*/ $constructor("$ZodCheckLessThan", (inst, def) => {
	$ZodCheck.init(inst, def);
	const origin = numericOriginMap[typeof def.value];
	inst._zod.check = (payload) => {
		if (def.inclusive ? payload.value <= def.value : payload.value < def.value) return;
		payload.issues.push({
			origin: numericOriginMap[typeof payload.value] ?? origin,
			code: "too_big",
			maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
			input: payload.value,
			inclusive: def.inclusive,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckGreaterThan = /*@__PURE__*/ $constructor("$ZodCheckGreaterThan", (inst, def) => {
	$ZodCheck.init(inst, def);
	const origin = numericOriginMap[typeof def.value];
	inst._zod.check = (payload) => {
		if (def.inclusive ? payload.value >= def.value : payload.value > def.value) return;
		payload.issues.push({
			origin: numericOriginMap[typeof payload.value] ?? origin,
			code: "too_small",
			minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
			input: payload.value,
			inclusive: def.inclusive,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckMultipleOf = /*@__PURE__*/ $constructor("$ZodCheckMultipleOf", (inst, def) => {
	$ZodCheck.init(inst, def);
	inst._zod.check = (payload) => {
		if (typeof payload.value !== typeof def.value) throw new Error("Cannot mix number and bigint in multiple_of check.");
		if (typeof payload.value === "bigint" ? def.value !== BigInt(0) && payload.value % def.value === BigInt(0) : floatSafeRemainder(payload.value, def.value) === 0) return;
		payload.issues.push({
			origin: typeof payload.value,
			code: "not_multiple_of",
			divisor: def.value,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckNumberFormat = /*@__PURE__*/ $constructor("$ZodCheckNumberFormat", (inst, def) => {
	$ZodCheck.init(inst, def);
	def.format = def.format || "float64";
	const isInt = def.format?.includes("int");
	const origin = isInt ? "int" : "number";
	const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
	inst._zod.check = (payload) => {
		const input = payload.value;
		if (isInt) {
			if (!Number.isInteger(input)) {
				payload.issues.push({
					expected: origin,
					format: def.format,
					code: "invalid_type",
					continue: false,
					input,
					inst
				});
				return;
			}
			if (!Number.isSafeInteger(input)) {
				if (input > 0) payload.issues.push({
					input,
					code: "too_big",
					maximum: Number.MAX_SAFE_INTEGER,
					note: "Integers must be within the safe integer range.",
					inst,
					origin,
					inclusive: true,
					continue: !def.abort
				});
				else payload.issues.push({
					input,
					code: "too_small",
					minimum: Number.MIN_SAFE_INTEGER,
					note: "Integers must be within the safe integer range.",
					inst,
					origin,
					inclusive: true,
					continue: !def.abort
				});
				return;
			}
		}
		if (input < minimum) payload.issues.push({
			origin: "number",
			input,
			code: "too_small",
			minimum,
			inclusive: true,
			inst,
			continue: !def.abort
		});
		if (input > maximum) payload.issues.push({
			origin: "number",
			input,
			code: "too_big",
			maximum,
			inclusive: true,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckMaxLength = /*@__PURE__*/ $constructor("$ZodCheckMaxLength", (inst, def) => {
	var _a;
	$ZodCheck.init(inst, def);
	(_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		if ((typeof input === "string" && units > def.maximum ? codePointLength(input) : units) <= def.maximum) return;
		const origin = getLengthableOrigin(input);
		payload.issues.push({
			origin,
			code: "too_big",
			maximum: def.maximum,
			inclusive: true,
			input,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckMinLength = /*@__PURE__*/ $constructor("$ZodCheckMinLength", (inst, def) => {
	var _a;
	$ZodCheck.init(inst, def);
	(_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		if ((typeof input === "string" && units >= def.minimum && units < def.minimum * 2 ? codePointLength(input) : units) >= def.minimum) return;
		const origin = getLengthableOrigin(input);
		payload.issues.push({
			origin,
			code: "too_small",
			minimum: def.minimum,
			inclusive: true,
			input,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckLengthEquals = /*@__PURE__*/ $constructor("$ZodCheckLengthEquals", (inst, def) => {
	var _a;
	$ZodCheck.init(inst, def);
	(_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		const length = typeof input === "string" && units >= def.length && units <= def.length * 2 ? codePointLength(input) : units;
		if (length === def.length) return;
		const origin = getLengthableOrigin(input);
		const tooBig = length > def.length;
		payload.issues.push({
			origin,
			...tooBig ? {
				code: "too_big",
				maximum: def.length
			} : {
				code: "too_small",
				minimum: def.length
			},
			inclusive: true,
			exact: true,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckStringFormat = /*@__PURE__*/ $constructor("$ZodCheckStringFormat", (inst, def) => {
	var _a, _b;
	$ZodCheck.init(inst, def);
	if (def.pattern) (_a = inst._zod).check ?? (_a.check = (payload) => {
		def.pattern.lastIndex = 0;
		if (def.pattern.test(payload.value)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: def.format,
			input: payload.value,
			...def.pattern ? { pattern: def.pattern.toString() } : {},
			inst,
			continue: !def.abort
		});
	});
	else (_b = inst._zod).check ?? (_b.check = () => {});
});
const $ZodCheckRegex = /*@__PURE__*/ $constructor("$ZodCheckRegex", (inst, def) => {
	$ZodCheckStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		def.pattern.lastIndex = 0;
		if (def.pattern.test(payload.value)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "regex",
			input: payload.value,
			pattern: def.pattern.toString(),
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckLowerCase = /*@__PURE__*/ $constructor("$ZodCheckLowerCase", (inst, def) => {
	def.pattern ?? (def.pattern = lowercase);
	$ZodCheckStringFormat.init(inst, def);
});
const $ZodCheckUpperCase = /*@__PURE__*/ $constructor("$ZodCheckUpperCase", (inst, def) => {
	def.pattern ?? (def.pattern = uppercase);
	$ZodCheckStringFormat.init(inst, def);
});
const $ZodCheckIncludes = /*@__PURE__*/ $constructor("$ZodCheckIncludes", (inst, def) => {
	$ZodCheck.init(inst, def);
	const escapedRegex = escapeRegex(def.includes);
	def.pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position},}${escapedRegex}` : escapedRegex);
	inst._zod.check = (payload) => {
		if (payload.value.includes(def.includes, def.position)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "includes",
			includes: def.includes,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckStartsWith = /*@__PURE__*/ $constructor("$ZodCheckStartsWith", (inst, def) => {
	$ZodCheck.init(inst, def);
	const pattern = new RegExp(`^${escapeRegex(def.prefix)}.*`);
	def.pattern ?? (def.pattern = pattern);
	inst._zod.check = (payload) => {
		if (payload.value.startsWith(def.prefix)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "starts_with",
			prefix: def.prefix,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckEndsWith = /*@__PURE__*/ $constructor("$ZodCheckEndsWith", (inst, def) => {
	$ZodCheck.init(inst, def);
	const pattern = new RegExp(`.*${escapeRegex(def.suffix)}$`);
	def.pattern ?? (def.pattern = pattern);
	inst._zod.check = (payload) => {
		if (payload.value.endsWith(def.suffix)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "ends_with",
			suffix: def.suffix,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckOverwrite = /*@__PURE__*/ $constructor("$ZodCheckOverwrite", (inst, def) => {
	$ZodCheck.init(inst, def);
	inst._zod.check = (payload) => {
		payload.value = def.tx(payload.value);
	};
});
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/doc.js
var Doc = class {
	constructor(args = [], closed = {}) {
		this.content = [];
		this.indent = 0;
		this.args = args;
		this.closed = closed;
	}
	indented(fn) {
		this.indent += 1;
		try {
			fn(this);
		} finally {
			this.indent -= 1;
		}
	}
	write(arg) {
		if (typeof arg === "function") {
			arg(this, { execution: "sync" });
			arg(this, { execution: "async" });
			return;
		}
		const lines = arg.split("\n").filter((x) => x);
		const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
		const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
		for (const line of dedented) this.content.push(line);
	}
	compile() {
		const F = Function;
		const content = this?.content ?? [``];
		return new F(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {\n${content.join("\n")}\n};`)(...Object.values(this.closed));
	}
};
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/versions.js
const version = {
	major: 4,
	minor: 6,
	patch: 7
};
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/schemas.js
const $ZodType = /*@__PURE__*/ $constructor("$ZodType", (inst, def) => {
	var _a;
	inst ?? (inst = {});
	inst._zod.def = def;
	inst._zod.bag = inst._zod.bag || {};
	inst._zod.version = version;
	const defChecks = inst._zod.def.checks;
	const checks = inst._zod.traits.has("$ZodCheck") ? [inst, ...defChecks ?? []] : defChecks?.length ? [...defChecks] : [];
	for (const ch of checks) for (const fn of ch._zod.onattach) fn(inst);
	if (checks.length === 0) {
		(_a = inst._zod).deferred ?? (_a.deferred = []);
		inst._zod.deferred?.push(() => {
			inst._zod.run = inst._zod.parse;
		});
	} else {
		const runChecks = (payload, checks, ctx) => {
			if (payload.memo) return payload;
			let isAborted = aborted(payload);
			let asyncResult;
			for (const ch of checks) {
				if (ch._zod.def.when) {
					if (explicitlyAborted(payload)) continue;
					if (!ch._zod.def.when(payload)) continue;
				} else if (isAborted) continue;
				const currLen = payload.issues.length;
				const _ = ch._zod.check(payload);
				if (_ instanceof Promise && ctx?.async === false) throw new $ZodAsyncError();
				if (asyncResult || _ instanceof Promise) asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
					await _;
					if (payload.issues.length === currLen) return;
					attachSchema(payload.issues, currLen, inst);
					if (!isAborted) isAborted = aborted(payload, currLen);
				});
				else {
					if (payload.issues.length === currLen) continue;
					attachSchema(payload.issues, currLen, inst);
					if (!isAborted) isAborted = aborted(payload, currLen);
				}
			}
			if (asyncResult) return asyncResult.then(() => {
				return payload;
			});
			return payload;
		};
		const handleCanaryResult = (canary, payload, ctx) => {
			if (aborted(canary)) {
				canary.aborted = true;
				return canary;
			}
			const checkResult = runChecks(payload, checks, ctx);
			if (checkResult instanceof Promise) {
				if (ctx.async === false) throw new $ZodAsyncError();
				return checkResult.then((checkResult) => inst._zod.parse(checkResult, ctx));
			}
			return inst._zod.parse(checkResult, ctx);
		};
		inst._zod.run = (payload, ctx) => {
			if (ctx.skipChecks) return inst._zod.parse(payload, ctx);
			if (ctx.direction === "backward") {
				const canary = inst._zod.parse({
					value: payload.value,
					issues: []
				}, {
					...ctx,
					skipChecks: true
				});
				if (canary instanceof Promise) return canary.then((canary) => {
					return handleCanaryResult(canary, payload, ctx);
				});
				return handleCanaryResult(canary, payload, ctx);
			}
			const result = inst._zod.parse(payload, ctx);
			if (result instanceof Promise) {
				if (ctx.async === false) throw new $ZodAsyncError();
				return result.then((result) => runChecks(result, checks, ctx));
			}
			return runChecks(result, checks, ctx);
		};
	}
}, {
	get "~standard"() {
		return hide(this, "~standard", standardProps(this));
	},
	set "~standard"(value) {
		own(this, "~standard", value);
	}
});
/** The Standard Schema surface for `inst`. Shared so wrappers can extend it without forcing it. */
const toStandardResult = (r, ctx) => r.issues.length ? { issues: r.issues.map((iss) => finalizeIssue(iss, ctx, config())) } : { value: r.value };
async function validateAsync(inst, value) {
	const ctx = { async: true };
	return toStandardResult(await inst._zod.run({
		value,
		issues: []
	}, ctx), ctx);
}
function standardProps(inst) {
	return {
		validate: (value) => {
			const ctx = { async: false };
			try {
				const r = inst._zod.run({
					value,
					issues: []
				}, ctx);
				if (!(r instanceof Promise)) return toStandardResult(r, ctx);
			} catch (_) {}
			return validateAsync(inst, value);
		},
		vendor: "zod",
		version: 1
	};
}
const $ZodString = /*@__PURE__*/ $constructor("$ZodString", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = def.pattern ?? anyString;
	inst._zod.parse = (payload, _) => {
		if (def.coerce) try {
			payload.value = String(payload.value);
		} catch (_) {}
		if (typeof payload.value === "string") return payload;
		payload.issues.push({
			expected: "string",
			code: "invalid_type",
			input: payload.value,
			inst
		});
		return payload;
	};
});
const $ZodStringFormat = /*@__PURE__*/ $constructor("$ZodStringFormat", (inst, def) => {
	$ZodCheckStringFormat.init(inst, def);
	$ZodString.init(inst, def);
});
const $ZodGUID = /*@__PURE__*/ $constructor("$ZodGUID", (inst, def) => {
	def.pattern ?? (def.pattern = guid);
	$ZodStringFormat.init(inst, def);
});
const $ZodUUID = /*@__PURE__*/ $constructor("$ZodUUID", (inst, def) => {
	if (def.version) {
		const v = {
			v1: 1,
			v2: 2,
			v3: 3,
			v4: 4,
			v5: 5,
			v6: 6,
			v7: 7,
			v8: 8
		}[def.version];
		if (v === void 0) throw new Error(`Invalid UUID version: "${def.version}"`);
		def.pattern ?? (def.pattern = uuid$1(v));
	} else def.pattern ?? (def.pattern = uuid$1());
	$ZodStringFormat.init(inst, def);
});
const $ZodEmail = /*@__PURE__*/ $constructor("$ZodEmail", (inst, def) => {
	def.pattern ?? (def.pattern = email$1);
	$ZodStringFormat.init(inst, def);
});
function canParseURL(input) {
	try {
		if (typeof URL !== "undefined" && typeof URL.canParse === "function") return URL.canParse(input);
		new URL(input);
		return true;
	} catch {
		return false;
	}
}
function validateURL(trimmed, def) {
	if (!("normalize" in def) && !("hostname" in def) && !("protocol" in def)) return canParseURL(trimmed) || 2;
	return parseURLObject(trimmed, def);
}
/** Parses a URL while preserving the non-normalizing HTTP guard. */
function parseURLObject(trimmed, def) {
	if (!def.normalize && def.protocol?.source === httpProtocol.source && !/^https?:\/\//i.test(trimmed)) return 1;
	try {
		if (typeof URL !== "undefined") {
			const URLStatic = URL;
			if (typeof URLStatic.parse === "function") return URLStatic.parse(trimmed) ?? 2;
		}
		return new URL(trimmed);
	} catch {
		return 2;
	}
}
const asciiTabOrNewline = /[\t\n\r]/g;
/** The URL parser deletes every ASCII tab, LF and CR from its input before it parses, so `new URL("https://exa\nmple.com")` reports on `example.com`. Applying the same deletion to the returned value closes the half of that divergence which can move the host; the parser's other rewrite, stripping C0 controls at the edges, cannot. */
function stripTabAndNewline(value) {
	return value.replace(asciiTabOrNewline, "");
}
function urlHostnameOk(url, hostname) {
	hostname.lastIndex = 0;
	return hostname.test(url.hostname);
}
function urlProtocolOk(url, protocol) {
	protocol.lastIndex = 0;
	return protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol);
}
const $ZodURL = /*@__PURE__*/ $constructor("$ZodURL", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		try {
			const trimmed = payload.value.trim();
			const url = validateURL(trimmed, def);
			if (url === 1) {
				payload.issues.push({
					code: "invalid_format",
					format: "url",
					note: "Invalid URL format",
					input: payload.value,
					inst,
					continue: !def.abort
				});
				return;
			}
			if (url === 2) {
				payload.issues.push({
					code: "invalid_format",
					format: "url",
					input: payload.value,
					inst,
					continue: !def.abort
				});
				return;
			}
			if (url === true) {
				payload.value = stripTabAndNewline(trimmed);
				return;
			}
			if (def.hostname && !urlHostnameOk(url, def.hostname)) payload.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: def.hostname.source,
				input: payload.value,
				inst,
				continue: !def.abort
			});
			if (def.protocol && !urlProtocolOk(url, def.protocol)) payload.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: def.protocol.source,
				input: payload.value,
				inst,
				continue: !def.abort
			});
			payload.value = def.normalize ? url.href : stripTabAndNewline(trimmed);
			return;
		} catch (_) {
			payload.issues.push({
				code: "invalid_format",
				format: "url",
				input: payload.value,
				inst,
				continue: !def.abort
			});
		}
	};
});
const $ZodEmoji = /*@__PURE__*/ $constructor("$ZodEmoji", (inst, def) => {
	def.pattern ?? (def.pattern = emoji());
	$ZodStringFormat.init(inst, def);
});
const $ZodNanoID = /*@__PURE__*/ $constructor("$ZodNanoID", (inst, def) => {
	if (def.length !== void 0 && (!Number.isInteger(def.length) || def.length < 1)) throw new Error(`Invalid nanoid length: ${def.length}`);
	def.pattern ?? (def.pattern = def.length === void 0 ? nanoid : nanoidOfLength(def.length));
	$ZodStringFormat.init(inst, def);
});
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link $ZodCUID2} instead.
* See https://github.com/paralleldrive/cuid.
*/
const $ZodCUID = /*@__PURE__*/ $constructor("$ZodCUID", (inst, def) => {
	def.pattern ?? (def.pattern = cuid);
	$ZodStringFormat.init(inst, def);
});
const $ZodCUID2 = /*@__PURE__*/ $constructor("$ZodCUID2", (inst, def) => {
	def.pattern ?? (def.pattern = cuid2);
	$ZodStringFormat.init(inst, def);
});
const $ZodULID = /*@__PURE__*/ $constructor("$ZodULID", (inst, def) => {
	def.pattern ?? (def.pattern = ulid);
	$ZodStringFormat.init(inst, def);
});
const $ZodXID = /*@__PURE__*/ $constructor("$ZodXID", (inst, def) => {
	def.pattern ?? (def.pattern = xid);
	$ZodStringFormat.init(inst, def);
});
const $ZodKSUID = /*@__PURE__*/ $constructor("$ZodKSUID", (inst, def) => {
	def.pattern ?? (def.pattern = ksuid);
	$ZodStringFormat.init(inst, def);
});
const $ZodISODateTime = /*@__PURE__*/ $constructor("$ZodISODateTime", (inst, def) => {
	def.pattern ?? (def.pattern = datetime(def));
	$ZodStringFormat.init(inst, def);
});
const $ZodISODate = /*@__PURE__*/ $constructor("$ZodISODate", (inst, def) => {
	def.pattern ?? (def.pattern = date);
	$ZodStringFormat.init(inst, def);
});
const $ZodISOTime = /*@__PURE__*/ $constructor("$ZodISOTime", (inst, def) => {
	def.pattern ?? (def.pattern = time(def));
	$ZodStringFormat.init(inst, def);
});
const $ZodISODuration = /*@__PURE__*/ $constructor("$ZodISODuration", (inst, def) => {
	def.pattern ?? (def.pattern = duration);
	$ZodStringFormat.init(inst, def);
});
const $ZodIPv4 = /*@__PURE__*/ $constructor("$ZodIPv4", (inst, def) => {
	def.pattern ?? (def.pattern = ipv4);
	$ZodStringFormat.init(inst, def);
});
/** An IPv6 address is written with hex digits, colons and dots, and nothing else. The guard is what makes the check below an IPv6 check: `new URL("http://[...]")` parses an authority, not an address, so `@` and `\` re-delimit it and `"::@1\\"` validates against the host `0.0.0.1`. The URL parser also deletes ASCII tab, LF and CR rather than failing, which is how `"::1\n"` validated as `::1`. */
const ipv6Alphabet = /^[0-9a-fA-F:.]+$/;
function isValidIPv6(value) {
	if (!ipv6Alphabet.test(value)) return false;
	return canParseURL(`http://[${value}]`);
}
const $ZodIPv6 = /*@__PURE__*/ $constructor("$ZodIPv6", (inst, def) => {
	def.pattern ?? (def.pattern = ipv6);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (!isValidIPv6(payload.value)) payload.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCIDRv4 = /*@__PURE__*/ $constructor("$ZodCIDRv4", (inst, def) => {
	def.pattern ?? (def.pattern = cidrv4);
	$ZodStringFormat.init(inst, def);
});
function isValidCIDRv6(value) {
	const parts = value.split("/");
	if (parts.length !== 2) return false;
	const [address, prefix] = parts;
	if (!prefix) return false;
	const prefixNum = Number(prefix);
	if (`${prefixNum}` !== prefix) return false;
	if (prefixNum < 0 || prefixNum > 128) return false;
	return isValidIPv6(address);
}
const $ZodCIDRv6 = /*@__PURE__*/ $constructor("$ZodCIDRv6", (inst, def) => {
	def.pattern ?? (def.pattern = cidrv6);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (!isValidCIDRv6(payload.value)) payload.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
function isValidBase64(data) {
	if (data === "") return true;
	if (/\s/.test(data)) return false;
	if (data.length % 4 !== 0) return false;
	try {
		atob(data);
		return true;
	} catch {
		return false;
	}
}
const base64Charset = /^[0-9a-zA-Z+/]*={0,2}$/;
const $ZodBase64 = /*@__PURE__*/ $constructor("$ZodBase64", (inst, def) => {
	def.pattern ?? (def.pattern = base64Charset);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (isValidBase64(payload.value)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "base64",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const base64urlCharset = /^[A-Za-z0-9_-]*$/;
function isValidBase64URL(data) {
	if (!base64urlCharset.test(data)) return false;
	const base64 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
	return isValidBase64(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
}
const $ZodBase64URL = /*@__PURE__*/ $constructor("$ZodBase64URL", (inst, def) => {
	def.pattern ?? (def.pattern = base64urlCharset);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (isValidBase64URL(payload.value)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodE164 = /*@__PURE__*/ $constructor("$ZodE164", (inst, def) => {
	def.pattern ?? (def.pattern = e164);
	$ZodStringFormat.init(inst, def);
});
function isValidJWT(token, algorithm = null) {
	try {
		const tokensParts = token.split(".");
		if (tokensParts.length !== 3) return false;
		const [header] = tokensParts;
		if (!header) return false;
		const parsedHeader = JSON.parse(atob(header));
		if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT") return false;
		if (!parsedHeader.alg) return false;
		if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm)) return false;
		return true;
	} catch {
		return false;
	}
}
const $ZodJWT = /*@__PURE__*/ $constructor("$ZodJWT", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (isValidJWT(payload.value, def.alg)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodNumber = /*@__PURE__*/ $constructor("$ZodNumber", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = number$2;
	inst._zod.parse = (payload, _ctx) => {
		if (def.coerce) try {
			payload.value = Number(payload.value);
		} catch (_) {}
		const input = payload.value;
		if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) return payload;
		const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? String(input) : void 0 : void 0;
		payload.issues.push({
			expected: "number",
			code: "invalid_type",
			input,
			inst,
			...received ? { received } : {}
		});
		return payload;
	};
});
const $ZodNumberFormat = /*@__PURE__*/ $constructor("$ZodNumberFormat", (inst, def) => {
	$ZodCheckNumberFormat.init(inst, def);
	$ZodNumber.init(inst, def);
});
const $ZodBoolean = /*@__PURE__*/ $constructor("$ZodBoolean", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = boolean$1;
	inst._zod.parse = (payload, _ctx) => {
		if (def.coerce) try {
			payload.value = Boolean(payload.value);
		} catch (_) {}
		const input = payload.value;
		if (typeof input === "boolean") return payload;
		payload.issues.push({
			expected: "boolean",
			code: "invalid_type",
			input,
			inst
		});
		return payload;
	};
});
const $ZodUndefined = /*@__PURE__*/ $constructor("$ZodUndefined", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = _undefined$2;
	inst._zod.values = /* @__PURE__ */ new Set([void 0]);
	inst._zod.parse = (payload, _ctx) => {
		const input = payload.value;
		if (typeof input === "undefined") return payload;
		payload.issues.push({
			expected: "undefined",
			code: "invalid_type",
			input,
			inst
		});
		return payload;
	};
});
const $ZodUnknown = /*@__PURE__*/ $constructor("$ZodUnknown", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload) => payload;
});
const $ZodNever = /*@__PURE__*/ $constructor("$ZodNever", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, _ctx) => {
		payload.issues.push({
			expected: "never",
			code: "invalid_type",
			input: payload.value,
			inst
		});
		return payload;
	};
});
function capSize(inst, size) {
	const caps = sizeCaps(inst._zod.def.checks);
	if (!caps.length) return;
	const cap = Math.min(...caps.map((c) => c[0]));
	const parse = inst._zod.parse;
	inst._zod.parse = (payload, ctx) => {
		const n = size(payload.value);
		if (n > cap && !ctx?.skipChecks && ctx?.direction !== "backward") {
			for (const [max, ch] of sizeCaps(inst._zod.def.checks)) if (n > max && ch._zod.def.when(payload)) {
				const start = payload.issues.length;
				ch._zod.check(payload);
				payload.issues[start].continue = false;
				attachSchema(payload.issues, start, inst);
				return payload;
			}
		}
		return parse(payload, ctx);
	};
}
const arraySize = (input) => Array.isArray(input) ? input.length : -1;
function handleArrayResult(result, final, index) {
	if (result.issues.length) final.issues.push(...prefixIssues(index, result.issues));
	final.value[index] = result.value;
}
const $ZodArray = /*@__PURE__*/ $constructor("$ZodArray", (inst, def) => {
	$ZodType.init(inst, def);
	const memo = globalConfig.memoizer;
	memo?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		if (!Array.isArray(input)) {
			payload.issues.push({
				expected: "array",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		payload.value = memo ? memo.alloc(inst, payload, Array(input.length), ctx) : Array(input.length);
		const proms = [];
		const abortEarly = ctx?.abortEarly;
		for (let i = 0; i < input.length; i++) {
			const item = input[i];
			const result = def.element._zod.run({
				value: item,
				issues: []
			}, ctx);
			if (result instanceof Promise) proms.push(result.then((result) => handleArrayResult(result, payload, i)));
			else {
				handleArrayResult(result, payload, i);
				if (abortEarly && result.issues.length !== 0 && aborted(result)) break;
			}
		}
		if (proms.length) return Promise.all(proms).then(() => payload);
		return payload;
	};
	capSize(inst, arraySize);
});
function handlePropertyResult(result, final, key, input, optin, optout) {
	const isPresent = key in input;
	const isOptionalOut = optout === "optional";
	if (!isPresent && isOptionalOut && optin === "optional") return;
	if (result.issues.length) {
		if (optin !== void 0 && isOptionalOut && !isPresent) return;
		final.issues.push(...prefixIssues(key, result.issues));
	}
	if (!isPresent && optin === void 0) {
		if (!result.issues.length) final.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [key]
		});
		return;
	}
	if (result.value === void 0) {
		if (isPresent || optin === "defaulted" && !isOptionalOut) final.value[key] = void 0;
	} else final.value[key] = result.value;
}
const NO_SYMBOL_KEYS = [];
function normalizeDef(def) {
	const keys = Object.keys(def.shape);
	const ownSymbols = Object.getOwnPropertySymbols(def.shape);
	const symbolKeys = ownSymbols.length ? ownSymbols : NO_SYMBOL_KEYS;
	const allKeys = symbolKeys.length ? [...keys, ...symbolKeys] : keys;
	for (const k of allKeys) if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) throw new Error(`Invalid element at key "${String(k)}": expected a Zod schema`);
	const okeys = optionalKeys(def.shape);
	return {
		...def,
		allKeys,
		symbolKeys,
		keySet: new Set(keys),
		numKeys: keys.length,
		optionalKeys: new Set(okeys)
	};
}
function handleCatchall(proms, input, payload, ctx, def, inst, abortEarly) {
	const unrecognized = [];
	const keySet = def.keySet;
	const _catchall = def.catchall._zod;
	const t = _catchall.def.type;
	const optin = _catchall.optin;
	const optout = _catchall.optout;
	let seen = 0;
	for (const key in input) {
		if (abortEarly && payload.issues.length !== seen) {
			if (aborted(payload, seen)) break;
			seen = payload.issues.length;
		}
		if (keySet.has(key)) continue;
		if (key === "__proto__") {
			if (t === "never") unrecognized.push(key);
			continue;
		}
		if (t === "never") {
			unrecognized.push(key);
			continue;
		}
		const r = _catchall.run({
			value: input[key],
			issues: []
		}, ctx);
		if (r instanceof Promise) proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
		else handlePropertyResult(r, payload, key, input, optin, optout);
	}
	if (unrecognized.length) payload.issues.push({
		code: "unrecognized_keys",
		keys: unrecognized,
		input,
		inst,
		continue: true
	});
	if (!proms.length) return payload;
	return Promise.all(proms).then(() => {
		return payload;
	});
}
const $ZodObject = /*@__PURE__*/ $constructor("$ZodObject", (inst, def) => {
	$ZodType.init(inst, def);
	const desc = Object.getOwnPropertyDescriptor(def, "shape");
	const sh = desc?.get ? desc.get.raw : def.shape ?? {};
	if (sh) {
		const get = () => {
			const newSh = { ...sh };
			Object.defineProperty(def, "shape", { value: newSh });
			get.raw = newSh;
			return newSh;
		};
		get.raw = sh;
		Object.defineProperty(def, "shape", { get });
	}
	const _normalized = cached(() => normalizeDef(def));
	defineLazyInternal(inst, "propValues", (zod) => {
		const shape = zod.def.shape;
		const propValues = {};
		for (const key in shape) {
			const field = shape[key]._zod;
			if (field.values) {
				if (!Object.prototype.hasOwnProperty.call(propValues, key)) assignProp(propValues, key, /* @__PURE__ */ new Set());
				for (const v of field.values) propValues[key].add(v);
				if (field.optin !== void 0) propValues[key].add(void 0);
			}
		}
		return propValues;
	});
	const isObject$1 = isObject;
	const catchall = def.catchall;
	let value;
	const memo = globalConfig.memoizer;
	memo?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		value ?? (value = _normalized.value);
		const input = payload.value;
		if (!isObject$1(input)) {
			payload.issues.push({
				expected: "object",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
		const proms = [];
		const shape = value.shape;
		const abortEarly = ctx?.abortEarly;
		let seen = payload.issues.length;
		for (const key of value.allKeys) {
			if (abortEarly && payload.issues.length !== seen) {
				if (aborted(payload, seen)) break;
				seen = payload.issues.length;
			}
			if (key === "__proto__") continue;
			const el = shape[key];
			const optin = el._zod.optin;
			const optout = el._zod.optout;
			const r = el._zod.run({
				value: input[key],
				issues: []
			}, ctx);
			if (r instanceof Promise) proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
			else handlePropertyResult(r, payload, key, input, optin, optout);
		}
		if (!catchall) return proms.length ? Promise.all(proms).then(() => payload) : payload;
		return handleCatchall(proms, input, payload, ctx, _normalized.value, inst, abortEarly === true);
	};
});
const $ZodObjectJIT = /*@__PURE__*/ $constructor("$ZodObjectJIT", (inst, def) => {
	$ZodObject.init(inst, def);
	const superParse = inst._zod.parse;
	const _normalized = cached(() => normalizeDef(def));
	const memo = globalConfig.memoizer;
	const generateFastpass = (shape) => {
		const normalized = _normalized.value;
		const syms = normalized.symbolKeys;
		const doc = new Doc(["payload", "ctx"], {
			shape,
			inst,
			memo,
			syms
		});
		const parseStr = (k) => `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
		const prefixStr = (id, k) => `
          let ${id}_ab = false;
          for (let i = 0; i < ${id}.issues.length; i++) {
            const iss = ${id}.issues[i];
            iss.path = iss.path ? [${k}, ...iss.path] : [${k}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${id}_ab = true;
          }
          if (${id}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
		doc.write(`const input = payload.value;`);
		const ids = Object.create(null);
		let counter = 0;
		for (const key of normalized.allKeys) ids[key] = `key_${counter++}`;
		doc.write(memo ? `const newResult = memo.alloc(inst, payload, {}, ctx);` : `const newResult = {};`);
		for (const key of normalized.allKeys) {
			if (key === "__proto__") continue;
			const id = ids[key];
			const k = typeof key === "symbol" ? `syms[${syms.indexOf(key)}]` : esc(key);
			const isPresent = `${k} in input`;
			const schema = shape[key];
			const optin = schema?._zod?.optin;
			const isOptionalIn = optin !== void 0;
			const isOptionalOut = schema?._zod?.optout === "optional";
			doc.write(`const ${id} = ${parseStr(k)};`);
			if (isOptionalIn && isOptionalOut) {
				const assign = optin === "optional" ? `${id}_present` : `${id}.value !== undefined || ${id}_present`;
				doc.write(`
        const ${id}_present = ${isPresent};
        if (!${id}.issues.length || ${id}_present) {
          if (${id}.issues.length) {${prefixStr(id, k)}
          }

          if (${assign}) {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
			} else if (!isOptionalIn) doc.write(`
        const ${id}_present = ${isPresent};
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${id}_present) {
          newResult[${k}] = ${id}.value;
        }

      `);
			else {
				doc.write(`
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
      `);
				if (optin === "defaulted") doc.write(`newResult[${k}] = ${id}.value;`);
				else doc.write(`
        if (${id}.value !== undefined || ${isPresent}) {
          newResult[${k}] = ${id}.value;
        }
      `);
			}
		}
		doc.write(`payload.value = newResult;`);
		doc.write(`return payload;`);
		return doc.compile();
	};
	let fastpass;
	const isObject$2 = isObject;
	const jit = !globalConfig.jitless;
	const fastEnabled = jit && allowsEval.value;
	const catchall = def.catchall;
	let value;
	inst._zod.parse = (payload, ctx) => {
		value ?? (value = _normalized.value);
		const input = payload.value;
		if (!isObject$2(input)) {
			payload.issues.push({
				expected: "object",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
			if (!fastpass) fastpass = generateFastpass(def.shape);
			payload = fastpass(payload, ctx);
			if (!catchall) return payload;
			return handleCatchall([], input, payload, ctx, value, inst, ctx?.abortEarly === true);
		}
		return superParse(payload, ctx);
	};
});
function handleUnionResults(results, final, inst, ctx) {
	for (const result of results) if (result.issues.length === 0) {
		final.value = result.value;
		return final;
	}
	const nonaborted = results.filter((r) => !aborted(r));
	if (nonaborted.length === 1) {
		final.value = nonaborted[0].value;
		return nonaborted[0];
	}
	final.issues.push({
		code: "invalid_union",
		input: final.value,
		inst,
		errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
	});
	return final;
}
const $ZodUnion = /*@__PURE__*/ $constructor("$ZodUnion", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.options.some((o) => o._zod.optin === "defaulted") ? "defaulted" : zod.def.options.some((o) => o._zod.optin !== void 0) ? "optional" : void 0);
	defineLazyInternal(inst, "optout", (zod) => zod.def.options.some((o) => o._zod.optout === "optional") ? "optional" : void 0);
	defineLazyInternal(inst, "values", (zod) => {
		if (zod.def.options.every((o) => o._zod.values)) return new Set(zod.def.options.flatMap((option) => Array.from(option._zod.values)));
	});
	defineLazyInternal(inst, "pattern", (zod) => {
		if (zod.def.options.every((o) => o._zod.pattern)) {
			const patterns = zod.def.options.map((o) => o._zod.pattern);
			return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
		}
	});
	const first = def.options.length === 1 ? def.options[0]._zod.run : null;
	inst._zod.parse = (payload, ctx) => {
		if (first) return first(payload, ctx);
		let async = false;
		const results = [];
		for (const option of def.options) {
			const result = option._zod.run({
				value: payload.value,
				issues: []
			}, ctx);
			if (result instanceof Promise) {
				results.push(result);
				async = true;
			} else {
				if (result.issues.length === 0) return result;
				results.push(result);
			}
		}
		if (!async) return handleUnionResults(results, payload, inst, ctx);
		return Promise.all(results).then((results) => {
			return handleUnionResults(results, payload, inst, ctx);
		});
	};
});
function discriminatorMap(def) {
	const map = /* @__PURE__ */ new Map();
	for (const option of def.options) {
		const values = option._zod.propValues?.[def.discriminator];
		if (!values || values.size === 0) throw new Error(`Invalid discriminated union option at index "${def.options.indexOf(option)}"`);
		for (const value of values) if (map.has(value)) {
			if (value !== void 0) throw new Error(`Duplicate discriminator value "${String(value)}"`);
			map.set(value, null);
		} else map.set(value, option);
	}
	return map;
}
const $ZodDiscriminatedUnion = /*@__PURE__*/ $constructor("$ZodDiscriminatedUnion", (inst, def) => {
	def.inclusive = false;
	$ZodUnion.init(inst, def);
	const _super = inst._zod.parse;
	defineLazyInternal(inst, "propValues", (zod) => {
		const propValues = {};
		let undefinedCount = 0;
		for (const option of zod.def.options) {
			const pv = option._zod.propValues;
			if (!pv || Object.keys(pv).length === 0) throw new Error(`Invalid discriminated union option at index "${zod.def.options.indexOf(option)}"`);
			if (pv[zod.def.discriminator]?.has(void 0)) undefinedCount++;
			for (const [k, v] of Object.entries(pv)) {
				if (!Object.prototype.hasOwnProperty.call(propValues, k)) assignProp(propValues, k, /* @__PURE__ */ new Set());
				for (const val of v) propValues[k].add(val);
			}
		}
		if (!zod.def.unionFallback && undefinedCount > 1) propValues[zod.def.discriminator]?.delete(void 0);
		return propValues;
	});
	def.options.forEach((option, i) => {
		const propShape = rawShape(option._zod.def);
		if (propShape && !Object.prototype.hasOwnProperty.call(propShape, def.discriminator)) throw new Error(`Invalid discriminated union option at index "${i}"`);
	});
	const disc = cached(() => discriminatorMap(def));
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		if (!isObject(input)) {
			payload.issues.push({
				code: "invalid_type",
				expected: "object",
				input,
				inst
			});
			return payload;
		}
		const value = input?.[def.discriminator];
		const opt = disc.value.get(value);
		if (opt && (value !== void 0 || ctx.direction !== "backward")) return opt._zod.run(payload, ctx);
		if (def.unionFallback || ctx.direction === "backward") return _super(payload, ctx);
		payload.issues.push({
			code: "invalid_union",
			errors: [],
			note: "No matching discriminator",
			discriminator: def.discriminator,
			options: Array.from(disc.value.keys()).filter((value) => disc.value.get(value) !== null),
			input,
			path: [def.discriminator],
			inst
		});
		return payload;
	};
});
const $ZodIntersection = /*@__PURE__*/ $constructor("$ZodIntersection", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		const left = def.left._zod.run({
			value: input,
			issues: []
		}, ctx);
		const right = def.right._zod.run({
			value: input,
			issues: []
		}, ctx);
		if (left instanceof Promise || right instanceof Promise) return Promise.all([left, right]).then(([left, right]) => {
			return handleIntersectionResults(payload, left, right);
		});
		return handleIntersectionResults(payload, left, right);
	};
});
function mergeValues(a, b) {
	if (a === b) return {
		valid: true,
		data: a
	};
	if (a instanceof Date && b instanceof Date && +a === +b) return {
		valid: true,
		data: a
	};
	if (isPlainObject(a) && isPlainObject(b)) {
		const bKeys = Object.keys(b);
		const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
		const newObj = {
			...a,
			...b
		};
		if (Object.prototype.hasOwnProperty.call(newObj, "__proto__")) delete newObj.__proto__;
		for (const key of sharedKeys) {
			if (key === "__proto__") continue;
			const sharedValue = mergeValues(a[key], b[key]);
			if (!sharedValue.valid) return {
				valid: false,
				mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
			};
			newObj[key] = sharedValue.data;
		}
		return {
			valid: true,
			data: newObj
		};
	}
	if (Array.isArray(a) && Array.isArray(b)) {
		if (a.length !== b.length) return {
			valid: false,
			mergeErrorPath: []
		};
		const newArray = [];
		for (let index = 0; index < a.length; index++) {
			const sharedValue = mergeValues(a[index], b[index]);
			if (!sharedValue.valid) return {
				valid: false,
				mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
			};
			newArray.push(sharedValue.data);
		}
		return {
			valid: true,
			data: newArray
		};
	}
	return {
		valid: false,
		mergeErrorPath: []
	};
}
function handleIntersectionResults(result, left, right) {
	const unrecKeys = /* @__PURE__ */ new Map();
	let unrecIssue;
	const keyIssues = /* @__PURE__ */ new Map();
	const collect = (iss, side) => {
		let keys;
		if (iss.code === "unrecognized_keys" && !iss.path?.length) {
			unrecIssue ?? (unrecIssue = iss);
			keys = iss.keys;
		} else if (iss.code === "invalid_key" && iss.origin === "record" && iss.path?.length === 1) {
			const k = String(iss.path[0]);
			if (!keyIssues.has(k)) keyIssues.set(k, iss);
			keys = [k];
		} else return false;
		for (const k of keys) {
			if (!unrecKeys.has(k)) unrecKeys.set(k, {});
			unrecKeys.get(k)[side] = true;
		}
		return true;
	};
	for (const iss of left.issues) if (!collect(iss, "l")) result.issues.push(iss);
	for (const iss of right.issues) if (!collect(iss, "r")) result.issues.push(iss);
	const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
	if (bothKeys.length) {
		const aggregated = unrecIssue ? bothKeys.filter((k) => unrecIssue.keys.includes(k)) : [];
		if (aggregated.length) result.issues.push({
			...unrecIssue,
			keys: aggregated
		});
		for (const k of bothKeys) if (!aggregated.includes(k) && keyIssues.has(k)) result.issues.push(keyIssues.get(k));
	}
	const merged = mergeValues(left.value, right.value);
	if (!merged.valid) {
		if (aborted(result)) return result;
		throw new Error(`Unmergable intersection. Error path: ${JSON.stringify(merged.mergeErrorPath)}`);
	}
	result.value = merged.data;
	return result;
}
const $ZodTuple = /*@__PURE__*/ $constructor("$ZodTuple", (inst, def) => {
	$ZodType.init(inst, def);
	const items = def.items;
	const memo = globalConfig.memoizer;
	memo?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		if (!Array.isArray(input)) {
			payload.issues.push({
				input,
				inst,
				expected: "tuple",
				code: "invalid_type"
			});
			return payload;
		}
		payload.value = memo ? memo.alloc(inst, payload, [], ctx) : [];
		const proms = [];
		const optinStart = getTupleOptStart(items, "optin");
		const optoutStart = getTupleOptStart(items, "optout");
		if (!def.rest) {
			if (input.length < optinStart) {
				payload.issues.push({
					code: "too_small",
					minimum: optinStart,
					inclusive: true,
					input,
					inst,
					origin: "array"
				});
				return payload;
			}
			if (input.length > items.length) payload.issues.push({
				code: "too_big",
				maximum: items.length,
				inclusive: true,
				input,
				inst,
				origin: "array"
			});
		}
		const itemResults = new Array(items.length);
		const abortEarly = def.rest ? ctx?.abortEarly : void 0;
		let itemAborted = false;
		for (let i = 0; i < items.length; i++) {
			const r = items[i]._zod.run({
				value: input[i],
				issues: []
			}, ctx);
			if (r instanceof Promise) proms.push(r.then((rr) => {
				itemResults[i] = rr;
			}));
			else {
				itemResults[i] = r;
				if (abortEarly && !itemAborted && r.issues.length) itemAborted = aborted(r);
			}
		}
		if (def.rest && !itemAborted) {
			let i = items.length - 1;
			const rest = input.slice(items.length);
			let seen = payload.issues.length;
			for (const el of rest) {
				if (abortEarly && payload.issues.length !== seen) {
					if (aborted(payload, seen)) break;
					seen = payload.issues.length;
				}
				i++;
				const result = def.rest._zod.run({
					value: el,
					issues: []
				}, ctx);
				if (result instanceof Promise) proms.push(result.then((r) => handleTupleResult(r, payload, i)));
				else handleTupleResult(result, payload, i);
			}
		}
		if (proms.length) return Promise.all(proms).then(() => handleTupleResults(itemResults, payload, items, input, optoutStart));
		return handleTupleResults(itemResults, payload, items, input, optoutStart);
	};
});
function getTupleOptStart(items, key) {
	for (let i = items.length - 1; i >= 0; i--) if (!(key === "optin" ? items[i]._zod.optin !== void 0 : items[i]._zod.optout === "optional")) return i + 1;
	return 0;
}
function handleTupleResult(result, final, index) {
	if (result.issues.length) final.issues.push(...prefixIssues(index, result.issues));
	final.value[index] = result.value;
}
function handleTupleResults(itemResults, final, items, input, optoutStart) {
	for (let i = 0; i < items.length; i++) {
		const r = itemResults[i];
		const isPresent = i < input.length;
		if (!isPresent && i >= optoutStart && items[i]._zod.optin === "optional") {
			final.value.length = i;
			break;
		}
		if (r.issues.length) {
			if (!isPresent && i >= optoutStart) {
				final.value.length = i;
				break;
			}
			final.issues.push(...prefixIssues(i, r.issues));
		}
		final.value[i] = r.value;
	}
	for (let i = final.value.length - 1; i >= input.length; i--) if (items[i]._zod.optout === "optional" && final.value[i] === void 0) final.value.length = i;
	else break;
	return final;
}
const $ZodRecord = /*@__PURE__*/ $constructor("$ZodRecord", (inst, def) => {
	$ZodType.init(inst, def);
	const memo = globalConfig.memoizer;
	memo?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		if (!isPlainObject(input)) {
			payload.issues.push({
				expected: "record",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		const proms = [];
		const values = def.keyType._zod.values;
		if (values && !def.partial) {
			payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
			const recordKeys = /* @__PURE__ */ new Set();
			for (const key of values) if (typeof key === "string" || typeof key === "number" || typeof key === "symbol") {
				recordKeys.add(typeof key === "number" ? key.toString() : key);
				if (key === "__proto__") continue;
				const keyResult = def.keyType._zod.run({
					value: key,
					issues: []
				}, ctx);
				if (keyResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
				if (keyResult.issues.length) {
					payload.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
						input: key,
						path: [key],
						inst
					});
					continue;
				}
				const outKey = keyResult.value;
				if (outKey === "__proto__") continue;
				const result = def.valueType._zod.run({
					value: input[key],
					issues: []
				}, ctx);
				if (result instanceof Promise) proms.push(result.then((result) => {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}));
				else {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}
			}
			let unrecognized;
			for (const key in input) if (!recordKeys.has(key)) {
				if (def.mode === "loose") {
					if (key === "__proto__") continue;
					payload.value[key] = input[key];
				} else {
					unrecognized = unrecognized ?? [];
					unrecognized.push(key);
				}
			}
			if (unrecognized && unrecognized.length > 0) payload.issues.push({
				code: "unrecognized_keys",
				input,
				inst,
				keys: unrecognized,
				continue: true
			});
		} else {
			payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
			let unrecognized;
			for (const key of Reflect.ownKeys(input)) {
				if (key === "__proto__") continue;
				if (!Object.prototype.propertyIsEnumerable.call(input, key)) continue;
				let keyResult = def.keyType._zod.run({
					value: key,
					issues: []
				}, ctx);
				if (keyResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
				if (typeof key === "string" && number$2.test(key) && keyResult.issues.length) {
					const retryResult = def.keyType._zod.run({
						value: Number(key),
						issues: []
					}, ctx);
					if (retryResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
					if (retryResult.issues.length === 0) keyResult = retryResult;
				}
				if (keyResult.issues.length) {
					if (def.mode === "loose") payload.value[key] = input[key];
					else if (values) {
						unrecognized = unrecognized ?? [];
						unrecognized.push(key);
					} else payload.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
						input: key,
						path: [key],
						inst
					});
					continue;
				}
				const outKey = keyResult.value;
				if (outKey === "__proto__") continue;
				const result = def.valueType._zod.run({
					value: input[key],
					issues: []
				}, ctx);
				if (result instanceof Promise) proms.push(result.then((result) => {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}));
				else {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}
			}
			if (unrecognized && unrecognized.length > 0) payload.issues.push({
				code: "unrecognized_keys",
				input,
				inst,
				keys: unrecognized,
				continue: true
			});
		}
		if (proms.length) return Promise.all(proms).then(() => payload);
		return payload;
	};
});
const $ZodEnum = /*@__PURE__*/ $constructor("$ZodEnum", (inst, def) => {
	$ZodType.init(inst, def);
	const values = getEnumValues(def.entries);
	const valuesSet = new Set(values);
	inst._zod.values = valuesSet;
	defineLazyInternal(inst, "pattern", (zod) => {
		const patternValues = getEnumValues(zod.def.entries).filter((k) => propertyKeyTypes.has(typeof k));
		return new RegExp(patternValues.length ? `^(${patternValues.map((o) => escapeRegex(o.toString())).join("|")})$` : "^[^\\s\\S]$");
	});
	inst._zod.parse = (payload, _ctx) => {
		const input = payload.value;
		if (valuesSet.has(input)) return payload;
		payload.issues.push({
			code: "invalid_value",
			values,
			input,
			inst
		});
		return payload;
	};
});
const $ZodLiteral = /*@__PURE__*/ $constructor("$ZodLiteral", (inst, def) => {
	$ZodType.init(inst, def);
	const values = new Set(def.values);
	inst._zod.values = values;
	defineLazyInternal(inst, "pattern", (zod) => {
		const vals = zod.def.values;
		return new RegExp(vals.length ? `^(${vals.map((o) => typeof o === "string" ? escapeRegex(o) : o ? escapeRegex(o.toString()) : String(o)).join("|")})$` : "^[^\\s\\S]$");
	});
	inst._zod.parse = (payload, _ctx) => {
		const input = payload.value;
		if (values.has(input)) return payload;
		payload.issues.push({
			code: "invalid_value",
			values: def.values,
			input,
			inst
		});
		return payload;
	};
});
const $ZodTransform = /*@__PURE__*/ $constructor("$ZodTransform", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "optional";
	globalConfig.memoizer?.guard(inst);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") throw new $ZodEncodeError(inst.constructor.name);
		const _out = def.transform(payload.value, payload);
		if (ctx.async) return (_out instanceof Promise ? _out : Promise.resolve(_out)).then((output) => {
			payload.value = output;
			return payload;
		});
		if (_out instanceof Promise) throw new $ZodAsyncError();
		payload.value = _out;
		return payload;
	};
});
function handleOptionalResult(payload, result) {
	payload.value = result.issues.length ? void 0 : result.value;
	return payload;
}
const $ZodOptional = /*@__PURE__*/ $constructor("$ZodOptional", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
	inst._zod.optout = "optional";
	defineLazyInternal(inst, "values", (zod) => {
		const values = zod.def.innerType._zod.values;
		return values ? /* @__PURE__ */ new Set([...values, void 0]) : void 0;
	});
	defineLazyInternal(inst, "pattern", (zod) => {
		const pattern = zod.def.innerType._zod.pattern;
		return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		if (payload.value === void 0) {
			if (def.innerType._zod.optin !== "defaulted") return payload;
			const result = def.innerType._zod.run({
				value: payload.value,
				issues: []
			}, ctx);
			if (result instanceof Promise) return result.then((result) => handleOptionalResult(payload, result));
			return handleOptionalResult(payload, result);
		}
		return def.innerType._zod.run(payload, ctx);
	};
});
const $ZodExactOptional = /*@__PURE__*/ $constructor("$ZodExactOptional", (inst, def) => {
	$ZodOptional.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	defineLazyInternal(inst, "pattern", (zod) => zod.def.innerType._zod.pattern);
	inst._zod.parse = (payload, ctx) => {
		return def.innerType._zod.run(payload, ctx);
	};
});
const $ZodNullable = /*@__PURE__*/ $constructor("$ZodNullable", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
	defineLazyInternal(inst, "pattern", (zod) => {
		const pattern = zod.def.innerType._zod.pattern;
		return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : void 0;
	});
	defineLazyInternal(inst, "values", (zod) => {
		return zod.def.innerType._zod.values ? /* @__PURE__ */ new Set([...zod.def.innerType._zod.values, null]) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		if (payload.value === null) return payload;
		return def.innerType._zod.run(payload, ctx);
	};
});
const $ZodDefault = /*@__PURE__*/ $constructor("$ZodDefault", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "defaulted";
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		if (payload.value === void 0) {
			payload.value = def.defaultValue;
			/**
			* $ZodDefault returns the default value immediately in forward direction.
			* It doesn't pass the default value into the validator ("prefault"). There's no reason to pass the default value through validation. The validity of the default is enforced by TypeScript statically. Otherwise, it's the responsibility of the user to ensure the default is valid. In the case of pipes with divergent in/out types, you can specify the default on the `in` schema of your ZodPipe to set a "prefault" for the pipe.   */
			return payload;
		}
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then((result) => handleDefaultResult(result, def));
		return handleDefaultResult(result, def);
	};
});
function handleDefaultResult(payload, def) {
	if (payload.value === void 0) payload.value = def.defaultValue;
	return payload;
}
const $ZodPrefault = /*@__PURE__*/ $constructor("$ZodPrefault", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "defaulted";
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		if (payload.value === void 0) payload.value = def.defaultValue;
		return def.innerType._zod.run(payload, ctx);
	};
});
const $ZodNonOptional = /*@__PURE__*/ $constructor("$ZodNonOptional", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => {
		const v = zod.def.innerType._zod.values;
		return v ? new Set([...v].filter((x) => x !== void 0)) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then((result) => handleNonOptionalResult(result, inst));
		return handleNonOptionalResult(result, inst);
	};
});
function handleNonOptionalResult(payload, inst) {
	if (!payload.issues.length && payload.value === void 0) payload.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: payload.value,
		inst
	});
	return payload;
}
function handleCatchResult(payload, result, def, ctx) {
	if (!result.issues.length) {
		payload.value = result.value;
		if (result.memo) payload.memo = true;
		return payload;
	}
	payload.value = def.catchValue({
		...result,
		value: payload.value,
		error: { issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config())) },
		input: payload.value
	});
	return payload;
}
const $ZodCatch = /*@__PURE__*/ $constructor("$ZodCatch", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		const result = def.innerType._zod.run({
			value: payload.value,
			issues: []
		}, ctx);
		if (result instanceof Promise) return result.then((result) => handleCatchResult(payload, result, def, ctx));
		return handleCatchResult(payload, result, def, ctx);
	};
});
const $ZodPipe = /*@__PURE__*/ $constructor("$ZodPipe", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => zod.def.in._zod.values);
	defineLazyInternal(inst, "optin", (zod) => zod.def.in._zod.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.out._zod.optout);
	defineLazyInternal(inst, "propValues", (zod) => zod.def.in._zod.propValues);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") {
			const right = def.out._zod.run(payload, ctx);
			if (right instanceof Promise) return right.then((right) => handlePipeResult(right, def.in, ctx));
			return handlePipeResult(right, def.in, ctx);
		}
		const left = def.in._zod.run(payload, ctx);
		if (left instanceof Promise) return left.then((left) => handlePipeResult(left, def.out, ctx));
		return handlePipeResult(left, def.out, ctx);
	};
});
function handlePipeResult(left, next, ctx) {
	if (left.issues.some((iss) => iss.code !== "unrecognized_keys")) {
		left.aborted = true;
		return left;
	}
	return next._zod.run({
		value: left.value,
		issues: left.issues
	}, ctx);
}
const $ZodReadonly = /*@__PURE__*/ $constructor("$ZodReadonly", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "propValues", (zod) => zod.def.innerType._zod.propValues);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType?._zod?.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType?._zod?.optout);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then(handleReadonlyResult);
		return handleReadonlyResult(result);
	};
});
function handleReadonlyResult(payload) {
	if (!payload.memo) payload.value = Object.freeze(payload.value);
	return payload;
}
const $ZodCustom = /*@__PURE__*/ $constructor("$ZodCustom", (inst, def) => {
	$ZodCheck.init(inst, def);
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, _) => {
		return payload;
	};
	inst._zod.check = (payload) => {
		const input = payload.value;
		const r = def.fn(input);
		if (r instanceof Promise) return r.then((r) => handleRefineResult(r, payload, input, inst));
		handleRefineResult(r, payload, input, inst);
	};
});
function handleRefineResult(result, payload, input, inst) {
	if (!result) {
		const _iss = {
			code: "custom",
			input,
			inst,
			path: [...inst._zod.def.path ?? []],
			continue: !inst._zod.def.abort
		};
		if (inst._zod.def.params) _iss.params = inst._zod.def.params;
		payload.issues.push(issue(_iss));
	}
}
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/memoizer.js
var $ZodCyclicError = class extends Error {
	constructor() {
		super(`Cannot parse a reference cycle that closes through a transform`);
		this.name = "ZodCyclicError";
	}
};
/** Keyed off the context object every schema in one parse call already shares. */
const STATE = "~memo";
const NO_ISSUES = [];
function isRef(value) {
	return value !== null && typeof value === "object";
}
function cloneIssues(issues) {
	return issues.map((iss) => iss.path ? {
		...iss,
		path: iss.path.slice()
	} : { ...iss });
}
const recursive = /*@__PURE__*/ new WeakMap();
/** What the walk established, in order of certainty: ordered so the strongest answer among children wins. */
const NONE = 0;
const ASSUMED = 1;
const PROVEN = 2;
/** Whether this schema's subtree contains a cycle, so one parse can re-enter it. */
function isRecursive(inst, stack, resolve) {
	const cached = recursive.get(inst);
	if (cached !== void 0) return cached ? PROVEN : NONE;
	if (stack.has(inst)) return PROVEN;
	stack.add(inst);
	let result = NONE;
	const check = (child) => {
		if (result !== PROVEN && child?._zod) {
			const answer = isRecursive(child, stack, resolve);
			if (answer > result) result = answer;
		}
	};
	const shape = (sh, spread) => {
		let answer = NONE;
		for (const key of Reflect.ownKeys(sh)) {
			const desc = Object.getOwnPropertyDescriptor(sh, key);
			if (spread && !desc.enumerable) continue;
			const child = desc.get ? ASSUMED : desc.value?._zod ? isRecursive(desc.value, stack, resolve) : NONE;
			if (child > answer) answer = child;
		}
		return answer;
	};
	const merge = (answer) => {
		if (answer > result) result = answer;
	};
	const def = inst._zod.def;
	switch (def.type) {
		case "object": {
			const raw = rawShape(def);
			merge(raw ? shape(raw, true) : ASSUMED);
			check(def.catchall);
			break;
		}
		case "array":
			check(def.element);
			break;
		case "tuple":
			for (const el of def.items) check(el);
			check(def.rest);
			break;
		case "record":
		case "map":
			check(def.keyType);
			check(def.valueType);
			break;
		case "set":
			check(def.valueType);
			break;
		case "union":
			for (const el of def.options) check(el);
			break;
		case "intersection":
			check(def.left);
			check(def.right);
			break;
		case "optional":
		case "nullable":
		case "default":
		case "prefault":
		case "catch":
		case "readonly":
		case "nonoptional":
		case "promise":
		case "success":
			check(def.innerType);
			break;
		case "pipe":
			check(def.in);
			check(def.out);
			break;
		case "function":
			check(def.input);
			check(def.output);
			break;
		case "lazy": {
			const inner = def._cachedInner ?? (resolve ? inst._zod.innerType : void 0);
			merge(inner ? isRecursive(inner, stack, false) : ASSUMED);
			break;
		}
		case "template_literal":
		case "string":
		case "number":
		case "int":
		case "boolean":
		case "bigint":
		case "symbol":
		case "undefined":
		case "null":
		case "void":
		case "never":
		case "any":
		case "unknown":
		case "date":
		case "nan":
		case "enum":
		case "literal":
		case "file":
		case "transform":
		case "custom": break;
		default: for (const key in def) {
			const desc = Object.getOwnPropertyDescriptor(def, key);
			if (!desc || desc.get) continue;
			const value = desc.value;
			if (!value || typeof value !== "object") continue;
			if (value._zod) check(value);
			else if (Array.isArray(value)) for (const el of value) check(el);
		}
	}
	stack.delete(inst);
	return settle(inst, result);
}
/** An assumed answer must not outlive the resolution that settles it, so only a certain one is cached. */
function settle(inst, answer) {
	if (answer !== ASSUMED) recursive.set(inst, answer === PROVEN);
	return answer;
}
function bucketFor(state, inst) {
	let bucket = state.buckets.get(inst);
	if (!bucket) {
		bucket = /* @__PURE__ */ new WeakMap();
		state.buckets.set(inst, bucket);
	}
	return bucket;
}
let handoff;
const open = [];
const memo = {
	alloc(_inst, payload, empty) {
		const bucket = handoff;
		if (!bucket) return empty;
		handoff = void 0;
		const entry = {
			value: empty,
			issues: null
		};
		bucket.set(payload.value, entry);
		open.push(entry);
		return empty;
	},
	guard(inst) {
		var _a;
		(_a = inst._zod).deferred ?? (_a.deferred = []);
		inst._zod.deferred.push(() => {
			const base = inst._zod.parse;
			const wrapped = (payload, ctx) => {
				if (ctx.direction !== "backward" && isBackEdge(ctx, payload.value)) throw new $ZodCyclicError();
				return base(payload, ctx);
			};
			inst._zod.parse = wrapped;
			if (inst._zod.run === base) inst._zod.run = wrapped;
		});
	},
	attach(inst) {
		var _a;
		let isRecursiveInst;
		let rechecked = false;
		let lastCtx;
		let lastBucket;
		(_a = inst._zod).deferred ?? (_a.deferred = []);
		inst._zod.deferred.push(() => {
			const base = inst._zod.parse;
			const wrapped = (payload, ctx) => {
				if (isRecursiveInst === void 0) {
					const walked = isRecursive(inst, /* @__PURE__ */ new Set(), false);
					if (walked === NONE) {
						inst._zod.parse = base;
						if (inst._zod.run === wrapped) inst._zod.run = base;
						return base(payload, ctx);
					}
					if (walked === PROVEN || rechecked) isRecursiveInst = true;
					else rechecked = true;
				}
				const input = payload.value;
				if (!isRef(input)) return base(payload, ctx);
				let state = ctx[STATE];
				if (!state) {
					state = {
						buckets: /* @__PURE__ */ new WeakMap(),
						backEdges: void 0
					};
					ctx[STATE] = state;
				}
				let bucket;
				if (lastCtx === ctx) bucket = lastBucket;
				else {
					bucket = bucketFor(state, inst);
					lastCtx = ctx;
					lastBucket = bucket;
				}
				const hit = bucket.get(input);
				if (hit) {
					payload.value = hit.value;
					if (hit.issues) {
						if (hit.issues.length) payload.issues.push(...cloneIssues(hit.issues));
					} else {
						payload.memo = true;
						state.backEdges ?? (state.backEdges = /* @__PURE__ */ new WeakSet());
						state.backEdges.add(hit.value);
					}
					return payload;
				}
				handoff = bucket;
				const depth = open.length;
				const result = base(payload, ctx);
				handoff = void 0;
				const entry = open.length > depth ? open.pop() : void 0;
				if (result instanceof Promise) return result.then((r) => {
					if (entry) entry.issues = r.issues.length ? cloneIssues(r.issues) : NO_ISSUES;
					return r;
				});
				if (entry) entry.issues = result.issues.length ? cloneIssues(result.issues) : NO_ISSUES;
				return result;
			};
			inst._zod.parse = wrapped;
			if (inst._zod.run === base) inst._zod.run = wrapped;
		});
	}
};
/** The memoizer that gives containers cycle support. `zod` installs it by default; `zod/mini` opts in with `config({ memoizer: memoizer() })`. */
function memoizer() {
	return memo;
}
/** Whether this value is a node a back-edge resolved to before it finished. */
function isBackEdge(ctx, value) {
	const backEdges = ctx[STATE]?.backEdges;
	return backEdges !== void 0 && isRef(value) && backEdges.has(value);
}
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/locales/en.js
const error = () => {
	const Sizable = {
		string: {
			unit: "characters",
			verb: "to have"
		},
		file: {
			unit: "bytes",
			verb: "to have"
		},
		array: {
			unit: "items",
			verb: "to have"
		},
		set: {
			unit: "items",
			verb: "to have"
		},
		map: {
			unit: "entries",
			verb: "to have"
		}
	};
	function getSizing(origin) {
		return Sizable[origin] ?? null;
	}
	const FormatDictionary = {
		regex: "input",
		email: "email address",
		url: "URL",
		emoji: "emoji",
		uuid: "UUID",
		uuidv4: "UUIDv4",
		uuidv6: "UUIDv6",
		nanoid: "nanoid",
		guid: "GUID",
		cuid: "cuid",
		cuid2: "cuid2",
		ulid: "ULID",
		xid: "XID",
		ksuid: "KSUID",
		datetime: "ISO datetime",
		date: "ISO date",
		time: "ISO time",
		duration: "ISO duration",
		ipv4: "IPv4 address",
		ipv6: "IPv6 address",
		mac: "MAC address",
		cidrv4: "IPv4 range",
		cidrv6: "IPv6 range",
		base64: "base64-encoded string",
		base64url: "base64url-encoded string",
		json_string: "JSON string",
		e164: "E.164 number",
		currency_code: "currency code",
		credit_card: "credit card number",
		iban: "IBAN",
		jwt: "JWT",
		template_literal: "input"
	};
	const TypeDictionary = { nan: "NaN" };
	function getTypeName(type, input) {
		if (type === "number" && typeof input === "number" && !Number.isFinite(input)) return String(input);
		return TypeDictionary[type] ?? type;
	}
	return (issue) => {
		switch (issue.code) {
			case "invalid_type": return `Invalid input: expected ${getTypeName(issue.expected)}, received ${getTypeName(parsedType(issue.input), issue.input)}`;
			case "invalid_value":
				if (issue.values.length === 1) return `Invalid input: expected ${stringifyPrimitive(issue.values[0])}`;
				return `Invalid option: expected one of ${joinValues(issue.values, "|")}`;
			case "too_big": {
				const adj = issue.exact ? "exactly " : issue.inclusive ? "<=" : "<";
				const sizing = getSizing(issue.origin);
				if (sizing) return `Too big: expected ${issue.origin ?? "value"} to have ${adj}${issue.maximum.toString()} ${sizing.unit ?? "elements"}`;
				return `Too big: expected ${issue.origin ?? "value"} to be ${adj}${issue.maximum.toString()}`;
			}
			case "too_small": {
				const adj = issue.exact ? "exactly " : issue.inclusive ? ">=" : ">";
				const sizing = getSizing(issue.origin);
				if (sizing) return `Too small: expected ${issue.origin} to have ${adj}${issue.minimum.toString()} ${sizing.unit}`;
				return `Too small: expected ${issue.origin} to be ${adj}${issue.minimum.toString()}`;
			}
			case "invalid_format": {
				const _issue = issue;
				if (_issue.format === "starts_with") return `Invalid string: must start with "${_issue.prefix}"`;
				if (_issue.format === "ends_with") return `Invalid string: must end with "${_issue.suffix}"`;
				if (_issue.format === "includes") return `Invalid string: must include "${_issue.includes}"`;
				if (_issue.format === "regex") return `Invalid string: must match pattern ${_issue.pattern}`;
				return `Invalid ${FormatDictionary[_issue.format] ?? issue.format}`;
			}
			case "not_multiple_of": return `Invalid number: must be a multiple of ${issue.divisor}`;
			case "unrecognized_keys": return `Unrecognized key${issue.keys.length > 1 ? "s" : ""}: ${joinValues(issue.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${issue.origin}`;
			case "invalid_union":
				if (issue.options && Array.isArray(issue.options) && issue.options.length > 0) return `Invalid discriminator value. Expected ${issue.options.map((o) => `'${o}'`).join(" | ")}`;
				if (issue.inclusive === false) return "Invalid input: more than one option matched";
				return "Invalid input";
			case "invalid_element": return `Invalid value in ${issue.origin}`;
			default: return `Invalid input`;
		}
	};
};
function en_default() {
	return { localeError: error() };
}
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/registries.js
var _a;
var $ZodRegistry = class {
	constructor() {
		this._map = /* @__PURE__ */ new WeakMap();
		this._idmap = /* @__PURE__ */ new Map();
	}
	add(schema, ..._meta) {
		const meta = _meta[0];
		this._map.set(schema, meta);
		if (meta && typeof meta === "object" && "id" in meta) this._idmap.set(meta.id, schema);
		return this;
	}
	clear() {
		this._map = /* @__PURE__ */ new WeakMap();
		this._idmap = /* @__PURE__ */ new Map();
		return this;
	}
	remove(schema) {
		const meta = this._map.get(schema);
		if (meta && typeof meta === "object" && "id" in meta) this._idmap.delete(meta.id);
		this._map.delete(schema);
		return this;
	}
	get(schema) {
		const p = schema._zod.parent;
		if (p) {
			const pm = { ...this.get(p) ?? {} };
			delete pm.id;
			const f = {
				...pm,
				...this._map.get(schema)
			};
			return Object.keys(f).length ? f : void 0;
		}
		return this._map.get(schema);
	}
	has(schema) {
		return this._map.has(schema);
	}
};
function registry() {
	return new $ZodRegistry();
}
(_a = globalThis).__zod_globalRegistry ?? (_a.__zod_globalRegistry = registry());
const globalRegistry = globalThis.__zod_globalRegistry;
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/api.js
function snapshotChecks(def) {
	if (def.checks) def.checks = [...def.checks];
	return def;
}
// @__NO_SIDE_EFFECTS__
function _string(Class, params) {
	return new Class(snapshotChecks({
		type: "string",
		...normalizeParams(params)
	}));
}
// @__NO_SIDE_EFFECTS__
function _email(Class, params) {
	return new Class({
		type: "string",
		format: "email",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _guid(Class, params) {
	return new Class({
		type: "string",
		format: "guid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uuid(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uuidv4(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v4",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uuidv6(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v6",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uuidv7(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v7",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _url(Class, params) {
	return new Class({
		type: "string",
		format: "url",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _emoji(Class, params) {
	return new Class({
		type: "string",
		format: "emoji",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _nanoid(Class, params) {
	return new Class({
		type: "string",
		format: "nanoid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link _cuid2} instead.
* See https://github.com/paralleldrive/cuid.
*/
// @__NO_SIDE_EFFECTS__
function _cuid(Class, params) {
	return new Class({
		type: "string",
		format: "cuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _cuid2(Class, params) {
	return new Class({
		type: "string",
		format: "cuid2",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _ulid(Class, params) {
	return new Class({
		type: "string",
		format: "ulid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _xid(Class, params) {
	return new Class({
		type: "string",
		format: "xid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _ksuid(Class, params) {
	return new Class({
		type: "string",
		format: "ksuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _ipv4(Class, params) {
	return new Class({
		type: "string",
		format: "ipv4",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _ipv6(Class, params) {
	return new Class({
		type: "string",
		format: "ipv6",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _cidrv4(Class, params) {
	return new Class({
		type: "string",
		format: "cidrv4",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _cidrv6(Class, params) {
	return new Class({
		type: "string",
		format: "cidrv6",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _base64(Class, params) {
	return new Class({
		type: "string",
		format: "base64",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _base64url(Class, params) {
	return new Class({
		type: "string",
		format: "base64url",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _e164(Class, params) {
	return new Class({
		type: "string",
		format: "e164",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _jwt(Class, params) {
	return new Class({
		type: "string",
		format: "jwt",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _isoDateTime(Class, params) {
	return new Class({
		type: "string",
		format: "datetime",
		check: "string_format",
		offset: false,
		local: false,
		precision: null,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _isoDate(Class, params) {
	return new Class({
		type: "string",
		format: "date",
		check: "string_format",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _isoTime(Class, params) {
	return new Class({
		type: "string",
		format: "time",
		check: "string_format",
		precision: null,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _isoDuration(Class, params) {
	return new Class({
		type: "string",
		format: "duration",
		check: "string_format",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _number(Class, params) {
	return new Class(snapshotChecks({
		type: "number",
		checks: [],
		...normalizeParams(params)
	}));
}
// @__NO_SIDE_EFFECTS__
function _coercedNumber(Class, params) {
	return new Class(snapshotChecks({
		type: "number",
		coerce: true,
		checks: [],
		...normalizeParams(params)
	}));
}
// @__NO_SIDE_EFFECTS__
function _int(Class, params) {
	return new Class({
		type: "number",
		check: "number_format",
		abort: false,
		format: "safeint",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _boolean(Class, params) {
	return new Class({
		type: "boolean",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _undefined$1(Class, params) {
	return new Class({
		type: "undefined",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _unknown(Class) {
	return new Class({ type: "unknown" });
}
// @__NO_SIDE_EFFECTS__
function _never(Class, params) {
	return new Class({
		type: "never",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _lt(value, params) {
	return new $ZodCheckLessThan({
		check: "less_than",
		...normalizeParams(params),
		value,
		inclusive: false
	});
}
// @__NO_SIDE_EFFECTS__
function _lte(value, params) {
	return new $ZodCheckLessThan({
		check: "less_than",
		...normalizeParams(params),
		value,
		inclusive: true
	});
}
// @__NO_SIDE_EFFECTS__
function _gt(value, params) {
	return new $ZodCheckGreaterThan({
		check: "greater_than",
		...normalizeParams(params),
		value,
		inclusive: false
	});
}
// @__NO_SIDE_EFFECTS__
function _gte(value, params) {
	return new $ZodCheckGreaterThan({
		check: "greater_than",
		...normalizeParams(params),
		value,
		inclusive: true
	});
}
// @__NO_SIDE_EFFECTS__
function _multipleOf(value, params) {
	return new $ZodCheckMultipleOf({
		check: "multiple_of",
		...normalizeParams(params),
		value
	});
}
// @__NO_SIDE_EFFECTS__
function _maxLength(maximum, params) {
	return new $ZodCheckMaxLength({
		check: "max_length",
		...normalizeParams(params),
		maximum
	});
}
// @__NO_SIDE_EFFECTS__
function _minLength(minimum, params) {
	return new $ZodCheckMinLength({
		check: "min_length",
		...normalizeParams(params),
		minimum
	});
}
// @__NO_SIDE_EFFECTS__
function _length(length, params) {
	return new $ZodCheckLengthEquals({
		check: "length_equals",
		...normalizeParams(params),
		length
	});
}
// @__NO_SIDE_EFFECTS__
function _regex(pattern, params) {
	return new $ZodCheckRegex({
		check: "string_format",
		format: "regex",
		...normalizeParams(params),
		pattern
	});
}
// @__NO_SIDE_EFFECTS__
function _lowercase(params) {
	return new $ZodCheckLowerCase({
		check: "string_format",
		format: "lowercase",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uppercase(params) {
	return new $ZodCheckUpperCase({
		check: "string_format",
		format: "uppercase",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _includes(includes, params) {
	return new $ZodCheckIncludes({
		check: "string_format",
		format: "includes",
		...normalizeParams(params),
		includes
	});
}
// @__NO_SIDE_EFFECTS__
function _startsWith(prefix, params) {
	return new $ZodCheckStartsWith({
		check: "string_format",
		format: "starts_with",
		...normalizeParams(params),
		prefix
	});
}
// @__NO_SIDE_EFFECTS__
function _endsWith(suffix, params) {
	return new $ZodCheckEndsWith({
		check: "string_format",
		format: "ends_with",
		...normalizeParams(params),
		suffix
	});
}
// @__NO_SIDE_EFFECTS__
function _overwrite(tx) {
	return new $ZodCheckOverwrite({
		check: "overwrite",
		tx
	});
}
// @__NO_SIDE_EFFECTS__
function _normalize(form) {
	return /* @__PURE__ */ _overwrite((input) => input.normalize(form));
}
// @__NO_SIDE_EFFECTS__
function _trim() {
	return /* @__PURE__ */ _overwrite((input) => input.trim());
}
// @__NO_SIDE_EFFECTS__
function _toLowerCase() {
	return /* @__PURE__ */ _overwrite((input) => input.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function _toUpperCase() {
	return /* @__PURE__ */ _overwrite((input) => input.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function _slugify() {
	return /* @__PURE__ */ _overwrite((input) => slugify(input));
}
// @__NO_SIDE_EFFECTS__
function _array(Class, element, params) {
	return new Class({
		type: "array",
		element,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _refine(Class, fn, _params) {
	return new Class({
		type: "custom",
		check: "custom",
		fn,
		...normalizeParams(_params)
	});
}
// @__NO_SIDE_EFFECTS__
function _superRefine(fn, params) {
	const ch = /* @__PURE__ */ _check((payload) => {
		payload.addIssue = (issue$2) => {
			if (typeof issue$2 === "string") payload.issues.push(issue(issue$2, payload.value, ch._zod.def));
			else {
				const _issue = issue$2;
				if (_issue.fatal) _issue.continue = false;
				_issue.code ?? (_issue.code = "custom");
				if (!("input" in _issue)) _issue.input = payload.value;
				_issue.inst ?? (_issue.inst = ch);
				_issue.continue ?? (_issue.continue = !ch._zod.def.abort);
				payload.issues.push(issue(_issue));
			}
		};
		return fn(payload.value, payload);
	}, params);
	return ch;
}
// @__NO_SIDE_EFFECTS__
function _check(fn, params) {
	const ch = new $ZodCheck({
		check: "custom",
		...normalizeParams(params)
	});
	ch._zod.check = fn;
	return ch;
}
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/to-json-schema.js
function assignProps(target, ...sources) {
	for (const source of sources) for (const key of Reflect.ownKeys(source)) if (Object.prototype.propertyIsEnumerable.call(source, key)) assignProp(target, key, source[key]);
	return target;
}
function initializeContext(params) {
	let target = params?.target ?? "draft-2020-12";
	if (target === "draft-4") target = "draft-04";
	if (target === "draft-7") target = "draft-07";
	return {
		processors: params.processors ?? {},
		metadataRegistry: params?.metadata ?? globalRegistry,
		target,
		unrepresentable: params?.unrepresentable ?? "throw",
		override: params?.override ?? (() => {}),
		io: params?.io ?? "output",
		counter: 0,
		seen: /* @__PURE__ */ new Map(),
		sharedDefsExtractedFor: void 0,
		sharedEmitDoneFor: void 0,
		cycles: params?.cycles ?? "ref",
		reused: params?.reused ?? "inline",
		intersections: [],
		deferred: [],
		external: params?.external ?? void 0
	};
}
/**
* Applies the `unrepresentable` setting at a site that has no JSON Schema equivalent. Throws
* `message` unless the setting (or the handler's return value) says otherwise. Returns `true` if a
* custom JSON Schema was written into `json`, in which case the caller must not write its own.
*/
function handleUnrepresentable(schema, ctx, json, params, message) {
	const result = typeof ctx.unrepresentable === "function" ? ctx.unrepresentable({
		zodSchema: schema,
		path: params.path,
		message
	}) : ctx.unrepresentable;
	if (result === "any") return false;
	if (result === void 0 || result === "throw") throw new Error(message);
	Object.assign(json, result);
	return true;
}
function processSchema(schema, ctx, _params = {
	path: [],
	schemaPath: []
}) {
	var _a;
	const def = schema._zod.def;
	const seen = ctx.seen.get(schema);
	if (seen) {
		seen.count++;
		if (_params.schemaPath.includes(schema)) seen.cycle = _params.path;
		return seen.schema;
	}
	const result = {
		schema: {},
		count: 1,
		cycle: void 0,
		path: _params.path
	};
	ctx.seen.set(schema, result);
	ctx.sharedDefsExtractedFor = void 0;
	ctx.sharedEmitDoneFor = void 0;
	const overrideSchema = schema._zod.toJSONSchema?.();
	if (overrideSchema) result.schema = overrideSchema;
	else {
		const params = {
			..._params,
			schemaPath: [..._params.schemaPath, schema],
			path: _params.path
		};
		if (schema._zod.processJSONSchema) schema._zod.processJSONSchema(ctx, result.schema, params);
		else {
			const _json = result.schema;
			const processor = ctx.processors[def.type];
			if (!processor) throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
			processor(schema, ctx, _json, params);
		}
		const parent = schema._zod.parent;
		if (parent) {
			if (!result.ref) result.ref = parent;
			processSchema(parent, ctx, params);
			ctx.seen.get(parent).isParent = true;
		}
	}
	const meta = ctx.metadataRegistry.get(schema);
	if (meta) assignProps(result.schema, meta);
	if (ctx.io === "input" && isTransforming(schema)) {
		delete result.schema.examples;
		delete result.schema.default;
	}
	if (ctx.io === "input" && "_prefault" in result.schema) (_a = result.schema).default ?? (_a.default = result.schema._prefault);
	delete result.schema._prefault;
	return ctx.seen.get(schema).schema;
}
function encodeJSONPointerSegment(segment) {
	return segment.replace(/~/g, "~0").replace(/\//g, "~1");
}
function extractDefs(ctx, schema) {
	const root = ctx.seen.get(schema);
	if (!root) throw new Error("Unprocessed schema. This is a bug in Zod.");
	if (ctx.external && ctx.sharedDefsExtractedFor === ctx.external) return;
	const idToSchema = /* @__PURE__ */ new Map();
	for (const entry of ctx.seen.entries()) {
		const id = ctx.metadataRegistry.get(entry[0])?.id;
		if (id) {
			const existing = idToSchema.get(id);
			if (existing && existing !== entry[0]) throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
			idToSchema.set(id, entry[0]);
		}
	}
	const makeURI = (entry) => {
		const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
		if (ctx.external) {
			const externalId = ctx.external.registry.get(entry[0])?.id;
			const uriGenerator = ctx.external.uri ?? ((id) => id);
			if (externalId) return { ref: uriGenerator(externalId) };
			const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
			entry[1].defId = id;
			return {
				defId: id,
				ref: `${uriGenerator("__shared")}#/${defsSegment}/${encodeJSONPointerSegment(id)}`
			};
		}
		const uriPrefix = `#`;
		const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
		if (entry[1] === root && !entry[1].schema.id) return { ref: uriPrefix };
		const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
		return {
			defId,
			ref: defUriPrefix + encodeJSONPointerSegment(defId)
		};
	};
	const extractToDef = (entry) => {
		if (entry[1].schema.$ref) return;
		const seen = entry[1];
		const { ref, defId } = makeURI(entry);
		seen.def = { ...seen.schema };
		if (defId) seen.defId = defId;
		const schema = seen.schema;
		for (const key in schema) delete schema[key];
		schema.$ref = ref;
	};
	if (ctx.cycles === "throw") for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (seen.cycle) throw new Error(`Cycle detected: #/${seen.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
	}
	for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (schema === entry[0]) {
			extractToDef(entry);
			continue;
		}
		if (ctx.external) {
			const ext = ctx.external.registry.get(entry[0])?.id;
			if (schema !== entry[0] && ext) {
				extractToDef(entry);
				continue;
			}
		}
		if (ctx.metadataRegistry.get(entry[0])?.id) {
			extractToDef(entry);
			continue;
		}
		if (seen.cycle) {
			extractToDef(entry);
			continue;
		}
		if (seen.count > 1) {
			if (ctx.reused === "ref") extractToDef(entry);
		}
	}
	if (ctx.external) ctx.sharedDefsExtractedFor = ctx.external;
}
/** Rewrites `anyOf: [{type: "a"}, {type: "b"}]` to `type: ["a", "b"]`, which every JSON Schema draft treats as equivalent and most consumers render far better for the nullable case. Only branches that are a bare type assertion qualify — anything carrying a constraint, `$ref`, `const` or metadata is left alone. Runs after `flattenRef`, so a branch an override decorated or `$defs` extraction turned into a `$ref` is no longer bare and correctly stays in `anyOf`. `oneOf` is excluded: `integer` and `number` overlap, so "exactly one" and "at least one" are not the same there. OpenAPI 3.0 is excluded: its `type` must be a single string. */
function compactTypeUnion(schema) {
	const options = schema.anyOf;
	if (!Array.isArray(options) || options.length === 0 || schema.type !== void 0) return;
	const types = [];
	for (const option of options) {
		if (!option || typeof option !== "object") return;
		compactTypeUnion(option);
		const keys = Object.keys(option);
		if (keys.length !== 1 || keys[0] !== "type") return;
		const type = option.type;
		for (const member of Array.isArray(type) ? type : [type]) {
			if (typeof member !== "string") return;
			if (!types.includes(member)) types.push(member);
		}
	}
	delete schema.anyOf;
	schema.type = types.length === 1 ? types[0] : types;
}
/** Keywords `foldIntersection` knows how to combine. Anything else — `$ref`, `patternProperties`,
* an annotation like `description` — makes a member unfoldable, so a constraint this does not
* understand leaves the `allOf` alone instead of being silently dropped or misattributed. */
const FOLDABLE_KEYS = /* @__PURE__ */ new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]);
const UNION_KEYS = ["oneOf", "anyOf"];
/** A member's constraint on a key it does not declare itself. A `catchall` states one; `false`, an absent `additionalProperties`, and the empty schema a loose object emits state nothing. */
function undeclaredConstraint(member) {
	const extra = member.additionalProperties;
	if (extra === void 0 || extra === false || typeof extra !== "object" || extra === null) return null;
	return Object.keys(extra).length ? extra : null;
}
/** Combines object members into the single object they describe together, or returns `null` if any of them carries a keyword outside {@link FOLDABLE_KEYS}. */
function foldObjects(members) {
	const objects = [];
	for (const member of members) {
		if (typeof member !== "object" || member.type !== "object") return null;
		for (const key in member) if (!FOLDABLE_KEYS.has(key)) return null;
		objects.push(member);
	}
	const properties = {};
	const required = /* @__PURE__ */ new Set();
	for (const object of objects) {
		for (const key in object.properties) {
			if (Object.prototype.hasOwnProperty.call(properties, key)) continue;
			const parts = [];
			for (const other of objects) {
				const part = other.properties?.[key] ?? undeclaredConstraint(other);
				if (part === null || part === void 0) continue;
				if (!parts.some((seen) => JSON.stringify(seen) === JSON.stringify(part))) parts.push(part);
			}
			assignProp(properties, key, parts.length === 1 ? parts[0] : foldObjects(parts) ?? { allOf: parts });
		}
		for (const key of object.required ?? []) required.add(key);
	}
	const folded = {
		type: "object",
		properties
	};
	if (required.size) folded.required = [...required];
	if (objects.every((object) => object.additionalProperties === false)) folded.additionalProperties = false;
	else {
		const constraints = [];
		for (const object of objects) {
			const constraint = undeclaredConstraint(object);
			if (constraint && !constraints.some((seen) => JSON.stringify(seen) === JSON.stringify(constraint))) constraints.push(constraint);
		}
		if (constraints.length === 1) folded.additionalProperties = constraints[0];
		else if (constraints.length > 1) folded.additionalProperties = { allOf: constraints };
	}
	return folded;
}
/** `additionalProperties` in an `allOf` member sees only that member's own `properties`, so two
* closed object members reject each other's keys and the schema validates nothing. Zod's parser
* pools the key sets instead — `handleIntersectionResults` reports a key as unrecognized only when
* *every* side rejects it — so the emitted schema has to pool them too, and folding the members
* into one object is the encoding that says so on every target.
*
* This runs from `finalize`, after `extractDefs`, which is what keeps it clear of the `$ref`
* machinery: a member extracted into `$defs` is already a `$ref` by now and declines to fold, so it
* keeps its reference and its own closedness rather than being inlined as a stale copy. */
function foldIntersection(json) {
	const allOf = json.allOf;
	if (!Array.isArray(allOf) || allOf.length < 2) return;
	for (const key of FOLDABLE_KEYS) if (key in json) return;
	const unions = allOf.filter((m) => UNION_KEYS.some((k) => Array.isArray(m[k])));
	let folded = null;
	if (!unions.length) folded = foldObjects(allOf);
	else {
		const union = unions[0];
		const keyword = UNION_KEYS.find((k) => Array.isArray(union[k]));
		if (Object.keys(union).length !== 1) return;
		const rest = allOf.filter((m) => m !== union);
		const branches = union[keyword].map((branch) => foldObjects([...rest, branch]));
		if (branches.some((b) => !b)) return;
		folded = { [keyword]: branches };
	}
	if (!folded) return;
	delete json.allOf;
	assignProps(json, folded);
}
function finalize(ctx, schema) {
	const root = ctx.seen.get(schema);
	if (!root) throw new Error("Unprocessed schema. This is a bug in Zod.");
	const flattenRef = (zodSchema) => {
		const seen = ctx.seen.get(zodSchema);
		if (seen.ref === null) return;
		const schema = seen.def ?? seen.schema;
		const _cached = { ...schema };
		const ref = seen.ref;
		seen.ref = null;
		if (ref) {
			flattenRef(ref);
			const refSeen = ctx.seen.get(ref);
			const refSchema = refSeen.schema;
			if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
				schema.allOf = schema.allOf ?? [];
				schema.allOf.push(refSchema);
			} else assignProps(schema, refSchema);
			assignProps(schema, _cached);
			if (zodSchema._zod.parent === ref) for (const key in schema) {
				if (key === "$ref" || key === "allOf") continue;
				if (!(key in _cached)) delete schema[key];
			}
			if (refSchema.$ref && refSeen.def) for (const key in schema) {
				if (key === "$ref" || key === "allOf") continue;
				if (key in refSeen.def && JSON.stringify(schema[key]) === JSON.stringify(refSeen.def[key])) delete schema[key];
			}
		}
		const parent = zodSchema._zod.parent;
		if (parent && parent !== ref) {
			flattenRef(parent);
			const parentSeen = ctx.seen.get(parent);
			if (parentSeen?.schema.$ref) {
				schema.$ref = parentSeen.schema.$ref;
				if (parentSeen.def) for (const key in schema) {
					if (key === "$ref" || key === "allOf") continue;
					if (key in parentSeen.def && JSON.stringify(schema[key]) === JSON.stringify(parentSeen.def[key])) delete schema[key];
				}
			}
		}
		ctx.override({
			zodSchema,
			jsonSchema: schema,
			path: seen.path ?? []
		});
	};
	if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
		for (const entry of [...ctx.seen.entries()].reverse()) flattenRef(entry[0]);
		if (ctx.target !== "openapi-3.0") for (const entry of ctx.seen.entries()) compactTypeUnion(entry[1].def ?? entry[1].schema);
		for (const rewrite of ctx.deferred) rewrite();
		if (ctx.intersections.length) {
			const carriers = /* @__PURE__ */ new Map();
			for (const seen of ctx.seen.values()) for (const json of [seen.schema, seen.def]) {
				const allOf = json?.allOf;
				if (!Array.isArray(allOf)) continue;
				const existing = carriers.get(allOf);
				if (existing) existing.push(json);
				else carriers.set(allOf, [json]);
			}
			for (const allOf of ctx.intersections) for (const json of carriers.get(allOf) ?? []) foldIntersection(json);
		}
	}
	const result = {};
	if (ctx.target === "draft-2020-12") result.$schema = "https://json-schema.org/draft/2020-12/schema";
	else if (ctx.target === "draft-07") result.$schema = "http://json-schema.org/draft-07/schema#";
	else if (ctx.target === "draft-04") result.$schema = "http://json-schema.org/draft-04/schema#";
	else if (ctx.target === "openapi-3.0") {}
	if (ctx.external?.uri) {
		const id = ctx.external.registry.get(schema)?.id;
		if (!id) throw new Error("Schema is missing an `id` property");
		result.$id = ctx.external.uri(id);
	}
	assignProps(result, root.defId ? root.schema : root.def ?? root.schema);
	const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
	if (rootMetaId !== void 0 && result.id === rootMetaId) delete result.id;
	const defs = ctx.external?.defs ?? {};
	if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (seen.def && seen.defId) {
			if (seen.def.id === seen.defId) delete seen.def.id;
			assignProp(defs, seen.defId, seen.def);
		}
	}
	if (ctx.external) ctx.sharedEmitDoneFor = ctx.external;
	if (ctx.external) {} else if (Object.keys(defs).length > 0) {
		if (ctx.target === "draft-2020-12") result.$defs = defs;
		else result.definitions = defs;
	}
	try {
		const finalized = JSON.parse(JSON.stringify(result));
		Object.defineProperty(finalized, "~standard", {
			value: {
				...schema["~standard"],
				jsonSchema: {
					input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
					output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
				}
			},
			enumerable: false,
			writable: false
		});
		return finalized;
	} catch (_err) {
		throw new Error("Error converting schema to JSON.");
	}
}
function isTransforming(_schema, _ctx) {
	const ctx = _ctx ?? { seen: /* @__PURE__ */ new Set() };
	if (ctx.seen.has(_schema)) return false;
	ctx.seen.add(_schema);
	const def = _schema._zod.def;
	if (def.type === "transform") return true;
	if (def.type === "array") return isTransforming(def.element, ctx);
	if (def.type === "set") return isTransforming(def.valueType, ctx);
	if (def.type === "lazy") return isTransforming(def.getter(), ctx);
	if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault" || def.type === "catch") return isTransforming(def.innerType, ctx);
	if (def.type === "intersection") return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
	if (def.type === "record" || def.type === "map") return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
	if (def.type === "pipe") {
		if (_schema._zod.traits.has("$ZodCodec")) return true;
		return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
	}
	if (def.type === "object") {
		for (const key in def.shape) if (isTransforming(def.shape[key], ctx)) return true;
		return false;
	}
	if (def.type === "union") {
		for (const option of def.options) if (isTransforming(option, ctx)) return true;
		return false;
	}
	if (def.type === "tuple") {
		for (const item of def.items) if (isTransforming(item, ctx)) return true;
		if (def.rest && isTransforming(def.rest, ctx)) return true;
		return false;
	}
	return false;
}
/**
* Creates a toJSONSchema method for a schema instance.
* This encapsulates the logic of initializing context, processing, extracting defs, and finalizing.
*/
const createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
	const ctx = initializeContext({
		...params,
		processors
	});
	processSchema(schema, ctx);
	extractDefs(ctx, schema);
	return finalize(ctx, schema);
};
const createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
	const { libraryOptions, target } = params ?? {};
	const ctx = initializeContext({
		...libraryOptions ?? {},
		target,
		io,
		processors
	});
	processSchema(schema, ctx);
	extractDefs(ctx, schema);
	return finalize(ctx, schema);
};
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/json-schema-processors.js
const narrowMin = (agg, key, value) => {
	if (agg[key] === void 0 || value > agg[key]) agg[key] = value;
};
const narrowMax = (agg, key, value) => {
	if (agg[key] === void 0 || value < agg[key]) agg[key] = value;
};
const narrowBoth = (agg, value) => {
	narrowMin(agg, "minimum", value);
	narrowMax(agg, "maximum", value);
};
const addDivisor = (agg, value) => {
	agg.multipleOf ?? (agg.multipleOf = []);
	if (!agg.multipleOf.includes(value)) agg.multipleOf.push(value);
};
const addPattern = (agg, pattern) => {
	agg.patterns ?? (agg.patterns = /* @__PURE__ */ new Set());
	agg.patterns.add(pattern);
};
const intersectMime = (agg, mime) => {
	agg.mime = agg.mime ? agg.mime.filter((m) => mime.includes(m)) : [...mime];
};
const setFormat = (agg, format) => {
	agg.format = format;
	if (format.includes("int")) agg.isInt = true;
};
const minContributor = (agg, def) => narrowMin(agg, "minimum", def.minimum);
const maxContributor = (agg, def) => narrowMax(agg, "maximum", def.maximum);
const formatContributor = (ranges) => (agg, def) => {
	setFormat(agg, def.format);
	const [minimum, maximum] = ranges[def.format];
	narrowMin(agg, "minimum", minimum);
	narrowMax(agg, "maximum", maximum);
};
const contributors = {
	greater_than: (agg, def) => narrowMin(agg, def.inclusive ? "minimum" : "exclusiveMinimum", def.value),
	less_than: (agg, def) => narrowMax(agg, def.inclusive ? "maximum" : "exclusiveMaximum", def.value),
	multiple_of: (agg, def) => addDivisor(agg, def.value),
	number_format: formatContributor(NUMBER_FORMAT_RANGES),
	bigint_format: formatContributor(BIGINT_FORMAT_RANGES),
	min_length: minContributor,
	max_length: maxContributor,
	length_equals: (agg, def) => narrowBoth(agg, def.length),
	min_size: minContributor,
	max_size: maxContributor,
	size_equals: (agg, def) => narrowBoth(agg, def.size),
	string_format: (agg, def) => {
		setFormat(agg, def.format);
		if (def.pattern) addPattern(agg, def.pattern);
		if (def.format === "base64" || def.format === "base64url") agg.contentEncoding = def.format;
		if (def.local || def.precision === -1) agg.laxFormat = true;
	},
	mime_type: (agg, def) => intersectMime(agg, def.mime)
};
function aggregateChecks(schema) {
	const agg = {};
	const def = schema._zod.def;
	const list = schema._zod.traits.has("$ZodCheck") ? [schema, ...def.checks ?? []] : def.checks ?? [];
	for (const ch of list) contributors[ch._zod.def.check]?.(agg, ch._zod.def);
	const bag = schema._zod.bag;
	if (bag.minimum !== void 0) narrowMin(agg, "minimum", bag.minimum);
	if (bag.exclusiveMinimum !== void 0) narrowMin(agg, "exclusiveMinimum", bag.exclusiveMinimum);
	if (bag.maximum !== void 0) narrowMax(agg, "maximum", bag.maximum);
	if (bag.exclusiveMaximum !== void 0) narrowMax(agg, "exclusiveMaximum", bag.exclusiveMaximum);
	if (bag.multipleOf !== void 0) addDivisor(agg, bag.multipleOf);
	if (bag.format !== void 0) {
		agg.format ?? (agg.format = bag.format);
		if (bag.format.includes("int")) agg.isInt = true;
	}
	if (bag.mime) intersectMime(agg, bag.mime);
	for (const pattern of bag.patterns ?? []) addPattern(agg, pattern);
	return agg;
}
const formatMap = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
};
const exactPatterns = /* @__PURE__ */ new Map([[base64Charset, base64], [base64urlCharset, base64url]]);
const exactPattern = (p) => exactPatterns.get(p) ?? p;
const stringProcessor = (schema, ctx, _json, _params) => {
	const json = _json;
	json.type = "string";
	const { minimum, maximum, format, patterns, contentEncoding, laxFormat } = aggregateChecks(schema);
	if (typeof minimum === "number") json.minLength = minimum;
	if (typeof maximum === "number") json.maxLength = maximum;
	if (format) {
		json.format = formatMap[format] ?? format;
		if (json.format === "") delete json.format;
		if (format === "time" || laxFormat) delete json.format;
	}
	if (contentEncoding) json.contentEncoding = contentEncoding;
	if (patterns && patterns.size > 0) {
		const patternList = [...patterns].map(exactPattern);
		if (patternList.length === 1) json.pattern = patternList[0].source;
		else if (patternList.length > 1) json.allOf = [...patternList.map((regex) => ({
			...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: regex.source
		}))];
	}
};
const numberProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const { minimum, maximum, multipleOf, exclusiveMaximum, exclusiveMinimum, isInt } = aggregateChecks(schema);
	json.type = isInt ? "integer" : "number";
	const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
	const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
	const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
	if (exMin) {
		if (legacy) {
			json.minimum = exclusiveMinimum;
			json.exclusiveMinimum = true;
		} else json.exclusiveMinimum = exclusiveMinimum;
	} else if (typeof minimum === "number") json.minimum = minimum;
	if (exMax) {
		if (legacy) {
			json.maximum = exclusiveMaximum;
			json.exclusiveMaximum = true;
		} else json.exclusiveMaximum = exclusiveMaximum;
	} else if (typeof maximum === "number") json.maximum = maximum;
	if (multipleOf) {
		const divisors = /* @__PURE__ */ new Set();
		for (const divisor of multipleOf) if (Number.isFinite(divisor) && divisor !== 0) divisors.add(Math.abs(divisor));
		else handleUnrepresentable(schema, ctx, json, params, `A multipleOf divisor of ${divisor} cannot be represented in JSON Schema`);
		const [first, ...rest] = divisors;
		if (first !== void 0) json.multipleOf = first;
		if (rest.length) json.allOf = [...json.allOf ?? [], ...rest.map((m) => ({ multipleOf: m }))];
	}
};
const booleanProcessor = (_schema, _ctx, json, _params) => {
	json.type = "boolean";
};
const undefinedProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Undefined cannot be represented in JSON Schema");
};
const neverProcessor = (_schema, _ctx, json, _params) => {
	json.not = {};
};
const enumProcessor = (schema, _ctx, json, _params) => {
	const values = getEnumValues(schema._zod.def.entries);
	if (values.length === 0) {
		json.not = {};
		return;
	}
	if (values.every((v) => typeof v === "number")) json.type = "number";
	if (values.every((v) => typeof v === "string")) json.type = "string";
	json.enum = values;
};
const literalProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	if (def.values.length === 0) {
		json.not = {};
		return;
	}
	const vals = [];
	for (const val of def.values) if (val === void 0) {
		if (handleUnrepresentable(schema, ctx, json, params, "Literal `undefined` cannot be represented in JSON Schema")) return;
	} else if (typeof val === "bigint") {
		if (handleUnrepresentable(schema, ctx, json, params, "BigInt literals cannot be represented in JSON Schema")) return;
		vals.push(Number(val));
	} else vals.push(val);
	if (vals.length === 0) {} else if (vals.length === 1) {
		const val = vals[0];
		json.type = val === null ? "null" : typeof val;
		if (ctx.target === "draft-04" || ctx.target === "openapi-3.0") json.enum = [val];
		else json.const = val;
	} else {
		if (vals.every((v) => typeof v === "number")) json.type = "number";
		if (vals.every((v) => typeof v === "string")) json.type = "string";
		if (vals.every((v) => typeof v === "boolean")) json.type = "boolean";
		if (vals.every((v) => v === null)) json.type = "null";
		json.enum = vals;
	}
};
const customProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Custom types cannot be represented in JSON Schema");
};
const transformProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Transforms cannot be represented in JSON Schema");
};
const arrayProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	const { minimum, maximum } = aggregateChecks(schema);
	if (typeof minimum === "number") json.minItems = minimum;
	if (typeof maximum === "number") json.maxItems = maximum;
	json.type = "array";
	json.items = processSchema(def.element, ctx, {
		...params,
		path: [...params.path, "items"]
	});
};
function inputOptin(schema) {
	const def = schema._zod.def;
	if (def.type === "pipe" && def.in._zod.traits.has("$ZodTransform")) return inputOptin(def.out);
	if (def.type === "catch") return inputOptin(def.innerType);
	return schema._zod.optin;
}
const objectProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	const shape = def.shape;
	if (Object.getOwnPropertySymbols(shape).length && handleUnrepresentable(schema, ctx, json, params, "Symbol keys cannot be represented in JSON Schema")) return;
	json.type = "object";
	json.properties = {};
	for (const key in shape) assignProp(json.properties, key, processSchema(shape[key], ctx, {
		...params,
		path: [
			...params.path,
			"properties",
			key
		]
	}));
	const requiredKeys = [];
	for (const key of Object.keys(shape)) {
		const field = def.shape[key];
		if (ctx.io === "input" ? inputOptin(field) === void 0 : field._zod.optout === void 0) requiredKeys.push(key);
	}
	if (requiredKeys.length > 0) json.required = requiredKeys;
	if (def.catchall?._zod.def.type === "never") json.additionalProperties = false;
	else if (!def.catchall) {
		if (ctx.io === "output") json.additionalProperties = false;
	} else if (def.catchall) json.additionalProperties = processSchema(def.catchall, ctx, {
		...params,
		path: [...params.path, "additionalProperties"]
	});
};
const unionProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const isExclusive = def.inclusive === false;
	const options = def.options.map((x, i) => processSchema(x, ctx, {
		...params,
		path: [
			...params.path,
			isExclusive ? "oneOf" : "anyOf",
			i
		]
	}));
	if (isExclusive) json.oneOf = options;
	else json.anyOf = options;
};
const intersectionProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const a = processSchema(def.left, ctx, {
		...params,
		path: [
			...params.path,
			"allOf",
			0
		]
	});
	const b = processSchema(def.right, ctx, {
		...params,
		path: [
			...params.path,
			"allOf",
			1
		]
	});
	const isSimpleIntersection = (val) => "allOf" in val && Object.keys(val).length === 1;
	const allOf = [...isSimpleIntersection(a) ? a.allOf : [a], ...isSimpleIntersection(b) ? b.allOf : [b]];
	json.allOf = allOf;
	ctx.intersections.push(allOf);
};
const tupleProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	json.type = "array";
	const prefixPath = ctx.target === "draft-2020-12" ? "prefixItems" : "items";
	const restPath = ctx.target === "draft-2020-12" ? "items" : ctx.target === "openapi-3.0" ? "items" : "additionalItems";
	const prefixItems = def.items.map((x, i) => processSchema(x, ctx, {
		...params,
		path: [
			...params.path,
			prefixPath,
			i
		]
	}));
	const rest = def.rest ? processSchema(def.rest, ctx, {
		...params,
		path: [
			...params.path,
			restPath,
			...ctx.target === "openapi-3.0" ? [def.items.length] : []
		]
	}) : null;
	let minItems = def.items.length;
	while (minItems > 0) {
		const item = def.items[minItems - 1];
		if (!(ctx.io === "input" ? inputOptin(item) !== void 0 : item._zod.optout === "optional")) break;
		minItems--;
	}
	const maxItems = def.items.length;
	const isClosed = !def.rest;
	if (ctx.target === "draft-2020-12") {
		json.prefixItems = prefixItems;
		if (isClosed) json.items = false;
		else if (rest) json.items = rest;
		if (minItems > 0) json.minItems = minItems;
		if (isClosed) json.maxItems = maxItems;
	} else if (ctx.target === "openapi-3.0") {
		json.items = { anyOf: prefixItems };
		if (rest) json.items.anyOf.push(rest);
		if (minItems > 0) json.minItems = minItems;
		if (isClosed) json.maxItems = maxItems;
	} else {
		json.items = prefixItems;
		if (isClosed) json.additionalItems = false;
		else if (rest) json.additionalItems = rest;
		if (minItems > 0) json.minItems = minItems;
		if (isClosed) json.maxItems = maxItems;
	}
	const { minimum, maximum } = aggregateChecks(schema);
	if (typeof minimum === "number") json.minItems = minimum;
	if (typeof maximum === "number") json.maxItems = maximum;
};
/** JSON object keys are always strings, so a numeric record key schema is re-expressed over the
* numeric-string form the record parser matches. Deferred to `finalize`, after the flatten: a key
* behind a wrapper only carries its own `type` before then, and a union key only has its branches.
*
* A numeric bound cannot apply to a property name, so `minimum` and its siblings are dropped rather
* than carried over: keeping them beside `type: "string"` reproduces the match-nothing schema this
* exists to fix. A key that carries one therefore emits wider than the record parses — `z.record(z.number().min(5), V)`
* accepts `"3"` — which is the deliberate trade, since throwing on it would reject an ordinary schema
* outright. */
function stringifyKeyNames(bySchema, json, visited) {
	if (json.$ref) {
		if (visited.has(json)) return json;
		visited.add(json);
		const def = bySchema.get(json)?.def;
		if (!def) return json;
		const inlined = stringifyKeyNames(bySchema, def, visited);
		return inlined === def ? json : inlined;
	}
	for (const keyword of ["anyOf", "oneOf"]) {
		const branches = json[keyword];
		if (!Array.isArray(branches)) continue;
		const mapped = branches.map((branch) => stringifyKeyNames(bySchema, branch, visited));
		if (mapped.some((branch, i) => branch !== branches[i])) json = {
			...json,
			[keyword]: mapped
		};
	}
	const types = Array.isArray(json.type) ? json.type : [json.type];
	const numericType = !types.includes("string") && types.some((t) => t === "number" || t === "integer");
	const values = json.enum ?? (json.const !== void 0 ? [json.const] : void 0);
	if (!numericType && !values?.some((v) => typeof v === "number")) return json;
	const { minimum, maximum, exclusiveMinimum, exclusiveMaximum, multipleOf, format, id, ...rest } = json;
	if (rest.enum) rest.enum = rest.enum.map((v) => typeof v === "number" ? String(v) : v);
	else if (typeof rest.const === "number") rest.const = String(rest.const);
	if (!numericType) return rest;
	rest.type = "string";
	if (!values) rest.pattern = (types.includes("number") ? number$2 : integer).source;
	return rest;
}
/** Every record of one conversion, so the carriers are found in a single pass rather than once per record. */
const pendingRecords = /* @__PURE__ */ new WeakMap();
function rewriteKeyNames(ctx) {
	const bySchema = /* @__PURE__ */ new Map();
	for (const entry of ctx.seen.values()) if (entry.def && !bySchema.has(entry.schema)) bySchema.set(entry.schema, entry);
	const rewrites = /* @__PURE__ */ new Map();
	for (const record of pendingRecords.get(ctx) ?? []) {
		const seen = ctx.seen.get(record);
		const names = (seen?.def ?? seen?.schema)?.propertyNames;
		if (!names || names === true || rewrites.has(names)) continue;
		const rewritten = stringifyKeyNames(bySchema, names, /* @__PURE__ */ new Set());
		if (rewritten !== names) rewrites.set(names, rewritten);
	}
	if (!rewrites.size) return;
	for (const entry of ctx.seen.values()) for (const carrier of [entry.schema, entry.def]) {
		const rewritten = carrier && rewrites.get(carrier.propertyNames);
		if (rewritten) carrier.propertyNames = rewritten;
	}
}
const recordProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	json.type = "object";
	const keyType = def.keyType;
	const patterns = aggregateChecks(keyType).patterns;
	if (def.mode === "loose" && patterns && patterns.size > 0) {
		const valueSchema = processSchema(def.valueType, ctx, {
			...params,
			path: [
				...params.path,
				"patternProperties",
				"*"
			]
		});
		json.patternProperties = {};
		for (const pattern of patterns) assignProp(json.patternProperties, exactPattern(pattern).source, valueSchema);
	} else {
		if (ctx.target === "draft-07" || ctx.target === "draft-2020-12") {
			json.propertyNames = processSchema(def.keyType, ctx, {
				...params,
				path: [...params.path, "propertyNames"]
			});
			let pending = pendingRecords.get(ctx);
			if (!pending) {
				pending = [];
				pendingRecords.set(ctx, pending);
				ctx.deferred.push(() => rewriteKeyNames(ctx));
			}
			pending.push(schema);
		}
		json.additionalProperties = processSchema(def.valueType, ctx, {
			...params,
			path: [...params.path, "additionalProperties"]
		});
	}
	const keyValues = keyType._zod.values;
	const omittableOnInput = ctx.io === "input" && inputOptin(def.valueType) !== void 0;
	if (keyValues && !def.partial && !omittableOnInput) {
		const validKeyValues = [...keyValues].filter((v) => typeof v === "string" || typeof v === "number");
		if (validKeyValues.length > 0) json.required = validKeyValues.map(String);
	}
};
const nullableProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const inner = processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	if (ctx.target === "openapi-3.0") {
		seen.ref = def.innerType;
		json.nullable = true;
	} else json.anyOf = [inner, { type: "null" }];
};
const nonoptionalProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
};
/** Round-trips a default value through JSON so the emitted schema is guaranteed to be valid JSON.
* A BigInt has no reliable encoding, so it goes through `unrepresentable` like any other
* unrepresentable value. Returns a sentinel when the caller must not write a default of its own. */
const UNREPRESENTABLE_DEFAULT = Symbol();
function serializeDefaultValue(value, schema, ctx, json, params) {
	let unrepresentable = false;
	const serialized = JSON.stringify(value, (_, val) => {
		if (typeof val !== "bigint") return val;
		unrepresentable = true;
		return null;
	});
	if (!unrepresentable) return JSON.parse(serialized);
	handleUnrepresentable(schema, ctx, json, params, "BigInt defaults cannot be represented in JSON Schema");
	return UNREPRESENTABLE_DEFAULT;
}
const defaultProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
	if (value !== UNREPRESENTABLE_DEFAULT) json.default = value;
};
const prefaultProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	if (ctx.io !== "input") return;
	const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
	if (value !== UNREPRESENTABLE_DEFAULT) json._prefault = value;
};
const catchProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	let catchValue;
	try {
		catchValue = def.catchValue(void 0);
	} catch {
		handleUnrepresentable(schema, ctx, json, params, "Dynamic catch values are not supported in JSON Schema");
		return;
	}
	json.default = catchValue;
};
const pipeProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	const inIsTransform = def.in._zod.traits.has("$ZodTransform");
	const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
	processSchema(innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = innerType;
};
const readonlyProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	json.readOnly = true;
};
const optionalProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
};
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/errors.js
const _installedErrorProtos = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function _lazyMethod(proto, key, make) {
	Object.defineProperty(proto, key, {
		configurable: true,
		enumerable: false,
		get() {
			const value = make(this);
			Object.defineProperty(this, key, {
				value,
				configurable: true,
				writable: true
			});
			return value;
		},
		set(value) {
			Object.defineProperty(this, key, {
				value,
				configurable: true,
				writable: true
			});
		}
	});
}
const initializer = (inst, issues) => {
	$ZodError.init(inst, issues);
	inst.name = "ZodError";
	const proto = Object.getPrototypeOf(inst);
	if (_installedErrorProtos.has(proto)) return;
	_installedErrorProtos.add(proto);
	_lazyMethod(proto, "format", (self) => (mapper) => formatError(self, mapper));
	_lazyMethod(proto, "flatten", (self) => (mapper) => flattenError(self, mapper));
	_lazyMethod(proto, "addIssue", (self) => (issue) => {
		self.issues.push(issue);
		self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
	});
	_lazyMethod(proto, "addIssues", (self) => (issues) => {
		self.issues.push(...issues);
		self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
	});
	Object.defineProperty(proto, "isEmpty", {
		configurable: true,
		enumerable: false,
		get() {
			return this.issues.length === 0;
		}
	});
};
const ZodRealError = /*@__PURE__*/ $constructor("ZodError", initializer, void 0, { Parent: Error });
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/parse.js
const parse = /* @__PURE__ */ _parse(ZodRealError);
const parseAsync = /* @__PURE__ */ _parseAsync(ZodRealError);
const safeParse = /* @__PURE__ */ _safeParse(ZodRealError);
const safeParseAsync = /* @__PURE__ */ _safeParseAsync(ZodRealError);
const encode = /* @__PURE__ */ _encode(ZodRealError);
const decode$1 = /* @__PURE__ */ _decode(ZodRealError);
const encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
const decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
const safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
const safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
const safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
const safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/schemas.js
function _ensureDefaultLocale() {
	if (!globalConfig.localeError) config(en_default());
}
function _ensureDefaultMemoizer() {
	if (!globalConfig.memoizer) config({ memoizer: memoizer() });
}
const ZodType = /*@__PURE__*/ $constructor("ZodType", (inst, def) => {
	_ensureDefaultLocale();
	$ZodType.init(inst, def);
	inst.def = def;
	inst.type = def.type;
	return inst;
}, {
	check(...chks) {
		const def = this.def;
		return this.clone(mergeDefs(def, { checks: [...def.checks ?? [], ...chks.map((ch) => typeof ch === "function" ? { _zod: {
			check: ch,
			def: { check: "custom" },
			onattach: []
		} } : ch)] }), { parent: true });
	},
	with(...chks) {
		return this.check(...chks);
	},
	clone(def, params) {
		return clone(this, def, params);
	},
	brand() {
		return this;
	},
	register(reg, meta) {
		reg.add(this, meta);
		return this;
	},
	refine(check, params) {
		return this.check(refine(check, params));
	},
	superRefine(refinement, params) {
		return this.check(superRefine(refinement, params));
	},
	overwrite(fn) {
		return this.check(/* @__PURE__ */ _overwrite(fn));
	},
	optional() {
		return optional(this);
	},
	exactOptional() {
		return exactOptional(this);
	},
	nullable() {
		return nullable(this);
	},
	nullish() {
		return optional(nullable(this));
	},
	nonoptional(params) {
		return nonoptional(this, params);
	},
	array() {
		return array(this);
	},
	or(arg) {
		return union([this, arg]);
	},
	and(arg) {
		return intersection(this, arg);
	},
	transform(tx) {
		return pipe(this, transform(tx));
	},
	default(d) {
		return _default(this, d);
	},
	prefault(d) {
		return prefault(this, d);
	},
	catch(params) {
		return _catch(this, params);
	},
	pipe(target) {
		return pipe(this, target);
	},
	readonly() {
		return readonly(this);
	},
	describe(description) {
		const cl = this.clone();
		globalRegistry.add(cl, { description });
		return cl;
	},
	meta(...args) {
		if (args.length === 0) return globalRegistry.get(this);
		const cl = this.clone();
		globalRegistry.add(cl, args[0]);
		return cl;
	},
	isOptional() {
		return this.safeParse(void 0).success;
	},
	isNullable() {
		return this.safeParse(null).success;
	},
	apply(fn, ...args) {
		return args.length === 0 ? fn(this) : fn(this, ...args);
	},
	get "~standard"() {
		return hide(this, "~standard", {
			...standardProps(this),
			jsonSchema: {
				input: createStandardJSONSchemaMethod(this, "input"),
				output: createStandardJSONSchemaMethod(this, "output")
			}
		});
	},
	set "~standard"(value) {
		own(this, "~standard", value);
	},
	parse: function _parse(data, params) {
		return parse(this, data, params, { callee: _parse });
	},
	parseAsync: async function _parseAsync(data, params) {
		return await parseAsync(this, data, params, { callee: _parseAsync });
	},
	safeParse(data, params) {
		return safeParse(this, data, params);
	},
	async safeParseAsync(data, params) {
		return safeParseAsync(this, data, params);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(value) {
		own(this, "spa", value);
	},
	validate(data, params) {
		return validate(this, data, params);
	},
	validateAsync(data, params) {
		return validateAsync$1(this, data, params);
	},
	encode: function _encode(data, params) {
		return encode(this, data, params, { callee: _encode });
	},
	decode: function _decode(data, params) {
		return decode$1(this, data, params, { callee: _decode });
	},
	encodeAsync: async function _encodeAsync(data, params) {
		return await encodeAsync(this, data, params, { callee: _encodeAsync });
	},
	decodeAsync: async function _decodeAsync(data, params) {
		return await decodeAsync(this, data, params, { callee: _decodeAsync });
	},
	safeEncode(data, params) {
		return safeEncode(this, data, params);
	},
	safeDecode(data, params) {
		return safeDecode(this, data, params);
	},
	async safeEncodeAsync(data, params) {
		return safeEncodeAsync(this, data, params);
	},
	async safeDecodeAsync(data, params) {
		return safeDecodeAsync(this, data, params);
	},
	toJSONSchema(params) {
		return createToJSONSchemaMethod(this, {})(params);
	},
	get description() {
		return globalRegistry.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
});
/** @internal */
const _ZodString = /*@__PURE__*/ $constructor("_ZodString", (inst, def) => {
	$ZodString.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json, params);
}, /*@__PURE__*/ derived({
	format: (inst) => aggregateChecks(inst).format ?? null,
	minLength: (inst) => aggregateChecks(inst).minimum ?? null,
	maxLength: (inst) => aggregateChecks(inst).maximum ?? null
}, {
	regex(...args) {
		return this.check(/* @__PURE__ */ _regex(...args));
	},
	includes(...args) {
		return this.check(/* @__PURE__ */ _includes(...args));
	},
	startsWith(...args) {
		return this.check(/* @__PURE__ */ _startsWith(...args));
	},
	endsWith(...args) {
		return this.check(/* @__PURE__ */ _endsWith(...args));
	},
	min(...args) {
		return this.check(/* @__PURE__ */ _minLength(...args));
	},
	max(...args) {
		return this.check(/* @__PURE__ */ _maxLength(...args));
	},
	length(...args) {
		return this.check(/* @__PURE__ */ _length(...args));
	},
	nonempty(...args) {
		return this.check(/* @__PURE__ */ _minLength(1, ...args));
	},
	lowercase(params) {
		return this.check(/* @__PURE__ */ _lowercase(params));
	},
	uppercase(params) {
		return this.check(/* @__PURE__ */ _uppercase(params));
	},
	trim() {
		return this.check(/* @__PURE__ */ _trim());
	},
	normalize(...args) {
		return this.check(/* @__PURE__ */ _normalize(...args));
	},
	toLowerCase() {
		return this.check(/* @__PURE__ */ _toLowerCase());
	},
	toUpperCase() {
		return this.check(/* @__PURE__ */ _toUpperCase());
	},
	slugify() {
		return this.check(/* @__PURE__ */ _slugify());
	}
}));
const ZodString = /*@__PURE__*/ $constructor("ZodString", (inst, def) => {
	$ZodString.init(inst, def);
	_ZodString.init(inst, def);
}, {
	email(params) {
		return this.check(/* @__PURE__ */ _email(ZodEmail, params));
	},
	url(params) {
		return this.check(/* @__PURE__ */ _url(ZodURL, params));
	},
	jwt(params) {
		return this.check(/* @__PURE__ */ _jwt(ZodJWT, params));
	},
	emoji(params) {
		return this.check(/* @__PURE__ */ _emoji(ZodEmoji, params));
	},
	guid(params) {
		return this.check(/* @__PURE__ */ _guid(ZodGUID, params));
	},
	uuid(params) {
		return this.check(/* @__PURE__ */ _uuid(ZodUUID, params));
	},
	uuidv4(params) {
		return this.check(/* @__PURE__ */ _uuidv4(ZodUUID, params));
	},
	uuidv6(params) {
		return this.check(/* @__PURE__ */ _uuidv6(ZodUUID, params));
	},
	uuidv7(params) {
		return this.check(/* @__PURE__ */ _uuidv7(ZodUUID, params));
	},
	nanoid(params) {
		return this.check(/* @__PURE__ */ _nanoid(ZodNanoID, params));
	},
	cuid(params) {
		return this.check(/* @__PURE__ */ _cuid(ZodCUID, params));
	},
	cuid2(params) {
		return this.check(/* @__PURE__ */ _cuid2(ZodCUID2, params));
	},
	ulid(params) {
		return this.check(/* @__PURE__ */ _ulid(ZodULID, params));
	},
	base64(params) {
		return this.check(/* @__PURE__ */ _base64(ZodBase64, params));
	},
	base64url(params) {
		return this.check(/* @__PURE__ */ _base64url(ZodBase64URL, params));
	},
	xid(params) {
		return this.check(/* @__PURE__ */ _xid(ZodXID, params));
	},
	ksuid(params) {
		return this.check(/* @__PURE__ */ _ksuid(ZodKSUID, params));
	},
	ipv4(params) {
		return this.check(/* @__PURE__ */ _ipv4(ZodIPv4, params));
	},
	ipv6(params) {
		return this.check(/* @__PURE__ */ _ipv6(ZodIPv6, params));
	},
	cidrv4(params) {
		return this.check(/* @__PURE__ */ _cidrv4(ZodCIDRv4, params));
	},
	cidrv6(params) {
		return this.check(/* @__PURE__ */ _cidrv6(ZodCIDRv6, params));
	},
	e164(params) {
		return this.check(/* @__PURE__ */ _e164(ZodE164, params));
	},
	datetime(params) {
		return this.check(/* @__PURE__ */ _isoDateTime(ZodISODateTime, params));
	},
	date(params) {
		return this.check(/* @__PURE__ */ _isoDate(ZodISODate, params));
	},
	time(params) {
		return this.check(/* @__PURE__ */ _isoTime(ZodISOTime, params));
	},
	duration(params) {
		return this.check(/* @__PURE__ */ _isoDuration(ZodISODuration, params));
	}
});
function string(params) {
	return /* @__PURE__ */ _string(ZodString, params);
}
const ZodStringFormat = /*@__PURE__*/ $constructor("ZodStringFormat", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	_ZodString.init(inst, def);
});
const ZodISODateTime = /*@__PURE__*/ $constructor("ZodISODateTime", (inst, def) => {
	$ZodISODateTime.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodISODate = /*@__PURE__*/ $constructor("ZodISODate", (inst, def) => {
	$ZodISODate.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodISOTime = /*@__PURE__*/ $constructor("ZodISOTime", (inst, def) => {
	$ZodISOTime.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodISODuration = /*@__PURE__*/ $constructor("ZodISODuration", (inst, def) => {
	$ZodISODuration.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodEmail = /*@__PURE__*/ $constructor("ZodEmail", (inst, def) => {
	$ZodEmail.init(inst, def);
	ZodStringFormat.init(inst, def);
});
function email(params) {
	return /* @__PURE__ */ _email(ZodEmail, params);
}
const ZodGUID = /*@__PURE__*/ $constructor("ZodGUID", (inst, def) => {
	$ZodGUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodUUID = /*@__PURE__*/ $constructor("ZodUUID", (inst, def) => {
	$ZodUUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
function uuid(params) {
	return /* @__PURE__ */ _uuid(ZodUUID, params);
}
const ZodURL = /*@__PURE__*/ $constructor("ZodURL", (inst, def) => {
	$ZodURL.init(inst, def);
	ZodStringFormat.init(inst, def);
});
function url(params) {
	return /* @__PURE__ */ _url(ZodURL, params);
}
const ZodEmoji = /*@__PURE__*/ $constructor("ZodEmoji", (inst, def) => {
	$ZodEmoji.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodNanoID = /*@__PURE__*/ $constructor("ZodNanoID", (inst, def) => {
	$ZodNanoID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link ZodCUID2} instead.
* See https://github.com/paralleldrive/cuid.
*/
const ZodCUID = /*@__PURE__*/ $constructor("ZodCUID", (inst, def) => {
	$ZodCUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodCUID2 = /*@__PURE__*/ $constructor("ZodCUID2", (inst, def) => {
	$ZodCUID2.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodULID = /*@__PURE__*/ $constructor("ZodULID", (inst, def) => {
	$ZodULID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodXID = /*@__PURE__*/ $constructor("ZodXID", (inst, def) => {
	$ZodXID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodKSUID = /*@__PURE__*/ $constructor("ZodKSUID", (inst, def) => {
	$ZodKSUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodIPv4 = /*@__PURE__*/ $constructor("ZodIPv4", (inst, def) => {
	$ZodIPv4.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodIPv6 = /*@__PURE__*/ $constructor("ZodIPv6", (inst, def) => {
	$ZodIPv6.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodCIDRv4 = /*@__PURE__*/ $constructor("ZodCIDRv4", (inst, def) => {
	$ZodCIDRv4.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodCIDRv6 = /*@__PURE__*/ $constructor("ZodCIDRv6", (inst, def) => {
	$ZodCIDRv6.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodBase64 = /*@__PURE__*/ $constructor("ZodBase64", (inst, def) => {
	$ZodBase64.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodBase64URL = /*@__PURE__*/ $constructor("ZodBase64URL", (inst, def) => {
	$ZodBase64URL.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodE164 = /*@__PURE__*/ $constructor("ZodE164", (inst, def) => {
	$ZodE164.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodJWT = /*@__PURE__*/ $constructor("ZodJWT", (inst, def) => {
	$ZodJWT.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodNumber = /*@__PURE__*/ $constructor("ZodNumber", (inst, def) => {
	$ZodNumber.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json, params);
	inst.isFinite = true;
}, /*@__PURE__*/ derived({
	minValue: (inst) => {
		const { minimum, exclusiveMinimum } = aggregateChecks(inst);
		return Math.max(minimum ?? Number.NEGATIVE_INFINITY, exclusiveMinimum ?? Number.NEGATIVE_INFINITY);
	},
	maxValue: (inst) => {
		const { maximum, exclusiveMaximum } = aggregateChecks(inst);
		return Math.min(maximum ?? Number.POSITIVE_INFINITY, exclusiveMaximum ?? Number.POSITIVE_INFINITY);
	},
	isInt: (inst) => {
		const { isInt, multipleOf } = aggregateChecks(inst);
		return !!isInt || !!multipleOf?.some(Number.isSafeInteger);
	},
	format: (inst) => aggregateChecks(inst).format ?? null
}, {
	gt(value, params) {
		return this.check(/* @__PURE__ */ _gt(value, params));
	},
	gte(value, params) {
		return this.check(/* @__PURE__ */ _gte(value, params));
	},
	min(value, params) {
		return this.check(/* @__PURE__ */ _gte(value, params));
	},
	lt(value, params) {
		return this.check(/* @__PURE__ */ _lt(value, params));
	},
	lte(value, params) {
		return this.check(/* @__PURE__ */ _lte(value, params));
	},
	max(value, params) {
		return this.check(/* @__PURE__ */ _lte(value, params));
	},
	int(params) {
		return this.check(int(params));
	},
	safe(params) {
		return this.check(int(params));
	},
	positive(params) {
		return this.check(/* @__PURE__ */ _gt(0, params));
	},
	nonnegative(params) {
		return this.check(/* @__PURE__ */ _gte(0, params));
	},
	negative(params) {
		return this.check(/* @__PURE__ */ _lt(0, params));
	},
	nonpositive(params) {
		return this.check(/* @__PURE__ */ _lte(0, params));
	},
	multipleOf(value, params) {
		return this.check(/* @__PURE__ */ _multipleOf(value, params));
	},
	step(value, params) {
		return this.check(/* @__PURE__ */ _multipleOf(value, params));
	},
	finite() {
		return this;
	}
}));
function number$1(params) {
	return /* @__PURE__ */ _number(ZodNumber, params);
}
const ZodNumberFormat = /*@__PURE__*/ $constructor("ZodNumberFormat", (inst, def) => {
	$ZodNumberFormat.init(inst, def);
	ZodNumber.init(inst, def);
});
function int(params) {
	return /* @__PURE__ */ _int(ZodNumberFormat, params);
}
const ZodBoolean = /*@__PURE__*/ $constructor("ZodBoolean", (inst, def) => {
	$ZodBoolean.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => booleanProcessor(inst, ctx, json, params);
});
function boolean(params) {
	return /* @__PURE__ */ _boolean(ZodBoolean, params);
}
const ZodUndefined = /*@__PURE__*/ $constructor("ZodUndefined", (inst, def) => {
	$ZodUndefined.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => undefinedProcessor(inst, ctx, json, params);
});
function _undefined(params) {
	return /* @__PURE__ */ _undefined$1(ZodUndefined, params);
}
const ZodUnknown = /*@__PURE__*/ $constructor("ZodUnknown", (inst, def) => {
	$ZodUnknown.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => void 0;
});
function unknown() {
	return /* @__PURE__ */ _unknown(ZodUnknown);
}
const ZodNever = /*@__PURE__*/ $constructor("ZodNever", (inst, def) => {
	$ZodNever.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json, params);
});
function never(params) {
	return /* @__PURE__ */ _never(ZodNever, params);
}
const ZodArray = /*@__PURE__*/ $constructor("ZodArray", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodArray.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
	inst.element = def.element;
}, {
	min(n, params) {
		return this.check(/* @__PURE__ */ _minLength(n, params));
	},
	nonempty(params) {
		return this.check(/* @__PURE__ */ _minLength(1, params));
	},
	max(n, params) {
		return this.check(/* @__PURE__ */ _maxLength(n, params));
	},
	length(n, params) {
		return this.check(/* @__PURE__ */ _length(n, params));
	},
	unwrap() {
		return this.element;
	}
});
function array(element, params) {
	return /* @__PURE__ */ _array(ZodArray, element, params);
}
const ZodObject = /*@__PURE__*/ $constructor("ZodObject", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodObjectJIT.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
	installLazyProp(inst, "shape", (self) => self._zod.def.shape, false);
}, {
	keyof() {
		return _enum(Object.keys(this._zod.def.shape));
	},
	catchall(catchall) {
		return this.clone(mergeDefs(this._zod.def, { catchall }));
	},
	passthrough() {
		return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
	},
	loose() {
		return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
	},
	strict() {
		return this.clone(mergeDefs(this._zod.def, { catchall: never() }));
	},
	strip() {
		return this.clone(mergeDefs(this._zod.def, { catchall: void 0 }));
	},
	extend(incoming) {
		return extend(this, incoming);
	},
	safeExtend(incoming) {
		return safeExtend(this, incoming);
	},
	merge(other) {
		return merge(this, other);
	},
	pick(mask) {
		return pick(this, mask);
	},
	omit(mask) {
		return omit(this, mask);
	},
	partial(...args) {
		return partial(ZodOptional, this, args[0]);
	},
	exactPartial(...args) {
		return partial(ZodExactOptional, this, args[0], "exactPartial");
	},
	required(...args) {
		return required(ZodNonOptional, this, args[0]);
	}
});
function object(shape, params) {
	const def = {
		type: "object",
		shape: shape ?? {},
		...normalizeParams(params)
	};
	return new ZodObject(def);
}
function strictObject(shape, params) {
	return new ZodObject({
		type: "object",
		shape,
		catchall: never(),
		...normalizeParams(params)
	});
}
const ZodUnion = /*@__PURE__*/ $constructor("ZodUnion", (inst, def) => {
	$ZodUnion.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
	inst.options = def.options;
});
function union(options, params) {
	return new ZodUnion({
		type: "union",
		options,
		...normalizeParams(params)
	});
}
const ZodDiscriminatedUnion = /*@__PURE__*/ $constructor("ZodDiscriminatedUnion", (inst, def) => {
	ZodUnion.init(inst, def);
	$ZodDiscriminatedUnion.init(inst, def);
});
function discriminatedUnion(discriminator, options, params) {
	return new ZodDiscriminatedUnion({
		type: "union",
		options,
		discriminator,
		...normalizeParams(params)
	});
}
const ZodIntersection = /*@__PURE__*/ $constructor("ZodIntersection", (inst, def) => {
	$ZodIntersection.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
});
function intersection(left, right) {
	return new ZodIntersection({
		type: "intersection",
		left,
		right
	});
}
const ZodTuple = /*@__PURE__*/ $constructor("ZodTuple", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodTuple.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => tupleProcessor(inst, ctx, json, params);
}, {
	rest(rest) {
		return this.clone({
			...this._zod.def,
			rest
		});
	},
	partial() {
		const def = this._zod.def;
		if (def.checks?.length) throw new Error(".partial() cannot be used on tuple schemas containing refinements");
		return this.clone({
			...def,
			items: def.items.map((item) => new ZodOptional({
				type: "optional",
				innerType: item
			}))
		});
	}
});
function tuple(items, _paramsOrRest, _params) {
	const hasRest = _paramsOrRest instanceof $ZodType;
	return new ZodTuple({
		type: "tuple",
		items,
		rest: hasRest ? _paramsOrRest : null,
		...normalizeParams(hasRest ? _params : _paramsOrRest)
	});
}
const ZodRecord = /*@__PURE__*/ $constructor("ZodRecord", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodRecord.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => recordProcessor(inst, ctx, json, params);
	inst.keyType = def.keyType;
	inst.valueType = def.valueType;
});
function record(keyType, valueType, params) {
	if (!valueType || !valueType._zod) return new ZodRecord({
		type: "record",
		keyType: string(),
		valueType: keyType,
		...normalizeParams(valueType)
	});
	return new ZodRecord({
		type: "record",
		keyType,
		valueType,
		...normalizeParams(params)
	});
}
const ZodEnum = /*@__PURE__*/ $constructor("ZodEnum", (inst, def) => {
	$ZodEnum.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
	inst.enum = def.entries;
	inst.options = [...inst._zod.values];
	const keys = new Set(Object.keys(def.entries));
	inst.extract = (values, params) => {
		const newEntries = {};
		for (const value of values) if (keys.has(value)) newEntries[value] = def.entries[value];
		else throw new Error(`Key ${value} not found in enum`);
		return new ZodEnum({
			...def,
			checks: [],
			...normalizeParams(params),
			entries: newEntries
		});
	};
	inst.exclude = (values, params) => {
		const newEntries = { ...def.entries };
		for (const value of values) if (keys.has(value)) delete newEntries[value];
		else throw new Error(`Key ${value} not found in enum`);
		return new ZodEnum({
			...def,
			checks: [],
			...normalizeParams(params),
			entries: newEntries
		});
	};
});
function _enum(values, params) {
	const entries = Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values;
	return new ZodEnum({
		type: "enum",
		entries,
		...normalizeParams(params)
	});
}
const ZodLiteral = /*@__PURE__*/ $constructor("ZodLiteral", (inst, def) => {
	$ZodLiteral.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => literalProcessor(inst, ctx, json, params);
	inst.values = new Set(def.values);
	Object.defineProperty(inst, "value", { get() {
		if (def.values.length > 1) throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
		return def.values[0];
	} });
});
function literal(value, params) {
	return new ZodLiteral({
		type: "literal",
		values: Array.isArray(value) ? value : [value],
		...normalizeParams(params)
	});
}
const ZodTransform = /*@__PURE__*/ $constructor("ZodTransform", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodTransform.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
	inst._zod.parse = (payload, _ctx) => {
		if (_ctx.direction === "backward") throw new $ZodEncodeError(inst.constructor.name);
		payload.addIssue = (issue$1) => {
			if (typeof issue$1 === "string") payload.issues.push(issue(issue$1, payload.value, def));
			else {
				const _issue = issue$1;
				if (_issue.fatal) _issue.continue = false;
				_issue.code ?? (_issue.code = "custom");
				if (!("input" in _issue)) _issue.input = payload.value;
				_issue.inst ?? (_issue.inst = inst);
				payload.issues.push(issue(_issue));
			}
		};
		const output = def.transform(payload.value, payload);
		if (output instanceof Promise) return output.then((output) => {
			payload.value = output;
			return payload;
		});
		payload.value = output;
		return payload;
	};
});
function transform(fn) {
	return new ZodTransform({
		type: "transform",
		transform: fn
	});
}
const ZodOptional = /*@__PURE__*/ $constructor("ZodOptional", (inst, def) => {
	$ZodOptional.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function optional(innerType) {
	return new ZodOptional({
		type: "optional",
		innerType
	});
}
const ZodExactOptional = /*@__PURE__*/ $constructor("ZodExactOptional", (inst, def) => {
	$ZodExactOptional.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
	return new ZodExactOptional({
		type: "optional",
		innerType
	});
}
const ZodNullable = /*@__PURE__*/ $constructor("ZodNullable", (inst, def) => {
	$ZodNullable.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
	return new ZodNullable({
		type: "nullable",
		innerType
	});
}
const ZodDefault = /*@__PURE__*/ $constructor("ZodDefault", (inst, def) => {
	$ZodDefault.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
	inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
	return new ZodDefault({
		type: "default",
		innerType,
		get defaultValue() {
			return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
		}
	});
}
const ZodPrefault = /*@__PURE__*/ $constructor("ZodPrefault", (inst, def) => {
	$ZodPrefault.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
	return new ZodPrefault({
		type: "prefault",
		innerType,
		get defaultValue() {
			return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
		}
	});
}
const ZodNonOptional = /*@__PURE__*/ $constructor("ZodNonOptional", (inst, def) => {
	$ZodNonOptional.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
	return new ZodNonOptional({
		type: "nonoptional",
		innerType,
		...normalizeParams(params)
	});
}
const ZodCatch = /*@__PURE__*/ $constructor("ZodCatch", (inst, def) => {
	$ZodCatch.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
	inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
	return new ZodCatch({
		type: "catch",
		innerType,
		catchValue: typeof catchValue === "function" ? catchValue : constantCatch(catchValue)
	});
}
const ZodPipe = /*@__PURE__*/ $constructor("ZodPipe", (inst, def) => {
	$ZodPipe.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
	inst.in = def.in;
	inst.out = def.out;
});
function pipe(in_, out) {
	return new ZodPipe({
		type: "pipe",
		in: in_,
		out
	});
}
const ZodReadonly = /*@__PURE__*/ $constructor("ZodReadonly", (inst, def) => {
	$ZodReadonly.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
	return new ZodReadonly({
		type: "readonly",
		innerType
	});
}
const ZodCustom = /*@__PURE__*/ $constructor("ZodCustom", (inst, def) => {
	$ZodCustom.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
});
function refine(fn, _params = {}) {
	return /* @__PURE__ */ _refine(ZodCustom, fn, _params);
}
function superRefine(fn, params) {
	return /* @__PURE__ */ _superRefine(fn, params);
}
// ../../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/coerce.js
function number(params) {
	return /* @__PURE__ */ _coercedNumber(ZodNumber, params);
}
const AiFindingSchema = strictObject({
	verdict: _enum([
		"aligned",
		"misaligned",
		"mixed",
		"insufficient_context"
	]),
	evidence: string().trim().min(1).max(400)
});
const AiAnalysisStateSchema = object({ status: _enum([
	"pending",
	"unavailable",
	"stale"
]) });
const AiVerdictSchema = object({
	status: literal("analyzed"),
	verdict: AiFindingSchema.shape.verdict
});
discriminatedUnion("status", [AiAnalysisStateSchema, AiVerdictSchema]);
const AiAnalysisSchema = discriminatedUnion("status", [AiAnalysisStateSchema, AiVerdictSchema.extend({ evidence: AiFindingSchema.shape.evidence })]);
const AiCoverageSchema = object({
	eligible: number$1().int().nonnegative(),
	analyzed: number$1().int().nonnegative(),
	flagged: number$1().int().nonnegative(),
	processing: boolean().optional(),
	pending: number$1().int().nonnegative()
});
const AiSettingsUpdateSchema = strictObject({
	enabled: boolean(),
	suites: array(string().regex(/^[a-z0-9][a-z0-9._-]{0,63}$/)).max(250),
	revision: number$1().int().nonnegative()
});
const AiSettingsSchema = object({
	...AiSettingsUpdateSchema.shape,
	available: boolean()
});
const AutoTopUpAmount = number$1().int().min(2500).max(99999999);
const AutoTopUpSetupSchema = object({
	amount: AutoTopUpAmount,
	threshold: number$1().int().positive().max(1e7),
	monthly_limit: AutoTopUpAmount
});
discriminatedUnion("action", [
	AutoTopUpSetupSchema.extend({ action: literal("enable") }),
	object({ action: literal("disable") }),
	object({
		action: literal("activate"),
		consent_id: uuid()
	})
]);
const AutoTopUpStatusSchema = discriminatedUnion("status", [AutoTopUpSetupSchema.extend({ status: _enum([
	"setup",
	"enabled",
	"paused",
	"off"
]) }), AutoTopUpSetupSchema.extend({
	status: literal("ready"),
	consent_id: uuid()
})]);
/**
* Billing's API shapes (docs/billing.md): an organization's month against its free allowance, its
* paid credits, the packs for sale, and the staff grant. Credits are screenshots: one pays for one
* screenshot registered in a build.
*/
/** `YYYY-MM-DD`, a UTC day. */
const Day = string().regex(/^\d{4}-\d{2}-\d{2}$/);
const Count = number$1().int().nonnegative();
/** A credit pack for sale: one Stripe price, by its lookup key (`infra/stripe/catalog.json`). */
const CreditPackSchema = object({
	/** The price's lookup key, e.g. `credits_small_v3`: what a checkout names. */
	id: string(),
	credits: number$1().int().positive(),
	/** In the currency's smallest unit (cents). */
	amount: number$1().int().positive(),
	currency: string()
});
const CreditEntrySchema = object({
	kind: _enum([
		"purchase",
		"grant",
		"refund",
		"dispute",
		"expiry"
	]),
	/** The change to the paid balance: positive for purchases and grants, negative for reversals and expiry. */
	credits: number$1().int(),
	created_at: number$1().int(),
	/** A grant's reason, or what a reversal was for. */
	reason: string().nullable()
});
/**
* Paid credits from one purchase or grant: a lot. Each expires on its own date (a purchase 12 months
* after it was bought, a grant when staff chose, or never), and builds use the lot closest to
* expiry first.
*/
const CreditLotSchema = object({
	kind: _enum(["purchase", "grant"]),
	/** What the lot started with. */
	credits: number$1().int().positive(),
	/** What is left of it: refunds, use and expiry take it down. */
	remaining: Count,
	created_at: number$1().int(),
	/** When what is left expires; null for a grant that never does. */
	expires_at: number$1().int().nullable(),
	/** A purchase's pack, or a grant's reason. */
	reason: string().nullable()
});
const BillingSummarySchema = object({
	org: object({
		id: string(),
		slug: string(),
		name: string()
	}),
	/** This UTC calendar month: screenshots charged so far, split into free and paid. */
	month: object({
		start: Day,
		/** The first day of next month, when the free allowance starts again. */
		resets: Day,
		screenshots: Count,
		free: Count,
		paid: Count
	}),
	/**
	* The monthly free allowance: 10,000 screenshots while the organization keeps the GitHub App
	* installation it claimed the allowance with active, otherwise none.
	*/
	free: object({
		eligible: boolean(),
		allowance: Count,
		remaining: Count
	}),
	/** Paid credits left. Negative when builds already under way used more than there was: the next pack pays that first. */
	balance: number$1().int(),
	/** Free and paid screenshots left this month; a build is refused when this can't cover it. */
	available: number$1().int(),
	/** The person may buy packs and open the payment portal: an owner or admin. */
	can_manage: boolean(),
	/** Whether packs can be bought here, and if not, why. */
	checkout: object({
		available: boolean(),
		message: string().nullable(),
		/** Server time in Unix milliseconds, used when starting a Checkout attempt. */
		server_time_ms: Count.optional()
	}),
	/** Whether the Stripe customer portal (receipts, saved cards) can be opened: after the first purchase. */
	portal: boolean(),
	auto_top_up: AutoTopUpStatusSchema.nullable().optional(),
	packs: array(CreditPackSchema),
	/** The lots with credits left, the one used next first: the soonest to expire. */
	lots: array(CreditLotSchema),
	/**
	* Paid credits that expire within 30 days (the first reminder) and when the first of them do,
	* and `overdue`: credits past their expiry that the daily job hasn't written off yet (it does
	* at its next run with a quiet ledger). Null when there are neither.
	*/
	expiring_soon: object({
		credits: Count,
		first_expires_at: number$1().int().nullable(),
		overdue: Count
	}).nullable(),
	/** Whether the buyer is emailed before credits expire here: false where billing email is off. */
	reminders: boolean(),
	/** The latest purchases, grants, reversals and expiries, newest first. */
	entries: array(CreditEntrySchema)
});
const CheckoutAttemptRequestSchema = object({
	pack: string().min(1).max(100),
	/** Server-aligned Unix milliseconds, then a random UUID v4. */
	attempt_id: string().regex(/^[0-9]{13}\.[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
});
/** A Stripe-hosted page to send the browser to: Checkout, or the customer portal. */
const RedirectSchema = object({ url: url() });
const StripeEventSchema = object({
	id: string().min(1),
	type: string().min(1),
	data: object({ object: record(string(), unknown()) })
});
const StripeReceiptSchema = object({
	/** False for a redelivery of an event already applied. */
	applied: boolean(),
	event: string()
});
// ../../packages/shared/src/limits.ts
/** Hard limits that protect the service regardless of plan. See issue #1, "Limits". */
const LIMITS = {
	screenshotsPerBuild: 5e3,
	maxWidth: 4096,
	/** Work grows per row too: a 1 px wide image as tall as maxPixels allows costs seconds of CPU. */
	maxHeight: 65536,
	maxPixels: 4e7,
	maxPngBytes: 26214400,
	imagesPerPack: 1e3,
	maxPackBytes: 50331648,
	/** Includes the first request. Retries also consume ingress, even if the pack was already stored. */
	packAttemptsPerImage: 8,
	maxJsonBodyBytes: 65536,
	/** Includes JSON escaping and base64url expansion of scoped page filters. */
	maxPageCursorLength: 4096,
	maxRegistrationBytes: 33554432,
	maxMcpBodyBytes: 524288,
	maxGithubWebhookBytes: 26214400,
	maxStripeWebhookBytes: 1048576,
	/** The bounded JSON manifest precedes the PNGs. 1,000 entries fit in this cap. */
	maxPackManifestBytes: 131072,
	ignoreRectsPerScreenshot: 32,
	maxShards: 64,
	maxAncestors: 200,
	/** A build that has not finalized by then expires. */
	finalizeDeadlineMs: 216e5,
	/**
	* A build still diffing this long after it finalized completes anyway: pairs not compared by
	* then are errors, which ask for review. The diff consumer's worst case is about 25 minutes:
	* a 25-pair message splits on each second attempt (25, 13, 7, 4, 2, 1: five failed attempts and
	* five 30 s retry delays), the one pair is tried six times (max_retries 5, five 30 s delays),
	* and the dead-letter consumer tries six more times (five 30 s delays): 17 attempts of at most a
	* minute (the 60 s CPU limit) plus 7.5 minutes of delays. An hour more than doubles that, and
	* also catches a message dropped unparsed or a dead letter that couldn't be recorded.
	*/
	diffDeadlineMs: 36e5,
	/**
	* A re-run build (`rerun_of`) takes the shards that haven't registered from the previous attempt
	* once nothing has registered or finalized for its settle window: at least this, plus how long
	* the previous attempt's shards took to arrive, at most `rerunSettleMaxMs`.
	*/
	rerunSettleMinMs: 3e5,
	rerunSettleMaxMs: 18e5
};
// ../../packages/shared/src/diagnostics.ts
/** Bounded observations made by the capture SDK. Application-specific readiness is known by the test. */
const CAPTURE_WAITS = [
	"networkIdle",
	"assets",
	"media",
	"layout",
	"domSettle"
];
const waits = array(_enum(CAPTURE_WAITS)).max(CAPTURE_WAITS.length).refine((stages) => new Set(stages).size === stages.length);
/** Null represents a non-finite caller setting (for example, unlimited layout checks). */
const CaptureWaitSettingsSchema = object({
	networkIdleTimeout: number$1().nullable(),
	assetTimeout: number$1().nullable(),
	layoutChecks: number$1().nullable(),
	layoutInterval: number$1().nullable(),
	settleMs: number$1().nullable(),
	settleTimeout: number$1().nullable()
});
const motion = _enum([
	"unchecked",
	"none",
	"ignored_only",
	"outside_ignore",
	"geometry_changed",
	"unavailable"
]);
const ExternalMediaSchema = object({
	origin: string().max(255).refine((value) => {
		const url = URL.parse(value);
		return url !== null && (url.protocol === "http:" || url.protocol === "https:") && url.origin === value;
	}),
	type: _enum([
		"image",
		"video",
		"iframe"
	])
});
const environmentValue = string().regex(/^[\w.+-]{1,128}$/);
const reportedEnvironmentValue = environmentValue.refine((value) => value.toLowerCase() !== "unknown", "Omit unknown environment details");
const RendererEnvironmentSchema = object({
	os: reportedEnvironmentValue,
	os_release: reportedEnvironmentValue.optional(),
	arch: reportedEnvironmentValue.optional()
});
const CaptureBrowserSchema = object({
	name: reportedEnvironmentValue,
	version: reportedEnvironmentValue
});
const CaptureEnvironmentSchema = object({
	browser: CaptureBrowserSchema.nullable(),
	viewport: object({
		width: number$1().int().positive(),
		height: number$1().int().positive(),
		device_scale_factor: number$1().positive()
	}),
	runner: object({
		os: environmentValue,
		os_release: environmentValue.nullable(),
		arch: environmentValue
	}),
	/** Renderer host details supplied by the caller that provisions the browser. */
	renderer: RendererEnvironmentSchema.nullable()
});
const CaptureEvidenceSchema = object({
	version: literal(1),
	target: _enum([
		"viewport",
		"full_page",
		"locator"
	]),
	width: number$1().int().positive(),
	height: number$1().int().positive(),
	environment: CaptureEnvironmentSchema.optional(),
	geometry: object({
		document_origin_css: tuple([number$1(), number$1()]).nullable(),
		device_scale_factor: number$1().positive()
	}).optional(),
	frames_sampled: union([literal(1), literal(2)]),
	readiness: object({
		checked: waits,
		settings: CaptureWaitSettingsSchema.optional(),
		timed_out: waits,
		/** Checks that returned without reaching their readiness condition or deadline. */
		unmet: waits.optional(),
		application: literal("unknown"),
		unstabilized_frames: number$1().int().positive().optional(),
		unfrozen_images: number$1().int().positive().optional()
	}).refine((record) => [...record.timed_out, ...record.unmet ?? []].every((stage) => record.checked.includes(stage))),
	motion,
	external_media: array(ExternalMediaSchema).max(8).optional()
}).refine((record) => record.frames_sampled === 1 ? record.motion === "unchecked" || record.motion === "geometry_changed" : record.motion !== "unchecked");
/** Rerun from the original working directory. Paths and titles stay local by default. */
const text = string().min(1).max(1024).regex(/^[^\p{Cc}]+$/u);
const relativeFile = text.refine((value) => !/^(?:\/|[a-z]:)|\\|(?:^|\/)\.\.(?:\/|$)/i.test(value));
const resourceReference = /(?:\/\/\S|(?:data|blob):|[a-z][a-z\d+.-]*:\S|[?&][^\s=]+=)/i;
/** Ladle source locations are relative to the project that built meta.json. */
const localPath = relativeFile.refine((path) => !/[:?#&]|\/\//.test(path));
const viewportSpec$1 = string().regex(/^[\w.-]+=\d+x\d+(?:@\d+(?:\.\d+)?)?$/);
const storyId = relativeFile.regex(/^[^*:?"<>|]+$/).refine((id) => !resourceReference.test(id));
const LadleLocationSchema = object({
	file: localPath,
	line: number$1().int().positive()
});
const LadleReplaySchema = object({
	/** A checkout-relative build directory or a local development server origin. */
	source: union([localPath, string().regex(/^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?\/?$/)]),
	viewports: array(viewportSpec$1).max(128).optional(),
	timeout: number$1().min(1).optional(),
	single_frame: literal(true).optional()
});
const LadleCaptureSchema = object({
	story: storyId,
	location: LadleLocationSchema.optional(),
	replay: LadleReplaySchema.optional()
});
const storybookModeName = string().regex(/^[\w-][\w.-]*$/, "mode names may use letters, numbers, underscores, hyphens and non-leading dots");
const storybookGlobals = record(string().regex(/^[\w-]+$/, "global names may use letters, numbers, underscores and hyphens"), string().regex(/^[\w -]+$/, "global values may use letters, numbers, spaces, underscores and hyphens").refine((value) => !/^-?\d+$/.test(value), "Storybook converts numeric strings in URLs to numbers. Use a non-numeric global value.")).refine((globals) => Object.keys(globals).length > 0, "each mode needs at least one Storybook global");
const StorybookModesSchema = record(storybookModeName, storybookGlobals);
const StorybookReplaySchema = object({
	source: localPath,
	viewport: viewportSpec$1,
	mode: object({
		name: storybookModeName,
		globals: storybookGlobals
	}).optional(),
	timeout: number$1().min(1).max(0x7fffffff).optional(),
	single_frame: boolean(),
	full_page: boolean()
});
const StorybookCaptureSchema = object({
	story: storyId,
	replay: StorybookReplaySchema.optional()
});
const CaptureRerunSchema = object({
	config: relativeFile.nullable(),
	file: relativeFile,
	line: number$1().int().positive(),
	project: string().max(256).regex(/^[^\p{Cc}]*$/u),
	title_path: array(text).min(1).max(40),
	/** Known empty tag set, so an exact grep cannot also match title or tag text from another test. */
	untagged: literal(true).optional()
});
/** Suppress all replay fields together when a private URL could be disclosed by the selector. */
const ReportableCaptureRerunSchema = CaptureRerunSchema.refine((rerun) => {
	const paths = [rerun.file, rerun.config ?? rerun.file];
	return paths.every((path) => !/[:?#]/.test(path)) && [
		...paths,
		rerun.project,
		...rerun.title_path
	].every((value) => !resourceReference.test(value));
}, "a replay selector must not contain URLs or signed resource parameters");
/** Keep each metadata-derived label or diagnostic on one terminal line. JSON keeps the raw value. */
function displayLine(value) {
	return value.replace(/[\p{Cc}\p{Zl}\p{Zp}\p{Bidi_Control}]/gu, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);
}
const MOTION_NOTE = {
	unchecked: "The capture sampled one frame. Motion was not checked.",
	none: "The sampled frames match: no pixel differs by more than the default comparison threshold.",
	ignored_only: "Only pixels within the recorded ignore regions changed visibly.",
	outside_ignore: "Pixels changed visibly outside the recorded ignore regions.",
	geometry_changed: "The capture dimensions or ignore boundaries changed during sampling.",
	unavailable: "The two frames could not be compared. The capture is marked unstable."
};
function describeCaptureEvidence(evidence) {
	if (!evidence) return "Readiness checks and sampled motion are unavailable for this capture.";
	const { checked, timed_out, unmet, unfrozen_images, unstabilized_frames } = evidence.readiness;
	const lines = [];
	if (checked.length) {
		lines.push(`Checked ${checked.join(", ")}.`);
		if (timed_out.length) lines.push(`Waits that timed out: ${timed_out.join(", ")}.`);
		if (unmet?.length) lines.push(`Readiness conditions left unmet: ${unmet.join(", ")}.`);
		if (!timed_out.length && !unmet?.length) lines.push("All recorded waits completed.");
	} else lines.push("No readiness checks were recorded.");
	if (unstabilized_frames) lines.push(`Child frames left unstabilized: ${unstabilized_frames}.`);
	if (unfrozen_images) lines.push(`Animated images left unfrozen: ${unfrozen_images}.`);
	return [
		...lines,
		"Application readiness is unknown.",
		MOTION_NOTE[evidence.motion]
	].join(" ");
}
// ../../packages/shared/src/schemas.ts
const Sha256Schema = string().regex(/^[0-9a-f]{64}$/, "must be a lowercase hex SHA-256");
const CommitShaSchema = string().regex(/^[0-9a-f]{40}([0-9a-f]{24})?$/, "must be a full git commit SHA");
/** A suite name: its own set of baselines, e.g. "pages" or "components". */
const SuiteSchema = string().regex(/^[a-z0-9][a-z0-9._-]{0,63}$/, "lowercase letters, digits, '.', '_' and '-'");
/** A screenshot name, e.g. "pages/home/desktop". Printable, no leading or trailing slash. */
const ScreenshotNameSchema = string().min(1).max(300).regex(/^[^\s/\p{Cc}][^\p{Cc}]*$/u, "printable characters, not starting with '/' or whitespace").refine((name) => !name.endsWith("/"), "must not end with '/'");
const BranchSchema = string().min(1).max(255);
/** `[x, y, width, height]` in pixels. */
const RectSchema = tuple([
	number$1().int().nonnegative(),
	number$1().int().nonnegative(),
	number$1().int().positive(),
	number$1().int().positive()
]);
/** Selectors containing URLs, non-portable paths or oversized titles are useful only in the local report. */
const SharedCaptureRerunSchema = ReportableCaptureRerunSchema.refine((rerun) => JSON.stringify(rerun).length <= 2048, "selectors shared with reviewers must fit in 2048 characters");
/** The public subset of a capture sidecar. Frame files stay local. The test selector is optional. */
const captureFields = {
	/** An opaque hash of the local Playwright project, available independently of replay sharing. */
	capture_project: Sha256Schema.optional(),
	capture_evidence: CaptureEvidenceSchema.optional(),
	rerun_selector: SharedCaptureRerunSchema.optional()
};
/** A diagnostic record describes the stored PNG, in the crop and device scale of that capture. */
function captureSizeMatches(shot) {
	const evidence = shot.capture_evidence;
	return evidence === void 0 || evidence.width === shot.width && evidence.height === shot.height;
}
const ScreenshotEntrySchema = object({
	...captureFields,
	name: ScreenshotNameSchema,
	sha256: Sha256Schema,
	width: number$1().int().min(1).max(LIMITS.maxWidth),
	height: number$1().int().min(1).max(LIMITS.maxHeight),
	ignore: array(RectSchema).max(LIMITS.ignoreRectsPerScreenshot).default([]),
	meta: record(string().max(64), union([
		string().max(256),
		number$1(),
		boolean()
	])).optional()
}).refine(captureSizeMatches, "capture evidence dimensions must match the PNG");
/**
* Where a pull request build's result goes on GitHub. `head_sha` is the pull request's head commit
* (`pull_request.head.sha` in the event), which the check run is posted on: on a `pull_request` run
* the rendered commit is the merge commit GitHub creates, which the pull request doesn't show.
*/
const GitHubContextSchema = object({
	head_sha: CommitShaSchema,
	pr: number$1().int().positive(),
	/** The pull request's title (`pull_request.title` in the event), shown in the review UI's lists. */
	title: string().trim().min(1).max(256).optional(),
	/**
	* When GitHub last updated the pull request as the event saw it (`pull_request.updated_at`, ms):
	* the newest title wins, whether it came with an upload or the `pull_request` webhook. Without it,
	* the title is kept only while none is recorded.
	*/
	title_at: number$1().int().nonnegative().optional()
});
const ForkPreviewSettingsSchema = object({ allow_fork_previews: boolean() });
const ForkPreviewRequestSchema = strictObject({
	repository: string().max(200).regex(/^[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.-]+$/),
	run: number$1().int().positive(),
	attempt: number$1().int().positive(),
	pr: number$1().int().positive(),
	suite: SuiteSchema,
	head: CommitShaSchema,
	artifact: number$1().int().positive(),
	proof: Sha256Schema
});
const ForkPreviewReceiptSchema = object({ token: string().regex(new RegExp(`^vtfork_[A-Za-z0-9._-]+$`)) });
const CreateBuildSchema = object({
	suite: SuiteSchema,
	mode: _enum(["full", "subset"]).optional(),
	allow_mass_removal: boolean().optional(),
	commit: CommitShaSchema,
	branch: BranchSchema,
	base_branch: BranchSchema.optional(),
	/** The pull request; `github.pr` sets it too. */
	pr: number$1().int().positive().optional(),
	/** First-parent ancestors of the rendered commit, nearest first. */
	ancestors: array(CommitShaSchema).max(LIMITS.maxAncestors).default([]),
	/** Restrict standalone reference candidates to captures on this build's branch. */
	ancestor_scope: literal("same_branch").optional(),
	shards: number$1().int().min(1).max(LIMITS.maxShards).default(1),
	/** The same nonce joins the same build, so a re-run shard doesn't start a new one. */
	nonce: string().min(1).max(200).optional(),
	/**
	* The nonce of the previous attempt's build, when this build is a CI re-run (GitHub Actions
	* attempt N names attempt N-1's). Shards that don't upload to this build within its settle
	* window are reused from that build (docs/github.md, "Re-runs").
	*/
	rerun_of: string().min(1).max(200).optional(),
	/** For a pull request build: the head commit its check run goes on. */
	github: GitHubContextSchema.optional(),
	/**
	* How many screenshots this upload will register (this shard's, when sharded). A new build
	* is refused up front when this month's free allowance and the paid credits can't cover
	* them (`402 credits_exhausted`); without it, when nothing is left (docs/billing.md).
	*/
	screenshots: number$1().int().min(1).max(LIMITS.screenshotsPerBuild).optional()
}).refine((build) => build.github === void 0 || build.pr === void 0 || build.pr === build.github.pr, {
	message: "pr and github.pr name different pull requests",
	path: ["github", "pr"]
}).refine((build) => build.ancestor_scope === void 0 || build.pr === void 0 && build.github === void 0, {
	message: "ancestor_scope is only available outside pull requests",
	path: ["ancestor_scope"]
}).refine((build) => build.rerun_of === void 0 || build.nonce !== void 0 && build.nonce !== build.rerun_of, {
	message: "rerun_of needs a nonce of this build's own, other than the one it names",
	path: ["rerun_of"]
}).refine((build) => build.mode !== "subset" || !build.allow_mass_removal, {
	message: "allow_mass_removal is only available for full builds",
	path: ["allow_mass_removal"]
});
const RegisterShardSchema = object({ screenshots: array(ScreenshotEntrySchema.superRefine(({ width, height }, ctx) => {
	if (width * height > LIMITS.maxPixels) ctx.addIssue({
		code: "custom",
		message: `${width}x${height} is over the ${LIMITS.maxPixels} pixel limit`
	});
})).max(LIMITS.screenshotsPerBuild).refine((entries) => new Set(entries.map((entry) => entry.name)).size === entries.length, "names must be unique") });
object({
	version: literal(2),
	images: array(object({
		sha256: Sha256Schema,
		length: number$1().int().min(33).max(LIMITS.maxPngBytes)
	})).min(1).max(LIMITS.imagesPerPack)
});
const BUILD_STATUSES = [
	"pending",
	"uploaded",
	"diffing",
	"completing",
	"passed",
	"changes_requested",
	"accepted",
	"rejected",
	"expired",
	"failed",
	"superseded"
];
/** Where one image is stored. */
const LocationSchema = object({
	sha256: Sha256Schema,
	key: string(),
	length: number$1().int().positive(),
	width: number$1().int().positive(),
	height: number$1().int().positive()
});
object({
	version: literal(1),
	build_id: string(),
	shard: number$1().int().nonnegative(),
	screenshots: array(ScreenshotEntrySchema)
});
/** A connected group of changed pixels: its bounding box and how many pixels changed. */
const RegionSchema = object({
	x: number$1().int().nonnegative(),
	y: number$1().int().nonnegative(),
	w: number$1().int().positive(),
	h: number$1().int().positive(),
	pixels: number$1().int().positive()
});
object({
	version: literal(1),
	width: number$1().int().positive(),
	height: number$1().int().positive(),
	regions: array(RegionSchema).min(1).max(128)
}).refine(({ width, height, regions }) => regions.every(({ x, y, w, h, pixels }) => x + w <= width && y + h <= height && pixels <= w * h), {
	path: ["regions"],
	message: "Region dimensions and pixel counts must fit the image"
});
const ENTRY_STATUSES = [
	"unchanged",
	"changed",
	"added",
	"removed"
];
const comparisonAge = number$1().int().min(1).max(20);
const historyCount = number$1().int().min(0).max(20);
const RecentComparisonsSchema = object({
	compared: historyCount,
	changes: array(object({
		age: comparisonAge,
		fingerprint: string().optional()
	})).max(20),
	unstable: array(comparisonAge).max(20)
});
const SameCommitCaptureSchema = object({
	previous_build_id: string(),
	previous_build_number: number$1().int().positive(),
	outcome: _enum([
		"same_bytes",
		"different_bytes",
		"incomparable"
	])
});
const TestListSchema = array(object({
	name: string(),
	compared: historyCount,
	/** Ages of changes, newest first. Age 1 is the latest successful comparison. */
	changes: array(comparisonAge).max(20),
	/** Largest number of matching diffs, or zero if none repeated. */
	repeated: historyCount,
	unstable: historyCount,
	external_media: CaptureEvidenceSchema.shape.external_media,
	same_commit_capture: SameCommitCaptureSchema.optional()
}));
const ResultEntrySchema = object({
	...captureFields,
	same_commit_capture: SameCommitCaptureSchema.optional(),
	recent_comparisons: RecentComparisonsSchema.optional(),
	name: string(),
	status: _enum(ENTRY_STATUSES),
	head: LocationSchema.nullable(),
	base: LocationSchema.nullable(),
	ignore: array(RectSchema).default([]),
	meta: record(string(), union([
		string(),
		number$1(),
		boolean()
	])).optional(),
	/** Up to 32 reported change regions, largest first. Nearby components can share a box. */
	regions: array(RegionSchema).optional(),
	/** The 1-bit change mask, at the head's size. Only for changed pairs. */
	mask: LocationSchema.optional(),
	/** Optional, versioned navigation geometry for this comparison. */
	region_detail: LocationSchema.optional(),
	/** Absent for legacy results, null for unavailable geometry, zero for a known empty list. */
	region_count: number$1().int().nonnegative().nullable().optional(),
	/** The stored preview of the head, with its actual encoded dimensions. */
	thumb: LocationSchema.optional(),
	/** Equal for identical changes on different screenshots (`fp1_…`); see diff-core's NOTES.md. */
	fingerprint: string().optional(),
	changed_pixels: number$1().int().nonnegative().optional(),
	changed_ratio: number$1().min(0).max(1).optional(),
	size_changed: boolean().optional(),
	/** Why the pair could not be compared. The screenshot then counts as changed, to be reviewed. */
	error: string().optional()
});
const ResultsSchema = object({
	version: literal(1),
	build_id: string(),
	reference_build_id: string().nullable(),
	entries: array(ResultEntrySchema)
});
const CountsSchema = object({
	unchanged: number$1().int().nonnegative(),
	changed: number$1().int().nonnegative(),
	added: number$1().int().nonnegative(),
	removed: number$1().int().nonnegative()
});
const DECISIONS = ["approved", "rejected"];
/** Annotations use original screenshot pixels. A single pixel is a pin. */
const MAX_COMMENT_LENGTH = 2e3;
const ReviewerSubjectSchema = string().startsWith("user:").min(6).max(200);
const CommentInput = {
	id: uuid(),
	text: string().trim().min(1).max(MAX_COMMENT_LENGTH)
};
const StartAnnotationSchema = strictObject({
	kind: literal("start"),
	rect: RectSchema.optional().describe("Omit to comment on the whole screenshot."),
	...CommentInput
});
const ReplyAnnotationSchema = strictObject({
	kind: literal("reply"),
	thread: uuid(),
	...CommentInput
});
const ResolveAnnotationSchema = strictObject({
	kind: literal("resolve"),
	thread: uuid(),
	resolved: boolean()
});
discriminatedUnion("kind", [
	StartAnnotationSchema.extend({ rect: RectSchema }),
	ReplyAnnotationSchema,
	ResolveAnnotationSchema
]);
const CommentSession = { if_reviewer: ReviewerSubjectSchema };
const StartDiscussionSchema = StartAnnotationSchema.omit({ kind: true }).extend(CommentSession);
const ReplyDiscussionSchema = ReplyAnnotationSchema.omit({
	kind: true,
	thread: true
}).extend(CommentSession);
const ResolveDiscussionSchema = ResolveAnnotationSchema.omit({
	kind: true,
	thread: true
}).extend(CommentSession);
discriminatedUnion("kind", [
	StartAnnotationSchema.extend(CommentSession),
	ReplyAnnotationSchema.extend(CommentSession),
	ResolveAnnotationSchema.extend(CommentSession)
]);
const AnnotationsSchema = array(object({
	id: uuid(),
	rect: RectSchema,
	whole_screenshot: literal(true).optional().describe("When present, this thread has no image marker. Ignore rect."),
	resolved: boolean(),
	comments: array(object({
		...CommentInput,
		author: string(),
		author_id: string(),
		created_at: number$1().int()
	})).min(1)
}));
const AnnotationSummariesSchema = array(object({
	name: ScreenshotNameSchema,
	open: number$1().int().nonnegative(),
	total: number$1().int().positive(),
	thread: uuid().nullable()
}));
const MAX_DECISIONS_PER_REVIEW = 1e3;
const ReviewDecisionSchema = object({
	name: ScreenshotNameSchema,
	/** The head the reviewer saw; null for a removed screenshot, which has none. */
	head_sha256: Sha256Schema.nullable(),
	/** null clears an earlier decision. */
	decision: _enum(DECISIONS).nullable(),
	reason: string().max(500).optional()
});
/** Where a decision was made: the review UI, the CLI, an agent through MCP, or the API directly. */
const REVIEW_VIA = [
	"ui",
	"cli",
	"mcp",
	"api"
];
const ReviewRequestSchema = object({
	/** Match the build's review_revision (zero if absent). A successful conditional batch always advances it once. */
	if_review_revision: number$1().int().nonnegative().optional(),
	decisions: array(ReviewDecisionSchema).max(MAX_DECISIONS_PER_REVIEW).refine((items) => new Set(items.map((item) => item.name)).size === items.length, "names must be unique"),
	/** Why, for the audit trail and the pull request comment. */
	note: string().min(1).max(500).optional(),
	/**
	* Audit labels the caller declares: where the decisions were made and by which client. Who
	* decided always comes from the credential; the MCP server sets these itself for its agents.
	*/
	via: _enum(REVIEW_VIA).optional(),
	client: string().min(1).max(200).optional()
}).refine(({ decisions, if_review_revision }) => decisions.length > 0 || if_review_revision !== void 0, {
	path: ["decisions"],
	message: "an empty review requires if_review_revision"
}).meta({
	if: { required: ["if_review_revision"] },
	else: { properties: { decisions: { minItems: 1 } } }
});
/** Both pins are required on routes that protect the entire observed decision. */
const SnapshotReviewRequestSchema = ReviewRequestSchema.safeExtend({
	if_review_revision: ReviewRequestSchema.shape.if_review_revision.unwrap(),
	if_decision_snapshot: string().min(1).max(200)
});
/** Applying decisions always sends the original snapshot and a stable request ID. */
const ApplyReviewRequestSchema = SnapshotReviewRequestSchema.safeExtend({ operation_id: uuid() });
const BrowserApplyReviewRequestSchema = ApplyReviewRequestSchema.safeExtend({ if_reviewer: ReviewerSubjectSchema });
/** A browser edit also belongs to the signed-in account that produced it. */
const SessionReviewRequestSchema = SnapshotReviewRequestSchema.safeExtend({
	/** Fresh per browser batch. A read can confirm the commit after a lost response. */
	operation_id: uuid().optional(),
	if_reviewer: ReviewerSubjectSchema
});
/**
* A re-run build's link to the previous attempt (`rerun_of` at create). Shards that don't register
* by `settles_at` are filled from `build_id` (`inherited_shards`): their screenshots as that build
* registered them, compared with this build's reference.
*/
const RerunSchema = object({
	/** The previous attempt's build, or null when none matched (`refused` says why). */
	build_id: string().nullable(),
	build_number: number$1().int().positive().nullable(),
	/** Shards taken from the previous attempt, because their jobs didn't upload to this build. */
	inherited_shards: array(number$1().int().nonnegative()),
	/** While shards are missing: when they will be taken from the previous attempt. */
	settles_at: number$1().int().nullable(),
	/** Why no shard can be taken from the previous attempt; the build then waits for every shard. */
	refused: string().nullable()
});
const ReferenceReasonSchema = discriminatedUnion("code", [
	object({
		code: literal("first_build_of_suite"),
		other_suites: array(SuiteSchema).max(5),
		suggested_suite: SuiteSchema.optional()
	}),
	object({
		code: literal("no_ancestors_sent"),
		fixed_base_branch: BranchSchema.optional()
	}),
	object({
		code: literal("no_ancestor_builds"),
		ancestors_checked: number$1().int().positive()
	})
]);
/** A caller-reported, versioned SDK identifier for diagnostics. */
const SdkClientSchema = string().max(128).regex(/^@[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*@[0-9A-Za-z][0-9A-Za-z.+-]*$/);
/** A build as the API returns it. */
const BuildSchema = object({
	ai_findings: array(object({
		name: ScreenshotNameSchema,
		result: AiAnalysisSchema
	})).optional(),
	ai_coverage: AiCoverageSchema.optional(),
	id: string(),
	number: number$1().int().positive(),
	suite: string(),
	commit: string(),
	branch: string(),
	base_branch: string().nullable(),
	pr: number$1().int().positive().nullable(),
	/** The pull request's head commit, where its check run is; null without `github` at create. */
	head_sha: string().nullable(),
	/** The SDK that created the build, when it identified itself. */
	client: SdkClientSchema.optional(),
	status: _enum(BUILD_STATUSES),
	/** Present only for an explicitly selected upload. */
	mode: literal("subset").optional(),
	/** Uploaded by untrusted fork CI. Scoped to its own pull request preview. */
	fork_preview: literal(true).optional(),
	/** Full reference size for a completed subset, when it had a reference. */
	reference_screenshots: number$1().int().nonnegative().optional(),
	/** Why a build failed, when it did. */
	error: string().nullable(),
	reference_build_id: string().nullable(),
	/** Absent with a reference or when an older build recorded no reason. */
	reference_reason: ReferenceReasonSchema.optional(),
	shards: number$1().int().positive(),
	shards_registered: array(number$1().int().nonnegative()),
	shards_finalized: array(number$1().int().nonnegative()),
	/** A CI re-run's link to the previous attempt's build; null (or absent) for any other build. */
	rerun: RerunSchema.nullable().optional(),
	counts: CountsSchema,
	/** Advances on a decision change or an accepted conditional batch. Absent before the first edit or on older builds. */
	review_revision: number$1().int().nonnegative().optional(),
	/** Decisions on this build's changes, approved automatically or by a reviewer. */
	review: object({
		approved: number$1().int().nonnegative(),
		rejected: number$1().int().nonnegative()
	}),
	/** Diff work planned for the build, and how much is done. */
	diffs_planned: number$1().int().nonnegative(),
	diffs_done: number$1().int().nonnegative(),
	created_at: number$1().int(),
	finalized_at: number$1().int().nullable(),
	completed_at: number$1().int().nullable()
});
/** One screenshot's current decision. */
const DecisionViewSchema = object({
	name: string(),
	decision: _enum(DECISIONS).nullable(),
	source: _enum(["user", "auto"]).nullable(),
	reason: string().nullable(),
	decided_by: string().nullable(),
	decided_at: number$1().int().nullable(),
	/** The audit trail of the decision, when one was recorded: where, which client, and the note. */
	via: _enum(REVIEW_VIA).nullable().optional(),
	client: string().nullable().optional(),
	note: string().nullable().optional()
});
/** An image the browser can load from an authenticated or signed URL. */
const ImageViewSchema = object({
	sha256: string(),
	width: number$1().int().positive(),
	height: number$1().int().positive(),
	url: string()
});
/** One results entry as the review UI sees it. */
const ScreenshotViewSchema = DecisionViewSchema.extend({
	/** Display label only when the capture identifies its tool. The uploader can be a different client. */
	capture_tool: string().min(1).max(64).optional(),
	ai_analysis: AiAnalysisSchema.optional(),
	...captureFields,
	status: _enum(ENTRY_STATUSES),
	head: ImageViewSchema.nullable(),
	base: ImageViewSchema.nullable(),
	ignore: array(RectSchema),
	meta: record(string(), union([
		string(),
		number$1(),
		boolean()
	])).optional(),
	/** From the diff engine, as on results entries: see `ResultEntrySchema`. */
	regions: array(RegionSchema).optional(),
	/** URLs for the change mask and the head's thumbnail. */
	mask_url: string().optional(),
	region_count: ResultEntrySchema.shape.region_count,
	/** A full-page preview. Older clients fall back to the head for cropped previews. */
	thumb_url: string().optional(),
	/** A top crop, with the number of rows covered in the original screenshot. */
	thumb_crop: object({
		url: string(),
		source_height: number$1().int().positive()
	}).optional(),
	fingerprint: string().optional(),
	changed_pixels: number$1().int().nonnegative().optional(),
	changed_ratio: number$1().min(0).max(1).optional(),
	size_changed: boolean().optional(),
	error: string().optional()
});
/** Match pending image hints only when the account lookup did not rotate the session. */
const ImageLinksRequestSchema = object({ names: array(ScreenshotNameSchema).min(1).max(32) }).extend({ preload: literal(true).optional() });
const ImageLinksSchema = object({
	entries: array(ScreenshotViewSchema.pick({
		name: true,
		head: true,
		base: true,
		mask_url: true,
		region_count: true,
		regions: true,
		thumb_url: true,
		thumb_crop: true
	})).min(1).max(32),
	urls_expire_at: number$1().int().positive()
}).pick({ entries: true });
const summaryImage = ImageViewSchema.omit({ url: true }).nullable();
const ScreenshotSummarySchema = ScreenshotViewSchema.pick({
	ai_analysis: true,
	name: true,
	status: true,
	decision: true,
	fingerprint: true,
	error: true,
	changed_pixels: true,
	changed_ratio: true,
	size_changed: true
}).extend({
	head: summaryImage,
	base: summaryImage,
	regions: array(RegionSchema).max(5).optional(),
	region_count: number$1().int().nonnegative().optional()
});
const BuildSummarySchema = object({
	build: BuildSchema,
	decision_snapshot: string().optional(),
	entries: array(ScreenshotSummarySchema).max(2 * LIMITS.screenshotsPerBuild)
});
const ScreenshotPageSchema = object({
	build: BuildSchema,
	/** Opaque identity of the shared decisions read with this page. Absent on older Workers. */
	decision_snapshot: string().min(1).optional(),
	/** False until the build has results; poll the build and ask again. */
	ready: boolean(),
	entries: array(ScreenshotViewSchema),
	next_cursor: string().nullable(),
	/** Entries that match the filter, across every page. */
	total: number$1().int().nonnegative(),
	/** When the image URLs stop working, in seconds since the epoch. */
	urls_expire_at: number$1().int().nullable(),
	image_access: literal("authenticated").optional()
});
/** HTTP list shape. Image references always point to an authenticated endpoint. */
const RepositoryScreenshotPageSchema = ScreenshotPageSchema.omit({
	entries: true,
	urls_expire_at: true,
	image_access: true
}).extend({
	items: array(ScreenshotViewSchema),
	last_operation_id: uuid().optional()
});
/** Only immutable fields used to group, navigate and compare. No access tokens or private locations. */
const ReviewCatalogEntrySchema = ScreenshotViewSchema.pick({
	capture_tool: true,
	name: true,
	status: true,
	meta: true,
	regions: true,
	region_count: true,
	fingerprint: true,
	changed_pixels: true,
	changed_ratio: true
}).extend({
	head: summaryImage,
	base: summaryImage,
	has_mask: boolean(),
	capture_environment: CaptureEvidenceSchema.shape.environment
});
/** Sparse decisions on a page of immutable renders. An absent name is undecided. */
const ReviewDecisionPageSchema = ScreenshotPageSchema.pick({
	/** The serving API supports authenticated download paths for catalog images. */
	image_access: true,
	build: true,
	ready: true,
	next_cursor: true,
	total: true
}).extend({
	/** The last immutable name covered by this sparse overlay, independent of its opaque cursor. */
	window_end: ScreenshotNameSchema.nullable(),
	decision_snapshot: string().min(1),
	/** Present only for the caller's last committed operation at this build revision. */
	last_operation_id: uuid().optional(),
	analysis: array(object({
		name: ScreenshotNameSchema,
		result: AiAnalysisSchema
	})).optional(),
	decisions: array(DecisionViewSchema)
});
const ReviewCatalogPageSchema = ReviewDecisionPageSchema.extend({ entries: array(ReviewCatalogEntrySchema) });
const ReviewResultSchema = object({
	build: BuildSchema,
	operation_id: uuid().optional(),
	decisions: array(DecisionViewSchema),
	/** A session receipt pins the next batch to the decisions just written. */
	decision_snapshot: string().min(1).optional()
});
const ApplyReviewResultSchema = ReviewResultSchema.required({ decision_snapshot: true }).required({ operation_id: true });
/** A pull request's latest build in one suite. */
const SuiteSummarySchema = object({
	suite: string(),
	build: BuildSchema,
	/** Newest build with results, including mass-removal holds beyond the history window. */
	latest_result_number: number$1().int().positive().nullable(),
	/** Earlier builds of this suite in the pull request, newest first. */
	history: array(object({
		id: string(),
		number: number$1().int().positive(),
		status: _enum(BUILD_STATUSES),
		commit: string()
	}))
});
const ReviewProgressSchema = object({
	/** Changed, added and removed screenshots across the latest builds. */
	to_review: number$1().int().nonnegative(),
	approved: number$1().int().nonnegative(),
	rejected: number$1().int().nonnegative(),
	undecided: number$1().int().nonnegative()
});
const PullStateSchema = _enum([
	"open",
	"merged",
	"closed"
]);
const PullViewSchema = object({
	pr: number$1().int().positive(),
	state: PullStateSchema.optional(),
	title: string().nullable().optional(),
	branch: string(),
	commit: string(),
	updated_at: number$1().int(),
	suites: array(SuiteSummarySchema),
	progress: ReviewProgressSchema
});
/**
* One suite's base branch: its builds without a pull request on the suite's `base_branch` setting
* (or, with none set, the branch its base-branch builds were uploaded as, `main` by default), which
* pull requests are compared with.
*/
const BaselineViewSchema = object({
	suite: string(),
	/** The suite's base branch. */
	branch: string(),
	/**
	* The newest base-branch build a pull request can compare with (passed, accepted or with changes
	* requested), or null if none is eligible.
	*/
	baseline: BuildSchema.nullable(),
	/** The newest `BASELINE_RECENT` base-branch builds, whatever their status, newest first. */
	recent: array(BuildSchema)
});
/**
* Organization-wide reads (`/v1/orgs/{org}/…`). Usage is summed from the usage database; pull
* requests are asked of each repository's Durable Object and merged. A repository whose object
* didn't answer is named in `unavailable_repositories`, and the rest is answered without it.
*
* Screenshots are the screenshots each build registered, counted once when its last shard
* finalizes, on that UTC day; changes are its changed, added and removed screenshots, counted when
* it completes. Billing will read the same counters.
*/
const UsageTotalsSchema = object({
	ai_analyzed: number$1().int().nonnegative().optional(),
	builds: number$1().int().nonnegative(),
	screenshots: number$1().int().nonnegative(),
	changes: number$1().int().nonnegative()
});
/** A UTC calendar day, `YYYY-MM-DD`. */
const DaySchema = string().regex(/^\d{4}-\d{2}-\d{2}$/);
const UsageDaySchema = UsageTotalsSchema.extend({ day: DaySchema });
/** A repository of the organization, as organization-wide reads name it. */
const OrgRepoRefSchema = object({
	id: string(),
	slug: string(),
	full_name: string()
});
/** A build, as the overview names it: where it ran and when. */
const OrgBuildRefSchema = object({
	repo: OrgRepoRefSchema,
	id: string(),
	suite: string(),
	/** Its pull request; null for a branch build. */
	pr: number$1().int().positive().nullable(),
	branch: string(),
	created_at: number$1().int(),
	mode: BuildSchema.shape.mode
});
const OrgSummarySchema = object({
	/** The usage-only read skips live repository activity. */
	usage_only: literal(true).optional(),
	org: object({
		id: string(),
		slug: string(),
		name: string()
	}),
	repositories: number$1().int().nonnegative(),
	/**
	* This UTC calendar month so far; `start` is its first day. `repositories`: how many of the
	* organization's repositories built this month.
	*/
	month: UsageTotalsSchema.extend({
		start: DaySchema,
		repositories: number$1().int().nonnegative()
	}),
	all_time: UsageTotalsSchema,
	/** A completed upload included screenshots, even if the usage copy is still being retried. */
	has_screenshot_history: boolean().optional(),
	/** This month's screenshots against the free monthly allowance. */
	free: object({
		allowance: number$1().int().nonnegative(),
		used: number$1().int().nonnegative(),
		remaining: number$1().int().nonnegative(),
		over: number$1().int().nonnegative()
	}),
	/** The paid credit ledger balance, excluding free screenshots. */
	credit_balance: number$1().int(),
	/** Pull requests built in the last `INBOX_DAYS` whose latest build of some suite awaits review. */
	pulls_awaiting_review: number$1().int().nonnegative(),
	/** Slugs of repositories whose pull requests couldn't be read just now: not in `pulls_awaiting_review`. */
	unavailable_repositories: array(string()),
	/** The last `USAGE_SERIES_DAYS` UTC days, oldest first, today last; days without builds are zeros. */
	daily: array(UsageDaySchema),
	/**
	* The organization's newest build among the repositories that answered, of any branch or pull
	* request; null before the first.
	*/
	last_build: OrgBuildRefSchema.nullable()
});
/** Usage reads the ledger and daily rollups. It never fans out to repository objects. */
const OrgUsageSchema = OrgSummarySchema.pick({
	org: true,
	repositories: true,
	month: true,
	all_time: true,
	free: true,
	credit_balance: true,
	daily: true
});
/** Live activity confirms new uploads before their counters are copied to the ledger. */
const OrgActivitySchema = OrgSummarySchema.pick({
	has_screenshot_history: true,
	pulls_awaiting_review: true,
	unavailable_repositories: true,
	last_build: true
});
/** One pull request in the organization's inbox. */
const OrgPullSchema = object({
	repo: OrgRepoRefSchema,
	pr: number$1().int().positive(),
	/** Its title on GitHub, when an upload or a webhook has said it; null until then. */
	title: string().nullable(),
	branch: string(),
	commit: string(),
	/** When its latest build was created. */
	updated_at: number$1().int(),
	/** Some suite's latest build has changes nobody has decided on. */
	awaiting_review: boolean(),
	suites: array(object({
		suite: string(),
		build_id: string(),
		number: number$1().int().positive(),
		status: _enum(BUILD_STATUSES)
	})),
	progress: ReviewProgressSchema,
	/** Screenshots in its suites' latest builds, unchanged ones included. */
	screenshots: number$1().int().nonnegative(),
	/**
	* When it was accepted: its latest builds are all accepted or passed, with at least one accepted,
	* and this is when the last of them got there. Null otherwise.
	*/
	accepted_at: number$1().int().nullable(),
	/** When the last decision was made on fully reviewed latest builds. Returned for completed reviews. */
	review_finished_at: number$1().int().optional()
});
const OrgPullPageSchema = object({
	pulls: array(OrgPullSchema),
	/** Confirms the inbox read considered only open pull requests. */
	open_only: literal(true).optional(),
	/** Pass as `cursor` for the next page; null on the last. */
	next_cursor: string().nullable(),
	/** Slugs of repositories whose pull requests couldn't be read just now: missing from this page. */
	unavailable_repositories: array(string())
});
const OrganizationInboxViews = [
	"recent",
	"awaiting",
	"accepted",
	"completed"
];
const OrganizationInboxSchema = OrgPullPageSchema.omit({
	pulls: true,
	open_only: true
}).extend({ items: array(OrgPullSchema) });
OrganizationInboxSchema.extend({ items: array(OrgPullSchema.required({ review_finished_at: true })) });
OrgPullPageSchema.extend({ pulls: array(OrgPullSchema.required({ review_finished_at: true })) });
/** Who a credential is, for the UI's header and links. */
const SessionViewSchema = object({
	org: object({
		id: string(),
		slug: string()
	}),
	repo: object({
		id: string(),
		slug: string(),
		full_name: string()
	}),
	scopes: array(_enum(["upload", "review"]))
});
object({ error: object({
	code: string(),
	message: string(),
	details: unknown().optional()
}) });
/** The settings that change what a comparison finds, so they are part of its cache key. */
const DiffSettingsSchema = object({
	threshold: number$1().min(0).max(1),
	include_antialiasing: boolean(),
	min_cluster_pixels: number$1().int().min(0).max(LIMITS.maxPixels),
	max_changed_ratio: number$1().min(0).max(1)
});
/** One suite's settings: the comparison settings, plus how its builds are accepted. */
const SuiteSettingsSchema = DiffSettingsSchema.extend({
	max_removed_ratio: number$1().min(0).max(1),
	base_branch: string().min(1).max(255),
	auto_accept_base_branch: boolean()
});
const SuiteSettingsViewSchema = SuiteSettingsSchema.extend({
	repository_agent_reviews: boolean(),
	/** Compatibility for older readers. The repository policy controls all suites. */
	agent_reviews: boolean().optional()
});
const SuiteSettingsPatchSchema = SuiteSettingsSchema.partial().extend({ base_branch: SuiteSettingsSchema.shape.base_branch.nullable().optional() }).strict();
const RepositoryAgentReviewsSchema = object({ agent_reviews: boolean() });
const RepositoryAgentReviewsUpdateSchema = RepositoryAgentReviewsSchema.extend({ all_suites: literal(true).optional() }).strict();
const RepositoryCheckSettingsSchema = object({ awaiting_review_status: _enum(["action_required", "in_progress"]) });
const RepositoryCheckSettingsUpdateSchema = RepositoryCheckSettingsSchema.strict();
const RepositorySuitesSchema = object({
	agent_reviews: boolean(),
	suites: array(object({
		suite: SuiteSchema,
		base_branch: SuiteSettingsSchema.shape.base_branch,
		fixed_base_branch: SuiteSettingsSchema.shape.base_branch.nullable().optional(),
		/** Compatibility for older readers. Mirrors the repository policy. */
		agent_reviews: boolean().optional()
	}))
});
/** The design's defaults (issue #1, the `settings` table). */
const DEFAULT_SUITE_SETTINGS = {
	threshold: .1,
	include_antialiasing: false,
	min_cluster_pixels: 0,
	max_changed_ratio: 0,
	base_branch: "main",
	max_removed_ratio: .1,
	auto_accept_base_branch: true
};
/**
* One unit of diff work. With a base, the pair is compared; without one (an added screenshot),
* the head is only thumbnailed. `thumb` asks for the head's thumbnail, unless one is stored.
*/
const DiffPairSchema = object({
	/** Repository-issued settings/ignore key, echoed in the receipt. Empty for thumbnail-only work. */
	comparison_key: string(),
	name: string(),
	base: LocationSchema.nullable(),
	head: LocationSchema,
	ignore: array(RectSchema).max(LIMITS.ignoreRectsPerScreenshot),
	thumb: boolean()
});
object({
	version: literal(1),
	org: string(),
	repo: string(),
	build: string(),
	/** Unique per message. A split message's halves are `<chunk>.0` and `<chunk>.1`. */
	chunk: string().regex(/^c_[0-9a-f]{32}(\.[01])*$/),
	settings: DiffSettingsSchema,
	pairs: array(DiffPairSchema).min(1).max(25)
});
object({
	/** The comparison identity from the queued pair. */
	comparison_key: DiffPairSchema.shape.comparison_key,
	base_sha256: Sha256Schema.nullable(),
	head_sha256: Sha256Schema,
	/** This pair supplied a thumbnail. Several results in the same receipt can share a head. */
	produced_thumbnail: literal(true).optional(),
	outcome: _enum([
		"unchanged",
		"changed",
		"error"
	]),
	changed_pixels: number$1().int().nonnegative(),
	changed_ratio: number$1().min(0).max(1),
	size_changed: boolean(),
	fingerprint: string().nullable(),
	/** SHA-256 of the mask PNG, which the consumer stored with this message's results. */
	mask_sha256: Sha256Schema.nullable(),
	region_detail_sha256: Sha256Schema.optional(),
	region_count: number$1().int().nonnegative().nullable().optional(),
	error: string().nullable()
});
// ../../packages/shared/src/api/organization-management.ts
const AssignableRoleSchema = _enum([
	"viewer",
	"member",
	"admin"
]);
const RoleSchema = _enum([...AssignableRoleSchema.options, "owner"]);
const Id = string().min(1).max(128);
const OrganizationMembersSchema = object({
	mode: _enum([
		"invite",
		"directory",
		"unavailable"
	]),
	roles: array(AssignableRoleSchema),
	members: array(object({
		id: Id,
		name: string().nullable(),
		email: email(),
		role: RoleSchema.nullable(),
		directory_managed: boolean(),
		editable: boolean()
	})),
	invitations: array(object({
		id: Id,
		email: email(),
		role: RoleSchema.nullable(),
		state: _enum(["pending", "expired"]),
		editable: boolean()
	}))
});
discriminatedUnion("action", [
	object({
		action: literal("invite"),
		email: email().max(254),
		role: AssignableRoleSchema
	}),
	object({
		action: literal("resend"),
		id: Id
	}),
	object({
		action: literal("cancel"),
		id: Id
	}),
	object({
		action: literal("role"),
		id: Id,
		role: AssignableRoleSchema
	}),
	object({
		action: literal("remove"),
		id: Id
	})
]);
const ApiKeyScopeSchema = _enum(["upload", "review"]);
const CreateApiKeySchema = object({
	name: string().trim().min(1).max(80),
	repository: string().min(1).max(128),
	scopes: array(ApiKeyScopeSchema).min(1).max(2)
});
const ApiKeySchema = object({
	id: Id,
	name: string().nullable(),
	repository: string(),
	creator: string(),
	scopes: array(ApiKeyScopeSchema),
	created_at: number$1().int(),
	last_used_at: number$1().int().nullable()
});
const ApiKeysSchema = object({ keys: array(ApiKeySchema) });
const CreatedApiKeySchema = object({
	key: ApiKeySchema,
	secret: string()
});
const ManagementResultSchema = object({ ok: literal(true) });
const RepositoryReviewersSchema = object({ reviewers: array(object({
	id: uuid(),
	login: string(),
	github_id: string(),
	repository: string().nullable(),
	created_at: number$1().int()
})) });
/** Optimistic precondition only. The server still checks the live installation and admin. */
const ReviewerBindingSchema = object({
	installation_id: Id,
	github_home_revision: number$1().int().nonnegative()
});
const ReviewerLookupSchema = object({ login: string().trim().regex(/^[a-zA-Z0-9][a-zA-Z0-9-]{0,38}$/) });
const ReviewerIdentitySchema = object({ github_id: string().regex(/^[1-9][0-9]{0,19}$/) });
discriminatedUnion("action", [ReviewerLookupSchema.extend({
	...ReviewerIdentitySchema.shape,
	action: literal("invite"),
	id: uuid(),
	repository: Id,
	repository_id: Id,
	reviewer_binding: ReviewerBindingSchema
}), object({
	action: literal("revoke"),
	id: uuid()
})]);
// ../../packages/shared/src/github.ts
/** A GitHub id (installation, account, repository), as a decimal string. */
const GitHubIdSchema = string().regex(/^[1-9][0-9]{0,19}$/, "a GitHub id: decimal digits");
const OrgSlugSchema = string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/, "lowercase letters, digits and '-'");
const INSTALLATION_STATES = [
	"active",
	"suspended",
	"deleted"
];
/**
* Whether linking this installation would claim the monthly free allowance (issue #1, "Free
* allowance eligibility"): each GitHub account, installation and organization claims it once.
* `claimed`: this installation's claim belongs to the organization it is linked to.
*/
const FREE_ALLOWANCE_STATES = [
	"available",
	"claimed",
	"unavailable"
];
/** A repository the installation can reach, and whether it is enrolled with us. */
const InstallationRepositorySchema = object({
	github_id: string(),
	full_name: string(),
	/** Our repository, once the installation is linked: its organization and slug, for links. */
	enrolled: object({
		org: string(),
		repo: string(),
		enabled: boolean()
	}).nullable()
});
/** An organization the signed-in person can link an installation to (they own or administer it). */
const LinkableOrganizationSchema = object({
	slug: string(),
	name: string(),
	role: RoleSchema
});
/** What the enrolment page shows for one installation. */
const InstallationViewSchema = object({
	id: string(),
	account: object({
		login: string(),
		type: _enum(["User", "Organization"])
	}),
	state: _enum(INSTALLATION_STATES),
	/** Where on GitHub to change which repositories the app can reach. */
	manage_url: string(),
	/** The organization it is linked to, or null while unlinked. */
	org: object({
		slug: string(),
		name: string()
	}).nullable(),
	repositories: array(InstallationRepositorySchema),
	/** Where the person may link it: organizations they own or administer. */
	organizations: array(LinkableOrganizationSchema),
	/** A new organization's slug and name, from the GitHub account, if the person makes one. */
	suggested: object({
		slug: string(),
		name: string()
	}),
	free_allowance: _enum(FREE_ALLOWANCE_STATES),
	/** Direct GitHub sessions can confirm single-destination workspace setup. */
	direct_setup: literal(true).optional()
});
/** Link to an existing organization, or create one with the defaults returned by the service. */
const LinkInstallationSchema = union([object({ org: OrgSlugSchema }), object({ new_org: object({
	slug: OrgSlugSchema,
	name: string().trim().min(1).max(100)
}) })]);
const LinkResultSchema = object({
	installation: InstallationViewSchema,
	/** `claimed` the first time an account, installation and organization link; otherwise `unavailable`. */
	free_allowance: _enum(["claimed", "unavailable"])
});
/** A webhook delivery GitHub sent, as received. Its body is whatever GitHub sent. */
const WebhookPayloadSchema = record(string(), unknown());
const WebhookReceiptSchema = object({
	/** False for events the service doesn't act on; they are acknowledged and dropped. */
	queued: boolean(),
	delivery: string()
});
/** One call the recording fake GitHub received (`GITHUB_MODE=fake`). */
const GitHubCallSchema = object({
	seq: number$1().int().positive(),
	at: number$1().int(),
	method: _enum(["POST", "PATCH"]),
	/** The REST path, as the real client would call it. */
	path: string(),
	/** The JSON body sent. */
	body: record(string(), unknown()),
	/** The status the fake answered with. */
	status: number$1().int(),
	/** The id of the check run or comment it created or updated. */
	id: number$1().int().nullable()
});
const GitHubLogSchema = object({ repositories: array(object({
	org: string(),
	repo: string(),
	full_name: string(),
	calls: array(GitHubCallSchema)
})) });
// ../../packages/shared/src/render.ts
/**
* Rendered images for agents (the MCP server's `view_screenshot`, issue #6 §4): a crop around a
* change, drawn by diff-core's `render`, small enough for a model's context.
*/
/**
* - `overlay`: the head faded, with changed pixels in a tint colour;
* - `side_by_side`: base on the left, head on the right;
* - `head`, `base`: one image as it is;
* - `mask`: the change mask (changed pixels white).
*/
const RENDER_VIEWS = [
	"overlay",
	"side_by_side",
	"head",
	"base",
	"mask"
];
const RENDER_LIMITS = {
	/** The long edge by default: about 1,400 visual tokens, under the models' 1,568 px tier. */
	defaultMaxEdge: 1024,
	/** The most a caller may ask for. */
	maxEdge: 1568,
	/** A rendered PNG larger than this is rendered again, smaller. */
	maxPngBytes: 1048576,
	/** Aggregate original or rendered comparison bytes, before base64. */
	maxInlinePngBytes: 786432,
	/** Context around a region's box when cropping to it, in pixels. */
	regionPad: 48,
	/** Images in one MCP tool result. */
	imagesPerCall: 3
};
/** One rendered PNG, encoded as base64 for the MCP tool result. */
const RenderSchema = object({
	name: string(),
	view: _enum(RENDER_VIEWS),
	mime_type: literal("image/png"),
	/** The PNG, base64. */
	data: string(),
	width: number$1().int().positive(),
	height: number$1().int().positive(),
	bytes: number$1().int().positive(),
	/** The crop actually drawn, `[x, y, w, h]` in head pixels (clamped to the image); null for the whole image. */
	rect: tuple([
		number$1().int(),
		number$1().int(),
		number$1().int(),
		number$1().int()
	]).nullable(),
	/** The size of the image the crop was taken from (the head's, or the base's for `base`). */
	source: object({
		width: number$1().int().positive(),
		height: number$1().int().positive()
	})
});
const RenderComparisonSchema = object({
	images: array(RenderSchema).min(1).max(RENDER_LIMITS.imagesPerCall),
	unavailable: array(object({
		view: _enum([
			"base",
			"head",
			"mask"
		]),
		status: union([literal(404), literal(422)]),
		code: _enum(["image_not_found", "render_failed"]),
		message: string()
	})).max(RENDER_LIMITS.imagesPerCall)
});
/** `"x,y,w,h"`, four non-negative integers with a positive width and height. */
function parseRect(raw) {
	const parts = raw.split(",");
	if (parts.length !== 4 || !parts.every((part) => /^(0|[1-9][0-9]{0,5})$/.test(part))) return null;
	const [x, y, w, h] = parts.map(Number);
	return w > 0 && h > 0 ? [
		x,
		y,
		w,
		h
	] : null;
}
// ../../packages/shared/src/api/permissions.ts
/** Stable product permissions for a person's membership in an organization. */
const PermissionSchema = _enum([
	"builds:read",
	"reviews:decide",
	"comments:write",
	"suites:configure",
	"members:manage",
	"api-keys:manage",
	"billing:manage",
	"sso:configure",
	"installations:link",
	"github:replay"
]);
// ../../packages/shared/src/api/endpoints.ts
const SignInOrganizationsSchema = object({
	attempt: string(),
	organizations: array(object({
		id: string(),
		name: string()
	}))
});
const SignInOptionsSchema = object({ github_direct_fallback: boolean() });
const buildId = {
	schema: string().regex(/^b_[0-9a-f]{32}$/, "a build id: b_ and 32 hex digits"),
	description: "The build's id, `b_` and 32 hex digits.",
	invalid: {
		code: "build_not_found",
		message: (raw) => `no build ${raw} in this repository`
	}
};
const shard = {
	schema: string().regex(/^(0|[1-9][0-9]{0,2})$/).transform(Number),
	description: "The shard's index, from 0.",
	invalid: {
		code: "bad_shard",
		message: () => "shard must be an integer"
	}
};
const suite = {
	schema: SuiteSchema,
	description: "The suite's name.",
	invalid: {
		code: "bad_suite",
		message: () => "not a suite name"
	}
};
/** Can't reject anything; the `invalid` answer is never sent. */
const NEVER_INVALID = {
	code: "bad_request",
	message: () => "invalid query"
};
/** A query string, as given. */
const queryString = (description) => ({
	schema: string().optional(),
	description,
	invalid: NEVER_INVALID
});
/** A query number that is ignored, not rejected, when it doesn't parse. */
const lenientInteger = (description, check) => ({
	schema: number().int().refine(check).optional().catch(void 0),
	description,
	invalid: NEVER_INVALID
});
const HealthSchema = object({ ok: literal(true) });
const BuildListSchema = array(BuildSchema);
const IngestEvidenceKindSchema = _enum(["changed", "removed"]);
const IngestEvidenceEntrySchema = ResultEntrySchema.pick({
	name: true,
	status: true,
	changed_pixels: true,
	changed_ratio: true,
	region_count: true,
	size_changed: true,
	error: true
}).extend({ status: IngestEvidenceKindSchema });
const IngestStatusSchema = BuildSchema.omit({
	ai_findings: true,
	ai_coverage: true,
	review_revision: true
}).extend({ evidence: object({
	entries: array(IngestEvidenceEntrySchema).max(10),
	has_more: boolean()
}).nullable().optional() });
const RegisterResultSchema = object({ 
/** The SHA-256 of every image the repository doesn't hold (docs/retention.md): upload these. */
missing: array(Sha256Schema) });
const UploadPackResultSchema = object({
	/** False when every image in the pack was already stored (a retry). */
	stored: boolean(),
	images: number$1().int().positive()
});
const FinalizeResultSchema = object({
	build: BuildSchema,
	/**
	* The page the build is reviewed on: its pull request's, or the build's own. Present when
	* the directory can supply the repository’s names.
	*/
	review_url: url().optional()
});
const LogoutResultSchema = object({ signed_out: literal(true) });
const BillingKindSchema = _enum(["self_serve", "enterprise"]);
const OrganizationClosurePreviewSchema = discriminatedUnion("status", [
	object({ status: literal("assistance_required") }),
	object({ status: literal("sign_in_required") }),
	object({
		status: literal("eligible"),
		organization_id: string(),
		slug: string(),
		name: string(),
		repositories: number$1().int().nonnegative(),
		confirmation: string()
	})
]);
const OrganizationDeparturePreviewSchema = discriminatedUnion("status", [
	object({ status: literal("assistance_required") }),
	object({ status: literal("sign_in_required") }),
	object({
		status: literal("eligible"),
		organization_id: string(),
		confirmation: string()
	})
]);
/** The signed-in person: who they are, their organizations and roles, and each one's repositories. */
const MeSchema = object({
	/** The GitHub App for this environment, when configured. */
	github_app_slug: string().optional(),
	/** The upload origin when it is configured separately from the browser app. */
	api_url: url().optional(),
	user: object({
		id: string(),
		login: string(),
		email: string().nullable(),
		name: string().nullable(),
		github_user_id: string().nullable(),
		workos_user_id: string().nullable()
	}),
	/** An omitted organization may be temporarily unverifiable. */
	organizations_complete: literal(false).optional(),
	organizations: array(object({
		id: string(),
		slug: string(),
		name: string(),
		billing: BillingKindSchema,
		/** The WorkOS organization holding this organization's SSO connections. */
		workos_org_id: string().nullable(),
		role: RoleSchema,
		permissions: PermissionSchema.array().optional(),
		repository_only: literal(true).optional(),
		can_manage_reviewers: literal(true).optional(),
		/** Missing repositories may still be accessible by their exact path. */
		repositories_complete: literal(false).optional(),
		repositories: array(object({
			id: string(),
			slug: string(),
			full_name: string(),
			enabled: boolean(),
			reviewer_binding: ReviewerBindingSchema.optional()
		}))
	}))
});
const RepositorySetupSchema = object({
	access_url: string().nullable(),
	repositories: array(object({
		slug: string(),
		full_name: string(),
		connected_at: number$1().int(),
		/** GitHub's latest repository update, when available from the installation listing. */
		updated_at: number$1().int().nullable(),
		/** Last UTC day with a finalized upload containing screenshots. */
		last_build_day: string().nullable()
	}))
});
/** `/v1/repos/{org}/{repo}`: a repository a credential can't use is answered as if it didn't exist. */
const SlugSchema = string().regex(/^[\w.-]{1,100}$/);
const repositoryParams = {
	org: {
		schema: SlugSchema,
		description: "The organization's slug.",
		invalid: {
			code: "repository_not_found",
			message: (raw) => `no organization ${raw}`
		}
	},
	repo: {
		schema: SlugSchema,
		description: "The repository's slug within the organization.",
		invalid: {
			code: "repository_not_found",
			message: (raw) => `no repository ${raw}`
		}
	}
};
const DevRepositorySchema = object({
	org: string().regex(/^[a-z0-9-]{1,40}$/),
	/** "owner/name", as GitHub would report it. */
	repo: string().regex(/^[\w.-]+\/(?!\.{1,2}$)[\w.-]+$/),
	/** The GitHub repository id an OIDC token's `repository_id` claim would carry. */
	github_repository_id: string().regex(/^[0-9]{1,20}$/).optional(),
	scopes: array(_enum(["upload", "review"])).default(["upload", "review"]),
	/**
	* Link the repository to this GitHub App installation, recorded as if its webhook had arrived and
	* it had been enrolled, so pull request builds get check runs and a comment (from the recording
	* fake GitHub, under `GITHUB_MODE=fake`).
	*/
	installation: object({
		id: GitHubIdSchema,
		account_id: GitHubIdSchema,
		account_login: string()
	}).optional(),
	/**
	* Credits granted to a new organization, so local builds aren't refused for want of them
	* (docs/billing.md). An organization that already exists keeps what it has. 0 grants none.
	*/
	credits: number$1().int().nonnegative().max(1e9).default(1e8),
	/**
	* People in the organization besides `dev`, each with a role, as if invited: local users with a
	* made-up GitHub identity, whom the fake AuthKit lists. A viewer to sign in as, say. Under the
	* fake AuthKit (and no real GitHub sign-in), adding any approves the organization for early
	* access, so they're admitted. A
	* role given again replaces the last.
	*/
	members: array(object({
		login: string().regex(/^[a-z0-9-]{1,39}$/),
		role: RoleSchema
	})).max(20).default([])
});
const DevRepositoryCreatedSchema = object({
	org_id: string(),
	repo_id: string(),
	github_repository_id: string(),
	review_url: url(),
	/** The only place the token's secret ever appears. */
	token: string()
});
const installation = {
	schema: GitHubIdSchema,
	description: "The GitHub App installation's id, as GitHub's setup URL passes it.",
	invalid: {
		code: "installation_not_found",
		message: (raw) => `no installation ${raw}`
	}
};
/** Days of usage a dev organization is given, as if its repository had built on them (`just seed`). */
const DevUsageSchema = object({ days: array(UsageDaySchema.refine((row) => {
	const at = Date.parse(`${row.day}T00:00:00Z`);
	return !Number.isNaN(at) && new Date(at).toISOString().slice(0, 10) === row.day;
}, {
	message: "not a calendar day",
	path: ["day"]
})).max(62).refine((days) => new Set(days.map((row) => row.day)).size === days.length, "days must be unique") });
const DevResetResultSchema = object({
	repositories: number$1().int().nonnegative(),
	objects: number$1().int().nonnegative()
});
const readBuilds = { name: "builds:read" };
const readComments = {
	name: "builds:read",
	browserOnly: true,
	message: "Sign in to read comments."
};
const buildsList = {
	id: "builds.list",
	method: "GET",
	path: "/v1/builds",
	summary: "Builds, newest first.",
	access: "credential",
	permission: readBuilds,
	response: BuildListSchema,
	status: [200],
	errors: []
};
const buildsGet = {
	id: "builds.get",
	method: "GET",
	path: "/v1/builds/{id}",
	summary: "One build in the named repository.",
	access: "credential",
	permission: readBuilds,
	params: { id: buildId },
	response: BuildSchema,
	status: [200],
	errors: [
		"pr_mismatch",
		"ref_mismatch",
		"build_not_found"
	]
};
const buildsResults = {
	id: "builds.results",
	method: "GET",
	path: "/v1/builds/{id}/results",
	summary: "Every screenshot of a completed build and how it compares with the reference.",
	access: "credential",
	permission: readBuilds,
	params: { id: buildId },
	response: ResultsSchema,
	status: [200],
	errors: ["results_not_ready"]
};
const buildsTests = {
	...buildsResults,
	id: "builds.tests",
	path: "/v1/builds/{id}/tests",
	summary: "Active screenshots in a build and their recent comparison history on the base branch.",
	response: TestListSchema
};
const MAX_SCREENSHOT_PAGE = 1e3;
const buildsScreenshots = {
	id: "builds.screenshots",
	method: "GET",
	path: "/v1/builds/{id}/screenshots",
	summary: "A page of a build's screenshots for review: results entries, their decisions and signed image URLs. Not ready (`ready: false`) until the build has results.",
	access: "credential",
	permission: readBuilds,
	params: { id: buildId },
	query: {
		cursor: {
			schema: string().max(LIMITS.maxPageCursorLength).optional(),
			description: "The opaque next_cursor of the previous page with the same filters.",
			invalid: {
				code: "bad_request",
				message: () => "invalid page cursor"
			}
		},
		limit: {
			schema: string().regex(/^[1-9][0-9]{0,3}$/).transform(Number).pipe(number$1().max(MAX_SCREENSHOT_PAGE)).optional(),
			description: `Entries per page, 1 to ${MAX_SCREENSHOT_PAGE} (default 200).`,
			invalid: {
				code: "bad_limit",
				message: () => `limit must be 1 to ${MAX_SCREENSHOT_PAGE}`
			}
		},
		status: {
			schema: string().transform((raw) => [...new Set(raw.split(","))].sort()).pipe(array(_enum(ENTRY_STATUSES))).optional(),
			description: `Only these statuses, comma separated: ${ENTRY_STATUSES.join(", ")}.`,
			invalid: {
				code: "bad_status",
				message: () => `status must be a comma-separated list of ${ENTRY_STATUSES.join(", ")}`
			}
		},
		changed_only: {
			schema: string().optional().transform((raw) => raw === "1" || raw === "true"),
			description: "`true` (or `1`) leaves unchanged screenshots out.",
			invalid: NEVER_INVALID
		},
		name: queryString("Only the screenshot with this name (a page of at most one entry)."),
		include_regions: {
			schema: string().transform((raw) => raw === "1" || raw === "true").optional(),
			description: "Load change regions for this page and cap the page at 50 entries. Exact-name reads also load regions.",
			invalid: NEVER_INVALID
		}
	},
	response: ScreenshotPageSchema,
	status: [200],
	errors: ["images_unavailable"]
};
const buildsImage = {
	id: "builds.image",
	method: "GET",
	path: "/v1/builds/{id}/images/{sha256}",
	summary: "Stream one original PNG from the build's published comparison.",
	access: "credential",
	permission: readBuilds,
	params: {
		id: buildId,
		sha256: {
			schema: Sha256Schema,
			description: "Expected SHA-256 of the image.",
			invalid: {
				code: "bad_image_url",
				message: () => "invalid image SHA-256"
			}
		}
	},
	query: {
		name: {
			schema: ScreenshotNameSchema,
			description: "Exact name of the screenshot in the build.",
			invalid: {
				code: "bad_image_url",
				message: () => "an exact screenshot name is required"
			}
		},
		layer: {
			schema: _enum([
				"head",
				"base",
				"mask",
				"thumb"
			]),
			description: "Screenshot layer to download.",
			invalid: {
				code: "bad_image_url",
				message: () => "invalid image layer"
			}
		}
	},
	response: _undefined(),
	responseContentType: "image/png",
	status: [200],
	errors: [
		"bad_image_url",
		"results_not_ready",
		"screenshot_not_found",
		"image_not_found"
	]
};
const buildsReview = {
	id: "builds.review",
	method: "POST",
	path: "/v1/builds/{id}/review",
	summary: "Approve, reject or clear (null) decisions in one batch. Supply if_review_revision to match and advance the build's review_revision (zero if absent), even when the verdict is unchanged. An empty batch requires if_review_revision and advances only the revision, preserving decision authors and timestamps.",
	access: "review",
	permission: { name: "reviews:decide" },
	params: { id: buildId },
	body: ReviewRequestSchema,
	jsonBodyLimit: 5242880,
	response: ReviewResultSchema,
	status: [200],
	errors: [
		"stale_decision",
		"stale_review",
		"not_reviewable",
		"superseded",
		"agent_reviews_off",
		"review_unavailable"
	]
};
const renderInvalid = (what) => ({
	code: "bad_render",
	message: () => what
});
const buildsRender = {
	id: "builds.render",
	method: "GET",
	path: "/v1/builds/{id}/render",
	summary: `One screenshot of a completed build drawn for an agent: cropped to \`rect\` and scaled to fit \`max_edge\` (at most ${RENDER_LIMITS.maxEdge} px), as a base64 PNG.`,
	access: "credential",
	permission: readBuilds,
	params: { id: buildId },
	query: {
		name: {
			schema: ScreenshotNameSchema,
			description: "The screenshot's name.",
			invalid: {
				code: "screenshot_not_found",
				message: (raw) => `no screenshot ${raw} in this build`
			}
		},
		view: {
			schema: _enum(RENDER_VIEWS).default("overlay"),
			description: `What to draw: ${RENDER_VIEWS.join(", ")} (default overlay).`,
			invalid: renderInvalid(`view must be one of ${RENDER_VIEWS.join(", ")}`)
		},
		rect: {
			schema: string().transform(parseRect).pipe(tuple([
				number$1(),
				number$1(),
				number$1(),
				number$1()
			])).optional(),
			description: "The crop, `x,y,w,h` in head pixels; the whole image when left out.",
			invalid: renderInvalid("rect must be x,y,w,h: four integers, w and h positive")
		},
		max_edge: {
			schema: string().regex(/^[1-9][0-9]{0,3}$/).transform(Number).pipe(number$1().max(RENDER_LIMITS.maxEdge)).optional(),
			description: `The output's long edge at most, 1 to ${RENDER_LIMITS.maxEdge} (default ${RENDER_LIMITS.defaultMaxEdge}).`,
			invalid: renderInvalid(`max_edge must be 1 to ${RENDER_LIMITS.maxEdge}`)
		}
	},
	response: RenderSchema,
	status: [200],
	errors: [
		"results_not_ready",
		"screenshot_not_found",
		"image_not_found",
		"render_failed"
	]
};
const sessionGet = {
	id: "session.get",
	method: "GET",
	path: "/v1/credential-context",
	summary: "Who this credential is, for the UI: its organization and repository by name, and its scopes.",
	access: "credential",
	permission: readBuilds,
	response: SessionViewSchema,
	status: [200],
	errors: ["repository_not_found"]
};
const pullsList = {
	id: "pulls.list",
	method: "GET",
	path: "/v1/pulls",
	summary: "Pull requests with builds, most recently built first.",
	access: "credential",
	permission: readBuilds,
	response: array(PullViewSchema),
	status: [200],
	errors: []
};
const pullsSearch = {
	...pullsList,
	id: "pulls.search",
	path: "/v1/pulls/search",
	summary: "Search pull requests with builds by GitHub state, number, title or branch.",
	access: "session",
	permission: {
		...readBuilds,
		browserOnly: true,
		message: "Sign in to search pull requests."
	},
	query: {
		state: {
			schema: PullStateSchema.optional(),
			description: "Only pull requests in this GitHub state. Omit to show all states.",
			invalid: {
				code: "bad_request",
				message: () => "state must be open, merged or closed"
			}
		},
		q: queryString("Search for a pull request by number, title or branch.")
	},
	response: array(PullViewSchema),
	status: [200],
	errors: ["bad_request", "forbidden"]
};
const baselinesList = {
	id: "baselines.list",
	method: "GET",
	path: "/v1/baselines",
	summary: "Each suite's base branch: the build pull requests compare with, and its newest builds.",
	access: "credential",
	permission: readBuilds,
	response: array(BaselineViewSchema),
	status: [200],
	errors: []
};
const pullsGet = {
	id: "pulls.get",
	method: "GET",
	path: "/v1/pulls/{pr}",
	summary: "One pull request: the latest build of each suite and the review's progress.",
	access: "credential",
	permission: readBuilds,
	params: { pr: {
		schema: string().regex(/^[1-9][0-9]{0,9}$/).transform(Number),
		description: "The pull request's number.",
		invalid: {
			code: "pull_not_found",
			message: (raw) => `no pull request ${raw}`
		}
	} },
	response: PullViewSchema,
	status: [200],
	errors: ["pull_not_found"]
};
const suiteCollection = {
	id: "suites.list",
	method: "GET",
	path: "/v1/suites",
	summary: "Suites with full builds, their base branches, and the repository-wide agent review policy.",
	access: "credential",
	permission: readBuilds,
	response: RepositorySuitesSchema,
	status: [200],
	errors: [],
	response: object({ suites: array(RepositorySuitesSchema.shape.suites.element.omit({ agent_reviews: true })) }),
	summary: "Suites with builds and their base branches."
};
const configureSuites = {
	name: "suites:configure",
	browserOnly: true,
	message: "Only the organization's owners and admins signed in from the browser can change these settings."
};
const settingsSession = { if_reviewer: SessionReviewRequestSchema.shape.if_reviewer.optional().describe("Require this signed-in user (user:<id>) before changing settings.") };
const repositoryAgentReviewsPut = {
	id: "suites.agentReviews.put",
	method: "PUT",
	path: "/v1/suites/agent-reviews",
	summary: "Turn agent reviews on or off across the repository as an owner or admin signed in from the browser. Applies to all suites.",
	access: "review",
	permission: configureSuites,
	body: RepositoryAgentReviewsUpdateSchema.extend(settingsSession),
	response: RepositoryAgentReviewsSchema,
	status: [200],
	errors: ["all_suites_confirmation_required", "session_changed"]
};
const repositoryAiSettingsGet = {
	id: "repository.aiSettings.get",
	method: "GET",
	path: "/v1/settings/ai-analysis",
	summary: "Read the repository’s AI analysis preview settings.",
	access: "review",
	permission: configureSuites,
	response: AiSettingsSchema,
	status: [200],
	errors: []
};
const repositoryAiSettingsPut = {
	...repositoryAiSettingsGet,
	id: "repository.aiSettings.put",
	method: "PUT",
	summary: "Opt this repository and its selected suites into the AI analysis preview.",
	body: AiSettingsUpdateSchema.extend(settingsSession),
	errors: ["stale_ai_settings", "session_changed"]
};
const repositoryCheckSettingsGet = {
	id: "repository.checkSettings.get",
	method: "GET",
	path: "/v1/settings/checks",
	summary: "Read how the repository reports checks awaiting visual review.",
	access: "credential",
	permission: readBuilds,
	response: RepositoryCheckSettingsSchema,
	status: [200],
	errors: []
};
const repositoryCheckSettingsPut = {
	...repositoryCheckSettingsGet,
	id: "repository.checkSettings.put",
	method: "PUT",
	summary: "Set how new builds report checks awaiting visual review. Requires a browser owner or admin.",
	access: "review",
	permission: configureSuites,
	body: RepositoryCheckSettingsUpdateSchema.extend(settingsSession),
	errors: ["session_changed"]
};
const forkPreviewSettingsGet = {
	...repositoryCheckSettingsGet,
	id: "repository.forkPreviews.get",
	path: "/v1/settings/fork-previews",
	summary: "Whether this repository accepts preview uploads from fork pull requests.",
	response: ForkPreviewSettingsSchema
};
const forkPreviewSettingsPut = {
	...forkPreviewSettingsGet,
	id: "repository.forkPreviews.put",
	method: "PUT",
	summary: "Allow or stop preview uploads from fork pull requests. Requires a browser owner or admin.",
	access: "review",
	permission: configureSuites,
	body: ForkPreviewSettingsSchema.extend(settingsSession).strict(),
	errors: ["session_changed", "not_found"]
};
const suitesSettingsGet = {
	id: "suites.settings.get",
	method: "GET",
	path: "/v1/suites/{suite}/settings",
	summary: "A suite's saved comparison settings and the repository-wide agent review policy.",
	access: "credential",
	permission: readBuilds,
	params: { suite },
	response: SuiteSettingsViewSchema,
	status: [200],
	errors: []
};
const suitesSettingsPut = {
	id: "suites.settings.put",
	method: "PUT",
	path: "/v1/suites/{suite}/settings",
	summary: "Change a suite's comparison settings as an owner or admin signed in from the browser. New builds use them; existing builds keep their comparison settings.",
	access: "review",
	permission: configureSuites,
	params: { suite },
	body: SuiteSettingsPatchSchema.extend(settingsSession),
	response: SuiteSettingsSchema,
	status: [200],
	errors: ["session_changed"]
};
/** `/ui-api/orgs/{org}`: an organization the signed-in person isn't a member of is answered as if it didn't exist. */
const organizationParams = { org: {
	schema: SlugSchema,
	description: "The organization's slug.",
	invalid: {
		code: "organization_not_found",
		message: (raw) => `no organization ${raw}`
	}
} };
const membersManage = {
	name: "members:manage",
	fresh: true,
	membershipUnavailable: "management_unavailable"
};
const apiKeysManage = {
	name: "api-keys:manage",
	fresh: true,
	membershipUnavailable: "management_unavailable"
};
const billingManage = {
	name: "billing:manage",
	fresh: true,
	membershipUnavailable: "billing_unavailable"
};
const orgsBilling = {
	id: "orgs.billing",
	method: "GET",
	path: "/ui-api/orgs/{org}/billing",
	summary: "An organization's billing: this month's screenshots against the free allowance, paid credits left, the packs for sale, and the latest purchases and grants.",
	access: "session",
	permission: null,
	params: organizationParams,
	response: BillingSummarySchema,
	status: [200],
	errors: ["organization_not_found"]
};
const orgsBillingCheckoutAttempt = {
	id: "orgs.billing.checkoutAttempt",
	method: "POST",
	path: "/ui-api/orgs/{org}/billing/checkout-sessions",
	summary: "Start or retry one Checkout attempt for a credit pack: a Stripe Checkout page to send the browser to. The credits arrive with Stripe's webhook once the payment succeeds. Owners and admins only.",
	access: "session",
	permission: billingManage,
	params: organizationParams,
	body: CheckoutAttemptRequestSchema,
	response: RedirectSchema,
	status: [200],
	errors: [
		"organization_not_found",
		"forbidden",
		"unknown_pack",
		"checkout_attempt_expired",
		"checkout_attempt_changed",
		"checkout_attempt_pending",
		"checkout_outcome_unknown",
		"billing_unavailable"
	]
};
const orgsBillingPortal = {
	id: "orgs.billing.portal",
	method: "POST",
	path: "/ui-api/orgs/{org}/billing/portal-sessions",
	summary: "Open the Stripe customer portal (receipts and saved cards) for an organization that has bought credits. Owners and admins only.",
	access: "session",
	permission: billingManage,
	params: organizationParams,
	response: RedirectSchema,
	status: [200],
	errors: [
		"organization_not_found",
		"forbidden",
		"no_billing_customer",
		"billing_unavailable"
	]
};
const organizationManagementErrors = [
	"organization_not_found",
	"organization_suspended",
	"forbidden",
	"management_unavailable"
];
const orgsMembers = {
	id: "orgs.members",
	method: "GET",
	path: "/ui-api/orgs/{org}/members",
	summary: "List an organization's managed members. Owners and admins only.",
	access: "session",
	permission: membersManage,
	params: organizationParams,
	response: OrganizationMembersSchema.omit({ invitations: true }),
	status: [200],
	errors: organizationManagementErrors
};
const membershipErrors = [
	...organizationManagementErrors,
	"not_found",
	"membership_conflict"
];
const memberId = {
	schema: string().min(1).max(128),
	description: "Membership identifier for this organization.",
	invalid: {
		code: "not_found",
		message: () => "No such member or invitation."
	}
};
const orgsInvitations = {
	...orgsMembers,
	id: "orgs.invitations",
	path: "/ui-api/orgs/{org}/invitations",
	summary: "List outstanding organization invitations.",
	response: OrganizationMembersSchema.pick({
		mode: true,
		invitations: true
	})
};
const orgsInvite = {
	...orgsInvitations,
	id: "orgs.invitations.create",
	method: "POST",
	summary: "Invite a person to an organization.",
	body: object({
		email: email().max(254),
		role: AssignableRoleSchema
	}),
	response: ManagementResultSchema,
	errors: membershipErrors
};
const orgsCancelInvitation = {
	...orgsInvite,
	id: "orgs.invitations.cancel",
	method: "DELETE",
	path: "/ui-api/orgs/{org}/invitations/{invitation}",
	params: {
		...organizationParams,
		invitation: memberId
	},
	summary: "Cancel an organization invitation.",
	body: void 0
};
const orgsResendInvitation = {
	...orgsCancelInvitation,
	id: "orgs.invitations.resend",
	method: "POST",
	path: "/ui-api/orgs/{org}/invitations/{invitation}/resend",
	summary: "Resend a pending organization invitation."
};
const orgsChangeRole = {
	...orgsInvite,
	id: "orgs.members.role",
	method: "PATCH",
	path: "/ui-api/orgs/{org}/members/{member}",
	params: {
		...organizationParams,
		member: memberId
	},
	summary: "Change a member's role in this organization.",
	body: object({ role: AssignableRoleSchema })
};
const orgsRemoveMember = {
	...orgsChangeRole,
	id: "orgs.members.remove",
	method: "DELETE",
	summary: "Remove a member from this organization.",
	body: void 0
};
const orgsReviewers = {
	id: "orgs.reviewers",
	method: "GET",
	path: "/ui-api/orgs/{org}/reviewer-grants",
	summary: "List external reviewers invited to individual repositories in this GitHub workspace.",
	access: "session",
	permission: membersManage,
	params: organizationParams,
	response: RepositoryReviewersSchema,
	status: [200],
	errors: organizationManagementErrors
};
const orgsReviewersResolve = {
	id: "orgs.reviewers.resolve",
	method: "POST",
	path: "/ui-api/orgs/{org}/github-reviewer-lookups",
	summary: "Resolve a personal GitHub username before starting an invitation. Does not grant access.",
	access: "session",
	permission: membersManage,
	params: organizationParams,
	body: ReviewerLookupSchema,
	response: ReviewerIdentitySchema,
	status: [200],
	errors: [...organizationManagementErrors, "not_found"]
};
const repositoryManagementParams = {
	...organizationParams,
	repo: repositoryParams.repo
};
const repoInviteReviewer = {
	id: "repos.reviewers.invite",
	method: "POST",
	path: "/ui-api/repos/{org}/{repo}/reviewer-grants",
	summary: "Invite a resolved GitHub account to review this repository.",
	access: "session",
	permission: membersManage,
	params: repositoryManagementParams,
	body: ReviewerLookupSchema.extend({
		...ReviewerIdentitySchema.shape,
		id: uuid(),
		repository_id: string().min(1).max(128),
		reviewer_binding: ReviewerBindingSchema
	}),
	response: ManagementResultSchema.extend({ already_granted_to: ReviewerIdentitySchema.shape.github_id.optional() }),
	status: [200],
	errors: membershipErrors
};
const orgsRevokeReviewer = {
	...orgsReviewers,
	id: "orgs.reviewers.revoke",
	method: "DELETE",
	path: "/ui-api/orgs/{org}/reviewer-grants/{grant}",
	summary: "Revoke a reviewer grant in this organization, including grants to repositories no longer visible.",
	params: {
		...organizationParams,
		grant: {
			schema: uuid(),
			description: "Reviewer grant identifier.",
			invalid: {
				code: "not_found",
				message: () => "No such reviewer grant."
			}
		}
	},
	response: ManagementResultSchema,
	errors: membershipErrors
};
const orgsApiKeys = {
	id: "orgs.api-keys",
	method: "GET",
	path: "/ui-api/orgs/{org}/api-keys",
	summary: "List active repository API keys without secrets. Owners and admins only.",
	access: "session",
	permission: apiKeysManage,
	params: organizationParams,
	response: ApiKeysSchema,
	status: [200],
	errors: organizationManagementErrors
};
const orgsApiKeysCreate = {
	id: "repos.api-keys.create",
	method: "POST",
	path: "/ui-api/repos/{org}/{repo}/api-keys",
	summary: "Create a repository API key and return its secret once. Owners and admins only.",
	access: "session",
	permission: apiKeysManage,
	params: repositoryManagementParams,
	body: CreateApiKeySchema.omit({ repository: true }),
	response: CreatedApiKeySchema,
	status: [201],
	errors: [
		...organizationManagementErrors,
		"repository_not_found",
		"repository_disabled"
	]
};
const orgsApiKeysRevoke = {
	id: "orgs.api-keys.revoke",
	method: "DELETE",
	path: "/ui-api/orgs/{org}/api-keys/{key}",
	summary: "Revoke a repository API key. Owners and admins only.",
	access: "session",
	permission: apiKeysManage,
	params: {
		...organizationParams,
		key: {
			schema: string().regex(/^tok[a-z0-9]+$/),
			description: "API key identifier.",
			invalid: {
				code: "not_found",
				message: () => "No such API key."
			}
		}
	},
	response: ManagementResultSchema,
	status: [200],
	errors: [...organizationManagementErrors, "not_found"]
};
const orgsSsoPortal = {
	id: "orgs.sso.portal",
	method: "POST",
	path: "/ui-api/orgs/{org}/sso/portal-sessions",
	summary: "Open WorkOS SSO setup for a linked Enterprise organization. Owners and admins only.",
	access: "session",
	permission: {
		name: "sso:configure",
		fresh: true,
		membershipUnavailable: "sso_unavailable"
	},
	params: organizationParams,
	response: RedirectSchema,
	status: [200],
	errors: [
		"organization_not_found",
		"forbidden",
		"sso_unavailable"
	]
};
const orgsBillingAutoTopUp = {
	id: "orgs.billing.auto-top-up",
	method: "PUT",
	path: "/ui-api/orgs/{org}/billing/auto-top-up",
	summary: "Activate verified automatic top-up settings or turn them off.",
	access: "session",
	permission: billingManage,
	params: organizationParams,
	body: discriminatedUnion("action", [object({ action: literal("disable") }), object({
		action: literal("activate"),
		consent_id: uuid()
	})]),
	response: ManagementResultSchema,
	status: [200],
	errors: [
		"organization_not_found",
		"forbidden",
		"billing_unavailable",
		"top_up_setup_changed"
	]
};
const orgsPaymentSetup = {
	...orgsBillingAutoTopUp,
	id: "orgs.billing.payment-method-setup",
	method: "POST",
	path: "/ui-api/orgs/{org}/billing/payment-method-setup-sessions",
	summary: "Create a provider session to collect a card for automatic top-up.",
	body: AutoTopUpSetupSchema,
	response: RedirectSchema,
	errors: [
		"organization_not_found",
		"forbidden",
		"no_billing_customer",
		"billing_unavailable",
		"bad_request",
		"top_up_enabled"
	]
};
const orgsUsage = {
	id: "orgs.usage",
	method: "GET",
	path: "/ui-api/orgs/{org}/usage",
	summary: "Recorded organization usage and available credits without live repository reads.",
	access: "session",
	permission: readBuilds,
	params: organizationParams,
	response: OrgUsageSchema,
	status: [200],
	errors: ["organization_not_found"]
};
const orgsActivity = {
	...orgsUsage,
	id: "orgs.activity",
	path: "/ui-api/orgs/{org}/activity",
	summary: "Live repository activity, including the newest build and first upload history.",
	response: OrgActivitySchema,
	errors: ["organization_not_found", "wrong_object"]
};
const orgsPulls = {
	id: "orgs.pulls",
	method: "GET",
	path: "/ui-api/orgs/{org}/review-inbox",
	summary: "The organization's inbox: recent, awaiting, accepted, or completed pull requests.",
	access: "session",
	permission: readBuilds,
	params: organizationParams,
	query: {
		view: {
			schema: _enum(OrganizationInboxViews).default("recent"),
			description: "Choose one set of pull requests and its ordering.",
			invalid: {
				code: "bad_request",
				message: () => "Unknown review inbox view."
			}
		},
		repo: {
			schema: SlugSchema.optional(),
			description: "Limit the list to a listed, enabled repository by its slug within this organization.",
			invalid: {
				code: "bad_request",
				message: () => "repo must be a repository slug"
			}
		},
		cursor: {
			schema: string().max(480).regex(/^[A-Za-z0-9_-]+$/).optional(),
			description: "Opaque next_cursor returned for this organization, view and repository filter.",
			invalid: {
				code: "bad_request",
				message: () => "Invalid review inbox cursor."
			}
		},
		limit: lenientInteger("Pull requests per page, 1 to 50 (default 20).", (n) => n >= 1 && n <= 50)
	},
	response: OrganizationInboxSchema,
	status: [200],
	errors: [
		"bad_request",
		"organization_not_found",
		"wrong_object"
	]
};
/** The same endpoint under `/v1/repos/{org}/{repo}`, which a person's session can call. */
function inRepository(endpoint, id) {
	return {
		...endpoint,
		id,
		path: `/v1/repos/{org}/{repo}${endpoint.path.slice(3)}`,
		params: {
			...repositoryParams,
			...endpoint.params
		}
	};
}
/** Browser sessions use named repository routes with the same projections as automation. */
function inBrowserRepository(endpoint, id, path) {
	return {
		...inRepository(endpoint, id),
		access: "session",
		path: `/ui-api/repos/{org}/{repo}${path ?? endpoint.path.slice(3)}`
	};
}
const boundedText = (description) => ({
	schema: string().max(256).optional(),
	description,
	invalid: {
		code: "bad_request",
		message: () => "filter is longer than 256 characters"
	}
});
const pageQuery = (max) => ({
	cursor: {
		schema: string().max(LIMITS.maxPageCursorLength).optional(),
		description: "Opaque next_cursor from this list with the same filters.",
		invalid: {
			code: "bad_request",
			message: () => "invalid cursor"
		}
	},
	limit: {
		schema: string().regex(/^[1-9][0-9]{0,2}$/).transform(Number).pipe(number$1().max(max)).optional(),
		description: `Maximum page size (1 to ${max}).`,
		invalid: {
			code: "bad_limit",
			message: () => `limit must be 1 to ${max}`
		}
	}
});
const buildCollection = {
	...buildsList,
	query: {
		...pageQuery(100),
		suite: boundedText("Only this suite."),
		branch: boundedText("Only this branch."),
		status: {
			schema: BuildSchema.shape.status.optional(),
			description: "Only this build status.",
			invalid: {
				code: "bad_request",
				message: () => "invalid build status"
			}
		}
	},
	response: object({
		items: BuildListSchema,
		next_cursor: string().nullable()
	}),
	errors: ["bad_request", "bad_limit"]
};
const pullCollection = {
	...pullsList,
	path: "/v1/pull-requests",
	summary: "Pull requests with builds in newest-build order. Search by public PR number and branch.",
	query: {
		...pageQuery(50),
		q: boundedText("Search public PR number or branch.")
	},
	response: object({
		items: array(PullViewSchema),
		next_cursor: string().nullable()
	}),
	errors: ["bad_request", "bad_limit"]
};
const screenshotQuery = buildsScreenshots.query;
const screenshotCollection = {
	...buildsScreenshots,
	summary: "A bounded page of screenshots with decisions and authenticated image references.",
	query: screenshotQuery,
	response: RepositoryScreenshotPageSchema,
	errors: ["stale_review", "bad_request"]
};
const reviewApply = {
	...buildsReview,
	path: "/v1/builds/{id}/review-decisions/apply",
	summary: "Apply a review batch using the original screenshot renders, revision, decision snapshot and operation ID.",
	body: ApplyReviewRequestSchema,
	response: ApplyReviewResultSchema
};
const annotations = {
	path: "/v1/repos/{org}/{repo}/builds/{id}/annotations",
	access: "session",
	params: {
		...repositoryParams,
		id: buildId
	},
	query: { name: {
		schema: ScreenshotNameSchema,
		description: "The screenshot in this build.",
		invalid: {
			code: "bad_request",
			message: () => "A valid screenshot name is required."
		}
	} },
	response: AnnotationsSchema,
	status: [200],
	errors: [
		"repository_disabled",
		"wrong_object",
		"forbidden"
	]
};
const discussionThread = {
	schema: uuid(),
	description: "The discussion thread ID.",
	invalid: {
		code: "not_found",
		message: () => "No such discussion thread."
	}
};
const annotationUpdate = {
	...annotations,
	permission: {
		name: "comments:write",
		browserOnly: true,
		message: "Sign in as a reviewer to comment."
	},
	method: "POST",
	errors: [
		...annotations.errors,
		"screenshot_not_found",
		"not_found",
		"annotation_conflict"
	]
};
const signInOrganizations = {
	id: "auth.signInOrganizations",
	method: "GET",
	path: "/ui-api/sign-in/organization-choices",
	summary: "List organizations offered for the current sign-in attempt.",
	access: "public",
	query: { attempt: queryString("The attempt named in the browser's organization picker URL.") },
	response: SignInOrganizationsSchema,
	status: [200],
	errors: [
		"login_expired",
		"sign_in_unavailable",
		"cross_origin"
	]
};
const currentEndpoints = {
	"repos.builds.page": inRepository(buildCollection, "repos.builds.page"),
	"ui.builds.page": inBrowserRepository(buildCollection, "ui.builds.page"),
	"repos.pulls.page": inRepository(pullCollection, "repos.pulls.page"),
	"ui.pulls.page": {
		...inBrowserRepository(pullCollection, "ui.pulls.page"),
		summary: "Search pull requests by number, title, branch or state in the signed-in repository.",
		query: {
			...pullCollection.query,
			state: pullsSearch.query.state
		}
	},
	"repos.pulls.detail": inRepository({
		...pullsGet,
		path: "/v1/pull-requests/{pr}"
	}, "repos.pulls.detail"),
	"ui.pulls.detail": inBrowserRepository(pullsGet, "ui.pulls.detail", "/pull-requests/{pr}"),
	"ui.builds.get": inBrowserRepository({
		...buildsGet,
		oidc: void 0
	}, "ui.builds.get"),
	"ui.baselines.list": inBrowserRepository(baselinesList, "ui.baselines.list"),
	"ui.suites.list": inBrowserRepository(suiteCollection, "ui.suites.list"),
	"ui.builds.test-history": {
		...inBrowserRepository(buildsTests, "ui.builds.test-history", "/builds/{id}/test-history"),
		query: pageQuery(200),
		response: object({
			items: TestListSchema,
			next_cursor: string().nullable()
		}),
		errors: [
			"results_not_ready",
			"bad_request",
			"bad_limit"
		]
	},
	"repos.builds.screenshot-page": inRepository(screenshotCollection, "repos.builds.screenshot-page"),
	"ui.builds.screenshot-page": inBrowserRepository(screenshotCollection, "ui.builds.screenshot-page"),
	"ui.builds.image": inBrowserRepository(buildsImage, "ui.builds.image"),
	"ui.builds.preloaded-image": inBrowserRepository(buildsImage, "ui.builds.preloaded-image", "/builds/{id}/preloaded-images/{sha256}"),
	"ui.builds.review-catalog": {
		...inBrowserRepository(screenshotCollection, "ui.builds.review-catalog", "/builds/{id}/review-catalog"),
		response: ReviewCatalogPageSchema,
		errors: [
			"results_not_ready",
			"bad_request",
			"stale_review"
		]
	},
	"ui.builds.review-decisions": {
		...inBrowserRepository(screenshotCollection, "ui.builds.review-decisions", "/builds/{id}/review-decisions"),
		response: ReviewDecisionPageSchema,
		errors: [
			"results_not_ready",
			"bad_request",
			"stale_review"
		]
	},
	"ui.builds.image-references": {
		...inBrowserRepository(screenshotCollection, "ui.builds.image-references", "/builds/{id}/image-references/resolve"),
		method: "POST",
		summary: "Resolve authenticated images and geometry for visible screenshots.",
		body: ImageLinksRequestSchema,
		response: ImageLinksSchema,
		errors: ["results_not_ready", "screenshot_not_found"]
	},
	"repos.review.apply": inRepository(reviewApply, "repos.review.apply"),
	"ui.review.apply": {
		...inBrowserRepository(reviewApply, "ui.review.apply"),
		permission: {
			name: "reviews:decide",
			browserOnly: true
		},
		body: BrowserApplyReviewRequestSchema,
		errors: [
			...reviewApply.errors,
			"session_changed",
			"repository_not_found",
			"repository_disabled",
			"auth_unavailable",
			"wrong_object"
		]
	},
	"ui.discussions.summary": {
		...annotations,
		id: "ui.discussions.summary",
		method: "GET",
		permission: readComments,
		path: "/ui-api/repos/{org}/{repo}/builds/{id}/discussion-summary",
		query: void 0,
		summary: "Screenshot discussion counts and first open thread.",
		response: AnnotationSummariesSchema,
		errors: [...annotations.errors, "build_not_found"]
	},
	"ui.discussions.list": {
		...annotations,
		id: "ui.discussions.list",
		method: "GET",
		permission: readComments,
		path: "/ui-api/repos/{org}/{repo}/builds/{id}/discussion-threads",
		summary: "List discussion threads on one screenshot."
	},
	"ui.discussions.start": {
		...annotationUpdate,
		id: "ui.discussions.start",
		path: "/ui-api/repos/{org}/{repo}/builds/{id}/discussion-threads",
		summary: "Start a whole-screenshot or region discussion, acting as the expected account.",
		body: StartDiscussionSchema,
		errors: [
			...annotationUpdate.errors,
			"session_changed",
			"annotation_unavailable"
		]
	},
	"ui.discussions.reply": {
		...annotationUpdate,
		id: "ui.discussions.reply",
		path: "/ui-api/repos/{org}/{repo}/builds/{id}/discussion-threads/{thread}/replies",
		params: {
			...annotationUpdate.params,
			thread: discussionThread
		},
		summary: "Reply once to a thread as the expected account.",
		body: ReplyDiscussionSchema,
		errors: [...annotationUpdate.errors, "session_changed"]
	},
	"ui.discussions.resolve": {
		...annotationUpdate,
		id: "ui.discussions.resolve",
		method: "PATCH",
		path: "/ui-api/repos/{org}/{repo}/builds/{id}/discussion-threads/{thread}",
		params: {
			...annotationUpdate.params,
			thread: discussionThread
		},
		summary: "Set a discussion's resolved state as the expected account.",
		body: ResolveDiscussionSchema,
		errors: [...annotationUpdate.errors, "session_changed"]
	},
	"ui.settings.ai.get": inBrowserRepository(repositoryAiSettingsGet, "ui.settings.ai.get"),
	"ui.settings.ai.put": inBrowserRepository(repositoryAiSettingsPut, "ui.settings.ai.put"),
	"ui.settings.checks.get": inBrowserRepository(repositoryCheckSettingsGet, "ui.settings.checks.get", "/settings/github-checks"),
	"ui.settings.checks.put": inBrowserRepository(repositoryCheckSettingsPut, "ui.settings.checks.put", "/settings/github-checks"),
	"ui.settings.fork-previews.get": inBrowserRepository(forkPreviewSettingsGet, "ui.settings.fork-previews.get"),
	"ui.settings.fork-previews.put": inBrowserRepository(forkPreviewSettingsPut, "ui.settings.fork-previews.put"),
	"ui.settings.agent-reviews.get": {
		...inBrowserRepository(suiteCollection, "ui.settings.agent-reviews.get", "/settings/agent-reviews"),
		response: RepositoryAgentReviewsSchema,
		summary: "The repository-wide agent review policy."
	},
	"ui.settings.agent-reviews.put": inBrowserRepository(repositoryAgentReviewsPut, "ui.settings.agent-reviews.put", "/settings/agent-reviews"),
	"ui.suites.settings.get": inBrowserRepository({
		...suitesSettingsGet,
		response: SuiteSettingsSchema
	}, "ui.suites.settings.get"),
	"ui.suites.settings.patch": inBrowserRepository({
		...suitesSettingsPut,
		method: "PATCH"
	}, "ui.suites.settings.patch"),
	"repos.builds.screenshot-render": inRepository({
		...buildsRender,
		path: "/v1/builds/{id}/screenshot-render"
	}, "repos.builds.screenshot-render"),
	"repos.mcp.build-summary": {
		id: "repos.mcp.build-summary",
		internal: true,
		method: "GET",
		path: "/v1/repos/{org}/{repo}/builds/{id}/mcp/summary",
		access: "credential",
		permission: readBuilds,
		params: {
			...repositoryParams,
			id: buildId
		},
		summary: "Unsigned screenshot summaries in name order. Review includes changes, decisions, and region counts when available. Comparison includes unchanged rows and omits review details.",
		query: { view: {
			schema: _enum(["review", "comparison"]).default("review"),
			description: "review (default) or comparison. Decision is always null for comparison.",
			invalid: {
				code: "bad_request",
				message: () => "view must be review or comparison"
			}
		} },
		response: BuildSummarySchema,
		status: [200],
		errors: ["results_not_ready", "build_not_found"]
	},
	"health.get": {
		id: "health.get",
		method: "GET",
		path: "/v1/health",
		summary: "Liveness check.",
		access: "public",
		response: HealthSchema,
		status: [200],
		errors: []
	},
	"builds.create": {
		id: "builds.create",
		method: "POST",
		path: "/v1/ingest/builds",
		summary: "Create a build, or join the build its nonce already names.",
		access: "upload",
		body: CreateBuildSchema,
		response: BuildSchema,
		status: [201],
		errors: [
			"fork_preview_no_baseline",
			"nonce_conflict",
			"pr_mismatch",
			"ref_mismatch",
			"credits_exhausted",
			"organization_suspended",
			"intake_paused",
			"too_many_pending_builds",
			"registration_unavailable",
			"invalid"
		]
	},
	"builds.forkPreview.authorize": {
		id: "builds.forkPreview.authorize",
		method: "POST",
		path: "/v1/ingest/fork-preview-grants",
		summary: "Request a short-lived credential for a fork PR preview in an active GitHub Actions run.",
		access: "public",
		body: ForkPreviewRequestSchema,
		jsonBodyLimit: 2048,
		response: ForkPreviewReceiptSchema,
		status: [200],
		errors: [
			"fork_previews_off",
			"fork_proof_pending",
			"forbidden",
			"github_unavailable",
			"request_rate_limited"
		]
	},
	"ingest.builds.status": {
		id: "ingest.builds.status",
		method: "GET",
		path: "/v1/ingest/builds/{id}/status",
		summary: "Upload status for one authorized build, with optional bounded change evidence and no image access.",
		access: "upload",
		params: { id: buildId },
		query: { evidence: {
			schema: IngestEvidenceKindSchema.optional(),
			description: "First changed or removed names in the published comparison for CI reporting.",
			invalid: {
				code: "bad_request",
				message: () => "evidence must be changed or removed"
			}
		} },
		response: IngestStatusSchema,
		status: [200],
		errors: [
			"pr_mismatch",
			"ref_mismatch",
			"build_not_found"
		]
	},
	"builds.get": {
		...buildsGet,
		internal: true,
		summary: "One build for older upload clients. GitHub Actions OIDC can poll its own pull request or ref.",
		oidc: true
	},
	"legacy.ingest.results": {
		...buildsResults,
		id: "legacy.ingest.results",
		internal: true
	},
	"legacy.ingest.screenshots": {
		...buildsScreenshots,
		id: "legacy.ingest.screenshots",
		summary: "Screenshot page for installed upload clients, with authenticated image references.",
		internal: true,
		errors: [
			"bad_request",
			"stale_review",
			"repository_not_found"
		]
	},
	"session.get": sessionGet,
	"repos.builds.get": inRepository(buildsGet, "repos.builds.get"),
	"repos.builds.image": inRepository(buildsImage, "repos.builds.image"),
	"ui.builds.github.replay": {
		id: "ui.builds.github.replay",
		method: "POST",
		path: "/ui-api/repos/{org}/{repo}/builds/{id}/github-publication/replay",
		summary: "Queue parked GitHub updates for a build as an owner or admin signed in from the browser.",
		access: "session",
		permission: {
			name: "github:replay",
			browserOnly: true
		},
		params: {
			...repositoryParams,
			id: buildId
		},
		response: object({ queued: boolean() }),
		status: [200],
		errors: [
			"build_not_found",
			"wrong_object",
			"repository_disabled",
			"auth_unavailable",
			"github_unavailable"
		]
	},
	"repos.mcp.render-comparison": {
		id: "repos.mcp.render-comparison",
		internal: true,
		method: "GET",
		path: "/v1/repos/{org}/{repo}/builds/{id}/mcp/render-comparison",
		summary: "Render the available before, after and mask images of one screenshot. Missing layers are reported separately.",
		access: "credential",
		permission: readBuilds,
		params: {
			...repositoryParams,
			id: buildId
		},
		query: {
			name: buildsRender.query.name,
			originals: {
				schema: string().optional().transform((raw) => raw === "true"),
				description: "Prefer originals when the PNGs fit the comparison response budget.",
				invalid: NEVER_INVALID
			}
		},
		response: RenderComparisonSchema,
		status: [200],
		errors: [
			"results_not_ready",
			"screenshot_not_found",
			"image_not_found",
			"render_failed"
		]
	},
	"ui.repos.get": {
		...sessionGet,
		id: "ui.repos.get",
		path: "/ui-api/repos/{org}/{repo}",
		summary: "The signed-in person's access to the named repository.",
		params: repositoryParams
	},
	"repos.baselines.list": inRepository(baselinesList, "repos.baselines.list"),
	"shards.register": {
		id: "shards.register",
		method: "PUT",
		path: "/v1/ingest/builds/{id}/shards/{shard}/manifest",
		summary: "Register a shard's screenshots; the response lists the images still to upload.",
		access: "upload",
		params: {
			id: buildId,
			shard
		},
		body: RegisterShardSchema,
		jsonBodyLimit: LIMITS.maxRegistrationBytes,
		response: RegisterResultSchema,
		status: [200],
		errors: [
			"build_not_found",
			"build_closed",
			"shard_finalized",
			"shard_inherited",
			"too_many_screenshots",
			"nonce_conflict",
			"manifest_budget_exceeded",
			"credits_exhausted",
			"registration_unavailable",
			"pr_mismatch",
			"ref_mismatch"
		]
	},
	"packs.upload": {
		id: "packs.upload",
		method: "POST",
		path: "/v1/ingest/builds/{id}/packs",
		summary: "Upload a length-prefixed JSON manifest and its PNGs. Each PNG is verified by SHA-256 and stored separately.",
		access: "upload",
		params: { id: buildId },
		upload: {
			contentType: "application/octet-stream",
			headers: { "x-pack-length": {
				schema: string(),
				description: "Exact pack size in bytes.",
				invalid: {
					code: "length_required",
					message: () => "send the exact X-Pack-Length"
				}
			} }
		},
		response: UploadPackResultSchema,
		status: [201, 200],
		errors: [
			"length_required",
			"build_closed",
			"bad_pack",
			"build_upload_budget_exceeded",
			"registration_required",
			"pr_mismatch",
			"ref_mismatch"
		]
	},
	"shards.finalize": {
		id: "shards.finalize",
		method: "POST",
		path: "/v1/ingest/builds/{id}/shards/{shard}/finalize",
		summary: "Close a shard; when the last one closes, the build completes.",
		access: "upload",
		params: {
			id: buildId,
			shard
		},
		response: FinalizeResultSchema,
		status: [200],
		errors: [
			"build_closed",
			"shard_finalized",
			"shard_not_registered",
			"images_missing",
			"nonce_conflict",
			"pr_mismatch",
			"ref_mismatch"
		]
	},
	"auth.signInOptions": {
		id: "auth.signInOptions",
		method: "GET",
		path: "/ui-api/sign-in/options",
		access: "public",
		summary: "Check whether native GitHub sign-in is offered alongside the default sign-in methods.",
		response: SignInOptionsSchema,
		status: [200],
		errors: []
	},
	"auth.signInOrganizations": signInOrganizations,
	"auth.logout": {
		id: "auth.logout",
		method: "POST",
		path: "/ui-api/sign-out",
		summary: "Sign out: end the session at WorkOS and clear the session cookie.",
		access: "public",
		response: LogoutResultSchema,
		status: [200],
		errors: ["cross_origin", "session_changed"]
	},
	"me.leave": {
		id: "me.leave",
		method: "POST",
		path: "/ui-api/me/leave",
		summary: "Remove the signed-in person's reviewed workspace grant.",
		access: "session",
		body: strictObject({
			organization_id: string().min(1).max(256),
			confirmation: string().min(1).max(4096)
		}),
		response: ManagementResultSchema,
		status: [200],
		errors: [
			"cross_origin",
			"session_changed",
			"membership_conflict",
			"management_unavailable"
		]
	},
	"me.close-organization": {
		id: "me.close-organization",
		method: "POST",
		path: "/ui-api/me/close-organization",
		summary: "Permanently close access to the confirmed personal workspace. Records are retained.",
		access: "session",
		permission: null,
		body: strictObject({
			organization_id: string().min(1).max(256),
			slug: string().min(1).max(100),
			confirmation: string().min(1).max(4096)
		}),
		response: ManagementResultSchema,
		status: [200],
		errors: [
			"cross_origin",
			"session_changed",
			"forbidden",
			"membership_conflict",
			"management_unavailable"
		]
	},
	"me.get": {
		id: "me.get",
		method: "GET",
		path: "/ui-api/me",
		summary: "The signed-in person, their organizations, roles and permissions, and each one's repositories.",
		access: "session",
		response: MeSchema,
		status: [200],
		errors: ["sign_in_unavailable"]
	},
	"stripe.webhook": {
		id: "stripe.webhook",
		internal: true,
		method: "POST",
		path: "/v1/stripe/webhook",
		summary: "Stripe's webhook events. Signed with Stripe-Signature (HMAC-SHA256 of the timestamp and the raw body); applied once per event id.",
		access: "public",
		body: StripeEventSchema,
		jsonBodyLimit: LIMITS.maxStripeWebhookBytes,
		response: StripeReceiptSchema,
		status: [200],
		errors: [
			"bad_stripe_signature",
			"webhook_too_large",
			"billing_unavailable",
			"payment_not_recorded"
		]
	},
	"github.webhooks": {
		id: "github.webhooks",
		internal: true,
		method: "POST",
		path: "/v1/github/webhooks",
		summary: "GitHub's webhook deliveries. Signed with X-Hub-Signature-256 (HMAC-SHA256 of the raw body); queued under X-GitHub-Delivery and acknowledged at once.",
		access: "public",
		body: WebhookPayloadSchema,
		jsonBodyLimit: LIMITS.maxGithubWebhookBytes,
		response: WebhookReceiptSchema,
		status: [202],
		errors: [
			"bad_webhook_signature",
			"webhook_too_large",
			"github_unavailable"
		]
	},
	"github.installations.get": {
		id: "github.installations.get",
		method: "GET",
		path: "/ui-api/github/installations/{installation}",
		summary: "A GitHub App installation the signed-in person installed or owns: its account, repositories, and the organizations it can be linked to.",
		access: "session",
		params: { installation },
		response: InstallationViewSchema,
		status: [200],
		errors: [
			"github_identity_required",
			"installation_not_found",
			"installation_not_yours",
			"github_unavailable",
			"session_changed"
		]
	},
	"github.installations.link": {
		id: "github.installations.link",
		method: "POST",
		path: "/ui-api/github/installations/{installation}/link",
		summary: "Link an installation to one of the person's organizations (or a new one), enrol its repositories, and claim the free allowance if this account, installation and organization never have.",
		access: "session",
		params: { installation },
		body: LinkInstallationSchema,
		response: LinkResultSchema,
		status: [200],
		errors: [
			"github_identity_required",
			"installation_not_found",
			"installation_not_yours",
			"installation_inactive",
			"installation_linked",
			"workos_signup_pending",
			"github_unavailable",
			"auth_unavailable",
			"intake_paused",
			"forbidden",
			"organization_not_found",
			"org_slug_taken"
		]
	},
	"orgs.usage": orgsUsage,
	"orgs.activity": orgsActivity,
	"orgs.setup": {
		id: "orgs.setup",
		method: "GET",
		path: "/ui-api/orgs/{org}/setup",
		summary: "Enabled repositories visible to this person and when they last sent a build.",
		access: "session",
		permission: readBuilds,
		params: organizationParams,
		response: RepositorySetupSchema,
		status: [200],
		errors: ["organization_not_found"]
	},
	"orgs.pulls": orgsPulls,
	"orgs.billing": orgsBilling,
	"orgs.billing.checkoutAttempt": orgsBillingCheckoutAttempt,
	"orgs.billing.portal": orgsBillingPortal,
	"orgs.reviewers": orgsReviewers,
	"orgs.reviewers.resolve": orgsReviewersResolve,
	"repos.reviewers.invite": repoInviteReviewer,
	"orgs.reviewers.revoke": orgsRevokeReviewer,
	"orgs.departure-preview": {
		id: "orgs.departure-preview",
		method: "GET",
		path: "/ui-api/orgs/{org}/departure-preview",
		summary: "Review whether the signed-in person can leave this workspace.",
		access: "session",
		permission: null,
		params: organizationParams,
		response: OrganizationDeparturePreviewSchema,
		status: [200],
		errors: [
			"organization_not_found",
			"cross_origin",
			"session_changed",
			"forbidden",
			"management_unavailable"
		]
	},
	"orgs.closure-preview": {
		id: "orgs.closure-preview",
		method: "GET",
		path: "/ui-api/orgs/{org}/closure-preview",
		summary: "Review an eligible personal workspace before closing access.",
		access: "session",
		permission: null,
		params: organizationParams,
		response: OrganizationClosurePreviewSchema,
		status: [200],
		errors: [
			"organization_not_found",
			"cross_origin",
			"session_changed",
			"forbidden",
			"management_unavailable"
		]
	},
	"orgs.members": orgsMembers,
	"orgs.invitations": orgsInvitations,
	"orgs.invitations.create": orgsInvite,
	"orgs.invitations.cancel": orgsCancelInvitation,
	"orgs.invitations.resend": orgsResendInvitation,
	"orgs.members.role": orgsChangeRole,
	"orgs.members.remove": orgsRemoveMember,
	"orgs.api-keys": orgsApiKeys,
	"repos.api-keys.create": orgsApiKeysCreate,
	"orgs.api-keys.revoke": orgsApiKeysRevoke,
	"orgs.sso.portal": orgsSsoPortal,
	"orgs.billing.auto-top-up": orgsBillingAutoTopUp,
	"orgs.billing.payment-method-setup": orgsPaymentSetup,
	"repos.suites.list": inRepository(suiteCollection, "repos.suites.list"),
	"dev.repositories.create": {
		id: "dev.repositories.create",
		method: "POST",
		path: "/v1/dev/repositories",
		summary: "Create (or reuse) an organization and repository, and issue a new API token for it.",
		access: "public",
		body: DevRepositorySchema,
		response: DevRepositoryCreatedSchema,
		status: [201],
		errors: [],
		dev: true
	},
	"dev.repository.agentReviews.put": {
		id: "dev.repository.agentReviews.put",
		method: "PUT",
		path: "/v1/dev/settings/agent-reviews",
		summary: "Change the repository agent review policy in local development with an API token.",
		access: "review",
		body: RepositoryAgentReviewsUpdateSchema,
		response: RepositoryAgentReviewsSchema,
		status: [200],
		errors: ["all_suites_confirmation_required"],
		dev: true
	},
	"dev.suites.settings.put": {
		id: "dev.suites.settings.put",
		method: "PUT",
		path: "/v1/dev/suites/{suite}/settings",
		summary: "Change a suite's comparison settings for a local repository with an API token.",
		access: "review",
		params: { suite },
		body: SuiteSettingsPatchSchema,
		response: SuiteSettingsSchema,
		status: [200],
		errors: [],
		dev: true
	},
	"dev.builds.expire": {
		id: "dev.builds.expire",
		method: "POST",
		path: "/v1/dev/builds/{id}/expire",
		summary: "Expire a pending build now, as the finalize deadline would.",
		access: "upload",
		params: { id: buildId },
		response: BuildSchema,
		status: [200],
		errors: ["build_closed"],
		dev: true
	},
	"dev.usage.put": {
		id: "dev.usage.put",
		method: "PUT",
		path: "/v1/dev/usage",
		summary: "Record days of usage for the token's repository before today, as if it had built on them, so the overview has a history.",
		access: "upload",
		body: DevUsageSchema,
		response: object({ days: number$1().int().nonnegative() }),
		status: [200],
		errors: [],
		dev: true
	},
	"dev.github.log": {
		id: "dev.github.log",
		method: "GET",
		path: "/v1/dev/github/log",
		summary: "Every call the recording fake GitHub received, per repository (GITHUB_MODE=fake).",
		access: "public",
		response: GitHubLogSchema,
		status: [200],
		errors: [],
		dev: true
	},
	"dev.reset": {
		id: "dev.reset",
		method: "POST",
		path: "/v1/dev/reset",
		summary: "Delete every organization, repository, build and stored object.",
		access: "public",
		response: DevResetResultSchema,
		status: [200],
		errors: [
			"intake_paused",
			"management_unavailable",
			"wrong_object"
		],
		dev: true
	}
};
/** Previous upload wire URLs for already-installed clients. New clients use /v1/ingest. */
function previousUpload(endpoint, id, method, path) {
	const { id: _id, method: _method, path: _path, internal: _internal, ...contract } = endpoint;
	return {
		...contract,
		id,
		path,
		method,
		internal: true
	};
}
({ ...currentEndpoints }), previousUpload(currentEndpoints["builds.create"], "legacy.ingest.create", "POST", "/v1/builds"), previousUpload(currentEndpoints["builds.forkPreview.authorize"], "legacy.ingest.fork-preview", "POST", "/v1/builds/fork-previews"), previousUpload(currentEndpoints["shards.register"], "legacy.ingest.register", "POST", "/v1/builds/{id}/shards/{shard}"), previousUpload(currentEndpoints["packs.upload"], "legacy.ingest.pack", "PUT", "/v1/builds/{id}/packs"), previousUpload(currentEndpoints["shards.finalize"], "legacy.ingest.finalize", "POST", "/v1/builds/{id}/shards/{shard}/finalize");
forkPreviewSettingsPut.body, repositoryAgentReviewsPut.body, repositoryCheckSettingsPut.body, suitesSettingsPut.body;
// ../../packages/shared/src/capture-report.ts
/** The same observations and replay identity in the local report and the repository's MCP response. */
function captureDiagnostics(evidence, rerun) {
	return {
		capture_evidence: evidence ?? null,
		explanation: describeCaptureEvidence(evidence),
		rerun: ReportableCaptureRerunSchema.safeParse(rerun).data ?? null,
		rerun_argv: null
	};
}
/** The local CLI and Playwright attachment use the same view. User metadata may contain URLs or secrets. */
function captureReport(sidecar, fallbackName) {
	return {
		version: 2,
		name: sidecar.name ?? fallbackName,
		sha256: sidecar.sha256 ?? null,
		ignore: sidecar.ignore,
		...captureDiagnostics(sidecar.capture_evidence, sidecar.rerun)
	};
}
const SIGNATURE = [
	137,
	80,
	78,
	71,
	13,
	10,
	26,
	10
];
/**
* Read and check a PNG's IHDR header from its first 33 bytes.
*
* This is the only parsing the upload path does: enough to reject anything that is not a PNG
* the diff engine will accept, before any of it is stored.
*/
function readPngHeader(bytes) {
	if (bytes.length < 33) return {
		ok: false,
		error: "too short to be a PNG"
	};
	for (const [i, byte] of SIGNATURE.entries()) if (bytes[i] !== byte) return {
		ok: false,
		error: "not a PNG"
	};
	const view = new DataView(bytes.buffer, bytes.byteOffset, 33);
	const chunkType = new TextDecoder("latin1").decode(bytes.subarray(12, 16));
	if (view.getUint32(8) !== 13 || chunkType !== "IHDR") return {
		ok: false,
		error: "missing IHDR"
	};
	const header = {
		width: view.getUint32(16),
		height: view.getUint32(20),
		bitDepth: view.getUint8(24),
		colorType: view.getUint8(25),
		interlaced: view.getUint8(28) !== 0
	};
	const problem = headerProblem(header);
	return problem === null ? {
		ok: true,
		header
	} : {
		ok: false,
		error: problem
	};
}
function headerProblem({ width, height, interlaced }) {
	if (width === 0 || height === 0) return "empty image";
	if (width > LIMITS.maxWidth) return `${width} px wide, over the ${LIMITS.maxWidth} px limit`;
	if (height > LIMITS.maxHeight) return `${height} px tall, over the ${LIMITS.maxHeight} px limit`;
	if (width * height > LIMITS.maxPixels) return `${width}x${height} is over the ${LIMITS.maxPixels} pixel limit`;
	if (interlaced) return "interlaced PNGs are not supported";
	return null;
}
Array.from({ length: 256 }, (_, n) => {
	let c = n;
	for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ c >>> 1 : c >>> 1;
	return c >>> 0;
});
// ../../packages/shared/src/sidecar.ts
/** What a capture records about one screenshot besides its pixels. */
const SidecarEntrySchema = object({
	/** Rectangles the comparison ignores, in image pixels. */
	ignore: array(RectSchema).max(LIMITS.ignoreRectsPerScreenshot).default([]),
	/** Capture metadata: browser and version, viewport, device scale factor, OS. */
	meta: ScreenshotEntrySchema.shape.meta,
	/** Two captures of the same page differed. */
	unstable: boolean().optional()
});
/**
* The file beside each screenshot: `<file>.png` is described by `<file>.png.visualtests.json` in
* the same directory. `visualtests upload` pairs the two and never uploads the JSON; when a
* directory has any, it uploads only the PNGs that have one, under the name the sidecar gives.
*/
const SIDECAR_SUFFIX = ".visualtests.json";
/** Presence in a capture workspace means its staged files are unsafe to upload. */
const LADLE_CAPTURE_MARKER = ".visualtests-ladle-in-progress";
/** The Playwright test that wrote a screenshot. Kept out of what is uploaded. */
const SidecarTestSchema = object({
	/** Playwright's `testId`; it differs between `--repeat-each` repeats. */
	id: string(),
	/**
	* The project and title path: one test across its retries and repeats, and unique in a run
	* (Playwright refuses two tests with the same title in one file). Upload compares this.
	*/
	title: string(),
	retry: number$1().int().nonnegative(),
	repeat: number$1().int().nonnegative()
});
SidecarEntrySchema.extend({
	version: literal(2),
	/**
	* The screenshot's name. The Playwright fixture writes into Playwright's per-test output
	* folder, whose path isn't the name; without one, the name is the PNG's path.
	*/
	name: ScreenshotNameSchema.optional(),
	/** The PNG this describes; upload refuses a pair that doesn't match (an interrupted capture). */
	sha256: Sha256Schema.optional(),
	test: SidecarTestSchema.optional(),
	capture_evidence: CaptureEvidenceSchema.optional(),
	rerun: CaptureRerunSchema.optional(),
	/** Local Ladle story identity and capture settings. Never uploaded. */
	ladle: LadleCaptureSchema.optional().catch(void 0),
	/** Local Storybook story identity and capture settings. Never uploaded. */
	storybook: StorybookCaptureSchema.optional().catch(void 0)
});
// ../../packages/playwright/src/agent.ts
/** Bounded origins for media intersecting the captured surface. */
function externalMediaSource(crop, fullPage, limit) {
	return `(({ crop, fullPage, limit }) => {
	${WALK_ROOTS}
	const found = [];
	const seen = new Set();
	const scan = (doc, face) => {
		for (const element of walkRoots(doc).elements) {
			if (found.length >= limit) break;
			const tag = element.tagName;
			if (tag !== "IMG" && tag !== "VIDEO" && tag !== "IFRAME") continue;
			const box = element.getBoundingClientRect();
			if (box.width <= 0 || box.height <= 0 || doc.defaultView.getComputedStyle(element).visibility !== "visible") continue;
			const left = Math.max(box.left, face.left);
			const top = Math.max(box.top, face.top);
			const right = Math.min(box.right, face.right);
			const bottom = Math.min(box.bottom, face.bottom);
			if (left >= right || top >= bottom) continue;

			const frozen = doc.defaultView.__visualtestsCapture?.images.get(element);
			const source = tag === "IMG" ? (frozen && element.currentSrc === frozen.installed ? frozen.current : element.currentSrc)
				: tag === "VIDEO" ? ((element.readyState < 2 && element.getAttribute("poster")) || element.currentSrc)
				: element.getAttribute("src");
			const type = tag === "IMG" ? "image" : tag === "VIDEO" ? "video" : "iframe";
			if (source) {
				let url;
				try { url = new URL(source, doc.baseURI); } catch { continue; }
				if ((url.protocol === "https:" || url.protocol === "http:") &&
					url.origin !== location.origin && url.origin.length <= 255) {
					const key = type + ":" + url.origin;
					if (!seen.has(key)) {
						seen.add(key);
						found.push({ origin: url.origin, type });
					}
				}
			}
			if (tag === "IFRAME" && element.contentDocument) {
				// Child viewport coordinates exclude the frame's border.
				const displayWidth = Math.max(1, element.offsetWidth);
				const displayHeight = Math.max(1, element.offsetHeight);
				const sx = displayWidth / box.width;
				const sy = displayHeight / box.height;
				scan(element.contentDocument, {
					left: Math.max(0, (left - box.left) * sx - element.clientLeft),
					top: Math.max(0, (top - box.top) * sy - element.clientTop),
					right: Math.min(element.clientWidth, (right - box.left) * sx - element.clientLeft),
					bottom: Math.min(element.clientHeight, (bottom - box.top) * sy - element.clientTop),
				});
			}
		}
	};
	scan(document, fullPage
		? { left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity }
		: { left: crop?.x ?? 0, top: crop?.y ?? 0, right: crop ? crop.x + crop.width : innerWidth,
			bottom: crop ? crop.y + crop.height : innerHeight });
	return found;
	})(${JSON.stringify({
		crop,
		fullPage,
		limit
	})})`;
}
/** Changing animation durations or disabling transitions would fire application callbacks. */
const STABILIZE_CSS = `
*, *::before, *::after {
	caret-color: transparent !important;
	scroll-behavior: auto !important;
}
`;
const AFTER_RENDER = `new Promise(resolve => {
	const state = window.__visualtestsCapture;
	state.cancelRenderWait?.();
	const finish = (rendered) => {
		observer.disconnect();
		if (state.cancelRenderWait === cancel) state.cancelRenderWait = null;
		resolve(rendered);
	};
	const cancel = () => finish(false);
	const observer = new IntersectionObserver(() => finish(true));
	state.cancelRenderWait = cancel;
	observer.observe(document.documentElement);
})`;
/** Shared browser-side helper: walk a root and every nested open ShadowRoot. */
const WALK_ROOTS = `
const walkRoots = (root) => {
	const roots = [root];
	const elements = [];
	const visit = (node) => {
		const walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT);
		let el = walker.nextNode();
		while (el) {
			elements.push(el);
			if (el.shadowRoot) {
				roots.push(el.shadowRoot);
				visit(el.shadowRoot);
			}
			el = walker.nextNode();
		}
	};
	if (root.shadowRoot) {
		roots.push(root.shadowRoot);
		visit(root.shadowRoot);
	}
	visit(root);
	return { roots, elements };
};
`;
/** Shared browser-side helper: initialize or fetch per-frame capture state. */
const CAPTURE_STATE = `
const getState = () => {
	if (!window.__visualtestsCapture) {
		window.__visualtestsCapture = {
			id: captureId,
			sheet: null,
			roots: [],
			webAnimations: new Map(),
			loading: new Map(),
			checkedImages: new WeakSet(),
			assets: new AbortController(),
			media: new AbortController(),
			svgs: new Map(),
			videos: new Map(),
			images: new Map(),
			bgs: new Map(),
			animated: new Map(),
		};
	}
	return window.__visualtestsCapture;
};
`;
/**
* Pure ES2020 helper: parse SMIL clock values and decide the target seek time for an `<svg>`
* given its SMIL element descriptors (`{ tag, begin, end, dur, repeatCount, repeatDur }`) and its
* current time. Returns `null` when nothing should be sought (e.g. only event-triggered items).
* Exported as source so unit tests exercise the exact code sent to the browser.
*/
const SMIL_TARGET_TIME = `(() => {
	const parseSmilClock = (raw) => {
		if (!raw) return null;
		const s = raw.trim();
		if (!s || s === "indefinite") return null;
		const colon = /^([+-]?)(?:(\\d+):)?(\\d+):(\\d+(?:\\.\\d+)?)$/.exec(s);
		if (colon) {
			const sign = colon[1] === "-" ? -1 : 1;
			const h = colon[2] ? Number(colon[2]) : 0;
			const m = Number(colon[3]);
			const sec = Number(colon[4]);
			return sign * (h * 3600 + m * 60 + sec);
		}
		const unit = /^([+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+))(ms|s|min|h)?$/.exec(s);
		if (!unit) return null;
		const val = Number(unit[1]);
		const u = unit[2] || "s";
		if (u === "ms") return val / 1000;
		if (u === "min") return val * 60;
		if (u === "h") return val * 3600;
		return val;
	};
	return (anims, originalTime) => {
		let hasIndefinite = false;
		let hasFinite = false;
		let maxFiniteEnd = 0;
		for (const anim of anims) {
			const repeatCountAttr = (anim.repeatCount || "").trim();
			const repeatDurAttr = (anim.repeatDur || "").trim();
			const durAttr = (anim.dur || "").trim();
			let begin = 0;
			let hasNumericBegin = !anim.begin;
			if (anim.begin) {
				let found = null;
				for (const part of anim.begin.split(";")) {
					const parsed = parseSmilClock(part);
					if (parsed !== null) found = found === null ? parsed : Math.max(found, parsed);
				}
				if (found !== null) {
					begin = found;
					hasNumericBegin = true;
				}
			}
			if (!hasNumericBegin) continue;
			const dur = durAttr === "indefinite" ? Infinity : parseSmilClock(durAttr) ?? (anim.tag === "set" ? 0 : null);
			if (dur === null) continue;
			const count = repeatCountAttr === "indefinite" ? Infinity : Number(repeatCountAttr);
			if (repeatCountAttr && !(count > 0)) continue;
			const repeatDur = repeatDurAttr === "indefinite" ? Infinity : parseSmilClock(repeatDurAttr);
			// A repeat duration alone defines the active duration. With both constraints the shorter wins.
			let total = repeatCountAttr ? dur * count : dur;
			if (repeatDur !== null && repeatDur >= 0) total = repeatCountAttr ? Math.min(total, repeatDur) : repeatDur;
			for (const part of (anim.end || "").split(";")) {
				const end = parseSmilClock(part);
				if (end !== null && end >= begin) total = Math.min(total, end - begin);
			}
			if (!Number.isFinite(total)) {
				hasIndefinite = true;
				continue;
			}
			const end = Math.max(0, begin + total);
			hasFinite = true;
			if (end > maxFiniteEnd) maxFiniteEnd = end;
		}
		if (hasIndefinite) return maxFiniteEnd;
		if (hasFinite) return Math.max(originalTime, maxFiniteEnd);
		return null;
	};
})()`;
/**
* Pure ES2020 helper: inspect raw image bytes for multi-frame GIF (87a/89a), APNG (`acTL` with
* `num_frames > 1` before `IDAT`), or animated WebP (`VP8X` animation bit or `ANIM`/`ANMF`).
* Returns the MIME type if animated, or `null` for static/unknown buffers.
* Exported as source so unit tests exercise the exact code sent to the browser.
*/
const DETECT_ANIMATED_IMAGE = `(buf) => {
	// GIF87a / GIF89a: animated if more than one image descriptor (0x2c)
	if (buf.length >= 14 && buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38
		&& (buf[4] === 0x37 || buf[4] === 0x39) && buf[5] === 0x61) {
		let pos = 13;
		if (buf[10] & 0x80) pos += 3 * (1 << ((buf[10] & 7) + 1));
		let frames = 0;
		const skipSubBlocks = () => {
			while (pos < buf.length && buf[pos] > 0) pos += 1 + buf[pos];
			pos++;
		};
		while (pos < buf.length) {
			const b = buf[pos++];
			if (b === 0x3b) break;
			if (b === 0x21) { pos++; skipSubBlocks(); continue; }
			if (b === 0x2c) {
				frames++;
				if (frames > 1) return "image/gif";
				if (pos + 9 > buf.length) break;
				const packed = buf[pos + 8];
				pos += 9;
				if (packed & 0x80) pos += 3 * (1 << ((packed & 7) + 1));
				pos++; // LZW min code size
				skipSubBlocks();
				continue;
			}
			break;
		}
		return null;
	}
	// APNG: PNG signature with acTL chunk (num_frames > 1) before IDAT
	if (buf.length >= 33 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
		const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
		let pos = 8;
		while (pos + 12 <= buf.length) {
			const len = view.getUint32(pos);
			const type = view.getUint32(pos + 4);
			if (type === 0x6163544c && len >= 8 && pos + 12 + len <= buf.length) {
				if (view.getUint32(pos + 8) > 1) return "image/png";
			}
			if (type === 0x49444154 || type === 0x49454e44) break;
			pos += 12 + len;
		}
		return null;
	}
	// Animated WebP: RIFF....WEBP with VP8X animation flag (0x02) or ANIM/ANMF chunks
	if (buf.length >= 16 && buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46
		&& buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50) {
		const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
		let pos = 12;
		while (pos + 8 <= buf.length) {
			const fourcc = String.fromCharCode(buf[pos], buf[pos + 1], buf[pos + 2], buf[pos + 3]);
			const size = view.getUint32(pos + 4, true);
			if (fourcc === "VP8X" && size >= 1 && pos + 8 < buf.length && (buf[pos + 8] & 0x02)) return "image/webp";
			if (fourcc === "ANIM" || fourcc === "ANMF") return "image/webp";
			pos += 8 + size + (size & 1);
		}
		return null;
	}
	return null;
}`;
/** Track the selected resource, including a new source on a reused video element. */
const VIDEO_STATE = `
const videoSource = video => JSON.stringify([video.getAttribute("src"), ...Array.from(video.querySelectorAll("source"), s => s.getAttribute("src"))]);
const sameVideo = (video, saved) => saved.source === videoSource(video) && saved.stream === video.srcObject &&
	(!saved.currentSrc || saved.currentSrc === video.currentSrc);
const hasVideoSource = video => Boolean(video.currentSrc || video.getAttribute("src") || video.querySelector("source[src]"));
const showsPoster = (video, saved) => saved.wasPaused && !saved.autoplay && video.readyState === 0 &&
	(video.preload === "none" || Boolean(video.poster));
const videoIsReady = (video, saved) => {
	if (!saved || !sameVideo(video, saved) || !video.paused) return false;
	if (video.srcObject) return !video.error && video.readyState >= 2;
	if (!hasVideoSource(video)) return true;
	return !video.error && (showsPoster(video, saved) || (!video.seeking && video.currentTime === 0 && video.readyState >= 2));
};
const pauseVideo = (video, state) => {
	if (!state.videos.has(video)) {
		state.videos.set(video, {
			source: videoSource(video), currentSrc: video.currentSrc, stream: video.srcObject,
			autoplay: video.autoplay, wasPaused: video.paused, currentTime: video.currentTime,
		});
	}
	const saved = state.videos.get(video);
	if (!sameVideo(video, saved)) return null;
	video.autoplay = false;
	video.pause();
	return saved;
};
`;
const INTERSECTS_CROP = `
const overlaps = (start, end, min, max) =>
	start === end ? start >= min && start <= max : start < max && end > min;
const intersectsCrop = (el) => !crop || Array.from(el.getClientRects()).some(r =>
	overlaps(r.left, r.right, crop.x, crop.x + crop.width) &&
	overlaps(r.top, r.bottom, crop.y, crop.y + crop.height));
`;
const RESTORE_ANIMATIONS = `
for (const saved of state.webAnimations.values()) {
	if (saved.base) saved.base.effect = null;
	if (saved.frame) saved.frame.effect = null;
}
state.webAnimations.clear();
`;
/**
* Apply capture-only stabilisation in the current frame:
* - Adopt `STABILIZE_CSS` into `document` and every open shadow root (nested and dynamically added).
* - Freeze animations before measuring geometry. Show the end state of finite effects and the
*   underlying styles for infinite ones without finishing or cancelling the application's animations.
*   Leave sizing animations on pseudo-elements to the browser because CSS Typed OM cannot read them.
* - Pause SVG SMIL animations: reproducible frame 0 for indefinite animations, intended end state
*   for finite animations, recording each SVG's original time and paused state for restoration.
*
* Safe to call repeatedly. Each pass sees newly attached shadow roots, animations, SVGs and videos.
*/
const APPLY_CAPTURE_STATE = `(async () => {
	${WALK_ROOTS}
	${CAPTURE_STATE}
	${VIDEO_STATE}
	${INTERSECTS_CROP}
	const smilTargetTime = ${SMIL_TARGET_TIME};
	const state = getState();
	// Rebuild synchronously in the browser's composite order. A listener may have
	// cancelled an effect or inserted a CSS animation underneath a script animation.
	${RESTORE_ANIMATIONS}
	const { roots, elements } = walkRoots(document);

	if (!state.sheet) {
		const sheet = new CSSStyleSheet();
		sheet.replaceSync(${JSON.stringify(STABILIZE_CSS)});
		state.sheet = sheet;
	}
	const stacks = new Map();
	for (const root of roots) {
		if (!state.roots.includes(root)) {
			root.adoptedStyleSheets = [...root.adoptedStyleSheets, state.sheet];
			state.roots.push(root);
		}
		if (mode === "prepare" || typeof root.getAnimations !== "function") continue;
		for (const animation of root.getAnimations()) {
			const { effect, playbackRate } = animation;
			const target = effect?.target;
			if (!target) continue;
			const scroll = typeof ScrollTimeline !== "undefined" && animation.timeline instanceof ScrollTimeline;
			const fixed = playbackRate === 0 || animation.playState === "finished";
			// Even briefly changing a fixed transition's target loses its priority over !important.
			if (fixed && typeof CSSTransition !== "undefined" && animation instanceof CSSTransition) continue;
			if (!stacks.has(target)) stacks.set(target, new Map());
			stacks.get(target).set(animation, { animation, saved: { effect, playbackRate, target }, scroll, fixed });
		}
	}
	// Sample parents first so even the resolved-style fallback sees their final size.
	for (const element of elements) {
		if (!stacks.has(element)) continue;
		// Chromium omits transition property values once the target is detached.
		const layers = Array.from(stacks.get(element).values());
		for (const layer of layers) layer.keys = layer.saved.effect.getKeyframes();
		// A pseudo-element's resolved width can bake in shrink and min/max clamping.
		// Keep all effects on that pseudo-element together and leave its layout live.
		const sizeProperties = ${JSON.stringify([
	"width",
	"height",
	"inlineSize",
	"blockSize",
	"minWidth",
	"maxWidth",
	"minHeight",
	"maxHeight",
	"minInlineSize",
	"maxInlineSize",
	"minBlockSize",
	"maxBlockSize",
	"flex",
	"flexBasis",
	"flexGrow",
	"flexShrink"
])};
		const live = new Set(layers
			.filter(({ saved, keys }) => saved.effect.pseudoElement &&
				keys.some(key => sizeProperties.some(property => property in key)))
			.map(({ saved }) => saved.effect.pseudoElement));
		const stack = layers.filter(({ saved }) => !live.has(saved.effect.pseudoElement));
		if (!stack.some(layer => !layer.scroll && !layer.fixed)) continue;
		// Read the underlying style without counting additive motion twice. Reattach
		// synchronously so layout callbacks can find and finish their own animations.
		// Changing their playback rate to zero would make finish() throw.
		try {
			for (const { saved } of stack) saved.effect.target = null;
			for (const { animation, saved, keys } of stack) {
				state.webAnimations.set(animation, saved);
				const { effect, target } = saved;
				const style = getComputedStyle(target, effect.pseudoElement);
				// A resolved size already includes flex shrink. Reusing it as a
				// keyframe shrinks the item twice or pins it to a sibling's old size.
				const computed = effect.pseudoElement ? null : target.computedStyleMap?.();
				const values = {};
				for (const { offset, computedOffset, easing, composite, ...properties } of keys) {
					for (const name in properties) {
						if (name === "width" || name === "height" || name === "inlineSize" || name === "blockSize") {
							const property = name.replace("Size", "-size");
							values[name] = computed?.get(property)?.toString() ?? style[name];
						} else values[name] = name.startsWith("--") ? style.getPropertyValue(name) : style[name];
					}
				}
				// A single keyframe interpolates from the original effect. Even at
				// the endpoint a transform of "none" can become an identity matrix.
				saved.base = new Animation(new KeyframeEffect(target, [values, values], {
					duration: 1, fill: "both", pseudoElement: effect.pseudoElement,
				}));
				saved.base.currentTime = 1;
			}
		} finally {
			for (const { saved } of stack) saved.effect.target = saved.target;
		}
		for (const { animation, saved, scroll, fixed, keys } of stack) {
			const { effect, target, playbackRate } = saved;
			// Seeking a CSS animation can fire animationend even at playback rate zero.
			// Sample a separate effect with no application listeners or CSS event bindings.
			const { endTime } = effect.getComputedTiming();
			if (!scroll && !fixed && !Number.isFinite(endTime)) continue;
			const { composite, iterationComposite, pseudoElement } = effect;
			const frame = new Animation(new KeyframeEffect(
				target, keys, { ...effect.getTiming(), composite, iterationComposite, pseudoElement }
			), scroll ? animation.timeline : document.timeline);
			saved.frame = frame;
			frame.playbackRate = playbackRate;
			if (scroll) {
				frame.rangeStart = animation.rangeStart;
				frame.rangeEnd = animation.rangeEnd;
				if (animation.startTime !== null) frame.startTime = animation.startTime;
				else if (animation.playState === "paused") frame.currentTime = animation.currentTime;
				else frame.play();
			} else {
				// Keep the direction: at time zero a reverse no-fill effect is inactive.
				frame.currentTime = fixed ? animation.currentTime : playbackRate < 0 ? 0 : endTime;
			}
		}
	}

	const smilSelector = "animate, animateTransform, animateMotion, set";
	for (const el of elements) {
		if (el instanceof SVGSVGElement && el.ownerSVGElement === null && typeof el.pauseAnimations === "function") {
			const anims = el.querySelectorAll(smilSelector);
			if (anims.length > 0 && !state.svgs.has(el)) {
				const saved = { wasPaused: el.animationsPaused(), originalTime: el.getCurrentTime() };
				state.svgs.set(el, saved);
				const descriptors = Array.from(anims, (anim) => ({
					tag: anim.tagName.toLowerCase(),
					begin: anim.getAttribute("begin"),
					end: anim.getAttribute("end"),
					dur: anim.getAttribute("dur"),
					repeatCount: anim.getAttribute("repeatCount"),
					repeatDur: anim.getAttribute("repeatDur"),
				}));
				const targetTime = smilTargetTime(descriptors, saved.originalTime);
				el.pauseAnimations();
				if (targetTime !== null) el.setCurrentTime(targetTime);
			}
		}
	}
	// Chromium can report endpoint styles while the compositor still shows
	// the previous frame. Only a sample with animations needs a render wait.
	if (mode === "sample") {
		if (state.webAnimations.size && !(await ${AFTER_RENDER})) return false;
		// A resize callback can move a prepared video as the sampled frame paints.
		const videos = walkRoots(document).elements.filter(el => checkMedia && el.tagName === "VIDEO");
		if (videos.some(el => !state.videos.has(el) && intersectsCrop(el))) return "media-unprepared";
		if (videos.some(el => state.videos.has(el) && !videoIsReady(el, state.videos.get(el)))) return "media-unsettled";
	}
	return true;
})()`;
/** Undo only the attributes we still own. The application may have updated its picture while we sampled it. */
const RESTORE_IMAGE = `
const restoreImage = (img, saved) => {
	for (const [source, srcset] of saved.sources) {
		if (!source.hasAttribute("srcset")) source.setAttribute("srcset", srcset);
	}
	if (saved.srcset !== null && !img.hasAttribute("srcset")) img.setAttribute("srcset", saved.srcset);
	if (img.getAttribute("src") !== saved.installed) return;
	if (saved.src === null) img.removeAttribute("src");
	else img.setAttribute("src", saved.src);
};
`;
/**
* Restore everything `APPLY_CAPTURE_STATE` and `FREEZE_ANIMATED_IMAGES`
* changed in this frame. Safe to call when nothing was applied or after partial failures.
*/
const restoreCapture = (id) => `(() => {
	${RESTORE_IMAGE}
	${VIDEO_STATE}
	const state = window.__visualtestsCapture;
	if (!state || state.id !== ${JSON.stringify(id)}) return;
	state.assets.abort();
	state.media.abort();
	state.cancelRenderWait?.();
	if (state.sheet) {
		for (const root of state.roots) {
			try {
				root.adoptedStyleSheets = root.adoptedStyleSheets.filter((s) => s !== state.sheet);
			} catch {}
		}
	}
	${RESTORE_ANIMATIONS}
	delete window.__visualtestsCapture;
	for (const [svg, saved] of state.svgs) {
		try {
			svg.setCurrentTime(saved.originalTime);
			if (!saved.wasPaused) svg.unpauseAnimations();
		} catch {}
	}
	for (const [video, saved] of state.videos) {
		try {
			const resume = sameVideo(video, saved) && video.paused && !video.autoplay;
			if (saved.autoplay) video.autoplay = true;
			if (!resume) continue;
			if (!saved.stream && Number.isFinite(saved.currentTime)) video.currentTime = saved.currentTime;
			if (!saved.wasPaused) video.play().catch(() => {});
		} catch {}
	}
	for (const [image, loading] of state.loading) {
		if (image.getAttribute("loading") === "eager") image.setAttribute("loading", loading);
	}
	for (const [img, saved] of state.images) {
		try {
			restoreImage(img, saved);
		} catch {}
	}
	for (const [el, saved] of state.bgs) {
		try {
			if (el.style.getPropertyValue("background-image") !== saved.installed || el.style.getPropertyPriority("background-image") !== "important") continue;
			if (saved.value) el.style.setProperty("background-image", saved.value, saved.priority);
			else el.style.removeProperty("background-image");
		} catch {}
	}
	return true;
})()`;
const WAIT_FOR_FONTS = "(async () => { await document.fonts.ready; })()";
/**
* Resolves once every image (including inside open shadow roots) has
* loaded (or failed) within the capture. Full-page captures also load offscreen lazy images.
*/
function waitForAssets(crop) {
	return `(async () => {
	const crop = ${JSON.stringify(crop)};
	${INTERSECTS_CROP}
	${WALK_ROOTS}
	const state = window.__visualtestsCapture;
	if (!state) return;
	const { signal } = state.assets;
	if (signal.aborted) return;
	const images = walkRoots(document).elements.filter((el) => el.tagName === "IMG" && intersectsCrop(el));
	for (const image of images) {
		state.checkedImages.add(image);
		if (image.loading !== "lazy") continue;
		state.loading.set(image, image.getAttribute("loading"));
		image.loading = "eager";
	}
	await Promise.all(images.map((image) => image.complete
		? Promise.resolve()
		: new Promise((resolve) => {
			image.addEventListener("load", resolve, { once: true, signal });
			image.addEventListener("error", resolve, { once: true, signal });
			signal.addEventListener("abort", resolve, { once: true });
		})));
	if (signal.aborted) return;
	await Promise.all(images.map((image) => image.decode ? image.decode().catch(() => {}) : undefined));
	return true;
})()`;
}
/**
* Pause relevant `<video>` elements (including in open shadow roots), seek to frame 0 (unless it is a paused,
* non-autoplaying video that hasn't loaded because of `preload="none"` or `poster`), and wait for
* `seeked` and `readyState >= 2` (HAVE_CURRENT_DATA) so frame 0 is decoded.
*/
const WAIT_FOR_MEDIA = `(async () => {
	const { signal } = state.media;
	const videos = walkRoots(document).elements.filter((el) => el.tagName === "VIDEO" &&
		(newOnly ? !state.videos.has(el) && intersectsCrop(el) :
			el.readyState >= (metadataOnly ? 1 : 2) || (!metadataOnly && intersectsCrop(el))));
	const waitEvent = (el, events) => new Promise((resolve) => {
		const done = () => {
			signal.removeEventListener("abort", done);
			for (const name of events) el.removeEventListener(name, done);
			resolve();
		};
		signal.addEventListener("abort", done, { once: true });
		for (const name of events) el.addEventListener(name, done, { once: true });
	});
	const ready = await Promise.all(videos.map(async (video) => {
		const saved = pauseVideo(video, state);
		if (!saved) return false;
		// A live stream has no frame zero to seek. It needs a decoded frame at its paused position.
		if (video.srcObject) return videoIsReady(video, saved);
		if (!hasVideoSource(video)) return true;
		if (video.error) return false;
		if (showsPoster(video, saved)) return true;
		if (video.readyState === 0) {
			await waitEvent(video, ["loadedmetadata", "loadeddata", "canplay", "error", "emptied"]);
		}
		if (signal.aborted || !sameVideo(video,saved) || video.error || video.readyState === 0) return false;
		// The application can move the playhead while positioning the capture. Recheck
		// on each pass without seeking again when the video is already at zero.
		if (video.currentTime !== 0) {
			const seeked = waitEvent(video, ["seeked", "error", "emptied"]);
			video.currentTime = 0;
			await seeked;
		}
		if (!signal.aborted && !video.error && (video.seeking || video.readyState < 2)) {
			await waitEvent(video, ["loadeddata", "canplay", "seeked", "error", "emptied"]);
		}
		return videoIsReady(video, saved);
	}));
	return ready.every(Boolean);
})()`;
/**
* Detect animated images (GIF, APNG, animated WebP) in `<img>` elements and CSS `background-image`
* (including inside open shadow roots). Fetchable animated images are temporarily frozen to frame 0
* via `ImageDecoder` / `createImageBitmap` + canvas, and restored by `restoreCapture`.
* Unfetchable cross-origin `.gif`/`.apng` URLs are reported with `frozen: false`.
* Node's `sanitizeUrl` strips credentials, query strings and fragments from returned URLs;
* `data:` URLs are truncated to their header here so payloads aren't sent across CDP.
*/
const FREEZE_ANIMATED_IMAGES = `(async () => {
	${RESTORE_IMAGE}
	const detectAnimated = ${DETECT_ANIMATED_IMAGE};
	const { signal } = state.media;
	const active = () => !signal.aborted && window.__visualtestsCapture === state;
	const { elements } = walkRoots(document);

	const trimData = (raw) => {
		if (!/^data:/i.test(raw)) return raw;
		const comma = raw.indexOf(",");
		return comma > 0 ? raw.slice(0, Math.min(comma, 48)) : "data:";
	};

	const decodeFirstFrame = async (buf, type) => {
		if (typeof ImageDecoder === "function") {
			try {
				const decoder = new ImageDecoder({ data: buf, type });
				await decoder.tracks.ready;
				const { image } = await decoder.decode({ frameIndex: 0 });
				const canvas = document.createElement("canvas");
				canvas.width = image.displayWidth;
				canvas.height = image.displayHeight;
				canvas.getContext("2d").drawImage(image, 0, 0);
				image.close();
				decoder.close();
				return canvas.toDataURL("image/png");
			} catch {}
		}
		try {
			const bitmap = await createImageBitmap(new Blob([buf], { type }));
			const canvas = document.createElement("canvas");
			canvas.width = bitmap.width;
			canvas.height = bitmap.height;
			canvas.getContext("2d").drawImage(bitmap, 0, 0);
			bitmap.close();
			return canvas.toDataURL("image/png");
		} catch {
			return null;
		}
	};

	// Limit unique inspections and streamed bytes, including responses without Content-Length.
	const read = async (url) => {
		if (!active() || requestsLeft <= 0 || bytesLeft <= 0) return null;
		requestsLeft--;
		const res = await fetch(url, { signal });
		if (!res.ok || Number(res.headers.get("content-length")) > bytesLeft) {
			await res.body?.cancel();
			return null;
		}
		if (!res.body) return null;
		const reader = res.body.getReader();
		const chunks = [];
		let size = 0;
		for (;;) {
			const { value, done } = await reader.read();
			if (done) break;
			if (!active() || value.byteLength > bytesLeft) {
				await reader.cancel();
				return null;
			}
			bytesLeft -= value.byteLength;
			size += value.byteLength;
			chunks.push(value);
		}
		const result = new Uint8Array(size);
		let offset = 0;
		for (const chunk of chunks) {
			result.set(chunk, offset);
			offset += chunk.byteLength;
		}
		return result;
	};

	const cache = new Map();
	const inspect = (url) => {
		if (cache.has(url)) return cache.get(url);
		const promise = (async () => {
			const src = trimData(url);
			const unknown = /\\.(gif|apng)$/i.test(src.split(/[?#]/)[0]) ? { src, dataUrl: null } : null;
			const buf = await read(url).catch(() => null);
			if (!buf || !active()) return unknown;
			const type = detectAnimated(buf);
			if (!type) return null;
			const dataUrl = await decodeFirstFrame(buf, type);
			if (!dataUrl || !active()) return { src, dataUrl: null };
			// A page can load the original but disallow data: images. Check in this document.
			const probe = new Image();
			probe.src = dataUrl;
			try {
				await probe.decode();
				return { src, dataUrl, width: probe.naturalWidth, height: probe.naturalHeight };
			} catch {
				return { src, dataUrl: null };
			}
		})();
		cache.set(url, promise);
		return promise;
	};
	const report = (src, frozen) => state.animated.set(src + "|" + frozen, { src, frozen });

	// The root paints the whole canvas. With a transparent root the body can paint it instead.
	const root = getComputedStyle(document.documentElement);
	const canvas = root.backgroundImage === "none" && root.backgroundColor === "rgba(0, 0, 0, 0)"
		? document.body : document.documentElement;
	const tasks = [];
	for (const el of elements) {
		// Include backgrounds on ancestors and overlapping siblings as well as descendants.
		if (el !== canvas && !intersectsCrop(el)) continue;
		if (el.tagName === "IMG" && el.complete && el.naturalWidth > 0 && el.currentSrc && !state.images.has(el)) {
			tasks.push((async () => {
				const current = el.currentSrc;
				const src = el.getAttribute("src");
				const srcset = el.getAttribute("srcset");
				const picture = el.closest("picture");
				const sources = Array.from(picture?.querySelectorAll("source[srcset]") ?? [],
					source => [source, source.getAttribute("srcset")]);
				const info = await inspect(current);
				if (!info || !active() || !el.isConnected || el.currentSrc !== current ||
					el.getAttribute("src") !== src || el.getAttribute("srcset") !== srcset ||
					el.closest("picture") !== picture || sources.some(([source, value]) => source.getAttribute("srcset") !== value)) return;
				// A density descriptor can give the selected resource a different intrinsic CSS size.
				if (!info.dataUrl || el.naturalWidth !== info.width || el.naturalHeight !== info.height) return report(info.src, false);
				const saved = { src, srcset, sources, current, installed: info.dataUrl };
				state.images.set(el, saved);
				for (const [source] of sources) source.removeAttribute("srcset");
				el.removeAttribute("srcset");
				el.src = info.dataUrl;
				try {
					await el.decode();
					if (active() && el.currentSrc === info.dataUrl) report(info.src, true);
				} catch {
					if (!active()) return;
					restoreImage(el, saved);
					state.images.delete(el);
					report(info.src, false);
				}
			})());
		}
		if (!state.bgs.has(el)) {
			const bg = getComputedStyle(el).backgroundImage;
			if (bg && bg !== "none" && bg.includes("url(")) {
				const urls = [];
				const re = /url\\((?:"([^"]+)"|'([^']+)'|([^)]+))\\)/g;
				let m;
				while ((m = re.exec(bg)) !== null) {
					const raw = m[1] || m[2] || m[3];
					if (raw) urls.push({ token: m[0], raw });
				}
				if (urls.length > 0) {
					tasks.push((async () => {
						const layers = await Promise.all(urls.map(async item => ({...item, info: await inspect(item.raw)})));
						if (!active() || !el.isConnected) return;
						const current = getComputedStyle(el).backgroundImage;
						let nextBg = bg;
						for (const {token,info} of layers) {
							if (info?.dataUrl) nextBg = nextBg.replace(token, 'url("' + info.dataUrl + '")');
						}
						const install = current === bg && nextBg !== bg;
						if (install) {
							const saved = {
								value: el.style.getPropertyValue("background-image"),
								priority: el.style.getPropertyPriority("background-image"),
							};
							el.style.setProperty("background-image", nextBg, "important");
							saved.installed = el.style.getPropertyValue("background-image");
							state.bgs.set(el, saved);
						}
						for (const {token, info} of layers) {
							if (info && current.includes(token)) report(info.src, install && Boolean(info.dataUrl));
						}
					})());
				}
			}
		}
	}
	await Promise.all(tasks);
	return Array.from(state.animated.values());
})()`;
/** An evaluation queued on a slow frame may execute during a later capture. */
function forCapture(id, script) {
	return `(() => {
		const captureId = ${JSON.stringify(id)};
		if (window.__visualtestsCapture?.id !== captureId) throw new Error("Capture no longer active");
		return ${script};
	})()`;
}
function applyCapture(id, mode, crop, checkMedia) {
	return `(() => {
		const captureId = ${JSON.stringify(id)};
		const mode = ${JSON.stringify(mode)};
		const checkMedia = ${JSON.stringify(checkMedia)};
		const crop = ${JSON.stringify(crop)};
		if (window.__visualtestsCapture && window.__visualtestsCapture.id !== captureId) return false;
		return ${APPLY_CAPTURE_STATE};
	})()`;
}
function prepareVideos(crop, mode) {
	return `(async () => {
	const crop = ${JSON.stringify(crop)};
	const metadataOnly = ${mode === "metadata"};
	const newOnly = ${mode === "new"};
	${INTERSECTS_CROP}
	${WALK_ROOTS}
	${VIDEO_STATE}
	const state = window.__visualtestsCapture;
	return ${WAIT_FOR_MEDIA};
})()`;
}
function prepareImages(requests, bytes, crop) {
	return `(async () => {
		${WALK_ROOTS}
		const state = window.__visualtestsCapture;
		const crop = ${JSON.stringify(crop)};
		${INTERSECTS_CROP}
		let requestsLeft = ${requests};
		let bytesLeft = ${bytes};
		return ${FREEZE_ANIMATED_IMAGES};
	})()`;
}
function assetsCovered(crop) {
	return `(() => {
	const crop = ${JSON.stringify(crop)};
	${INTERSECTS_CROP}
	${WALK_ROOTS}
	const { checkedImages } = window.__visualtestsCapture;
	return !walkRoots(document).elements.some(el =>
		el.tagName === "IMG" && !el.complete && !checkedImages.has(el) && intersectsCrop(el));
})()`;
}
const STOP_ASSETS = "window.__visualtestsCapture.assets.abort()";
const STOP_MEDIA = `(() => {
	const state = window.__visualtestsCapture;
	state.media.abort();
	return Array.from(state.animated.values());
})()`;
const PAGE_GEOMETRY = `(() => {
	const root = document.documentElement;
	return [root.scrollWidth, root.scrollHeight, window.innerWidth, window.innerHeight,
		window.devicePixelRatio, window.scrollX, window.scrollY];
})()`;
/** Replaces `Math.random` with a seeded generator (mulberry32), before any page script runs. */
function seededRandom(seed) {
	return `(() => {
	let state = ${seed >>> 0};
	Math.random = function random() {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
})();`;
}
/**
* Ladle's state for the current story: "ready", "threw", "not-found", or false while it is still
* loading. "threw" and the pending-message check need `WATCH_PAGE`.
*
* Ladle sets `data-storyloaded` when the stories module is evaluated, which is *before* React
* replaces its Suspense fallback (the `.ladle-ring-wrapper`) with the story, and the story itself
* renders a commit later still: Ladle's args provider renders nothing until an effect has run.
* Between those commits the page looks finished with nothing in it. Ready therefore also means
* the spinner is gone, React has nothing queued, and, if the story asked for it, its own
* `waitFor` selector is present.
*/
function ladleStoryState(waitFor) {
	return `(() => {
	if ((window.__visualtestsUncaught || []).length) return "threw";
	if (document.querySelector(".ladle-error-content")) return "not-found";
	if (!document.documentElement.hasAttribute("data-storyloaded")) return false;
	if (document.querySelector(".ladle-ring-wrapper")) return false;
	if (window.__visualtestsPendingMessages && window.__visualtestsPendingMessages() > 0) return false;
	${waitFor ? `if (!document.querySelector(${JSON.stringify(waitFor)})) return false;` : ""}
	return "ready";
})()`;
}
/**
* What `ladleStoryState` was still waiting for, and the page's viewport, for the error a story
* that never became ready reports: `{ viewport: "390x844", unmet: [...] }`.
*/
function ladleStoryUnmet(waitFor) {
	return `(() => {
	const unmet = [];
	if (!document.documentElement.hasAttribute("data-storyloaded")) unmet.push("Ladle never set data-storyloaded");
	if (document.querySelector(".ladle-ring-wrapper")) unmet.push("Ladle's spinner was still showing");
	const pending = window.__visualtestsPendingMessages ? window.__visualtestsPendingMessages() : 0;
	if (pending > 0) unmet.push("React still had " + pending + " queued message" + (pending === 1 ? "" : "s"));
	${waitFor ? `if (!document.querySelector(${JSON.stringify(waitFor)})) unmet.push(${JSON.stringify(`"${waitFor}" never appeared`)});` : ""}
	return { viewport: innerWidth + "x" + innerHeight, unmet };
})()`;
}
/**
* An init script that records, before any page script runs, what `ladleStoryState` reads:
*
* - Uncaught errors and unhandled rejections, in the page, as they happen (not the browser's
*   "ResizeObserver loop" notices, which nothing threw). Playwright's
*   `pageerror` reaches Node on its own schedule; recorded here, an error thrown while the story
*   rendered is seen by the same check that would otherwise call the story ready.
* - What the page passes to `console.error`, where React reports errors an error boundary caught.
*   An Error argument is recorded as its message; Playwright's console event would give the
*   unformatted template (`%o`) instead.
* - How many `MessageChannel` messages are posted but not yet delivered. React's scheduler runs
*   each render, commit and effect as such a message, and an update made in an effect is queued
*   as one before the page can do anything else, so none pending means React has finished what
*   it was asked to do. Only messages to a port with an `onmessage` handler count: a port never
*   started would never deliver. Playwright's clock (`page.clock`, which `freeze` installs) waits
*   one hop on a channel of its own after each fake timer it runs. With a fast interval that kept
*   the count above zero under load. That one channel, made by the clock's `postTask` while it runs
*   a timer, is not counted; every channel the page makes, even during a timer, is.
*/
const WATCH_PAGE = `(() => {
	const uncaught = (window.__visualtestsUncaught = []);
	const describe = (value) => (value instanceof Error ? value.message : String(value));
	window.addEventListener("error", (event) => {
		// A ResizeObserver whose callback resized what it observes leaves notifications for the next
		// frame, and the browser reports that as an error event: a notice, not something that threw.
		if (/^ResizeObserver loop/.test(event.message)) return;
		uncaught.push(describe(event.error ?? event.message));
	});
	window.addEventListener("unhandledrejection", (event) => uncaught.push(describe(event.reason)));

	const original = console.error;
	const logged = (window.__visualtestsErrors = []);
	console.error = function (...args) {
		const error = args.find((arg) => arg instanceof Error);
		logged.push(error ? String(error) : args.map(String).join(" "));
		return original.apply(this, args);
	};

	const Native = window.MessageChannel;
	let pending = 0;
	window.__visualtestsPendingMessages = () => pending;
	const watch = (from, to) => {
		let queued = 0;
		const post = from.postMessage;
		from.postMessage = function (...args) {
			if (typeof to.onmessage === "function") {
				queued++;
				pending++;
			}
			return post.apply(this, args);
		};
		// Added before the page's own handler, so it runs first.
		to.addEventListener("message", () => {
			if (queued) {
				queued--;
				pending--;
			}
		});
	};
	// Playwright's clock makes one channel, from its postTask, while it runs a fake timer.
	let clockChannel = false;
	function MessageChannel() {
		const channel = new Native();
		const clock = window.__pwClock && window.__pwClock.controller;
		if (!clockChannel && clock && clock._duringTick && /\\bpostTask\\b/.test(String(new Error().stack))) {
			clockChannel = true;
			return channel;
		}
		watch(channel.port1, channel.port2);
		watch(channel.port2, channel.port1);
		return channel;
	}
	MessageChannel.prototype = Native.prototype;
	window.MessageChannel = MessageChannel;
})();`;
/** The first error `WATCH_PAGE` recorded, uncaught ones first, or "". */
const FIRST_ERROR = `(window.__visualtestsUncaught || [])[0] || (window.__visualtestsErrors || [])[0] || ""`;
// ../../node_modules/.pnpm/unicode-case-folding@2.1.0/node_modules/unicode-case-folding/index.mjs
/*! unicode-case-folding | MIT License | Includes data © Unicode, Inc., Unicode License v3 (https://www.unicode.org/license.txt) */
function e(e) {
	if (typeof e != `string`) throw TypeError(`Input must be a string`);
}
function n(e) {
	let t = e.charCodeAt(0) - 48, n = [], r = 0;
	for (let i = 1; i < e.length;) {
		let a = 0, o = 1, s;
		do
			s = e.charCodeAt(i++) - 48, a += (s & 31) * o, o *= 32;
		while (s & 32);
		t & 2 && (a = a % 2 ? -(a + 1) / 2 : a / 2), t & 1 && (a = r += a), n.push(a);
	}
	return n;
}
function r(e, t) {
	let r;
	return { get(i) {
		if (r === void 0) {
			let i = t.split(`	`);
			r = new Map(n(e).map((e, t) => [e, i[t]]));
		}
		return r.get(i);
	} };
}
const a = /* @__PURE__ */ r(`1Q21111111111111111111111111k2;111111111111111111111121111111Q12222222222222222222222222223222222221222222222222222222222221222212212113111212114121222123212112214812121222222223222222222112211222222222222222222222222222228121321112222g7[124972112211111111111111111112111111115B=11412222222222222131221311111111111111111111111111111111111111111111111111a12222222222222222:222222222222222222222222222122222232222222222222222222222222222222222222222222222231111111111111111111111111111111111111a1ih2111111111111111111111111111111111111126[I11111ST21111111117111111111111111111111111111111111111111111311Q:222222222222222222222222222222222222222222222222222222222222222222222222222111113222222222222222222222222222222222222222222222222:1111111911111;1111111911111119111113222322291111111A111111111111111111111111111111111111111111111113112111111241121111116131111171121111116112111111Z9417^1111111111111111DcI1111111111111111111111111ai111111111111111111111111111111111111111111111111a12113222111239112222222222222222222222222222222222222222222222222925^ZN2222222222222222222222D2222222222222X42222224222222222222222222222222222222;2212222523242222222222111121111222222221112212222222215CgK131111111111111111111111111111111111111111111111111111111111111111111111111111111QjC111111=1111ZP11111111111111111111111111VV1111111111111111111111111111111111111111Y411111111111111111111111111111111111m41111111111211111111111111211111121[g111111111111111111111111111111111111111111111111111n4111111111111111111111ki21111111111111111111111111111111Q\\E1111111111111111111111111111111Q2111111111111111111111111XTL8234G2224222222G[[2111111111111111111111111111111111`, `a	b	c	d	e	f	g	h	i	j	k	l	m	n	o	p	q	r	s	t	u	v	w	x	y	z	μ	à	á	â	ã	ä	å	æ	ç	è	é	ê	ë	ì	í	î	ï	ð	ñ	ò	ó	ô	õ	ö	ø	ù	ú	û	ü	ý	þ	ss	ā	ă	ą	ć	ĉ	ċ	č	ď	đ	ē	ĕ	ė	ę	ě	ĝ	ğ	ġ	ģ	ĥ	ħ	ĩ	ī	ĭ	į	i̇	ĳ	ĵ	ķ	ĺ	ļ	ľ	ŀ	ł	ń	ņ	ň	ʼn	ŋ	ō	ŏ	ő	œ	ŕ	ŗ	ř	ś	ŝ	ş	š	ţ	ť	ŧ	ũ	ū	ŭ	ů	ű	ų	ŵ	ŷ	ÿ	ź	ż	ž	s	ɓ	ƃ	ƅ	ɔ	ƈ	ɖ	ɗ	ƌ	ǝ	ə	ɛ	ƒ	ɠ	ɣ	ɩ	ɨ	ƙ	ɯ	ɲ	ɵ	ơ	ƣ	ƥ	ʀ	ƨ	ʃ	ƭ	ʈ	ư	ʊ	ʋ	ƴ	ƶ	ʒ	ƹ	ƽ	ǆ	ǆ	ǉ	ǉ	ǌ	ǌ	ǎ	ǐ	ǒ	ǔ	ǖ	ǘ	ǚ	ǜ	ǟ	ǡ	ǣ	ǥ	ǧ	ǩ	ǫ	ǭ	ǯ	ǰ	ǳ	ǳ	ǵ	ƕ	ƿ	ǹ	ǻ	ǽ	ǿ	ȁ	ȃ	ȅ	ȇ	ȉ	ȋ	ȍ	ȏ	ȑ	ȓ	ȕ	ȗ	ș	ț	ȝ	ȟ	ƞ	ȣ	ȥ	ȧ	ȩ	ȫ	ȭ	ȯ	ȱ	ȳ	ⱥ	ȼ	ƚ	ⱦ	ɂ	ƀ	ʉ	ʌ	ɇ	ɉ	ɋ	ɍ	ɏ	ι	ͱ	ͳ	ͷ	ϳ	ά	έ	ή	ί	ό	ύ	ώ	ΐ	α	β	γ	δ	ε	ζ	η	θ	ι	κ	λ	μ	ν	ξ	ο	π	ρ	σ	τ	υ	φ	χ	ψ	ω	ϊ	ϋ	ΰ	σ	ϗ	β	θ	φ	π	ϙ	ϛ	ϝ	ϟ	ϡ	ϣ	ϥ	ϧ	ϩ	ϫ	ϭ	ϯ	κ	ρ	θ	ε	ϸ	ϲ	ϻ	ͻ	ͼ	ͽ	ѐ	ё	ђ	ѓ	є	ѕ	і	ї	ј	љ	њ	ћ	ќ	ѝ	ў	џ	а	б	в	г	д	е	ж	з	и	й	к	л	м	н	о	п	р	с	т	у	ф	х	ц	ч	ш	щ	ъ	ы	ь	э	ю	я	ѡ	ѣ	ѥ	ѧ	ѩ	ѫ	ѭ	ѯ	ѱ	ѳ	ѵ	ѷ	ѹ	ѻ	ѽ	ѿ	ҁ	ҋ	ҍ	ҏ	ґ	ғ	ҕ	җ	ҙ	қ	ҝ	ҟ	ҡ	ң	ҥ	ҧ	ҩ	ҫ	ҭ	ү	ұ	ҳ	ҵ	ҷ	ҹ	һ	ҽ	ҿ	ӏ	ӂ	ӄ	ӆ	ӈ	ӊ	ӌ	ӎ	ӑ	ӓ	ӕ	ӗ	ә	ӛ	ӝ	ӟ	ӡ	ӣ	ӥ	ӧ	ө	ӫ	ӭ	ӯ	ӱ	ӳ	ӵ	ӷ	ӹ	ӻ	ӽ	ӿ	ԁ	ԃ	ԅ	ԇ	ԉ	ԋ	ԍ	ԏ	ԑ	ԓ	ԕ	ԗ	ԙ	ԛ	ԝ	ԟ	ԡ	ԣ	ԥ	ԧ	ԩ	ԫ	ԭ	ԯ	ա	բ	գ	դ	ե	զ	է	ը	թ	ժ	ի	լ	խ	ծ	կ	հ	ձ	ղ	ճ	մ	յ	ն	շ	ո	չ	պ	ջ	ռ	ս	վ	տ	ր	ց	ւ	փ	ք	օ	ֆ	եւ	ⴀ	ⴁ	ⴂ	ⴃ	ⴄ	ⴅ	ⴆ	ⴇ	ⴈ	ⴉ	ⴊ	ⴋ	ⴌ	ⴍ	ⴎ	ⴏ	ⴐ	ⴑ	ⴒ	ⴓ	ⴔ	ⴕ	ⴖ	ⴗ	ⴘ	ⴙ	ⴚ	ⴛ	ⴜ	ⴝ	ⴞ	ⴟ	ⴠ	ⴡ	ⴢ	ⴣ	ⴤ	ⴥ	ⴧ	ⴭ	Ᏸ	Ᏹ	Ᏺ	Ᏻ	Ᏼ	Ᏽ	в	д	о	с	т	т	ъ	ѣ	ꙋ	ᲊ	ა	ბ	გ	დ	ე	ვ	ზ	თ	ი	კ	ლ	მ	ნ	ო	პ	ჟ	რ	ს	ტ	უ	ფ	ქ	ღ	ყ	შ	ჩ	ც	ძ	წ	ჭ	ხ	ჯ	ჰ	ჱ	ჲ	ჳ	ჴ	ჵ	ჶ	ჷ	ჸ	ჹ	ჺ	ჽ	ჾ	ჿ	ḁ	ḃ	ḅ	ḇ	ḉ	ḋ	ḍ	ḏ	ḑ	ḓ	ḕ	ḗ	ḙ	ḛ	ḝ	ḟ	ḡ	ḣ	ḥ	ḧ	ḩ	ḫ	ḭ	ḯ	ḱ	ḳ	ḵ	ḷ	ḹ	ḻ	ḽ	ḿ	ṁ	ṃ	ṅ	ṇ	ṉ	ṋ	ṍ	ṏ	ṑ	ṓ	ṕ	ṗ	ṙ	ṛ	ṝ	ṟ	ṡ	ṣ	ṥ	ṧ	ṩ	ṫ	ṭ	ṯ	ṱ	ṳ	ṵ	ṷ	ṹ	ṻ	ṽ	ṿ	ẁ	ẃ	ẅ	ẇ	ẉ	ẋ	ẍ	ẏ	ẑ	ẓ	ẕ	ẖ	ẗ	ẘ	ẙ	aʾ	ṡ	ss	ạ	ả	ấ	ầ	ẩ	ẫ	ậ	ắ	ằ	ẳ	ẵ	ặ	ẹ	ẻ	ẽ	ế	ề	ể	ễ	ệ	ỉ	ị	ọ	ỏ	ố	ồ	ổ	ỗ	ộ	ớ	ờ	ở	ỡ	ợ	ụ	ủ	ứ	ừ	ử	ữ	ự	ỳ	ỵ	ỷ	ỹ	ỻ	ỽ	ỿ	ἀ	ἁ	ἂ	ἃ	ἄ	ἅ	ἆ	ἇ	ἐ	ἑ	ἒ	ἓ	ἔ	ἕ	ἠ	ἡ	ἢ	ἣ	ἤ	ἥ	ἦ	ἧ	ἰ	ἱ	ἲ	ἳ	ἴ	ἵ	ἶ	ἷ	ὀ	ὁ	ὂ	ὃ	ὄ	ὅ	ὐ	ὒ	ὔ	ὖ	ὑ	ὓ	ὕ	ὗ	ὠ	ὡ	ὢ	ὣ	ὤ	ὥ	ὦ	ὧ	ἀι	ἁι	ἂι	ἃι	ἄι	ἅι	ἆι	ἇι	ἀι	ἁι	ἂι	ἃι	ἄι	ἅι	ἆι	ἇι	ἠι	ἡι	ἢι	ἣι	ἤι	ἥι	ἦι	ἧι	ἠι	ἡι	ἢι	ἣι	ἤι	ἥι	ἦι	ἧι	ὠι	ὡι	ὢι	ὣι	ὤι	ὥι	ὦι	ὧι	ὠι	ὡι	ὢι	ὣι	ὤι	ὥι	ὦι	ὧι	ὰι	αι	άι	ᾶ	ᾶι	ᾰ	ᾱ	ὰ	ά	αι	ι	ὴι	ηι	ήι	ῆ	ῆι	ὲ	έ	ὴ	ή	ηι	ῒ	ΐ	ῖ	ῗ	ῐ	ῑ	ὶ	ί	ῢ	ΰ	ῤ	ῦ	ῧ	ῠ	ῡ	ὺ	ύ	ῥ	ὼι	ωι	ώι	ῶ	ῶι	ὸ	ό	ὼ	ώ	ωι	ω	k	å	ⅎ	ⅰ	ⅱ	ⅲ	ⅳ	ⅴ	ⅵ	ⅶ	ⅷ	ⅸ	ⅹ	ⅺ	ⅻ	ⅼ	ⅽ	ⅾ	ⅿ	ↄ	ⓐ	ⓑ	ⓒ	ⓓ	ⓔ	ⓕ	ⓖ	ⓗ	ⓘ	ⓙ	ⓚ	ⓛ	ⓜ	ⓝ	ⓞ	ⓟ	ⓠ	ⓡ	ⓢ	ⓣ	ⓤ	ⓥ	ⓦ	ⓧ	ⓨ	ⓩ	ⰰ	ⰱ	ⰲ	ⰳ	ⰴ	ⰵ	ⰶ	ⰷ	ⰸ	ⰹ	ⰺ	ⰻ	ⰼ	ⰽ	ⰾ	ⰿ	ⱀ	ⱁ	ⱂ	ⱃ	ⱄ	ⱅ	ⱆ	ⱇ	ⱈ	ⱉ	ⱊ	ⱋ	ⱌ	ⱍ	ⱎ	ⱏ	ⱐ	ⱑ	ⱒ	ⱓ	ⱔ	ⱕ	ⱖ	ⱗ	ⱘ	ⱙ	ⱚ	ⱛ	ⱜ	ⱝ	ⱞ	ⱟ	ⱡ	ɫ	ᵽ	ɽ	ⱨ	ⱪ	ⱬ	ɑ	ɱ	ɐ	ɒ	ⱳ	ⱶ	ȿ	ɀ	ⲁ	ⲃ	ⲅ	ⲇ	ⲉ	ⲋ	ⲍ	ⲏ	ⲑ	ⲓ	ⲕ	ⲗ	ⲙ	ⲛ	ⲝ	ⲟ	ⲡ	ⲣ	ⲥ	ⲧ	ⲩ	ⲫ	ⲭ	ⲯ	ⲱ	ⲳ	ⲵ	ⲷ	ⲹ	ⲻ	ⲽ	ⲿ	ⳁ	ⳃ	ⳅ	ⳇ	ⳉ	ⳋ	ⳍ	ⳏ	ⳑ	ⳓ	ⳕ	ⳗ	ⳙ	ⳛ	ⳝ	ⳟ	ⳡ	ⳣ	ⳬ	ⳮ	ⳳ	ꙁ	ꙃ	ꙅ	ꙇ	ꙉ	ꙋ	ꙍ	ꙏ	ꙑ	ꙓ	ꙕ	ꙗ	ꙙ	ꙛ	ꙝ	ꙟ	ꙡ	ꙣ	ꙥ	ꙧ	ꙩ	ꙫ	ꙭ	ꚁ	ꚃ	ꚅ	ꚇ	ꚉ	ꚋ	ꚍ	ꚏ	ꚑ	ꚓ	ꚕ	ꚗ	ꚙ	ꚛ	ꜣ	ꜥ	ꜧ	ꜩ	ꜫ	ꜭ	ꜯ	ꜳ	ꜵ	ꜷ	ꜹ	ꜻ	ꜽ	ꜿ	ꝁ	ꝃ	ꝅ	ꝇ	ꝉ	ꝋ	ꝍ	ꝏ	ꝑ	ꝓ	ꝕ	ꝗ	ꝙ	ꝛ	ꝝ	ꝟ	ꝡ	ꝣ	ꝥ	ꝧ	ꝩ	ꝫ	ꝭ	ꝯ	ꝺ	ꝼ	ᵹ	ꝿ	ꞁ	ꞃ	ꞅ	ꞇ	ꞌ	ɥ	ꞑ	ꞓ	ꞗ	ꞙ	ꞛ	ꞝ	ꞟ	ꞡ	ꞣ	ꞥ	ꞧ	ꞩ	ɦ	ɜ	ɡ	ɬ	ɪ	ʞ	ʇ	ʝ	ꭓ	ꞵ	ꞷ	ꞹ	ꞻ	ꞽ	ꞿ	ꟁ	ꟃ	ꞔ	ʂ	ᶎ	ꟈ	ꟊ	ɤ	ꟍ	꟏	ꟑ	ꟓ	ꟕ	ꟗ	ꟙ	ꟛ	ƛ	ɷ	ɼ	ꟶ	ꭋ	ꭌ	Ꭰ	Ꭱ	Ꭲ	Ꭳ	Ꭴ	Ꭵ	Ꭶ	Ꭷ	Ꭸ	Ꭹ	Ꭺ	Ꭻ	Ꭼ	Ꭽ	Ꭾ	Ꭿ	Ꮀ	Ꮁ	Ꮂ	Ꮃ	Ꮄ	Ꮅ	Ꮆ	Ꮇ	Ꮈ	Ꮉ	Ꮊ	Ꮋ	Ꮌ	Ꮍ	Ꮎ	Ꮏ	Ꮐ	Ꮑ	Ꮒ	Ꮓ	Ꮔ	Ꮕ	Ꮖ	Ꮗ	Ꮘ	Ꮙ	Ꮚ	Ꮛ	Ꮜ	Ꮝ	Ꮞ	Ꮟ	Ꮠ	Ꮡ	Ꮢ	Ꮣ	Ꮤ	Ꮥ	Ꮦ	Ꮧ	Ꮨ	Ꮩ	Ꮪ	Ꮫ	Ꮬ	Ꮭ	Ꮮ	Ꮯ	Ꮰ	Ꮱ	Ꮲ	Ꮳ	Ꮴ	Ꮵ	Ꮶ	Ꮷ	Ꮸ	Ꮹ	Ꮺ	Ꮻ	Ꮼ	Ꮽ	Ꮾ	Ꮿ	ff	fi	fl	ffi	ffl	st	st	մն	մե	մի	վն	մխ	ａ	ｂ	ｃ	ｄ	ｅ	ｆ	ｇ	ｈ	ｉ	ｊ	ｋ	ｌ	ｍ	ｎ	ｏ	ｐ	ｑ	ｒ	ｓ	ｔ	ｕ	ｖ	ｗ	ｘ	ｙ	ｚ	𐐨	𐐩	𐐪	𐐫	𐐬	𐐭	𐐮	𐐯	𐐰	𐐱	𐐲	𐐳	𐐴	𐐵	𐐶	𐐷	𐐸	𐐹	𐐺	𐐻	𐐼	𐐽	𐐾	𐐿	𐑀	𐑁	𐑂	𐑃	𐑄	𐑅	𐑆	𐑇	𐑈	𐑉	𐑊	𐑋	𐑌	𐑍	𐑎	𐑏	𐓘	𐓙	𐓚	𐓛	𐓜	𐓝	𐓞	𐓟	𐓠	𐓡	𐓢	𐓣	𐓤	𐓥	𐓦	𐓧	𐓨	𐓩	𐓪	𐓫	𐓬	𐓭	𐓮	𐓯	𐓰	𐓱	𐓲	𐓳	𐓴	𐓵	𐓶	𐓷	𐓸	𐓹	𐓺	𐓻	𐖗	𐖘	𐖙	𐖚	𐖛	𐖜	𐖝	𐖞	𐖟	𐖠	𐖡	𐖣	𐖤	𐖥	𐖦	𐖧	𐖨	𐖩	𐖪	𐖫	𐖬	𐖭	𐖮	𐖯	𐖰	𐖱	𐖳	𐖴	𐖵	𐖶	𐖷	𐖸	𐖹	𐖻	𐖼	𐳀	𐳁	𐳂	𐳃	𐳄	𐳅	𐳆	𐳇	𐳈	𐳉	𐳊	𐳋	𐳌	𐳍	𐳎	𐳏	𐳐	𐳑	𐳒	𐳓	𐳔	𐳕	𐳖	𐳗	𐳘	𐳙	𐳚	𐳛	𐳜	𐳝	𐳞	𐳟	𐳠	𐳡	𐳢	𐳣	𐳤	𐳥	𐳦	𐳧	𐳨	𐳩	𐳪	𐳫	𐳬	𐳭	𐳮	𐳯	𐳰	𐳱	𐳲	𐵰	𐵱	𐵲	𐵳	𐵴	𐵵	𐵶	𐵷	𐵸	𐵹	𐵺	𐵻	𐵼	𐵽	𐵾	𐵿	𐶀	𐶁	𐶂	𐶃	𐶄	𐶅	𑣀	𑣁	𑣂	𑣃	𑣄	𑣅	𑣆	𑣇	𑣈	𑣉	𑣊	𑣋	𑣌	𑣍	𑣎	𑣏	𑣐	𑣑	𑣒	𑣓	𑣔	𑣕	𑣖	𑣗	𑣘	𑣙	𑣚	𑣛	𑣜	𑣝	𑣞	𑣟	𖹠	𖹡	𖹢	𖹣	𖹤	𖹥	𖹦	𖹧	𖹨	𖹩	𖹪	𖹫	𖹬	𖹭	𖹮	𖹯	𖹰	𖹱	𖹲	𖹳	𖹴	𖹵	𖹶	𖹷	𖹸	𖹹	𖹺	𖹻	𖹼	𖹽	𖹾	𖹿	𖺻	𖺼	𖺽	𖺾	𖺿	𖻀	𖻁	𖻂	𖻃	𖻄	𖻅	𖻆	𖻇	𖻈	𖻉	𖻊	𖻋	𖻌	𖻍	𖻎	𖻏	𖻐	𖻑	𖻒	𖻓	𝽁	𝽉	𝽋	𝽎	𝽒	𝽩	𝽫	𝽭	𝽯	𝽳	𝽵	𝽷	𝽹	𝽻	𝽽	𝽿	ss	𞤢	𞤣	𞤤	𞤥	𞤦	𞤧	𞤨	𞤩	𞤪	𞤫	𞤬	𞤭	𞤮	𞤯	𞤰	𞤱	𞤲	𞤳	𞤴	𞤵	𞤶	𞤷	𞤸	𞤹	𞤺	𞤻	𞤼	𞤽	𞤾	𞤿	𞥀	𞥁	𞥂	𞥃`);
const s = /\P{ASCII}/u;
function c(t) {
	if (e(t), !s.test(t)) return t.toLowerCase();
	let n = ``;
	for (let e of t) n += a.get(e.codePointAt(0)) ?? e;
	return n;
}
// ../../node_modules/.pnpm/@jimp+pngjs@2.3.1/node_modules/@jimp/pngjs/dist/esm/buffer.js
/** Wraps bytes in a Buffer without copying them */
function toBuffer(data) {
	return Buffer$1.isBuffer(data) ? data : Buffer$1.from(data.buffer, data.byteOffset, data.byteLength);
}
function toUint8Array(data) {
	return data instanceof Uint8Array ? data : new Uint8Array(data);
}
// ../../node_modules/.pnpm/@jimp+pngjs@2.3.1/node_modules/@jimp/pngjs/dist/esm/constants.js
const PNG_SIGNATURE = new Uint8Array([
	137,
	80,
	78,
	71,
	13,
	10,
	26,
	10
]);
/**
* How a PNG stores its pixels. The value is a sum of 1 (palette), 2 (colour)
* and 4 (alpha channel).
*/
var ColorType;
(function(ColorType) {
	ColorType[ColorType["GRAYSCALE"] = 0] = "GRAYSCALE";
	ColorType[ColorType["COLOR"] = 2] = "COLOR";
	ColorType[ColorType["PALETTE"] = 3] = "PALETTE";
	ColorType[ColorType["GRAYSCALE_ALPHA"] = 4] = "GRAYSCALE_ALPHA";
	ColorType[ColorType["COLOR_ALPHA"] = 6] = "COLOR_ALPHA";
})(ColorType || (ColorType = {}));
/** How each scanline is transformed before compression */
var FilterType;
(function(FilterType) {
	/** Try every filter on each line and keep the one that looks smallest */
	FilterType[FilterType["AUTO"] = -1] = "AUTO";
	/** The line is stored as is */
	FilterType[FilterType["NONE"] = 0] = "NONE";
	/** Each byte minus the one a pixel to its left */
	FilterType[FilterType["SUB"] = 1] = "SUB";
	/** Each byte minus the one above it */
	FilterType[FilterType["UP"] = 2] = "UP";
	/** Each byte minus the average of the ones to its left and above */
	FilterType[FilterType["AVERAGE"] = 3] = "AVERAGE";
	/** Each byte minus whichever of left, above or above-left predicts it best */
	FilterType[FilterType["PAETH"] = 4] = "PAETH";
})(FilterType || (FilterType = {}));
/** The bit depths each colour type allows */
const ALLOWED_BIT_DEPTHS = {
	[ColorType.GRAYSCALE]: [
		1,
		2,
		4,
		8,
		16
	],
	[ColorType.COLOR]: [8, 16],
	[ColorType.PALETTE]: [
		1,
		2,
		4,
		8
	],
	[ColorType.GRAYSCALE_ALPHA]: [8, 16],
	[ColorType.COLOR_ALPHA]: [8, 16]
};
/** Samples (channels) per pixel of each colour type */
const CHANNELS = {
	[ColorType.GRAYSCALE]: 1,
	[ColorType.COLOR]: 3,
	[ColorType.PALETTE]: 1,
	[ColorType.GRAYSCALE_ALPHA]: 2,
	[ColorType.COLOR_ALPHA]: 4
};
/** gAMA stores the gamma times 100000 */
const GAMMA_DIVISION = 1e5;
function isColorType(value) {
	return value in CHANNELS;
}
// ../../node_modules/.pnpm/@jimp+pngjs@2.3.1/node_modules/@jimp/pngjs/dist/esm/filter.js
/**
* Reverses the filters of `height` lines in place. Each line is a filter type
* byte followed by `lineBytes` bytes, starting at `offset`.
*
* @param stride Bytes per complete pixel, at least 1
*/
function unfilter(data, offset, lineBytes, height, stride) {
	let previous = -1;
	for (let y = 0; y < height; y++) {
		const filter = data[offset];
		const start = offset + 1;
		const end = start + lineBytes;
		switch (filter) {
			case 0: break;
			case 1:
				for (let i = start + stride; i < end; i++) data[i] = data[i] + data[i - stride];
				break;
			case 2:
				if (previous >= 0) for (let i = start, up = previous; i < end; i++, up++) data[i] = data[i] + data[up];
				break;
			case 3:
				if (previous < 0) for (let i = start + stride; i < end; i++) data[i] = data[i] + (data[i - stride] >> 1);
				else {
					const firstEnd = Math.min(start + stride, end);
					let i = start;
					let up = previous;
					for (; i < firstEnd; i++, up++) data[i] = data[i] + (data[up] >> 1);
					for (; i < end; i++, up++) data[i] = data[i] + (data[i - stride] + data[up] >> 1);
				}
				break;
			case 4:
				if (previous < 0) for (let i = start + stride; i < end; i++) data[i] = data[i] + data[i - stride];
				else {
					const firstEnd = Math.min(start + stride, end);
					let i = start;
					let up = previous;
					for (; i < firstEnd; i++, up++) data[i] = data[i] + data[up];
					for (; i < end; i++, up++) {
						const left = data[i - stride];
						const above = data[up];
						const upLeft = data[up - stride];
						const p = left + above - upLeft;
						const pLeft = p > left ? p - left : left - p;
						const pAbove = p > above ? p - above : above - p;
						const pUpLeft = p > upLeft ? p - upLeft : upLeft - p;
						data[i] = data[i] + (pLeft <= pAbove && pLeft <= pUpLeft ? left : pAbove <= pUpLeft ? above : upLeft);
					}
				}
				break;
			default: throw new Error(`Invalid filter type ${filter}`);
		}
		previous = start;
		offset = end;
	}
}
// ../../node_modules/.pnpm/@jimp+pngjs@2.3.1/node_modules/@jimp/pngjs/dist/esm/interlace.js
const ADAM7 = [
	{
		x: 0,
		y: 0,
		xStep: 8,
		yStep: 8
	},
	{
		x: 4,
		y: 0,
		xStep: 8,
		yStep: 8
	},
	{
		x: 0,
		y: 4,
		xStep: 4,
		yStep: 8
	},
	{
		x: 2,
		y: 0,
		xStep: 4,
		yStep: 4
	},
	{
		x: 0,
		y: 2,
		xStep: 2,
		yStep: 4
	},
	{
		x: 1,
		y: 0,
		xStep: 2,
		yStep: 2
	},
	{
		x: 0,
		y: 1,
		xStep: 1,
		yStep: 2
	}
];
/** The passes with pixels in them */
function getPasses(width, height, interlace) {
	if (!interlace) return [{
		width,
		height,
		x: 0,
		y: 0,
		xStep: 1,
		yStep: 1
	}];
	const passes = [];
	for (const pass of ADAM7) {
		const passWidth = Math.ceil((width - pass.x) / pass.xStep);
		const passHeight = Math.ceil((height - pass.y) / pass.yStep);
		if (passWidth > 0 && passHeight > 0) passes.push({
			...pass,
			width: passWidth,
			height: passHeight
		});
	}
	return passes;
}
/** Bytes in a line of `width` pixels, without the filter byte */
function getLineBytes(header, width) {
	return Math.ceil(width * CHANNELS[header.colorType] * header.depth / 8);
}
/** Bytes per complete pixel, at least 1, which filters compare against */
function getFilterStride(header) {
	return Math.max(1, CHANNELS[header.colorType] * header.depth >> 3);
}
/** The size of the uncompressed image data, with a filter byte per line */
function getImageDataSize(header) {
	let size = 0;
	for (const pass of getPasses(header.width, header.height, header.interlace)) size += (getLineBytes(header, pass.width) + 1) * pass.height;
	return size;
}
// ../../node_modules/.pnpm/@jimp+pngjs@2.3.1/node_modules/@jimp/pngjs/dist/esm/crc.js
let table;
function getTable() {
	if (!table) {
		table = /* @__PURE__ */ new Uint32Array(256);
		for (let i = 0; i < 256; i++) {
			let crc = i;
			for (let j = 0; j < 8; j++) crc = crc & 1 ? 0xedb88320 ^ crc >>> 1 : crc >>> 1;
			table[i] = crc;
		}
	}
	return table;
}
/** CRC-32 as PNG uses it, continuing from `crc` if given */
function crc32Js(data, crc = 0) {
	const t = getTable();
	let c = ~crc;
	for (let i = 0; i < data.length; i++) c = t[(c ^ data[i]) & 255] ^ c >>> 8;
	return ~c >>> 0;
}
// ../../node_modules/.pnpm/pako@1.0.11/node_modules/pako/lib/utils/common.js
var require_common = /* @__PURE__ */ __commonJSMin(((exports) => {
	var TYPED_OK = typeof Uint8Array !== "undefined" && typeof Uint16Array !== "undefined" && typeof Int32Array !== "undefined";
	function _has(obj, key) {
		return Object.prototype.hasOwnProperty.call(obj, key);
	}
	exports.assign = function(obj) {
		var sources = Array.prototype.slice.call(arguments, 1);
		while (sources.length) {
			var source = sources.shift();
			if (!source) continue;
			if (typeof source !== "object") throw new TypeError(source + "must be non-object");
			for (var p in source) if (_has(source, p)) obj[p] = source[p];
		}
		return obj;
	};
	exports.shrinkBuf = function(buf, size) {
		if (buf.length === size) return buf;
		if (buf.subarray) return buf.subarray(0, size);
		buf.length = size;
		return buf;
	};
	var fnTyped = {
		arraySet: function(dest, src, src_offs, len, dest_offs) {
			if (src.subarray && dest.subarray) {
				dest.set(src.subarray(src_offs, src_offs + len), dest_offs);
				return;
			}
			for (var i = 0; i < len; i++) dest[dest_offs + i] = src[src_offs + i];
		},
		flattenChunks: function(chunks) {
			var i, l, len = 0, pos, chunk, result;
			for (i = 0, l = chunks.length; i < l; i++) len += chunks[i].length;
			result = new Uint8Array(len);
			pos = 0;
			for (i = 0, l = chunks.length; i < l; i++) {
				chunk = chunks[i];
				result.set(chunk, pos);
				pos += chunk.length;
			}
			return result;
		}
	};
	var fnUntyped = {
		arraySet: function(dest, src, src_offs, len, dest_offs) {
			for (var i = 0; i < len; i++) dest[dest_offs + i] = src[src_offs + i];
		},
		flattenChunks: function(chunks) {
			return [].concat.apply([], chunks);
		}
	};
	exports.setTyped = function(on) {
		if (on) {
			exports.Buf8 = Uint8Array;
			exports.Buf16 = Uint16Array;
			exports.Buf32 = Int32Array;
			exports.assign(exports, fnTyped);
		} else {
			exports.Buf8 = Array;
			exports.Buf16 = Array;
			exports.Buf32 = Array;
			exports.assign(exports, fnUntyped);
		}
	};
	exports.setTyped(TYPED_OK);
}));
// ../../node_modules/.pnpm/pako@1.0.11/node_modules/pako/lib/zlib/adler32.js
var require_adler32 = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function adler32(adler, buf, len, pos) {
		var s1 = adler & 65535 | 0, s2 = adler >>> 16 & 65535 | 0, n = 0;
		while (len !== 0) {
			n = len > 2e3 ? 2e3 : len;
			len -= n;
			do {
				s1 = s1 + buf[pos++] | 0;
				s2 = s2 + s1 | 0;
			} while (--n);
			s1 %= 65521;
			s2 %= 65521;
		}
		return s1 | s2 << 16 | 0;
	}
	module.exports = adler32;
}));
// ../../node_modules/.pnpm/pako@1.0.11/node_modules/pako/lib/zlib/crc32.js
var require_crc32 = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function makeTable() {
		var c, table = [];
		for (var n = 0; n < 256; n++) {
			c = n;
			for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ c >>> 1 : c >>> 1;
			table[n] = c;
		}
		return table;
	}
	var crcTable = makeTable();
	function crc32(crc, buf, len, pos) {
		var t = crcTable, end = pos + len;
		crc ^= -1;
		for (var i = pos; i < end; i++) crc = crc >>> 8 ^ t[(crc ^ buf[i]) & 255];
		return crc ^ -1;
	}
	module.exports = crc32;
}));
// ../../node_modules/.pnpm/pako@1.0.11/node_modules/pako/lib/zlib/inffast.js
var require_inffast = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var BAD = 30;
	var TYPE = 12;
	module.exports = function inflate_fast(strm, start) {
		var state;
		var _in;
		var last;
		var _out;
		var beg;
		var end;
		var dmax;
		var wsize;
		var whave;
		var wnext;
		var s_window;
		var hold;
		var bits;
		var lcode;
		var dcode;
		var lmask;
		var dmask;
		var here;
		var op;
		var len;
		var dist;
		var from;
		var from_source;
		var input, output;
		state = strm.state;
		_in = strm.next_in;
		input = strm.input;
		last = _in + (strm.avail_in - 5);
		_out = strm.next_out;
		output = strm.output;
		beg = _out - (start - strm.avail_out);
		end = _out + (strm.avail_out - 257);
		dmax = state.dmax;
		wsize = state.wsize;
		whave = state.whave;
		wnext = state.wnext;
		s_window = state.window;
		hold = state.hold;
		bits = state.bits;
		lcode = state.lencode;
		dcode = state.distcode;
		lmask = (1 << state.lenbits) - 1;
		dmask = (1 << state.distbits) - 1;
		top: do {
			if (bits < 15) {
				hold += input[_in++] << bits;
				bits += 8;
				hold += input[_in++] << bits;
				bits += 8;
			}
			here = lcode[hold & lmask];
			dolen: for (;;) {
				op = here >>> 24;
				hold >>>= op;
				bits -= op;
				op = here >>> 16 & 255;
				if (op === 0) output[_out++] = here & 65535;
				else if (op & 16) {
					len = here & 65535;
					op &= 15;
					if (op) {
						if (bits < op) {
							hold += input[_in++] << bits;
							bits += 8;
						}
						len += hold & (1 << op) - 1;
						hold >>>= op;
						bits -= op;
					}
					if (bits < 15) {
						hold += input[_in++] << bits;
						bits += 8;
						hold += input[_in++] << bits;
						bits += 8;
					}
					here = dcode[hold & dmask];
					dodist: for (;;) {
						op = here >>> 24;
						hold >>>= op;
						bits -= op;
						op = here >>> 16 & 255;
						if (op & 16) {
							dist = here & 65535;
							op &= 15;
							if (bits < op) {
								hold += input[_in++] << bits;
								bits += 8;
								if (bits < op) {
									hold += input[_in++] << bits;
									bits += 8;
								}
							}
							dist += hold & (1 << op) - 1;
							if (dist > dmax) {
								strm.msg = "invalid distance too far back";
								state.mode = BAD;
								break top;
							}
							hold >>>= op;
							bits -= op;
							op = _out - beg;
							if (dist > op) {
								op = dist - op;
								if (op > whave) {
									if (state.sane) {
										strm.msg = "invalid distance too far back";
										state.mode = BAD;
										break top;
									}
								}
								from = 0;
								from_source = s_window;
								if (wnext === 0) {
									from += wsize - op;
									if (op < len) {
										len -= op;
										do
											output[_out++] = s_window[from++];
										while (--op);
										from = _out - dist;
										from_source = output;
									}
								} else if (wnext < op) {
									from += wsize + wnext - op;
									op -= wnext;
									if (op < len) {
										len -= op;
										do
											output[_out++] = s_window[from++];
										while (--op);
										from = 0;
										if (wnext < len) {
											op = wnext;
											len -= op;
											do
												output[_out++] = s_window[from++];
											while (--op);
											from = _out - dist;
											from_source = output;
										}
									}
								} else {
									from += wnext - op;
									if (op < len) {
										len -= op;
										do
											output[_out++] = s_window[from++];
										while (--op);
										from = _out - dist;
										from_source = output;
									}
								}
								while (len > 2) {
									output[_out++] = from_source[from++];
									output[_out++] = from_source[from++];
									output[_out++] = from_source[from++];
									len -= 3;
								}
								if (len) {
									output[_out++] = from_source[from++];
									if (len > 1) output[_out++] = from_source[from++];
								}
							} else {
								from = _out - dist;
								do {
									output[_out++] = output[from++];
									output[_out++] = output[from++];
									output[_out++] = output[from++];
									len -= 3;
								} while (len > 2);
								if (len) {
									output[_out++] = output[from++];
									if (len > 1) output[_out++] = output[from++];
								}
							}
						} else if ((op & 64) === 0) {
							here = dcode[(here & 65535) + (hold & (1 << op) - 1)];
							continue dodist;
						} else {
							strm.msg = "invalid distance code";
							state.mode = BAD;
							break top;
						}
						break;
					}
				} else if ((op & 64) === 0) {
					here = lcode[(here & 65535) + (hold & (1 << op) - 1)];
					continue dolen;
				} else if (op & 32) {
					state.mode = TYPE;
					break top;
				} else {
					strm.msg = "invalid literal/length code";
					state.mode = BAD;
					break top;
				}
				break;
			}
		} while (_in < last && _out < end);
		len = bits >> 3;
		_in -= len;
		bits -= len << 3;
		hold &= (1 << bits) - 1;
		strm.next_in = _in;
		strm.next_out = _out;
		strm.avail_in = _in < last ? 5 + (last - _in) : 5 - (_in - last);
		strm.avail_out = _out < end ? 257 + (end - _out) : 257 - (_out - end);
		state.hold = hold;
		state.bits = bits;
	};
}));
// ../../node_modules/.pnpm/pako@1.0.11/node_modules/pako/lib/zlib/inftrees.js
var require_inftrees = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var utils = require_common();
	var MAXBITS = 15;
	var ENOUGH_LENS = 852;
	var ENOUGH_DISTS = 592;
	var CODES = 0;
	var LENS = 1;
	var DISTS = 2;
	var lbase = [
		3,
		4,
		5,
		6,
		7,
		8,
		9,
		10,
		11,
		13,
		15,
		17,
		19,
		23,
		27,
		31,
		35,
		43,
		51,
		59,
		67,
		83,
		99,
		115,
		131,
		163,
		195,
		227,
		258,
		0,
		0
	];
	var lext = [
		16,
		16,
		16,
		16,
		16,
		16,
		16,
		16,
		17,
		17,
		17,
		17,
		18,
		18,
		18,
		18,
		19,
		19,
		19,
		19,
		20,
		20,
		20,
		20,
		21,
		21,
		21,
		21,
		16,
		72,
		78
	];
	var dbase = [
		1,
		2,
		3,
		4,
		5,
		7,
		9,
		13,
		17,
		25,
		33,
		49,
		65,
		97,
		129,
		193,
		257,
		385,
		513,
		769,
		1025,
		1537,
		2049,
		3073,
		4097,
		6145,
		8193,
		12289,
		16385,
		24577,
		0,
		0
	];
	var dext = [
		16,
		16,
		16,
		16,
		17,
		17,
		18,
		18,
		19,
		19,
		20,
		20,
		21,
		21,
		22,
		22,
		23,
		23,
		24,
		24,
		25,
		25,
		26,
		26,
		27,
		27,
		28,
		28,
		29,
		29,
		64,
		64
	];
	module.exports = function inflate_table(type, lens, lens_index, codes, table, table_index, work, opts) {
		var bits = opts.bits;
		var len = 0;
		var sym = 0;
		var min = 0, max = 0;
		var root = 0;
		var curr = 0;
		var drop = 0;
		var left = 0;
		var used = 0;
		var huff = 0;
		var incr;
		var fill;
		var low;
		var mask;
		var next;
		var base = null;
		var base_index = 0;
		var end;
		var count = new utils.Buf16(MAXBITS + 1);
		var offs = new utils.Buf16(MAXBITS + 1);
		var extra = null;
		var extra_index = 0;
		var here_bits, here_op, here_val;
		for (len = 0; len <= MAXBITS; len++) count[len] = 0;
		for (sym = 0; sym < codes; sym++) count[lens[lens_index + sym]]++;
		root = bits;
		for (max = MAXBITS; max >= 1; max--) if (count[max] !== 0) break;
		if (root > max) root = max;
		if (max === 0) {
			table[table_index++] = 20971520;
			table[table_index++] = 20971520;
			opts.bits = 1;
			return 0;
		}
		for (min = 1; min < max; min++) if (count[min] !== 0) break;
		if (root < min) root = min;
		left = 1;
		for (len = 1; len <= MAXBITS; len++) {
			left <<= 1;
			left -= count[len];
			if (left < 0) return -1;
		}
		if (left > 0 && (type === CODES || max !== 1)) return -1;
		offs[1] = 0;
		for (len = 1; len < MAXBITS; len++) offs[len + 1] = offs[len] + count[len];
		for (sym = 0; sym < codes; sym++) if (lens[lens_index + sym] !== 0) work[offs[lens[lens_index + sym]]++] = sym;
		if (type === CODES) {
			base = extra = work;
			end = 19;
		} else if (type === LENS) {
			base = lbase;
			base_index -= 257;
			extra = lext;
			extra_index -= 257;
			end = 256;
		} else {
			base = dbase;
			extra = dext;
			end = -1;
		}
		huff = 0;
		sym = 0;
		len = min;
		next = table_index;
		curr = root;
		drop = 0;
		low = -1;
		used = 1 << root;
		mask = used - 1;
		if (type === LENS && used > ENOUGH_LENS || type === DISTS && used > ENOUGH_DISTS) return 1;
		for (;;) {
			here_bits = len - drop;
			if (work[sym] < end) {
				here_op = 0;
				here_val = work[sym];
			} else if (work[sym] > end) {
				here_op = extra[extra_index + work[sym]];
				here_val = base[base_index + work[sym]];
			} else {
				here_op = 96;
				here_val = 0;
			}
			incr = 1 << len - drop;
			fill = 1 << curr;
			min = fill;
			do {
				fill -= incr;
				table[next + (huff >> drop) + fill] = here_bits << 24 | here_op << 16 | here_val | 0;
			} while (fill !== 0);
			incr = 1 << len - 1;
			while (huff & incr) incr >>= 1;
			if (incr !== 0) {
				huff &= incr - 1;
				huff += incr;
			} else huff = 0;
			sym++;
			if (--count[len] === 0) {
				if (len === max) break;
				len = lens[lens_index + work[sym]];
			}
			if (len > root && (huff & mask) !== low) {
				if (drop === 0) drop = root;
				next += min;
				curr = len - drop;
				left = 1 << curr;
				while (curr + drop < max) {
					left -= count[curr + drop];
					if (left <= 0) break;
					curr++;
					left <<= 1;
				}
				used += 1 << curr;
				if (type === LENS && used > ENOUGH_LENS || type === DISTS && used > ENOUGH_DISTS) return 1;
				low = huff & mask;
				table[low] = root << 24 | curr << 16 | next - table_index | 0;
			}
		}
		if (huff !== 0) table[next + huff] = len - drop << 24 | 4194304;
		opts.bits = root;
		return 0;
	};
}));
// ../../node_modules/.pnpm/pako@1.0.11/node_modules/pako/lib/zlib/inflate.js
var require_inflate = /* @__PURE__ */ __commonJSMin(((exports) => {
	var utils = require_common();
	var adler32 = require_adler32();
	var crc32 = require_crc32();
	var inflate_fast = require_inffast();
	var inflate_table = require_inftrees();
	var CODES = 0;
	var LENS = 1;
	var DISTS = 2;
	var Z_FINISH = 4;
	var Z_BLOCK = 5;
	var Z_TREES = 6;
	var Z_OK = 0;
	var Z_STREAM_END = 1;
	var Z_NEED_DICT = 2;
	var Z_STREAM_ERROR = -2;
	var Z_DATA_ERROR = -3;
	var Z_MEM_ERROR = -4;
	var Z_BUF_ERROR = -5;
	var Z_DEFLATED = 8;
	var HEAD = 1;
	var FLAGS = 2;
	var TIME = 3;
	var OS = 4;
	var EXLEN = 5;
	var EXTRA = 6;
	var NAME = 7;
	var COMMENT = 8;
	var HCRC = 9;
	var DICTID = 10;
	var DICT = 11;
	var TYPE = 12;
	var TYPEDO = 13;
	var STORED = 14;
	var COPY_ = 15;
	var COPY = 16;
	var TABLE = 17;
	var LENLENS = 18;
	var CODELENS = 19;
	var LEN_ = 20;
	var LEN = 21;
	var LENEXT = 22;
	var DIST = 23;
	var DISTEXT = 24;
	var MATCH = 25;
	var LIT = 26;
	var CHECK = 27;
	var LENGTH = 28;
	var DONE = 29;
	var BAD = 30;
	var MEM = 31;
	var SYNC = 32;
	var ENOUGH_LENS = 852;
	var ENOUGH_DISTS = 592;
	function zswap32(q) {
		return (q >>> 24 & 255) + (q >>> 8 & 65280) + ((q & 65280) << 8) + ((q & 255) << 24);
	}
	function InflateState() {
		this.mode = 0;
		this.last = false;
		this.wrap = 0;
		this.havedict = false;
		this.flags = 0;
		this.dmax = 0;
		this.check = 0;
		this.total = 0;
		this.head = null;
		this.wbits = 0;
		this.wsize = 0;
		this.whave = 0;
		this.wnext = 0;
		this.window = null;
		this.hold = 0;
		this.bits = 0;
		this.length = 0;
		this.offset = 0;
		this.extra = 0;
		this.lencode = null;
		this.distcode = null;
		this.lenbits = 0;
		this.distbits = 0;
		this.ncode = 0;
		this.nlen = 0;
		this.ndist = 0;
		this.have = 0;
		this.next = null;
		this.lens = new utils.Buf16(320);
		this.work = new utils.Buf16(288);
		this.lendyn = null;
		this.distdyn = null;
		this.sane = 0;
		this.back = 0;
		this.was = 0;
	}
	function inflateResetKeep(strm) {
		var state;
		if (!strm || !strm.state) return Z_STREAM_ERROR;
		state = strm.state;
		strm.total_in = strm.total_out = state.total = 0;
		strm.msg = "";
		if (state.wrap) strm.adler = state.wrap & 1;
		state.mode = HEAD;
		state.last = 0;
		state.havedict = 0;
		state.dmax = 32768;
		state.head = null;
		state.hold = 0;
		state.bits = 0;
		state.lencode = state.lendyn = new utils.Buf32(ENOUGH_LENS);
		state.distcode = state.distdyn = new utils.Buf32(ENOUGH_DISTS);
		state.sane = 1;
		state.back = -1;
		return Z_OK;
	}
	function inflateReset(strm) {
		var state;
		if (!strm || !strm.state) return Z_STREAM_ERROR;
		state = strm.state;
		state.wsize = 0;
		state.whave = 0;
		state.wnext = 0;
		return inflateResetKeep(strm);
	}
	function inflateReset2(strm, windowBits) {
		var wrap;
		var state;
		if (!strm || !strm.state) return Z_STREAM_ERROR;
		state = strm.state;
		if (windowBits < 0) {
			wrap = 0;
			windowBits = -windowBits;
		} else {
			wrap = (windowBits >> 4) + 1;
			if (windowBits < 48) windowBits &= 15;
		}
		if (windowBits && (windowBits < 8 || windowBits > 15)) return Z_STREAM_ERROR;
		if (state.window !== null && state.wbits !== windowBits) state.window = null;
		state.wrap = wrap;
		state.wbits = windowBits;
		return inflateReset(strm);
	}
	function inflateInit2(strm, windowBits) {
		var ret;
		var state;
		if (!strm) return Z_STREAM_ERROR;
		state = new InflateState();
		strm.state = state;
		state.window = null;
		ret = inflateReset2(strm, windowBits);
		if (ret !== Z_OK) strm.state = null;
		return ret;
	}
	var virgin = true;
	var lenfix;
	var distfix;
	function fixedtables(state) {
		if (virgin) {
			var sym;
			lenfix = new utils.Buf32(512);
			distfix = new utils.Buf32(32);
			sym = 0;
			while (sym < 144) state.lens[sym++] = 8;
			while (sym < 256) state.lens[sym++] = 9;
			while (sym < 280) state.lens[sym++] = 7;
			while (sym < 288) state.lens[sym++] = 8;
			inflate_table(LENS, state.lens, 0, 288, lenfix, 0, state.work, { bits: 9 });
			sym = 0;
			while (sym < 32) state.lens[sym++] = 5;
			inflate_table(DISTS, state.lens, 0, 32, distfix, 0, state.work, { bits: 5 });
			virgin = false;
		}
		state.lencode = lenfix;
		state.lenbits = 9;
		state.distcode = distfix;
		state.distbits = 5;
	}
	function updatewindow(strm, src, end, copy) {
		var dist;
		var state = strm.state;
		if (state.window === null) {
			state.wsize = 1 << state.wbits;
			state.wnext = 0;
			state.whave = 0;
			state.window = new utils.Buf8(state.wsize);
		}
		if (copy >= state.wsize) {
			utils.arraySet(state.window, src, end - state.wsize, state.wsize, 0);
			state.wnext = 0;
			state.whave = state.wsize;
		} else {
			dist = state.wsize - state.wnext;
			if (dist > copy) dist = copy;
			utils.arraySet(state.window, src, end - copy, dist, state.wnext);
			copy -= dist;
			if (copy) {
				utils.arraySet(state.window, src, end - copy, copy, 0);
				state.wnext = copy;
				state.whave = state.wsize;
			} else {
				state.wnext += dist;
				if (state.wnext === state.wsize) state.wnext = 0;
				if (state.whave < state.wsize) state.whave += dist;
			}
		}
		return 0;
	}
	function inflate(strm, flush) {
		var state;
		var input, output;
		var next;
		var put;
		var have, left;
		var hold;
		var bits;
		var _in, _out;
		var copy;
		var from;
		var from_source;
		var here = 0;
		var here_bits, here_op, here_val;
		var last_bits, last_op, last_val;
		var len;
		var ret;
		var hbuf = new utils.Buf8(4);
		var opts;
		var n;
		var order = [
			16,
			17,
			18,
			0,
			8,
			7,
			9,
			6,
			10,
			5,
			11,
			4,
			12,
			3,
			13,
			2,
			14,
			1,
			15
		];
		if (!strm || !strm.state || !strm.output || !strm.input && strm.avail_in !== 0) return Z_STREAM_ERROR;
		state = strm.state;
		if (state.mode === TYPE) state.mode = TYPEDO;
		put = strm.next_out;
		output = strm.output;
		left = strm.avail_out;
		next = strm.next_in;
		input = strm.input;
		have = strm.avail_in;
		hold = state.hold;
		bits = state.bits;
		_in = have;
		_out = left;
		ret = Z_OK;
		inf_leave: for (;;) switch (state.mode) {
			case HEAD:
				if (state.wrap === 0) {
					state.mode = TYPEDO;
					break;
				}
				while (bits < 16) {
					if (have === 0) break inf_leave;
					have--;
					hold += input[next++] << bits;
					bits += 8;
				}
				if (state.wrap & 2 && hold === 35615) {
					state.check = 0;
					hbuf[0] = hold & 255;
					hbuf[1] = hold >>> 8 & 255;
					state.check = crc32(state.check, hbuf, 2, 0);
					hold = 0;
					bits = 0;
					state.mode = FLAGS;
					break;
				}
				state.flags = 0;
				if (state.head) state.head.done = false;
				if (!(state.wrap & 1) || (((hold & 255) << 8) + (hold >> 8)) % 31) {
					strm.msg = "incorrect header check";
					state.mode = BAD;
					break;
				}
				if ((hold & 15) !== Z_DEFLATED) {
					strm.msg = "unknown compression method";
					state.mode = BAD;
					break;
				}
				hold >>>= 4;
				bits -= 4;
				len = (hold & 15) + 8;
				if (state.wbits === 0) state.wbits = len;
				else if (len > state.wbits) {
					strm.msg = "invalid window size";
					state.mode = BAD;
					break;
				}
				state.dmax = 1 << len;
				strm.adler = state.check = 1;
				state.mode = hold & 512 ? DICTID : TYPE;
				hold = 0;
				bits = 0;
				break;
			case FLAGS:
				while (bits < 16) {
					if (have === 0) break inf_leave;
					have--;
					hold += input[next++] << bits;
					bits += 8;
				}
				state.flags = hold;
				if ((state.flags & 255) !== Z_DEFLATED) {
					strm.msg = "unknown compression method";
					state.mode = BAD;
					break;
				}
				if (state.flags & 57344) {
					strm.msg = "unknown header flags set";
					state.mode = BAD;
					break;
				}
				if (state.head) state.head.text = hold >> 8 & 1;
				if (state.flags & 512) {
					hbuf[0] = hold & 255;
					hbuf[1] = hold >>> 8 & 255;
					state.check = crc32(state.check, hbuf, 2, 0);
				}
				hold = 0;
				bits = 0;
				state.mode = TIME;
			case TIME:
				while (bits < 32) {
					if (have === 0) break inf_leave;
					have--;
					hold += input[next++] << bits;
					bits += 8;
				}
				if (state.head) state.head.time = hold;
				if (state.flags & 512) {
					hbuf[0] = hold & 255;
					hbuf[1] = hold >>> 8 & 255;
					hbuf[2] = hold >>> 16 & 255;
					hbuf[3] = hold >>> 24 & 255;
					state.check = crc32(state.check, hbuf, 4, 0);
				}
				hold = 0;
				bits = 0;
				state.mode = OS;
			case OS:
				while (bits < 16) {
					if (have === 0) break inf_leave;
					have--;
					hold += input[next++] << bits;
					bits += 8;
				}
				if (state.head) {
					state.head.xflags = hold & 255;
					state.head.os = hold >> 8;
				}
				if (state.flags & 512) {
					hbuf[0] = hold & 255;
					hbuf[1] = hold >>> 8 & 255;
					state.check = crc32(state.check, hbuf, 2, 0);
				}
				hold = 0;
				bits = 0;
				state.mode = EXLEN;
			case EXLEN:
				if (state.flags & 1024) {
					while (bits < 16) {
						if (have === 0) break inf_leave;
						have--;
						hold += input[next++] << bits;
						bits += 8;
					}
					state.length = hold;
					if (state.head) state.head.extra_len = hold;
					if (state.flags & 512) {
						hbuf[0] = hold & 255;
						hbuf[1] = hold >>> 8 & 255;
						state.check = crc32(state.check, hbuf, 2, 0);
					}
					hold = 0;
					bits = 0;
				} else if (state.head) state.head.extra = null;
				state.mode = EXTRA;
			case EXTRA:
				if (state.flags & 1024) {
					copy = state.length;
					if (copy > have) copy = have;
					if (copy) {
						if (state.head) {
							len = state.head.extra_len - state.length;
							if (!state.head.extra) state.head.extra = new Array(state.head.extra_len);
							utils.arraySet(state.head.extra, input, next, copy, len);
						}
						if (state.flags & 512) state.check = crc32(state.check, input, copy, next);
						have -= copy;
						next += copy;
						state.length -= copy;
					}
					if (state.length) break inf_leave;
				}
				state.length = 0;
				state.mode = NAME;
			case NAME:
				if (state.flags & 2048) {
					if (have === 0) break inf_leave;
					copy = 0;
					do {
						len = input[next + copy++];
						if (state.head && len && state.length < 65536) state.head.name += String.fromCharCode(len);
					} while (len && copy < have);
					if (state.flags & 512) state.check = crc32(state.check, input, copy, next);
					have -= copy;
					next += copy;
					if (len) break inf_leave;
				} else if (state.head) state.head.name = null;
				state.length = 0;
				state.mode = COMMENT;
			case COMMENT:
				if (state.flags & 4096) {
					if (have === 0) break inf_leave;
					copy = 0;
					do {
						len = input[next + copy++];
						if (state.head && len && state.length < 65536) state.head.comment += String.fromCharCode(len);
					} while (len && copy < have);
					if (state.flags & 512) state.check = crc32(state.check, input, copy, next);
					have -= copy;
					next += copy;
					if (len) break inf_leave;
				} else if (state.head) state.head.comment = null;
				state.mode = HCRC;
			case HCRC:
				if (state.flags & 512) {
					while (bits < 16) {
						if (have === 0) break inf_leave;
						have--;
						hold += input[next++] << bits;
						bits += 8;
					}
					if (hold !== (state.check & 65535)) {
						strm.msg = "header crc mismatch";
						state.mode = BAD;
						break;
					}
					hold = 0;
					bits = 0;
				}
				if (state.head) {
					state.head.hcrc = state.flags >> 9 & 1;
					state.head.done = true;
				}
				strm.adler = state.check = 0;
				state.mode = TYPE;
				break;
			case DICTID:
				while (bits < 32) {
					if (have === 0) break inf_leave;
					have--;
					hold += input[next++] << bits;
					bits += 8;
				}
				strm.adler = state.check = zswap32(hold);
				hold = 0;
				bits = 0;
				state.mode = DICT;
			case DICT:
				if (state.havedict === 0) {
					strm.next_out = put;
					strm.avail_out = left;
					strm.next_in = next;
					strm.avail_in = have;
					state.hold = hold;
					state.bits = bits;
					return Z_NEED_DICT;
				}
				strm.adler = state.check = 1;
				state.mode = TYPE;
			case TYPE: if (flush === Z_BLOCK || flush === Z_TREES) break inf_leave;
			case TYPEDO:
				if (state.last) {
					hold >>>= bits & 7;
					bits -= bits & 7;
					state.mode = CHECK;
					break;
				}
				while (bits < 3) {
					if (have === 0) break inf_leave;
					have--;
					hold += input[next++] << bits;
					bits += 8;
				}
				state.last = hold & 1;
				hold >>>= 1;
				bits -= 1;
				switch (hold & 3) {
					case 0:
						state.mode = STORED;
						break;
					case 1:
						fixedtables(state);
						state.mode = LEN_;
						if (flush === Z_TREES) {
							hold >>>= 2;
							bits -= 2;
							break inf_leave;
						}
						break;
					case 2:
						state.mode = TABLE;
						break;
					case 3:
						strm.msg = "invalid block type";
						state.mode = BAD;
				}
				hold >>>= 2;
				bits -= 2;
				break;
			case STORED:
				hold >>>= bits & 7;
				bits -= bits & 7;
				while (bits < 32) {
					if (have === 0) break inf_leave;
					have--;
					hold += input[next++] << bits;
					bits += 8;
				}
				if ((hold & 65535) !== (hold >>> 16 ^ 65535)) {
					strm.msg = "invalid stored block lengths";
					state.mode = BAD;
					break;
				}
				state.length = hold & 65535;
				hold = 0;
				bits = 0;
				state.mode = COPY_;
				if (flush === Z_TREES) break inf_leave;
			case COPY_: state.mode = COPY;
			case COPY:
				copy = state.length;
				if (copy) {
					if (copy > have) copy = have;
					if (copy > left) copy = left;
					if (copy === 0) break inf_leave;
					utils.arraySet(output, input, next, copy, put);
					have -= copy;
					next += copy;
					left -= copy;
					put += copy;
					state.length -= copy;
					break;
				}
				state.mode = TYPE;
				break;
			case TABLE:
				while (bits < 14) {
					if (have === 0) break inf_leave;
					have--;
					hold += input[next++] << bits;
					bits += 8;
				}
				state.nlen = (hold & 31) + 257;
				hold >>>= 5;
				bits -= 5;
				state.ndist = (hold & 31) + 1;
				hold >>>= 5;
				bits -= 5;
				state.ncode = (hold & 15) + 4;
				hold >>>= 4;
				bits -= 4;
				if (state.nlen > 286 || state.ndist > 30) {
					strm.msg = "too many length or distance symbols";
					state.mode = BAD;
					break;
				}
				state.have = 0;
				state.mode = LENLENS;
			case LENLENS:
				while (state.have < state.ncode) {
					while (bits < 3) {
						if (have === 0) break inf_leave;
						have--;
						hold += input[next++] << bits;
						bits += 8;
					}
					state.lens[order[state.have++]] = hold & 7;
					hold >>>= 3;
					bits -= 3;
				}
				while (state.have < 19) state.lens[order[state.have++]] = 0;
				state.lencode = state.lendyn;
				state.lenbits = 7;
				opts = { bits: state.lenbits };
				ret = inflate_table(CODES, state.lens, 0, 19, state.lencode, 0, state.work, opts);
				state.lenbits = opts.bits;
				if (ret) {
					strm.msg = "invalid code lengths set";
					state.mode = BAD;
					break;
				}
				state.have = 0;
				state.mode = CODELENS;
			case CODELENS:
				while (state.have < state.nlen + state.ndist) {
					for (;;) {
						here = state.lencode[hold & (1 << state.lenbits) - 1];
						here_bits = here >>> 24;
						here_op = here >>> 16 & 255;
						here_val = here & 65535;
						if (here_bits <= bits) break;
						if (have === 0) break inf_leave;
						have--;
						hold += input[next++] << bits;
						bits += 8;
					}
					if (here_val < 16) {
						hold >>>= here_bits;
						bits -= here_bits;
						state.lens[state.have++] = here_val;
					} else {
						if (here_val === 16) {
							n = here_bits + 2;
							while (bits < n) {
								if (have === 0) break inf_leave;
								have--;
								hold += input[next++] << bits;
								bits += 8;
							}
							hold >>>= here_bits;
							bits -= here_bits;
							if (state.have === 0) {
								strm.msg = "invalid bit length repeat";
								state.mode = BAD;
								break;
							}
							len = state.lens[state.have - 1];
							copy = 3 + (hold & 3);
							hold >>>= 2;
							bits -= 2;
						} else if (here_val === 17) {
							n = here_bits + 3;
							while (bits < n) {
								if (have === 0) break inf_leave;
								have--;
								hold += input[next++] << bits;
								bits += 8;
							}
							hold >>>= here_bits;
							bits -= here_bits;
							len = 0;
							copy = 3 + (hold & 7);
							hold >>>= 3;
							bits -= 3;
						} else {
							n = here_bits + 7;
							while (bits < n) {
								if (have === 0) break inf_leave;
								have--;
								hold += input[next++] << bits;
								bits += 8;
							}
							hold >>>= here_bits;
							bits -= here_bits;
							len = 0;
							copy = 11 + (hold & 127);
							hold >>>= 7;
							bits -= 7;
						}
						if (state.have + copy > state.nlen + state.ndist) {
							strm.msg = "invalid bit length repeat";
							state.mode = BAD;
							break;
						}
						while (copy--) state.lens[state.have++] = len;
					}
				}
				if (state.mode === BAD) break;
				if (state.lens[256] === 0) {
					strm.msg = "invalid code -- missing end-of-block";
					state.mode = BAD;
					break;
				}
				state.lenbits = 9;
				opts = { bits: state.lenbits };
				ret = inflate_table(LENS, state.lens, 0, state.nlen, state.lencode, 0, state.work, opts);
				state.lenbits = opts.bits;
				if (ret) {
					strm.msg = "invalid literal/lengths set";
					state.mode = BAD;
					break;
				}
				state.distbits = 6;
				state.distcode = state.distdyn;
				opts = { bits: state.distbits };
				ret = inflate_table(DISTS, state.lens, state.nlen, state.ndist, state.distcode, 0, state.work, opts);
				state.distbits = opts.bits;
				if (ret) {
					strm.msg = "invalid distances set";
					state.mode = BAD;
					break;
				}
				state.mode = LEN_;
				if (flush === Z_TREES) break inf_leave;
			case LEN_: state.mode = LEN;
			case LEN:
				if (have >= 6 && left >= 258) {
					strm.next_out = put;
					strm.avail_out = left;
					strm.next_in = next;
					strm.avail_in = have;
					state.hold = hold;
					state.bits = bits;
					inflate_fast(strm, _out);
					put = strm.next_out;
					output = strm.output;
					left = strm.avail_out;
					next = strm.next_in;
					input = strm.input;
					have = strm.avail_in;
					hold = state.hold;
					bits = state.bits;
					if (state.mode === TYPE) state.back = -1;
					break;
				}
				state.back = 0;
				for (;;) {
					here = state.lencode[hold & (1 << state.lenbits) - 1];
					here_bits = here >>> 24;
					here_op = here >>> 16 & 255;
					here_val = here & 65535;
					if (here_bits <= bits) break;
					if (have === 0) break inf_leave;
					have--;
					hold += input[next++] << bits;
					bits += 8;
				}
				if (here_op && (here_op & 240) === 0) {
					last_bits = here_bits;
					last_op = here_op;
					last_val = here_val;
					for (;;) {
						here = state.lencode[last_val + ((hold & (1 << last_bits + last_op) - 1) >> last_bits)];
						here_bits = here >>> 24;
						here_op = here >>> 16 & 255;
						here_val = here & 65535;
						if (last_bits + here_bits <= bits) break;
						if (have === 0) break inf_leave;
						have--;
						hold += input[next++] << bits;
						bits += 8;
					}
					hold >>>= last_bits;
					bits -= last_bits;
					state.back += last_bits;
				}
				hold >>>= here_bits;
				bits -= here_bits;
				state.back += here_bits;
				state.length = here_val;
				if (here_op === 0) {
					state.mode = LIT;
					break;
				}
				if (here_op & 32) {
					state.back = -1;
					state.mode = TYPE;
					break;
				}
				if (here_op & 64) {
					strm.msg = "invalid literal/length code";
					state.mode = BAD;
					break;
				}
				state.extra = here_op & 15;
				state.mode = LENEXT;
			case LENEXT:
				if (state.extra) {
					n = state.extra;
					while (bits < n) {
						if (have === 0) break inf_leave;
						have--;
						hold += input[next++] << bits;
						bits += 8;
					}
					state.length += hold & (1 << state.extra) - 1;
					hold >>>= state.extra;
					bits -= state.extra;
					state.back += state.extra;
				}
				state.was = state.length;
				state.mode = DIST;
			case DIST:
				for (;;) {
					here = state.distcode[hold & (1 << state.distbits) - 1];
					here_bits = here >>> 24;
					here_op = here >>> 16 & 255;
					here_val = here & 65535;
					if (here_bits <= bits) break;
					if (have === 0) break inf_leave;
					have--;
					hold += input[next++] << bits;
					bits += 8;
				}
				if ((here_op & 240) === 0) {
					last_bits = here_bits;
					last_op = here_op;
					last_val = here_val;
					for (;;) {
						here = state.distcode[last_val + ((hold & (1 << last_bits + last_op) - 1) >> last_bits)];
						here_bits = here >>> 24;
						here_op = here >>> 16 & 255;
						here_val = here & 65535;
						if (last_bits + here_bits <= bits) break;
						if (have === 0) break inf_leave;
						have--;
						hold += input[next++] << bits;
						bits += 8;
					}
					hold >>>= last_bits;
					bits -= last_bits;
					state.back += last_bits;
				}
				hold >>>= here_bits;
				bits -= here_bits;
				state.back += here_bits;
				if (here_op & 64) {
					strm.msg = "invalid distance code";
					state.mode = BAD;
					break;
				}
				state.offset = here_val;
				state.extra = here_op & 15;
				state.mode = DISTEXT;
			case DISTEXT:
				if (state.extra) {
					n = state.extra;
					while (bits < n) {
						if (have === 0) break inf_leave;
						have--;
						hold += input[next++] << bits;
						bits += 8;
					}
					state.offset += hold & (1 << state.extra) - 1;
					hold >>>= state.extra;
					bits -= state.extra;
					state.back += state.extra;
				}
				if (state.offset > state.dmax) {
					strm.msg = "invalid distance too far back";
					state.mode = BAD;
					break;
				}
				state.mode = MATCH;
			case MATCH:
				if (left === 0) break inf_leave;
				copy = _out - left;
				if (state.offset > copy) {
					copy = state.offset - copy;
					if (copy > state.whave) {
						if (state.sane) {
							strm.msg = "invalid distance too far back";
							state.mode = BAD;
							break;
						}
					}
					if (copy > state.wnext) {
						copy -= state.wnext;
						from = state.wsize - copy;
					} else from = state.wnext - copy;
					if (copy > state.length) copy = state.length;
					from_source = state.window;
				} else {
					from_source = output;
					from = put - state.offset;
					copy = state.length;
				}
				if (copy > left) copy = left;
				left -= copy;
				state.length -= copy;
				do
					output[put++] = from_source[from++];
				while (--copy);
				if (state.length === 0) state.mode = LEN;
				break;
			case LIT:
				if (left === 0) break inf_leave;
				output[put++] = state.length;
				left--;
				state.mode = LEN;
				break;
			case CHECK:
				if (state.wrap) {
					while (bits < 32) {
						if (have === 0) break inf_leave;
						have--;
						hold |= input[next++] << bits;
						bits += 8;
					}
					_out -= left;
					strm.total_out += _out;
					state.total += _out;
					if (_out) strm.adler = state.check = state.flags ? crc32(state.check, output, _out, put - _out) : adler32(state.check, output, _out, put - _out);
					_out = left;
					if ((state.flags ? hold : zswap32(hold)) !== state.check) {
						strm.msg = "incorrect data check";
						state.mode = BAD;
						break;
					}
					hold = 0;
					bits = 0;
				}
				state.mode = LENGTH;
			case LENGTH:
				if (state.wrap && state.flags) {
					while (bits < 32) {
						if (have === 0) break inf_leave;
						have--;
						hold += input[next++] << bits;
						bits += 8;
					}
					if (hold !== (state.total & 0xffffffff)) {
						strm.msg = "incorrect length check";
						state.mode = BAD;
						break;
					}
					hold = 0;
					bits = 0;
				}
				state.mode = DONE;
			case DONE:
				ret = Z_STREAM_END;
				break inf_leave;
			case BAD:
				ret = Z_DATA_ERROR;
				break inf_leave;
			case MEM: return Z_MEM_ERROR;
			case SYNC:
			default: return Z_STREAM_ERROR;
		}
		strm.next_out = put;
		strm.avail_out = left;
		strm.next_in = next;
		strm.avail_in = have;
		state.hold = hold;
		state.bits = bits;
		if (state.wsize || _out !== strm.avail_out && state.mode < BAD && (state.mode < CHECK || flush !== Z_FINISH)) {
			if (updatewindow(strm, strm.output, strm.next_out, _out - strm.avail_out)) {
				state.mode = MEM;
				return Z_MEM_ERROR;
			}
		}
		_in -= strm.avail_in;
		_out -= strm.avail_out;
		strm.total_in += _in;
		strm.total_out += _out;
		state.total += _out;
		if (state.wrap && _out) strm.adler = state.check = state.flags ? crc32(state.check, output, _out, strm.next_out - _out) : adler32(state.check, output, _out, strm.next_out - _out);
		strm.data_type = state.bits + (state.last ? 64 : 0) + (state.mode === TYPE ? 128 : 0) + (state.mode === LEN_ || state.mode === COPY_ ? 256 : 0);
		if ((_in === 0 && _out === 0 || flush === Z_FINISH) && ret === Z_OK) ret = Z_BUF_ERROR;
		return ret;
	}
	function inflateEnd(strm) {
		if (!strm || !strm.state) return Z_STREAM_ERROR;
		var state = strm.state;
		if (state.window) state.window = null;
		strm.state = null;
		return Z_OK;
	}
	exports.inflateInit2 = inflateInit2;
	exports.inflate = inflate;
	exports.inflateEnd = inflateEnd;
}));
// ../../node_modules/.pnpm/pako@1.0.11/node_modules/pako/lib/zlib/zstream.js
var require_zstream = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function ZStream() {
		this.input = null;
		this.next_in = 0;
		this.avail_in = 0;
		this.total_in = 0;
		this.output = null;
		this.next_out = 0;
		this.avail_out = 0;
		this.total_out = 0;
		this.msg = "";
		this.state = null;
		this.data_type = 2;
		this.adler = 0;
	}
	module.exports = ZStream;
}));
// ../../node_modules/.pnpm/@jimp+pngjs@2.3.1/node_modules/@jimp/pngjs/dist/esm/inflate-js.js
var import_inflate = require_inflate();
var import_zstream = /* @__PURE__ */ __toESM(require_zstream(), 1);
const Z_OK = 0;
const Z_STREAM_END = 1;
const Z_SYNC_FLUSH = 2;
const Z_BUF_ERROR = -5;
/**
* Inflates raw deflate data (no zlib header or checksum) with pako, stopping
* after `maxLength` bytes. Data that ends early returns what it inflated so
* far, so callers can decide whether that's enough.
*
* @param sizeHint The expected size, to allocate the output once. Defaults to
* `maxLength`.
*/
function inflateRawJs(data, maxLength, sizeHint = maxLength) {
	const strm = new import_zstream.default();
	(0, import_inflate.inflateInit2)(strm, -15);
	strm.input = data;
	strm.next_in = 0;
	strm.avail_in = data.length;
	let output = new Uint8Array(Math.max(Math.min(sizeHint, maxLength), 1));
	strm.output = output;
	strm.next_out = 0;
	strm.avail_out = output.length;
	try {
		for (;;) {
			const status = (0, import_inflate.inflate)(strm, Z_SYNC_FLUSH);
			if (status !== Z_OK && status !== Z_STREAM_END && status !== Z_BUF_ERROR) throw new Error(strm.msg || `zlib error ${status}`);
			if (status === Z_STREAM_END || strm.avail_out > 0 || output.length >= maxLength) break;
			const grown = new Uint8Array(Math.min(output.length * 2, maxLength));
			grown.set(output);
			output = grown;
			strm.output = output;
			strm.avail_out = output.length - strm.next_out;
		}
	} finally {
		(0, import_inflate.inflateEnd)(strm);
	}
	return strm.next_out === output.length ? output : output.subarray(0, strm.next_out);
}
// ../../node_modules/.pnpm/@jimp+pngjs@2.3.1/node_modules/@jimp/pngjs/dist/esm/zlib.js
/**
* zlib.crc32 is native from Node 22.2. It returns the same unsigned CRC-32 as
* crc32Js.
*/
const crc32 = typeof zlib.crc32 === "function" ? (data, crc = 0) => zlib.crc32(data, crc) : crc32Js;
/**
* Inflates raw deflate data, up to `maxLength` bytes. Data that ends early
* returns what it inflated so far.
*/
function inflateRaw(data, maxLength, sizeHint = maxLength) {
	try {
		return zlib.inflateRawSync(data, {
			finishFlush: zlib.constants.Z_SYNC_FLUSH,
			maxOutputLength: Math.min(maxLength, constants.MAX_LENGTH),
			chunkSize: Math.max(Math.min(sizeHint, maxLength, 67108864), zlib.constants.Z_MIN_CHUNK)
		});
	} catch (error) {
		if (error.code === "ERR_BUFFER_TOO_LARGE") return inflateRawJs(data, maxLength, sizeHint);
		throw error;
	}
}
// ../../node_modules/.pnpm/@jimp+pngjs@2.3.1/node_modules/@jimp/pngjs/dist/esm/zlib-stream.js
/** The most a compressed metadata chunk (zTXt, iTXt, iCCP) may inflate to */
const MAX_METADATA_LENGTH = 16777216;
/** Deflate can't compress better than this */
const MAX_DEFLATE_RATIO = 1032;
/**
* Inflates a zlib stream, up to `maxLength` bytes. The Adler-32 checksum at
* the end isn't checked: like browsers, a wrong one doesn't stop the image
* from loading. Each chunk has a CRC anyway.
*/
function inflateZlib(data, maxLength) {
	if (data.length < 2) throw new Error("Invalid compressed data: too short");
	const cmf = data[0];
	const flg = data[1];
	if ((cmf & 15) !== 8 || cmf >> 4 > 7 || (cmf << 8 | flg) % 31 !== 0) throw new Error("Invalid compressed data: bad zlib header");
	if (flg & 32) throw new Error("Invalid compressed data: zlib preset dictionary");
	const sizeHint = Math.min(maxLength, data.length * MAX_DEFLATE_RATIO + 1024);
	try {
		return inflateRaw(data.subarray(2), maxLength, sizeHint);
	} catch (error) {
		throw new Error(`Invalid compressed data: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
	}
}
// ../../node_modules/.pnpm/@jimp+pngjs@2.3.1/node_modules/@jimp/pngjs/dist/esm/pixels.js
function concat(parts) {
	if (parts.length === 1) return parts[0];
	let length = 0;
	for (const part of parts) length += part.length;
	const result = new Uint8Array(length);
	let offset = 0;
	for (const part of parts) {
		result.set(part, offset);
		offset += part.length;
	}
	return result;
}
/** Allocates the RGBA output, with a clear error if it's too big */
function allocatePixels(width, height, sixteenBit) {
	const length = width * height * 4;
	try {
		if (length > 2 ** 32) throw new RangeError();
		return sixteenBit ? new Uint16Array(length) : new Uint8Array(length);
	} catch {
		throw new Error(`Image is too large to decode: ${width}x${height} pixels`);
	}
}
/** Maps samples of the given bit depth (up to 8) to output samples */
function getSampleTable(depth, mode) {
	const max = (1 << depth) - 1;
	const table = new Uint16Array(max + 1);
	for (let v = 0; v <= max; v++) table[v] = mode === "raw" ? v : mode === 16 ? v * 65535 / max : Math.round(v * 255 / max);
	return table;
}
/** Maps a 16-bit sample to an output sample */
function scale16(value, mode) {
	return mode === 16 || mode === "raw" ? value : (value + 128) / 257 | 0;
}
function getLineConverter(info, mode) {
	const { colorType, depth } = info;
	const trns = info.transparentColor;
	if (colorType === ColorType.PALETTE && mode === "indexed") {
		const perByte = 8 / depth;
		const mask = (1 << depth) - 1;
		return (line, start, out, pos, step, count) => {
			pos >>= 2;
			step >>= 2;
			for (let x = 0; x < count; x++, pos += step) out[pos] = depth === 8 ? line[start + x] : line[start + Math.floor(x / perByte)] >> 8 - depth - x % perByte * depth & mask;
		};
	}
	if (colorType === ColorType.PALETTE) {
		const colors = /* @__PURE__ */ new Uint16Array(1024);
		for (let i = 0; i < 256; i++) {
			const color = info.palette?.[i] ?? [
				0,
				0,
				0,
				255
			];
			const factor = mode === 16 ? 257 : 1;
			colors[i * 4] = color[0] * factor;
			colors[i * 4 + 1] = color[1] * factor;
			colors[i * 4 + 2] = color[2] * factor;
			colors[i * 4 + 3] = color[3] * factor;
		}
		const perByte = 8 / depth;
		const mask = (1 << depth) - 1;
		return (line, start, out, pos, step, count) => {
			for (let x = 0; x < count; x++, pos += step) {
				const c = (depth === 8 ? line[start + x] : line[start + Math.floor(x / perByte)] >> 8 - depth - x % perByte * depth & mask) * 4;
				out[pos] = colors[c];
				out[pos + 1] = colors[c + 1];
				out[pos + 2] = colors[c + 2];
				out[pos + 3] = colors[c + 3];
			}
		};
	}
	if (depth === 16) {
		const opaque = mode === 16 || mode === "raw" ? 65535 : 255;
		switch (colorType) {
			case ColorType.GRAYSCALE: {
				const transparent = trns ? trns[0] : -1;
				return (line, start, out, pos, step, count) => {
					for (let x = 0, i = start; x < count; x++, i += 2, pos += step) {
						const value = line[i] << 8 | line[i + 1];
						const gray = scale16(value, mode);
						out[pos] = gray;
						out[pos + 1] = gray;
						out[pos + 2] = gray;
						out[pos + 3] = value === transparent ? 0 : opaque;
					}
				};
			}
			case ColorType.COLOR: {
				const [tr = -1, tg = -1, tb = -1] = trns ?? [];
				return (line, start, out, pos, step, count) => {
					for (let x = 0, i = start; x < count; x++, i += 6, pos += step) {
						const r = line[i] << 8 | line[i + 1];
						const g = line[i + 2] << 8 | line[i + 3];
						const b = line[i + 4] << 8 | line[i + 5];
						out[pos] = scale16(r, mode);
						out[pos + 1] = scale16(g, mode);
						out[pos + 2] = scale16(b, mode);
						out[pos + 3] = r === tr && g === tg && b === tb ? 0 : opaque;
					}
				};
			}
			case ColorType.GRAYSCALE_ALPHA: return (line, start, out, pos, step, count) => {
				for (let x = 0, i = start; x < count; x++, i += 4, pos += step) {
					const gray = scale16(line[i] << 8 | line[i + 1], mode);
					out[pos] = gray;
					out[pos + 1] = gray;
					out[pos + 2] = gray;
					out[pos + 3] = scale16(line[i + 2] << 8 | line[i + 3], mode);
				}
			};
			default: return (line, start, out, pos, step, count) => {
				for (let x = 0, i = start; x < count; x++, i += 8, pos += step) {
					out[pos] = scale16(line[i] << 8 | line[i + 1], mode);
					out[pos + 1] = scale16(line[i + 2] << 8 | line[i + 3], mode);
					out[pos + 2] = scale16(line[i + 4] << 8 | line[i + 5], mode);
					out[pos + 3] = scale16(line[i + 6] << 8 | line[i + 7], mode);
				}
			};
		}
	}
	const table = getSampleTable(depth, mode);
	const opaque = table[(1 << depth) - 1];
	const scaled = mode === 16;
	switch (colorType) {
		case ColorType.GRAYSCALE: {
			const transparent = trns ? trns[0] : -1;
			if (depth === 8) return (line, start, out, pos, step, count) => {
				for (let x = 0; x < count; x++, pos += step) {
					const value = line[start + x];
					const gray = table[value];
					out[pos] = gray;
					out[pos + 1] = gray;
					out[pos + 2] = gray;
					out[pos + 3] = value === transparent ? 0 : opaque;
				}
			};
			const perByte = 8 / depth;
			const mask = (1 << depth) - 1;
			return (line, start, out, pos, step, count) => {
				for (let x = 0; x < count; x++, pos += step) {
					const value = line[start + Math.floor(x / perByte)] >> 8 - depth - x % perByte * depth & mask;
					const gray = table[value];
					out[pos] = gray;
					out[pos + 1] = gray;
					out[pos + 2] = gray;
					out[pos + 3] = value === transparent ? 0 : opaque;
				}
			};
		}
		case ColorType.COLOR: {
			const [tr = -1, tg = -1, tb = -1] = trns ?? [];
			return (line, start, out, pos, step, count) => {
				for (let x = 0, i = start; x < count; x++, i += 3, pos += step) {
					const r = line[i];
					const g = line[i + 1];
					const b = line[i + 2];
					out[pos] = table[r];
					out[pos + 1] = table[g];
					out[pos + 2] = table[b];
					out[pos + 3] = r === tr && g === tg && b === tb ? 0 : opaque;
				}
			};
		}
		case ColorType.GRAYSCALE_ALPHA: return (line, start, out, pos, step, count) => {
			for (let x = 0, i = start; x < count; x++, i += 2, pos += step) {
				const gray = table[line[i]];
				out[pos] = gray;
				out[pos + 1] = gray;
				out[pos + 2] = gray;
				out[pos + 3] = table[line[i + 1]];
			}
		};
		default: return (line, start, out, pos, step, count) => {
			if (step === 4 && !scaled) {
				out.set(line.subarray(start, start + count * 4), pos);
				return;
			}
			for (let x = 0, i = start; x < count; x++, i += 4, pos += step) {
				out[pos] = table[line[i]];
				out[pos + 1] = table[line[i + 1]];
				out[pos + 2] = table[line[i + 2]];
				out[pos + 3] = table[line[i + 3]];
			}
		};
	}
}
/**
* Inflates, unfilters and de-interlaces compressed image data to RGBA
* samples.
*/
function decodePixels(info, compressed, mode) {
	const { width, height } = info;
	const expected = getImageDataSize(info);
	const data = inflateZlib(concat(compressed), expected);
	if (data.length < expected) throw new Error(`Not enough image data: expected ${expected} bytes, got ${data.length}`);
	const out = mode === "indexed" && info.colorType === ColorType.PALETTE ? new Uint8Array(width * height) : allocatePixels(width, height, mode === 16 || mode === "raw" && info.depth === 16);
	const convert = getLineConverter(info, mode);
	const stride = getFilterStride(info);
	let offset = 0;
	for (const pass of getPasses(width, height, info.interlace)) {
		const lineBytes = getLineBytes(info, pass.width);
		unfilter(data, offset, lineBytes, pass.height, stride);
		for (let y = 0; y < pass.height; y++) {
			convert(data, offset + 1, out, ((pass.y + y * pass.yStep) * width + pass.x) * 4, pass.xStep * 4, pass.width);
			offset += lineBytes + 1;
		}
	}
	return out;
}
// ../../node_modules/.pnpm/@jimp+pngjs@2.3.1/node_modules/@jimp/pngjs/dist/esm/text.js
/**
* Latin-1 text, as tEXt and zTXt store it. TextDecoder can't do this:
* browsers map "latin1" to windows-1252, which differs in 0x80-0x9f.
*/
function decodeLatin1(bytes) {
	let result = "";
	for (let i = 0; i < bytes.length; i += 8192) result += String.fromCharCode(...bytes.subarray(i, i + 8192));
	return result;
}
const utf8Decoder = new TextDecoder();
new TextEncoder();
function decodeUtf8(bytes) {
	return utf8Decoder.decode(bytes);
}
// ../../node_modules/.pnpm/@jimp+pngjs@2.3.1/node_modules/@jimp/pngjs/dist/esm/read.js
function readUint32(data, offset) {
	return data[offset] * 16777216 + (data[offset + 1] << 16 | data[offset + 2] << 8 | data[offset + 3]);
}
function readUint16(data, offset) {
	return data[offset] << 8 | data[offset + 1];
}
function chunkName(data, offset) {
	return String.fromCharCode(data[offset], data[offset + 1], data[offset + 2], data[offset + 3]);
}
function isLetter(code) {
	return code >= 65 && code <= 90 || code >= 97 && code <= 122;
}
function hasPngSignature(data) {
	if (data.length < PNG_SIGNATURE.length) return false;
	for (let i = 0; i < PNG_SIGNATURE.length; i++) if (data[i] !== PNG_SIGNATURE[i]) return false;
	return true;
}
function parseHeader(chunk) {
	if (chunk.length !== 13) throw new Error(`Invalid IHDR chunk: length ${chunk.length}, expected 13`);
	const width = readUint32(chunk, 0);
	const height = readUint32(chunk, 4);
	const depth = chunk[8];
	const colorType = chunk[9];
	const compression = chunk[10];
	const filter = chunk[11];
	const interlace = chunk[12];
	if (width === 0 || height === 0) throw new Error(`Invalid image size ${width}x${height}`);
	if (width > 0x7fffffff || height > 0x7fffffff) throw new Error(`Invalid image size ${width}x${height}: too large`);
	if (!isColorType(colorType)) throw new Error(`Unsupported color type ${colorType}`);
	if (!ALLOWED_BIT_DEPTHS[colorType].includes(depth)) throw new Error(`Unsupported bit depth ${depth} for color type ${colorType}`);
	if (compression !== 0) throw new Error(`Unsupported compression method ${compression}`);
	if (filter !== 0) throw new Error(`Unsupported filter method ${filter}`);
	if (interlace !== 0 && interlace !== 1) throw new Error(`Unsupported interlace method ${interlace}`);
	return {
		width,
		height,
		depth,
		colorType,
		interlace: interlace === 1
	};
}
/** Splits "keyword\0rest" */
function splitKeyword(chunk) {
	const end = chunk.indexOf(0);
	if (end < 1 || end > 79) throw new Error("Invalid keyword");
	return {
		keyword: decodeLatin1(chunk.subarray(0, end)),
		rest: end + 1
	};
}
function parseText(name, chunk) {
	const { keyword, rest } = splitKeyword(chunk);
	if (name === "tEXt") return {
		keyword,
		text: decodeLatin1(chunk.subarray(rest))
	};
	if (name === "zTXt") {
		if (chunk[rest] !== 0) throw new Error("Unknown compression method");
		return {
			keyword,
			text: decodeLatin1(inflateZlib(chunk.subarray(rest + 1), MAX_METADATA_LENGTH)),
			compressed: true
		};
	}
	const compressed = chunk[rest] === 1;
	if (compressed && chunk[rest + 1] !== 0) throw new Error("Unknown compression method");
	const languageEnd = chunk.indexOf(0, rest + 2);
	const translatedEnd = languageEnd < 0 ? -1 : chunk.indexOf(0, languageEnd + 1);
	if (rest + 2 > chunk.length || languageEnd < 0 || translatedEnd < 0) throw new Error("Invalid iTXt chunk");
	const body = chunk.subarray(translatedEnd + 1);
	return {
		keyword,
		text: decodeUtf8(compressed ? inflateZlib(body, MAX_METADATA_LENGTH) : body),
		compressed,
		language: decodeLatin1(chunk.subarray(rest + 2, languageEnd)),
		translatedKeyword: decodeUtf8(chunk.subarray(languageEnd + 1, translatedEnd))
	};
}
function parseIccProfile(chunk) {
	const { keyword, rest } = splitKeyword(chunk);
	if (chunk[rest] !== 0) throw new Error("Unknown compression method");
	return {
		name: keyword,
		data: inflateZlib(chunk.subarray(rest + 1), MAX_METADATA_LENGTH)
	};
}
function parseFrameControl(chunk, header) {
	if (chunk.length !== 26) throw new Error("Invalid fcTL chunk");
	const control = {
		width: readUint32(chunk, 4),
		height: readUint32(chunk, 8),
		x: readUint32(chunk, 12),
		y: readUint32(chunk, 16),
		delay: 0,
		dispose: chunk[24],
		blend: chunk[25]
	};
	control.delay = readUint16(chunk, 20) / (readUint16(chunk, 22) || 100) * 1e3;
	if (control.width === 0 || control.height === 0 || control.x + control.width > header.width || control.y + control.height > header.height || control.dispose > 2 || control.blend > 1) throw new Error("Invalid APNG frame");
	return control;
}
/** The ancillary chunks parsed into PngFile */
function parseAncillary(name, chunk, file, seenIdat) {
	const { colorType } = file.header;
	switch (name) {
		case "tRNS":
			if (seenIdat || file.trns) return;
			if (colorType === ColorType.PALETTE) {
				if (file.plte) file.trns = chunk.subarray(0, file.plte.length / 3);
			} else if (colorType === ColorType.GRAYSCALE && chunk.length === 2) {
				file.trns = chunk;
				file.transparentColor = [readUint16(chunk, 0)];
			} else if (colorType === ColorType.COLOR && chunk.length === 6) {
				file.trns = chunk;
				file.transparentColor = [
					readUint16(chunk, 0),
					readUint16(chunk, 2),
					readUint16(chunk, 4)
				];
			}
			return;
		case "gAMA": {
			const gamma = chunk.length === 4 ? readUint32(chunk, 0) : 0;
			if (gamma > 0 && file.gamma === void 0) file.gamma = gamma / GAMMA_DIVISION;
			return;
		}
		case "sRGB":
			if (chunk.length === 1 && chunk[0] <= 3) file.srgb = chunk[0];
			return;
		case "iCCP":
			if (!file.iccProfile) file.iccProfile = parseIccProfile(chunk);
			return;
		case "pHYs":
			if (chunk.length === 9 && chunk[8] <= 1) file.physical = {
				x: readUint32(chunk, 0),
				y: readUint32(chunk, 4),
				unit: chunk[8] === 1 ? "meter" : "unknown"
			};
			return;
		case "tEXt":
		case "zTXt":
		case "iTXt":
			file.text.push(parseText(name, chunk));
			return;
		case "eXIf":
			if (!file.exif) file.exif = chunk.slice();
			return;
	}
}
function readPng(data, options) {
	if (!hasPngSignature(data)) throw new Error("Invalid file signature: not a PNG file");
	let file;
	let seenIdat = false;
	let offset = PNG_SIGNATURE.length;
	let frame;
	for (;;) {
		const structureError = (message) => {
			if (file && seenIdat || options.headersOnly) return true;
			throw new Error(message);
		};
		if (offset === data.length) {
			if (structureError("Unexpected end of file: no image data")) break;
		}
		if (offset + 12 > data.length) {
			if (structureError("Unexpected end of file")) break;
		}
		const length = readUint32(data, offset);
		const typeOffset = offset + 4;
		const name = chunkName(data, typeOffset);
		if (!isLetter(data[typeOffset]) || !isLetter(data[typeOffset + 1]) || !isLetter(data[typeOffset + 2]) || !isLetter(data[typeOffset + 3])) {
			if (structureError("Invalid chunk type")) break;
		}
		if (options.headersOnly && file && name === "IDAT") {
			seenIdat = true;
			break;
		}
		if (length > 0x7fffffff || typeOffset + 8 + length > data.length) {
			if (structureError(`Unexpected end of file in ${name} chunk`)) break;
		}
		const start = typeOffset + 4;
		const end = start + length;
		const chunk = data.subarray(start, end);
		const critical = (data[typeOffset] & 32) === 0;
		offset = end + 4;
		if (options.checkCRC) {
			if (crc32(data.subarray(typeOffset, end)) !== readUint32(data, end)) {
				if (critical) throw new Error(`CRC error in ${name} chunk`);
				continue;
			}
		}
		if (!file) {
			if (name !== "IHDR") throw new Error(`IHDR must be the first chunk, found ${name}`);
			file = {
				header: parseHeader(chunk),
				text: [],
				idat: [],
				frames: [],
				idatIsFrame: false
			};
			continue;
		}
		if (name === "IDAT") {
			seenIdat = true;
			file.idat.push(chunk);
			if (frame && file.frames.length === 1 && file.frames[0] === frame) {
				frame.data.push(chunk);
				file.idatIsFrame = true;
			}
			continue;
		}
		if (name === "IEND") break;
		switch (name) {
			case "IHDR": throw new Error("Duplicate IHDR chunk");
			case "PLTE": {
				if (file.plte || seenIdat) continue;
				const isPalette = file.header.colorType === ColorType.PALETTE;
				const entries = length / 3;
				if (length % 3 !== 0 || entries < 1 || entries > 256) {
					if (isPalette) throw new Error(`Invalid palette with ${length} bytes`);
					continue;
				}
				if (isPalette) file.plte = chunk.subarray(0, Math.min(entries, 2 ** file.header.depth) * 3);
				continue;
			}
			case "acTL":
				if (options.frames && chunk.length === 8 && !seenIdat) file.animation = {
					frames: readUint32(chunk, 0),
					loops: readUint32(chunk, 4)
				};
				continue;
			case "fcTL":
				if (options.frames && file.animation) {
					try {
						frame = {
							control: parseFrameControl(chunk, file.header),
							data: []
						};
					} catch {
						file.animation = void 0;
						file.frames = [];
						frame = void 0;
						continue;
					}
					if (!seenIdat && (frame.control.width !== file.header.width || frame.control.height !== file.header.height || frame.control.x !== 0 || frame.control.y !== 0)) {
						file.animation = void 0;
						frame = void 0;
						continue;
					}
					file.frames.push(frame);
				}
				continue;
			case "fdAT":
				if (options.frames && frame && seenIdat && length > 4) frame.data.push(chunk.subarray(4));
				continue;
		}
		if (critical) throw new Error(`Unsupported critical chunk ${name}`);
		try {
			parseAncillary(name, chunk, file, seenIdat);
		} catch {}
	}
	if (options.headersOnly && (!file || !seenIdat)) return;
	if (!file) throw new Error("Unexpected end of file: no IHDR chunk");
	if (!seenIdat) throw new Error("No image data: the file has no IDAT chunk");
	if (file.header.colorType === ColorType.PALETTE) {
		if (!file.plte) throw new Error("Missing palette: palette images need a PLTE chunk");
		const { plte, trns } = file;
		const palette = [];
		for (let i = 0; i < plte.length / 3; i++) palette.push([
			plte[i * 3],
			plte[i * 3 + 1],
			plte[i * 3 + 2],
			trns && i < trns.length ? trns[i] : 255
		]);
		file.palette = palette;
	}
	return file;
}
// ../../node_modules/.pnpm/@jimp+pngjs@2.3.1/node_modules/@jimp/pngjs/dist/esm/decode.js
function getDecodedInfo(file) {
	return {
		...file.header,
		palette: file.palette,
		transparentColor: file.transparentColor,
		gamma: file.gamma,
		srgb: file.srgb,
		iccProfile: file.iccProfile,
		physical: file.physical,
		text: file.text,
		exif: file.exif
	};
}
function decode(data, options = {}) {
	return decodeWithMode(data, options.outputDepth === 16 ? 16 : 8, options);
}
function decodeWithMode(input, mode, { checkCRC = true }) {
	const file = readPng(toUint8Array(input), { checkCRC });
	const pixels = decodePixels({
		...file.header,
		palette: file.palette,
		transparentColor: file.transparentColor
	}, file.idat, mode);
	return {
		...getDecodedInfo(file),
		data: pixels instanceof Uint8Array ? toBuffer(pixels) : pixels
	};
}
// ../../packages/playwright/src/png.ts
/** Restrict @jimp/pngjs to the bounded, non-interlaced 8-bit formats used for screenshots.
* Its synchronous decoder caps inflation at the scanline size for non-interlaced images. */
function decodePng(bytes) {
	if (bytes.length > LIMITS.maxPngBytes) return null;
	const header = readPngHeader(bytes);
	if (!header.ok || header.header.bitDepth !== 8 || ![
		0,
		2,
		4,
		6
	].includes(header.header.colorType)) return null;
	try {
		const { width, height, data } = decode(bytes);
		return {
			width,
			height,
			rgba: data
		};
	} catch {
		return null;
	}
}
function sameBytes(a, b) {
	return a.length === b.length && a.every((byte, i) => byte === b[i]);
}
function sameRects(a, b) {
	const keys = (rects) => rects.map((rect) => rect.join(",")).sort().join(";");
	return keys(a) === keys(b);
}
const Y = [
	2989,
	5866,
	1145
];
const I = [
	5960,
	-2742,
	-3218
];
const Q = [
	2115,
	-5226,
	3111
];
const WEIGHTS = [
	5053,
	2990,
	1957
];
function weighted(dr, dg, db) {
	const y = Y[0] * dr + Y[1] * dg + Y[2] * db;
	const i = I[0] * dr + I[1] * dg + I[2] * db;
	const q = Q[0] * dr + Q[1] * dg + Q[2] * db;
	return WEIGHTS[0] * y * y + WEIGHTS[1] * i * i + WEIGHTS[2] * q * q;
}
const MAX_DELTA = Math.max(weighted(255, 255, 255), weighted(255, 255, -255), weighted(255, -255, 255), weighted(255, -255, -255));
/**
* `threshold_limit`: a pixel is changed when its delta is strictly greater. The engine holds the
* threshold as an `f32`, so round it the same way. Every delta near the limit is far below 2⁵³, so
* the comparison is exact.
*/
const THRESHOLD = Math.fround(DEFAULT_SUITE_SETTINGS.threshold);
const LIMIT = Math.floor(THRESHOLD * THRESHOLD * MAX_DELTA);
/** `over_white`: composite one 8-bit channel with alpha `a` onto white, rounding to nearest. */
const overWhite = (c, a) => Math.floor((c * a + 255 * (255 - a) + 127) / 255);
/** Whether the pixel at byte offset `i` would count as changed between `a` and `b`. */
function pixelChanged(a, b, i) {
	if (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2] && a[i + 3] === b[i + 3]) return false;
	const aa = a[i + 3];
	const ba = b[i + 3];
	return weighted(overWhite(a[i], aa) - overWhite(b[i], ba), overWhite(a[i + 1], aa) - overWhite(b[i + 1], ba), overWhite(a[i + 2], aa) - overWhite(b[i + 2], ba)) > LIMIT;
}
/** Whether two decoded PNGs differ visibly at any pixel outside `ignore` rectangles. */
function pixelsDifferOutside(a, b, ignore) {
	if (a.width !== b.width || a.height !== b.height) return true;
	const { width, height } = a;
	const regions = [...ignore].sort(([left], [right]) => left - right);
	for (let y = 0; y < height; y++) {
		let cursor = 0;
		for (const [x, top, w, h] of regions) {
			if (y < top || y >= top + h) continue;
			for (const end = Math.min(x, width); cursor < end; cursor++) if (pixelChanged(a.rgba, b.rgba, (y * width + cursor) * 4)) return true;
			cursor = Math.max(cursor, x + w);
		}
		for (; cursor < width; cursor++) if (pixelChanged(a.rgba, b.rgba, (y * width + cursor) * 4)) return true;
	}
	return false;
}
/** Classify the two samples once. Identical PNG bytes never require a decode. */
function frameMotion(first, second, ignore) {
	if (sameBytes(first, second)) return "none";
	const a = decodePng(first);
	const b = decodePng(second);
	if (!a || !b) return "unavailable";
	if (a.width !== b.width || a.height !== b.height) return "geometry_changed";
	if (pixelsDifferOutside(a, b, ignore)) return "outside_ignore";
	return pixelsDifferOutside(a, b, []) ? "ignored_only" : "none";
}
// ../../packages/playwright/src/rects.ts
/** Top-left corner of the PNG in document CSS pixels. Playwright snaps locator edges
* within 0.001 CSS px of an integer and encloses the rest in whole CSS pixels. */
function documentOrigin(frame) {
	if (frame.crop) return [Math.floor(frame.crop.x + frame.scrollX + .001), Math.floor(frame.crop.y + frame.scrollY + .001)];
	return frame.fullPage ? [0, 0] : [frame.scrollX, frame.scrollY];
}
/**
* Turn element boxes into ignore rectangles in image pixels: offset by the scroll position for a
* full-page capture, scaled by the device scale factor, rounded outwards so the whole element is
* covered, and clipped to the image. Boxes entirely outside the image are dropped.
*/
function toIgnoreRects(boxes, frame) {
	const [originX, originY] = documentOrigin(frame);
	const offsetX = frame.scrollX - originX;
	const offsetY = frame.scrollY - originY;
	const rects = [];
	for (const box of boxes) {
		const left = Math.max(0, Math.floor((box.x + offsetX) * frame.scale));
		const top = Math.max(0, Math.floor((box.y + offsetY) * frame.scale));
		const right = Math.min(frame.width, Math.ceil((box.x + offsetX + box.width) * frame.scale));
		const bottom = Math.min(frame.height, Math.ceil((box.y + offsetY + box.height) * frame.scale));
		if (right > left && bottom > top) rects.push([
			left,
			top,
			right - left,
			bottom - top
		]);
	}
	return rects;
}
// ../../packages/playwright/src/sidecar.ts
/** The sidecar beside a screenshot: `<outDir>/<name>.png.visualtests.json`. */
function sidecarPath(outDir, name) {
	return join(outDir, `${name}.png${SIDECAR_SUFFIX}`);
}
async function writeCapture(outDir, name, bytes, entry, test, logicalName = name) {
	const png = join(outDir, `${name}.png`);
	const sidecar = sidecarPath(outDir, name);
	const directory = dirname(png);
	await mkdir(directory, { recursive: true });
	await clearCaseVariants(outDir, name, test);
	const token = randomBytes(12).toString("base64url");
	const pngTemp = join(directory, `.p${token}.tmp`);
	const sidecarTemp = join(directory, `.s${token}.tmp`);
	const content = {
		version: 2,
		name: logicalName,
		sha256: createHash("sha256").update(bytes).digest("hex"),
		...entry,
		...test ? { test } : {}
	};
	try {
		await writeFile(sidecarTemp, `${JSON.stringify(content, null, "	")}\n`);
		await writeFile(pngTemp, bytes);
		await rename(sidecarTemp, sidecar);
		await rename(pngTemp, png);
	} finally {
		await rm(sidecarTemp, { force: true });
		await rm(pngTemp, { force: true });
	}
	return {
		path: png,
		sidecar: content
	};
}
/**
* A name differing only in case is one file on macOS and Windows, so this screenshot would land on
* the other one. In a test's own output folder the other is this test's: refused. Elsewhere (Ladle's
* `--out`, `screenshot()` on its own) it is left from an earlier capture: removed, with its PNG.
*/
async function clearCaseVariants(outDir, name, test) {
	for (const other of await namesLike(outDir, name)) {
		if (other === name) continue;
		if (test) throw new Error(`screenshot "${name}" differs only in case from "${other}", which this test took: macOS and Windows store them as one file; rename one`);
		await rm(join(outDir, `${other}.png`), { force: true });
		await rm(sidecarPath(outDir, other), { force: true });
	}
}
/**
* The names on disk equal to `name` ignoring case, each path segment matched separately: on a
* case-sensitive file system `Pages/home` and `pages/home` can both exist.
*/
async function namesLike(outDir, name) {
	const segments = name.split("/");
	let found = [""];
	for (const [index, segment] of segments.entries()) {
		const last = index === segments.length - 1;
		const next = /* @__PURE__ */ new Set();
		for (const prefix of found) for (const entry of await readdir(join(outDir, prefix), { withFileTypes: true })) {
			const stem = last ? screenshotStem(entry.name) : entry.isDirectory() ? entry.name : void 0;
			if (stem?.toLowerCase() === segment.toLowerCase()) next.add(prefix ? `${prefix}/${stem}` : stem);
		}
		found = [...next];
	}
	return found;
}
/** `home` for `home.png` and `home.png.visualtests.json`; undefined for any other file. */
function screenshotStem(file) {
	return /^(.+)\.png(\.visualtests\.json)?$/.exec(file)?.[1];
}
// ../../packages/playwright/src/stabilize.ts
const ignoreError = () => {};
/** Strip credentials, query strings, fragments and data payloads from a URL before reporting it. */
function sanitizeUrl(raw) {
	try {
		const parsed = new URL(raw);
		if (parsed.protocol === "data:") return `data:${parsed.pathname.split(/[;,]/, 1)[0].slice(0, 43)}`;
		return parsed.origin === "null" ? `${parsed.protocol}${parsed.pathname}` : `${parsed.origin}${parsed.pathname}`;
	} catch {
		return raw.split(/[?#]/)[0];
	}
}
const active = /* @__PURE__ */ new WeakMap();
const CLEANUP_MS = 250;
const RESTORE_MS = 1e3;
async function stabilizeCapture(page, options, target, crop, fullPage = true) {
	if (active.has(page)) throw new Error("This page already has an active capture. Finish the active capture or use a new page.");
	const id = randomUUID();
	active.set(page, id);
	try {
		return await prepare(page, id, options, target, crop, fullPage);
	} catch (error) {
		return restoreAfterFailure(page, error);
	}
}
/** Keep the original error and its stack even if cleanup needs a retry. */
async function restoreAfterFailure(page, error) {
	try {
		await restore(page);
	} catch (cleanup) {
		throw new AggregateError([error, cleanup], `${String(error)}. ${String(cleanup)}`, { cause: error });
	}
	throw error;
}
async function prepare(page, id, options, target, readCrop, fullPage) {
	const failedFrames = /* @__PURE__ */ new Set();
	const assetTimeout = options.assetTimeout ?? 1e4;
	if (!Number.isFinite(assetTimeout) || assetTimeout <= 0 || assetTimeout > 0x7fffffff) throw new Error("assetTimeout must be a positive duration no greater than 2147483647 ms");
	const main = page.mainFrame();
	const captureCrop = async () => await readCrop?.() ?? (fullPage ? void 0 : await viewportBox(page));
	const apply = (mode, crop) => runOnFrames(page, failedFrames, async (frame) => {
		const checkMedia = !crop || await frameIntersects(frame, page, crop);
		const applied = await withinValue(frame.evaluate(applyCapture(id, mode, frame === main ? crop : void 0, checkMedia)), Math.max(CLEANUP_MS, assetTimeout));
		if (!applied) throw new Error("Could not prepare the frame for capture");
		return applied;
	});
	const stop = async (script) => Promise.all(page.frames().map((frame) => withinValue(frame.evaluate(forCapture(id, script)), CLEANUP_MS).catch(ignoreError)));
	await apply("prepare");
	const position = async () => {
		if (!target) return;
		await apply("preview");
		if (!await target.isVisible()) {
			await target.waitFor({ state: "attached" });
			await apply("preview");
			await target.waitFor({ state: "visible" });
		}
		await target.scrollIntoViewIfNeeded();
		if (!await withinValue(target.evaluate(forCapture(id, "new Promise(resolve => {\n	const state = window.__visualtestsCapture;\n	state.cancelRenderWait?.();\n	const finish = (rendered) => {\n		observer.disconnect();\n		if (state.cancelRenderWait === cancel) state.cancelRenderWait = null;\n		resolve(rendered);\n	};\n	const cancel = () => finish(false);\n	const observer = new IntersectionObserver(() => finish(true));\n	state.cancelRenderWait = cancel;\n	observer.observe(document.documentElement);\n})")), Math.max(CLEANUP_MS, assetTimeout))) throw new Error("Timed out waiting for the capture target's scroll to settle");
	};
	let mediaBudget = assetTimeout;
	const withinMedia = async (work) => {
		const started = performance.now();
		const result = await withinValue(work, mediaBudget);
		mediaBudget = Math.max(0, mediaBudget - (performance.now() - started));
		return result;
	};
	const seekVideos = async (crop, mode) => {
		if (mode !== "new") await apply("prepare");
		return (await withinMedia(runOnFrames(page, failedFrames, async (frame) => {
			if (crop && !await frameIntersects(frame, page, crop)) return true;
			const scope = frame === main ? crop : void 0;
			return frame.evaluate(forCapture(id, prepareVideos(scope, mode)));
		})))?.every(Boolean);
	};
	const initialVideo = target ? await seekVideos(void 0, "metadata") : true;
	const cancelled = initialVideo === void 0 ? await stop(STOP_MEDIA) : void 0;
	const fontStarted = performance.now();
	const fontsReady = await within(main.evaluate(forCapture(id, WAIT_FOR_FONTS)), assetTimeout);
	const assetBudget = Math.max(0, assetTimeout - (performance.now() - fontStarted));
	await position();
	const video = cancelled ? void 0 : await seekVideos(await captureCrop(), "crop");
	let mediaSettled = initialVideo === true && video === true;
	let mediaTimedOut = video === void 0;
	const sample = async () => {
		await position();
		let ready = await apply("sample", await captureCrop());
		if (!mediaTimedOut && ready.includes("media-unprepared")) {
			const prepared = await seekVideos(await captureCrop(), "new");
			mediaTimedOut = prepared === void 0;
			ready = await apply("sample", await captureCrop());
			return prepared === true && ready.every((result) => result === true);
		}
		return ready.every((result) => result === true);
	};
	mediaSettled = await sample() && mediaSettled;
	const assetCrop = await captureCrop();
	const checkedAssets = await documentCrop(page, assetCrop);
	const assetsLoaded = fontsReady && await within(runOnFrames(page, failedFrames, async (frame) => {
		if (assetCrop && !await frameIntersects(frame, page, assetCrop)) return;
		if (frame !== main) await frame.evaluate(forCapture(id, "(async () => { await document.fonts.ready; })()"));
		await frame.evaluate(forCapture(id, waitForAssets(frame === main ? assetCrop : void 0)));
	}), assetBudget);
	if (!assetsLoaded) await stop(STOP_ASSETS);
	const crop = await captureCrop();
	const inspected = await documentCrop(page, crop);
	const frames = page.frames();
	const inspect = async (frame) => {
		if (crop && !await frameIntersects(frame, page, crop)) return [];
		const images = prepareImages(Math.floor(64 / frames.length), Math.floor(33554432 / frames.length), frame === main ? crop : void 0);
		return frame.evaluate(forCapture(id, images));
	};
	const mediaReports = mediaTimedOut ? void 0 : await withinMedia(runOnFrames(page, failedFrames, inspect, frames));
	const reports = mediaReports ?? cancelled ?? await stop("(() => {\n	const state = window.__visualtestsCapture;\n	state.media.abort();\n	return Array.from(state.animated.values());\n})()");
	mediaTimedOut = !mediaReports;
	const refreshSample = async () => {
		stabilized.mediaSettled = await sample() && stabilized.mediaSettled;
		stabilized.unstabilizedFrames = [...failedFrames].sort();
		if (mediaTimedOut && !stabilized.timedOut.includes("media")) {
			stabilized.timedOut.push("media");
			await stop(STOP_MEDIA);
		}
	};
	const beforeSample = async () => {
		await refreshSample();
		const area = await captureCrop();
		return (await runOnFrames(page, failedFrames, async (frame) => {
			if (area && !await frameIntersects(frame, page, area)) return true;
			return frame.evaluate(forCapture(id, assetsCovered(frame === main ? area : void 0)));
		})).every(Boolean);
	};
	const animatedByKey = /* @__PURE__ */ new Map();
	for (const list of reports) {
		if (!list) continue;
		for (const item of list) {
			const src = sanitizeUrl(item.src);
			animatedByKey.set(`${src}|${item.frozen}`, {
				src,
				frozen: item.frozen
			});
		}
	}
	const animatedImages = [...animatedByKey.values()].sort((a, b) => a.src.localeCompare(b.src));
	const timedOut = [];
	if (!assetsLoaded) timedOut.push("assets");
	if (!mediaReports) timedOut.push("media");
	const stabilized = {
		assetTimeout,
		assetsLoaded,
		mediaSettled,
		animatedImages,
		unstabilizedFrames: [...failedFrames].sort(),
		timedOut
	};
	if (!readCrop) await refreshSample();
	return {
		stabilized,
		beforeSample,
		inspected,
		assetCrop: checkedAssets
	};
}
async function documentCrop(page, crop) {
	if (!crop) return void 0;
	const [, , , , , scrollX, scrollY] = await geometry(page);
	return {
		...crop,
		x: crop.x + scrollX,
		y: crop.y + scrollY
	};
}
async function viewportBox(page) {
	const [, , width, height] = await geometry(page);
	return {
		x: 0,
		y: 0,
		width,
		height
	};
}
async function frameIntersects(frame, page, crop) {
	if (frame === page.mainFrame()) return true;
	const element = await frame.frameElement();
	try {
		const box = await element.boundingBox();
		return !!box && box.x < crop.x + crop.width && box.x + box.width > crop.x && box.y < crop.y + crop.height && box.y + box.height > crop.y;
	} finally {
		await element.dispose();
	}
}
/**
* Restore temporary capture-only changes applied by `stabilize`: adopted stylesheets in the
* document, open shadow roots and child frames; SVG SMIL timelines and paused state; videos;
* and frozen animated images.
*/
async function restore(page) {
	const id = active.get(page);
	if (!id) return;
	const script = restoreCapture(id);
	const cleanup = page.frames().map(async (frame) => {
		try {
			await frame.evaluate(script);
			return true;
		} catch {
			return frame.isDetached();
		}
	});
	if (!(await withinValue(Promise.all(cleanup), RESTORE_MS))?.every(Boolean)) throw new Error("Could not confirm capture cleanup. Use a new page before capturing again.");
	if (active.get(page) === id) active.delete(page);
}
function geometry(page) {
	return page.evaluate(PAGE_GEOMETRY);
}
async function runOnFrames(page, failed, run, frames = page.frames()) {
	const main = page.mainFrame();
	const results = [];
	await Promise.all(frames.map(async (frame) => {
		if (frame === main) {
			results.push(await run(frame));
			return;
		}
		try {
			results.push(await run(frame));
		} catch {
			failed.add(sanitizeUrl(frame.url()));
		}
	}));
	return results;
}
/** Whether `promise` resolves within `ms`; it rejecting (the page closed, say) still throws. */
async function within(promise, ms) {
	return await withinValue(promise.then(() => true), ms) === true;
}
/**
* `promise`'s value if it resolves within `ms`, or `undefined` on timeout; rejections before the
* deadline still throw, while late rejections after timeout are swallowed so they don't become
* unhandled rejections when the page closes.
*/
async function withinValue(promise, ms) {
	let timer;
	const timeout = new Promise((resolve) => {
		timer = setTimeout(() => resolve(void 0), ms);
	});
	try {
		return await Promise.race([promise, timeout]);
	} finally {
		clearTimeout(timer);
	}
}
/**
* Freeze the sources of nondeterminism a page reads: `Date` (and, with `timers`, the timers too)
* through Playwright's clock, and `Math.random` with a seeded generator. Call it before
* `page.goto`: scripts that already ran have already read the clock.
*/
async function freeze(page, options = {}) {
	const time = options.time ?? "2026-01-01T00:00:00Z";
	if (options.timers) {
		await page.clock.install({ time });
		await page.clock.pauseAt(time);
	} else await page.clock.setFixedTime(time);
	if (options.random !== false) await page.addInitScript({ content: seededRandom(options.random ?? 1) });
}
// ../../packages/playwright/src/screenshot.ts
/** Characters Windows doesn't allow in a file name; `/` separates folders everywhere. */
const NOT_ON_WINDOWS = /[:*?<>|\\"]/;
function screenshotNameError(name) {
	if (!ScreenshotNameSchema.safeParse(name).success || name.split("/").some((part) => part === "." || part === "..")) return `invalid screenshot name ${JSON.stringify(name)}: use printable path segments like "pages/home"`;
	const bad = NOT_ON_WINDOWS.exec(name)?.[0];
	if (bad !== void 0) return `invalid screenshot name ${JSON.stringify(name)}: ${JSON.stringify(bad)} can't be in a file name on Windows (nor can : * ? < > | \\ or ")`;
}
/** The fixture can also attach the already-masked samples to the runner's report on a warning. */
async function captureScreenshot(page, name, options, report, diskName = name) {
	const nameError = screenshotNameError(name);
	if (nameError) throw new Error(nameError);
	const outDir = options.outDir ?? "visualtests";
	const fullPage = options.fullPage ?? false;
	const renderer = RendererEnvironmentSchema.nullable().parse(options.rendererEnvironment ?? null);
	const surface = captureSurface(page, name, fullPage, options.target);
	const { stabilized, beforeSample, inspected, assetCrop } = await stabilizeCapture(page, options, surface.target, surface.bounds, fullPage);
	let saved;
	let first;
	let motion;
	let assetsChecked = true;
	try {
		const mask = (options.mask ?? []).map((target) => locate(page, target));
		const ignored = (options.ignore ?? []).map((target) => locate(page, target));
		const hasRegions = mask.length + ignored.length > 0;
		const measure = async (beforeScreenshot) => {
			const crop = await surface.bounds(beforeScreenshot || hasRegions);
			const masks = await boxesOf(mask);
			const boxes = await boxesOf(ignored);
			const [, , iw, ih, dpr, scrollX, scrollY] = await geometry(page);
			const observed = surface.target ? crop : {
				x: 0,
				y: 0,
				width: iw,
				height: ih
			};
			const documentBox = observed && {
				...observed,
				x: observed.x + scrollX,
				y: observed.y + scrollY
			};
			if (!sameCrop(inspected, documentBox)) stabilized.mediaSettled = false;
			assetsChecked &&= sameCrop(assetCrop, documentBox);
			return {
				masks,
				boxes,
				iw,
				ih,
				dpr,
				scrollX,
				scrollY,
				crop
			};
		};
		const sample = async () => {
			assetsChecked = await beforeSample() && assetsChecked;
			const before = await measure(true);
			const externalMedia = await externalMediaInCapture(page, before.crop ?? null, fullPage);
			const bytes = await surface.screenshot(mask);
			const png = readPngHeader(bytes);
			if (!png.ok) {
				const fix = fullPage ? "Set fullPage: false to capture the viewport (for Ladle, set it in the story's meta.visualtests), or reduce the viewport or device scale." : "Reduce the viewport, target size or device scale.";
				await writeCapture(outDir, diskName, bytes, { ignore: [] }, options.test, name);
				throw new Error(`${name}: ${png.error}. ${fix}`);
			}
			const { width, height } = png.header;
			if (bytes.length > LIMITS.maxPngBytes) {
				await writeCapture(outDir, diskName, bytes, { ignore: [] }, options.test, name);
				throw new Error(`${name}: ${width}x${height} PNG is ${bytes.length} bytes, over the ${LIMITS.maxPngBytes} byte limit. Capture a smaller area or reduce the device scale.`);
			}
			const rects = (measurement) => {
				const { masks, boxes, scrollX, scrollY, dpr } = measurement;
				const frame = {
					fullPage,
					scrollX,
					scrollY,
					crop: measurement.crop,
					scale: dpr,
					width,
					height
				};
				const painted = toIgnoreRects(masks, frame);
				const ignore = [...painted, ...toIgnoreRects(boxes, frame)];
				checkIgnoreLimit(name, ignore);
				return {
					masks: painted,
					ignore
				};
			};
			const { masks, ignore } = rects(before);
			const after = fullPage && !hasRegions ? before : await measure(false);
			const finalRects = rects(after);
			const moved = !sameRects(masks, finalRects.masks) || !sameRects(ignore, finalRects.ignore);
			const start = documentOrigin({
				...before,
				fullPage
			}), end = documentOrigin({
				...after,
				fullPage
			});
			const origin = before.crop && !after.crop || start[0] !== end[0] || start[1] !== end[1] ? null : start;
			if (moved && before.crop) throw new Error(`${name}: mask or ignore coordinates changed during element capture; wait for the layout to settle`);
			return {
				bytes,
				width,
				height,
				masks,
				ignore: moved ? [] : ignore,
				moved,
				origin,
				externalMedia,
				innerWidth: before.iw,
				innerHeight: before.ih,
				scale: before.dpr
			};
		};
		first = await sample();
		saved = options.checkStability === false ? first : await sample();
		if (first.moved || saved.moved || !sameRects(first.masks, saved.masks) || !sameRects(first.ignore, saved.ignore)) motion = "geometry_changed";
		else motion = first === saved ? "unchecked" : frameMotion(first.bytes, saved.bytes, saved.ignore);
	} catch (error) {
		return restoreAfterFailure(page, error);
	}
	await restore(page);
	const { bytes, width, height, ignore, innerWidth, innerHeight, scale, origin } = saved;
	const animatedMeta = formatAnimatedImagesMeta(stabilized.animatedImages);
	const meta = {
		viewport: `${innerWidth}x${innerHeight}`,
		...animatedMeta ? { animated_images: animatedMeta } : {},
		...options.meta
	};
	const unmet = [];
	if (!assetsChecked && stabilized.assetsLoaded) unmet.push("assets");
	if (!stabilized.mediaSettled && !stabilized.timedOut.includes("media")) unmet.push("media");
	const evidence = {
		version: 1,
		target: surface.kind,
		width,
		height,
		environment: captureEnvironment(page, innerWidth, innerHeight, scale, renderer),
		geometry: {
			document_origin_css: origin,
			device_scale_factor: scale
		},
		frames_sampled: first === saved ? 1 : 2,
		readiness: {
			checked: ["assets", "media"],
			unmet: unmet.length ? unmet : void 0,
			settings: {
				assetTimeout: stabilized.assetTimeout,
				networkIdleTimeout: null,
				layoutChecks: null,
				layoutInterval: null,
				settleMs: null,
				settleTimeout: null
			},
			timed_out: stabilized.timedOut,
			application: "unknown",
			unstabilized_frames: stabilized.unstabilizedFrames.length || void 0,
			unfrozen_images: stabilized.animatedImages.filter((image) => !image.frozen).length || void 0
		},
		motion,
		...saved.externalMedia.length ? { external_media: saved.externalMedia } : {}
	};
	const unstable = motion === "outside_ignore" || motion === "geometry_changed" || motion === "unavailable";
	const { path, sidecar } = await writeCapture(outDir, diskName, bytes, {
		ignore,
		meta,
		capture_evidence: evidence,
		ladle: options.ladle,
		storybook: options.storybook,
		rerun: report?.rerun,
		...unstable ? { unstable } : {}
	}, options.test, name);
	if (report && (unstable || stabilized.timedOut.length || unmet.length || evidence.readiness.unstabilized_frames || evidence.readiness.unfrozen_images)) {
		await report.attach(`${name} capture diagnostics`, {
			body: JSON.stringify(captureReport(sidecar, name)),
			contentType: "application/json"
		});
		if (report.images !== false) {
			if (evidence.frames_sampled === 2) await report.attach(`${name} first frame`, {
				body: Buffer.from(first.bytes.buffer, first.bytes.byteOffset, first.bytes.byteLength),
				contentType: "image/png"
			});
			await report.attach(`${name} captured frame`, {
				body: Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength),
				contentType: "image/png"
			});
		}
	}
	return {
		name,
		path,
		width,
		height,
		ignore,
		meta,
		unstable,
		stabilized,
		evidence
	};
}
function checkIgnoreLimit(name, ignore) {
	if (ignore.length > LIMITS.ignoreRectsPerScreenshot) throw new Error(`${name}: ${ignore.length} ignore rectangles; the service accepts ${LIMITS.ignoreRectsPerScreenshot}. Mask a common parent instead`);
}
/** Format unfrozen animated images for sidecar metadata, advising the caller to mask them. */
function formatAnimatedImagesMeta(images) {
	const unfrozen = images.filter((image) => !image.frozen);
	if (unfrozen.length === 0) return void 0;
	return `mask: ${unfrozen.length} unfrozen animated image(s)`;
}
function locate(page, target) {
	return typeof target === "string" ? page.locator(target) : target;
}
/** An unbounded inspection has no locator crop to compare. */
function sameCrop(before, after) {
	return !before || !!after && before.x === after.x && before.y === after.y && before.width === after.width && before.height === after.height;
}
function externalMediaInCapture(page, crop, fullPage) {
	return page.evaluate(externalMediaSource(crop, fullPage, 8));
}
/** Where Playwright takes the PNG and, for a locator, where its crop lies in the viewport. */
function captureSurface(page, name, fullPage, selector) {
	const target = selector === void 0 ? void 0 : locate(page, selector);
	if (target && fullPage) throw new Error(`${name}: target and fullPage cannot be used together`);
	if (target && target.page() !== page) throw new Error(`${name}: capture target belongs to another page`);
	return {
		target,
		kind: target ? "locator" : fullPage ? "full_page" : "viewport",
		async bounds(required = true) {
			if (!target) return void 0;
			const box = required ? await target.boundingBox() : await observedBox(target);
			if (!box && required) throw new Error(`${name}: capture target is no longer visible`);
			return box ?? void 0;
		},
		screenshot(mask) {
			const options = {
				animations: "allow",
				caret: "hide",
				scale: "device",
				mask
			};
			return target ? target.screenshot(options) : page.screenshot({
				...options,
				fullPage
			});
		}
	};
}
/** Read the current match without waiting for a vanished locator to reappear. */
async function observedBox(locator) {
	const elements = await locator.elementHandles();
	try {
		const [only] = elements;
		return only && elements.length === 1 ? await only.boundingBox() : null;
	} finally {
		await Promise.all(elements.map((element) => element.dispose()));
	}
}
/** The boxes of every visible element the locators match, in viewport CSS pixels. */
async function boxesOf(locators) {
	const boxes = [];
	for (const locator of locators) for (const element of await locator.all()) {
		const box = await element.boundingBox();
		if (box) boxes.push(box);
	}
	return boxes;
}
function captureEnvironment(page, width, height, scale, renderer) {
	const browser = page.context().browser();
	return {
		browser: browser ? CaptureBrowserSchema.safeParse({
			name: browser.browserType().name(),
			version: browser.version()
		}).data ?? null : null,
		viewport: {
			width,
			height,
			device_scale_factor: scale
		},
		runner: {
			os: platform(),
			os_release: RendererEnvironmentSchema.shape.os_release.safeParse(release()).data ?? null,
			arch: arch()
		},
		renderer
	};
}
// ../../packages/playwright/src/serve.ts
const TYPES = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".mjs": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".json": "application/json",
	".svg": "image/svg+xml",
	".png": "image/png",
	".jpg": "image/jpeg",
	".gif": "image/gif",
	".webp": "image/webp",
	".webm": "video/webm",
	".mp4": "video/mp4",
	".woff2": "font/woff2",
	".woff": "font/woff",
	".webmanifest": "application/manifest+json"
};
/**
* Serve a static build (such as `ladle build`'s output) on a free port on 127.0.0.1. `/` serves
* `index.html`; anything outside the directory or missing is a 404.
*/
async function serveStatic(dir) {
	const root = await realpath(resolve(dir));
	let refusedAsset;
	const pending = /* @__PURE__ */ new Set();
	const server = createServer((request, response) => {
		const task = respond(root, request, response, (pathname) => {
			refusedAsset = pathname;
		});
		pending.add(task);
		task.finally(() => pending.delete(task));
	});
	await new Promise((done) => server.listen(0, "127.0.0.1", done));
	const { port } = server.address();
	return {
		get refusedAsset() {
			return refusedAsset;
		},
		url: `http://127.0.0.1:${port}/`,
		close: async () => {
			await new Promise((done) => {
				server.close(() => done());
				server.closeAllConnections();
			});
			await Promise.all(pending);
		}
	};
}
/** Answers one request; never rejects, so the server's listener can ignore its promise. */
async function respond(root, request, response, refuse) {
	try {
		const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
		const asset = join(root, pathname.endsWith("/") ? `${pathname}index.html` : pathname);
		const withinBuild = (path) => {
			if (!path.startsWith(root + sep)) {
				refuse(pathname);
				throw new Error("outside the build");
			}
			return path;
		};
		const path = withinBuild(await realpath(withinBuild(asset)));
		const body = await readFile(path);
		response.writeHead(200, { "content-type": TYPES[extname(asset)] ?? "application/octet-stream" });
		response.end(body);
	} catch {
		response.writeHead(404, { "content-type": "text/plain" });
		response.end("not found");
	}
}
// ../../packages/playwright/src/story-output.ts
/** Stage on the destination volume. Both ".vt/new" and ".vt/old" are as short as "stories",
* including the separator, so a suite that fits at its final path also fits while it is moved. */
async function publishStorySuite(outDir, render, allowPartialFirstCapture = false) {
	const live = join(outDir, "stories");
	const work = join(outDir, ".vt");
	const stage = join(work, "new");
	const backup = join(work, "old");
	await mkdir(dirname(live), { recursive: true });
	await mkdir(work);
	let state = "staging";
	try {
		await writeFile(join(work, LADLE_CAPTURE_MARKER), "");
		await mkdir(stage);
		const complete = await render(stage);
		const previous = lstatSync(live, { throwIfNoEntry: false });
		if (!complete && (previous || !allowPartialFirstCapture)) return { published: false };
		if (previous) {
			await rename(live, backup);
			state = "backed-up";
		}
		try {
			await rename(stage, live);
		} catch (error) {
			if (previous) {
				await rename(backup, live);
				state = "staging";
			}
			throw error;
		}
		state = "published";
	} finally {
		if (state === "staging") {
			await rm(stage, {
				recursive: true,
				force: true
			});
			await rm(work, {
				recursive: true,
				force: true
			});
		}
	}
	try {
		await rm(backup, {
			recursive: true,
			force: true
		});
		await rm(work, {
			recursive: true,
			force: true
		});
		return { published: true };
	} catch (error) {
		return {
			published: true,
			cleanupWarning: `Published ${live}. Cleanup of ${work} failed: ${error.message}. Move the remaining workspace outside the output before retrying or uploading.`
		};
	}
}
// ../../packages/playwright/src/story-capture.ts
const ViewportSchema = object({
	name: string().regex(/^[\w.-]+$/),
	width: number$1().int().positive(),
	height: number$1().int().positive(),
	/** Device pixels per CSS pixel (default 1). */
	deviceScaleFactor: number$1().positive().optional()
});
function viewportSpec({ name, width, height, deviceScaleFactor }) {
	return `${name}=${width}x${height}${deviceScaleFactor === void 0 ? "" : `@${deviceScaleFactor}`}`;
}
const DEFAULT_VIEWPORTS = [{
	name: "desktop",
	width: 1280,
	height: 800
}];
/**
* What a story can set under `meta.visualtests`, in the story file:
*
* ```tsx
* export default { meta: { visualtests: { viewports: ["desktop"] } } } satisfies StoryDefault;
* Clock.meta = { visualtests: { mask: [".clock"], waitFor: ".chart svg" } };
* Broken.meta = { visualtests: { skip: "flaky until #12 lands" } };
* ```
*
* Ladle reads `meta` statically, so it must be a literal.
*/
const StoryOptionsSchema = object({
	/** Don't capture this story; a string says why. */
	skip: union([boolean(), string()]).optional(),
	/** Viewport names from the capture's list, or viewports of the story's own. */
	viewports: array(union([string(), ViewportSchema])).min(1).optional(),
	/** Selectors painted over and ignored by the comparison. */
	mask: array(string()).optional(),
	/** Selectors ignored by the comparison but left visible. */
	ignore: array(string()).optional(),
	/** A selector that must be present before capture, for stories that load something themselves. */
	waitFor: string().optional(),
	/** Capture the viewport only, rather than the whole page. */
	fullPage: boolean().optional()
}).strict();
async function runStoryCapture(options, launchBrowser, adapter) {
	const log = options.log ?? (() => {});
	checkSource(options);
	const concurrency = options.concurrency ?? 4;
	if (!Number.isSafeInteger(concurrency) || concurrency < 1) throw new Error("concurrency must be a positive integer");
	const browser = options.browser ?? await launchBrowser();
	let server;
	try {
		server = options.buildDir ? await serveStatic(options.buildDir) : void 0;
		const base = server?.url ?? options.url;
		const { tasks, skipped, failed, storyCount, matchingCount } = planStories(await loadStories(base, adapter), options, adapter.defaultNamedViewports);
		if (options.shard) {
			const { index, total } = options.shard;
			log(`${adapter.name} shard ${index}/${total}: ${storyCount} of ${matchingCount} matching stories`);
		}
		const result = {
			captured: [],
			skipped,
			failed
		};
		if (!tasks.length) {
			if (failed.length) return result;
			if (!options.shard) throw new Error("No screenshots are selected. Check the story filters and skips.");
		}
		log(`Capturing ${tasks.length} screenshot(s) of ${storyCount} stories`);
		const publication = await publishStorySuite(options.outDir, async (stage) => {
			await checkDestinationLengths(options.outDir, stage, tasks);
			await pool(tasks, concurrency, async (task) => {
				const { name } = task;
				let shot;
				try {
					shot = await captureStory(browser, base, task, {
						...options,
						outDir: stage
					}, adapter);
				} catch (error) {
					result.failed.push({
						name,
						error: error.message
					});
					log(`failed ${name}: ${error.message}`);
					return;
				}
				result.captured.push({
					...shot,
					path: join(options.outDir, `${name}.png`)
				});
				log(`${shot.unstable ? "unstable " : ""}${name}`);
			});
			if (server) {
				await server.close();
				const refused = server.refusedAsset;
				server = void 0;
				if (refused) throw new Error(`${adapter.name} requested ${JSON.stringify(refused)}, which resolves outside the build. Include the asset in the build directory.`);
			}
			return result.failed.length === 0;
		}, adapter.allowPartialFirstCapture);
		if (publication.cleanupWarning) result.cleanupWarning = publication.cleanupWarning;
		if (!publication.published) {
			result.captured = [];
			log("Capture stopped before publishing the stories directory.");
		}
		const byName = (a, b) => a.name < b.name ? -1 : 1;
		result.captured.sort(byName);
		result.failed.sort(byName);
		return result;
	} finally {
		await server?.close();
		if (!options.browser) await browser.close();
	}
}
function checkSource(options) {
	if (!options.url === !options.buildDir) throw new Error("give exactly one of `url` and `buildDir`");
}
async function loadStories(url, source) {
	const index = new URL(source.indexFile, url);
	const response = await fetch(index);
	if (!response.ok) throw new Error(`${index}: ${response.status}; is this a ${source.name}?`);
	return source.parseIndex(await response.text(), index.href);
}
/** List screenshot names without starting a browser or serving a local build. */
async function listStoryCaptures(options, source) {
	checkSource(options);
	const file = join(options.buildDir ?? "", source.indexFile);
	const { tasks, skipped, failed } = planStories(options.buildDir ? source.parseIndex(new TextDecoder().decode(await readFile(file)), file) : await loadStories(options.url, source), options, source.defaultNamedViewports);
	return {
		screenshots: tasks.map(({ name }) => name).sort(),
		skipped,
		failed
	};
}
function validateStoryShard({ index, total }) {
	if (!(Number.isInteger(index) && Number.isInteger(total) && index >= 1 && index <= total && total <= LIMITS.maxShards)) throw new Error(`expected a shard index from 1 through total, with total at most ${LIMITS.maxShards}`);
}
function storyShard(id, total) {
	let hash = 0x811c9dc5;
	for (const byte of new TextEncoder().encode(id)) hash = Math.imul(hash ^ byte, 16777619);
	return (hash >>> 0) % total + 1;
}
function planStories(stories, options, defaultNamedViewports = DEFAULT_VIEWPORTS) {
	const viewports = options.viewports ?? DEFAULT_VIEWPORTS;
	const namedViewports = options.viewports ?? defaultNamedViewports;
	const modes = options.modes ?? [void 0];
	const skipped = [];
	const failed = [];
	const tasks = [];
	const paths = [];
	const matching = stories.filter(({ id }) => selected(id, options.include, options.exclude));
	if (!matching.length && (options.include?.length || options.exclude?.length)) throw new Error("no stories match the include/exclude filters. Run --list without filters to see available story IDs.");
	const { shard } = options;
	if (shard) validateStoryShard(shard);
	let storyCount = 0;
	for (const story of matching) {
		const onShard = !shard || storyShard(story.id, shard.total) === shard.index;
		if (onShard) storyCount++;
		const parsed = StoryOptionsSchema.safeParse(story.options);
		if (!parsed.success) {
			if (onShard) failed.push({
				name: `stories/${story.id}`,
				error: `invalid meta.visualtests: ${prettifyError(parsed.error)}`
			});
			continue;
		}
		if (parsed.data.skip) {
			if (onShard) skipped.push(story.id);
			continue;
		}
		const chosen = storyViewports(parsed.data, viewports, namedViewports);
		if (typeof chosen === "string") {
			if (onShard) failed.push({
				name: `stories/${story.id}`,
				error: chosen
			});
			continue;
		}
		for (const { viewport, mode } of modes.flatMap((mode) => chosen.map((viewport) => ({
			viewport,
			mode
		})))) {
			const name = `stories/${story.id}/${mode ? `${mode.name}/` : ""}${viewport.name}`;
			const tooLong = `${name}.png${SIDECAR_SUFFIX}`.split("/").some((part) => Buffer.byteLength(part) > 255);
			const error = screenshotNameError(name) ?? (tooLong ? "PNG and sidecar path components must each fit in 255 UTF-8 bytes" : void 0);
			if (error) {
				if (onShard) failed.push({
					name,
					error
				});
				continue;
			}
			paths.push({ name });
			if (onShard) tasks.push({
				...story,
				name,
				options: parsed.data,
				viewport,
				mode
			});
		}
	}
	checkOutputPaths(paths);
	return {
		tasks,
		skipped,
		failed,
		storyCount,
		matchingCount: matching.length
	};
}
/** Check every planned file before capture can replace the previous output. */
function checkOutputPaths(tasks) {
	const files = /* @__PURE__ */ new Map();
	for (const { name } of tasks) {
		const png = `${name}.png`;
		const key = outputPathKey(png);
		const previous = files.get(key);
		if (previous !== void 0) throw new Error(`duplicate screenshot path "${png}" conflicts with "${previous}"`);
		files.set(key, png);
		files.set(key + SIDECAR_SUFFIX, png + SIDECAR_SUFFIX);
	}
	for (const path of files.values()) for (let parent = dirname(normalize(path)); parent !== "."; parent = dirname(parent)) {
		const file = files.get(outputPathKey(parent));
		if (file !== void 0) throw new Error(`planned file "${file}" is also required as a directory for "${path}"`);
	}
}
/** Probe the longest final paths on the capture host. POSIX counts bytes and Windows counts UTF-16 units.
* The temporary files share the sidecar's directory and fit within its path length. */
async function checkDestinationLengths(outDir, stage, tasks) {
	let longestByBytes = "";
	let longestByUnits = "";
	let maxBytes = 0;
	for (const { name } of tasks) {
		const path = sidecarPath(outDir, name);
		const bytes = Buffer.byteLength(path);
		if (bytes > maxBytes) {
			maxBytes = bytes;
			longestByBytes = path;
		}
		if (path.length > longestByUnits.length) longestByUnits = path;
	}
	if (!longestByUnits) return;
	const stories = join(outDir, "stories");
	for (const target of /* @__PURE__ */ new Set([longestByBytes, longestByUnits])) {
		const path = join(stage, relative(stories, target));
		await mkdir(dirname(path), { recursive: true });
		try {
			await lstat(path);
		} catch (error) {
			if (error.code !== "ENOENT") throw error;
		}
	}
}
function outputPathKey(destination) {
	return c(toUSVString(normalize(destination)).normalize("NFD")).replace(/\p{Default_Ignorable_Code_Point}/gu, "").normalize("NFD");
}
/** Whether a story id passes the include and exclude patterns (`*` matches anything). */
function selected(id, include, exclude) {
	const matches = (pattern) => matchesStoryPattern(id, pattern);
	if (include?.length && !include.some(matches)) return false;
	return !exclude?.some(matches);
}
function matchesStoryPattern(id, pattern) {
	const firstWildcard = pattern.indexOf("*");
	if (firstWildcard === -1) return id === pattern;
	const prefix = pattern.slice(0, firstWildcard);
	const suffix = pattern.slice(pattern.lastIndexOf("*") + 1);
	const end = id.length - suffix.length;
	if (prefix.length > end || !id.startsWith(prefix) || !id.endsWith(suffix)) return false;
	const middle = id.slice(prefix.length, end);
	let from = 0;
	for (const part of pattern.split("*").slice(1, -1)) {
		const index = middle.indexOf(part, from);
		if (index === -1) return false;
		from = index + part.length;
	}
	return true;
}
/** The story's viewports, or an error naming the unknown one. */
function storyViewports(story, viewports, namedViewports = viewports) {
	if (!story.viewports) return [...viewports];
	const chosen = [];
	for (const wanted of story.viewports) {
		if (typeof wanted !== "string") {
			chosen.push(wanted);
			continue;
		}
		const found = namedViewports.find((viewport) => viewport.name === wanted);
		if (!found) return `unknown viewport "${wanted}" in meta.visualtests.viewports (known: ${namedViewports.map((v) => v.name).join(", ")})`;
		chosen.push(found);
	}
	return chosen;
}
async function captureStory(browser, base, task, options, adapter) {
	const { id, name, viewport, mode, options: story } = task;
	const context = await browser.newContext({
		viewport: {
			width: viewport.width,
			height: viewport.height
		},
		deviceScaleFactor: viewport.deviceScaleFactor ?? 1
	});
	try {
		const page = await context.newPage();
		await adapter.watchPage?.(page);
		if (options.freeze !== false) await freeze(page, options.freeze);
		const details = await adapter.openStory(page, base, task, options.timeout ?? 15e3);
		return await captureScreenshot(page, name, {
			outDir: options.outDir,
			fullPage: story.fullPage ?? options.fullPage ?? true,
			mask: story.mask,
			ignore: story.ignore,
			checkStability: options.checkStability,
			rendererEnvironment: options.rendererEnvironment,
			meta: {
				story: id,
				viewport_name: viewport.name,
				...mode && { mode: mode.name }
			},
			...details
		}, void 0, name.slice(8));
	} finally {
		await context.close();
	}
}
/** Run `work` over `items`, at most `limit` at a time. */
async function pool(items, limit, work) {
	let next = 0;
	const worker = async () => {
		while (next < items.length) await work(items[next++]);
	};
	const results = await Promise.allSettled(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, worker));
	for (const result of results) if (result.status === "rejected") throw result.reason;
}
// ../../packages/playwright/src/ladle.ts
const MetaJsonSchema = object({ stories: record(string(), object({
	meta: record(string(), unknown()).optional(),
	filePath: unknown().optional(),
	locStart: unknown().optional()
})) });
const LADLE_NAMED_VIEWPORTS = [...DEFAULT_VIEWPORTS, {
	name: "mobile",
	width: 390,
	height: 844
}];
const ladleSource = {
	name: "Ladle",
	indexFile: "meta.json",
	parseIndex: parseStories,
	defaultNamedViewports: LADLE_NAMED_VIEWPORTS
};
/** Capture the Ladle story suite. A failed refresh preserves the previous suite. */
function runLadleCapture(options, launchBrowser) {
	return runStoryCapture({
		...options,
		modes: void 0
	}, launchBrowser, {
		...ladleSource,
		watchPage: watchStoryPage,
		allowPartialFirstCapture: true,
		async openStory(page, base, story, timeout) {
			const url = new URL(base);
			url.searchParams.set("story", story.id);
			url.searchParams.set("mode", "preview");
			await page.goto(url.toString());
			await waitForStory(page, story.id, story.options.waitFor, timeout);
			const replay = ladleReplay(options, story.options);
			return { ladle: LadleCaptureSchema.safeParse({
				story: story.id,
				location: story.location,
				replay
			}).data };
		}
	});
}
function listLadleCaptures(options) {
	return listStoryCaptures(options, ladleSource);
}
function parseStories(text, source) {
	let meta;
	try {
		meta = JSON.parse(text);
	} catch {}
	const parsed = MetaJsonSchema.safeParse(meta);
	if (!parsed.success) throw new Error(`${source}: not a Ladle meta.json`);
	return Object.entries(parsed.data.stories).map(([id, story]) => ({
		id,
		options: story.meta?.visualtests ?? {},
		location: LadleLocationSchema.safeParse({
			file: story.filePath,
			line: story.locStart
		}).data
	})).sort((a, b) => a.id < b.id ? -1 : 1);
}
function ladleReplay(options, story) {
	const customCrop = options.fullPage === false && story.fullPage === void 0;
	if (options.browser || options.freeze !== void 0 || customCrop) return void 0;
	const source = options.buildDir ? normalize(relative(process.cwd(), options.buildDir)).split(sep).join("/") : options.url;
	return LadleReplaySchema.safeParse({
		source,
		viewports: (options.viewports ?? (story.viewports ? LADLE_NAMED_VIEWPORTS : DEFAULT_VIEWPORTS)).map(viewportSpec),
		timeout: options.timeout,
		single_frame: options.checkStability === false || void 0
	}).data;
}
/**
* Record, from before the page's own scripts run, what `waitForStory` needs to tell a rendered
* story from one still rendering or one that threw. Call it before `page.goto`.
*/
async function watchStoryPage(page) {
	await page.addInitScript({ content: WATCH_PAGE });
}
/**
* Wait until Ladle has rendered the story: `data-storyloaded` set, its Suspense spinner gone (the
* attribute comes first) and React with nothing left queued (the story renders a commit after the
* spinner goes), plus the story's own `waitFor` selector. Throws a clear error for a story Ladle
* can't find, one that threw (uncaught, or caught by Ladle's error boundary, which then renders
* nothing), and one that doesn't finish in time, naming its viewport and what was still unmet. Any
* other failure (the page closed, navigated away or couldn't be evaluated) is rethrown unchanged.
*
* Telling a story that threw, or hasn't rendered yet, from a finished one needs `watchStoryPage`
* before the page loaded; without it, this waits for the attribute and the spinner only.
*/
async function waitForStory(page, id, waitFor, timeout) {
	const because = async () => {
		const first = await page.evaluate(FIRST_ERROR);
		return first ? `: ${first.split("\n")[0]}` : "";
	};
	let state;
	try {
		state = await (await page.waitForFunction(ladleStoryState(waitFor), void 0, {
			timeout,
			polling: 50
		})).jsonValue();
	} catch (error) {
		if (Object(error).name !== "TimeoutError") throw error;
		const { viewport, unmet } = await page.evaluate(ladleStoryUnmet(waitFor));
		const waiting = unmet.join(", ") || "ready only after the deadline";
		throw new Error(`story ${id} didn't finish rendering within ${timeout} ms at ${viewport}: ${waiting}${await because()}`);
	}
	if (state === "not-found") throw new Error(`Ladle has no story ${id}`);
	if (state === "threw") throw new Error(`story ${id} threw${await because()}`);
	if (!await page.evaluate("document.querySelector(\"#ladle-root\")?.childElementCount ?? 0")) {
		const reason = await because();
		throw new Error(reason ? `story ${id} threw${reason}` : `story ${id} rendered nothing`);
	}
}
// ../../packages/playwright/src/storybook.ts
const StoryIndexSchema = object({
	v: literal(5),
	entries: record(string(), object({
		id: string().min(1),
		type: _enum(["story", "docs"]),
		subtype: string().optional(),
		tags: array(string()).optional()
	}))
});
function parseIndex(text, source) {
	let index;
	try {
		index = JSON.parse(text);
	} catch {
		throw new Error(`${source}: not a Storybook index.json`);
	}
	const parsed = StoryIndexSchema.safeParse(index);
	if (!parsed.success) throw new Error(`${source}: expected a Storybook v5 story index from a Storybook 10 or 11 build`);
	const stories = Object.values(parsed.data.entries).filter(({ type, subtype }) => type === "story" && subtype !== "test").map(({ id, tags }) => ({
		id,
		options: { skip: tags !== void 0 && !tags.includes("test") }
	}));
	if (!stories.length) throw new Error(`${source}: no Storybook stories found`);
	return stories;
}
const source = {
	name: "Storybook",
	indexFile: "index.json",
	parseIndex
};
function parseStorybookModes(text) {
	let value;
	try {
		value = JSON.parse(text);
	} catch {
		throw new Error("--modes must be JSON, for example {\"dark\":{\"theme\":\"dark\"}}");
	}
	const parsed = StorybookModesSchema.safeParse(value);
	if (!parsed.success) throw new Error(`Invalid --modes. ${prettifyError(parsed.error).replaceAll("\n", " ")}`);
	const modes = Object.entries(parsed.data);
	if (!modes.length) throw new Error("add at least one named mode to --modes");
	return modes.map(([name, globals]) => ({
		name,
		globals
	}));
}
function listStorybookCaptures(options) {
	return listStoryCaptures(options, source);
}
function runStorybookCapture(options, launchBrowser) {
	const fullPage = options.fullPage ?? false;
	const build = options.buildDir && !options.browser && options.freeze === void 0 ? normalize(relative(process.cwd(), options.buildDir)).split(sep).join("/") : void 0;
	return runStoryCapture({
		...options,
		fullPage
	}, launchBrowser, {
		...source,
		async openStory(page, base, { id, mode, viewport }, timeout) {
			await openStory(page, base, id, timeout, mode);
			const replay = StorybookReplaySchema.safeParse({
				source: build,
				viewport: viewportSpec(viewport),
				mode,
				timeout,
				single_frame: options.checkStability === false,
				full_page: fullPage
			}).data;
			return { storybook: StorybookCaptureSchema.safeParse({
				story: id,
				replay
			}).data };
		}
	});
}
function storyState(id) {
	return `(() => {
		const channel = window.__STORYBOOK_ADDONS_CHANNEL__;
		const last = event => channel?.last?.(event)?.[0];
		const problem = last("storyThrewException") ?? last("playFunctionThrewException") ?? last("storyErrored");
		if (problem) return { error: String(problem.message || problem.title || problem).split("\\n")[0] };
		if (last("unhandledErrorsWhilePlaying")) return { error: "an unhandled error occurred during play" };
		if (last("storyMissing") === ${JSON.stringify(id)}) return { error: "Storybook could not find the story" };
		const finished = last("storyFinished");
		if (finished?.storyId !== ${JSON.stringify(id)}) return false;
		if (finished.status !== "success") return { error: "Storybook reported an unsuccessful story" };
		const root = document.getElementById("storybook-root");
		if (!root?.childElementCount && !root?.textContent?.trim()) {
			// A story can put all of its visible content in a portal outside the preview root.
			const visibleOutsideRoot = Array.from(document.body.querySelectorAll("*")).some(element => {
				if (element.closest("#storybook-root, #storybook-docs, .sb-wrapper")) return false;
				if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
				const { width, height } = element.getBoundingClientRect();
				return width > 0 && height > 0;
			});
			if (!visibleOutsideRoot) return { error: "the story rendered nothing" };
		}
		return { globals: last("globalsUpdated")?.globals };
	})()`;
}
function checkStorybookGlobals(mode, globals) {
	if (!globals) throw new Error(`Storybook did not report the globals for mode ${JSON.stringify(mode.name)}`);
	for (const [key, requested] of Object.entries(mode.globals)) {
		const actual = globals[key];
		if (actual === requested) continue;
		const effect = actual === void 0 ? "did not set it" : `used ${JSON.stringify(actual)}`;
		throw new Error(`Storybook mode ${JSON.stringify(mode.name)} requested ${key}=${JSON.stringify(requested)}, but the preview ${effect}. Check the global name and any story-level overrides.`);
	}
}
async function openStory(page, base, id, timeout, mode) {
	const url = new URL("iframe.html", base);
	url.searchParams.set("id", id);
	url.searchParams.set("viewMode", "story");
	if (mode) {
		const globals = Object.entries(mode.globals).map(([key, value]) => `${key}:${value}`);
		url.searchParams.set("globals", globals.join(";"));
	}
	const started = performance.now();
	if (!(await page.goto(url.href, {
		waitUntil: "commit",
		timeout
	}))?.ok()) throw new Error("could not load Storybook iframe.html from the build");
	const options = {
		timeout: Math.max(1, timeout - (performance.now() - started)),
		polling: 50
	};
	const state = await (await page.waitForFunction(storyState(id), void 0, options)).jsonValue();
	if (state.error) throw new Error(state.error);
	if (mode) checkStorybookGlobals(mode, state.globals);
}
// ../../packages/capture/src/cli.ts
const lists = {
	ladle: listLadleCaptures,
	storybook: listStorybookCaptures
};
const storyRunners = {
	ladle: runLadleCapture,
	storybook: runStorybookCapture
};
const CAPTURE_USAGE = `Usage:
  visualtests-capture ladle <url|build dir> --out <dir> [options]
  visualtests-capture ladle <url|build dir> --list [--json] [options]
  visualtests-capture storybook <build dir> --out <dir> [options]
  visualtests-capture storybook <build dir> --list [--json] [options]
  visualtests-capture install [--with-deps]

Install the bundled Playwright version's Chromium headless shell before capturing.
Use --with-deps to also install its system dependencies on CI.

Captures each selected story at every viewport into <dir>/stories/<story id>/<viewport>.png, each
with a <viewport>.png.visualtests.json sidecar. Upload the directory with
\`visualtests upload <dir> --suite <name>\`.

  <url>                  a running Ladle (ladle serve / ladle preview)
  <build dir>            the output of \`ladle build\` or \`storybook build\`, served locally

Options:
  --out <dir>            capture output directory; its stories/ folder is replaced
  --list                 preview selected screenshot names without capturing or writing files
  --json                 print the list or error as JSON (with --list)
  --viewport <spec>      name=WIDTHxHEIGHT[@SCALE], repeatable
                         (default desktop=1280x800)
  --include <pattern>    story ids to capture, * matches anything; repeatable
  --exclude <pattern>    story ids to leave out; repeatable
  --shard <i>/<n>        capture one 1-based shard of the selected stories
  --concurrency <n>      pages captured at once (default 4)
  --timeout <ms>         how long a story may take to render (default 15000)
  --no-stability-check   capture once instead of twice
  --modes <json>         Storybook only: named sets of globals, e.g. {"dark":{"theme":"dark"}}
  --full-page            Storybook only: capture the full page. Default: capture the viewport.

Exit codes: 0 every story captured, 1 a story failed, 2 bad usage or error.
`;
/** `name=WIDTHxHEIGHT[@SCALE]`, e.g. `tablet=768x1024@2`. */
function parseViewport(spec) {
	const match = /^([\w.-]+)=(\d+)x(\d+)(?:@(\d+(?:\.\d+)?))?$/.exec(spec);
	if (!match) throw new Error(`bad --viewport ${JSON.stringify(spec)}: expected name=WIDTHxHEIGHT[@SCALE]`);
	const [, name, width, height, scale] = match;
	const viewport = ViewportSchema.safeParse({
		name,
		width: Number(width),
		height: Number(height),
		...scale ? { deviceScaleFactor: Number(scale) } : {}
	});
	if (!viewport.success) throw new Error(`bad --viewport ${JSON.stringify(spec)}: viewport dimensions and scale must be positive and finite`);
	return viewport.data;
}
function parseShard(spec) {
	const match = /^(\d+)\/(\d+)$/.exec(spec);
	if (!match) throw new Error("expected --shard <index>/<total>");
	const shard = {
		index: Number(match[1]),
		total: Number(match[2])
	};
	validateStoryShard(shard);
	return shard;
}
const MAX_TIMER_DELAY_MS = 0x7fffffff;
function parseCaptureArgs(argv) {
	const { values, positionals } = parseArgs({
		args: [...argv],
		allowPositionals: true,
		options: {
			out: { type: "string" },
			list: { type: "boolean" },
			json: { type: "boolean" },
			viewport: {
				type: "string",
				multiple: true
			},
			include: {
				type: "string",
				multiple: true
			},
			exclude: {
				type: "string",
				multiple: true
			},
			shard: { type: "string" },
			concurrency: {
				type: "string",
				default: "4"
			},
			timeout: {
				type: "string",
				default: "15000"
			},
			"no-stability-check": { type: "boolean" },
			modes: { type: "string" },
			"full-page": { type: "boolean" },
			help: {
				type: "boolean",
				short: "h"
			}
		}
	});
	if (values.help) return null;
	const [command, source] = positionals;
	if (command !== "ladle" && command !== "storybook" || !source || !values.out && !values.list) throw new Error("expected a Ladle or Storybook source with --out or --list");
	if (positionals.length !== 2) throw new Error("expected one Ladle URL or build directory, or one Storybook build directory");
	if (values.json && !values.list) throw new Error("--json requires --list");
	const concurrency = Number(values.concurrency);
	const timeout = Number(values.timeout);
	if (!Number.isSafeInteger(concurrency) || concurrency < 1) throw new Error("--concurrency must be a positive integer");
	if (!(timeout >= 1 && timeout <= MAX_TIMER_DELAY_MS)) throw new Error(`--timeout must be between 1 and ${MAX_TIMER_DELAY_MS} ms`);
	const isUrl = /^https?:\/\//i.test(source);
	if (command === "storybook" && isUrl) throw new Error("Storybook capture needs a local build directory from `storybook build`");
	if (command === "ladle" && (values.modes !== void 0 || values["full-page"])) throw new Error("--modes and --full-page are Storybook options");
	if (isUrl && !URL.canParse(source)) throw new Error("invalid Ladle URL: expected an absolute HTTP or HTTPS URL");
	return {
		format: command,
		options: {
			...isUrl ? { url: new URL(source).href } : { buildDir: source },
			...values.viewport ? { viewports: values.viewport.map(parseViewport) } : {},
			include: values.include,
			exclude: values.exclude,
			...values.shard === void 0 ? {} : { shard: parseShard(values.shard) },
			concurrency,
			timeout,
			checkStability: !values["no-stability-check"],
			...values.modes !== void 0 && { modes: parseStorybookModes(values.modes) },
			...values["full-page"] && { fullPage: true }
		},
		outDir: values.list ? void 0 : values.out,
		json: values.json === true
	};
}
async function runCaptureCli(argv, deps) {
	let capture;
	try {
		if (argv[0] === "install") {
			const { values } = parseArgs({
				args: argv.slice(1),
				options: {
					"with-deps": { type: "boolean" },
					help: {
						type: "boolean",
						short: "h"
					}
				}
			});
			if (values.help) {
				deps.out(CAPTURE_USAGE);
				return 0;
			}
			return deps.installChromium(values["with-deps"] === true);
		}
		const parsed = parseCaptureArgs(argv);
		if (!parsed) {
			deps.out(CAPTURE_USAGE);
			return 0;
		}
		capture = parsed;
	} catch (error) {
		const endOfOptions = argv.indexOf("--");
		const flags = endOfOptions === -1 ? argv : argv.slice(0, endOfOptions);
		const message = error.message;
		if (flags.includes("--list") && flags.includes("--json")) deps.out(JSON.stringify({ error: message }));
		else deps.err(`${message}\n\n${CAPTURE_USAGE}`);
		return 2;
	}
	const { format, json, outDir } = capture;
	const options = {
		...capture.options,
		log: deps.out
	};
	let result;
	try {
		if (outDir === void 0) {
			const plan = await lists[format](options);
			if (json) deps.out(JSON.stringify(plan));
			else {
				for (const name of plan.screenshots) deps.out(displayLine(name));
				for (const id of plan.skipped) deps.err(`skipped ${displayLine(id)}`);
				for (const failure of plan.failed) deps.err(displayLine(`failed ${failure.name}: ${failure.error}`));
			}
			return plan.failed.length ? 1 : 0;
		}
		result = await deps.capture(format, {
			...options,
			outDir
		});
	} catch (error) {
		const message = error.message;
		if (json) deps.out(JSON.stringify({ error: message }));
		else deps.err(displayLine(`error: ${message}`));
		return 2;
	}
	const unstable = result.captured.filter((shot) => shot.unstable).length;
	deps.out(`Captured ${result.captured.length} screenshot(s) into ${outDir} (${unstable} unstable, ${result.skipped.length} stories skipped, ${result.failed.length} failed)`);
	if (result.cleanupWarning) deps.err(displayLine(`warning: ${result.cleanupWarning}`));
	for (const failure of result.failed) deps.err(displayLine(`failed ${failure.name}: ${failure.error}`));
	return result.failed.length ? 1 : 0;
}
// ../../packages/capture/src/main.ts
process.exitCode = await runCaptureCli(process.argv.slice(2), {
	capture: (format, options) => storyRunners[format](options, async () => (await import("playwright")).chromium.launch()),
	installChromium: (withDeps) => {
		const require = createRequire(import.meta.url);
		const manifest = require.resolve("playwright/package.json");
		const { bin } = require(manifest);
		const args = [
			join(dirname(manifest), bin.playwright),
			"install",
			"--only-shell",
			"chromium"
		];
		if (withDeps) args.push("--with-deps");
		const result = spawnSync(process.execPath, args, { stdio: "inherit" });
		if (result.error) throw result.error;
		return result.status ?? 1;
	},
	out: (line) => console.log(line),
	err: (line) => console.error(line)
});
export {};
