var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// ../node_modules/unenv/dist/runtime/_internal/utils.mjs
// @__NO_SIDE_EFFECTS__
function createNotImplementedError(name) {
  return new Error(`[unenv] ${name} is not implemented yet!`);
}
__name(createNotImplementedError, "createNotImplementedError");
// @__NO_SIDE_EFFECTS__
function notImplemented(name) {
  const fn = /* @__PURE__ */ __name(() => {
    throw /* @__PURE__ */ createNotImplementedError(name);
  }, "fn");
  return Object.assign(fn, { __unenv__: true });
}
__name(notImplemented, "notImplemented");
// @__NO_SIDE_EFFECTS__
function notImplementedClass(name) {
  return class {
    __unenv__ = true;
    constructor() {
      throw new Error(`[unenv] ${name} is not implemented yet!`);
    }
  };
}
__name(notImplementedClass, "notImplementedClass");

// ../node_modules/unenv/dist/runtime/node/internal/perf_hooks/performance.mjs
var _timeOrigin = globalThis.performance?.timeOrigin ?? Date.now();
var _performanceNow = globalThis.performance?.now ? globalThis.performance.now.bind(globalThis.performance) : () => Date.now() - _timeOrigin;
var nodeTiming = {
  name: "node",
  entryType: "node",
  startTime: 0,
  duration: 0,
  nodeStart: 0,
  v8Start: 0,
  bootstrapComplete: 0,
  environment: 0,
  loopStart: 0,
  loopExit: 0,
  idleTime: 0,
  uvMetricsInfo: {
    loopCount: 0,
    events: 0,
    eventsWaiting: 0
  },
  detail: void 0,
  toJSON() {
    return this;
  }
};
var PerformanceEntry = class {
  static {
    __name(this, "PerformanceEntry");
  }
  __unenv__ = true;
  detail;
  entryType = "event";
  name;
  startTime;
  constructor(name, options) {
    this.name = name;
    this.startTime = options?.startTime || _performanceNow();
    this.detail = options?.detail;
  }
  get duration() {
    return _performanceNow() - this.startTime;
  }
  toJSON() {
    return {
      name: this.name,
      entryType: this.entryType,
      startTime: this.startTime,
      duration: this.duration,
      detail: this.detail
    };
  }
};
var PerformanceMark = class PerformanceMark2 extends PerformanceEntry {
  static {
    __name(this, "PerformanceMark");
  }
  entryType = "mark";
  constructor() {
    super(...arguments);
  }
  get duration() {
    return 0;
  }
};
var PerformanceMeasure = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceMeasure");
  }
  entryType = "measure";
};
var PerformanceResourceTiming = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceResourceTiming");
  }
  entryType = "resource";
  serverTiming = [];
  connectEnd = 0;
  connectStart = 0;
  decodedBodySize = 0;
  domainLookupEnd = 0;
  domainLookupStart = 0;
  encodedBodySize = 0;
  fetchStart = 0;
  initiatorType = "";
  name = "";
  nextHopProtocol = "";
  redirectEnd = 0;
  redirectStart = 0;
  requestStart = 0;
  responseEnd = 0;
  responseStart = 0;
  secureConnectionStart = 0;
  startTime = 0;
  transferSize = 0;
  workerStart = 0;
  responseStatus = 0;
};
var PerformanceObserverEntryList = class {
  static {
    __name(this, "PerformanceObserverEntryList");
  }
  __unenv__ = true;
  getEntries() {
    return [];
  }
  getEntriesByName(_name, _type) {
    return [];
  }
  getEntriesByType(type) {
    return [];
  }
};
var Performance = class {
  static {
    __name(this, "Performance");
  }
  __unenv__ = true;
  timeOrigin = _timeOrigin;
  eventCounts = /* @__PURE__ */ new Map();
  _entries = [];
  _resourceTimingBufferSize = 0;
  navigation = void 0;
  timing = void 0;
  timerify(_fn, _options) {
    throw createNotImplementedError("Performance.timerify");
  }
  get nodeTiming() {
    return nodeTiming;
  }
  eventLoopUtilization() {
    return {};
  }
  markResourceTiming() {
    return new PerformanceResourceTiming("");
  }
  onresourcetimingbufferfull = null;
  now() {
    if (this.timeOrigin === _timeOrigin) {
      return _performanceNow();
    }
    return Date.now() - this.timeOrigin;
  }
  clearMarks(markName) {
    this._entries = markName ? this._entries.filter((e) => e.name !== markName) : this._entries.filter((e) => e.entryType !== "mark");
  }
  clearMeasures(measureName) {
    this._entries = measureName ? this._entries.filter((e) => e.name !== measureName) : this._entries.filter((e) => e.entryType !== "measure");
  }
  clearResourceTimings() {
    this._entries = this._entries.filter((e) => e.entryType !== "resource" || e.entryType !== "navigation");
  }
  getEntries() {
    return this._entries;
  }
  getEntriesByName(name, type) {
    return this._entries.filter((e) => e.name === name && (!type || e.entryType === type));
  }
  getEntriesByType(type) {
    return this._entries.filter((e) => e.entryType === type);
  }
  mark(name, options) {
    const entry = new PerformanceMark(name, options);
    this._entries.push(entry);
    return entry;
  }
  measure(measureName, startOrMeasureOptions, endMark) {
    let start;
    let end;
    if (typeof startOrMeasureOptions === "string") {
      start = this.getEntriesByName(startOrMeasureOptions, "mark")[0]?.startTime;
      end = this.getEntriesByName(endMark, "mark")[0]?.startTime;
    } else {
      start = Number.parseFloat(startOrMeasureOptions?.start) || this.now();
      end = Number.parseFloat(startOrMeasureOptions?.end) || this.now();
    }
    const entry = new PerformanceMeasure(measureName, {
      startTime: start,
      detail: {
        start,
        end
      }
    });
    this._entries.push(entry);
    return entry;
  }
  setResourceTimingBufferSize(maxSize) {
    this._resourceTimingBufferSize = maxSize;
  }
  addEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.addEventListener");
  }
  removeEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.removeEventListener");
  }
  dispatchEvent(event) {
    throw createNotImplementedError("Performance.dispatchEvent");
  }
  toJSON() {
    return this;
  }
};
var PerformanceObserver = class {
  static {
    __name(this, "PerformanceObserver");
  }
  __unenv__ = true;
  static supportedEntryTypes = [];
  _callback = null;
  constructor(callback) {
    this._callback = callback;
  }
  takeRecords() {
    return [];
  }
  disconnect() {
    throw createNotImplementedError("PerformanceObserver.disconnect");
  }
  observe(options) {
    throw createNotImplementedError("PerformanceObserver.observe");
  }
  bind(fn) {
    return fn;
  }
  runInAsyncScope(fn, thisArg, ...args) {
    return fn.call(thisArg, ...args);
  }
  asyncId() {
    return 0;
  }
  triggerAsyncId() {
    return 0;
  }
  emitDestroy() {
    return this;
  }
};
var performance = globalThis.performance && "addEventListener" in globalThis.performance ? globalThis.performance : new Performance();

// ../node_modules/@cloudflare/unenv-preset/dist/runtime/polyfill/performance.mjs
if (!("__unenv__" in performance)) {
  const proto = Performance.prototype;
  for (const key of Object.getOwnPropertyNames(proto)) {
    if (key !== "constructor" && !(key in performance)) {
      const desc = Object.getOwnPropertyDescriptor(proto, key);
      if (desc) {
        Object.defineProperty(performance, key, desc);
      }
    }
  }
}
globalThis.performance = performance;
globalThis.Performance = Performance;
globalThis.PerformanceEntry = PerformanceEntry;
globalThis.PerformanceMark = PerformanceMark;
globalThis.PerformanceMeasure = PerformanceMeasure;
globalThis.PerformanceObserver = PerformanceObserver;
globalThis.PerformanceObserverEntryList = PerformanceObserverEntryList;
globalThis.PerformanceResourceTiming = PerformanceResourceTiming;

// ../node_modules/unenv/dist/runtime/node/console.mjs
import { Writable } from "node:stream";

// ../node_modules/unenv/dist/runtime/mock/noop.mjs
var noop_default = Object.assign(() => {
}, { __unenv__: true });

// ../node_modules/unenv/dist/runtime/node/console.mjs
var _console = globalThis.console;
var _ignoreErrors = true;
var _stderr = new Writable();
var _stdout = new Writable();
var log = _console?.log ?? noop_default;
var info = _console?.info ?? log;
var trace = _console?.trace ?? info;
var debug = _console?.debug ?? log;
var table = _console?.table ?? log;
var error = _console?.error ?? log;
var warn = _console?.warn ?? error;
var createTask = _console?.createTask ?? /* @__PURE__ */ notImplemented("console.createTask");
var clear = _console?.clear ?? noop_default;
var count = _console?.count ?? noop_default;
var countReset = _console?.countReset ?? noop_default;
var dir = _console?.dir ?? noop_default;
var dirxml = _console?.dirxml ?? noop_default;
var group = _console?.group ?? noop_default;
var groupEnd = _console?.groupEnd ?? noop_default;
var groupCollapsed = _console?.groupCollapsed ?? noop_default;
var profile = _console?.profile ?? noop_default;
var profileEnd = _console?.profileEnd ?? noop_default;
var time = _console?.time ?? noop_default;
var timeEnd = _console?.timeEnd ?? noop_default;
var timeLog = _console?.timeLog ?? noop_default;
var timeStamp = _console?.timeStamp ?? noop_default;
var Console = _console?.Console ?? /* @__PURE__ */ notImplementedClass("console.Console");
var _times = /* @__PURE__ */ new Map();
var _stdoutErrorHandler = noop_default;
var _stderrErrorHandler = noop_default;

// ../node_modules/@cloudflare/unenv-preset/dist/runtime/node/console.mjs
var workerdConsole = globalThis["console"];
var {
  assert,
  clear: clear2,
  // @ts-expect-error undocumented public API
  context,
  count: count2,
  countReset: countReset2,
  // @ts-expect-error undocumented public API
  createTask: createTask2,
  debug: debug2,
  dir: dir2,
  dirxml: dirxml2,
  error: error2,
  group: group2,
  groupCollapsed: groupCollapsed2,
  groupEnd: groupEnd2,
  info: info2,
  log: log2,
  profile: profile2,
  profileEnd: profileEnd2,
  table: table2,
  time: time2,
  timeEnd: timeEnd2,
  timeLog: timeLog2,
  timeStamp: timeStamp2,
  trace: trace2,
  warn: warn2
} = workerdConsole;
Object.assign(workerdConsole, {
  Console,
  _ignoreErrors,
  _stderr,
  _stderrErrorHandler,
  _stdout,
  _stdoutErrorHandler,
  _times
});
var console_default = workerdConsole;

// ../node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-console
globalThis.console = console_default;

// ../node_modules/unenv/dist/runtime/node/internal/process/hrtime.mjs
var hrtime = /* @__PURE__ */ Object.assign(/* @__PURE__ */ __name(function hrtime2(startTime) {
  const now = Date.now();
  const seconds = Math.trunc(now / 1e3);
  const nanos = now % 1e3 * 1e6;
  if (startTime) {
    let diffSeconds = seconds - startTime[0];
    let diffNanos = nanos - startTime[0];
    if (diffNanos < 0) {
      diffSeconds = diffSeconds - 1;
      diffNanos = 1e9 + diffNanos;
    }
    return [diffSeconds, diffNanos];
  }
  return [seconds, nanos];
}, "hrtime"), { bigint: /* @__PURE__ */ __name(function bigint() {
  return BigInt(Date.now() * 1e6);
}, "bigint") });

// ../node_modules/unenv/dist/runtime/node/internal/process/process.mjs
import { EventEmitter } from "node:events";

// ../node_modules/unenv/dist/runtime/node/internal/tty/read-stream.mjs
var ReadStream = class {
  static {
    __name(this, "ReadStream");
  }
  fd;
  isRaw = false;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  setRawMode(mode) {
    this.isRaw = mode;
    return this;
  }
};

// ../node_modules/unenv/dist/runtime/node/internal/tty/write-stream.mjs
var WriteStream = class {
  static {
    __name(this, "WriteStream");
  }
  fd;
  columns = 80;
  rows = 24;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  clearLine(dir3, callback) {
    callback && callback();
    return false;
  }
  clearScreenDown(callback) {
    callback && callback();
    return false;
  }
  cursorTo(x, y, callback) {
    callback && typeof callback === "function" && callback();
    return false;
  }
  moveCursor(dx, dy, callback) {
    callback && callback();
    return false;
  }
  getColorDepth(env2) {
    return 1;
  }
  hasColors(count3, env2) {
    return false;
  }
  getWindowSize() {
    return [this.columns, this.rows];
  }
  write(str, encoding, cb) {
    if (str instanceof Uint8Array) {
      str = new TextDecoder().decode(str);
    }
    try {
      console.log(str);
    } catch {
    }
    cb && typeof cb === "function" && cb();
    return false;
  }
};

// ../node_modules/unenv/dist/runtime/node/internal/process/node-version.mjs
var NODE_VERSION = "22.14.0";

// ../node_modules/unenv/dist/runtime/node/internal/process/process.mjs
var Process = class _Process extends EventEmitter {
  static {
    __name(this, "Process");
  }
  env;
  hrtime;
  nextTick;
  constructor(impl) {
    super();
    this.env = impl.env;
    this.hrtime = impl.hrtime;
    this.nextTick = impl.nextTick;
    for (const prop of [...Object.getOwnPropertyNames(_Process.prototype), ...Object.getOwnPropertyNames(EventEmitter.prototype)]) {
      const value = this[prop];
      if (typeof value === "function") {
        this[prop] = value.bind(this);
      }
    }
  }
  // --- event emitter ---
  emitWarning(warning, type, code) {
    console.warn(`${code ? `[${code}] ` : ""}${type ? `${type}: ` : ""}${warning}`);
  }
  emit(...args) {
    return super.emit(...args);
  }
  listeners(eventName) {
    return super.listeners(eventName);
  }
  // --- stdio (lazy initializers) ---
  #stdin;
  #stdout;
  #stderr;
  get stdin() {
    return this.#stdin ??= new ReadStream(0);
  }
  get stdout() {
    return this.#stdout ??= new WriteStream(1);
  }
  get stderr() {
    return this.#stderr ??= new WriteStream(2);
  }
  // --- cwd ---
  #cwd = "/";
  chdir(cwd2) {
    this.#cwd = cwd2;
  }
  cwd() {
    return this.#cwd;
  }
  // --- dummy props and getters ---
  arch = "";
  platform = "";
  argv = [];
  argv0 = "";
  execArgv = [];
  execPath = "";
  title = "";
  pid = 200;
  ppid = 100;
  get version() {
    return `v${NODE_VERSION}`;
  }
  get versions() {
    return { node: NODE_VERSION };
  }
  get allowedNodeEnvironmentFlags() {
    return /* @__PURE__ */ new Set();
  }
  get sourceMapsEnabled() {
    return false;
  }
  get debugPort() {
    return 0;
  }
  get throwDeprecation() {
    return false;
  }
  get traceDeprecation() {
    return false;
  }
  get features() {
    return {};
  }
  get release() {
    return {};
  }
  get connected() {
    return false;
  }
  get config() {
    return {};
  }
  get moduleLoadList() {
    return [];
  }
  constrainedMemory() {
    return 0;
  }
  availableMemory() {
    return 0;
  }
  uptime() {
    return 0;
  }
  resourceUsage() {
    return {};
  }
  // --- noop methods ---
  ref() {
  }
  unref() {
  }
  // --- unimplemented methods ---
  umask() {
    throw createNotImplementedError("process.umask");
  }
  getBuiltinModule() {
    return void 0;
  }
  getActiveResourcesInfo() {
    throw createNotImplementedError("process.getActiveResourcesInfo");
  }
  exit() {
    throw createNotImplementedError("process.exit");
  }
  reallyExit() {
    throw createNotImplementedError("process.reallyExit");
  }
  kill() {
    throw createNotImplementedError("process.kill");
  }
  abort() {
    throw createNotImplementedError("process.abort");
  }
  dlopen() {
    throw createNotImplementedError("process.dlopen");
  }
  setSourceMapsEnabled() {
    throw createNotImplementedError("process.setSourceMapsEnabled");
  }
  loadEnvFile() {
    throw createNotImplementedError("process.loadEnvFile");
  }
  disconnect() {
    throw createNotImplementedError("process.disconnect");
  }
  cpuUsage() {
    throw createNotImplementedError("process.cpuUsage");
  }
  setUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.setUncaughtExceptionCaptureCallback");
  }
  hasUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.hasUncaughtExceptionCaptureCallback");
  }
  initgroups() {
    throw createNotImplementedError("process.initgroups");
  }
  openStdin() {
    throw createNotImplementedError("process.openStdin");
  }
  assert() {
    throw createNotImplementedError("process.assert");
  }
  binding() {
    throw createNotImplementedError("process.binding");
  }
  // --- attached interfaces ---
  permission = { has: /* @__PURE__ */ notImplemented("process.permission.has") };
  report = {
    directory: "",
    filename: "",
    signal: "SIGUSR2",
    compact: false,
    reportOnFatalError: false,
    reportOnSignal: false,
    reportOnUncaughtException: false,
    getReport: /* @__PURE__ */ notImplemented("process.report.getReport"),
    writeReport: /* @__PURE__ */ notImplemented("process.report.writeReport")
  };
  finalization = {
    register: /* @__PURE__ */ notImplemented("process.finalization.register"),
    unregister: /* @__PURE__ */ notImplemented("process.finalization.unregister"),
    registerBeforeExit: /* @__PURE__ */ notImplemented("process.finalization.registerBeforeExit")
  };
  memoryUsage = Object.assign(() => ({
    arrayBuffers: 0,
    rss: 0,
    external: 0,
    heapTotal: 0,
    heapUsed: 0
  }), { rss: /* @__PURE__ */ __name(() => 0, "rss") });
  // --- undefined props ---
  mainModule = void 0;
  domain = void 0;
  // optional
  send = void 0;
  exitCode = void 0;
  channel = void 0;
  getegid = void 0;
  geteuid = void 0;
  getgid = void 0;
  getgroups = void 0;
  getuid = void 0;
  setegid = void 0;
  seteuid = void 0;
  setgid = void 0;
  setgroups = void 0;
  setuid = void 0;
  // internals
  _events = void 0;
  _eventsCount = void 0;
  _exiting = void 0;
  _maxListeners = void 0;
  _debugEnd = void 0;
  _debugProcess = void 0;
  _fatalException = void 0;
  _getActiveHandles = void 0;
  _getActiveRequests = void 0;
  _kill = void 0;
  _preload_modules = void 0;
  _rawDebug = void 0;
  _startProfilerIdleNotifier = void 0;
  _stopProfilerIdleNotifier = void 0;
  _tickCallback = void 0;
  _disconnect = void 0;
  _handleQueue = void 0;
  _pendingMessage = void 0;
  _channel = void 0;
  _send = void 0;
  _linkedBinding = void 0;
};

// ../node_modules/@cloudflare/unenv-preset/dist/runtime/node/process.mjs
var globalProcess = globalThis["process"];
var getBuiltinModule = globalProcess.getBuiltinModule;
var workerdProcess = getBuiltinModule("node:process");
var unenvProcess = new Process({
  env: globalProcess.env,
  hrtime,
  // `nextTick` is available from workerd process v1
  nextTick: workerdProcess.nextTick
});
var { exit, features, platform } = workerdProcess;
var {
  _channel,
  _debugEnd,
  _debugProcess,
  _disconnect,
  _events,
  _eventsCount,
  _exiting,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _handleQueue,
  _kill,
  _linkedBinding,
  _maxListeners,
  _pendingMessage,
  _preload_modules,
  _rawDebug,
  _send,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  arch,
  argv,
  argv0,
  assert: assert2,
  availableMemory,
  binding,
  channel,
  chdir,
  config,
  connected,
  constrainedMemory,
  cpuUsage,
  cwd,
  debugPort,
  disconnect,
  dlopen,
  domain,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exitCode,
  finalization,
  getActiveResourcesInfo,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getMaxListeners,
  getuid,
  hasUncaughtExceptionCaptureCallback,
  hrtime: hrtime3,
  initgroups,
  kill,
  listenerCount,
  listeners,
  loadEnvFile,
  mainModule,
  memoryUsage,
  moduleLoadList,
  nextTick,
  off,
  on,
  once,
  openStdin,
  permission,
  pid,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  reallyExit,
  ref,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  send,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setMaxListeners,
  setSourceMapsEnabled,
  setuid,
  setUncaughtExceptionCaptureCallback,
  sourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  throwDeprecation,
  title,
  traceDeprecation,
  umask,
  unref,
  uptime,
  version,
  versions
} = unenvProcess;
var _process = {
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  hasUncaughtExceptionCaptureCallback,
  setUncaughtExceptionCaptureCallback,
  loadEnvFile,
  sourceMapsEnabled,
  arch,
  argv,
  argv0,
  chdir,
  config,
  connected,
  constrainedMemory,
  availableMemory,
  cpuUsage,
  cwd,
  debugPort,
  dlopen,
  disconnect,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exit,
  finalization,
  features,
  getBuiltinModule,
  getActiveResourcesInfo,
  getMaxListeners,
  hrtime: hrtime3,
  kill,
  listeners,
  listenerCount,
  memoryUsage,
  nextTick,
  on,
  off,
  once,
  pid,
  platform,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  setMaxListeners,
  setSourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  title,
  throwDeprecation,
  traceDeprecation,
  umask,
  uptime,
  version,
  versions,
  // @ts-expect-error old API
  domain,
  initgroups,
  moduleLoadList,
  reallyExit,
  openStdin,
  assert: assert2,
  binding,
  send,
  exitCode,
  channel,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getuid,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setuid,
  permission,
  mainModule,
  _events,
  _eventsCount,
  _exiting,
  _maxListeners,
  _debugEnd,
  _debugProcess,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _kill,
  _preload_modules,
  _rawDebug,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  _disconnect,
  _handleQueue,
  _pendingMessage,
  _channel,
  _send,
  _linkedBinding
};
var process_default = _process;

// ../node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-process
globalThis.process = process_default;

// ../data/gaps-seed.json
var gaps_seed_default = {
  note: "Seed examples for the Gap Board. These are illustrative unmet intents, not live user submissions.",
  wishes: [
    {
      id: "seed-open-fpv-goggles",
      idea: "Open-source FPV goggles under $100 with replaceable optics",
      idea_zh: "\u767E\u5143\u5185\u53EF\u6362\u5149\u5B66\u6A21\u7EC4\u7684\u5F00\u6E90FPV\u773C\u955C",
      language: "en",
      votes: 18,
      claims: [],
      seed: true,
      created_at: "2026-12-01T00:00:00.000Z",
      description: "\u767E\u5143\u5185\u53EF\u6362\u5149\u5B66\u6A21\u7EC4\u7684\u5F00\u6E90FPV\u773C\u955C",
      stamp_id: "AB-#00001",
      stamp_seq: 1,
      stamp_timestamp: "2026-12-01T00:00:00.000Z",
      sha256: "7fdb09c1c3940ac4af138046ada15066ef2a97b914172d7e25be1b61f157066f",
      anchor_status: "pending_daily_anchor",
      merkle: null,
      external_claim_status: "none"
    },
    {
      id: "seed-offline-translator-glasses",
      idea: "Offline translator glasses that run a local speech model",
      idea_zh: "\u53EF\u79BB\u7EBF\u8FD0\u884C\u672C\u5730\u8BED\u97F3\u6A21\u578B\u7684\u7FFB\u8BD1\u773C\u955C",
      language: "en",
      votes: 15,
      claims: [],
      seed: true,
      created_at: "2026-12-02T00:00:00.000Z",
      description: "\u53EF\u79BB\u7EBF\u8FD0\u884C\u672C\u5730\u8BED\u97F3\u6A21\u578B\u7684\u7FFB\u8BD1\u773C\u955C",
      stamp_id: "AB-#00002",
      stamp_seq: 2,
      stamp_timestamp: "2026-12-02T00:00:00.000Z",
      sha256: "b8ea937586373121bd57f320d467f872b1cb1854aa1f470460455a736ad13c8e",
      anchor_status: "pending_daily_anchor",
      merkle: null,
      external_claim_status: "none"
    },
    {
      id: "seed-repairable-eink-phone",
      idea: "Repairable e-ink phone with published schematics",
      idea_zh: "\u53EF\u7EF4\u4FEE\u3001\u516C\u5F00\u539F\u7406\u56FE\u7684\u58A8\u6C34\u5C4F\u624B\u673A",
      language: "zh",
      votes: 12,
      claims: [],
      seed: true,
      created_at: "2026-12-03T00:00:00.000Z",
      description: "\u53EF\u7EF4\u4FEE\u3001\u516C\u5F00\u539F\u7406\u56FE\u7684\u58A8\u6C34\u5C4F\u624B\u673A",
      stamp_id: "AB-#00003",
      stamp_seq: 3,
      stamp_timestamp: "2026-12-03T00:00:00.000Z",
      sha256: "b703e7b6c4968121308bd77770a4b9507bb531376a3571075eb602727575f2b6",
      anchor_status: "pending_daily_anchor",
      merkle: null,
      external_claim_status: "none"
    },
    {
      id: "seed-quadruped-under-200",
      idea: "Open quadruped robot kit under $200 with printable parts",
      idea_zh: "200\u7F8E\u5143\u4EE5\u5185\u3001\u53EF\u6253\u5370\u96F6\u4EF6\u7684\u5F00\u6E90\u56DB\u8DB3\u5957\u4EF6",
      language: "en",
      votes: 21,
      claims: [],
      seed: true,
      created_at: "2026-12-04T00:00:00.000Z",
      description: "200\u7F8E\u5143\u4EE5\u5185\u3001\u53EF\u6253\u5370\u96F6\u4EF6\u7684\u5F00\u6E90\u56DB\u8DB3\u5957\u4EF6",
      stamp_id: "AB-#00004",
      stamp_seq: 4,
      stamp_timestamp: "2026-12-04T00:00:00.000Z",
      sha256: "f050e5d64853424b80c861413c877e317589a7947823e09a1d32a1edd9ca2885",
      anchor_status: "pending_daily_anchor",
      merkle: null,
      external_claim_status: "none"
    },
    {
      id: "seed-local-voice-hub",
      idea: "Fully local smart-home voice hub with no cloud account",
      idea_zh: "\u65E0\u9700\u4E91\u8D26\u53F7\u7684\u5168\u672C\u5730\u667A\u80FD\u5BB6\u5C45\u8BED\u97F3\u4E2D\u67A2",
      language: "zh",
      votes: 17,
      claims: [],
      seed: true,
      created_at: "2026-12-05T00:00:00.000Z",
      description: "\u65E0\u9700\u4E91\u8D26\u53F7\u7684\u5168\u672C\u5730\u667A\u80FD\u5BB6\u5C45\u8BED\u97F3\u4E2D\u67A2",
      stamp_id: "AB-#00005",
      stamp_seq: 5,
      stamp_timestamp: "2026-12-05T00:00:00.000Z",
      sha256: "7bb0606eeb12fd7ec26bfe37108665f9585166a9dcc0d04af1f059a37870d06b",
      anchor_status: "pending_daily_anchor",
      merkle: null,
      external_claim_status: "none"
    },
    {
      id: "seed-open-handheld-npu",
      idea: "Open handheld console with a documented NPU and mainline Linux",
      idea_zh: "\u5E26\u516C\u5F00NPU\u8D44\u6599\u5E76\u652F\u6301\u4E3B\u7EBFLinux\u7684\u5F00\u6E90\u638C\u673A",
      language: "en",
      votes: 11,
      claims: [],
      seed: true,
      created_at: "2026-12-06T00:00:00.000Z",
      description: "\u5E26\u516C\u5F00NPU\u8D44\u6599\u5E76\u652F\u6301\u4E3B\u7EBFLinux\u7684\u5F00\u6E90\u638C\u673A",
      stamp_id: "AB-#00006",
      stamp_seq: 6,
      stamp_timestamp: "2026-12-06T00:00:00.000Z",
      sha256: "34503c7a1497a7c1e63944046acd49117c47b55792f6a4cc115e92930d8a458f",
      anchor_status: "pending_daily_anchor",
      merkle: null,
      external_claim_status: "none"
    }
  ],
  zero_hit_queries: [
    {
      query: "open source fpv goggles under 100",
      language: "en",
      hit_count: 0,
      count: 9,
      seed: true
    },
    {
      query: "\u79BB\u7EBF\u7FFB\u8BD1\u773C\u955C",
      language: "zh",
      hit_count: 0,
      count: 7,
      seed: true
    },
    {
      query: "repairable eink phone schematics",
      language: "en",
      hit_count: 0,
      count: 6,
      seed: true
    },
    {
      query: "\u672C\u5730\u8BED\u97F3\u667A\u80FD\u5BB6\u5C45\u4E2D\u67A2",
      language: "zh",
      hit_count: 0,
      count: 8,
      seed: true
    }
  ],
  stamp_seq: 6
};

// _lib/stamp.js
var ANCHOR_PENDING = "pending_daily_anchor";
var ANCHOR_ANCHORED = "anchored";
function canonicalText(value) {
  return String(value || "").normalize("NFKC").replace(/\s+/g, " ").trim();
}
__name(canonicalText, "canonicalText");
function formatStampId(seq) {
  return `AB-#${String(seq).padStart(5, "0")}`;
}
__name(formatStampId, "formatStampId");
function parseStampId(value) {
  const raw = decodeURIComponent(String(value || "")).trim();
  const match2 = raw.match(/^AB-#?(\d{1,8})$/i);
  if (!match2) return "";
  return formatStampId(Number(match2[1]));
}
__name(parseStampId, "parseStampId");
function stampPayload(stampId, title2, description, timestamp) {
  return [stampId, canonicalText(title2), canonicalText(description), timestamp].join("\n");
}
__name(stampPayload, "stampPayload");
async function sha256Hex(value) {
  const bytes = typeof value === "string" ? new TextEncoder().encode(value) : value;
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
__name(sha256Hex, "sha256Hex");
async function hashStamp(stampId, title2, description, timestamp) {
  return sha256Hex(stampPayload(stampId, title2, description, timestamp));
}
__name(hashStamp, "hashStamp");
function wishTitle(wish) {
  return canonicalText(wish.idea);
}
__name(wishTitle, "wishTitle");
function wishDescription(wish) {
  return canonicalText(wish.description || wish.idea_zh || wish.idea);
}
__name(wishDescription, "wishDescription");
async function attachStamp(wish, seq) {
  const stampId = wish.stamp_id || formatStampId(seq);
  const timestamp = wish.stamp_timestamp || wish.created_at || (/* @__PURE__ */ new Date()).toISOString();
  const title2 = wishTitle(wish);
  const description = wishDescription(wish);
  const sha256 = wish.sha256 || await hashStamp(stampId, title2, description, timestamp);
  return {
    ...wish,
    description,
    stamp_id: stampId,
    stamp_seq: wish.stamp_seq || seq,
    stamp_timestamp: timestamp,
    sha256,
    anchor_status: wish.anchor_status || ANCHOR_PENDING,
    merkle: wish.merkle || null,
    external_claim_status: wish.external_claim_status || "none"
  };
}
__name(attachStamp, "attachStamp");
async function ensureStamps(state) {
  const wishes = [...state.wishes || []];
  let seq = Number(state.stamp_seq) || 0;
  const stamped = [];
  for (const wish of wishes) {
    if (wish.stamp_id && wish.sha256) {
      seq = Math.max(seq, Number(wish.stamp_seq) || 0);
      stamped.push({
        ...wish,
        description: wishDescription(wish),
        anchor_status: wish.anchor_status || ANCHOR_PENDING,
        external_claim_status: wish.external_claim_status || "none"
      });
      continue;
    }
    seq += 1;
    stamped.push(await attachStamp(wish, seq));
  }
  return {
    ...state,
    wishes: stamped,
    stamp_seq: Math.max(seq, stamped.length),
    anchors: state.anchors || {}
  };
}
__name(ensureStamps, "ensureStamps");
function publicStamp(wish, anchor) {
  const merkle = wish.merkle || anchor || null;
  return {
    stamp_id: wish.stamp_id,
    wish_id: wish.id,
    title: wishTitle(wish),
    description: wishDescription(wish),
    timestamp: wish.stamp_timestamp || wish.created_at,
    sha256: wish.sha256,
    anchor_status: wish.anchor_status || ANCHOR_PENDING,
    anchor_label: (wish.anchor_status || ANCHOR_PENDING) === ANCHOR_ANCHORED ? "Anchored via OpenTimestamps" : "Pending Daily Anchor",
    merkle: merkle ? {
      day: merkle.day,
      root: merkle.root,
      leaf_index: merkle.leaf_index,
      leaf: merkle.leaf || wish.sha256,
      proof: merkle.proof || [],
      ots_path: merkle.ots_path || null
    } : null,
    external_claim_status: wish.external_claim_status || "none"
  };
}
__name(publicStamp, "publicStamp");

// _lib/gap-api.js
var RATE_LIMIT = 20;
var WINDOW_MS = 6e4;
var memory = {
  logs: [],
  wishes: [],
  rates: /* @__PURE__ */ new Map(),
  stamp_seq: 0,
  anchors: {}
};
function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": status === 200 && extra.cache ? extra.cache : "no-store",
      "x-ratelimit-limit": String(RATE_LIMIT),
      ...extra.headers
    }
  });
}
__name(json, "json");
function sanitizeQuery(value) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, 120);
}
__name(sanitizeQuery, "sanitizeQuery");
function looksLikePii(value) {
  return /@/.test(value) || /\b\d{7,}\b/.test(value);
}
__name(looksLikePii, "looksLikePii");
function languageOf(value) {
  return /[\u4e00-\u9fff]/.test(value) ? "zh" : "en";
}
__name(languageOf, "languageOf");
async function hashKey(value) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("").slice(0, 16);
}
__name(hashKey, "hashKey");
function clientHint(request) {
  return request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "local";
}
__name(clientHint, "clientHint");
async function rateLimit(request) {
  const key = await hashKey(`${clientHint(request)}:${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`);
  const now = Date.now();
  const current = memory.rates.get(key) || { count: 0, reset: now + WINDOW_MS };
  if (now > current.reset) {
    current.count = 0;
    current.reset = now + WINDOW_MS;
  }
  current.count += 1;
  memory.rates.set(key, current);
  return {
    ok: current.count <= RATE_LIMIT,
    remaining: Math.max(0, RATE_LIMIT - current.count)
  };
}
__name(rateLimit, "rateLimit");
async function readBody(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}
__name(readBody, "readBody");
async function loadState(env2, seed) {
  if (env2?.AB_KV) {
    const stored = await env2.AB_KV.get("gap-state", "json");
    if (stored) {
      const anchors = await env2.AB_KV.get("stamp-anchors", "json") || stored.anchors || {};
      return { ...stored, anchors };
    }
  }
  if (env2?.AB_FILE) {
    try {
      const stored = JSON.parse(await env2.AB_FILE.read());
      if (stored?.wishes || stored?.logs) return stored;
    } catch {
    }
  }
  if (env2?.AB_D1) {
    try {
      const wishes = await env2.AB_D1.prepare("SELECT payload FROM wishes").all();
      const logs = await env2.AB_D1.prepare("SELECT payload FROM search_logs ORDER BY id DESC LIMIT 200").all();
      if ((wishes.results || []).length || (logs.results || []).length) {
        return {
          wishes: (wishes.results || []).map((row) => JSON.parse(row.payload)),
          logs: (logs.results || []).map((row) => JSON.parse(row.payload))
        };
      }
    } catch {
    }
  }
  if (!memory.wishes.length) {
    memory.wishes = [...seed.wishes || []];
    memory.logs = [...seed.zero_hit_queries || []].map((item) => ({
      query: item.query,
      language: item.language,
      hit_count: item.hit_count,
      timestamp: item.timestamp || "2026-12-06T00:00:00.000Z",
      seed: true,
      count: item.count || 1
    }));
    memory.stamp_seq = seed.stamp_seq || seed.wishes?.length || 0;
    memory.anchors = seed.anchors || {};
  }
  return {
    wishes: memory.wishes,
    logs: memory.logs,
    stamp_seq: memory.stamp_seq,
    anchors: memory.anchors
  };
}
__name(loadState, "loadState");
async function saveState(env2, state) {
  memory.wishes = state.wishes;
  memory.logs = state.logs;
  memory.stamp_seq = state.stamp_seq || 0;
  memory.anchors = state.anchors || {};
  if (env2?.AB_KV) {
    await env2.AB_KV.put("gap-state", JSON.stringify(state));
    if (state.anchors) await env2.AB_KV.put("stamp-anchors", JSON.stringify(state.anchors));
  }
  if (env2?.AB_FILE) {
    await env2.AB_FILE.write(JSON.stringify(state, null, 2));
  }
  if (env2?.AB_D1) {
    try {
      await env2.AB_D1.prepare("DELETE FROM wishes").run();
      await env2.AB_D1.prepare("DELETE FROM search_logs").run();
      for (const wish of state.wishes) {
        await env2.AB_D1.prepare("INSERT INTO wishes (id, payload) VALUES (?, ?)").bind(wish.id, JSON.stringify(wish)).run();
      }
      for (const log3 of state.logs.slice(0, 200)) {
        await env2.AB_D1.prepare("INSERT INTO search_logs (payload) VALUES (?)").bind(JSON.stringify(log3)).run();
      }
    } catch {
    }
  }
}
__name(saveState, "saveState");
function aggregateZeroHits(logs) {
  const map = /* @__PURE__ */ new Map();
  for (const log3 of logs) {
    if ((log3.hit_count || 0) > 0) continue;
    const key = log3.query.toLowerCase();
    const current = map.get(key) || {
      query: log3.query,
      language: log3.language,
      hit_count: 0,
      count: 0,
      seed: Boolean(log3.seed),
      last_seen: log3.timestamp
    };
    current.count += log3.count || 1;
    current.last_seen = log3.timestamp || current.last_seen;
    current.seed = current.seed && Boolean(log3.seed);
    map.set(key, current);
  }
  return [...map.values()].sort((a, b) => b.count - a.count).slice(0, 20);
}
__name(aggregateZeroHits, "aggregateZeroHits");
async function handleGapApi(request, env2 = {}, seed = { wishes: [], zero_hit_queries: [] }) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, "") || "/";
  const loaded = await loadState(env2, seed);
  const state = await ensureStamps(loaded);
  if (state.wishes.some((wish, index) => wish.sha256 !== loaded.wishes[index]?.sha256)) {
    await saveState(env2, state);
  }
  if ((request.method === "GET" || request.method === "HEAD") && (path === "/api/gaps" || path === "/api/gap-board")) {
    return json(
      {
        disclaimer: "Not listed \u2260 doesn't exist / \u672A\u6536\u5F55\u4E0D\u4EE3\u8868\u4E0D\u5B58\u5728",
        zero_hit_queries: aggregateZeroHits(state.logs),
        wishes: [...state.wishes].sort((a, b) => b.votes - a.votes)
      },
      200,
      {
        cache: "no-store",
        headers: { "x-ratelimit-remaining": String(RATE_LIMIT) }
      }
    );
  }
  const stampMatch = path.match(/^\/api\/stamps\/(.+)$/);
  const wishStampMatch = path.match(/^\/api\/wishes\/([^/]+)\/stamp$/);
  if ((request.method === "GET" || request.method === "HEAD") && (stampMatch || wishStampMatch)) {
    const token = stampMatch ? stampMatch[1] : wishStampMatch[1];
    const stampId = parseStampId(token);
    const wish = state.wishes.find(
      (item) => item.id === token || item.stamp_id === stampId || item.stamp_id === decodeURIComponent(token)
    );
    if (!wish) return json({ error: "not_found" }, 404, { cache: "no-store" });
    const day = String(wish.stamp_timestamp || wish.created_at || "").slice(0, 10);
    return json(publicStamp(wish, state.anchors?.[day] || null), 200, {
      cache: "public, max-age=30",
      headers: { "x-ratelimit-remaining": String(RATE_LIMIT) }
    });
  }
  if (request.method !== "POST") {
    return json({ error: "method_not_allowed" }, 405);
  }
  const limit = await rateLimit(request);
  const rateHeaders = { "x-ratelimit-remaining": String(limit.remaining) };
  if (!limit.ok) return json({ error: "rate_limited" }, 429, { headers: rateHeaders });
  const body = await readBody(request);
  if (path === "/api/search-log") {
    const query = sanitizeQuery(body.query);
    if (!query || looksLikePii(query)) return json({ ok: true, stored: false }, 200, { headers: rateHeaders });
    state.logs.unshift({
      query,
      language: body.language === "zh" || body.language === "en" ? body.language : languageOf(query),
      hit_count: Number.isFinite(body.hit_count) ? Math.max(0, Number(body.hit_count)) : 0,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
    state.logs = state.logs.slice(0, 500);
    await saveState(env2, state);
    return json({ ok: true, stored: true }, 200, { headers: rateHeaders });
  }
  if (path === "/api/wishes") {
    const idea = sanitizeQuery(body.idea);
    if (!idea || looksLikePii(idea)) return json({ error: "invalid_idea" }, 400, { headers: rateHeaders });
    const createdAt = (/* @__PURE__ */ new Date()).toISOString();
    const seq = (state.stamp_seq || 0) + 1;
    const wish = await attachStamp(
      {
        id: crypto.randomUUID(),
        idea,
        idea_zh: sanitizeQuery(body.idea_zh || ""),
        description: sanitizeQuery(body.description || body.idea_zh || idea),
        language: languageOf(idea),
        votes: 1,
        claims: [],
        seed: false,
        created_at: createdAt,
        stamp_timestamp: createdAt,
        anchor_status: ANCHOR_PENDING,
        external_claim_status: "none"
      },
      seq
    );
    state.stamp_seq = seq;
    state.wishes.unshift(wish);
    await saveState(env2, state);
    return json({ ok: true, wish, stamp: publicStamp(wish) }, 200, { headers: rateHeaders });
  }
  const voteMatch = path.match(/^\/api\/wishes\/([^/]+)\/upvote$/);
  if (voteMatch) {
    const wish = state.wishes.find((item) => item.id === voteMatch[1]);
    if (!wish) return json({ error: "not_found" }, 404, { headers: rateHeaders });
    wish.votes += 1;
    await saveState(env2, state);
    return json({ ok: true, wish }, 200, { headers: rateHeaders });
  }
  const claimMatch = path.match(/^\/api\/wishes\/([^/]+)\/claim$/);
  if (claimMatch) {
    const wish = state.wishes.find((item) => item.id === claimMatch[1]);
    const claimUrl = sanitizeQuery(body.url);
    if (!wish) return json({ error: "not_found" }, 404, { headers: rateHeaders });
    if (!/^https?:\/\//.test(claimUrl)) return json({ error: "invalid_url" }, 400, { headers: rateHeaders });
    wish.claims = [...wish.claims || [], { url: claimUrl, created_at: (/* @__PURE__ */ new Date()).toISOString() }].slice(0, 8);
    await saveState(env2, state);
    return json({ ok: true, wish }, 200, { headers: rateHeaders });
  }
  return json({ error: "not_found" }, 404, { headers: rateHeaders });
}
__name(handleGapApi, "handleGapApi");

// api/[[path]].js
async function onRequest(context2) {
  return handleGapApi(context2.request, context2.env, gaps_seed_default);
}
__name(onRequest, "onRequest");

// ../.wrangler/tmp/pages-CxF3Xs/functionsRoutes-0.6804300885460862.mjs
var routes = [
  {
    routePath: "/api/:path*",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest]
  }
];

// ../node_modules/path-to-regexp/dist.es2015/index.js
function lexer(str) {
  var tokens = [];
  var i = 0;
  while (i < str.length) {
    var char = str[i];
    if (char === "*" || char === "+" || char === "?") {
      tokens.push({ type: "MODIFIER", index: i, value: str[i++] });
      continue;
    }
    if (char === "\\") {
      tokens.push({ type: "ESCAPED_CHAR", index: i++, value: str[i++] });
      continue;
    }
    if (char === "{") {
      tokens.push({ type: "OPEN", index: i, value: str[i++] });
      continue;
    }
    if (char === "}") {
      tokens.push({ type: "CLOSE", index: i, value: str[i++] });
      continue;
    }
    if (char === ":") {
      var name = "";
      var j = i + 1;
      while (j < str.length) {
        var code = str.charCodeAt(j);
        if (
          // `0-9`
          code >= 48 && code <= 57 || // `A-Z`
          code >= 65 && code <= 90 || // `a-z`
          code >= 97 && code <= 122 || // `_`
          code === 95
        ) {
          name += str[j++];
          continue;
        }
        break;
      }
      if (!name)
        throw new TypeError("Missing parameter name at ".concat(i));
      tokens.push({ type: "NAME", index: i, value: name });
      i = j;
      continue;
    }
    if (char === "(") {
      var count3 = 1;
      var pattern = "";
      var j = i + 1;
      if (str[j] === "?") {
        throw new TypeError('Pattern cannot start with "?" at '.concat(j));
      }
      while (j < str.length) {
        if (str[j] === "\\") {
          pattern += str[j++] + str[j++];
          continue;
        }
        if (str[j] === ")") {
          count3--;
          if (count3 === 0) {
            j++;
            break;
          }
        } else if (str[j] === "(") {
          count3++;
          if (str[j + 1] !== "?") {
            throw new TypeError("Capturing groups are not allowed at ".concat(j));
          }
        }
        pattern += str[j++];
      }
      if (count3)
        throw new TypeError("Unbalanced pattern at ".concat(i));
      if (!pattern)
        throw new TypeError("Missing pattern at ".concat(i));
      tokens.push({ type: "PATTERN", index: i, value: pattern });
      i = j;
      continue;
    }
    tokens.push({ type: "CHAR", index: i, value: str[i++] });
  }
  tokens.push({ type: "END", index: i, value: "" });
  return tokens;
}
__name(lexer, "lexer");
function parse(str, options) {
  if (options === void 0) {
    options = {};
  }
  var tokens = lexer(str);
  var _a = options.prefixes, prefixes = _a === void 0 ? "./" : _a, _b = options.delimiter, delimiter = _b === void 0 ? "/#?" : _b;
  var result = [];
  var key = 0;
  var i = 0;
  var path = "";
  var tryConsume = /* @__PURE__ */ __name(function(type) {
    if (i < tokens.length && tokens[i].type === type)
      return tokens[i++].value;
  }, "tryConsume");
  var mustConsume = /* @__PURE__ */ __name(function(type) {
    var value2 = tryConsume(type);
    if (value2 !== void 0)
      return value2;
    var _a2 = tokens[i], nextType = _a2.type, index = _a2.index;
    throw new TypeError("Unexpected ".concat(nextType, " at ").concat(index, ", expected ").concat(type));
  }, "mustConsume");
  var consumeText = /* @__PURE__ */ __name(function() {
    var result2 = "";
    var value2;
    while (value2 = tryConsume("CHAR") || tryConsume("ESCAPED_CHAR")) {
      result2 += value2;
    }
    return result2;
  }, "consumeText");
  var isSafe = /* @__PURE__ */ __name(function(value2) {
    for (var _i = 0, delimiter_1 = delimiter; _i < delimiter_1.length; _i++) {
      var char2 = delimiter_1[_i];
      if (value2.indexOf(char2) > -1)
        return true;
    }
    return false;
  }, "isSafe");
  var safePattern = /* @__PURE__ */ __name(function(prefix2) {
    var prev = result[result.length - 1];
    var prevText = prefix2 || (prev && typeof prev === "string" ? prev : "");
    if (prev && !prevText) {
      throw new TypeError('Must have text between two parameters, missing text after "'.concat(prev.name, '"'));
    }
    if (!prevText || isSafe(prevText))
      return "[^".concat(escapeString(delimiter), "]+?");
    return "(?:(?!".concat(escapeString(prevText), ")[^").concat(escapeString(delimiter), "])+?");
  }, "safePattern");
  while (i < tokens.length) {
    var char = tryConsume("CHAR");
    var name = tryConsume("NAME");
    var pattern = tryConsume("PATTERN");
    if (name || pattern) {
      var prefix = char || "";
      if (prefixes.indexOf(prefix) === -1) {
        path += prefix;
        prefix = "";
      }
      if (path) {
        result.push(path);
        path = "";
      }
      result.push({
        name: name || key++,
        prefix,
        suffix: "",
        pattern: pattern || safePattern(prefix),
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    var value = char || tryConsume("ESCAPED_CHAR");
    if (value) {
      path += value;
      continue;
    }
    if (path) {
      result.push(path);
      path = "";
    }
    var open = tryConsume("OPEN");
    if (open) {
      var prefix = consumeText();
      var name_1 = tryConsume("NAME") || "";
      var pattern_1 = tryConsume("PATTERN") || "";
      var suffix = consumeText();
      mustConsume("CLOSE");
      result.push({
        name: name_1 || (pattern_1 ? key++ : ""),
        pattern: name_1 && !pattern_1 ? safePattern(prefix) : pattern_1,
        prefix,
        suffix,
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    mustConsume("END");
  }
  return result;
}
__name(parse, "parse");
function match(str, options) {
  var keys = [];
  var re = pathToRegexp(str, keys, options);
  return regexpToFunction(re, keys, options);
}
__name(match, "match");
function regexpToFunction(re, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.decode, decode = _a === void 0 ? function(x) {
    return x;
  } : _a;
  return function(pathname) {
    var m = re.exec(pathname);
    if (!m)
      return false;
    var path = m[0], index = m.index;
    var params = /* @__PURE__ */ Object.create(null);
    var _loop_1 = /* @__PURE__ */ __name(function(i2) {
      if (m[i2] === void 0)
        return "continue";
      var key = keys[i2 - 1];
      if (key.modifier === "*" || key.modifier === "+") {
        params[key.name] = m[i2].split(key.prefix + key.suffix).map(function(value) {
          return decode(value, key);
        });
      } else {
        params[key.name] = decode(m[i2], key);
      }
    }, "_loop_1");
    for (var i = 1; i < m.length; i++) {
      _loop_1(i);
    }
    return { path, index, params };
  };
}
__name(regexpToFunction, "regexpToFunction");
function escapeString(str) {
  return str.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
}
__name(escapeString, "escapeString");
function flags(options) {
  return options && options.sensitive ? "" : "i";
}
__name(flags, "flags");
function regexpToRegexp(path, keys) {
  if (!keys)
    return path;
  var groupsRegex = /\((?:\?<(.*?)>)?(?!\?)/g;
  var index = 0;
  var execResult = groupsRegex.exec(path.source);
  while (execResult) {
    keys.push({
      // Use parenthesized substring match if available, index otherwise
      name: execResult[1] || index++,
      prefix: "",
      suffix: "",
      modifier: "",
      pattern: ""
    });
    execResult = groupsRegex.exec(path.source);
  }
  return path;
}
__name(regexpToRegexp, "regexpToRegexp");
function arrayToRegexp(paths, keys, options) {
  var parts = paths.map(function(path) {
    return pathToRegexp(path, keys, options).source;
  });
  return new RegExp("(?:".concat(parts.join("|"), ")"), flags(options));
}
__name(arrayToRegexp, "arrayToRegexp");
function stringToRegexp(path, keys, options) {
  return tokensToRegexp(parse(path, options), keys, options);
}
__name(stringToRegexp, "stringToRegexp");
function tokensToRegexp(tokens, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.strict, strict = _a === void 0 ? false : _a, _b = options.start, start = _b === void 0 ? true : _b, _c = options.end, end = _c === void 0 ? true : _c, _d = options.encode, encode = _d === void 0 ? function(x) {
    return x;
  } : _d, _e = options.delimiter, delimiter = _e === void 0 ? "/#?" : _e, _f = options.endsWith, endsWith = _f === void 0 ? "" : _f;
  var endsWithRe = "[".concat(escapeString(endsWith), "]|$");
  var delimiterRe = "[".concat(escapeString(delimiter), "]");
  var route = start ? "^" : "";
  for (var _i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
    var token = tokens_1[_i];
    if (typeof token === "string") {
      route += escapeString(encode(token));
    } else {
      var prefix = escapeString(encode(token.prefix));
      var suffix = escapeString(encode(token.suffix));
      if (token.pattern) {
        if (keys)
          keys.push(token);
        if (prefix || suffix) {
          if (token.modifier === "+" || token.modifier === "*") {
            var mod = token.modifier === "*" ? "?" : "";
            route += "(?:".concat(prefix, "((?:").concat(token.pattern, ")(?:").concat(suffix).concat(prefix, "(?:").concat(token.pattern, "))*)").concat(suffix, ")").concat(mod);
          } else {
            route += "(?:".concat(prefix, "(").concat(token.pattern, ")").concat(suffix, ")").concat(token.modifier);
          }
        } else {
          if (token.modifier === "+" || token.modifier === "*") {
            throw new TypeError('Can not repeat "'.concat(token.name, '" without a prefix and suffix'));
          }
          route += "(".concat(token.pattern, ")").concat(token.modifier);
        }
      } else {
        route += "(?:".concat(prefix).concat(suffix, ")").concat(token.modifier);
      }
    }
  }
  if (end) {
    if (!strict)
      route += "".concat(delimiterRe, "?");
    route += !options.endsWith ? "$" : "(?=".concat(endsWithRe, ")");
  } else {
    var endToken = tokens[tokens.length - 1];
    var isEndDelimited = typeof endToken === "string" ? delimiterRe.indexOf(endToken[endToken.length - 1]) > -1 : endToken === void 0;
    if (!strict) {
      route += "(?:".concat(delimiterRe, "(?=").concat(endsWithRe, "))?");
    }
    if (!isEndDelimited) {
      route += "(?=".concat(delimiterRe, "|").concat(endsWithRe, ")");
    }
  }
  return new RegExp(route, flags(options));
}
__name(tokensToRegexp, "tokensToRegexp");
function pathToRegexp(path, keys, options) {
  if (path instanceof RegExp)
    return regexpToRegexp(path, keys);
  if (Array.isArray(path))
    return arrayToRegexp(path, keys, options);
  return stringToRegexp(path, keys, options);
}
__name(pathToRegexp, "pathToRegexp");

// ../node_modules/wrangler/templates/pages-template-worker.ts
var escapeRegex = /[.+?^${}()|[\]\\]/g;
function getOriginalPathPrefix(requestPath, normalizedPrefix) {
  let end = 0;
  for (let index = 0; index < normalizedPrefix.length; index++) {
    end++;
    if (normalizedPrefix[index] === "/") {
      while (requestPath[end] === "/") {
        end++;
      }
    }
  }
  return requestPath.slice(0, end);
}
__name(getOriginalPathPrefix, "getOriginalPathPrefix");
function* executeRequest(request) {
  const requestPath = new URL(request.url).pathname;
  const normalizedRequestPath = requestPath.replace(/\/+/g, "/");
  for (const route of [...routes].reverse()) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath) || routeMatcher(normalizedRequestPath);
    const originalMountMatch = mountMatcher(requestPath);
    const mountMatchResult = originalMountMatch || mountMatcher(normalizedRequestPath);
    if (matchResult && mountMatchResult) {
      const path = originalMountMatch ? originalMountMatch.path : getOriginalPathPrefix(requestPath, mountMatchResult.path);
      for (const handler of route.middlewares.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path
        };
      }
    }
  }
  for (const route of routes) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: true
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult && route.modules.length) {
      for (const handler of route.modules.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: matchResult.path
        };
      }
      break;
    }
  }
}
__name(executeRequest, "executeRequest");
var pages_template_worker_default = {
  async fetch(originalRequest, env2, workerContext) {
    let request = originalRequest;
    const handlerIterator = executeRequest(request);
    let data = {};
    let isFailOpen = false;
    const next = /* @__PURE__ */ __name(async (input, init) => {
      if (input !== void 0) {
        let url = input;
        if (typeof input === "string") {
          url = new URL(input, request.url).toString();
        }
        request = new Request(url, init);
      }
      const result = handlerIterator.next();
      if (result.done === false) {
        const { handler, params, path } = result.value;
        const context2 = {
          request: new Request(request.clone()),
          functionPath: path,
          next,
          params,
          get data() {
            return data;
          },
          set data(value) {
            if (typeof value !== "object" || value === null) {
              throw new Error("context.data must be an object");
            }
            data = value;
          },
          env: env2,
          waitUntil: workerContext.waitUntil.bind(workerContext),
          passThroughOnException: /* @__PURE__ */ __name(() => {
            isFailOpen = true;
          }, "passThroughOnException")
        };
        const response = await handler(context2);
        if (!(response instanceof Response)) {
          throw new Error("Your Pages function should return a Response");
        }
        return cloneResponse(response);
      } else if ("ASSETS") {
        const response = await env2["ASSETS"].fetch(request);
        return cloneResponse(response);
      } else {
        const response = await fetch(request);
        return cloneResponse(response);
      }
    }, "next");
    try {
      return await next();
    } catch (error3) {
      if (isFailOpen) {
        const response = await env2["ASSETS"].fetch(request);
        return cloneResponse(response);
      }
      throw error3;
    }
  }
};
var cloneResponse = /* @__PURE__ */ __name((response) => (
  // https://fetch.spec.whatwg.org/#null-body-status
  new Response(
    [101, 204, 205, 304].includes(response.status) ? null : response.body,
    response
  )
), "cloneResponse");
export {
  pages_template_worker_default as default
};
